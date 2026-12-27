import { smooth } from '../turtle/swim.js';

// How a jellyfish moves. The page draws it with `sway` on the graphics card, and
// `trail` works out the same thing for the area that stings, so what a player
// sees and what they can touch stay together. Change both. Distances are in metres.
export const cycle = 2.6; // Seconds from one squeeze to the next.
const hop = .36; // How far each squeeze pushes it up before it sinks back.
const open = 1.07, pinch = .27, curl = .17; // How wide it opens, next to its usual width, and how much of that a squeeze takes in, with more at the rim.
const lift = .1, tuck = .14; // A squeeze stretches the top up and pulls the rim down.
const lag = .13; // Each metre of tentacle follows this much of a cycle later.
const rim = .2; // The tentacles start this far below the middle.
const reach = .15; // How far the whole bunch swings, a metre down. Further down it swings wider.
const wriggle = .055; // How far each tentacle moves by itself, a metre down.

const part = beat=>beat-Math.floor(beat);
// Quick to squeeze and slow to open, like the legs in breaststroke.
export const squeeze = beat=>smooth(0,.24,part(beat))*smooth(1,.3,part(beat));
export const rise = beat=>hop*(smooth(.04,.48,part(beat))-part(beat));

// Where the middle of the bunch is `up` metres from the middle of the body, from
// where it would be at rest: to the right, up and back. `width` is how wide it is.
export function trail(beat,up) {
  const down = Math.max(0,-up-rim), late = beat-lag*down, swing = reach*down**1.25, s = squeeze(late);
  const high = smooth(.62,-.1,up), edge = smooth(.2,-.25,up);
  return {
    right:swing*Math.sin(2.4*beat-1.2*down),
    back:.8*swing*Math.cos(1.9*beat-down),
    up:rise(late)-rise(beat)+(lift-(lift+tuck)*high)*s,
    width:1+high*(open-1-pinch*s)-edge*curl*s
  };
}

const n = value=>value.toFixed(4);
export const sway = `
  float down = max(0.,-p.y-${n(rim)}), late = beat-${n(lag)}*down;
  float now = fract(beat), then = fract(late);
  float s = smoothstep(0.,.24,then)*(1.-smoothstep(.3,1.,then));
  float high = 1.-smoothstep(-.1,.62,p.y), edge = 1.-smoothstep(-.25,.2,p.y);
  p.xz *= 1.+high*(${n(open-1)}-${n(pinch)}*s)-edge*${n(curl)}*s;
  p.y += ${n(hop)}*(smoothstep(.04,.48,then)-then-smoothstep(.04,.48,now)+now)+(${n(lift)}-${n(lift+tuck)}*high)*s;
  float swing = ${n(reach)}*pow(down,1.25), around = atan(position.z,position.x);
  p.x += swing*sin(2.4*beat-1.2*down)+${n(wriggle)}*down*sin(5.*beat+3.*around-2.6*down);
  p.z += .8*swing*cos(1.9*beat-down)+${n(wriggle)}*down*cos(4.3*beat+5.*around-2.2*down);
`;
