import { smooth } from './sand.js';

// How a humpback's body moves. The page draws it with `sway` on the graphics card, and
// `bend` works out the same thing for the parts that nudge the turtle, so its tail
// pushes where a player sees it. Change both. Distances are in metres.
export const length = 14; // From the tip of its jaw to the notch in its tail.
export const rate = 1.45; // Radians a second, which is one beat of the tail every 4.3 seconds.
// How much of the usual haze there is in front of one, so that its outline shows from far off.
export const clearing = .28;
const swing = 1.5; // How far the tail goes up and down from the middle.
const from = -2.6, to = 8.4; // Behind the middle, where the bend starts and where it would be at its full swing.
const lag = .24; // Each metre further back follows this much later, in radians.
const nod = .07; // How far the head goes the other way.

// How far up the body is, `ahead` metres in front of its middle.
export const bend = (ahead,beat)=>
  swing*smooth(from,to,-ahead)*Math.sin(beat+lag*ahead)-nod*Math.sin(beat)*smooth(1,5,ahead);

const n = value=>value.toFixed(4);
// The flippers wave slowly as well.
export const sway = `
  p.y += ${n(swing)}*smoothstep(${n(from)},${n(to)},p.z)*sin(beat-${n(lag)}*p.z)-${n(nod)}*sin(beat)*smoothstep(1.,5.,-p.z);
  p.y += .28*smoothstep(1.5,4.6,abs(p.x))*(1.-smoothstep(1.4,3.2,p.z))*sin(beat*.5+.6);
`;

// Spheres inside it, as in encounters.js: ahead, up, radius and how far to the right.
export const body = [
  [6.3,-.72,.5],[5,-.72,.98],[3.4,-.66,1.32],[1.7,-.52,1.45],[-.1,-.4,1.33],[-1.8,-.14,.95],[-3.4,.03,.55],[-4.9,.1,.3],[-6.3,.16,.16],
  ...[-1,1].flatMap(side=>[[1.45,-1.4,.42,side*1.7],[.45,-1.8,.38,side*2.75],[-.75,-2.12,.32,side*3.75],[-6.4,.18,.16,side*.9],[-6.9,.19,.14,side*1.8]])
];
