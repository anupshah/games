import { spheres } from './encounters.js';
import { sideOf, wayOf } from './family.js';
import { Pilot, piloting } from './pilot.js';
import { turned } from '../sea/sand.js';
import { from, place } from '../turtle/swim.js';

// How the turtle is steered round a family of three humpbacks, to beside each one in turn, or to beside a lone one that crosses its way.
// What each whale does there is in family.js and face.js, and face.js says when a visit starts and ends. The turtle stays on one side of them
// for the whole visit, so the view never has to swing across to the other side. pilot.js does the steering. Distances are in metres.
export const touring = {
  stops:{ // Where the turtle goes for each of them: ahead of its middle, out from its middle and below it.
    mother:[2.2,4.6,.9], // A lone whale too.
    calf:[.9,6.3,.4], // The calf comes out to it from its mother's side.
    escort:[2.05,4.4,.84]
  },
  // A lone whale crosses the turtle's way. There's no visit if it's going nearly the opposite way, as the cosine of the angle between them,
  // or if it's this far past where they'd meet, because it's leaving.
  lone:{against:-.8, latest:12},
  leaves:1.3 // It draws this much further ahead of the mother for her goodbye, so that her flipper comes up behind it.
};
// The nearest one comes first. The mother is between the other two, so nobody is passed on the way to another.
const orders = {mother:['mother','calf','escort'],calf:['calf','mother','escort'],escort:['escort','mother','calf']};
const roles = Object.keys(orders);

const size = m=>m.scale ?? 1, leader = group=>group.find(m=>m.role==='mother') ?? group[0]; // Everything is measured from the leader.
const isFamily = group=>group.length===3 && roles.every(role=>group.some(m=>m.role===role));
export const isLone = group=>group.length===1 && !group[0].role && size(group[0])>=.9;
export const isGroup = group=>isFamily(group) || isLone(group);

export class Tour extends Pilot {
  whale; // The one it's going to or is with.
  count = 0; // How many of them have finished in this visit.
  #left = []; #met = new WeakSet();

  // Whether any of the group is still to be met.
  owes(group) { return group.some(m=>!this.#met.has(m)) && !(isLone(group) && group[0].travel>touring.lone.latest); }

  begin(body,group) {
    const left = group.filter(m=>!this.#met.has(m)), eye = m=>from(body,place({...m,yaw:wayOf(m)},2.8*size(m),0));
    const before = left.filter(m=>eye(m).ahead>0), first = (before.length ? before : left).reduce((a,b)=>eye(b).away<eye(a).away ? b : a);
    const mother = leader(group), calf = group.find(m=>m.role==='calf');
    const {side} = from(first.role==='escort' ? first : mother,body,wayOf(mother));
    // A turtle that comes up between the calf and its mother meets the mother first.
    const inner = first.role==='calf' && side*sideOf(calf)<Math.abs(calf.side), order = orders[inner && left.includes(mother) ? 'mother' : first.role];
    this.hand = Math.sign(Math.abs(side)>1 ? side : calf ? -sideOf(calf) : turned(body.heading-mother.yaw)) || 1;
    this.#left = order ? order.map(role=>left.find(m=>m.role===role)).filter(Boolean) : left;
    this.count = 0;
    this.start(body);
    this.next();
  }
  // Go on to the next one. One that never noticed the turtle is done with too, or it would start another visit. Returns false once there are none left.
  next() {
    if (this.whale) this.#met.add(this.whale);
    this.whale = this.#left.shift();
    this.setOff();
    return !!this.whale;
  }
  // Whether the turtle has been pushed right away from a whale that it was with.
  lost(body) { return from(this.whale,body,wayOf(this.whale)).away>piloting.loses; }
  end() {
    super.end();
    this.whale = undefined;
  }
  // The rest of them never start another visit.
  forget(group) { group.forEach(m=>this.#met.add(m)); }

  // The side of its mother that the calf should be on, or 0 for wherever it is. It crosses over her back out of the way before she
  // looks at the turtle, and comes back for its own turn, setting off as she finishes her goodbye.
  calf(leaving) {
    const calls = m=>m?.role==='calf';
    if (!this.on) return 0;
    return calls(this.whale) || leaving && calls(this.#left[0]) ? this.hand : this.whale.role==='mother' ? -this.hand : 0;
  }

  // Steer for one step. `late` is true for the mother's goodbye, and `met` once the whale has noticed the turtle. Returns false if it's taking too long.
  advance(body,group,{late=false,met=false}={}) {
    const mother = leader(group), frame = {x:mother.x,z:mother.z,depth:mother.depth,yaw:wayOf(mother)};
    return this.fly(body,frame,()=>({
      stops:piloting.wider.map(wider=>this.#stop(late,wider)),
      parts:group.flatMap(m=>{ const found = []; spheres('whale',m,(x,depth,z,radius)=>found.push({x,depth,z,radius})); return found; }),
      round:group.flatMap(m=>{
        const {ahead,side} = from(frame,m,frame.yaw), k = size(m);
        return [...[9.5,3,-3,-10].flatMap(on=>[-1,1].map(way=>[on,way*(5.6+.6/k)])),[10.5,0],[-11,0]].map(([on,out])=>[ahead+on*k,side+out*k]);
      })
    }),met);
  }

  // Where to stop for the whale, from the mother: ahead, to the right and below. It's from the whale's own place in the family, whatever it's doing.
  #stop(late,wider=0) {
    const {role='mother',ahead=0,side=0,up=0} = this.whale, [on,out,low] = touring.stops[role], {hand} = this;
    return [ahead+on+(late ? touring.leaves : 0),(role==='calf' ? hand*Math.abs(side) : side)+hand*(out+wider),low-up];
  }
}
