import { nearestPlace } from './areas.js';
import { banks } from './banks.js';
import { along, overReef, roundPillars } from './circuits.js';
import { chance } from './outcrops.js';
import { reefsNear } from './reef-places.js';
import { rocksAround } from './swim.js';

// Pairs of divers who belong to a bank of pillars or a wide reef, and swim slowly round it.
// They keep so close to the rock that no race and no dangerous animal ever comes between
// them and it, so they can be there at any time. Distances are in metres.
export const diving = {
  some:.62, // The share of places with a pair of divers in one dive.
  seen:44, // They're in sight from this close.
  out:1.75, // How far from the pillars they swim,
  depth:[4.5,9], // and how deep.
  speed:.75,
  apart:2.3, // Between the two of a pair.
  most:8, // The most in the water at once,
  few:4 // and on a slow phone.
};
const spread = [.66,.5,.36]; // How far out over a reef they swim, if there's room for it.

// The way round a place, or null. It's always the same, so it's kept with the place.
function wayRound(place) {
  if (place.way!==undefined) return place.way;
  if (place.bank) {
    place.rocks ?? rocksAround(place,1);
    const {depths,seed} = place.bank, [high,low] = diving.depth;
    const depth = Math.min(low,Math.max(high,Math.min(...depths)+place.lower+1.5+seed%3*.8));
    return place.way = place.rocks ? roundPillars(place,diving.out,depth) : null;
  }
  for (const wide of spread) {
    const way = overReef(place,wide,-.2);
    if (way) return place.way = way;
  }
  return place.way = null;
}

// Every diver in sight. Where they are depends only on the place, the dive's `seed` and the time.
export function diversNear(swim,time,seed=1,most=diving.most) {
  const found = [];
  function visit(place,...key) {
    if (found.length>=most || Math.hypot(place.x-swim.x,place.z-swim.z)>(place.radius ?? place.reach)+diving.seen) return;
    const random = chance(seed%9973,...key);
    if (random()>diving.some) return;
    const way = wayRound(place);
    if (!way) return;
    const start = random()*way.length, back = random()<.5;
    for (let i=0; i<2; i++) {
      const p = along(way,start+(time*diving.speed-i*diving.apart),back), depth = p.depth+.35*i+.15*Math.sin(time*.5+i*2+start);
      if (Math.hypot(p.x-swim.x,p.z-swim.z)<diving.seen) found.push({...p,depth,y:-depth,pitch:p.pitch+.05,phase:time*3.1+i*2+start,own:i});
    }
  }
  banks.forEach((_,k)=>{
    const place = nearestPlace(k,swim);
    if (place) visit(place,k,place.i,place.j,3);
  });
  for (const place of reefsNear(swim,diving.seen)) visit(place,...[...place.id].map(c=>c.charCodeAt(0)));
  return found;
}
