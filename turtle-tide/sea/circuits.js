import { onBank } from './areas.js';
import { kinds } from './coral-reef.js';
import { clamp, turned } from './sand.js';
import { deepest, roomFor } from '../turtle/swim.js';

// Closed ways round the pillars and over the wide reefs, for the divers and the reef shark
// to follow. Distances are in metres.
const stride = .5; // Between the points of a way round the pillars.

// Join points into a loop that `along` can follow. `space` is the least room from any rock.
function circuit(points,space) {
  if (!points.every(p=>roomFor(p,space))) return null;
  let length = 0;
  const steps = points.map((p,i)=>{
    const next = points[(i+1)%points.length], far = Math.hypot(next.x-p.x,next.z-p.z);
    length += far;
    return {...p,to:length,far,yaw:Math.atan2(next.x-p.x,p.z-next.z),pitch:Math.atan((p.depth-next.depth)/far)};
  });
  return {steps,length};
}

// Where `s` metres along a loop is, and which way it leads there. `back` goes the other way.
export function along({steps,length},s,back=false) {
  if (back) s = -s;
  s = (s%length+length)%length;
  let i = 0, j = steps.length-1;
  while (i<j) {
    const k = i+j>>1;
    if (steps[k].to<s) i = k+1;
    else j = k;
  }
  const p = steps[i], q = steps[(i+1)%steps.length], t = 1-(p.to-s)/p.far, yaw = p.yaw+turned(q.yaw-p.yaw)*t;
  return {x:p.x+(q.x-p.x)*t,z:p.z+(q.z-p.z)*t,depth:p.depth+(q.depth-p.depth)*t,yaw:back ? yaw+Math.PI : yaw,pitch:(back ? -1 : 1)*(p.pitch+(q.pitch-p.pitch)*t)};
}

// Round a bank of pillars, `out` metres from the rock and no further. The corners between
// two pillars are rounded, by adding up how near each one is.
export function roundPillars({rocks},out,depth) {
  const soft = .4, points = [];
  function gap(px,pz) {
    let sum = 0, gx = 0, gz = 0;
    for (const r of rocks) {
      const dx = px-r.x, dz = pz-r.z, d = Math.hypot(dx,dz) || 1, w = Math.exp((r.radius-d)/soft);
      sum += w;
      gx += w*dx/d;
      gz += w*dz/d;
    }
    const size = Math.hypot(gx,gz) || 1;
    return {far:-soft*Math.log(sum),gx:gx/size,gz:gz/size};
  }
  const settle = p=>{
    for (let i=0; i<4; i++) {
      const {far,gx,gz} = gap(p.x,p.z);
      p = {x:p.x+gx*(out-far),z:p.z+gz*(out-far)};
    }
    return p;
  };
  let at = settle({x:rocks[0].x+rocks[0].radius+out,z:rocks[0].z});
  const first = at;
  for (let i=0; i<600; i++) {
    points.push({...at,depth});
    const {gx,gz} = gap(at.x,at.z);
    at = settle({x:at.x-gz*stride,z:at.z+gx*stride});
    if (i>8 && Math.hypot(at.x-first.x,at.z-first.z)<stride*.8) return circuit(points,out*.7);
  }
  return null;
}

// An oval over a wide reef, `wide` of the way out to its edge. It's `over` metres above the
// lowest the turtle can go, where there's room for that below `least`.
export function overReef(place,wide,over,{least=1.4,most=12,space=2}={}) {
  const {box:[left,back,right,front]} = kinds[place.k], n = 72, floor = [];
  const ring = Array.from({length:n},(_,i)=>{
    const a = i*2*Math.PI/n;
    const [x,z] = onBank(place,(left+right)/2+wide*(right-left)/2*Math.cos(a),(back+front)/2+wide*(front-back)/2*Math.sin(a));
    return {x,z};
  });
  for (const p of ring) floor.push(Math.min(most,deepest(p)));
  // Take the shallowest within a few metres, then smooth it, so it's a gentle ride.
  const low = floor.map((_,i)=>Math.min(...Array.from({length:7},(_,k)=>floor[(i+k-3+n)%n])));
  const smoothed = low.map((_,i)=>Array.from({length:7},(_,k)=>low[(i+k-3+n)%n]).reduce((a,b)=>a+b)/7);
  if (Math.min(...smoothed)<least) return null;
  return circuit(ring.map((p,i)=>({...p,depth:clamp(smoothed[i]-over,least,most)})),space);
}
