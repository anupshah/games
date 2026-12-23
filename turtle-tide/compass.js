import { clamp } from './swim.js';

// How the beach picture at the bottom of the screen moves.
export const showing = {
  spread:100, // Turned this many degrees away, the picture is at the end of its line.
  facing:9, // It lights up once the turtle faces the shallows, to within this many degrees,
  strays:15, // until it's this many off.
  arrive:.4, // Seconds to appear.
  leave:.12 // It goes quicker, because it's often making way for a warning.
};

// A small picture of the beach that slides along a line at the bottom of the screen. It's in
// the middle when the turtle faces the shallows. With them behind, it waits at the end of the line
// on the side to turn to, and fades out before it changes ends.
export function compass() {
  const element = document.getElementById('compass'), slider = element.querySelector('div');
  let alpha = 0, at = 0, facing = false, drawn = {};
  // The page only changes when one of these does.
  function put(name,value,change) {
    if (drawn[name]===value) return;
    drawn[name] = value;
    change(value);
  }
  return function({shown,angle},dt) {
    const goal = clamp(angle/showing.spread,-1,1);
    if (!alpha) at = goal;
    const same = Math.abs(goal-at)<1;
    if (same) at = goal;
    alpha = clamp(alpha+(shown && same ? dt/showing.arrive : -dt/showing.leave),0,1);
    facing = Math.abs(angle)<(facing ? showing.strays : showing.facing);
    put('hidden',!alpha,hidden=>{ element.style.visibility = hidden ? 'hidden' : 'visible'; });
    if (!alpha) return;
    put('alpha',alpha.toFixed(2),value=>{ element.style.opacity = value; });
    // The slider is as wide as the line, so half its own width is the way to either end.
    put('at',(50*at).toFixed(1),value=>{ slider.style.translate = value+'%'; });
    put('facing',facing,value=>{ element.dataset.facing = value || ''; });
  };
}
