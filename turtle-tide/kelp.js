import { noise, randomSource } from './outcrops.js';
import { clamp, smooth } from './sand.js';

// A forest of giant kelp, on a rocky bank of its own in the deep. The bank is one more kind of wide reef, so the
// turtle is lifted over its rocks. The kelp itself never stops the turtle: it brushes aside. Nothing here draws. Every
// value that sets where the forest is and what it's like is here. Distances are in metres.
export const forest = {
  // It's about 75 seconds from the start, out past the headland on the right. It's the widest clear water on that side,
  // so there's no coral near it.
  at:{x:230,z:-108,yaw:0},
  seed:733,
  floor:16.2, // How deep the rock is.
  bank:36, steep:1.5, // How far the rock goes from the middle, and how steeply it falls from there for each metre out.
  wide:31, // How far out the kelp grows.
  apart:1.95, // The least between one plant and the next.
  fronds:[4,8], // How many long stems each plant has.
  tall:15, // A drawn stem is this long, and each is stretched a little to reach the top of the water.
  top:.3, // The stems end this far under the surface,
  trails:[2.8,5.2], // and some then spread this far along it.
  spread:1.1, // The top of a stem can be this far to the side of its root.
  path:2.6, // Clear water on each side of the middle of a path.
  glade:6.5, // How wide the open water in the middle is.
  rocks:46, tufts:260, // Boulders, and small leafy seaweeds on the rock.
  // How the kelp moves. The shared wave fades out well before it gets this far out, so the forest has its own share of
  // it. That only moves what grows or floats here. The water, the turtle and every other animal stay as they were.
  sway:2.1, // How far the top of a stem goes, as a share of how far the water moves by the beach.
  bend:1.5, // How much more the top bends than the rest.
  late:5, // The foot of a stem follows the wave that's this far behind.
  lean:{x:0,z:0}, // How far a current pushes the tops, east and south. There's none yet.
  brush:{turtle:1.15, camera:.95, before:1.7}, // How far the stems move aside for the turtle and for the camera, and how far ahead they start.
  // The water turns green from this far outside the edge until this far inside it.
  green:[30,8],
  keep:5 // Nothing big or dangerous comes nearer to the kelp than this.
};

// The ways through, in the forest's own axes. Each end is out in open water or on another path, so none leads nowhere.
export const paths = [
  [[-44,21],[-32,12],[-20,1],[-9,-3],[0,0],[12,3],[23,0],[33,-6],[46,-10]],
  [[-12,46],[-9,33],[-3,21],[2,10],[0,0],[-3,-11],[2,-22],[-2,-33],[-6,-46]],
  [[-20,1],[-18,10],[-12,17],[-3,21],[9,21],[18,15],[23,0],[19,-13],[11,-20],[2,-22]]
];
// Round the bends, so that no path has a corner.
const curved = paths.map(points=>{
  const found = [], last = points.length-1;
  for (let i=0; i<last; i++) {
    const [a,b,c,d] = [Math.max(0,i-1),i,i+1,Math.min(last,i+2)].map(n=>points[n]), steps = Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1]));
    for (let s=0; s<steps; s++) {
      const t = s/steps;
      found.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t**3)));
    }
  }
  return [...found,points[last]];
});
export const ways = curved;
// How far a point is from the middle of the nearest path, or from the glade as if its edge was one.
export function offPath(x,z) {
  let least = Math.hypot(x,z)-forest.glade+forest.path;
  for (const way of curved) for (const [a,b] of way) least = Math.min(least,Math.hypot(a-x,b-z));
  return least;
}

export const {at} = forest;
const {seed,floor,bank,steep} = forest;
export const kelpKind = {name:'kelp', form:'kelp', seed, box:[-55,-55,55,55]};
// How far a point in the world is from the middle.
const out = (x,z)=>Math.hypot(x-at.x,z-at.z);
// Whether a point is in the kelp or this close to it.
export const inKelp = (x,z,room=0)=>out(x,z)<forest.wide+room;
// How green the water is there, from 0 to 1.
export const greenness = (x,z)=>smooth(forest.wide+forest.green[0],forest.wide-forest.green[1],out(x,z));

