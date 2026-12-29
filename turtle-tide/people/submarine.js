import { greet } from './divers.js';
import { between, near, smooth } from '../sea/sand.js';
import { from, place } from '../turtle/swim.js';
import { looking } from '../life/alongside.js';
import { Visit } from '../life/visit.js';
import { arrival, gap, outline, roam, seen } from '../life/visitor.js';

// A small yellow submarine with a scientist inside. It comes out of the haze over deep sand, passes
// slowly, and the game takes a turtle that swims up to it to the front of its window, to say hello. Nothing about it can hurt. Every
// value that sets how it behaves is here. Distances are in metres and times in seconds.
export const cruising = {
  some:1, // The share of dives that have any,
  first:[50,110], // and how far into the dive the first one comes.
  again:[90,150], // How long after one the next comes.
  range:38, angle:[5,17], lower:1.5, depth:[4,14],
  across:[1.3,2.3], // It comes across the turtle's way and a little towards it, so the window and the lights show.
  way:40, deep:20, room:6.5, ahead:[4,8,14,22], turn:.2,
  rises:.4, tips:.5,
  speed:.75, // A real one does about .5 metres a second.
  slow:.28, close:[11,6], // It slows down to this as the turtle gets close,
  visited:.65, // and goes this fast in a visit, because the turtle can't swim much slower.
  away:1.5,
  leave:[40,48], // The haze hides it between these distances.
  stays:80,
  trial:{ahead:20,side:5,depth:3,turn:-2.2}, // Where it starts from the turtle, for trying it.
  hides:20 // When something that matters more starts, the haze only closes over it beyond this distance.
};
// Its size, from its middle.
export const craft = {long:3.5, wide:2.4, high:2.5};
// Where the pilot's neck is: right, up and back.
export const seat = [0,-.06,-.97];
// How long the pilot waves, and the rest before the next one.
export const waving = {lasts:4.5, rests:5};

// A visit to it, as visit.js has it. The turtle stops ahead of the window and to one side, where the pilot can see it.
export const hailing = {
  text:'Swim close to the submarine\nto say hello!',
  enough:3, // The words stop after this many whole visits. A visit then only starts once the turtle is `close`, because submarines come often.
  further:0, eye:1.4, past:Infinity, same:-1, // It comes across the turtle's way, so the words can come from any side.
  close:3.5,
  tail:-6, front:9, out:7, tall:6,
  face:3.2, aside:2.5, lower:.35,
  round:[[5.2,0],...[3.6,0,-3.6].flatMap(on=>[[on,4],[on,-4]]),[-5,0]],
  starts:.8, looks:11
};
// What happens there, in seconds from when the view is round: when the pilot waves, when the turtle does, and when the robot arm does.
export const hello = {pilot:[[.4,4.2],[8.2,10.8]], turtle:[[1.4,4.8],[6.4,10.4]], robot:[4.6,8.2], calm:.5};
// From in front, so that the pilot's face shows, with the turtle beside the window.
const round = {...looking, tail:1.6, face:2.85, front:2.85, calm:.97, along:[-4,1,3,6]};
// What has to be in the picture: the hatch, the skids and both sides of the window.
const window_ = [[.9,1.3,0],[1.2,-1.1,0],[1.2,0,.95],[1.2,0,-.95]];
const during = (spans,t)=>spans.some(([start,end])=>t>start && t<end);

// Spheres that fill it, for moving the turtle aside: ahead, up, radius, right.
const shape = [
  [[1.15,0,.62],[.6,0,.88],[-.2,0,.94],[-.9,0,.74],[-1.4,.05,.45]],
  [[-.2,1,.36]],
  ...[-1,1].flatMap(side=>[
    [[1.3,-1.1,.12,side*.72],[-.9,-1.1,.12,side*.72]],
    [[1.05,-.8,.2,side*.5],[1.3,-.95,.2,side*.7],[1.6,-.9,.16,side*.2]],
    [[-.35,.1,.26,side*1.02]],
    [[-1.5,.1,.24,side*.5]]
  ])
];

export class Submarine {
  craft = null;
  visit = new Visit(hailing,round);
  #soon;

