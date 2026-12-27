import { noise, randomSource } from './outcrops.js';
import { between, clamp, smooth } from './sand.js';

// Three old wooden ships, each on a bank of sand of its own in the deep. A wreck is one more kind of
// wide reef, so the turtle is lifted over the timbers as it is over coral. Nothing can close over it,
// and the way through the middle is open to the surface all along. Every value that sets where they
// are and what they're like is here. Distances are in metres.
//
// A ship is made of `pieces`, each a length of the same hull `from` one share of the way from the
// stern `to` another. `left` and `right` say how much of its height is still there, by that same
// share. The ribs of a `bare` one stand far above its planks. A piece is moved by `x` and `z`, turned by `yaw`, leans by `heel` and is `sunk` in the sand.
// The stern is towards +Z. `way` is the line through the middle, and gold fish follow it.
// `picture` is a simpler ship for the map, where a broken one is too small to make out.
export const wrecks = [
  {name:'trader', form:'wreck', seed:211, sand:10.5, bank:[13.5,21], box:[-33,-41,33,41],
    ship:{long:27, wide:4.9, tall:4.9, ribs:1.15, colour:[.60,.47,.36]},
    pieces:[
      {from:.03, to:.66, x:0, z:0, yaw:0, heel:.07, sunk:1.4, left:[[.03,.42],[.1,.7],[.2,.98],[.46,.8],[.66,.5]], right:[[.03,.42],[.16,.70],[.3,.48],[.4,.46],[.5,.68],[.66,.42]], ledge:-1},
      {from:.71, to:.998, x:-7.4, z:-1.2, yaw:.42, heel:-.2, sunk:1.1, left:[[.71,.7],[.78,1],[1,1.04]], right:[[.71,.6],[.8,.96],[1,1.04]], stem:true, spar:true, ledge:1}
    ],
    way:[[-1.5,19],[0,10],[0,0],[.6,-6],[3.6,-13],[5,-20]],
    loose:[
      {kind:'mast', from:[4.6,6.5,2.4], to:[12.2,-7,.25], r:.3}, {kind:'mast', from:[6.6,-3.4,.5], to:[14,.5,.2], r:.15},
      {kind:'standing', from:[-7.2,-9.2,-.3], to:[-8.6,-8.2,6.9], r:.26, yard:[5.2,1.9]}, {kind:'nest', at:[11.6,-9.6], yaw:.5},
      {kind:'planks', at:[.6,-6.5], wide:[4,8], many:15}, {kind:'anchor', at:[-5.6,-17.2], yaw:2.4}, {kind:'rudder', at:[-6.6,14.2], yaw:.7},
      {kind:'barrel', at:[-7.4,5.2], yaw:.4}, {kind:'barrel', at:[-8.2,7], yaw:1.9}, {kind:'barrel', at:[7.4,10.8], yaw:2.6}, {kind:'barrel', at:[8.3,-10.4], yaw:.9}
    ],
    dens:[[-7.6,.4],[7.2,2.6],[-1.6,-12.8],[9.4,-4.6],[-8.4,11.5]],
    picture:{
      pieces:[{from:.03, to:.998, x:0, z:0, yaw:0, heel:.2, sunk:1.3, left:[[.03,.8],[.3,.5],[.55,.95],[1,1]], right:[[.03,.8],[.5,.95],[1,1]], stem:true, spar:true, ledge:-1}],
      loose:[{kind:'standing', from:[.4,-1,.2], to:[-1.6,-1.6,14], r:.5, yard:[10,5.4]}]
    }},
  {name:'galleon', form:'wreck', seed:457, sand:13.5, bank:[15,24], box:[-34,-43,34,43],
    ship:{long:34, wide:5.2, tall:6.4, ribs:1.3, colour:[.50,.40,.34]},
    pieces:[
      {from:0, to:.41, x:.4, z:1.6, yaw:.05, heel:.10, sunk:1.5, left:[[0,1],[.2,.94],[.41,.74]], right:[[0,1],[.22,.9],[.41,.68]], deck:.66, stern:true},
      {from:.38, to:.69, x:0, z:0, yaw:0, heel:0, sunk:1.5, left:[[.38,.30],[.69,.30]], right:[[.38,.30],[.69,.30]]},
      {from:.665, to:.998, x:-.8, z:-1.8, yaw:-.12, heel:-.13, sunk:1.4, left:[[.66,.7],[.8,.92],[1,1]], right:[[.66,.72],[.8,.94],[1,1]], deck:.68, stem:true, spar:true}
    ],
    way:[[-20,2.5],[-12,.6],[-4,-1],[4,-1.2],[12,0],[20,2]],
    loose:[
      {kind:'mast', from:[4.2,-9,4.4], to:[13.5,-15.5,.3], r:.34}, {kind:'mast', from:[-8.6,7,.4], to:[-12.4,18.6,.25], r:.28}, {kind:'mast', from:[-13.4,11.4,.3], to:[-8.2,14.6,.6], r:.15},
      {kind:'standing', from:[.6,10.4,2.6], to:[1.6,11.6,10.2], r:.34, yard:[7.9,2.6]}, {kind:'standing', from:[-.5,-12.4,2.6], to:[-1.7,-13.2,8.6], r:.32}, {kind:'wheel', at:[.5,6.4], up:3.05},
      {kind:'planks', at:[0,-.6], wide:[6,3.4], many:14}, {kind:'anchor', at:[8.2,-20], yaw:.6}, {kind:'nest', at:[14.2,-17.2], yaw:2.1},
      {kind:'barrel', at:[7.8,6.4], yaw:.2}, {kind:'barrel', at:[8.8,8], yaw:1.3}, {kind:'barrel', at:[-7.4,-6.6], yaw:2.2}, {kind:'barrel', at:[-8.3,-8.6], yaw:.7}
    ],
    dens:[[8.4,10.4],[-8.2,-10.6],[-7.8,6],[7.8,-7.2],[7,17]],
    picture:{
      pieces:[
        {from:0, to:.45, x:0, z:.8, yaw:.04, heel:.1, sunk:1.5, left:[[0,1],[.45,.86]], right:[[0,1],[.45,.8]], deck:.66, stern:true},
        {from:.58, to:.998, x:0, z:-.8, yaw:-.06, heel:-.12, sunk:1.4, left:[[.58,.8],[1,1]], right:[[.58,.84],[1,1]], deck:.68, stem:true, spar:true}
      ],
      loose:[{kind:'standing', from:[0,10,3], to:[-1,10.6,16], r:.55, yard:[12,5.6]}, {kind:'standing', from:[0,-9,3], to:[1.2,-9.4,12.5], r:.5, yard:[10,4.6]}]
    }},
  {name:'jars', form:'wreck', seed:83, sand:9, bank:[12,17], box:[-32,-37,32,37],
    ship:{long:20, wide:4.5, tall:4.1, ribs:.95, colour:[.66,.52,.40]},
    pieces:[
      {from:.08, to:.998, x:0, z:0, yaw:0, heel:-.07, sunk:1.1, left:[[.08,.40],[.2,.56],[.5,.60],[.6,.14],[.8,.12],[.88,.55],[1,.74]], right:[[.08,.40],[.2,.5],[.34,.36],[.5,.36],[.62,.62],[1,.74]], bare:.30, stem:true}
    ],
    way:[[3.5,18],[.6,10],[0,4],[-.6,-.5],[-4.6,-4.6],[-10.5,-7.4],[-17,-9]],
    loose:[
      {kind:'standing', from:[-3.7,2.4,.6], to:[-8.9,4.6,5], r:.19}, {kind:'oar', from:[4.4,10.8,.2], to:[8.6,14.2,.3]}, {kind:'oar', from:[-6.4,8.8,.25], to:[-7.4,13.4,.2]},
      {kind:'jars', at:[6.9,.6], wide:[2.3,3.1], many:34}, {kind:'jars', at:[2.7,-4.4], wide:[1,2.2], many:12}, {kind:'jars', at:[-2.9,5.4], wide:[.6,1.3], many:6}, {kind:'jars', at:[5.6,8.4], wide:[1.2,1], many:6},
      {kind:'planks', at:[0,3], wide:[2.6,7], many:9}, {kind:'anchor', at:[7.6,-9.4], yaw:-.7}
    ],
    dens:[[7.4,5.2],[6.8,-4.6],[-7,.2],[-3.4,-12.4],[-4,12.4]],
    picture:{
      pieces:[{from:.03, to:.998, x:0, z:0, yaw:0, heel:.12, sunk:.9, left:[[.03,.5],[.5,.45],[1,.8]], right:[[.03,.5],[.5,.5],[1,.8]], bare:.34, stem:true}],
      loose:[{kind:'jars', at:[.2,3], wide:[2.6,5], many:16, large:2.3}, {kind:'jars', at:[7.4,-2], wide:[1.6,3], many:5, large:2.3}]
    }}
];
export const pictured = kind=>({...kind,...kind.picture});
// Where each of them is. The first is about 50 seconds from the start for a turtle that swims
// straight out, off to the left of the way ahead. Nothing about them changes from dive to dive.
export const sites = [
  {x:-39, z:-177, yaw:.7},
  {x:52, z:-322, yaw:-.5},
  {x:-194, z:-106, yaw:1.1}
];
const hill = 2; // How steeply the bank falls away, in metres down for each one out.
const drifts = .22; // How deep the hollows in the sand are.
export const trail = {fish:20, over:.35, high:3.2}; // The gold fish go this far over the lowest the turtle can go, and come from this much higher.