// The rock under it, like `terrain` in coral-reef.js: the depth, and how sandy it is from 0 to 1.
export function kelpGround() {
  const broad = noise(seed), fine = noise(seed+1), lumps = noise(seed+3);
  return (x,z)=>{
    const r = Math.hypot(x,z), a = Math.atan2(z,x), edge = bank+5*(broad(Math.cos(a)*1.7+9,Math.sin(a)*1.7+9)-.5);
    const over = r-edge, fall = over<-2 ? 0 : over>2 ? over : (over+2)**2/8;
    const sandy = smooth(2.6,.9,offPath(x,z)+1.5*(fine(x/2.3,z/2.3)-.5))*smooth(4,0,fall);
    const rough = 2.2*(broad(x/10,z/10)-.5)+.9*(fine(x/2.7,z/2.7)-.5), lump = 1.1*smooth(.58,.86,lumps(x/3.6,z/3.6));
    return [floor+(rough-lump)*(1-.6*sandy)+steep*fall+.35*sandy,sandy];
  };
}

// Everything that grows or stands there, in its own axes. It's the same every time.
let grown;
export function kelpBed() {
  if (grown) return grown;
  const random = randomSource(seed*131), ground = kelpGround(), edge = noise(seed+5), {wide,apart,path,top,tall,spread} = forest;
  const rocks = [], plants = [], fronds = [], tufts = [];
  for (let tries=0; tries<4000 && rocks.length<forest.rocks; tries++) {
    const a = random()*2*Math.PI, d = (wide+3)*Math.sqrt(random()), x = d*Math.sin(a), z = d*Math.cos(a), r = .55+1.15*random()**1.6;
    const near = offPath(x,z);
    // Some stand right beside a path, where they're seen.
    if (near<1.7+r || random()<.6 && near>5 || rocks.some(b=>Math.hypot(b.x-x,b.z-z)<b.r+r+.5)) continue;
    const y = ground(x,z)[0];
    rocks.push({x,y:.25*r-y,z,r,tall:r*(.55+.35*random()),yaw:random()*6.28,tone:random()});
  }
  for (let tries=0; tries<9000; tries++) {
    const a = random()*2*Math.PI, d = wide*Math.sqrt(random()), x = d*Math.sin(a), z = d*Math.cos(a), dice = random();
    if (d>wide-5*edge(Math.cos(a)*2+7,Math.sin(a)*2+7) || offPath(x,z)<path+.5) continue;
    if (plants.some(p=>Math.hypot(p.x-x,p.z-z)<apart*(1+.5*dice))) continue;
    const rock = rocks.find(b=>Math.hypot(b.x-x,b.z-z)<b.r*.75), depth = rock ? -rock.y-rock.tall*.85 : ground(x,z)[0];
    const plant = {x,z,depth,size:.8+.5*random(),yaw:random()*6.28,tone:random()}, [least,most] = forest.fronds;
    plants.push(plant);
    for (let i=0, many=least+Math.floor(random()*(most-least+1)); i<many; i++) {
      const turn = random()*2*Math.PI, far = spread*Math.sqrt(random()), young = i===0 && random()<.6;
      const up = young ? .35+.45*random() : 1, high = (depth-top)*up;
      // Away from the paths, so the top of the water over them stays open.
      const trail = !young && random()<.55 ? forest.trails[0]+(forest.trails[1]-forest.trails[0])*random() : 0;
      const frond = {x:x+.16*Math.sin(turn),z:z+.16*Math.cos(turn),depth,high,stretch:high/tall,lean:[far*Math.sin(turn)*up,far*Math.cos(turn)*up],yaw:random()*6.28,tone:random(),trail:0,way:0,plant};
      if (trail) {
        let best = -Infinity;
        for (let k=0; k<10; k++) {
          const way = random()*2*Math.PI, open = Math.min(...[.4,.7,1].map(t=>offPath(x+frond.lean[0]+t*trail*Math.sin(way),z+frond.lean[1]-t*trail*Math.cos(way))))+.8*Math.cos(way-.5);
          if (open>best) [best,frond.way] = [open,way];
        }
        if (best>path-.9) frond.trail = trail;
      }
      fronds.push(frond);
    }
  }
  for (let tries=0; tries<6000 && tufts.length<forest.tufts; tries++) {
    const a = random()*2*Math.PI, d = (wide+4)*Math.sqrt(random()), x = d*Math.sin(a), z = d*Math.cos(a), [depth,sandy] = ground(x,z), size = .5+.7*random();
    const rock = rocks.find(b=>Math.hypot(b.x-x,b.z-z)<b.r*.8);
    if (sandy>.25 || offPath(x,z)>7 && random()<.6 || tufts.some(t=>Math.hypot(t.x-x,t.z-z)<.5)) continue;
    tufts.push({x,z,depth:rock ? -rock.y-rock.tall*.8 : depth,size,yaw:random()*6.28,tone:random()});
  }
  // Purple urchins on and round the boulders, a few together, and more of them beside the paths.
  const urchins = [];
  for (const r of rocks) if (random()<.8) for (let i=0, many=2+Math.floor(5*random()); i<many; i++) {
    const a = random()*6.28, on = random()<.55, d = r.r*(on ? .55*Math.sqrt(random()) : 1.05+.4*random()), x = r.x+d*Math.sin(a), z = r.z+d*Math.cos(a);
    if (urchins.some(u=>Math.hypot(u.x-x,u.z-z)<.34)) continue;
    urchins.push({x,z,depth:on ? -r.y-r.tall*(.98-.5*(d/r.r)**2) : ground(x,z)[0],size:.75+.5*random(),yaw:a,tone:random()});
  }
  return grown = {rocks,plants,fronds,tufts,urchins};
}

