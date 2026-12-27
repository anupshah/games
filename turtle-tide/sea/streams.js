import { randomSource } from './outcrops.js';
import { flow } from './surge.js';
import { bottom, openWater, smooth } from '../turtle/swim.js';

// A thin stream of bubbles rises from the seabed to the surface. Each belongs
// to its chart position, so a player can turn round and find it again.
const sector = 54;
const range = 34;
const spacing = .42;
const rise = .85;
// The first one stands beside the opening trail of fish.
const first = {id:'first',x:-2.6,z:-37};

let nearby = [], column, row;
export function streamsNear({x,z}) {
  const i = Math.round(x/sector), j = Math.round(z/sector);
  if (i===column && j===row) return nearby;
  column = i;
  row = j;
  nearby = [first];
  for (let a=i-1; a<=i+1; a++) {
    for (let b=j-1; b<=j+1; b++) {
      if (Math.abs(a)<=1 && Math.abs(b)<=1) continue;
      const random = randomSource(1+Math.abs((a*19349663 ^ b*83492791)%2147483646));
      random();
      if (random()>.5) continue;
      const px = (a+random()-.5)*sector, pz = (b+random()-.5)*sector;
      if (openWater({x:px,z:pz,depth:0})) nearby.push({id:a+'/'+b,x:px,z:pz});
    }
  }
  return nearby;
}

// Report how close the nearest stream is, from 0 to 1, and which side it is
// on, from -1 on the left to 1 on the right.
export function passing(swim) {
  let near = 0, side = 0;
  for (const s of streamsNear(swim)) {
    const dx = s.x-swim.x, dz = s.z-swim.z, distance = Math.hypot(dx,dz);
    const level = smooth(10,1.5,distance);
    if (level<=near) continue;
    near = level;
    side = (dx*Math.cos(swim.heading)+dz*Math.sin(swim.heading))/Math.max(1.5,distance);
  }
  return {near,side};
}

// Visit the bubbles within sight. They keep their size and drift as they rise.
export function eachBubble(swim,time,visit) {
  for (const s of streamsNear(swim)) {
    const distance = Math.hypot(s.x-swim.x,s.z-swim.z);
    if (distance>range) continue;
    const alpha = smooth(range,range*.45,distance);
    const travelled = time*rise/spacing, whole = Math.floor(travelled);
    const floor = -Math.min(s.floor ??= bottom(s.x,s.z),swim.depth+11);
    const top = Math.min(0,11-swim.depth);
    for (let k=Math.ceil(floor/spacing); k*spacing<top; k++) {
      const n = k-whole, hash = Math.sin(n*12.9898+s.x)*43758.5453, chance = hash-Math.floor(hash);
      const y = (k+travelled-whole)*spacing+.3*(chance-.5);
      const wide = .07+.10*Math.sin(n*2.4), water = flow(s.x,s.z,-y,time);
      visit(s.x+water.x+wide*Math.sin(time*2.1+n*1.7),y,s.z+water.z+wide*Math.cos(time*1.8+n*2.3),
        .016+.036*chance**2,alpha*smooth(top,top-1.5,y)*smooth(floor,floor+1.5,y));
    }
  }
}
