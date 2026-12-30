import { channelsNear, middle, onBank, placesNear, vacated } from './areas.js';
import { banks } from './banks.js';
import { kinds, reefShape, skirt } from './coral-reef.js';
import { forest, inKelp } from './kelp.js';
import { center, chance } from './outcrops.js';
import { rise, sandDepth } from './sand.js';
import { sites, through, trail } from './wrecks.js';

// Where the wide reefs are. Each depends only on its own place on the chart, so
// it's always there on a return. Distances are in metres.
export const siting = {
  first:{x:45}, // The headland beside the opening, just past the pillars on the right.
  beside:{x:-63}, // The terrace on the left of them.
  behind:{x:-34,z:66}, // The patch back towards the beach.
  along:210, // One reef for each stretch of shelf this long.
  lagoon:125, // One patch, or none, for each square of sand this wide behind the shelf.
  bare:.3, // How many of those squares have none.
  from:-130, // Where the deep water starts.
  deep:216, // One mount, or none, for each square of deep water this wide.
  empty:.15, // How many of those are left out on purpose.
  away:9, // Clear water between a mount and the pillars.
  course:46 // Keep the middle of a mount this far from the suggested route.
};
export const [headland,terrace,garden,mount] = kinds.keys();
const sight = 58; // A reef is out of sight this far past its edge.

const seed = 2027;
const reach = kinds.map(({box:[left,back,right,front]})=>Math.max(...[left,right].flatMap(x=>[back,front].map(z=>Math.hypot(x,z)))));
const footprint = 36; // A mount is this wide from its middle where the turtle can go.

// A clear way past every pillar, bank and channel wall.
function open(x,z,room) {
  for (const k of banks.keys()) for (const place of placesNear(k,{x,z},room+20)) {
    if (Math.hypot(place.x-x,place.z-z)<place.radius+room) return false;
  }
  if (vacated().some(place=>Math.hypot(place.x-x,place.z-z)<place.radius+room)) return false;
  return channelsNear(-z,60+room).every(({origin})=>Math.hypot(x-center(middle),z+origin+middle)>room+26);
}

function along(n) {
  if (n===0) return {k:headland,x:siting.first.x,z:0,yaw:0};
  if (n===-1) return {k:terrace,x:siting.beside.x,z:0,yaw:0};
  const random = chance(seed,n,5), x = (n<0 ? siting.beside.x+(n+1)*siting.along : siting.first.x+n*siting.along)+24*(random()-.5);
  // A headland reaches out to the first line of banks, so it needs a gap in them.
  const gap = random()<.6 && [-52,-66,-78].every(z=>open(x,z,17));
  return {k:gap ? headland : terrace,x,z:0,yaw:0};
}
function lagoon(i,j) {
  if (j<0) return null;
  if (!i && !j) return {k:garden,...siting.behind,yaw:.6};
  const random = chance(seed,i,j,17);
  const x = siting.behind.x+(i+.42*(random()-.5))*siting.lagoon, z = siting.behind.z+(j+.42*(random()-.5))*siting.lagoon;
  return random()<siting.bare ? null : {k:garden,x,z,yaw:random()*2*Math.PI};
}
function deep(i,j) {
  if (j<0) return null;
  const random = chance(seed,i,j,31);
  if (random()<siting.empty) return null;
  // Keep to the middle of the square, so that two never meet.
  for (let tries=0; tries<40; tries++) {
    const x = (i+.64*(random()-.5))*siting.deep, z = siting.from-(j+.18+.64*random())*siting.deep;
    if (Math.abs(x-center(-z))>siting.course && open(x,z,footprint+siting.away)) return {k:mount,x,z,yaw:random()*2*Math.PI};
  }
  return null;
}

// The first wreck comes straight after the other kinds, and each is only in one place.
const wreck = i=>sites[i] ? {k:mount+1+i,...sites[i]} : null;

// The kelp forest is only in one place too. It isn't coral, so `reefsNear` leaves it out, and with it everything that
// lives on a reef.
const kelp = i=>i ? null : {k:mount+1+sites.length,...forest.at};

// This is looked up many times a frame, and a number is much quicker to find than a string.
const known = {};
function remember(group,i,j,make) {
  const places = known[group] ??= new Map(), key = i*65536+j, had = places.get(key);
  if (had!==undefined) return had;
  if (places.size>4000) places.clear();
  const place = make(i,j);
  if (place) Object.assign(place,{id:group+'/'+i+'/'+j,reach:reach[place.k]});
  places.set(key,place);
  return place;
}

// The reef with this id, or null.
const groups = {shelf:along,lagoon,deep,wreck,kelp};
export const reefAt = (group,i,j)=>remember(group,i,j,groups[group]);

