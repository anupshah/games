import { shell, spheres } from './encounters.js';
import { sideOf, wayOf } from './family.js';
import { turned } from '../sea/sand.js';
import { clamp, from, near, place, step, turnRate, verticalRate } from '../turtle/swim.js';

// How the turtle is steered round a family of three humpbacks, to beside each one in turn. What each whale does there is in family.js and
// face.js, and face.js says when a visit starts and ends. The turtle stays on one side of the family for the whole visit, so the view
// never has to swing across to the other side. Every value is here. Distances are in metres and times in seconds.
export const touring = {
  after:1.2, // A visit starts this long after the words that lead to a whale have come,
  close:8, // or as soon as the turtle is this near to any of the family, however it got there.
  air:40, shallow:4, // A turtle that's climbing isn't stopped if it has less oxygen than this, or if it's this near the top.
  stops:{ // Where the turtle goes for each of them: ahead of its middle, out from its middle and below it.
    mother:[2.2,4.6,.9],
    calf:[.9,6.3,.4], // The calf comes out to it from its mother's side.
    escort:[2.05,4.4,.84]
  },
  leaves:1.3, // It draws this much further ahead of the mother for her goodbye, so that her flipper comes up behind it.
  wider:[0,1.5,3], // How much further out it can stop if something is in the way,
  room:.8, // with this much room between it and any whale on the way.
  most:4, gains:.9, // The most it gains on the whales, and how quickly it closes each metre that's left.
  quickens:.45, slowest:.5, // How gently its speed changes, and the slowest it swims.
  turns:2, there:1, // How firmly it's turned, and how near it has to be to have arrived.
  faces:.5, // The cosine of the most it can be turned from the family's way then. It has to point well across to keep its place while they turn.
  waypoint:1.6, looks:.4, // It goes on to the next part of the way this near to the end of one, and looks this often for anything in the way.
  loses:14, // A meeting ends if the turtle is pushed this far from the whale.
  patience:20, // If a whale hasn't noticed it after this long, it goes on to the next one.
  hands:1.4, parts:.6, // How long the player's steering and the turtle's own speed take to come back at the end. Meanwhile it turns this far out from
  // the family, in radians, so it doesn't swim on under one of them.
  idle:.2 // It finishes that turn even after the steering is back, unless the player steers at least this hard, from 0 to 1.
};
// The nearest one comes first. The mother is between the other two, so nobody is passed on the way to another.
const orders = {mother:['mother','calf','escort'],calf:['calf','mother','escort'],escort:['escort','mother','calf']};
const roles = Object.keys(orders);

export const isFamily = members=>members.length===3 && roles.every(role=>members.some(m=>m.role===role));

const size = v=>Math.hypot(...v), less = (a,b)=>a.map((n,k)=>n-b[k]);

export class Tour {
  on = false;
  whale; hand = 1; // The one it's going to or is with, and the side of the family that it stays on.
  there = false; // Whether it has arrived.
  count = 0; // How many of them have finished in this visit.
  speed = 0; across = 0; down = 0;
  #left = []; #time = 0; #way = []; #look = 0; #frame; #met = new WeakSet(); #waits = false;

