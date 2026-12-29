import { capacity } from '../turtle/air.js';
import { resting } from '../turtle/energy.js';
import { center } from '../sea/outcrops.js';
import { mostAir } from '../rides/rides.js';
import { clamp } from '../sea/sand.js';
import { swimmer } from '../turtle/swim.js';

// A dive that's still there after closing the page. When the page stays open through the break, main.js goes on in the same sea instead,
// unless something dangerous is about or the turtle is in a race or a fast ride. Every value about saving is here, and times are in seconds.
// The sea is always built in the same way, so where the turtle is and which fish it has caught are enough to
// bring back the same view. No animal is near then, but each one's wait goes on from where it was, so nothing starts from the
// beginning again.
export const saving = {
  key:'turtleTideDive',
  version:3, // Add one when an update moves the reefs or the fish, or changes what's saved. Older dives are then left out.
  every:5, // It's saved this often in a dive, because a phone can close a page without warning,
  air:30, // and comes back with at least this much oxygen, which is enough to get to the top from anywhere.
  fish:3000, // It remembers this many caught fish. After that the first ones come back to the sea.
  sure:.7 // A second tap on New dive this soon doesn't count, or a double tap would end the dive.
};
const farthest = 1e5, longest = 1e6; // Anything further or longer than these is damage.

const number = (value,least,most)=>Number.isFinite(value) && value>=least && value<=most;
const count = value=>Number.isSafeInteger(value) && value>=0;

// What's in the storage, or null if it's missing, damaged or from another version.
export function parse(text) {
  try {
    const d = JSON.parse(text), {x,z,depth,heading,air,energy,score,caught,lasted,time,seed,rides=[],waits={}} = d;
    const good = d.version===saving.version && typeof d.id==='string' && count(d.at)
      && number(x,-farthest,farthest) && number(z,-farthest,farthest) && number(depth,0,100) && number(heading,-longest,longest)
      && number(air,0,capacity+mostAir+1) && number(energy,0,1) && count(score) && score<=longest && number(lasted,0,longest) && number(time,0,longest)
      && Number.isSafeInteger(seed) && !!waits && typeof waits==='object' && Object.values(waits).flat().every(w=>w===null || typeof w==='boolean' || number(w,-longest,longest)) && Array.isArray(rides) && rides.every(count) && Array.isArray(caught) && caught.length<=score && caught.every(id=>typeof id==='string');
    return good ? d : null;
  } catch { return null; }
}

// What to save. A race's fish, and the ones for doing a challenge or from the first lesson, aren't in the sea, so they only count towards the score.
export function describe({swim:{x,z,depth,heading},air,energy,collected,lasted,time,seed,waits,rides}) {
  const caught = [...collected].filter(id=>!/^(ball|shoal|gift|lesson|saved)\//.test(id)).slice(-saving.fish);
  return {x,z,depth,heading,air:air.level,energy:energy.level,score:collected.size,caught,lasted,time,seed,waits,rides};
}

// The turtle, out of any rock or coral and facing the same way, and the fish it has caught. `full` is the most oxygen it can have.
export function restore(dive,full=capacity) {
  const swim = swimmer(-dive.z,dive.x-center(-dive.z),dive.depth,dive.heading);
  const collected = new Set(dive.caught);
  for (let i=0; collected.size<dive.score; i++) collected.add('saved/'+i);
  return {swim,collected,air:clamp(dive.air,saving.air,full),energy:clamp(dive.energy,resting,1)};
}

// The one saved dive. Each page that swims it gives it a new id, so two pages can't both carry on with it and
// count it twice. Storage can be blocked or full, and then the dive is only kept for this visit.
export function savedDive({storage = ()=>localStorage, now = Date.now} = {}) {
  let mine = '', stored; // `stored` is the id that was last known to be in the storage. A full one keeps an older id than `mine`.
  const read = ()=>{ try { return parse(storage().getItem(saving.key)); } catch { return null; } };
  // Whether another page has ended this page's dive, or carried on with it.
  const taken = ()=>!!mine && read()?.id!==stored;
  function write(dive) {
    try {
      storage().setItem(saving.key,JSON.stringify({...dive,version:saving.version,id:mine,at:now()}));
      stored = mine;
    } catch { /* It's full, so what was there stays. */ }
  }
  return {
    read, taken,
    get mine() { return !!mine; },
    begin(dive) {
      mine = Math.random().toString(36).slice(2) || 'dive';
      stored = read()?.id;
      write(dive);
    },
    save(dive) { if (mine && !taken()) write(dive); },
    // Leave it for the page that has it now.
    leave() { mine = ''; },
    clear() {
      if (!taken()) try { storage().removeItem(saving.key); } catch { /* There's nothing to remove. */ }
      mine = '';
    }
  };
}
