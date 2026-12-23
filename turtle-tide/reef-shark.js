import { along, overReef } from './circuits.js';
import { inView } from './encounters.js';
import { chanceOn, reefsInSight } from './reef-places.js';
import { clamp, smooth, turned } from './sand.js';
import { clearance, deepest, from, roomFor } from './swim.js';

// A blacktip reef shark, which is small and harmless. It cruises round a wide reef for a
// while, keeps out of the turtle's way, and goes before a dangerous shark comes.
// Every value that sets how it behaves is here. Distances are in metres and times in seconds.
export const cruising = {
  first:20, // A dive has this long without one,
  rest:[45,80], // and there's this long between visits.
  stays:[34,48], // How long a visit is.
  some:.8, // The share of wide reefs that have one in a dive.
  starts:[15,40], // It fades in this far from the turtle,
  fades:2.6, // over this long, and goes as slowly,
  hurry:1.2, // or this quickly when a dangerous one is wanted.
  sight:44,
  speed:1.3,
  quick:4.6, // The fastest it swims to keep clear of the turtle.
  shy:[2.6,6.5], // It keeps clear from the second of these, and as hard as it can by the first.
  turn:1.5 // How sharply it turns, in radians a second.
};
const spread = [.9,.76,.62,.48,.34]; // How far out over a reef it can swim, as a share of the way to its edge.
// Spheres inside it, as in encounters.js, for a nudge that ends nothing.
export const reefShark = {body:[[.6,0,.07],[.25,0,.12],[-.15,0,.11],[-.6,.02,.05]]};

// Every way round a reef that has room, from the edge inwards.
function waysRound(place) {
  return place.cruises ??= spread.map(wide=>overReef(place,wide,.7,{least:1.4,most:11,space:2.2})).filter(Boolean);
}

export class ReefShark {
  shark = null; // The one in the water, with a `clear` of how much of it shows.
  #seed; #soon; #wait; #visits = 0;

  // `soon` brings one early, for trying it.
  constructor(seed=1,soon=false) {
    this.#seed = seed%9973;
    this.#soon = soon;
    this.#wait = soon ? 2 : cruising.first;
  }

  get members() { return this.shark ? [this.shark] : []; }

  // `danger` is true while a dangerous shark is about or on its way.
  advance(body,dt,danger=false) {
    this.#wait -= dt;
    const m = this.shark;
    if (!m) {
      if (this.#wait>0 || danger) return;
      this.#wait = .5;
      this.#arrive(body);
      return;
    }
    m.age += dt;
    const seen = from(body,m).away;
    m.leaving ||= danger || !this.#soon && m.age>m.stays || seen>cruising.sight+6;
    m.clear = clamp(m.clear+(m.leaving ? -dt/(danger ? cruising.hurry : cruising.fades) : dt/cruising.fades),0,1);
    if (m.leaving && !m.clear) {
      this.shark = null;
      const [least,most] = cruising.rest;
      this.#wait = this.#soon ? 4 : least+(most-least)*m.own;
      return;
    }
    this.#swim(m,body,dt);
  }

  #arrive(body) {
    const sin = Math.sin(body.heading), cos = Math.cos(body.heading);
    let best, most = 0;
    for (const place of reefsInSight(body)) {
      const random = chanceOn(place,4001+this.#seed);
      if (random()>cruising.some && !this.#soon) continue;
      // Start wherever the turtle would see the most of it, if they both carry on as they are.
      for (const way of waysRound(place)) for (const back of [false,true]) for (let k=0; k<20; k++) {
        const s = way.length*k/20, {away} = from(body,along(way,s,back));
        if (away<cruising.starts[0] || away>cruising.starts[1]) continue;
        let good = 0;
        for (let t=2; t<=14; t+=2) {
          const p = along(way,s+cruising.speed*t,back), d = body.speed*t;
          good += inView({...body,x:body.x+sin*d,z:body.z-cos*d},p.x,p.depth,p.z,34);
        }
        if (good>most) [best,most] = [{...along(way,s,back),way,back,s,own:(random()+.37*this.#visits)%1},good];
      }
    }
    if (!best) return;
    const [least,longest] = cruising.stays, {own} = best;
    this.#visits++;
    this.shark = {...best,speed:cruising.speed,age:0,stays:least+(longest-least)*own,clear:0,phase:own*6.28,beat:0,leaving:false};
  }

  #swim(m,body,dt) {
    // It follows a point a little way ahead on its way round, and turns off to keep clear.
    let next = along(m.way,m.s+3.5,m.back);
    if (Math.hypot(next.x-m.x,next.z-m.z)<4.2) m.s += cruising.speed*1.6*dt;
    next = along(m.way,m.s+3.5,m.back);
    const {ahead,side,away} = from(m,body,m.yaw), [close,far] = cruising.shy, fear = smooth(far,close,away);
    let wanted = Math.atan2(next.x-m.x,m.z-next.z);
    if (fear) {
      // Away from the turtle, to whichever side it's already on.
      const off = Math.atan2(m.x-body.x,body.z-m.z), slip = ahead>0 ? (side>0 ? -.5 : .5) : 0;
      wanted += turned(off+slip-wanted)*fear;
    }
    // Look along the way it would go for rock or coral, and try further round if there's any.
    const free = a=>[1.6,3.2].every(d=>{
      const p = {x:m.x+Math.sin(a)*d,z:m.z-Math.cos(a)*d};
      return roomFor(p,clearance) && deepest(p)>1.5;
    });
    if (m.look===undefined || (m.look -= dt)<=0) {
      m.look = .12;
      m.dodge = 0;
      if (!free(wanted)) for (const a of [.5,-.5,1,-1,1.6,-1.6,2.4,-2.4]) if (free(wanted+a)) {
        m.dodge = a;
        break;
      }
    }
    wanted += m.dodge;
    m.yaw += clamp(turned(wanted-m.yaw),-1,1)*Math.min(1,cruising.turn*(1+1.4*fear)*dt);
    m.speed += (cruising.speed+(cruising.quick-cruising.speed)*fear-m.speed)*(1-Math.exp(-4*dt));
    m.x += Math.sin(m.yaw)*m.speed*dt;
    m.z -= Math.cos(m.yaw)*m.speed*dt;
    const p = {x:m.x+Math.sin(m.yaw)*1.5,z:m.z-Math.cos(m.yaw)*1.5}, lift = away<far ? clamp((m.depth-body.depth)*2+.4,-1,1)*fear : 0;
    const depth = clamp(next.depth+1.4*lift,1.3,Math.max(1.3,Math.min(deepest(m),deepest(p))-.15)), was = m.depth;
    // It can always rise as fast as a reef does, so it never goes into the coral.
    m.depth = Math.min(m.depth+clamp(depth-m.depth,-1.5*m.speed*dt,1.6*dt),Math.max(1,deepest(m)));
    m.pitch += (Math.atan2(was-m.depth,m.speed*dt)-m.pitch)*(1-Math.exp(-4*dt));
    m.beat += dt*(3.4+2.3*m.speed);
  }
}
