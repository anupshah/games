import { smooth } from './swim.js';

// The shape of the turtle's beak, from photographs of olive ridleys and their
// closest relatives. It has no lips or teeth. The upper beak is a smooth plate of
// horn that ends in a small hook. The lower jaw is shallower and comes to a
// narrower V, so it closes inside the upper one. Distances are in metres from the
// middle of the head, with the nose towards -z.
export const hinge = {y:-.05, z:-.11}; // The jaw turns here, level with the corners of the mouth.
export const upper = {width:.15, length:.225, point:1.75, tall:.119};
export const lower = {width:.141, length:.216, point:1.62, tall:.075, throat:.008};
export const widest = .35; // How far the jaw drops in the widest gasp, in radians.
export const smile = .024; // How far the mouth rises from the middle to its corners.

// One turn round the front of the beak, seen from above. `a` runs from -90
// degrees at one corner of the mouth, through the tip, to 90 at the other. A
// little beyond that is tucked inside the cheeks.
// A `point` of 2 is a round front, and a smaller one is closer to a V.
function round(a,{width,length,point}) {
  const s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a));
  const r = (s**point+c**point)**(-1/point), tuck = 1-.2*smooth(1.25,1.75,Math.abs(a));
  return [width*tuck*r*Math.sin(a), hinge.z-length*r*Math.cos(a)];
}

// The biting edge of the upper beak, with the hook in the middle.
const rise = a=>smile*smooth(.1,1.5,Math.abs(a));
export const edge = a=>-.074-.01*Math.exp(-((a/.2)**2))+rise(a);
// The lower jaw's edge, just inside and above it when the mouth is closed.
export const rim = a=>-.064+rise(a);

// `out` is 1 at the biting edge and 0 over the middle of the head.
const inward = ([x,z],out,y)=>[x*out,y,hinge.z+(z-hinge.z)*out];

// `v` runs from 0 at the biting edge to 1 at the furthest point from it.
export function bill(a,v) {
  const t = v*Math.PI/2, y = edge(a);
  return inward(round(a,upper),Math.cos(t)**.6,y+(hinge.y+upper.tall-y)*Math.sin(t));
}
// The front is steep, then the underside slopes back and ends inside the throat,
// so there's no gap or step behind the jaw. The corners are rounded off, so
// nothing sticks out there as it opens.
export function chin(a,v) {
  const t = v*Math.PI/2, out = Math.cos(t)**.48;
  const [x,y,z] = inward(round(a,lower),out,-.064+rise(a)*out);
  const back = z-hinge.z, slope = lower.throat*smooth(-lower.length,.02,back);
  const deep = lower.tall*Math.sin(t)**1.1+slope*Math.sin(t);
  return [x,y-deep*(1-.85*smooth(-.004,.038,back)),z+.06*(1-out)];
}
// The insides, from the biting edge to the roof of the mouth, or to its floor.
export function palate(a,v) {
  return inward(round(a,upper),1-v,edge(a)+(-.034-edge(a))*smooth(.02,.2,v));
}
export function floor(a,v) {
  return inward(round(a,lower),1-v,rim(a)-.036*smooth(.05,.3,v));
}
