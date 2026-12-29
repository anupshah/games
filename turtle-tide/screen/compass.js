import { clamp } from '../turtle/swim.js';

// How the compass at the bottom of the screen shows.
export const showing = {
  facing:9, // It lights up once the turtle faces the beach, to within this many degrees,
  strays:15, // until it's this many off.
  arrive:.4, // Seconds to appear.
  leave:.12 // It goes quicker, because it's often making way for a warning.
};

// A round dial with the turtle in the middle, always facing up. The rim turns so that the beach on it
// is the same way from this turtle as the real beach is from the player's.
export function compass() {
  const element = document.getElementById('compass');
  let alpha = 0, facing = false, drawn = {};
  // The page only changes when one of these does.
  function put(name,value,change) {
    if (drawn[name]===value) return;
    drawn[name] = value;
    change(value);
  }
  // `calls` is while the words by the turtle ask the player to tap it.
  return function({shown,angle,calls},dt) {
    alpha = clamp(alpha+(shown ? dt/showing.arrive : -dt/showing.leave),0,1);
    facing = Math.abs(angle)<(facing ? showing.strays : showing.facing);
    put('hidden',!alpha,hidden=>{ element.style.visibility = hidden ? 'hidden' : 'visible'; });
    if (!alpha) return;
    put('alpha',alpha.toFixed(2),value=>{ element.style.opacity = value; });
    put('turn',angle.toFixed(1),value=>{ element.style.setProperty('--turn',value+'deg'); });
    put('calls',!!calls,value=>{ element.dataset.calls = value || ''; });
    put('facing',facing,value=>{ element.dataset.facing = value || ''; });
  };
}