  // Whether any of the family is still to be met.
  owes(family) { return family.some(m=>!this.#met.has(m)); }

  begin(body,family) {
    const left = family.filter(m=>!this.#met.has(m)), eye = m=>from(body,place({...m,yaw:wayOf(m)},2.8*m.scale,0));
    const before = left.filter(m=>eye(m).ahead>0), first = (before.length ? before : left).reduce((a,b)=>eye(b).away<eye(a).away ? b : a);
    const mother = family.find(m=>m.role==='mother'), calf = family.find(m=>m.role==='calf');
    const {side} = from(first.role==='escort' ? first : mother,body,wayOf(mother));
    // A turtle that comes up between the calf and its mother meets the mother first.
    const inner = first.role==='calf' && side*sideOf(calf)<Math.abs(calf.side), order = orders[inner && left.includes(mother) ? 'mother' : first.role];
    this.hand = Math.abs(side)>1 ? Math.sign(side) : -sideOf(calf);
    this.#left = order.map(role=>left.find(m=>m.role===role)).filter(Boolean);
    this.on = true;
    this.count = 0;
    this.speed = body.speed;
    this.#frame = undefined;
    this.next();
  }
  // Go on to the next one. One that never noticed the turtle is done with too, or it would start another visit. Returns false once there are none left.
  next() {
    if (this.whale) this.#met.add(this.whale);
    this.whale = this.#left.shift();
    this.#time = this.#look = 0;
    this.#way = [];
    this.there = false;
    return !!this.whale;
  }
  // Whether the turtle has been pushed right away from a whale that it was with.
  lost(body) { return from(this.whale,body,wayOf(this.whale)).away>touring.loses; }
  // What to steer as it leaves the family.
  away(body) { return this.#turn(body,this.#frame.yaw+this.hand*touring.parts); }
  #turn(body,way) { return clamp(touring.turns*turned(way-body.heading)/(turnRate*body.agile),-1,1); }
  end() {
    this.on = this.there = false;
    this.whale = undefined;
  }
  // The rest of them never start another visit.
  forget(family) { family.forEach(m=>this.#met.add(m)); }

  // The side of its mother that the calf should be on, or 0 for wherever it is. It crosses over her back out of the way before she
  // looks at the turtle, and comes back for its own turn, setting off as she finishes her goodbye.
  calf(leaving) {
    const calls = m=>m?.role==='calf';
    if (!this.on) return 0;
    return calls(this.whale) || leaving && calls(this.#left[0]) ? this.hand : this.whale.role==='mother' ? -this.hand : 0;
  }

  // Steer for one step. `late` is true for the mother's goodbye, and `met` once the whale has noticed the turtle. Returns false if it's taking too long.
  advance(body,family,{late=false,met=false}={}) {
    const mother = family.find(m=>m.role==='mother'), frame = {x:mother.x,z:mother.z,depth:mother.depth,yaw:wayOf(mother)};
    const was = this.#frame ?? frame, here = (({ahead,side,down})=>[ahead,side,down])(from(frame,body,frame.yaw));
    this.#frame = frame;
    if (!met) this.#time += step;
    if ((this.#look -= step)<=0) {
      this.#look = touring.looks;
      this.#plan(here,family,frame,late);
    }
    if (this.#way.length>1 && size(less(this.#way[0],here))<touring.waypoint) this.#way.shift();
    const [to] = this.#way, last = this.#way.length===1, off = less(to,here), far = size(off);
    this.there = last && !this.#waits && far<touring.there && Math.cos(body.heading-frame.yaw)>touring.faces;
    const gain = Math.min(touring.most,last ? touring.gains*far : touring.most)/(far || 1);
    // It goes along with the family, which turns now and then, and closes the distance as well.
    const now = place(frame,...to), then = place(was,...to), sin = Math.sin(frame.yaw), cos = Math.cos(frame.yaw), [ahead,side,down] = off.map(n=>n*gain);
    const x = (now.x-then.x)/step+ahead*sin+side*cos, z = (now.z-then.z)/step-ahead*cos+side*sin, fast = Math.hypot(x,z);
    const way = fast>touring.slowest ? Math.atan2(x,-z) : frame.yaw;
    this.across = this.#turn(body,way);
    this.speed = near(this.speed,Math.max(touring.slowest,fast*Math.max(0,Math.cos(way-body.heading))),step,touring.quickens);
    this.down = clamp((down+(now.depth-then.depth)/step)/verticalRate(body.depth,down),-1,1);
    return this.#time<touring.patience;
  }

  // Where to stop for the whale, from the mother: ahead, to the right and below. It's from the whale's own place in the family, whatever it's doing.
  #stop(late,wider=0) {
    const {role,ahead,side,up} = this.whale, [on,out,low] = touring.stops[role], {hand} = this;
    return [ahead+on+(late ? touring.leaves : 0),(role==='calf' ? hand*Math.abs(side) : side)+hand*(out+wider),low-up];
  }

  // Straight there if nothing is in the way, or else round the whales by the shortest way.
  #plan(here,family,frame,late) {
    const found = [];
    for (const m of family) spheres('whale',m,(x,depth,z,radius)=>{
      const {ahead,side,down} = from(frame,{x,z,depth},frame.yaw);
      found.push([[ahead,side,down],radius+shell+touring.room]);
    });
    const tight = p=>found.some(([at,room])=>size(less(p,at))<room);
    const goal = touring.wider.map(wider=>this.#stop(late,wider)).find((p,i,all)=>!tight(p) || i===all.length-1);
    // A turtle that's already closer than that only has to come no nearer.
    const clear = (a,b)=>{
      const way = less(b,a), length = size(way)**2 || 1;
      return found.every(([at,room])=>{
        const to = less(at,a), t = clamp(way.reduce((sum,n,k)=>sum+n*to[k],0)/length,0,1), least = Math.min(size(to),size(less(at,b)))-.05;
        return size(less(to,way.map(n=>n*t)))>Math.min(room,least);
      });
    };
    this.#waits = false;
    if (clear(here,goal)) return void (this.#way = [goal]);
    if (this.#way.length>1 && [here,...this.#way.slice(0,-1)].every((p,i)=>clear(p,i<this.#way.length-1 ? this.#way[i] : goal))) return void (this.#way = [...this.#way.slice(0,-1),goal]);
    const places = [here,goal,...family.flatMap(m=>{
      const {ahead,side} = from(frame,m,frame.yaw), k = m.scale;
      return [...[9.5,3,-3,-10].flatMap(on=>[-1,1].map(way=>[on,way*(5.6+.6/k)])),[10.5,0],[-11,0]].map(([on,out])=>[ahead+on*k,side+out*k,goal[2]]);
    })];
    const far = places.map((_,i)=>i ? Infinity : 0), back = [], left = new Set(places.keys());
    while (left.size) {
      const i = [...left].reduce((a,b)=>far[b]<far[a] ? b : a);
      left.delete(i);
      if (i===1 || far[i]===Infinity) break;
      for (const j of left) {
        const total = far[i]+size(less(places[j],places[i]));
        if (total<far[j] && clear(places[i],places[j])) [far[j],back[j]] = [total,i];
      }
    }
    if (far[1]===Infinity) {
      // Wait here for whatever is in the way to move.
      this.#way = [here];
      this.#waits = true;
      return;
    }
    const way = [];
    for (let i=1; i; i=back[i]) way.unshift(places[i]);
    this.#way = way;
  }
}
