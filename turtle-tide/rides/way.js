import { between, clamp, smooth } from '../sea/sand.js';
import { place } from '../turtle/swim.js';

// The way a stream of fast water takes, for the fast rides in rides.js and the great current in current.js. Distances are in metres.
export const level = 7.6; // How deep the middle of one is, where it doesn't climb or dive.
export const apart = 8; // The distance between the points along one.

// Which way a twisting stream goes `s` along, next to where it would, and how deep its middle is.
export function twist(twists,s) {
  if (!twists) return [0,level];
  const k = clamp(twists.findIndex(([at])=>at>s),1,twists.length-1), [a,b] = [twists[k-1],twists[k]], t = s>=b[0] ? 1 : smooth(a[0],b[0],s);
  return [between([a[1],b[1]],t),between([a[2],b[2]],t)];
}

// The middle of a stream, from points along it that are `every` metres apart, and its twists. `at` gives a place on it and which way it goes,
// and it goes straight on past both ends.
export class Way {
  constructor(points,twists,every=apart) {
    this.points = points;
    this.every = every;
    this.twists = twists;
  }
  level(s) { return twist(this.twists,s)[1]; }
  at(s) {
    const {points,every} = this, k = clamp(Math.floor(s/every),0,points.length-2), a = points[k], b = points[k+1], t = s/every-k;
    if (t<0 || t>1) {
      const [x,z,h] = t<0 ? a : b, on = t<0 ? s : s-every*(k+1);
      return {x:x+on*Math.sin(h),z:z-on*Math.cos(h),yaw:h};
    }
    // The curve through both that leaves each in its own direction.
    const u = t*t*(3-2*t), p = every*t*(1-t)**2, q = every*t*t*(t-1);
    return {x:a[0]+(b[0]-a[0])*u+p*Math.sin(a[2])+q*Math.sin(b[2]),
      z:a[1]+(b[1]-a[1])*u-p*Math.cos(a[2])-q*Math.cos(b[2]),yaw:a[2]+(b[2]-a[2])*t};
  }
  // A point in the world, from how far along it is, how far to the right and how deep.
  point(s,x,depth) { return place({...this.at(s),depth:0},0,x,depth); }
  // The other way round, near a point that's known to be about `s` along.
  find(p,s) {
    let x = 0;
    for (let i=0; i<3; i++) {
      const c = this.at(s), dx = p.x-c.x, dz = p.z-c.z;
      s += dx*Math.sin(c.yaw)-dz*Math.cos(c.yaw);
      x = dx*Math.cos(c.yaw)+dz*Math.sin(c.yaw);
    }
    return {s,x};
  }
}
