import { banks, buildBank, reefPeriod } from './banks.js';
import { center, chance } from './outcrops.js';

// The reefs around the start keep the places they have always had. Farther out,
// each bank has one place in every period, moved, turned and sometimes left out.
// It depends only on where it is, so every reef is still there on a return.
const home = {x:190,z:-300};
const drift = 27; // The most a bank moves along each axis.
const missing = .12;
const between = 17; // Clear water between two banks.
const course = 34; // Keep this far from the suggested route.
const deepest = 3.5; // The most a bank is lowered.
const seed = 7;
// The kelp forest has no coral pillars beside it, because the two don't grow together. These two are the only ones that
// are left out: the rest must stay where players know them.
const cleared = new Set(['0/1/0','2/1/0']);

// The reef from the opening returns along the route at uneven intervals. The
// second kind has a wider channel, lower walls and its pillar on the left.
export const channels = [
  {seed:514, side:1, wide:0, lower:0},
  {seed:9043, side:-1, wide:1.5, lower:1.2}
];
const visits = [{origin:0,kind:0}];
export function visit(n) {
  while (visits.length<=n) {
    const last = visits.at(-1), random = chance(seed,visits.length,99);
    // The route repeats every 108 m, so each reef still lines up with it.
    const origin = last.origin+108*(visits.length===1 ? 3 : 2+Math.floor(random()*3));
    visits.push({origin,kind:visits.length===1 || random()<.5 ? 1-last.kind : last.kind});
  }
  return visits[n];
}
export const middle = 105; // From where a channel starts to its middle.
export function channelsNear(distance,range) {
  const found = [];
  for (let n=0; visit(n).origin+middle-range<distance; n++) {
    if (visit(n).origin+middle+range>distance) found.push({...visit(n),n});
  }
  return found;
}
// Thousands of motes ask for this on every frame, and nearly all are by the same one.
let recent = visits[0];
export function nearestChannel(distance,kind) {
  // They're at least 216 m apart, so within half of that no other can be nearer.
  if (kind===undefined && Math.abs(recent.origin+middle-distance)<108) return recent;
  let best;
  for (let n=0; !best || visit(n).origin<=distance+1000; n++) {
    const {origin} = visit(n);
    if (kind!==undefined && visit(n).kind!==kind) continue;
    if (!best || Math.abs(origin+middle-distance)<Math.abs(best.origin+middle-distance)) best = visit(n);
  }
  if (kind===undefined) recent = best;
  return best;
}

const footprints = banks.map(bank=>buildBank(bank));
const radii = footprints.map(rocks=>Math.max(...rocks.map(r=>Math.hypot(r.x,r.z)+r.radius)));

const proposals = new Map(), places = new Map();
export function remember(map,key,make) {
  if (map.has(key)) return map.get(key);
  if (map.size>4000) map.clear();
  const value = make();
  map.set(key,value);
  return value;
}
// Where a bank would go if no others were in the way.
function propose(k,i,j) {
  return remember(proposals,k+'/'+i+'/'+j,()=>{
    const bank = banks[k], x = bank.x+i*reefPeriod, z = bank.z+j*reefPeriod;
    const place = {bank,k,i,j,x,z,yaw:0,lower:0,radius:radii[k]};
    if (Math.abs(x)<=home.x && z>=home.z) return {...place,rank:2};
    const random = chance(seed,k,i,j), rank = random();
    place.x += drift*(2*random()-1);
    place.z = Math.min(-68,z+drift*(2*random()-1));
    place.yaw = random()*2*Math.PI;
    place.lower = random()*deepest;
    if (random()<missing) return null;
    if (Math.abs(place.x-center(-place.z))<course+place.radius) return null;
    return {...place,rank};
  });
}
// Where those two would be. The reefs were placed round them, and mustn't move into the room they left.
export const vacated = ()=>[...cleared].map(key=>propose(...key.split('/').map(Number)));
export function placeOf(k,i,j) {
  if (j>0 || cleared.has(k+'/'+i+'/'+j)) return null;
  return remember(places,k+'/'+i+'/'+j,()=>{
    const place = propose(k,i,j);
    if (!place || place.rank===2) return place;
    for (let q=0; q<banks.length; q++) for (let a=i-1; a<=i+1; a++) for (let b=Math.min(0,j-1); b<=Math.min(0,j+1); b++) {
      const other = propose(q,a,b);
      if (!other || other.rank<=place.rank) continue;
      if (Math.hypot(other.x-place.x,other.z-place.z)<other.radius+place.radius+between) return null;
    }
    return place;
  });
}
const cell = (k,{x,z})=>[Math.round((x-banks[k].x)/reefPeriod),Math.min(0,Math.round((z-banks[k].z)/reefPeriod))];

// Planning a way for an animal asks for the same few places thousands of times.
const latest = banks.map(()=>({}));
function neighbours(k,i,j) {
  const last = latest[k];
  if (last.i===i && last.j===j) return last.found;
  const found = [];
  for (let a=i-1; a<=i+1; a++) for (let b=j-1; b<=Math.min(0,j+1); b++) {
    const place = placeOf(k,a,b);
    if (place) found.push(place);
  }
  latest[k] = {i,j,found};
  return found;
}
export function placesNear(k,point,range) {
  return neighbours(k,...cell(k,point)).filter(place=>Math.hypot(place.x-point.x,place.z-point.z)<range);
}
// Copies of one bank are at least 162 m apart, so only one is ever in sight.
export function nearestPlace(k,point) {
  let best = null, distance = Infinity;
  for (const place of placesNear(k,point,Infinity)) {
    const d = Math.hypot(place.x-point.x,place.z-point.z);
    if (d<distance) [best,distance] = [place,d];
  }
  return best;
}
// From a bank's own axes to the world, matching a Three.js turn about Y.
export function onBank({x,z,yaw},u,v) {
  const sin = Math.sin(yaw), cos = Math.cos(yaw);
  return [x+u*cos+v*sin,z-u*sin+v*cos];
}
