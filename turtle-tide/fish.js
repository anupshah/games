import { channelsNear, onBank, placesNear } from './areas.js';
import { banks } from './banks.js';
import { reach } from './catching.js';
import { center, randomSource } from './outcrops.js';
import { openWater, smooth } from './swim.js';

// A trail belongs to its chart position. Only its small neighbourhood lives
// in memory. Neither the renderer's reef origins nor elapsed time are IDs.
const sector = 36;
const range = 70; // 38 m draw radius plus the half-diagonal of a sector.
function neighbourhood(column,row) {
  const fish = [];
  const x = column*sector, z = row*sector;
  function trail(id, count, locate) {
    for (let i=0; i<count; i++) {
      const [px,pz,depth] = locate(i,i/(count-1));
      const point = {x:px,z:pz,depth};
      if (Math.hypot(px-x,pz-z)<range && openWater(point)) {
        fish.push({...point,id:id+'/'+i,phase:i*2.4+px,startled:-Infinity});
      }
    }
  }
  // The opening dips over the shelf, then curls up into a breathing stretch.
  if (Math.abs(x)<70 && Math.abs(z+30)<100) {
    const depths = [1.7,1.9,2.3,2.8,3.4,3.9,4.25,5.3,6.8,8.8,10.7,10,8,5.5,3,1.35];
    trail('shelf',depths.length,i=>[
      .4*Math.sin(i*.84)+1.38*smooth(2,5,i)*smooth(10,6,i), -9-i*3.2, depths[i]
    ]);
  }

  // Own a whole trail in the sector containing its start, even when it
  // crosses an edge. Leave the introduction and the original channel clear.
  for (let i=column-2; i<=column+2; i++) {
    for (let j=row-2; j<=row+2; j++) {
      if (Math.abs(i)<=1 && j<=0) continue;
      const random = randomSource(1+Math.abs((i*73856093 ^ j*19349663)%2147483646));
      const angle = random()*Math.PI*2;
      const depth = j>=0 ? 2.5 : 4+random()*21;
      trail('blue/'+i+'/'+j,depth>12 ? 10 : 6,(k,t)=>[
        i*sector+Math.sin(angle)*k*2.2,j*sector+Math.cos(angle)*k*2.2,depth+Math.sin(t*Math.PI)
      ]);
    }
  }
  if (Math.abs(x)<110) for (const {n,origin} of channelsNear(-z,175)) {
    trail('wall/'+n,13,(i,t)=>{
      const d = 89+i*2.7;
      return [center(d)+1.4*Math.sin(i*.45),-origin-d,4.6+2.6*Math.sin(t*Math.PI)];
    });
    trail('deep/'+n,22,(i,t)=>{
      const d = 143+i*2.25;
      return [center(d)-1,-origin-d,6+23.5*Math.sin(t*Math.PI)];
    });
  }
  banks.forEach((bank,k)=>{
    for (const place of placesNear(k,{x,z},100)) for (const side of [1,-1]) {
      trail([bank.seed,place.i,0-place.j,side].join('/'),side===1 ? 12 : 18,(i,t)=>[
        ...onBank(place,(t-.5)*38,side*(8.8+.55*Math.sin(i*.57))),
        side===1 ? 5.9+.72*Math.cos(i*.74) : 12+16*Math.sin(t*Math.PI)
      ]);
    }
  });
  return fish;
}

// The fish around a place, wherever the turtle is.
export const fishAround = ({x,z})=>neighbourhood(Math.round(x/sector),Math.round(z/sector));

export class Shoal {
  collected = new Set();
  nearby = [];

  locate({x,z}) {
    const column = Math.round(x/sector), row = Math.round(z/sector);
    if (this.column===column && this.row===row) return;
    this.column = column;
    this.row = row;
    const old = new Map(this.nearby.map(f=>[f.id,f]));
    this.nearby = neighbourhood(column,row).filter(f=>!this.collected.has(f.id))
      .map(f=>old.get(f.id) ?? f);
  }

  advance(swim,time,onCatch) {
    this.locate(swim);
    for (let i=this.nearby.length-1; i>=0; i--) {
      const f = this.nearby[i];
      // A startled fish can be up to .75 m from its place.
      if (Math.abs(f.x-swim.x)>reach+.75 || Math.abs(f.z-swim.z)>reach+.75) continue;
      const {x,y,z} = position(f,time);
      if (Math.hypot(x-swim.x,y+swim.depth,z-swim.z)>reach) continue;
      this.collected.add(f.id);
      this.nearby.splice(i,1);
      onCatch(f,x,y,z);
      for (const other of this.nearby) {
        if (Math.hypot(other.x-x,other.depth+y,other.z-z)<5) other.startled = time;
      }
    }
  }
}

export function position(f,time) {
  if (f.at) return f.at(time); // A race's fish keep their own places.
  const phase = f.phase+time*1.7;
  const age = time-f.startled;
  const scatter = smooth(0,.17,age)*smooth(.75,.17,age);
  const drift = .2+.55*scatter;
  return {x:f.x+drift*Math.sin(phase), y:-f.depth+.13*Math.sin(phase*1.4)+.18*scatter,
    z:f.z+drift*Math.cos(phase), yaw:1.35+.56*Math.cos(phase)+scatter+(Math.sin(f.phase)<0 ? Math.PI : 0)};
}
