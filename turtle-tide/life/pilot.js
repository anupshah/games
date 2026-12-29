import { climbs } from './alongside.js';
import { shell } from './encounters.js';
import { turned } from '../sea/sand.js';
import { clamp, from, near, place, smooth, step, turnRate, verticalRate } from '../turtle/swim.js';

// How the game steers the turtle in a guided visit, to humpbacks in tour.js, or to a whale shark or the submarine in visit.js. It takes the
// turtle to beside the animal without going through it, and gives the steering back smoothly afterwards. Every value is here. Distances are
// in metres and times in seconds.
export const piloting = {
  after:1.2, // A visit starts this long after the words that lead to an animal have come,
  close:8, // or as soon as the turtle is this near to it, however it got there.
  air:40, shallow:4, // A turtle that's climbing isn't stopped if it has less oxygen than this, or if it's this near the top.
  low:20, // No visit starts or goes on with less oxygen than this.
  wider:[0,1.5,3], // How much further out it can stop if something is in the way,
  room:.8, // with this much room between it and any animal on the way.
  most:4, gains:.9, // The most it gains on the animal, and how quickly it closes each metre that's left.
  quickens:.45, slowest:.5, // How gently its speed changes, and the slowest it swims.
  turns:2, there:1, // How firmly it's turned, and how near it has to be to have arrived.
  faces:.5, // The cosine of the most it can be turned from the animal's way then. It has to point well across to keep its place while they turn.
  waypoint:1.6, looks:.4, // It goes on to the next part of the way this near to the end of one, and looks this often for anything in the way.
  loses:14, // A meeting ends if the turtle is pushed this far from the animal.
  patience:20, // It gives up on an animal that hasn't noticed the turtle after this long.
  hands:1.4, parts:.6, // How long the player's steering and the turtle's own speed take to come back at the end. Meanwhile it turns this far out from
  // the animal, in radians, so it doesn't swim on under it.
  idle:.2 // It finishes that turn even after the steering is back, unless the player steers at least this hard, from 0 to 1.
};
// While the turtle is on its way to an animal it hasn't visited, nothing else starts.
export const approaching = {
  toward:.5, recent:3, // It's on its way if the animal is this much straight ahead, as a cosine, or was this long ago.
  holds:45 // Other things wait for this long at most, so a player who never goes to it isn't kept waiting.
};

// Whether something matters more than a visit.
export const busier = ({air,urgent,race,divers,danger})=>!!(air<piloting.low || urgent || race || divers || danger);
// Whether it's time to start one. `called` is how long the words have been up, or 0, and `distance` is how near the animal is.
export function begins(body,{called,distance,close=piloting.close,air,vertical}) {
  if (climbs(vertical) && (air<piloting.air || body.depth<piloting.shallow)) return false;
  return called>=piloting.after || distance<close;
}

export class Approach {
  #toward = approaching.recent; #held = 0;
  // `counts` is false during the visit itself.
  advance(body,members,dt,counts) {
    this.#toward = members.some(m=>{ const {ahead,away} = from(body,m); return ahead>approaching.toward*away; }) ? approaching.recent : this.#toward-dt;
    if (this.on && counts) this.#held += dt;
  }
  get on() { return this.#toward>0 && this.#held<approaching.holds; }
}

const size = v=>Math.hypot(...v), less = (a,b)=>a.map((n,k)=>n-b[k]);

export class Pilot {
  on = false;
  hand = 1; // The side of the animal that it stays on: 1 is the right.
  there = false; // Whether it has arrived.
  speed = 0; across = 0; down = 0;
  #time = 0; #way = []; #look = 0; #frame; #waits = false;
  #back = 0; #parting = false; // How much of the steering is still to come back afterwards, and whether the turtle is still turning away.

  start(body) {
    this.on = true;
    this.speed = body.speed;
    this.#frame = undefined;
    this.#back = 0;
    this.#parting = false;
    this.setOff();
  }
  // Begin the way to an animal.
  setOff() {
    this.#time = this.#look = 0;
    this.#way = [];
    this.there = false;
  }
  // Stop at once.
  end() { this.on = this.there = false; }
  // Stop, and give the steering back smoothly.
  finish() {
    this.end();
    this.#back = 1;
    this.#parting = true;
  }

