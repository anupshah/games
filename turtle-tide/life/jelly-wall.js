import { inView, shell, spheres, swept } from './encounters.js';
import { fishAround } from './fish.js';
import { cycle, rise } from './jellyfish.js';
import { randomSource } from '../sea/outcrops.js';
import { between, near } from '../sea/sand.js';
import { clamp, clearLine, roomFor, sandDepth, step } from '../turtle/swim.js';

// A huge crowd of jellyfish, drifting across the way ahead in deep, open water. The purple ones sting,
// like the one that comes alone. The pale ones are moon jellyfish, and the turtle can eat them. Every
// value that sets when a crowd comes and how it's laid out is here. Distances are in metres and times
// in seconds.
export const crowding = {
  some:.6, // The share of dives that have one,
  first:[50,150], // and how far into the dive it comes.
  soon:.3, again:4, // The same when trying it, and how long after one the next comes.
  retry:.5, // The wait to look for room again.
  back:15, // One that was still about when the dive was saved comes again this long after the dive carries on.
  air:52, // The least oxygen for it to come. The turtle is through it about 30 seconds later.
  range:56, // It starts this far ahead, which the haze hides.
  turns:[0,.15,-.15,.3,-.3], // The other ways it tries, in radians, when there's no room straight ahead.
  deep:45, // The least depth of water,
  room:8, // and the least room round each column.
  drift:.12, // How fast all of it drifts to one side.
  // Laid out in columns of stinging ones with an open lane between each two, up to the surface. The
  // lanes of one row are half a lane to the side of those in the row before, so the turtle has to weave through.
  columns:8, lane:10, // How many columns, and from the middle of one to the middle of the next.
  rows:7, row:8, // How many of those there are from front to back, and how far apart.
  weave:1.5, // How far the lanes bend to each side.
  turnBack:.5, // How often the next row moves back the other way when it could go on. No row is more than half a lane from the middle.
  aim:3, // One lane is at most this far to the side of the way the turtle was going.
  levels:[5.8,12.4,19], // How deep the middle of each stinging one is. The water above and below is clear.
  loose:{side:.7,ahead:2,depth:1.1}, // How far each can be from its place.
  missing:.2, // The share of places left empty,
  few:3, // and one in every so many of the rest on a slower phone.
  // The pale ones, in the lanes.
  reach:2.5, // The turtle draws in a pale one this close to its middle, from further away than it does a fish.
  tasty:{lots:3, side:1, ahead:3.6, depth:[4,21], size:[.85,1.15]},
  apart:4.2, // No pale one starts this near a stinging one, so a turtle that turns after one has room to turn back.
  fish:3, // No stinging one is this near a golden fish.
  // It has gone once the turtle is this far away, or this far past it for `lost` seconds.
  far:62, past:26, lost:1,
  stays:75, // A turtle that stays can watch for this long. Then they swim off and down.
  leaves:{away:1, down:1.1, deepest:36},
  // A turtle on its way up can't see what's above it. So they move aside for one that's going up faster
  // than `climb` or is short of oxygen: any within `clear` of its way `ahead`, or this near all `round` it.
  // One that's going up for air can't be stung, so the way to air is never closed.
  parting:{climb:1.5, ahead:13, clear:3.6, round:4.5, speed:2.8},
  // Some of the stinging ones drift slowly across the turtle's way, one from each row and at most `most` at a time. They start and stop
  // while the turtle still has time to steer round: it swims `stops` metres in about 4 seconds. They never come above `highest`.
  blocking:{share:.4, starts:36, stops:18, wide:9, most:2, speed:1.05, sinks:.45, highest:4.8, above:1.3, room:3.4},
  notice:[2,3], // A touch only counts once it has been in view this long. The second is while looking up.
  // One is close when it's this near, or when the turtle would touch it, or only just miss it, within
  // `soon` seconds. Only a close one warns.
  close:{near:2.6, soon:2.6, miss:1.6, holds:.5},
  // For the first few, the words show from when the colours can be made out until the turtle is this near.
  lessons:3, sight:37, until:6
};
export const words = 'Eat the pale ones.\nThe purple ones sting!';
// The pale ones are slower, and wander a little.
export const lazy = {cycle:4.2, hop:.2, wander:.35, bob:.25};
export const gulp = .42; // A pale one takes this long to reach the turtle's mouth.
export const most = {stinging:crowding.columns*crowding.rows*crowding.levels.length, tasty:(crowding.columns+1)*crowding.rows*crowding.tasty.lots};
const looks = 12; // Each one is looked for in the view once in this many steps.

