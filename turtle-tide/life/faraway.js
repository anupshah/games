import { Face } from './face.js';
import { placed, settle, spot } from './family.js';
import { Approach } from './pilot.js';
import { animals, breeds, inView, spheres, turnOf } from './encounters.js';
import { randomSource } from '../sea/outcrops.js';
import { between, hides, turned } from '../sea/sand.js';
import { cameraReach, clamp, from, near as closer, place, roomFor, sandDepth, smooth, step } from '../turtle/swim.js';
import { clearing, rate } from './whale.js';

// Animals that are first seen from far off. A family of humpback whales comes out of the haze,
// and the turtle can catch up and swim beside them. They only go by being left behind or lost
// in the haze. Now and then a big shark cruises past instead. That one is only ever scenery: it
// turns and swims off into the blue long before the turtle could reach it, so it needs no warning. Every value
// that sets how they behave is here. Distances are in metres and times in seconds.
export const horizon = {
  first:85, // A dive has this long without any,
  rest:[10,20], // and there's this long between them.
  range:{humpbacks:72,shark:51}, // How far off they start,
  angle:[7,19], // and how many degrees to the side of straight ahead.
  keep:[26,32], // A shark has gone by the first of these and shows fully from the second.
  leave:{humpbacks:[78,92],shark:[60,68]}, // They're lost in the haze by here.
  shy:40, // A shark that the turtle comes this near turns away,
  flees:8.5, swings:1.1, gathers:.7, // this fast in the end and at this many radians a second, once it has got going for this long,
  clear:[10,20,30], // if it has open water this far ahead.
  fades:3.5, // How long they take to come, and a shark to go if it can't swim off,
  hurry:1.5, // and to go when a dangerous animal is on its way.
  stays:24, // How long a shark is about. Nothing else comes until it's gone.
  way:42, // The whales start with room for this long ahead of them.
  speed:{humpbacks:1.5,shark:2.5}, // The slowest turtle swims at 3.4.
  depth:{humpbacks:[7,15],shark:[5,18]},
  turn:.07, // How sharply the whales turn to keep to open water, in radians a second,
  ahead:[12,26,40,54], // looking this far ahead,
  room:17, // with this much space round the mother.
  lost:3, // They go once they've been off the screen this long,
  apart:28, // if they're at least this far away.
  drawn:58, // Anything further off is drawn this far away and smaller, because the sea's own colour starts at 65.
  deep:60, // How deep the sand has to be under them.
  beyond:20, // The singer is this much further off than the whales in view,
  heard:35, // and this is how far off it would be at its loudest,
  most:.7, // if it ever got louder than this.
  whales:.62 // The share of them that are whales.
};
// A mother, her calf beside her, and another whale behind. `size` is a share of a grown one.
const family = [{role:'mother',ahead:0,side:0,up:0,size:1},{role:'calf',ahead:1.5,side:5,up:1.9,size:.42},{role:'escort',ahead:-15,side:-7,up:-2,size:.93}];

const open = (x,z,room,depth)=>sandDepth(-z)>=horizon.deep && roomFor({x,z},room,depth+4);
const hidden = far=>hides[0]*far+hides[1]*far*far; // As `haze` in water.js, which needs a page.

// Whales as they should be drawn, seen from the turtle. One that's further off than the
// sea's own colour is brought in and made smaller, so it looks the right size and stays behind
// everything near.
export const pictured = (body,members)=>members.map(m=>{
  const {away} = from(body,m), share = horizon.drawn/away;
  if (share>=1) return m;
  return {...m,x:body.x+(m.x-body.x)*share,z:body.z+(m.z-body.z)*share,depth:body.depth+(m.depth-body.depth)*share,
    scale:m.scale*share,clear:m.clear*Math.exp(clearing*(hidden(horizon.drawn)-hidden(away)))};
});

