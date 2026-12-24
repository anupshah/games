import { clamp, sandDepth, smooth } from './sand.js';
import { noise, randomSource } from './outcrops.js';
import { kelpBed, kelpGround, kelpKind } from './kelp.js';
import { shipwreck, wrecks } from './wrecks.js';
export { noise };

// A wide coral reef is part of the seabed. The turtle is lifted over it as it
// is over the sand, so nothing ever closes off the way out or the way up.
// Every value that sets what the reefs are like is here. Distances are in metres.
export const growth = {
  clear:.72, // The turtle's middle stays this far above the coral.
  body:1.25, // The coral this far around it counts too, which smooths the ride over it.
  slope:1.3, // The steepest that coral lifts the turtle, in metres up for each metre along.
  shallowest:2.42, // No coral comes nearer to the surface than this.
  deepest:31, // Nothing grows below this. It's in full haze from where the turtle can go.
  sizes:[ // Largest first. `every` is the space each one gets, before any are left out.
    {every:3.3, radius:[1,1.75]},
    {every:1.08, radius:[.46,.92]},
    {every:.7, radius:[.24,.45]}
  ],
  overlap:.6 // How far a colony has to be from the middle of a larger one, as a share of its radius.
};

// The kinds of reef. A `fringe` grows out from the shelf and down the slope
// beyond it, a `patch` is on the sand near the beach and a `mount` rises from
// the deep. A `wreck` is a bank of sand in the deep with an old ship on it, from wrecks.js. `crest` is the depth of the hard ground and `wide` its half-width,
// each by distance from the shore for a fringe.
export const kinds = [
  {name:'headland', form:'fringe', seed:41, box:[-37,-97,37,1], spurs:9.4, groove:2.5,
    crest:[[0,6.4],[5,5.3],[9,3.7],[15,3.25],[29,3.35],[42,5.4],[56,9.6],[70,16.5],[84,27.5],[97,42]],
    wide:[[0,9],[8,17],[38,20],[60,17],[84,11],[97,8]]},
  {name:'terrace', form:'fringe', seed:97, box:[-47,-62,47,1], spurs:8.2, groove:2.2,
    crest:[[0,6.4],[6,4.9],[10,3.6],[27,3.2],[33,4.6],[39,9.4],[45,17],[53,29],[62,43]],
    wide:[[0,16],[8,26],[30,30],[45,27],[62,22]]},
  {name:'garden', form:'patch', seed:23, box:[-29,-29,29,29], radius:17, crest:3.3},
  {name:'mount', form:'mount', seed:61, box:[-46,-46,46,46], radius:15, crest:5.6, spurs:7, groove:2.1},
  ...wrecks,
  kelpKind // The rocky bank that the kelp forest grows on, from kelp.js.
];

export const skirt = 9; // The turtle can start to rise this far outside a kind's box.

function profile(points,x) {
  let k = 1;
  while (k<points.length-1 && points[k][0]<x) k++;
  const [a,p] = points[k-1], [b,q] = points[k];
  return p+(q-p)*clamp((x-a)/(b-a),0,1);
}
// Zero inside an edge, then a steady fall beyond it, with a rounded lip.
const beyond = x=>x<-2 ? 0 : x>2 ? x : (x+2)**2/8;