// How near a point is to anything that stings. The tentacles hang 3.2 m down.
const beside = (p,m)=>Math.hypot(p.x-m.x,p.z-m.z,p.level-clamp(p.level,m.level-.6,m.level+3.2));

export class JellyWall {
  stinging = []; tasty = [];
  group = null; // The ones that are close, as danger.js wants them.
  words = '';
  age = 0;
  leaving = false;
  taught = false; // Set once its words have been read.
  #random; #at; #soon; #clock = 0; #look = 0; #ready = false; #tick = 0;
  #drift = [0,0]; #way = [0,-1]; #front = 0; #seen = false; #unseen = 0; #was; #climb = 0;

  // `soon` brings one straight away, and another after it, for trying it.
  constructor(seed=1,soon=false) {
    this.#random = randomSource(1+Math.abs(Math.round(seed)*52501%2147483646));
    for (let i=0; i<5; i++) this.#random();
    this.#soon = soon;
    const some = this.#random(), at = this.#random();
    this.#at = soon ? crowding.soon : some<crowding.some ? between(crowding.first,at) : Infinity;
  }

  get busy() { return !!this.group; }
  // Whether it's time for one and the water here is deep enough.
  get due() { return !this.busy && this.#ready; }
  // How long until it is, or null for never.
  get wait() { return this.busy && !this.leaving ? crowding.back : this.#at<Infinity ? Math.max(0,this.#at-this.#clock) : null; }
  set wait(seconds) { this.#at = seconds===null ? Infinity : this.#clock+seconds; }

  // `quiet` is true when nothing else is about, `turn` when it can look for room, `few` on a slower
  // phone, `urgent` when the turtle needs air, `climbing` when the player steers up, and `tilt` is 1 while the player looks up. `fish` are
  // the golden ones nearby. `learnt` is how many crowds have been explained before. `on` hears about each one
  // that's eaten. Returns true when a stinging one has been touched.
  advance(turtle,{quiet=true,turn=true,few=false,urgent=false,climbing=false,air=90,tilt=0,fish=[],learnt=0}={},on=()=>{}) {
    this.#clock += step;
    this.#climb = near(this.#climb,((this.#was ?? turtle.depth)-turtle.depth)/step,step,.15);
    this.#was = turtle.depth;
    if (this.busy) return this.#swim(turtle,urgent,climbing,tilt,learnt,on);
    this.#ready = this.#clock>=this.#at && sandDepth(-turtle.z)>=crowding.deep;
    if (!this.#ready || !turn || !quiet || urgent || this.#clock<this.#look) return false;
    this.#look = this.#clock+crowding.retry;
    if (air>=crowding.air && Math.abs(turtle.turn)<=.7 && this.begin(turtle,few,fish)) {
      this.#ready = false;
      this.#at = Infinity;
    }
    return false;
  }

  // Bring one across the way ahead, if there's room.
  begin(turtle,few=false,fish=[]) {
    const {range,turns,columns,lane,rows,row,deep,room} = crowding;
    for (const turn of turns) {
      const yaw = turtle.heading+turn, sin = Math.sin(yaw), cos = Math.cos(yaw);
      const at = (side,ahead)=>({x:turtle.x+sin*ahead+cos*side,z:turtle.z-cos*ahead+sin*side});
      const back = range+(rows-1)*row, open = (side,ahead)=>{ const p = at(side,ahead); return sandDepth(-p.z)>=deep && roomFor(p,room,32); };
      // The middle has to be open water. Further out, a column is left out where there's a reef.
      const through = [...Array.from({length:Math.ceil(rows/2)},(_,i)=>range+2*i*row),back+14];
      if (![-1.5,-.5,.5,1.5].every(c=>through.every(ahead=>open(c*lane,ahead)))) continue;
      if (!clearLine(turtle,{...at(0,range),depth:turtle.depth})) continue;
      this.#fill(at,yaw,open,few,fish);
      const way = this.#random()<.5 ? -1 : 1;
      this.#drift = [cos*way*crowding.drift,sin*way*crowding.drift];
      this.#way = [sin,-cos];
      this.#front = turtle.x*sin-turtle.z*cos+range;
      Object.assign(this,{group:{kind:'jellyfish',crowd:true,members:[]},age:0,leaving:false,taught:false,words:''});
      this.#seen = false;
      this.#unseen = 0;
      return true;
    }
    return false;
  }

  // `few` leaves some out and moves none, so the gaps are always in the same places.
  #fill(at,yaw,open,few,fish) {
    const {range,columns,lane,rows,row,weave,turnBack,aim,levels,loose,missing,tasty,apart} = crowding, random = this.#random;
    const about = far=>far*(2*random()-1), shift = about(aim), turn = random()*6.28;
    const half = lane/2, moved = [0];
    for (let r=1, way=random()<.5 ? -1 : 1; r<rows; r++) {
      if (Math.abs(moved[r-1]+way*half)>half || random()<turnBack && !moved[r-1]) way = -way;
      moved.push(moved[r-1]+way*half);
    }
    const bent = r=>shift+weave*Math.sin(turn+r*1.7)+moved[r];
    const wet = Array.from({length:columns},(_,c)=>moved.map((_,r)=>open((c+.5-columns/2)*lane+bent(r),range+r*row)));
    const one = (side,ahead,level,size)=>({...at(side,ahead),level,scale:between(size,random()),phase:random()*6.28,yaw:random()*6.28,pitch:0,
      east:0,south:0,sunk:0,distance:Infinity});
    const gold = new Map(fish.map(f=>[f.id,f]));
    for (const side of [-columns*lane/2,columns*lane/2]) for (const f of fishAround(at(side,range+rows*row/2))) gold.set(f.id,f);
    const stinging = [], pale = [];
    for (let c=0; c<columns; c++) for (let r=0; r<rows; r++) for (const level of levels) {
      const m = one((c+.5-columns/2)*lane+bent(r)+about(loose.side),range+r*row+loose.ahead*(1+about(1)),level+about(loose.depth),[.9,1.08]);
      if (random()>=missing && wet[c][r]) stinging.push(Object.assign(m,{row:r,slide:0,going:false,drift:[0,0],hurry:0,seen:0,visible:false,offsets:null,close:0}));
    }
    // There's a lane outside the first and last columns too.
    for (let c=0; c<=columns; c++) for (let r=0; r<rows; r++) for (let i=0; i<tasty.lots; i++) {
      const m = one((c-columns/2)*lane+bent(r)+about(tasty.side),range+r*row+tasty.ahead*(1+about(1)),between(tasty.depth,(i+random())/tasty.lots),tasty.size);
      Object.assign(m,{yaw:yaw+about(.8),tip:.35+.4*random()}); // Tipped back, so its rings face a turtle on its way in.
      if ((wet[c-1]?.[r] || wet[c]?.[r]) && stinging.every(s=>beside(m,s)>=apart)) pale.push(Object.assign(m,{eaten:0}));
    }
    const kept = (m,i)=>!few || i%crowding.few>0;
    const clear = m=>![...gold.values()].some(f=>Math.hypot(f.x-m.x,f.z-m.z)<crowding.fish && Math.abs(f.depth-m.level-1)<4);
    this.stinging = stinging.filter(kept).filter(clear);
    this.tasty = pale.filter(kept);
    this.#place(0);
  }

  // Where each one is after `dt` more seconds.
  #place(dt) {
    const [east,south] = this.#drift, {cycle:slow,hop,wander,bob} = lazy;
    this.age += dt;
    for (const m of this.stinging) {
      m.x += (east+m.east)*dt;
      m.z += (south+m.south)*dt;
      m.beat = m.phase+this.age/cycle+m.hurry;
      m.depth = m.level+m.sunk-rise(m.beat);
    }
    for (const m of this.tasty) {
      const a = this.age*.3+m.phase;
      m.x += (east+m.east+wander*.3*Math.cos(a))*dt;
      m.z += (south+m.south+wander*.3*Math.sin(a))*dt;
      m.beat = m.phase+this.age/slow;
      m.pitch = m.tip+.16*Math.sin(a*1.7);
      m.roll = .2*Math.sin(a*1.3+m.phase);
      m.depth = m.level+m.sunk-hop*Math.sin(2*Math.PI*m.beat)/2+bob*Math.sin(this.age*.4+m.phase*3);
    }
  }

  #swim(turtle,urgent,climbing,tilt,learnt,on) {
    this.#place(step);
    this.#tick++;
    const {close,parting,notice} = crowding, sin = Math.sin(turtle.heading), cos = Math.cos(turtle.heading);
    // Which way the turtle is going, in metres a second: east, up and south.
    const going = [sin*turtle.speed,this.#climb,-cos*turtle.speed], pace = going[0]**2+going[1]**2+going[2]**2 || 1;
    const up = this.#climb>parting.climb, rising = urgent || up, needed = between(notice,tilt);
    this.leaving ||= this.age>crowding.stays;
    let nearest = Infinity, first = -Infinity, touched = false, shown = false;
    const found = this.group.members;
    this.#block(turtle,rising,sin,cos);
    found.length = 0;
    this.stinging.forEach((m,i)=>{
      const dx = m.x-turtle.x, dz = m.z-turtle.z, ahead = dx*sin-dz*cos, side = dx*cos+dz*sin, away = Math.hypot(dx,dz,m.depth-turtle.depth);
      nearest = Math.min(nearest,away);
      first = Math.max(first,ahead);
      if ((this.#tick+i)%looks===0) {
        m.visible = inView(turtle,m.x,m.depth,m.z,crowding.sight,tilt) || inView(turtle,m.x,m.depth+1.6,m.z,crowding.sight,tilt);
        m.seen = clamp(m.seen+(m.visible ? 1 : -.5)*looks*step,0,4);
      }
      shown ||= m.visible;
      // Out of the way of a turtle on its way up.
      const inWay = ahead>-1.5 && ahead<parting.ahead && Math.abs(side)<parting.clear || Math.hypot(ahead,side)<parting.round;
      const aside = rising && inWay && m.depth<turtle.depth+2.5;
      // The climb takes a moment to get going, and a gentle one never reaches `climb`.
      const safe = urgent && (up || climbing && aside), way = Math.sign(side) || 1;
      m.slide = near(m.slide,aside ? way*parting.speed : 0,step,.2);
      m.east = cos*m.slide+m.drift[0];
      m.south = sin*m.slide+m.drift[1];
      if (this.leaving) this.#leave(m,dx,dz,turtle);
      if (away>18) {
        m.offsets = null;
        m.distance = away;
        m.close = 0;
        return;
      }
      const was = m.offsets;
      m.offsets = [];
      m.distance = Infinity;
      let soon = false;
      spheres('jellyfish',m,(x,depth,z,radius,k)=>{
        const now = [x-turtle.x,turtle.depth-depth,z-turtle.z];
        m.offsets.push(now);
        m.distance = Math.min(m.distance,Math.hypot(...now));
        if (swept(was?.[k] ?? now,now)<radius+shell && m.seen>=needed && !safe) touched = true;
        const t = clamp((now[0]*going[0]+now[1]*going[1]+now[2]*going[2])/pace,0,close.soon);
        if (t && Math.hypot(...now.map((v,n)=>v-t*going[n]))<close.miss) soon = true;
      });
      m.close = soon || m.distance<close.near ? close.holds : Math.max(0,m.close-step);
      if (m.close && ahead>-1) found.push(m);
    });
    this.#eat(turtle,on);
    this.#explain(turtle,shown,learnt);
    // It stays until it's out of sight, however the turtle turns.
    this.#unseen = first<-crowding.past ? this.#unseen+step : 0;
    if (nearest>crowding.far || this.#unseen>crowding.lost) this.#end();
    return touched;
  }

  // Some drift into the turtle's way while it's still far enough off. The pale ones make room for them.
  #block(turtle,rising,sin,cos) {
    const {share,starts,stops,wide,most,speed,sinks,highest,above,room} = crowding.blocking, open = !rising && !this.leaving && turtle.speed>1;
    const place = m=>{ const dx = m.x-turtle.x, dz = m.z-turtle.z; return [dx*sin-dz*cos,dx*cos+dz*sin]; };
    const going = this.stinging.filter(m=>m.going);
    for (const m of going) {
      const [ahead,side] = place(m);
      if (!open || ahead<stops || Math.abs(side)>wide+3) m.going = false;
    }
    if (open && this.#tick%looks===0) for (const m of this.stinging) {
      if (going.filter(g=>g.going).length>=most) break;
      const [ahead,side] = place(m);
      if (m.going || m.phase%1>share || ahead<stops+6 || ahead>starts || Math.abs(side)>wide || Math.abs(m.level+m.sunk-turtle.depth)>8 || going.some(g=>g.row===m.row)) continue;
      m.going = true;
      going.push(m);
    }
    for (const m of this.stinging) {
      const [,side] = place(m), pace = m.going ? -clamp(side/1.5,-1,1)*speed : 0;
      if (!m.going && !m.drift[0] && !m.drift[1]) continue;
      m.drift = [cos*pace,sin*pace].map((to,k)=>near(m.drift[k],to,step,.8));
      if (!m.going && Math.hypot(...m.drift)<.01) m.drift = [0,0];
      m.hurry += step*.35*Math.hypot(...m.drift)/speed; // It squeezes faster as it goes.
      if (m.going) m.sunk += clamp(Math.max(highest,turtle.depth-above)-m.level-m.sunk,-1,1)*sinks*step;
      for (const p of this.tasty) {
        const dx = p.x-m.x, dz = p.z-m.z, off = Math.hypot(dx,dz) || 1;
        if (p.eaten || off>room || p.depth<m.depth-room || p.depth>m.depth+3.2+room) continue;
        const push = 1.3*(1-off/room)+.25;
        p.x += dx/off*push*step;
        p.z += dz/off*push*step;
      }
    }
  }

  // Swim off, and down out of sight, but never on top of the turtle.
  #leave(m,dx,dz,turtle) {
    const {away,down,deepest} = crowding.leaves, far = Math.hypot(dx,dz) || 1;
    m.off = near(m.off ?? 0,1,step,2);
    m.east += dx/far*away*m.off;
    m.south += dz/far*away*m.off;
    if (m.depth<deepest && (far>7 || m.depth>turtle.depth+2)) m.sunk += down*m.off*step;
  }

  // The turtle catches a pale one as it catches a fish. It's drawn into the turtle's mouth.
  #eat(turtle,on) {
    const {reach} = crowding, mouth = {x:turtle.x+.82*Math.sin(turtle.heading),z:turtle.z-.82*Math.cos(turtle.heading),depth:turtle.depth-.82*Math.sin(turtle.pitch)};
    for (const m of this.tasty) {
      const dx = m.x-turtle.x, dz = m.z-turtle.z;
      if (this.leaving && !m.eaten) {
        m.east = m.south = 0;
        this.#leave(m,dx,dz,turtle);
      }
      if (!m.eaten) {
        if (Math.abs(dx)>reach || Math.abs(dz)>reach || Math.hypot(dx,dz,m.depth-turtle.depth)>reach) continue;
        m.from = {x:dx,z:dz,down:m.depth-turtle.depth};
        on('eat',m);
      }
      m.eaten += step;
      const u = Math.min(1,m.eaten/gulp), t = u*u*(1.6-.6*u), from = m.from; // Slowly at first.
      m.x = turtle.x+from.x+(mouth.x-turtle.x-from.x)*t;
      m.z = turtle.z+from.z+(mouth.z-turtle.z-from.z)*t;
      m.depth = turtle.depth+from.down+(mouth.depth-turtle.depth-from.down)*t;
      if (u===1) on('gone',m);
    }
    this.tasty = this.tasty.filter(m=>m.eaten<gulp);
  }

  #explain(turtle,shown,learnt) {
    const [east,south] = this.#way, ahead = this.#front-(turtle.x*east+turtle.z*south);
    this.#seen ||= shown;
    this.words = (this.#soon || learnt<crowding.lessons) && this.#seen && ahead>crowding.until && ahead<crowding.sight+4 && !this.leaving ? words : '';
  }

  #end() {
    this.group = null;
    this.stinging = [];
    this.tasty = [];
    this.words = '';
    if (this.#soon) this.#at = this.#clock+crowding.again;
  }

  // Let them all drift on after a touch.
  coast(dt) { if (this.busy) this.#place(dt); }

  // The direction from the nearest stinging part to the turtle.
  away() {
    let best = [0,0,1], least = Infinity;
    for (const {offsets} of this.stinging) for (const offset of offsets ?? []) {
      const d = Math.hypot(...offset);
      if (d<least) [best,least] = [offset.map(v=>-v/Math.max(.01,d)),d];
    }
    return best;
  }
}