// Every reef that's within `range` of a point, measured from its middle.
export function reefsNear({x,z},range) {
  const found = [];
  function add(place) {
    if (place && Math.hypot(place.x-x,place.z-z)<range+place.reach+skirt) found.push(place);
  }
  // How many squares away one could be and still reach the point.
  const squares = (k,moved,size)=>Math.ceil((range+reach[k]+skirt+moved)/size);
  if (z>-100-range) {
    const n = Math.round((x-siting.first.x)/siting.along), most = squares(headland,12,siting.along);
    for (let i=n-most; i<=n+most+1; i++) add(reefAt('shelf',i,0));
  }
  if (z>-range) {
    const i = Math.round((x-siting.behind.x)/siting.lagoon), j = Math.round((z-siting.behind.z)/siting.lagoon), most = squares(garden,27,siting.lagoon);
    for (let a=i-most; a<=i+most; a++) for (let b=Math.max(0,j-most); b<=j+most; b++) add(reefAt('lagoon',a,b));
  }
  if (z<-80+range) {
    const i = Math.round(x/siting.deep), j = Math.floor((siting.from-z)/siting.deep), most = squares(mount,70,siting.deep);
    for (let a=i-most; a<=i+most; a++) for (let b=Math.max(0,j-most); b<=j+most; b++) add(reefAt('deep',a,b));
  }
  found.push(...wrecksNear({x,z},range));
  return found;
}
let allWrecks;
export const wrecksNear = ({x,z},range)=>(allWrecks ??= sites.map((_,i)=>reefAt('wreck',i,0))).filter(p=>Math.hypot(p.x-x,p.z-z)<range+p.reach+skirt);
export const reefsInSight = point=>reefsNear(point,sight).filter(place=>beside(place,point)<sight);

// From the world to a reef's own axes. `onBank` goes the other way.
function onReef({x,z,yaw},px,pz) {
  if (!yaw) return [px-x,pz-z];
  const sin = Math.sin(yaw), cos = Math.cos(yaw), u = px-x, v = pz-z;
  return [u*cos-v*sin,u*sin+v*cos];
}
// How far a point is outside the box around a reef.
export function beside(place,{x,z}) {
  const [u,v] = onReef(place,x,z), [left,back,right,front] = kinds[place.k].box;
  return Math.hypot(Math.max(0,left-u,u-right),Math.max(0,back-v,v-front));
}

let woods;
export const kelpNear = ({x,z},range)=>inKelp(x,z,range+reach[mount+1+sites.length]+skirt-forest.wide) ? [woods ??= reefAt('kelp',0,0)] : [];
export const kelpInSight = point=>kelpNear(point,sight).filter(place=>beside(place,point)<sight);

function lowest(x,z,what) {
  let least = Infinity;
  for (const place of [...reefsNear({x,z},0),...kelpNear({x,z},0)]) {
    if (beside(place,{x,z})>skirt) continue;
    least = Math.min(least,reefShape(place.k)[what](...onReef(place,x,z)));
  }
  return least;
}
// A sandbank lifts the turtle too, and the slope can be higher under its trailing flippers.
const clear = .76, trailing = .8;
// How deep the turtle can go because of a reef or a sandbank, or Infinity away from them all.
export function reefLimit(x,z) {
  const high = rise(x,z), reef = lowest(x,z,'limit');
  if (!high) return reef;
  const over = Math.max(high,rise(x+trailing,z),rise(x-trailing,z),rise(x,z+trailing),rise(x,z-trailing));
  return Math.min(reef,sandDepth(-z)-over-clear);
}
// The depth of the highest coral, rock or sandbank there.
export function reefTop(x,z) {
  const high = rise(x,z), reef = lowest(x,z,'top');
  return high ? Math.min(reef,sandDepth(-z)-high) : reef;
}

// Random numbers that belong to one reef. Each use has its own seed.
export const chanceOn = ({id},seed)=>chance(seed,...[...id].map(c=>c.charCodeAt(0)));
// One of a reef's biggest corals with no other hanging over it, for an animal to sit
// on, and where that is in the world.
export function perch(place,random,suits) {
  const {colonies,top} = reefShape(place.k);
  const found = colonies.filter(c=>c.size===0 && suits(c) && top(c.x,c.z)>-c.y-c.tall-.2);
  if (!found.length) return null;
  const on = found[Math.floor(random()*found.length)], [x,z] = onBank(place,on.x,on.z);
  return {on,x,z};
}

// The gold fish that lead through the middle of a wreck, as [x, z, depth] in the world.
export function trailOf(place) {
  return place.trail ??= through(kinds[place.k],trail.fish).map(([u,v,t])=>{
    const [x,z] = onBank(place,u,v), low = reefShape(place.k).limit(u,v);
    // They come down to it from above, and lead back up towards the air.
    const most = kinds[place.k].sand-trail.high*Math.abs(2*t-1)**2.5;
    return [x,z,Math.min(low,most)-trail.over];
  });
}

// Open water between a reef's ridges and beside it, in the world, for schools of
// fish: the depth of the ground there, and of the coral around it.
export function hollowsOf(place) {
  return place.hollows ??= reefShape(place.k).hollows.map(h=>{
    const [x,z] = onBank(place,h.x,h.z);
    return {...h,x,z};
  });
}
