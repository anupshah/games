import { looking, reaches } from './alongside.js';
import { Visit } from './visit.js';
import { near, smooth, turned } from '../sea/sand.js';
import { clamp, from, place } from '../turtle/swim.js';
import { arrival, free, gap, outline, roam, seen } from './visitor.js';

// A whale shark, the biggest fish there is, and harmless. One comes in every dive, and again in a long one. The game takes the turtle
// along it to its face and keeps the two level for a few seconds. Every value that sets how it behaves is here. Distances are in metres and
// times in seconds.
// Its shape is 10 m long, and it's drawn this many times bigger.
export const big = 1.8;
export const gliding = {
  some:1, // The share of dives that have one,
  first:[60,170], // and how far into the dive it comes.
  again:[600,1200], // How long after one the next comes.
  range:50, // It comes out of the haze this far off,
  angle:[6,14], // this many degrees to the side of straight ahead.
  lower:1.5, // This much deeper than the turtle,
  depth:[5.2,14], // between these depths, so its tail stays under the surface.
  across:[.18,.36],
  way:70, deep:38, room:14, ahead:[7,14,22,32,44], turn:.1,
  rises:.35, tips:.5,
  speed:1.1, // About as fast as a real one, and a third of the turtle's slowest.
  away:2.2, // As it leaves.
  leave:[52,61], // The haze hides it between these distances.
  stays:85,
  trial:{ahead:22,side:5.3,depth:5.2,turn:0}, // Where it starts from the turtle, for trying it.
  beats:.3 // Tail beats a second.
};
// How its tail swings: how far, where along it the swing starts and is widest, and how much later it
// reaches the tail. `nod` is how far its head swings the other way.
export const swimming = {swing:.62, from:-1.5, to:5, lag:.46, nod:.05};
// How it turns its head to look at the turtle: how far, in radians, and where along it the bend starts and ends.
export const facing = {turn:.27, from:-.8, to:-3.8, joint:-1.2};
// It takes a slow mouthful of water now and then. The lower lip drops and the upper one lifts, from the hinge forward.
// `wide` is how many times further it opens for a turtle that's by its face.
export const feeding = {hinge:-3.4, drop:.34, lift:.06, every:13, lasts:6.5, wide:2.4};
// A visit to it, as visit.js has it. The turtle goes along it to beside its eye, and the view swings round to show the two together from any
// part of it, as beside a humpback.
export const beside = {
  text:'Swim close to the whale shark\nto see what it does!',
  enough:3, // The words stop after this many whole visits, as a humpback's do. A visit then only starts once the turtle is near.
  further:10, // The words come from this much further off than a humpback's, because it's longer.
  eye:4.3*big, past:6*big,
  tail:-14, front:14.5, // The view swings round once the turtle is between these, along the shark,
  out:11.5, tall:9.5, // and no further than this to the side, or above and below.
  face:7.6, aside:5.3, lower:.6, // Where the turtle stops: ahead of its middle, out from its middle and below it.
  round:[[14,0],...[12.5,4,-4,-12.5].flatMap(on=>[[on,7.2],[on,-7.2]]),[-14,0]], // The places to go round it by, ahead of its middle and to the right.
  starts:.8, // The view has to be this far round first, or its mouth would open out of the picture.
  looks:12.6 // How long the turtle stays.
};
// What it does with a turtle by its face, in seconds from when the view is round. It turns its head and leans over to look, and some
// of its striped fish go and circle the turtle. The turtle waves. Then it swallows a cloud of plankton in two huge mouthfuls.
export const meeting = {
  looks:[0,1.5,11.2,12.6], // Each has when it starts, when it's all there, when it starts to end and when it's over.
  fish:[.6,10.8],
  waves:[1.5,4.3],
  plankton:[1.8,3.6,10.6,12],
  gulps:[[4,5.4,6.8,7.9],[8.2,9.6,11,12.2]],
  lean:.2, // How far it leans over, in radians.
  clear:[3.8,5.1], // It only turns its head as far as there's room for, with the turtle between these distances from its middle line.
  ring:1.6, spin:1.7, // How far from the turtle its fish circle, and how fast.
  motes:240, shrimps:9, flow:[.05,.5], // How many pieces of plankton, one in this many of them a tiny shrimp, and how fast they're drawn in with its mouth shut and wide open.
  calm:.5 // How much of the turning, the circling and the plankton there is with reduced motion.
};
// The view beside it goes further round than for a humpback, to look back at its open mouth from in front.
const shown = -.4; // By its face the picture holds the shark from its open mouth back to here. Its tail runs out of the picture, so it looks as big as it is.
const round = {...looking, tail:1.0, face:2.5, front:2.66, calm:.94, along:[-5,3,5.4,8]};
const during = ([start,full,ends,over],t)=>smooth(start,full,t)*smooth(over,ends,t);
// Its head and shoulders are much wider than they're tall, so there's a line down each side of them.
const flank = side=>[[4.35,-.03,.5,.45],[3.6,-.06,.70,.42],[2.6,-.06,.83,.33],[1.4,-.02,.87,.18],[.2,.05,.78,.08]].map(([ahead,up,radius,right])=>[ahead,up,radius,side*right]);
const body = [
  flank(1), flank(-1),
  [[.2,.05,.78],[-1,.11,.58],[-2.2,.16,.36],[-3.3,.22,.2],[-4,.25,.12]],
  [[2,-.62,.16,1.12],[1.55,-.85,.13,1.67],[1.05,-1.08,.09,2.18]],
  [[2,-.62,.16,-1.12],[1.55,-.85,.13,-1.67],[1.05,-1.08,.09,-2.18]],
  [[-.15,1,.14],[-.55,1.55,.09]],
  [[-4.1,.75,.13],[-4.6,1.5,.11],[-4.9,2,.08]]
];
const long = 5*big;
const larger = lines=>lines.map(line=>line.map(part=>part.map(n=>n*big)));
// The parts of it that have to be in the picture: a little water ahead of it, the lips of its open mouth, and its back as far as `shown`.
const mouth = [[5.7,-.4,0,0],[5,.32,0,0],[4.95,-1.02,0,0],[4.8,-.5,0,.9],[4.8,-.5,0,-.9]];