const profile = (points,t)=>{
  let k = 1;
  while (k<points.length-1 && points[k][0]<t) k++;
  const [a,p] = points[k-1], [b,q] = points[k];
  return between([p,q],clamp((t-a)/(b-a),0,1));
};
const turnOver = .38; // The bottom curves up into the sides by this share of the height.

// One ship and the sand it's on, in the axes of its own site. Depths are positive.
const built = new Map();
export function shipwreck(kind) {
  if (!built.has(kind)) built.set(kind,build(kind));
  return built.get(kind);
}
function build(kind) {
  const {seed,sand,bank:[across,along],ship:{long,wide,tall},pieces,way,loose,dens} = kind;
  const broad = noise(seed), fine = noise(seed+1), lumps = noise(seed+3), torn = noise(seed+7);

  // How wide the hull is at each share of its length, and at each share of its height there.
  const beam = t=>wide*(t<.5 ? 1-.28*((.5-t)/.5)**2.2 : Math.max(0,1-((t-.5)/.5)**2.7)**.62);
  function girth(t,h) {
    const w = h<turnOver ? Math.sqrt(1-(1-h/turnOver)**2) : 1-.09*((h-turnOver)/(1-turnOver))**2;
    return w**(1+1.7*smooth(.66,1,t)+.7*smooth(.25,0,t));
  }
  // The sides sweep up at both ends.
  const rail = t=>tall*(1+.26*smooth(.4,0,t)+.18*smooth(.6,1,t));
  // From a piece's own axes to the site's, as [x, up, z].
  function settle({from,to,x,z,yaw,heel,sunk},[u,up,v]) {
    const middle = (.5-(from+to)/2)*long, a = v-middle, sin = Math.sin(heel), cos = Math.cos(heel);
    const over = u*cos-up*sin, high = u*sin+up*cos-sunk, s = Math.sin(yaw), c = Math.cos(yaw);
    return [x+over*c+a*s,high,z+middle-over*s+a*c];
  }
  const rake = h=>.3-.85*h**2; // The front leans out as it rises.
  // A point on the hull: `side` is -1 for the left, and `out` is how far out from the middle of the planks.
  const hull = (piece,t,h,side,out=0)=>settle(piece,[side*Math.max(0,beam(t)*girth(t,h)+out),rail(t)*h,(.5-t)*long+rake(h)*smooth(.8,1,t)]);
  const stem = h=>[0,rail(1)*h,-.5*long+rake(h)-.12]; // The post at the front.
  // How much of the height of a side is left there. Its broken edge is uneven.
  const left = (piece,t,side)=>profile(side<0 ? piece.left : piece.right,t)+.10*(torn(t*long*.55+(side<0 ? 40 : 0),pieces.indexOf(piece)*9)-.5);

  const near = ([x,z],points)=>points.slice(1).reduce((least,b,i)=>{
    const a = points[i], dx = b[0]-a[0], dz = b[1]-a[1], t = clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);
    return Math.min(least,Math.hypot(a[0]+dx*t-x,a[1]+dz*t-z));
  },Infinity);
  // Whether a point is under a piece of the ship, or so near that coral on the sand would be in it.
  function under(x,z) {
    return pieces.some(({from,to,x:px,z:pz,yaw})=>{
      const middle = (.5-(from+to)/2)*long, a = x-px, b = z-pz-middle, s = Math.sin(yaw), c = Math.cos(yaw);
      return Math.abs(a*c-b*s)<wide+.7 && Math.abs(a*s+b*c)<(to-from)*long/2+.6;
    });
  }

  // The depth of the ground, how sandy it is, and whether to keep it clear of coral.
  function ground(x,z) {
    const a = Math.atan2(z/along,x/across), r = Math.hypot(x/across,z/along), edge = 1+.24*(broad(Math.cos(a)*1.7+9,Math.sin(a)*1.7+9)-.5);
    const out = (r-edge)*Math.min(across,along), fall = out<-1.5 ? 0 : out>1.5 ? out : (out+1.5)**2/6, rim = smooth(-3.6,.4,out);
    const rough = 1.5*(broad(x/8,z/8)-.5)+.8*(fine(x/3,z/3)-.5), lump = 1.3*smooth(.58,.8,lumps(x/4.2,z/4.2));
    const kept = under(x,z) || near([x,z],way)<2.8;
    // A few heads of coral stand on the sand as well.
    const patch = kept ? 0 : smooth(.66,.8,lumps(x/3.4+7,z/3.4));
    const depth = sand+hill*fall+drifts*2*(broad(x/5,z/5)-.5)+rim*(rough-lump)-.4*patch;
    return [depth,Math.max(0,1-rim-patch),kept];
  }

  // Everything that's there, as posts for the turtle to be lifted over: a middle, a radius, and how tall it is.
  const timbers = [], post = ([x,up,z],r)=>{ if (up>.05) timbers.push({x,y:-sand+up,z,r,tall:0}); };
  for (const piece of pieces) {
    for (let t=piece.from; t<=piece.to+1e-6; t+=.4/long) for (const side of [-1,1]) {
      const top = left(piece,t,side)+(piece.bare ?? .09);
      for (let h=.1; h<top; h+=.09) post(hull(piece,t,h,side),.2);
      post(hull(piece,t,top,side),.25);
      if (piece.deck) for (let u=0; u<beam(t); u+=.4) post(settle(piece,[side*u,rail(t)*piece.deck,(.5-t)*long]),.3);
    }
  }
  for (const piece of pieces) if (piece.stem) for (let h=.1; h<1.1; h+=.1) post(settle(piece,stem(h)),.25);
  for (const {kind:what,from,to,at,r=.12,up=0,wide:spread} of loose) {
    if (from) {
      const steps = Math.ceil(Math.hypot(to[0]-from[0],to[1]-from[1])/.4);
      for (let i=0; i<=steps; i++) post([0,2,1].map(k=>between([from[k],to[k]],i/steps)).map((n,k)=>k===1 ? n+r : n),r);
    } else if (what==='planks') continue; // They lie flat on the sand.
    else if (what==='wheel') post([at[0],up+1.7,at[1]],.8);
    else if (what==='jars') for (const j of heap(at,spread,8)) post([j[0],.75,j[1]],.4);
    else post([at[0],{anchor:.8,nest:1,barrel:.85,rudder:.4}[what],at[1]],{anchor:1.3,nest:.9,barrel:.6,rudder:1.3}[what]);
  }

  // Evenly spread over an oval.
  function heap([x,z],[w,l],many) {
    return Array.from({length:many},(_,i)=>{
      const a = i*2.4, r = Math.sqrt((i+.5)/many);
      return [x+w*r*Math.cos(a),z+l*r*Math.sin(a),r];
    });
  }

  // The coral that has settled on the ship: thickest along the broken edges and down the outside, and
  // none inside, where it would narrow the way through. `heights` has how tall each form is for its radius.
  function grow(heights) {
    const random = randomSource(seed*977+3), found = [], tone = noise(seed+5);
    const add = (form,[x,up,z],r,[nx,ny,nz],flat,den)=>{
      const size = r>=.9 ? 0 : r>=.44 ? 1 : 2, n = Math.hypot(nx,ny,nz);
      if (up<.1) return;
      found.push({form,x,y:-sand+up,z,r,size,tall:heights[form]*r*(flat ? .45 : 1),yaw:random()*6.28,
        lean:[Math.atan2(nz/n,Math.max(.01,ny/n)),Math.asin(clamp(-nx/n,-1,1))],tone:tone(x/3.2,z/3.2),hue:random(),den});
    };
    const pick = list=>list[Math.floor(random()*list.length)];
    for (const piece of pieces) for (let t=piece.from+.01; t<piece.to; t+=.42/long) for (const side of [-1,1]) {
      const top = left(piece,t,side), out = [side*Math.cos(piece.yaw),0,-side*Math.sin(piece.yaw)];
      if (random()<.8) {
        const r = random()<.22 ? .46+.26*random() : .2+.24*random();
        add(pick(['soft','finger','antler','head','sponge','soft','whorl','fan']),hull(piece,t,top-.01,side,.05),r,[out[0]*.45,1,out[2]*.45]);
      }
      for (let i=0; i<2; i++) {
        const h = turnOver*.8+(top-turnOver*.8)*random(), at = hull(piece,t,h,side,.12), side2 = [out[0],.35,out[2]];
        if (h>top-.05 || random()<.3) continue;
        const r = random()<.25 ? .5+.4*random() : .22+.24*random();
        if (r>.45) add(pick(['plate','table','plate','fan']),at,r,[out[0]*.8,1,out[2]*.8],true);
        else add(pick(['soft','fan','head','sponge','finger','brain','whorl']),at,r,side2,true);
      }
    }
    for (const {from,to,r=.12} of loose) if (from) {
      const steps = Math.ceil(Math.hypot(to[0]-from[0],to[1]-from[1])/.55);
      for (let i=1; i<steps; i++) if (random()<.6) {
        const [x,z,up] = [0,1,2].map(k=>between([from[k],to[k]],i/steps));
        add(pick(['soft','sponge','finger','fan','head']),[x,up+r*.8,z],.18+.26*random(),[.3*(random()-.5),1,.3*(random()-.5)]);
      }
    }
    // A big round head beside the ship, for an octopus to sit on, with smaller coral round it.
    for (const [x,z] of dens) {
      const r = 1.15+.2*random(), up = sand-ground(x,z)[0];
      add('brain',[x,Math.max(.11,up+.05),z],r,[0,1,0],false,true);
      for (let i=0; i<6; i++) {
        const a = i*1.05+random()*.6, far = r*(.95+.3*random()), px = x+far*Math.cos(a), pz = z+far*Math.sin(a);
        if (near([px,pz],way)>2.6) add(pick(['soft','finger','antler','table','whorl','sponge','fan']),[px,Math.max(.11,sand-ground(px,pz)[0]+.05),pz],.3+.34*random(),[0,1,0]);
      }
    }
    return found;
  }
  return {kind,ground,timbers,grow,hull,settle,stem,left,beam,rail,heap,torn};
}

// Points along the way through a wreck in its own axes, evenly spread: [x, z], and the share of the way.
export function through({way},many) {
  const lengths = way.slice(1).map((b,i)=>Math.hypot(b[0]-way[i][0],b[1]-way[i][1])), all = lengths.reduce((a,b)=>a+b);
  return Array.from({length:many},(_,i)=>{
    let s = i/(many-1)*all, k = 0;
    while (k<lengths.length-1 && s>lengths[k]) s -= lengths[k++];
    const t = s/lengths[k], a = way[Math.max(0,k-1)], b = way[k], c = way[k+1], d = way[Math.min(way.length-1,k+2)];
    // A smooth line through the points.
    return [...[0,1].map(n=>.5*(2*b[n]+(c[n]-a[n])*t+(2*a[n]-5*b[n]+4*c[n]-d[n])*t*t+(3*b[n]-a[n]-3*c[n]+d[n])*t**3)),i/(many-1)];
  });
}
