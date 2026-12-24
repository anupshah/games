import { onBank } from './areas.js';
import { reefShape } from './coral-reef.js';
import { chanceOn, reefsInSight } from './reef-places.js';

// A few reefs have one small patch of coral that has turned white, because the sea got too warm there. Each is always
// in the same place. All the other coral keeps its colours. Distances are in metres.
export const bleaching = {
  first:{id:'shelf/0/0', x:-9, z:-7, r:5.5}, // One that can be found early in a dive: on the front of the headland, from its own middle.
  start:{x:36,z:10,heading:0,yaw:0}, // `?try=bleached` starts here, facing it.
  some:.1, // The share of the other reefs with one.
  radius:[4.5,5.5],
  depth:[3,8], // How deep the coral there is.
  white:1, // How much of its colour has gone, from 0 to 1.
  fish:.2 // The share of the groups of fish that still live there.
};

// The patch on this reef, or null.
export function patchOn(place) {
  if (place.patch!==undefined) return place.patch;
  const {first,some,radius,depth} = bleaching, random = chanceOn(place,6373), {ship,colonies} = reefShape(place.k);
  let at = place.id===first.id ? first : null;
  if (!at && !ship && random()<some) {
    const found = colonies.filter(c=>c.size===0 && -c.y>depth[0] && -c.y<depth[1]);
    at = found[Math.floor(random()*found.length)];
  }
  if (!at) return place.patch = null;
  const [x,z] = onBank(place,at.x,at.z), r = at===first ? first.r : radius[0]+(radius[1]-radius[0])*random();
  return place.patch = {id:place.id,x,z,r};
}
// The nearest patch in sight, or null.
export function patchNear(swim) {
  let best = null, least = Infinity;
  for (const place of reefsInSight(swim)) {
    const patch = patchOn(place), away = patch ? Math.hypot(patch.x-swim.x,patch.z-swim.z) : Infinity;
    if (away<least) [best,least] = [patch,away];
  }
  return best;
}
