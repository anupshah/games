import { staying } from './alongside.js';
import { fastest } from '../turtle/energy.js';
import { gazeAt } from '../people/meeting.js';
import { strokeSeconds } from '../turtle/motion.js';
import { randomSource } from '../sea/outcrops.js';
import { between, turned } from '../sea/sand.js';
import { bottom, clamp, from, near, place, rocksAround, roomFor, sandDepth, smooth, step, turnRate } from '../turtle/swim.js';

// A few other olive ridleys that come alongside, wave one after another, swim along with the player's turtle, wave goodbye
// and go their own ways. Nothing here changes how the player's turtle swims.
// Every value that sets when they come and what they do is here. Distances are in metres and times in seconds.
export const gathering = {
  first:[60,90], // The first visit is this far into a dive, picked at random,
  again:[80,120], // and the next is this long after one has gone,
  turned:[30,50], // or this long when the turtle turned away from them or something else came first.
  soon:4, // The same when trying it.
  retry:.5, // The wait to look again when something else is going on, or there's no room.
  air:52, // The least oxygen for them to set out. A whole visit takes about 32.
  many:[3,5], few:3, // How many there are, and how many for a slower phone.
  start:[30,31], // They start this far ahead of the turtle and to one side, out of sight.
  faster:2.4, // How much faster than the turtle they can swim to keep up with it,
  parting:2.9, // and as they go.
  joined:7.5, // The waves start once all of them are this near,
  late:14, // or after this long.
  hello:2.1, bye:1.2, // Seconds from one wave to the next, as they come and as they go.
  waving:2.5, // How long a wave takes.
  swims:9, // They swim along for this long in between.
  face:.5, // How far one turns towards the turtle as it waves, in radians.
  away:[1.9,1.1], // The turtle has turned away once it's this many radians from the way it was going and still turns hard, for this long.
  steady:.6, // They set out while it's turning less than this, from 0 to 1.
  breathes:7, // One of them goes up for a breath if the turtle is no deeper than this.
  room:6, // Open water round the turtle for them to set out,
  onward:[10,20,30], // and this far on.
  tight:2.6, // They leave when a reef is this close to the turtle.
  sand:8, // The least depth of water, and
  under:2.5, // the least below the turtle.
  range:46 // Out of sight.
};
// A turtle's body as spheres, as in encounters.js: ahead, up and radius.
export const body = [[.68,.04,.17],[.28,0,.27],[-.12,0,.3],[-.44,-.02,.2]];
// The space they keep clear: round the turtle and back to the camera, and above it, so the way up to the air is always open.
const clear = {round:1.8, behind:-4.6, front:2, side:1.95, ahead:8.5};
// Where each one swims: ahead, to the right and further down. The first few are the nearest, and no two are level.
const places = [[2.8,2.35,.45],[3.8,-2.4,.6],[5.9,2.8,-.35],[7,-2.8,-.45],[9,.9,.9]];
// How big each one is beside the player's turtle, which is always the biggest. The colours are in turtle-bodies.js.
const sizes = [.88,.76,.94,.66,.82];
const breath = 4.6;

// Turns how one moves into how it swims: its heading, pitch and strokes. It needs `vx`, `vz` and `sink` in metres a second, and
// `pace`, which is how quick its own strokes are. `heading`, `pitch`, `turn` and `beat` then suit `motion` in motion.js.
export function stroking(m,dt,face=0) {
  const speed = Math.hypot(m.vx,m.vz), was = m.way;
  if (speed>.2) m.way += clamp(turned(Math.atan2(m.vx,-m.vz)-m.way)/.25,-1.7,1.7)*dt;
  m.face = near(m.face ?? 0,face,dt,.3);
  m.heading = m.yaw = m.way+m.face;
  m.turn = near(m.turn,clamp((m.way-was)/dt/turnRate,-1,1),dt,.25);
  m.pitch = near(m.pitch,clamp(Math.atan2(-m.sink,Math.max(1.2,speed)),-.7,.7),dt,.3);
  // Strokes, and not radians.
  m.beat += m.pace*clamp(.5+.13*speed,.75,1.45)/strokeSeconds*dt;
}
// A new one, ready for `stroking` and for turtle-bodies.js. `own` picks its size and colours.
export const swimming = (own,random,{x,z,depth},yaw,speed)=>({own,x,z,depth,yaw,heading:yaw,way:yaw,pitch:0,roll:0,turn:0,sink:0,scale:sizes[own%sizes.length]*(.97+.06*random()),
  beat:own*.37+.2*random(),pace:.88+.07*(own*2%5)*(.8+.4*random()),vx:Math.sin(yaw)*speed,vz:-Math.cos(yaw)*speed,distance:Infinity,
  nuzzle:0,toward:0,side:1,wave:0,flipper:1,gaze:0});

