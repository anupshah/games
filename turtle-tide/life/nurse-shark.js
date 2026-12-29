import { nearestPlace } from '../sea/areas.js';
import { banks } from '../sea/banks.js';
import { along, overReef, roundPillars } from '../sea/circuits.js';
import { divedAt } from '../people/divers.js';
import { chance } from '../sea/outcrops.js';
import { chanceOn, reefsNear } from '../sea/reef-places.js';
import { between, near, smooth, turned } from '../sea/sand.js';
import { clamp, clearLine, deepest, from, rocksAround } from '../turtle/swim.js';
import { gap, outline } from './visitor.js';

// A grey nurse shark, which is harmless. It belongs to one bank of pillars or one reef for the whole
// dive, and hangs almost still beside it or goes slowly round it. Every value that sets how it behaves
// is here. Distances are in metres and times in seconds.
export const hovering = {
  some:.5, // The share of places without divers that have one.
  leave:[27,37], // The haze hides it between these distances.
  fades:2.5, // How long it takes to go, wherever it is, when a dangerous animal or a race comes.
  out:2.5, // How far from the pillars it is,
  depth:[5.5,11], // between these depths,
  below:2.2, // and this much deeper than the top of the highest pillar.
  over:[.7,.52,.36], // How far out over a reef it swims, as a share of the way to its edge.
  high:.9, // How far over the lowest the turtle can go there.
  speed:.42, // As it goes along. In between it nearly stops,
  still:.05,
  pause:23, // once in this many seconds.
  shy:[1.6,5], // It moves on when the turtle is this near behind it or beside it,
  brisk:1.15, // this fast.
  trial:{away:22,side:3.4} // How far it is from the turtle, and to one side, for trying it.
};
const body = [
  [[1.28,.05,.09],[.95,.01,.17],[.6,0,.24],[.2,0,.25],[-.2,.03,.19],[-.55,.06,.12],[-.95,.1,.06],[-1.25,.28,.05]],
  [[.4,-.2,.06,.3],[.25,-.29,.05,.5]],
  [[.4,-.2,.06,-.3],[.25,-.29,.05,-.5]]
];

// Its way round a place, or null. It's always the same, so it's kept with the place.
function wayRound(place) {
  if (place.beat!==undefined) return place.beat;
  if (place.bank) {
    place.rocks ?? rocksAround(place,1);
    const depth = clamp(Math.min(...place.bank.depths)+place.lower+hovering.below,...hovering.depth);
    const way = place.rocks ? roundPillars(place,hovering.out,depth) : null;
    return place.beat = way?.steps.every(p=>deepest(p)>depth+1) ? way : null;
  }
  for (const wide of hovering.over) {
    const way = overReef(place,wide,hovering.high,{least:2.5,most:hovering.depth[1],space:2.4});
    if (way) return place.beat = way;
  }
  return place.beat = null;
}
const luck = (place,own)=>place.bank ? chance(own,place.k,place.i,place.j,61) : chanceOn(place,own+61);

export class NurseShark {
  shark = null; // The one in the water, with a `clear` of how much of it shows.
  #seed; #soon; #look = 0;

  // `soon` puts one near the turtle, for trying it.
  constructor(seed=1,soon=false) {
    this.#seed = seed;
    this.#soon = soon;
  }

  get members() { return this.shark ? [this.shark] : []; }
  parts() { return outline(this.shark,body); }
  // Have one at the next reef or bank that has room, and not only where one usually is.
  call() { this.#soon = true; }

  // `quiet` is true when one can come, and `hurry` when it has to go.
  advance(turtle,dt,{quiet=true,hurry=false}={}) {
    const m = this.shark;
    if (!m) {
      if ((this.#look -= dt)>0 || !quiet || hurry) return;
      this.#look = .5;
      this.#find(turtle);
      return;
    }
    m.leaving ||= hurry;
    m.shown = clamp(m.shown+(m.leaving ? -dt : dt)/hovering.fades,0,1);
    this.#swim(m,turtle,dt);
    const away = from(turtle,m).away;
    m.clear = smooth(...hovering.leave.toReversed(),away)*smooth(0,1,m.shown);
    m.distance = away>6 ? away-1.5 : gap(turtle,this.parts());
    if (away>hovering.leave[1]+3 || m.leaving && !m.shown) this.shark = null;
  }

  // One that's still out of sight at a place the turtle is coming to.
  #find(turtle) {
    const far = hovering.leave[1]+2, own = this.#seed%9973, found = [];
    for (const k of banks.keys()) {
      const place = nearestPlace(k,turtle);
      if (place && Math.hypot(place.x-turtle.x,place.z-turtle.z)<place.radius+far) found.push(place);
    }
    for (const place of [...found,...reefsNear(turtle,far)]) {
      const random = luck(place,own);
      if (!this.#soon && (random()>hovering.some || divedAt(place,this.#seed))) continue;
      const way = wayRound(place);
      if (!way) continue;
      const back = random()<.5, share = random();
      if (this.#soon) {
        let best, least = 25;
        for (let s=0; s<way.length; s+=1) {
          const p = along(way,s,back), {ahead,side,away} = from(turtle,p), miss = Math.abs(away-hovering.trial.away)+Math.abs(Math.abs(side)-hovering.trial.side)+(ahead<0 ? 50 : 0);
          if (miss<least && clearLine(turtle,p)) [best,least] = [s,miss];
        }
        if (best===undefined) continue;
        this.#put(way,best,back,share);
        return;
      }
      const s = share*way.length, p = along(way,s,back), {away} = from(turtle,p);
      // It must never appear in clear water. From further off the haze hides it.
      if (away>far || away<hovering.leave[1]-1 && clearLine(turtle,p)) continue;
      this.#put(way,s,back,share);
      return;
    }
  }

  #put(way,s,back,own) {
    this.shark = {...along(way,s,back),way,s,back,own,speed:hovering.still,pitch:0,roll:0,age:0,shown:0,clear:0,beat:0,phase:own*6.28,act:.2,distance:Infinity,leaving:false};
  }

  #swim(m,turtle,dt) {
    m.age += dt;
    const {ahead,away} = from(m,turtle,m.yaw), fear = smooth(...hovering.shy.toReversed(),away), wave = .5+.5*Math.sin((m.age/hovering.pause+m.own)*2*Math.PI);
    const usual = between([hovering.still,hovering.speed],smooth(.25,.75,wave));
    // It waits for a turtle in front of it to pass, and moves on from one that's behind it.
    const wanted = m.leaving ? hovering.brisk : fear ? between([usual,ahead>.8 ? hovering.still : hovering.brisk],fear) : usual;
    m.speed = near(m.speed,wanted,dt,wanted<m.speed ? .7 : 1.1);
    m.s += m.speed*dt;
    const p = along(m.way,m.s,m.back);
    m.x = p.x;
    m.z = p.z;
    m.depth = p.depth+.12*Math.sin(m.age*.45);
    m.yaw += turned(p.yaw-m.yaw)*(1-Math.exp(-2*dt));
    m.pitch = near(m.pitch,clamp(p.pitch,-.4,.4),dt,.6);
    m.beat += dt*(1.1+2.6*m.speed);
    m.act = .22+.42*Math.min(1,m.speed/.8);
  }
}
