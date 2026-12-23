import { breeds, inView } from './encounters.js';
import { randomSource } from './outcrops.js';
import { cameraReach, clamp, from, near as closer, roomFor, sandDepth, smooth } from './swim.js';

// Animals that are only ever seen from far off: humpback whales, and now and then a big
// shark cruising past. They fade into the blue long before the turtle could reach them, so
// they need no warning. Every value that sets how they behave is here. Distances are in
// metres and times in seconds.
export const horizon = {
  first:26, // A dive has this long without any,
  rest:[14,30], // and there's this long between them.
  range:51, // How far off they start,
  angle:[7,19], // and how many degrees to the side of straight ahead.
  keep:{humpbacks:[30,37],shark:[36,43]}, // They've gone by the first of these and show fully from the second.
  leave:[60,68], // They're lost in the haze by here.
  fades:3.5, // How long they take to come and go,
  hurry:1.5, // and to go when a dangerous animal is on its way.
  stays:42,
  speed:{humpbacks:2.3,shark:2.5},
  depth:{humpbacks:[8,17],shark:[5,18]},
  deep:60, // How deep the sand has to be under them.
  beyond:20, // The singer is this much further off than the whales in view,
  heard:35, // and this is how far off it would be at its loudest.
  whales:.62 // The share of them that are whales.
};
// A mother, her calf beside her, and another whale behind. `size` is a share of a grown one.
const family = [{ahead:0,side:0,up:0,size:1},{ahead:1.5,side:5,up:1.9,size:.42},{ahead:-15,side:-7,up:-2,size:.93}];

export class Faraway {
  kinds = ['humpbacks',...breeds];
  kind = ''; // One of those, while there's a group.
  singing = {loud:0,side:0}; // How loud a singer beyond the whales is, from 0 to 1, and which side it's on.
  members = []; // Each has a `clear` of how much of it shows, from 0 to 1.
  #random; #only; #wait; #group; #sharks; #whales = true;

  // `only` brings just one kind, early, for trying it.
  constructor(seed=1,only) {
    this.#random = randomSource(1+Math.abs(Math.round(seed)*69621%2147483646));
    for (let i=0; i<5; i++) this.#random();
    this.#sharks = seed;
    this.#only = only;
    this.#wait = only ? 3 : horizon.first;
  }

  // `quiet` is true when a new one can come, and `danger` while a dangerous animal is about.
  advance(body,dt,{quiet=true,danger=false,sharks=true}={}) {
    const g = this.#group;
    this.#wait -= dt;
    this.#sing(body,dt);
    if (!g) {
      if (this.#wait<=0 && quiet && !danger) {
        this.#wait = 1;
        this.#arrive(body,sharks);
      }
      return;
    }
    g.age += dt;
    const shark = this.kind!=='humpbacks', speed = horizon.speed[shark ? 'shark' : 'humpbacks'];
    g.x += Math.sin(g.yaw)*speed*dt;
    g.z -= Math.cos(g.yaw)*speed*dt;
    const [gone,full] = horizon.keep[shark ? 'shark' : 'humpbacks'];
    let near = Infinity, most = 0;
    this.#place(g);
    for (const m of this.members) {
      const away = from(body,m).away;
      near = Math.min(near,away);
      m.near = smooth(gone,full,away)*smooth(horizon.leave[1],horizon.leave[0],away);
      most = Math.max(most,m.near);
    }
    g.leaving ||= g.age>horizon.stays || near<gone+1 || g.age>2 && !most || shark && (danger || !sharks) || g.age>6 && this.members.every(m=>from(body,m).ahead<-cameraReach);
    g.shown = clamp(g.shown+(g.leaving ? -dt/(shark && danger ? horizon.hurry : horizon.fades) : dt/horizon.fades),0,1);
    for (const m of this.members) m.clear = m.near*smooth(0,1,g.shown);
    if (g.leaving && !g.shown) {
      this.#group = undefined;
      this.members = [];
      this.kind = '';
      const [least,longest] = horizon.rest;
      this.#wait = this.#only ? 3 : least+(longest-least)*this.#random();
    }
  }

  // It's the males that sing, alone, so the singer is out of sight beyond the group. It carries
  // on for a little after they've gone.
  #sing(body,dt) {
    const g = this.kind==='humpbacks' && this.#group, {singing} = this;
    let wanted = 0;
    if (g) {
      const {side,away} = from(body,g), far = away+horizon.beyond;
      wanted = clamp(horizon.heard/far,0,1);
      singing.side = side/Math.max(1,away);
    }
    singing.loud = closer(singing.loud,wanted,dt,wanted>singing.loud ? 2 : 5);
  }

  #place(g) {
    const sin = Math.sin(g.yaw), cos = Math.cos(g.yaw);
    for (const m of this.members) {
      m.x = g.x+sin*m.ahead+cos*m.side;
      m.z = g.z-cos*m.ahead+sin*m.side;
      m.depth = g.depth-m.up;
      m.yaw = g.yaw;
    }
  }

  #arrive(body,sharks) {
    const random = this.#random, only = this.#only;
    // Whales first, then by chance.
    const whales = only ? only==='humpbacks' : this.#whales || !sharks || random()<horizon.whales;
    const name = whales ? 'humpbacks' : 'shark', side = random()<.5 ? -1 : 1, [near,far] = horizon.angle;
    for (const s of [side,-side]) {
      const a = body.heading+s*(near+(far-near)*random())*Math.PI/180, x = body.x+Math.sin(a)*horizon.range, z = body.z-Math.cos(a)*horizon.range;
      // They go much the same way as the turtle, and slowly across it, so they stay in view.
      const yaw = body.heading-s*(whales ? .5+.35*random() : .75+.4*random());
      const depth = clamp(body.depth+(whales ? 2.5 : 1),...horizon.depth[name]), speed = horizon.speed[name], open = whales ? 16 : 6;
      // From the last of the whales to where the first of them gets to.
      const long = horizon.stays*speed, room = Array.from({length:15},(_,i)=>long*(i-2)/12).every(far=>{
        const p = {x:x+Math.sin(yaw)*far,z:z-Math.cos(yaw)*far};
        return sandDepth(-p.z)>=horizon.deep && roomFor(p,open,depth+4);
      });
      // Nothing between them and the turtle, or they'd be behind a reef.
      const clear = [.3,.5,.7,.85].every(t=>roomFor({x:body.x+(x-body.x)*t,z:body.z+(z-body.z)*t},1.5,body.depth+(depth-body.depth)*t));
      if (!room || !clear || !inView(body,x,depth,z)) continue;
      this.kind = whales ? 'humpbacks' : only && breeds.includes(only) ? only : breeds[Math.abs(Math.round(this.#sharks++))%2];
      this.members = (whales ? family : [{ahead:0,side:0,up:0,size:1}]).map(({size,side,...m},i)=>
        ({...m,side:side*-s,scale:size,clear:0,near:0,pitch:0,phase:random()*6.28,quick:size<.5 ? 1.7 : 1}));
      this.#group = {x,z,yaw,depth,age:0,shown:0,leaving:false};
      this.#place(this.#group);
      this.#whales = false;
      return;
    }
  }
}