export class Turtles {
  // '' for none about, then 'coming', 'together' and 'leaving'.
  state = '';
  members = [];
  age = 0; // How long this state has lasted.
  met = 0; // How many visits have got as far as swimming together.
  // What the player's turtle does about one that waves, in the same terms as a Meeting.
  nuzzle = 0; toward = 0; side = 1;
  wave = 0;
  flipper = 1;
  gaze = 0;
  #random; #clock = 0; #due; #look = 0; #soon; #frame = null; #course = 0; #apart = 0; #tight = 0; #rocks = []; #check = 0; #friend = null; #urgent = false; #narrow = 0;
  #bye = Infinity; #breather = null; #parade = false;

  // `soon` brings them early, for trying it.
  constructor(seed=1,soon=false) {
    this.#random = randomSource(1+Math.abs(Math.round(seed)*48271%2147483646));
    for (let i=0; i<5; i++) this.#random();
    this.#soon = soon;
    this.#due = soon ? gathering.soon : between(gathering.first,this.#random());
  }

  // While this is true, no other animal should come and no race should start.
  get busy() { return this.state==='coming' || this.state==='together'; }
  // Whether it's time for a visit, and how long until it is.
  get due() { return !this.state && this.#clock>=this.#due; }
  get wait() { return this.busy ? gathering.again[0] : Math.max(0,this.#due-this.#clock); }
  set wait(seconds) { this.#due = this.#clock+seconds; }

  // Come now for a parade, if there's room, and stay until `part`. With a `turtle` they go at once, and without one they wave goodbye first.
  call(turtle,few) {
    if (this.state) return;
    this.#parade = true;
    this.#begin(turtle,few);
    this.#parade = !!this.state;
  }
  part(turtle) {
    if (!this.busy) return;
    if (turtle || this.state==='coming') this.#parade = false;
    if (turtle) this.#leave(turtle);
    else if (this.#bye===Infinity) this.#bye = this.age+step;
  }

  // `quiet`, `turn`, `urgent`, `other`, `air`, `few` and `narrow` are as they are for the Pod. `on` hears about
  // breaths. Call this on every step of a dive.
  advance(turtle,{quiet,turn=true,urgent=false,other=false,air=90,few=false,narrow=0},on=()=>{}) {
    this.#clock += step;
    this.age += step;
    this.#urgent = urgent;
    this.#narrow = narrow;
    if (this.busy && (urgent || other)) this.#leave(turtle);
    if (!this.state) {
      if (this.due && turn && quiet && !urgent && !other && air>=gathering.air && this.#clock>=this.#look) {
        this.#look = this.#clock+gathering.retry;
        this.#begin(turtle,few);
      }
      return this.#settle(turtle);
    }
    const frame = this.#frame;
    Object.assign(frame,{x:turtle.x,z:turtle.z,yaw:near(frame.yaw,turtle.heading,step,.6),depth:near(frame.depth,turtle.depth,step,.6),
      busy:near(frame.busy,Math.min(1,Math.abs(turtle.turn)),step,turtle.turn ? .4 : 1.4)});
    this.#survey(turtle);
    if (this.state==='coming') {
      if (this.members.every(m=>m.distance<gathering.joined+m.seat[0]/3) || this.age>gathering.late) {
        this.met++;
        this.#go('together');
        this.members.forEach((m,i)=>{ m.waves = .4+i*gathering.hello; });
        this.#bye = this.#parade ? Infinity : .4+this.members.length*gathering.hello+gathering.swims;
        this.#breather = this.members[1+Math.floor(this.#random()*(this.members.length-1))];
      }
    } else if (this.state==='together') this.#swim(turtle);
    for (const m of this.members) this.#move(m,turtle,on);
    if (this.state==='leaving' && this.members.every(m=>m.distance>gathering.range)) {
      this.members = [];
      this.#parade = false;
      this.#go('');
    }
    this.#settle(turtle);
  }

  #go(state) {
    this.state = state;
    this.age = 0;
  }

  // Set out from one side, out of sight, where there's room for all of it.
  #begin(turtle,few) {
    const random = this.#random;
    if (Math.abs(turtle.turn)>gathering.steady || turtle.avoid) return;
    const here = {...turtle,yaw:turtle.heading}, open = (p,room)=>sandDepth(-p.z)>=Math.max(gathering.sand,p.depth+gathering.under) && roomFor(p,room,p.depth+1);
    if (!open(here,gathering.room) || !gathering.onward.every(far=>open(place(here,far,0),3.5))) return;
    const first = random()<.5 ? -1 : 1, [ahead,side] = gathering.start;
    const way = [first,-first].find(way=>[.25,.5,.75,1].every(t=>open(place(here,ahead-6*(1-t),way*side*t),2.5)));
    if (!way) return;
    const [least,most] = gathering.many, count = few ? gathering.few : this.#parade ? most : least+Math.floor(random()*(most-least+1)), yaw = turtle.heading-way*1.2;
    this.#frame = {...here,busy:0};
    this.#course = turtle.heading;
    this.#apart = this.#tight = this.#check = 0;
    this.#friend = null;
    this.members = places.slice(0,count).map((seat,i)=>{
      const p = place(here,ahead+2.6*(i%2)+1.5*random(),way*(side+2.4*i),1.2*(random()-.4));
      return {...swimming(i,random,{...p,depth:clamp(p.depth,1.2,sandDepth(-p.z)-1.5)},yaw,3.4),seat:[seat[0],seat[1]*way,seat[2]],at:[...seat],drift:[0,1,2].map(()=>[6.28*random(),.25+.3*random()]),waves:Infinity};
    });
    this.#go('coming');
  }

  // Each goes its own way: off ahead to the side it's on, some more and some less. The player can watch them fade into the
  // distance. When the turtle needs air they turn further, to leave the way up alone.
  #leave(turtle) {
    const played = this.state==='together' && this.age>=this.#bye;
    for (const m of this.members) {
      const side = from(turtle,m).side<0 ? -1 : 1, turn = side*(1-.45*this.#narrow)*[.34,.44,.26,.52,.36][m.own]*(this.#urgent ? 2.5 : 1);
      m.exit = turtle.heading+([turn,turn*.4,turn*2,turn*3.5].find(n=>[8,16,24,32,40].every(far=>{
        const p = place({x:m.x,z:m.z,depth:m.depth,yaw:turtle.heading+n},far,0);
        return sandDepth(-p.z)>p.depth+1.5 && roomFor(p,1.5,p.depth+.5);
      })) ?? turn);
      if (!played) m.waves = Infinity;
    }
    this.#due = this.#clock+(this.#soon ? 25 : between(played ? gathering.again : gathering.turned,this.#random()));
    this.#go('leaving');
  }

  // Look for rocks round them now and then, and whether the turtle is getting short of room.
  #survey(turtle) {
    if ((this.#check -= step)>0) return;
    this.#check = .3;
    this.#rocks = rocksAround(turtle,30);
    const tight = turtle.avoid || !roomFor(turtle,gathering.tight) || sandDepth(-turtle.z)<gathering.sand-2;
    this.#tight = tight ? this.#tight+1 : 0;
    if (this.busy && this.#tight>(this.#parade ? 14 : 7)) this.#leave(turtle);
  }

  #swim(turtle) {
    // Turning after a fish is fine. Turning right round means that the turtle would rather go.
    this.#course = near(this.#course,turtle.heading,step,6);
    this.#apart = Math.abs(turtle.heading-this.#course)>gathering.away[0] ? this.#apart+step*(Math.abs(turtle.turn)>staying.hard) : 0;
    if (!this.#parade && this.#apart>gathering.away[1]) return this.#leave(turtle);
    if (this.age-step<this.#bye && this.age>=this.#bye) this.members.forEach((m,i)=>{ m.waves = this.age+i*gathering.bye; });
    if (this.age>=this.#bye+(this.members.length-1)*gathering.bye+gathering.waving) return this.#leave(turtle);
    const m = this.#breather;
    if (m && this.age>this.#bye-gathering.swims+.6) {
      this.#breather = null;
      if (turtle.depth<gathering.breathes) m.up = 0;
    }
  }

  // How far through a wave one is, from 0 to 1 and back.
  #waving(m) {
    const t = this.age-m.waves;
    return this.state==='together' ? smooth(0,.45,t)*smooth(gathering.waving,gathering.waving-.5,t) : 0;
  }

  // Where one is heading for: ahead, to the right and further down from the turtle.
  #goal(m,turtle) {
    const narrow = this.#narrow, wander = m.drift.map(([start,rate])=>Math.sin(start+rate*this.#clock));
    let [ahead,side,down] = m.seat;
    side *= 1-.24*narrow;
    ahead += .7*narrow;
    // They close up while the turtle turns, or they'd swing off the edge of the screen.
    ahead += (3.6+.4*(ahead-3.6)-ahead)*this.#frame.busy*Number(ahead>3.6);
    // It comes nearer to wave.
    const t = this.age-m.waves, nearer = this.state==='together' ? smooth(-1.5,0,t)*smooth(gathering.waving+.4,gathering.waving-.6,t) : 0;
    ahead += .5*nearer*Math.min(0,3.4-ahead);
    ahead += .5*wander[0];
    side += .22*wander[1];
    down += .22*wander[2];
    // Until it's well over to its own side, it goes under the way up and not through it.
    if (ahead<clear.ahead+1 && from(turtle,m).side*Math.sign(side)<clear.side) down = Math.max(down,.35);
    return [ahead,side,down];
  }

  #move(m,turtle,on) {
    let vx, vz, level;
    const sin = Math.sin(turtle.heading), cos = Math.cos(turtle.heading);
    if (this.state==='leaving') {
      const top = Math.min(turtle.speed,fastest)+gathering.parting;
      vx = Math.sin(m.exit)*top;
      vz = -Math.cos(m.exit)*top;
      level = this.#urgent ? Math.max(m.depth,turtle.depth+.8) : m.depth;
    } else {
      const goal = this.#goal(m,turtle), top = turtle.speed+gathering.faster;
      m.at = m.at.map((n,k)=>near(n,goal[k],step,.7));
      const spot = place(this.#frame,...m.at), was = m.target ?? spot;
      m.sx = near(m.sx ?? turtle.speed*sin,clamp((spot.x-was.x)/step,-top,top),step,.35);
      m.sz = near(m.sz ?? -turtle.speed*cos,clamp((spot.z-was.z)/step,-top,top),step,.35);
      m.target = spot;
      vx = (spot.x-m.x)*.9;
      vz = (spot.z-m.z)*.9;
      const ahead = vx*sin-vz*cos, far = m.sx*sin-m.sz*cos+ahead;
      // It slows down for the turtle to catch up and never swims back towards it.
      const least = .4*turtle.speed-Math.min(0,far);
      vx += m.sx;
      vz += m.sz;
      if (far<.4*turtle.speed) {
        vx += sin*(far<0 ? least : .4*turtle.speed-far);
        vz -= cos*(far<0 ? least : .4*turtle.speed-far);
      }
      const flat = Math.hypot(vx,vz), share = Math.min(1,top/(flat || 1));
      vx *= share;
      vz *= share;
      level = spot.depth;
      if (m.up!==undefined) {
        m.up += step;
        if (m.up<breath*.55) level = .3;
        if (!m.puffed && m.depth<.42) {
          m.puffed = true;
          on('breath',m);
        }
        if (m.up>breath) m.up = undefined;
      }
    }
    [vx,vz] = this.#avoid(m,vx,vz);
    const dx = vx-m.vx, dz = vz-m.vz, most = Math.min(3.2*step,Math.hypot(dx,dz)*4*step)/(Math.hypot(dx,dz) || 1);
    m.vx += dx*most;
    m.vz += dz*most;
    m.x += m.vx*step;
    m.z += m.vz*step;
    const floor = Math.max(.6,Math.min(...[0,.35,.7,1.1].map(t=>bottom(m.x+t*m.vx,m.z+t*m.vz)))-.75), speed = Math.hypot(m.vx,m.vz);
    level = clamp(level,m.up===undefined ? .75 : .3,floor);
    m.sink = near(m.sink,clamp((level-m.depth)*1.4,-.6*speed-.5,.6*speed+.5),step,.3);
    // A steep reef comes up quickly, so it goes up over one at a steady rate.
    const next = m.depth+m.sink*step;
    m.depth = Math.max(Math.min(next,floor),next-8*step);
    this.#clear(m,turtle);
    // The flipper on the turtle's side is the one it waves.
    const inner = from(turtle,m).side<0 ? 1 : -1, amount = this.#waving(m);
    if (m.wave<.02) m.flipper = inner;
    m.wave = near(m.wave,amount,step,.12);
    m.gaze = near(m.gaze,gazeAt(m,turtle,m.flipper),step,.3);
    stroking(m,step,m.flipper*gathering.face*amount);
    m.distance = Math.hypot(m.x-turtle.x,m.z-turtle.z,m.depth-turtle.depth);
  }

  // Bend the way it's going round rocks and the others.
  #avoid(m,vx,vz) {
    const on = {x:m.x+.8*m.vx,z:m.z+.8*m.vz};
    for (const rock of this.#rocks) {
      const dx = on.x-rock.x, dz = on.z-rock.z, d = Math.hypot(dx,dz) || 1, close = rock.radius+2.4-d;
      if (close<=0) continue;
      vx += dx/d*close*4;
      vz += dz/d*close*4;
    }
    for (const o of this.members) {
      if (o===m) continue;
      const dx = m.x-o.x, dz = m.z-o.z, d = Math.hypot(dx,dz,1.6*(m.depth-o.depth)) || 1;
      if (d>2.3) continue;
      vx += dx/d*(2.3-d)*2.5;
      vz += dz/d*(2.3-d)*2.5;
    }
    return [vx,vz];
  }

  // Slide it out of the turtle's way, off any rock, and out from between the turtle and the camera.
  #clear(m,turtle) {
    const {ahead,side} = from(turtle,m), down = m.depth-turtle.depth, way = side<0 ? -1 : 1;
    let over = 0;
    if (ahead>clear.behind && ahead<clear.front && Math.abs(down)<clear.round) over = Math.sqrt(clear.round**2-down**2)-Math.abs(side);
    if (ahead>-2 && ahead<clear.ahead && down<-.2) over = Math.max(over,clear.side*smooth(clear.ahead,clear.ahead-2,ahead)*smooth(-.2,-.7,down)-Math.abs(side));
    if (over>0) {
      const move = way*Math.min(over,3.4*step*smooth(0,.4,over)+.2*over*step);
      m.x += Math.cos(turtle.heading)*move;
      m.z += Math.sin(turtle.heading)*move;
    }
    for (const o of this.members) {
      if (o===m) continue;
      const dx = m.x-o.x, dz = m.z-o.z, lower = 1.8*(m.depth-o.depth), wide = .8*(m.scale+o.scale), d = Math.hypot(dx,dz,lower) || .1;
      if (d>=wide) continue;
      const move = Math.min(1.4*step,(wide-d)*4*step)/d;
      m.x += dx*move;
      m.z += dz*move;
    }
    for (const rock of this.#rocks) {
      const dx = m.x-rock.x, dz = m.z-rock.z, d = Math.hypot(dx,dz) || 1, inside = Math.min(6*step,rock.radius+1-d);
      if (inside<=0) continue;
      m.x += dx/d*inside;
      m.z += dz/d*inside;
    }
  }

  // The player's turtle waves back to each one that waves, with the flipper on that side.
  #settle(turtle) {
    const waves = m=>this.state==='together' && this.age>m.waves+.5 && this.age<m.waves+gathering.waving-.35;
    if (!this.#friend) {
      this.#friend = this.members.filter(waves).sort((a,b)=>b.waves-a.waves)[0] ?? null;
      if (this.#friend) {
        this.flipper = from(turtle,this.#friend,turtle.yaw).side<0 ? -1 : 1;
        this.gaze = gazeAt(turtle,this.#friend,this.flipper);
      }
    }
    const m = this.#friend;
    if (m) this.gaze = near(this.gaze,gazeAt(turtle,m,this.flipper),step,.25);
    const still = !!m && waves(m) && this.flipper*from(turtle,m,turtle.yaw).side>0;
    this.wave = near(this.wave,Number(still),step,still ? .2 : .11);
    if (this.wave<.02 && !still) {
      this.wave = 0;
      this.#friend = null;
    }
  }
}
