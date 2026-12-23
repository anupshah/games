import { smooth } from './sand.js';

// How a dolphin's body moves. The page draws it with `sway` on the graphics card, and
// `bend` works out the same thing for the parts that nudge the turtle, so its tail
// pushes where a player sees it. Change both. Distances are in metres.
export const length = 2.5; // From its beak to the notch in its tail.
const swing = .25; // How far the tail goes up and down from the middle.
const from = -.25, to = 1.25; // Behind the middle, where the bend starts and where it's at its full swing.
const lag = 1.7; // Each metre further back follows this much later, in radians.
const nod = .035; // How far the head goes the other way.

// How many times the tail beats each second at a speed in metres a second. The swing stays the
// same and the beat gets quicker, as it does in life. Above 3.5 it would only be a blur.
export const beats = speed=>Math.min(3.5,.6+.34*speed);

// How far up the body is, `ahead` metres in front of its middle. `effort` is how hard it's
// swimming, from 0 for a glide, and `arch` is how much its back is curved, in bends a metre.
export const bend = (ahead,beat,effort=1,arch=0)=>effort*(swing*smooth(from,to,-ahead)*Math.sin(beat+lag*ahead)
  -nod*Math.sin(beat)*smooth(.2,1.2,ahead))+.5*arch*ahead*ahead;

const n = value=>value.toFixed(4);
// `moves` is how much its body curves to one side and up, then which flipper it's waving and
// where that flipper is. `fin` is how far out along a flipper a point is.
export const sway = `
  p.y += effort*(${n(swing)}*smoothstep(${n(from)},${n(to)},p.z)*sin(beat-${n(lag)}*p.z)-${n(nod)}*sin(beat)*smoothstep(.2,1.2,-p.z));
  fin = marks.x;
  own = marks.y;
  float side_of = sign(position.x), up = fin>0. ? max(0.,side_of*moves.z)*(.95+.55*moves.w) : 0.;
  if (up>0.) {
    // It turns about the shoulder, and bends a little more towards the tip.
    vec2 joint = vec2(side_of*.15,-.13), arm = p.xy-joint;
    float a = side_of*up*(.75+.35*fin);
    p.xy = joint+vec2(cos(a)*arm.x-sin(a)*arm.y,sin(a)*arm.x+cos(a)*arm.y);
    p.z -= up*moves.w*.17*fin; // Fore and aft as well, which is what shows from the side.
  }
  p.xy += .5*moves.xy*p.z*p.z;
`;

// Spheres inside it, as in encounters.js: ahead, up and radius.
export const body = [[.7,-.02,.2],[0,0,.25],[-.62,0,.15],[-.98,0,.11],[-1.22,0,.13]];