// Where the small fish that swim with it are: ahead, up and to the right of its middle.
const shoal = [[5.5,-.5,.3],[5.9,-.15,-.4],[5.3,-.8,-.55],[5.0,-1.05,.5],[4.2,-1.15,-.2],[3.4,-1.25,.65],[5.7,.45,.15],[1.2,-1.35,-.45],[.3,-1.25,.35]];
const curious = [0,2,3,1,6]; // The ones that circle the turtle, in the order they leave.
const dice = (i,k)=>(i*[.618034,.754878,.569840,.327][k]+.13*k)%1;

export class WhaleShark {
  shark = null;
  fish = []; // The striped ones round its head.
  visit = new Visit(beside,round);
  #soon; #met = 0; #flow = 0; #cloud = 0; #spin = 0; #turtle;

  constructor(soon=false) { this.#soon = soon; }

  get members() { return this.shark ? [this.shark] : []; }
  // Whether the turtle is on its way to it and hasn't visited it yet,
  get coming() { const m = this.shark; return !!m && !m.leaving && this.visit.coming; }
  // or is in a visit to it.
  get gazing() { return this.visit.on; }

  // Bring it, if there's room. Returns whether it came.
  begin(turtle,random) {
    this.shark = arrival(turtle,gliding,random,this.#soon) ?? null;
    if (this.shark) {
      Object.assign(this.shark,{scale:big,towards:0});
      this.visit.begin();
    }
    return !!this.shark;
  }

  // The parts that push the turtle aside, and that the camera keeps out of.
  parts() {
    const m = this.shark, chin = -.1-.3*m.act;
    return this.#outline(m,larger([...body,[[4.5,chin,.28,.45],[4.5,chin,.28,-.45]]]));
  }
  // The same bends as `swinging` in gentle-bodies.js.
  #outline(m,lines) {
    const {swing,from:start,to,lag} = swimming, {turn,from:first,to:last,joint} = facing;
    return outline(m,lines,far=>{
      const ahead = far/big, bend = Math.sin(turn*m.towards*smooth(first,last,-ahead))*Math.max(0,ahead+joint);
      return big*(bend+swing*smooth(start,to,-ahead)*Math.sin(m.phase+m.beat+lag*ahead));
    });
  }

  // Returns true once it has gone. `hurry` sends it off early.
  advance(turtle,dt,hurry=false) {
    const m = this.shark;
    // It never leaves during a visit, and a trial keeps it until there has been one.
    if (!hurry && m.age>gliding.stays-1 && (this.gazing || this.#soon && !this.visit.done && m.distance<30)) m.age = gliding.stays-1;
    this.#turtle = turtle;
    const gone = seen(m,turtle,gliding,hurry,dt);
    if (gone) {
      this.shark = null;
      this.fish = [];
      this.#cloud = 0;
      this.visit.drop();
      return true;
    }
    this.visit.approach(turtle,m,dt);
    roam(m,turtle,gliding,m.leaving ? gliding.away : gliding.speed,m.leaving ? m.cruise+16 : m.cruise,dt);
    m.beat += dt*2*Math.PI*gliding.beats*Math.min(1.6,.4+.6*m.speed/gliding.speed);
    const t = (m.age+m.own*feeding.every)%feeding.every/feeding.lasts;
    this.#meet(m,turtle,.10+.75*smooth(0,.3,t)*smooth(1,.6,t),dt);
    const away = from(turtle,m).away;
    m.distance = away>long+8 ? away-long : gap(turtle,this.parts());
    this.#school(m,turtle,dt);
  }

  // Everything it does with the turtle eases in and out, whatever ends it. `usual` is how wide its mouth would be.
  #meet(m,turtle,usual,dt) {
    const {looks,waves,plankton,gulps,lean,clear,calm} = meeting, {visit} = this, t = visit.age, still = visit.still ? calm : 1;
    const {side,down} = from(m,turtle,m.yaw), hand = visit.side, seen = smooth(.3,.7,visit.amount);
    this.#met = near(this.#met,Number(this.gazing),dt,.6);
    const turning = still*during(looks,t)*smooth(...clear,Math.hypot(side,down));
    m.towards = near(m.towards,hand*turning,dt,.4);
    m.roll = near(m.roll,-hand*lean*still*during(looks,t),dt,.5);
    const wide = feeding.wide*seen*Math.max(...gulps.map(g=>during(g,t)));
    m.act = near(m.act,Math.max(wide,usual+(.1-usual)*this.#met),dt,.15);
    this.#cloud = near(this.#cloud,during(plankton,t),dt,.3);
    this.#flow += dt*(visit.still ? .6 : 1)*(meeting.flow[0]+(meeting.flow[1]-meeting.flow[0])*Math.min(1,m.act/feeding.wide));
    this.#spin += dt*meeting.spin*still;
    visit.wave(turtle,place(m,4.3*big,0),t>waves[0] && t<waves[1],dt);
  }

  // The plankton: a loose cloud of pale and pinkish specks and tiny shrimps ahead of the shark and round the turtle. They drift until
  // its mouth opens, and then they swirl into it faster and faster. `star` is what effects.js draws: 4 to 5 is a speck, from cream to
  // pink, and 6 to 7 a shrimp, by how far round it's turned.
  get plankton() {
    const m = this.shark, body = this.#turtle, amount = this.#cloud;
    if (!m || !body || amount<.01) return [];
    const {side,down} = from(m,body,m.yaw), hand = Math.sign(side) || 1, open = Math.min(1,m.act/feeding.wide);
    const [lips] = this.#outline(m,larger([[[4.7,-.05-.4*open,0,0]]])), to = from(m,lips,m.yaw);
    return Array.from({length:Math.round(meeting.motes*(this.visit.still ? meeting.calm : 1))},(_,i)=>{
      const [a,b,c,d] = [0,1,2,3].map(k=>dice(i+1,k)), t = (this.#flow+a)%1, pull = t**2.4, late = 1-pull;
      const wobble = .22*late*Math.sin(m.age*1.3+i), swirl = .9*Math.sin(Math.PI*pull), turn = 2*Math.PI*a+5*pull;
      const p = place(m,to.ahead+late*(7.5*b-.6)-1.4*pull,to.side*pull+late*hand*(8.6*c-1.6)+pull*(c-.5)*1.9+swirl*Math.cos(turn)+wobble,
        to.down*pull+late*((d-.5)*5.4+.6*clamp(down,-2,2))+pull*(d-.5)*1.3*open+swirl*Math.sin(turn)+wobble);
      // Those that would go through the turtle fade out before its shell.
      const past = smooth(.5,1,Math.hypot(p.x-body.x,p.z-body.z,p.depth-body.depth)), shrimp = i%meeting.shrimps===0;
      const spin = (b+(this.visit.still ? 0 : .05*Math.sin(m.age*3+i)+.6*pull)+1)%1;
      return {x:p.x,y:-p.depth,z:p.z,size:shrimp ? .13+.06*c : .03+.05*c*d+.02*b,alpha:amount*past*smooth(0,.14,t)*smooth(1,.94,t),star:shrimp ? 6+.99*spin : 4+.99*b};
    });
  }

  #school(m,turtle,dt) {
    const [leave,back] = meeting.fish, {age} = this.visit;
    this.fish = shoal.map(([ahead,up,right],i)=>{
      const old = this.fish[i], t = m.age*.9+i*2.1, turn = curious.indexOf(i), goes = turn>=0 && age>leave+.25*turn && age<back+.15*turn;
      const gone = clamp((old?.gone ?? 0)+(goes ? dt/1.8 : -dt/1.8),0,1), share = smooth(0,1,gone);
      const p = place(m,ahead*big+.22*Math.sin(t*.7),right*big+.16*Math.sin(t),-up*big+.10*Math.sin(t*1.3));
      if (share) {
        const a = this.#spin+turn*2*Math.PI/curious.length, {ring} = meeting;
        const to = {x:turtle.x+ring*Math.cos(a),z:turtle.z+ring*Math.sin(a),depth:turtle.depth-.1+.4*Math.sin(2*a+turn)};
        for (const axis of ['x','z','depth']) p[axis] += share*(to[axis]-p[axis]);
      }
      // They make way for the turtle.
      const v = [p.x-turtle.x,p.z-turtle.z,p.depth-turtle.depth], d = Math.hypot(...v) || 1, push = 1.1*smooth(1.7,.4,d)/d;
      const shift = v.map((n,k)=>near(old?.shift[k] ?? 0,n*push,dt,.35));
      // One on its way to the turtle or back, or going round it, faces the way it swims.
      const swims = m.yaw+.12*Math.cos(t), goesTo = old && gone ? Math.atan2(p.x+shift[0]-old.x,old.z-p.z-shift[1]) : swims;
      const yaw = old && gone ? old.yaw+turned(goesTo-old.yaw)*(1-Math.exp(-dt/.12)) : old ? old.yaw+turned(swims-old.yaw)*(1-Math.exp(-dt/.3)) : swims;
      return {x:p.x+shift[0],z:p.z+shift[1],depth:Math.max(.4,p.depth+shift[2]),shift,yaw,pitch:m.pitch,gone,phase:i*1.9,beat:m.age*9,clear:m.clear,scale:.85+.3*((i*.37)%1)};
    });
  }

  // The turtle's speed, how it's steered, and the end of its visit, as in visit.js. `giants` is how many whole visits the player has had.
  pace(turtle,speed,{giants=0,...conditions}) { return this.visit.pace(turtle,speed,this.shark,()=>this.parts(),{...conditions,asks:giants<beside.enough}); }
  steer(turtle,across,down) { return this.visit.steer(turtle,across,down); }
  swimOn() { this.visit.swimOn(); }

  // The view of the two together, as `view` in face.js has it for a humpback. `frameFace` keeps the places in `holds` in the picture.
  view(turtle,narrow) {
    const m = this.shark, {blend} = this.visit;
    if (!m || !blend) return;
    const ahead = from(m,turtle,m.yaw).ahead/big, by = smooth(1,4.5,ahead), front = reaches(Math.min(4.4,ahead));
    const tail = ahead-1+by*(shown-ahead+1), shift = Math.min(0,front-5);
    const holds = this.#outline({...m,roll:0},larger([mouth.map(([a,...rest])=>[a+shift,...rest]),[[tail,1.2,0],[tail,-.8,0]]]));
    return {yaw:this.visit.yaw(turtle,m,ahead),reach:3.8+2.2*narrow+.8*by,blend,m,ahead,arm:this.visit.side,holds};
  }
}