// The hard ground of one kind of reef in its own axes, before any coral grows.
// Returns its depth, and how sandy it is from 0 to 1.
export function terrain(kind) {
  const {form,seed,crest,wide,radius,spurs,groove} = kind, side = 1.2; // Metres down for each one out past the edge.
  if (form==='wreck') return shipwreck(kind).ground;
  if (form==='kelp') return kelpGround();
  const broad = noise(seed), fine = noise(seed+1), path = noise(seed+2), lumps = noise(seed+3);
  return (x,z)=>{
    const rough = 1.5*(broad(x/9,z/9)-.5)+.7*(fine(x/3.1,z/3.1)-.5);
    const lump = 1.15*smooth(.62,.84,lumps(x/4.4,z/4.4));
    // Winding sandy ways across the shallow parts.
    const way = smooth(.13,.035,Math.abs(path(x/11.5+4,z/11.5)-.5));
    let depth, sandy, fall;
    if (form==='fringe') {
      const d = -z, edge = profile(wide,d)+7*(broad(d/13,3)-.5)+4*(fine(d/5,x>0 ? 8 : 5)-.5);
      const along = x-3.2*Math.sin(d*.055+seed);
      fall = beyond(Math.abs(along)-edge);
      depth = profile(crest,d)+side*fall;
      // Ridges run out to sea with gullies between them, which wander and fade.
      const phase = (x+4.5*(broad(d/17,40)-.5))/spurs, gully = smooth(.60,.90,Math.abs(Math.sin(Math.PI*phase)))*smooth(16,27,d);
      const ways = way*(1-smooth(18,29,d));
      depth += rough-lump+groove*gully+1.5*ways;
      sandy = Math.max(ways,smooth(.8,1,gully)*smooth(13,8,depth));
    } else if (form==='patch') {
      const r = Math.hypot(x,z), a = Math.atan2(z,x);
      const edge = radius+7*(broad(Math.cos(a)*1.6+9,Math.sin(a)*1.6+9)-.5)+3*(fine(a*2,1)-.5);
      fall = beyond(r-edge);
      depth = crest+side*fall+rough-lump+1.6*way;
      sandy = way;
    } else {
      const r = Math.hypot(x,z), a = Math.atan2(z,x);
      const edge = radius+8*(broad(Math.cos(a)*1.5+9,Math.sin(a)*1.5+9)-.5);
      fall = beyond(r-edge);
      depth = crest+side*fall;
      const phase = a*spurs/(2*Math.PI)+1.1*(broad(r/12,20)-.5);
      const gully = smooth(.6,.92,Math.abs(Math.sin(Math.PI*phase)))*smooth(6,14,r);
      // Steps down the sides, like the ledges of a real drop.
      depth += rough-lump+groove*gully+.62*Math.sin(depth*1.05)*smooth(7,11,depth);
      sandy = smooth(.8,1,gully)*smooth(13,8,depth);
    }
    // Sand slides off a steep side, so coral grows there instead.
    return [Math.max(growth.shallowest+.55,depth),sandy*smooth(3,.6,fall)];
  };
}
// The sand a kind of reef stands on, in the same axes.
const seabed = ({form})=>form==='fringe' ? z=>sandDepth(-z) : form==='patch' ? ()=>sandDepth(0) : ()=>Infinity;

export const species = ['table','brain','antler','finger','head','plate','whorl','soft','sponge','fan'];
// How tall each one is for its radius.
const tall = {table:.56,brain:.61,antler:.91,finger:.91,head:.59,plate:.38,whorl:.84,soft:.63,sponge:.92,fan:.73};
// What grows where, and how much of it: on the sunny top, on the slopes and in the deep.
const zones = {
  top:{table:3,brain:2,antler:3.2,finger:2.2,head:2.4,plate:1,whorl:1.3,soft:2,sponge:.4,fan:.1},
  slope:{table:3,brain:1.2,antler:1.8,finger:1.4,head:1.6,plate:2.6,whorl:1.8,soft:1.2,sponge:1.3,fan:1.4},
  deep:{table:1.6,brain:.8,antler:.3,finger:.6,head:1,plate:3,whorl:1.6,soft:.6,sponge:2,fan:3}
};
const large = {table:2,brain:2.2,head:2.6,whorl:.6,plate:1.6,fan:.7,antler:2.4,finger:.8};
const small = {table:.1,fan:.5,plate:.6};