export class Faraway {
  kind = ''; // 'humpbacks', or one of the breeds of shark, while there's a group.
  singing = {loud:0,side:0,close:false}; // How loud a singer beyond the whales is, from 0 to 1, and which side it's on. `close` is true while it's the third whale, beside the turtle.
  members = []; // Each has a `clear` of how much of it shows, from 0 to 1. A whale has a `distance` to its skin too.
  near = Infinity; // How far off the nearest whale is.
  #random; #only; #wait; #group; #sharks; #whales = true;
  #face = new Face(); #crossing; // A lone whale that crosses the turtle's way, and whether the turtle is on its way to it.

  // What the turtle does as it waves to a whale, for `motion.js`, and the words that lead to one's face.
  get friend() { return this.#face; }

  // Whether the turtle is on its way to whales that it hasn't visited yet.
  get nearing() {
    const {approach,members} = this.kind==='humpbacks' && this.#group ? {approach:this.#group.approach,members:this.members} : this.#crossing ?? {};
    return !!approach?.on && this.#face.owes(members);
  }

  // The player would rather swim than visit the whales.
  swimOn() { this.#face.swimOn(); }

  // The rings that the third whale blows, as effects.js draws them.
  bubbles(body) { return this.#face.bubbles(body); }

  view(body,narrow,still) { return this.#face.view(body,narrow,still); }

  // `crossing` has a lone whale that's crossing the turtle's way, if there's one. The turtle can visit it too.
  pace(body,speed,{crossing=[],...conditions}) {
    const lone = this.kind!=='humpbacks';
    if (crossing[0]!==this.#crossing?.members[0]) this.#crossing = crossing.length ? {members:crossing,approach:new Approach()} : undefined;
    this.#crossing?.approach.advance(body,crossing,step,lone && this.#face.owes(crossing) && !this.#face.touring);
    return this.#face.pace(body,speed,lone ? crossing : this.members,horizon.speed.humpbacks,conditions);
  }

  // `only` brings just one kind, after `wait` seconds, for trying it.
  constructor(seed=1,only,wait=3) {
    this.#random = randomSource(1+Math.abs(Math.round(seed)*69621%2147483646));
    for (let i=0; i<5; i++) this.#random();
    this.#sharks = seed;
    this.#only = only;
    this.#wait = only ? wait : horizon.first;
  }

  // Optional preview. Start parallel to the mother, far enough behind
  // for the player to dive to eye level before reaching her shoulder.
  // `which` is 1 for the mother, 2 for the calf, from its outer side, and 3 for the third whale.
  startBeside(body,which=1) {
    this.#arrive(body,false);
    const g = this.#group;
    if (!g) return;
    const mother = -Math.sign(this.members[1].side), m = this.members[which-1] ?? this.members[0];
    const [back,out] = {2:[-6,-6.5],3:[-10,3.4]}[which] ?? [-10,2.9], {x,z} = place(m,back,mother*out);
    Object.assign(body,{x,z,heading:g.yaw,yaw:g.yaw});
    g.shown = 1;
    for (const m of this.members) m.clear = 1;
  }

  // Bring this kind next, and soon.
  call(kind) {
    this.#whales = kind==='humpbacks';
    this.#wait = Math.min(this.#wait,1);
  }
  // Whether it's time for one, and how long until it is.
  get due() { return !this.#group && this.#wait<=0; }
  get wait() { return this.#group ? horizon.rest[0] : Math.max(0,this.#wait); }
  set wait(seconds) { this.#wait = seconds; }

  // `quiet` is true when a new one can come, `turn` when it can look for room, and `danger` while a dangerous animal is about.
  advance(body,dt,{quiet=true,turn=true,danger=false,sharks=true}={}) {
    const g = this.#group;
    this.#wait -= dt;
    this.#sing(body,dt);
    if (!g) {
      if (this.due && turn && quiet && !danger) this.#arrive(body,sharks);
      return;
    }
    g.age += dt;
    if (this.kind==='humpbacks') return this.#cruise(g,body,dt);
    if (g.leaving) this.#flee(g,body,dt);
    this.#move(g,g.speed,dt);
    const [gone,full] = horizon.keep, [faint,lost] = horizon.leave.shark;
    let near = Infinity, most = 0;
    this.#place(g);
    for (const m of this.members) {
      const away = from(body,m).away;
      near = Math.min(near,away);
      m.near = smooth(gone,full,away)*smooth(lost,faint,away);
      most = Math.max(most,m.near);
    }
    g.leaving ||= g.age>horizon.stays || near<horizon.shy || g.age>2 && !most || danger || !sharks || g.age>6 && this.members.every(m=>from(body,m).ahead<-cameraReach);
    g.shown = clamp(g.shown+(g.leaving && (danger || !sharks || g.stuck || !most) ? -dt/(danger ? horizon.hurry : horizon.fades) : dt/horizon.fades),0,1);
    for (const m of this.members) m.clear = m.near*smooth(0,1,g.shown);
    if (g.leaving && !g.shown) this.#end();
  }

  #end() {
    this.#group = undefined;
    this.members = [];
    this.kind = '';
    this.near = Infinity;
    this.#wait = this.#only ? 3 : between(horizon.rest,this.#random());
  }

  // Turn away from the turtle and speed up, until the haze hides it.
  #flee(g,body,dt) {
    if ((g.look -= dt)<=0) {
      g.look = .4;
      const off = Math.atan2(g.x-body.x,body.z-g.z), way = turned(g.yaw-off)<0 ? -1 : 1;
      const free = a=>horizon.clear.every(far=>open(g.x+Math.sin(a)*far,g.z-Math.cos(a)*far,6,g.depth));
      const found = [.25,.6,-.25,-.6,1,-1].find(a=>free(off+a*way));
      g.stuck ||= found===undefined;
      if (!g.stuck) g.wanted = off+found*way;
    }
    g.speed = closer(g.speed,horizon.flees,dt,horizon.gathers);
    g.spin = closer(g.spin,clamp(2*turned(g.wanted-g.yaw),-horizon.swings,horizon.swings),dt,.3);
    g.yaw += g.spin*dt;
    for (const m of this.members) m.phase += 1.1*(g.speed-horizon.speed.shark)*dt; // Its tail beats faster.
  }

  #move(g,speed,dt) {
    g.x += Math.sin(g.yaw)*speed*dt;
    g.z -= Math.cos(g.yaw)*speed*dt;
  }

  // The whales swim on slowly, whatever the turtle does. They go only once a player can't see them.
  #cruise(g,body,dt) {
    if ((g.look -= dt)<=0) {
      g.look = .5;
      // Keep on if there's room, or turn to the side that needs the least.
      const free = a=>horizon.ahead.filter(far=>open(g.x+Math.sin(a)*far,g.z-Math.cos(a)*far,horizon.room,g.depth)).length;
      let best = free(g.yaw);
      g.wanted = g.yaw;
      for (const a of best<horizon.ahead.length ? [.25,-.25,.5,-.5,.8,-.8,1.2,-1.2,1.8,-1.8,2.6,-2.6] : []) {
        const found = free(g.yaw+a);
        if (found>best) [best,g.wanted] = [found,g.yaw+a];
      }
    }
    g.yaw += clamp(turned(g.wanted-g.yaw),-horizon.turn*dt,horizon.turn*dt);
    this.#move(g,horizon.speed.humpbacks,dt);
    for (const m of this.members) settle(m,body,dt,this.#face.calf);
    this.#place(g);
    g.shown = Math.min(1,g.shown+dt/horizon.fades);
    const [faint,lost] = horizon.leave.humpbacks;
    let furthest = 0, unseen = true;
    this.near = Infinity;
    for (const m of this.members) {
      const {ahead,side,away} = from(body,m), long = animals.whale.long*m.scale;
      m.beat += m.quick*rate*dt;
      m.clear = smooth(lost,faint,away)*smooth(0,1,g.shown);
      m.distance = away-long;
      m.visible = away<horizon.room*2 && ahead>-long;
      if (away<long+14) {
        m.distance = Infinity;
        spheres('whale',m,(x,depth,z,radius)=>{ m.distance = Math.min(m.distance,Math.hypot(x-body.x,z-body.z,depth-body.depth)-radius); });
      }
      this.near = Math.min(this.near,m.distance);
      furthest = Math.max(furthest,m.clear);
      // Well off the edge of the widest screen, or behind the camera.
      unseen &&= m.distance>horizon.apart && Math.abs(side)-long>1.9*Math.max(0,ahead+cameraReach);
    }
    g.unseen = unseen ? g.unseen+dt : 0;
    g.approach.advance(body,this.members,dt,this.#face.owes(this.members) && !this.#face.touring);
    if (g.unseen>horizon.lost || g.age>horizon.fades && !furthest) this.#end();
  }

  pictured(body) { return pictured(body,this.members); }

  // It's the males that sing, alone, so the singer is out of sight beyond the group. The song carries
  // on for a little after they've gone.
  #sing(body,dt) {
    const g = this.kind==='humpbacks' && this.#group, {singing} = this;
    let wanted = 0;
    singing.close = false;
    if (g) {
      const {side,away} = from(body,g), far = away+horizon.beyond;
      wanted = clamp(horizon.heard/far,0,horizon.most);
      singing.side = side/Math.max(1,away);
      const {singer} = this.#face;
      singing.close = !!singer;
      if (singer) {
        const near = from(body,singer);
        [wanted,singing.side] = [1,near.side/Math.max(1,near.away)];
      }
    }
    singing.loud = closer(singing.loud,wanted,dt,wanted>singing.loud ? 2 : 5);
  }

  #place(g) {
    const sin = Math.sin(g.yaw), cos = Math.cos(g.yaw);
    for (const m of this.members) {
      const [ahead,side,up] = m.moved ? spot(m) : [m.ahead,m.side,m.up];
      m.x = g.x+sin*ahead+cos*side;
      m.z = g.z-cos*ahead+sin*side;
      m.depth = g.depth-up;
      m.way = g.yaw;
      m.yaw = g.yaw+(m.moved?.yaw ?? 0);
    }
  }

  #arrive(body,sharks) {
    const random = this.#random, only = this.#only;
    // Whales first, then by chance.
    const whales = only ? only==='humpbacks' : this.#whales || !sharks || random()<horizon.whales;
    const name = whales ? 'humpbacks' : 'shark', side = random()<.5 ? -1 : 1;
    for (const s of [side,-side]) {
      const a = body.heading+s*between(horizon.angle,random())*Math.PI/180, range = horizon.range[name];
      const x = body.x+Math.sin(a)*range, z = body.z-Math.cos(a)*range;
      // They go much the same way as the turtle, and slowly across it, so they stay in view.
      const yaw = body.heading-s*(whales ? .5+.35*random() : .75+.4*random());
      const depth = clamp(body.depth+(whales ? 2.5 : 1),...horizon.depth[name]), speed = horizon.speed[name];
      // From the last of the whales to where the first of them gets to.
      const long = (whales ? horizon.way : horizon.stays)*speed, room = Array.from({length:15},(_,i)=>long*(i-2)/12)
        .every(far=>open(x+Math.sin(yaw)*far,z-Math.cos(yaw)*far,whales ? horizon.room : 6,depth));
      // Nothing between them and the turtle, or they'd be behind a reef.
      const clear = [.3,.5,.7,.85].every(t=>roomFor({x:body.x+(x-body.x)*t,z:body.z+(z-body.z)*t},1.5,body.depth+(depth-body.depth)*t));
      if (!room || !clear || !inView(body,x,depth,z)) continue;
      this.kind = whales ? 'humpbacks' : only && breeds.includes(only) ? only : turnOf(this.#sharks++);
      this.members = (whales ? family : [{ahead:0,side:0,up:0,size:1}]).map(({size,side,...m},i)=>{
        const phase = random()*6.28;
        return {...m,side:side*-s,scale:size,clear:0,near:0,pitch:0,phase,distance:Infinity,...whales && {beat:phase,quick:size<.5 ? 1.7 : 1,roll:0,moved:placed(),over:1,hand:1,pass:0}};
      });
      this.#group = {x,z,yaw,depth,wanted:yaw,look:0,unseen:0,approach:new Approach(),age:0,shown:0,leaving:false,speed,spin:0,stuck:false};
      this.#place(this.#group);
      this.#whales = false;
      return;
    }
  }
}
