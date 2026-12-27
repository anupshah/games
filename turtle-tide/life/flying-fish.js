import { randomSource } from '../sea/outcrops.js';
import { between, clamp } from '../sea/sand.js';
import { from, place, roomFor, sandDepth, step } from '../turtle/swim.js';

// A shoal of flying fish that crosses in front of the turtle in the open sea, near the surface. They burst out
// of the water, glide on their wide fins and dip back in. They do nothing else, and never come close.
export const flying = {
  many:16, few:10, long:1.5,
  first:[45,85], again:[60,110], soon:.6, // Seconds into a dive, and between shoals.
  retry:.5, sand:15, deepest:[8,5], // The turtle has to be higher than this to see them, upright and sideways.
  air:35, // Seconds of air it needs, so the way up isn't what it should be looking at.
  speed:6.4, across:.55, // How fast they swim, and how far their course is from the turtle's, in radians.
  from:16, meets:10.5, // They set out this far to one side, and cross this far ahead.
  begins:2.7, // When the first of them leaves the water.
  glide:[1.9,2.7], climbs:[.8,1.5], // Seconds in the air, and how high they go.
  runs:1, dips:.8, hops:.6, // Seconds to swim up, or between two glides, and the share of them that go twice.
  swims:[.8,1.7], // How deep they swim before.
  gone:50
};
export const flyer = {long:flying.long, colours:[[.10,.27,.70],[.90,.97,1.0],[.62,.84,1.0]]};

// A curve between two heights which leaves and arrives at a set rate, in metres a second.
export function curve(t,over,[a,rise],[b,fall]) {
  const u = t/over, v = u*u, w = v*u;
  return a*(2*w-3*v+1)+rise*over*(w-2*v+u)+b*(3*v-2*w)+fall*over*(w-v);
}
// How high a fish is above the water at `t` seconds. It's below 0 when it's under.
export function heightAt({flights,under},t) {
  const {runs} = flying, rate = f=>4*f.high/f.lasts;
  for (const [i,f] of flights.entries()) {
    const last = flights[i-1], start = last ? last.at+last.lasts : f.at-runs;
    if (t<start) break;
    if (t<f.at) return curve(t-start,f.at-start,last ? [0,-rate(last)] : [-under,0],[0,rate(f)]);
    const u = (t-f.at)/f.lasts;
    if (u<1) return 4*f.high*u*(1-u);
  }
  const last = flights.at(-1), since = last ? t-last.at-last.lasts : -1;
  return since>0 && since<runs ? curve(since,runs,[0,-rate(last)],[-under,0]) : -under;
}

export class FlyingFish {
  members = [];
  shoals = 0;
  #random; #clock = 0; #due; #look = 0; #soon; #age = 0; #at = null;

  // `soon` brings them early, for trying it.
  constructor(seed=1,soon=false) {
    this.#random = randomSource(1+Math.abs(Math.round(seed)*48271%2147483646));
    for (let i=0; i<4; i++) this.#random();
    this.#soon = soon;
    this.#due = soon ? flying.soon : between(flying.first,this.#random());
  }

  // Whether it's time for a shoal, and how long until it is.
  get due() { return !this.members.length && this.#clock>=this.#due; }
  get wait() { return this.members.length ? flying.again[0] : Math.max(0,this.#due-this.#clock); }
  set wait(seconds) { this.#due = this.#clock+seconds; }

  // `quiet` is true when nothing else is going on, and `turn` when they can look for room. `few` is for a slower phone, and `narrow` is how narrow the
  // screen is. `on` hears of each fish that goes through the surface. Call this on every step of a dive.
  advance(body,{quiet,turn=true,air=90,few=false,narrow=0},on=()=>{}) {
    this.#clock += step;
    if (!this.members.length) {
      if (!this.due || !turn || !quiet || this.#clock<this.#look) return;
      this.#look = this.#clock+flying.retry;
      if (air>=flying.air && body.depth<between([flying.deepest[1],flying.deepest[0]],narrow)) this.#begin(body,few);
      return;
    }
    this.#age += step;
    // When something else starts, those still under the water stay there.
    if (!quiet) for (const f of this.members) f.flights = f.flights.filter(({at})=>at-flying.runs<this.#age || at<this.#age);
    const go = flying.speed*step, {yaw} = this.#at;
    this.#at.x += go*Math.sin(yaw);
    this.#at.z -= go*Math.cos(yaw);
    for (const f of this.members) this.#move(f,body,on);
    if (this.members.every(f=>f.distance>flying.gone)) {
      this.members = [];
      this.#due = this.#clock+(this.#soon ? 6 : between(flying.again,this.#random()));
    }
  }

  #begin(body,few) {
    if (Math.abs(body.turn)>.5) return;
    const random = this.#random, here = {x:body.x,z:body.z,depth:0,yaw:body.heading}, {speed,across,from:aside,meets,begins} = flying;
    const first = random()<.5 ? -1 : 1, slide = speed*Math.sin(across), gain = speed*Math.cos(across)-body.speed;
    for (const side of [first,-first]) {
      // Where to set out from so that they cross in front, if the turtle keeps going.
      const start = place(here,meets-gain*aside/slide,side*aside), yaw = body.heading-side*across;
      if (![0,8,16,24,32,40,48].every(far=>{
        const p = place({...start,depth:0,yaw},far,0);
        return sandDepth(-p.z)>flying.sand && roomFor(p,5,flying.swims[1]+1.5);
      })) continue;
      this.#at = {...start,yaw};
      this.#age = 0;
      this.shoals++;
      this.members = Array.from({length:few ? flying.few : flying.many},(_,i)=>{
        const back = 10*(i+random())/(few ? flying.few : flying.many)-5, at = begins+.14*(back+5)+.5*random();
        const flight = at=>({at,lasts:between(flying.glide,random()),high:between(flying.climbs,random())}), one = flight(at), flights = [one];
        if (random()<flying.hops) flights.push(flight(at+one.lasts+flying.dips));
        return {kind:'flyingfish',back,aside:6*(random()-.5),under:between(flying.swims,random()),flights,seed:random()*7,up:false,depth:1,
          x:start.x,z:start.z,yaw,pitch:0,roll:0,beat:random()*7,effort:0,distance:Infinity};
      });
      for (const f of this.members) this.#move(f,body);
      return;
    }
  }

  #move(f,body,on) {
    const t = this.#age, {x,z,yaw} = this.#at, high = heightAt(f,t), climb = (heightAt(f,t+.05)-heightAt(f,t-.05))/.1;
    const p = place({x,z,depth:0,yaw},-f.back,f.aside+.18*Math.sin(t*1.3+f.seed)), up = high>0;
    Object.assign(f,{x:p.x,z:p.z,depth:-high,yaw:yaw+.05*Math.sin(t*1.3+f.seed+1.57),pitch:Math.atan2(climb,flying.speed),roll:(up ? .10 : .05)*Math.sin(t*2.1+f.seed)});
    // The fins open as it leaves the water, and fold before it's under again.
    f.effort = clamp(f.effort+step*(high>-.12 && climb>-1.1 || high>.25 ? 7 : -7),0,1);
    f.beat += step*2*Math.PI*(up ? 1.2 : 4.5);
    f.distance = from(body,f).away;
    if (up!==f.up) on(f);
    f.up = up;
  }
}