function plant(kind,ground,sand) {
  const {seed,box:[left,back,right,front]} = kind, random = randomSource(seed*131);
  const stand = noise(seed+4), tone = noise(seed+5), colonies = [], cells = new Map();
  const cell = (x,z)=>Math.floor(x/2)+200*Math.floor(z/2);
  function crowded(x,z,r) {
    const i = Math.floor(x/2), j = Math.floor(z/2);
    for (let a=i-1; a<=i+1; a++) for (let b=j-1; b<=j+1; b++) for (const c of cells.get(a+200*b) ?? []) {
      // Smaller coral carries on underneath a table.
      const room = c.form==='table' && c.r>2.2*r ? .22 : growth.overlap;
      if (Math.hypot(c.x-x,c.z-z)<c.r*room) return true;
    }
    return false;
  }
  growth.sizes.forEach(({every,radius:[least,most]},size)=>{
    const grown = [];
    // A steep slope has more ground than a flat one, so try there twice.
    for (let i=0; i<(right-left)/every; i++) for (let j=0; j<(front-back)/every; j++) for (let again=0; again<2; again++) {
      let x = left+(i+random())*every, z = back+(j+random())*every;
      const chance = random(), pick = random(), spread = random(), hue = random(), turn = random(), lean = random();
      const [y,sandy,kept] = ground(x,z);
      if (kept || y>growth.deepest || chance<sandy*.93 || y>sand(z)-.18) continue;
      // Thinner in the deep, where there's less light.
      if (chance>1.02-.4*smooth(15,29,y)) continue;
      const dx = (ground(x+.6,z)[0]-ground(x-.6,z)[0])/1.2, dz = (ground(x,z+.6)[0]-ground(x,z-.6)[0])/1.2, steep = Math.hypot(dx,dz);
      if (again && steep<.6) continue;
      const zone = zones[y>17 ? 'deep' : steep>.75 || y>9 ? 'slope' : 'top'];
      const weight = species.map(s=>zone[s]*(size===0 ? large[s] ?? 0 : size===2 ? small[s] ?? 1 : 1));
      // Real reefs grow in stands, so neighbours are often the same kind.
      const near = stand(x/5.5,z/5.5)*species.length*1.6;
      if (weight[Math.floor(near)%species.length]>.4) weight[Math.floor(near)%species.length] *= 4;
      let rest = pick*weight.reduce((a,b)=>a+b);
      const form = species.find((_,k)=>(rest -= weight[k])<0) ?? species[0];
      // Fuller on the slopes, which are seen from further away.
      let r = (least+(most-least)*spread**1.5)*(size===1 ? 1+.4*smooth(.5,1,steep) : 1);
      if (crowded(x,z,r)) continue;
      let depth = y+.06*r;
      // Let a table reach out over the edge it grows on.
      if (form==='table' && steep>.5) {
        x += dx/steep*r*.45;
        z += dz/steep*r*.45;
        depth -= .12*r;
      }
      const top = ()=>depth-tall[form]*r;
      if (top()<growth.shallowest) r = Math.max(least*.6,(depth-growth.shallowest)/tall[form]);
      if (top()<growth.shallowest) continue;
      const tip = form==='table' || form==='plate' ? .22 : .5;
      grown.push({form,x,y:-depth,z,r,size,tall:tall[form]*r,yaw:turn*2*Math.PI,
        lean:[clamp(dz,-1,1)*tip*.8+.16*(lean-.5),-clamp(dx,-1,1)*tip*.8+.16*(turn-.5)],
        tone:tone(x/6.5,z/6.5),hue});
    }
    for (const c of grown) {
      const key = cell(c.x,c.z);
      if (!cells.has(key)) cells.set(key,[]);
      cells.get(key).push(c);
      colonies.push(c);
    }
  });
  return colonies;
}