  constructor(soon=false) { this.#soon = soon; }

  get members() { return this.craft ? [this.craft] : []; }
  // Whether the turtle is on its way to it and hasn't visited it yet,
  get coming() { const m = this.craft; return !!m && !m.leaving && this.visit.coming; }
  // or is in a visit to it.
  get gazing() { return this.visit.on; }

  begin(turtle,random) {
    this.craft = arrival(turtle,cruising,random,this.#soon) ?? null;
    if (this.craft) {
      Object.assign(this.craft,{pilot:{look:0,smile:.4,wave:0},waved:0,robot:0,hand:1});
      this.visit.begin();
    }
    return !!this.craft;
  }

  parts() { return outline(this.craft,shape); }

  // Returns true once it has gone. `hurry` sends it off early, and `climbing` is true when the turtle
  // is on its way up for air.
  advance(turtle,dt,hurry=false,climbing=false) {
    const m = this.craft;
    // It never leaves during a visit, and a trial keeps it while the turtle is near.
    if (!hurry && m.age>cruising.stays-1 && (this.gazing || this.#soon && m.distance<25)) m.age = cruising.stays-1;
    m.leaving ||= hurry;
    if (seen(m,turtle,cruising,hurry && m.distance>cruising.hides,dt)) {
      this.craft = null;
      this.visit.drop();
      return true;
    }
    this.visit.approach(turtle,m,dt);
    const p = from(turtle,m), close = smooth(...cruising.close,p.away);
    // It never comes down on a turtle that needs the way up.
    const above = climbing && p.down<.5 && Math.hypot(p.ahead,p.side)<6;
    const speed = m.leaving ? cruising.away : this.gazing ? cruising.visited : between([cruising.speed,cruising.slow],close);
    roam(m,turtle,cruising,speed,above ? Math.min(m.depth,m.cruise) : m.cruise+.35*Math.sin(m.age*.21+m.phase),dt);
    m.roll = .025*Math.sin(m.age*.8);
    m.act = near(m.act,m.speed/cruising.speed,dt,1); // How hard its propellers work.
    m.beat += dt*(3+5*m.act);
    this.#watch(turtle,m,dt);
    m.distance = p.away>8 ? p.away-1.5 : gap(turtle,this.parts());
  }

  // The pilot looks at a turtle in front of the window, smiles, and waves now and then.
  #watch(turtle,m,dt) {
    const at = place(m,-seat[2],0), found = greet({...at,depth:m.depth-seat[1],yaw:m.yaw},turtle,0);
    const {visit} = this, {age} = visit, calm = visit.still ? hello.calm : 1;
    m.waved = found.wave>.3 ? (m.waved+dt)%(waving.lasts+waving.rests) : 0;
    const wave = visit.on ? Number(during(hello.pilot,age)) : found.wave*(m.waved<waving.lasts ? 1 : 0);
    // The arm away from the turtle, which would hide the other one.
    if (m.robot<.01) m.hand = -visit.side;
    m.robot = near(m.robot,calm*Number(during([hello.robot],age)),dt,.35);
    visit.wave(turtle,{...at,depth:m.depth-seat[1]},during(hello.turtle,age),dt);
    m.pilot = {look:near(m.pilot.look,found.look,dt,.5),smile:near(m.pilot.smile,found.smile,dt,.5),wave:near(m.pilot.wave,wave,dt,.4)};
  }

  // The turtle's speed, how it's steered, and the end of its visit, as in visit.js. `hellos` is how many whole visits the player has had.
  pace(turtle,speed,{hellos=0,...conditions}) { return this.visit.pace(turtle,speed,this.craft,()=>this.parts(),{...conditions,asks:hellos<hailing.enough}); }
  steer(turtle,across,down) { return this.visit.steer(turtle,across,down); }
  swimOn() { this.visit.swimOn(); }

  // The view of the two together, as `view` in face.js has it for a humpback.
  view(turtle,narrow) {
    const m = this.craft, {blend} = this.visit;
    if (!m || !blend) return;
    const {ahead} = from(m,turtle,m.yaw);
    return {yaw:this.visit.yaw(turtle,m,ahead),reach:3.5+1.4*narrow,blend,m,ahead,arm:this.visit.side,holds:outline({...m,roll:0},window_.map(([on,up,right])=>[[on,up,0,right]]))};
  }
}