// Where something that floats among the kelp is, given how far the shared wave would move it by the beach.
export const swayed = ({x,z},{x:east,z:south},share=1)=>({x:x+share*(forest.sway*east+forest.lean.x),z:z+share*(forest.sway*south+forest.lean.z)});

const bed = kelpBed();
const world = ({x,z,depth,...rest})=>({...rest,x:at.x+x,z:at.z+z,depth});
// Every urchin, where it is in the world.
export const urchins = bed.urchins.map(world);
const beside = bed.rocks.map(r=>({...r,off:offPath(r.x,r.z)-r.r})).sort((a,b)=>a.off-b.off);
// The boulders that a garibaldi guards, each beside a path and well apart.
export const nests = [];
for (const r of beside) if (nests.length<4 && Math.hypot(r.x,r.z)<forest.wide-3 && nests.every(n=>Math.hypot(n.x-at.x-r.x,n.z-at.z-r.z)>15)) nests.push({x:at.x+r.x,z:at.z+r.z,depth:-r.y-r.tall});
// Where the otter finds its urchins: near the middle, on the side of a boulder that faces it.
export const larder = beside.filter(r=>Math.hypot(r.x,r.z)<17).slice(0,5).map(r=>{
  const far = Math.hypot(r.x,r.z), k = 1-(r.r+.5)/far;
  return {x:at.x+r.x*k,z:at.z+r.z*k,depth:kelpGround()(r.x*k,r.z*k)[0]-.55};
});

// Gold fish that lead along the first path, as [x, z, depth] in the world. They start near the top, where they can be
// seen from outside, go down past the rocks, and come up again for air on the far side.
export const trail = Array.from({length:18},(_,i)=>{
  const t = i/17, way = curved[0], [x,z] = way[Math.round((.05+.9*t)*(way.length-1))];
  return [at.x+x,at.z+z,3+8.5*Math.sin(Math.PI*clamp(t,0,1))**1.5];
});

// Where a dive starts to try it: just outside, looking in along the first path.
export const start = (()=>{
  const [[x,z],[u,v]] = paths[0], heading = Math.atan2(u-x,z-v);
  return {x:at.x+x,z:at.z+z,heading,yaw:heading};
})();
// The same for something in the kelp: on a path about this far from it, facing it, with the fewest plants in between.
export function startBefore({x,z},far,depth) {
  let best, least = Infinity;
  for (const [u,v] of ways.flat()) {
    const dx = x-at.x-u, dz = z-at.z-v, away = Math.hypot(dx,dz) || 1;
    const hides = bed.plants.filter(p=>{ const on = ((p.x-u)*dx+(p.z-v)*dz)/away; return on>0 && on<away && Math.abs((p.x-u)*dz-(p.z-v)*dx)/away<1.2; }).length;
    const cost = 2*Math.abs(away-far)+hides;
    if (cost<least) [best,least] = [{x:at.x+u,z:at.z+v,depth,heading:Math.atan2(dx,-dz),yaw:Math.atan2(dx,-dz)},cost];
  }
  return best;
}