// How deep the turtle can go at each point of a grid over a reef.
function limits(kind,ground,sand,colonies,timbers = []) {
  const {box:[left,back,right,front]} = kind, cell = .6, pad = skirt;
  const wide = Math.ceil((right-left+2*pad)/cell)+1, long = Math.ceil((front-back+2*pad)/cell)+1;
  const x0 = left-pad, z0 = back-pad, tops = new Float32Array(wide*long).fill(99);
  for (let j=0; j<long; j++) for (let i=0; i<wide; i++) {
    const x = x0+i*cell, z = z0+j*cell;
    if (x<left || x>right || z<back || z>front) continue;
    const y = ground(x,z)[0];
    if (y<sand(z)) tops[j*wide+i] = y;
  }
  for (const c of [...colonies,...timbers]) {
    const reach = c.r+cell*.7, i0 = Math.ceil((c.x-reach-x0)/cell), i1 = (c.x+reach-x0)/cell, j0 = Math.ceil((c.z-reach-z0)/cell), j1 = (c.z+reach-z0)/cell;
    const top = -c.y-c.tall;
    for (let j=Math.max(0,j0); j<=Math.min(long-1,j1); j++) for (let i=Math.max(0,i0); i<=Math.min(wide-1,i1); i++) {
      if (Math.hypot(x0+i*cell-c.x,z0+j*cell-c.z)<reach) tops[j*wide+i] = Math.min(tops[j*wide+i],top);
    }
  }
  // Widen each top by the turtle's own size, then slope away from it. The
  // turtle starts to rise before it reaches a wall.
  const floor = new Float32Array(tops.length).fill(99), n = Math.ceil(growth.body/cell), around = [];
  for (let b=-n; b<=n; b++) for (let a=-n; a<=n; a++) if (Math.hypot(a,b)*cell<=growth.body) around.push([a,b]);
  for (let j=0; j<long; j++) for (let i=0; i<wide; i++) {
    let least = 99;
    for (const [a,b] of around) {
      if (i+a>=0 && i+a<wide && j+b>=0 && j+b<long) least = Math.min(least,tops[(j+b)*wide+i+a]);
    }
    floor[j*wide+i] = least-growth.clear;
  }
  const straight = growth.slope*cell, across = straight*Math.SQRT2;
  for (const way of [1,-1]) for (let k=0; k<floor.length; k++) {
    const at = way>0 ? k : floor.length-1-k, i = at%wide, j = (at-i)/wide, before = way>0 ? j>0 : j<long-1;
    let least = floor[at];
    if (way>0 ? i>0 : i<wide-1) least = Math.min(least,floor[at-way]+straight);
    if (before) {
      const row = at-way*wide;
      least = Math.min(least,floor[row]+straight);
      if (i>0) least = Math.min(least,floor[row-1]+across);
      if (i<wide-1) least = Math.min(least,floor[row+1]+across);
    }
    floor[at] = least;
  }
  // Round off the corners, by less than the turtle's size was widened.
  for (let pass=0; pass<2; pass++) {
    const was = floor.slice();
    for (let j=1; j<long-1; j++) for (let i=1; i<wide-1; i++) {
      const k = j*wide+i;
      floor[k] = (4*was[k]+2*(was[k-1]+was[k+1]+was[k-wide]+was[k+wide])+was[k-wide-1]+was[k-wide+1]+was[k+wide-1]+was[k+wide+1])/16;
    }
  }
  const between = grid=>(x,z)=>{
    const u = (x-x0)/cell, v = (z-z0)/cell, i = Math.floor(u), j = Math.floor(v);
    if (i<0 || j<0 || i>=wide-1 || j>=long-1) return Infinity;
    const k = j*wide+i, a = u-i, b = v-j;
    return (grid[k]*(1-a)+grid[k+1]*a)*(1-b)+(grid[k+wide]*(1-a)+grid[k+wide+1]*a)*b;
  };
  return {limit:between(floor),top:between(tops)};
}

// Open water between the ridges and beside the edges, where a school of fish
// has room: the depth of the ground there and of the coral around it.
function hollows(kind,ground,sand) {
  const {box:[left,back,right,front]} = kind, found = [];
  for (let z=back+4; z<front-4; z+=1.5) for (let x=left+4; x<right-4; x+=1.5) {
    const floor = Math.min(ground(x,z)[0],sand(z));
    if (floor>24) continue;
    let crest = Infinity;
    for (let a=0; a<8; a++) crest = Math.min(crest,ground(x+3*Math.sin(a*Math.PI/4),z+3*Math.cos(a*Math.PI/4))[0]);
    if (floor-crest>1.5) found.push({x,z,floor,crest});
  }
  found.sort((a,b)=>(b.floor-b.crest)-(a.floor-a.crest));
  const kept = [];
  for (const h of found) if (kept.every(k=>Math.hypot(k.x-h.x,k.z-h.z)>8)) kept.push(h);
  return kept;
}

// Built once, the first time each kind is needed, and shared by all its copies.
const built = [];
export function reefShape(k) {
  if (built[k]) return built[k];
  const kind = kinds[k], ground = terrain(kind), sand = seabed(kind), kelp = kind.form==='kelp';
  const colonies = kelp ? [] : plant(kind,ground,sand);
  const ship = kind.form==='wreck' ? shipwreck(kind) : null;
  if (ship) colonies.push(...ship.grow(tall));
  return built[k] = {kind,ground,sand,colonies,ship,...limits(kind,ground,sand,colonies,kelp ? kelpBed().rocks : ship?.timbers),hollows:hollows(kind,ground,sand)};
}