  // Whether the turtle is still being let go.
  get leaving() { return !!this.#back || this.#parting; }
  // Call this in every step before `eased`. `busy` is true when the player needs all the steering at once.
  release(body,across,down,busy) {
    if (busy) this.#back = 0;
    if (this.#parting) this.#parting = !busy && Math.hypot(across,down)<piloting.idle && Math.abs(this.#away(body))>.1;
  }
  // The turtle's own speed, as it comes back.
  eased(speed) {
    if (this.on || !this.#back) return speed;
    const now = speed+(this.speed-speed)*smooth(0,1,this.#back);
    this.#back = Math.max(0,this.#back-step/piloting.hands);
    return now;
  }
  // What to steer instead of `across` and `down`, or undefined.
  steer(body,across,down) {
    if (this.on) return [this.across,this.down];
    if (!this.leaving) return;
    const share = this.#parting ? 0 : 1-smooth(0,1,this.#back), away = this.#away(body);
    return [away+share*(across-away),share*down];
  }
  #away(body) { return this.#turn(body,this.#frame.yaw+this.hand*piloting.parts); }
  #turn(body,way) { return clamp(piloting.turns*turned(way-body.heading)/(turnRate*body.agile),-1,1); }

  // Steer for one step. `frame` is where the animal is and which way it goes, and everything else is measured from there: ahead, to the
  // right and below. `route` returns the places to stop, the best one first, the parts of any animal in the way, and the places to go
  // round them by. `met` is true once the animal has noticed the turtle. Returns false if it's taking too long.
  fly(body,frame,route,met) {
    const was = this.#frame ?? frame, here = (({ahead,side,down})=>[ahead,side,down])(from(frame,body,frame.yaw));
    this.#frame = frame;
    if (!met) this.#time += step;
    if ((this.#look -= step)<=0) {
      this.#look = piloting.looks;
      this.#plan(here,frame,route());
    }
    if (this.#way.length>1 && size(less(this.#way[0],here))<piloting.waypoint) this.#way.shift();
    const [to] = this.#way, last = this.#way.length===1, off = less(to,here), far = size(off);
    this.there = last && !this.#waits && far<piloting.there && Math.cos(body.heading-frame.yaw)>piloting.faces;
    const gain = Math.min(piloting.most,last ? piloting.gains*far : piloting.most)/(far || 1);
    // It goes along with the animal, which turns now and then, and closes the distance as well.
    const now = place(frame,...to), then = place(was,...to), sin = Math.sin(frame.yaw), cos = Math.cos(frame.yaw), [ahead,side,down] = off.map(n=>n*gain);
    const x = (now.x-then.x)/step+ahead*sin+side*cos, z = (now.z-then.z)/step-ahead*cos+side*sin, fast = Math.hypot(x,z);
    const way = fast>piloting.slowest ? Math.atan2(x,-z) : frame.yaw;
    this.across = this.#turn(body,way);
    this.speed = near(this.speed,Math.max(piloting.slowest,fast*Math.max(0,Math.cos(way-body.heading))),step,piloting.quickens);
    this.down = clamp((down+(now.depth-then.depth)/step)/verticalRate(body.depth,down),-1,1);
    return this.#time<piloting.patience;
  }

  // Straight there if nothing is in the way, or else round the animals by the shortest way.
  #plan(here,frame,{stops,parts,round}) {
    const found = parts.map(p=>{
      const {ahead,side,down} = from(frame,p,frame.yaw);
      return [[ahead,side,down],p.radius+shell+piloting.room];
    });
    const tight = p=>found.some(([at,room])=>size(less(p,at))<room);
    const goal = stops.find((p,i,all)=>!tight(p) || i===all.length-1);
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
    const places = [here,goal,...round.map(([ahead,side])=>[ahead,side,goal[2]])];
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
