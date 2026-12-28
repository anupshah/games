import * as THREE from 'three';
import { nearestPlace, onBank, remember } from '../sea/areas.js';
import { banks } from '../sea/banks.js';
import { Companions } from './companions.js';
import { reefShape } from '../sea/coral-reef.js';
import { crab, crabAt, crabsNear, sway as scurry } from './crabs.js';
import { curiousBodies } from './curious-bodies.js';
import { CuriousFish } from './curious-fish.js';
import { Otter } from './otter.js';
import { diverBodies } from '../people/diver-bodies.js';
import { breath, breathing, diversNear, diving, greet } from '../people/divers.js';
import { fishBodies } from './fish-bodies.js';
import { visible } from '../screen/look-closer.js';
import { dress, hiding, Lookout, octopus, paint as disguise, sway as curl } from './octopus.js';
import { center, randomSource } from '../sea/outcrops.js';
import { fishes, living, ReefFish } from './reef-fish.js';
import { chanceOn, perch, reefsInSight, reefTop } from '../sea/reef-places.js';
import { between, turned } from '../sea/sand.js';
import { Pose, posing } from './posing.js';
import { mix, pool, sculpt } from '../sculpt.js';
import { afloat, surge } from '../sea/surge.js';
import { clamp, near, roomFor, sandDepth, sandHeight, speed } from '../turtle/swim.js';
import { haze } from '../sea/water.js';

// Everything here is scenery and does no harm. The turtle bumps gently into the
// divers, and the rest keeps out of its way.
export const scenery = {
  rays:32, // Metres between places a stingray might be,
  some:.78, // and the share of them that have one.
  seen:38, // It's in sight from this close.
  octopus:.7, // The share of banks and wide reefs with an octopus. octopus.js has how it behaves.
  divers:[120,160], // Seconds before the first divers in open water, and at least this long between sightings. divers.js has the ones who keep to the reefs.
  clear:14 // How far to the side of the turtle's way they swim.
};

const dark = [.04,.06,.08];

export const speckled = `
  float speckle = texture2D(ripple,local.xz*.5).b;
  colour = lit(tint*(.82+.36*speckle));
`;
export const flapping = `
  float wing = smoothstep(.12,1.,abs(p.x));
  p.y += wing*(.20*sin(beat-3.4*p.z)+.07);
  p.x += .09*max(0.,p.z-.7)*sin(beat*.5-2.*p.z);
`;
export function stingray() {
  const s = sculpt(), top = [.46,.41,.35], under = [.95,.93,.86];
  // A flat diamond, made as cross-sections from nose to tail.
  const outline = [[-.78,.02,.02],[-.7,.14,.05],[-.5,.42,.085],[-.25,.76,.105],[0,1.0,.105],[.12,.98,.10],[.3,.72,.09],[.5,.38,.07],[.66,.16,.05],[.76,.05,.03]];
  for (const [i,[z,w,h]] of outline.entries()) if (i) {
    const [y,v,g] = outline[i-1];
    s.tube([[y,v,g],[z,w,h]].map(([z,w,h])=>[[0,0,z],[w,0,0],[0,h,0]]),24,(p,v)=>v<-.1 ? under : mix(top,[.32,.29,.27],.5+.5*Math.sin(p[0]*9)*Math.cos(p[2]*11)));
  }
  s.tube(Array.from({length:9},(_,k)=>[[0,.01,.7+k*.17],[.032-.003*k,0,0],[0,.026-.0025*k,0]]),6,[.36,.32,.30]);
  for (const side of [-1,1]) {
    s.ball([side*.13,.095,-.44],[.05,.045,.06],top,8,5);
    s.ball([side*.15,.115,-.455],[.022,.022,.026],dark,6,4);
  }
  return s.geometry();
}

function shadows(scene,uniforms) {
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),new THREE.ShaderMaterial({
    uniforms, transparent:true, depthWrite:false,
    vertexShader:`varying vec2 v; varying float far;
      void main() {
        v = position.xz;
        vec4 p = viewMatrix*instanceMatrix*vec4(position,1.);
        far = length(p.xyz);
        gl_Position = projectionMatrix*p;
      }`,
    fragmentShader:`uniform float night; varying vec2 v; varying float far;
      void main() {
        float haze = ${haze('far')};
        gl_FragColor = vec4(mix(vec3(.02,.17,.25),vec3(.004,.022,.050),night),.46*smoothstep(1.,.25,length(v))*exp(-haze));
      }`
  }),5);
  mesh.layers.set(1);
  mesh.frustumCulled = false;
  mesh.renderOrder = 5;
  mesh.count = 0;
  scene.add(mesh);
  return mesh;
}

// A stingray belongs to its patch of sand, well away from the first swim.
const patches = new Map();
function rayOf(a,b) {
  return remember(patches,a+'/'+b,()=>{
    const size = scenery.rays, random = randomSource(1+Math.abs((a*83492791 ^ b*19349663)%2147483646));
    random();
    const some = random()<scenery.some, x = (a+.5*(random()-.5))*size, z = (b+.5*(random()-.5))*size;
    const clear = some && z>=-32 && (Math.abs(x)>=34 || z>=24) && roomFor({x,z},9,sandDepth(-z)-1);
    return clear ? {x,z,phase:random()*6.28,turn:random()<.5 ? -1 : 1} : null;
  });
}
export function raysNear({x,z}) {
  const found = [], size = scenery.rays, i = Math.round(x/size), j = Math.round(z/size), n = Math.ceil(scenery.seen/size+.25);
  for (let a=i-n; a<=i+n; a++) for (let b=j-n; b<=j+n; b++) {
    const ray = rayOf(a,b);
    if (ray) found.push(ray);
  }
  return found;
}
function rayAt({x,z,phase,turn},time,r=6) {
  const a = phase+turn*time*.51/r;
  const px = x+r*Math.sin(a), pz = z-r*Math.cos(a);
  const p = afloat({x:px,z:pz,depth:sandDepth(-pz)},time,surge.follows.ray);
  return {x:p.x,z:p.z,y:sandHeight(p.x,p.z)+.30+.06*Math.sin(time*.4+phase),yaw:a+turn*Math.PI/2,roll:-.09*turn};
}
// The same, but a ray that the camera of "Show me" looks at leaves its round to turn to that, and glides back to it afterwards. Its round waits meanwhile.
function rayNow(ray,time,dt,r,eye) {
  if (eye) ray.late = (ray.late ?? 0)+dt;
  const on = rayAt(ray,time-(ray.late ?? 0),r);
  if (eye) ray.free ??= {...on,spin:0,pace:.51};
  const f = ray.free;
  if (!f) return on;
  if (eye) {
    f.pose ??= new Pose('stingray');
    f.joins = null;
    f.yaw += f.pose.turn(f,eye,dt);
    f.spin = f.pose.spin;
    f.pace = near(f.pace,f.pose.speed,dt,.3);
  } else {
    f.pose = null;
    if (f.joins) {
      // Close enough to slip into its round again.
      f.joins.left = near(f.joins.left,0,dt,.6);
      const {left,x,z,yaw,roll} = f.joins;
      if (left<.005) {
        ray.free = null;
        return on;
      }
      Object.assign(f,{x:on.x+x*left,z:on.z+z*left,yaw:on.yaw+yaw*left,roll:on.roll+roll*left});
      return {...f,y:sandHeight(f.x,f.z)+.30+.06*Math.sin(time*.4+ray.phase)};
    }
    const x = on.x+.8*Math.sin(on.yaw)-f.x, z = on.z-.8*Math.cos(on.yaw)-f.z;
    f.spin = near(f.spin,clamp(turned(Math.atan2(x,-z)-f.yaw)*2.5,-1.5,1.5),dt,.2);
    f.yaw += f.spin*dt;
    f.pace = near(f.pace,.51*clamp(Math.hypot(x,z)/.8,.5,2.2),dt,.3);
    const off = {x:f.x-on.x,z:f.z-on.z,yaw:turned(f.yaw-on.yaw),roll:f.roll-on.roll};
    if (Math.hypot(off.x,off.z)<.15 && Math.abs(off.yaw)<.2) f.joins = {...off,left:1};
  }
  f.x += f.pace*Math.sin(f.yaw)*dt;
  f.z -= f.pace*Math.cos(f.yaw)*dt;
  f.roll = near(f.roll,clamp(-.25*f.spin,-.2,.2),dt,.25);
  return {...f,y:sandHeight(f.x,f.z)+.30+.06*Math.sin(time*.4+ray.phase)};
}

// Where a bank's octopus sits, if it has one.
export function denOf(place) {
  if (place.den!==undefined) return place.den;
  const {bank,i,j,lower} = place, random = randomSource(1+Math.abs((bank.seed*7919 ^ (i+50)*104729 ^ (j+50)*1299709)%2147483646));
  random();
  if (random()>scenery.octopus) return place.den = null;
  // On the edge of the highest crest, facing out to where the turtle swims.
  const {depths,bend} = bank, n = depths.indexOf(Math.min(...depths));
  const phase = random()*26, side = random()<.5 ? -1 : 1;
  const crest = n=>{
    const u = 2*n/(depths.length-1)-1, [x,z] = onBank(place,(n-(depths.length-1)/2)*4.2,bend*u*u+side*2.7);
    return {x,z,y:.3-depths[n]-lower};
  };
  return place.den = {...crest(n),perches:depths.map((_,i)=>crest(i)).filter((_,i)=>i!==n),
    phase,side,yaw:Math.atan2(side*Math.sin(place.yaw),-side*Math.cos(place.yaw)),scale:2.1};
}

// Whether an octopus that jets from one coral to another goes over the ship between them, and not through it.
const overWood = (a,b)=>Array.from({length:39},(_,i)=>(i+1)/40).every(t=>{
  const [x,y,z] = ['x','y','z'].map(k=>between([a[k],b[k]],t));
  return y+4*hiding.arch*Math.hypot(b.x-a.x,b.z-a.z)*t*(1-t)>-reefTop(x,z)-.1;
});
// An octopus on a wide reef sits on one of its big round corals.
export function reefDen(place) {
  if (place.den!==undefined) return place.den;
  const random = chanceOn(place,4409), on = ({x,z,on})=>({x,z,y:on.y+on.tall*.86});
  // There's one at every wreck, on one of the round corals beside the ship.
  if (reefShape(place.k).ship) {
    const [home,...spots] = Array.from({length:14},()=>perch(place,random,c=>c.den)).filter(Boolean).map(on);
    return place.den = home ? {...home,perches:spots.filter(p=>overWood(home,p)),phase:random()*26,yaw:random()*6.28,scale:1.5} : null;
  }
  const some = random()<scenery.octopus;
  const head = some && perch(place,random,c=>c.form!=='table' && c.form!=='plate' && c.r>1 && -c.y<8);
  if (!head) return place.den = null;
  const den = {...on(head),phase:random()*26,yaw:random()*6.28,scale:1.5};
  // Other big corals it can get away to.
  den.perches = Array.from({length:12},()=>perch(place,random,c=>c.form!=='table' && c.form!=='plate' && c.r>.8 && -c.y<11)).filter(Boolean).map(on);
  return place.den = den;
}

// `breathe` hears the nearest diver breathe: whether it's 'in' or 'out', then where they are. `present` hears where the otter's shell has
// just reached the turtle. `squirt` draws an octopus's ink.
export function wildlife(scene,solid,uniforms,bubble=()=>{},breathe=()=>{},present=()=>{},squirt=()=>{}) {
  const small = new ReefFish(), lookouts = new Map(), fish = fishBodies(scene,solid,fishes,living.shape), odd = new CuriousFish(), oddities = curiousBodies(scene,solid);
  const rays = pool(scene,solid,stingray(),5,speckled,flapping);
  const den = pool(scene,solid,octopus(),hiding.most,disguise,curl);
  const tone = dress(den.mesh,hiding.most);
  const crabs = pool(scene,solid,crab(),4,'colour = mix(lit(tint),tint,.35);',scurry,false);
  const buddies = diverBodies(scene,solid,diving.most+4);
  const shade = shadows(scene,uniforms);
  const transform = new THREE.Object3D();
  let otter = new Otter(), seen = false; // Whether the turtle is near enough to the otter to see it.
  let company = new Companions(), last = 0, kept = null, faced = false, sighting = null, nextDivers, dive, people = [], settled = [], heard;

  function stage(swim,random,force,close) {
    const side = random()<.5 ? -1 : 1, pair = force || random()<.6 ? 2 : 1;
    for (const s of [side,-side]) {
      const h = swim.heading, sin = Math.sin(h), cos = Math.cos(h), out = force ? 1.5 : close ? 0 : scenery.clear+3*random();
      const far = force ? 7 : 36;
      const x = swim.x+sin*far+cos*s*out, z = swim.z-cos*far+sin*s*out;
      // Head gently away from the turtle's way.
      const yaw = force ? h+Math.PI/2 : h+s*(close ? 1.3 : .45), depth = clamp(swim.depth+(force || close ? 0 : 1),3,18);
      const room = t=>roomFor({x:x+Math.sin(yaw)*t,z:z-Math.cos(yaw)*t},3,depth);
      // They swim on for a minute or more, so leave them deep enough water all the way.
      const shore = z-Math.cos(yaw)*64;
      if (!force && (sandDepth(-z)<depth+4 || sandDepth(-shore)<depth+2 || ![0,8,16,24,32].every(room))) continue;
      return {x,z,yaw,depth,pair,force};
    }
    return null;
  }

  function watching({x,y,z},age,found) {
    const eye = {x,z,depth:-y};
    return {eye,age,found,sees:at=>visible(eye,{x:at.x,z:at.z,depth:-at.y-.3},'octopus')};
  }

  return {
    // Somewhere to look at each one from, for the study views.
    spot(name) {
      const from = (x,z,heading,depth,time=0)=>({at:-z/speed,x:x-center(-z),heading,depth,time});
      if (name==='fish') return from(84,-151.5,0,4.2,21);
      if (name==='stingray') {
        const ray = raysNear({x:44,z:0}).concat(raysNear({x:-44,z:0}))[0];
        return from(ray.x,ray.z+8.5,0,2.6);
      }
      if (name==='octopus') for (const k of banks.keys()) {
        const place = nearestPlace(k,banks[k]), home = place && denOf(place);
        if (home?.side===1) return from(home.x+1,home.z+5.6,0,-home.y+.6);
      }
      if (name==='diver') return from(22,-156,90,7);
    },
    // True while divers are near, so no animal arrives at the same time.
    get busy() { return !!sighting; },
    // Where the divers that are passing will be in so many seconds, so that a dangerous animal keeps away.
    later(seconds) {
      if (!sighting || sighting.force) return [];
      const {x,z,yaw,depth} = sighting;
      return [{x:x+Math.sin(yaw)*.75*seconds,z:z-Math.cos(yaw)*.75*seconds,depth}];
    },
    // Where each diver in the water is, for the turtle to bump into.
    get people() { return people; },
    // Tells `add` about each animal close enough to ask about, as its kind, the animal, and where it is. The camera can look at one that's further off.
    near(swim,add,only,far=14) {
      const by = ({x,z})=>Math.abs(x-swim.x)<far && Math.abs(z-swim.z)<far;
      for (const h of small.groups) if (h.seen>.6 && (!only || h.kind===only)) for (const f of h.fish) if (f.shown && by(f)) add(h.kind,f);
      for (const f of company.group?.fish ?? []) add('silver',f,{x:f.x,depth:f.depth,z:f.z,quick:!!f.off});
      for (const f of odd.fish) if (by(f)) add(f.kind,f);
      if (seen && by(otter)) add('otter',otter);
      for (const o of lookouts.values()) {
        const {x,y,z,yaw,scale} = o.pose;
        if (o.gone || o!==kept && (o.out<=.7 || Math.hypot(x-swim.x,z-swim.z)>hiding.asked)) continue;
        // As it jets, its body is stretched out ahead of its arms, and that's what the camera follows.
        const back = .5*scale*o.jet;
        add('octopus',o,{x:x-back*Math.sin(yaw),depth:-y-.3*(1-o.jet),z:z+back*Math.cos(yaw),quick:!!o.spot}); // It swims off when it's startled.
      }
      for (const {ray,at} of settled) add('stingray',ray,{x:at.x,depth:-at.y,z:at.z});
      for (const p of people) add('diver',p,{x:p.x,depth:-p.y,z:p.z});
    },
    reset(seed,soon) { small.reset(); odd.reset(); lookouts.clear(); otter = new Otter(); seen = false; company = new Companions(seed,soon); sighting = null; nextDivers = undefined; people = []; },
    // `asked` is the animal with a box, which stays out for as long as it has one, and `looks` is true while the camera looks at it.
    // `watched` is how long the camera of "Show me" has been looking, or null, and `found` is true if it's for a challenge.
    draw(swim,time,economy,{seed=1,quiet=true,look,soon,bold,clear=true,calm=quiet,gold=[],camera,friends=[],still=false,flyers=[],asked=null,looks=false,watched=null,found=false}={}) {
      const dt = clamp(time-last,0,.1);
      last = time;
      people = [];
      // Where the camera is, from when the animal it looks at should turn to it until it's back. Nobody sees the animal go on with its day so close.
      faced = looks && (faced || watched!==null && watched>=posing.starts);
      const eye = faced ? {x:camera.position.x,z:camera.position.z,depth:-camera.position.y} : null;
      for (const p of [rays,den,buddies,crabs]) p.clear();
      fish.clear(camera);
      small.advance(swim,time,dt,economy,fish.add,looks ? asked : null,eye);
      company.advance(swim,dt,{clear,calm,gold,time},fish.add);
      fish.done();
      oddities.clear();
      odd.advance(swim,dt,still,oddities.add,time,asked,looks,eye);
      for (const f of flyers) oddities.add(f,1);
      seen = otter.advance(swim,dt,time,still,clear,asked===otter ? eye : null);
      if (seen) {
        oddities.add(otter,1);
        // Air comes out of its thick fur as it swims, and more of it when it's quick.
        if (dt && otter.state!=='feed' && otter.swims && Math.random()<dt*(5+38*otter.trail)) {
          const t = 1.3*(Math.random()-.5), wide = .3*(Math.random()-.5);
          bubble(otter.x+t*Math.sin(otter.yaw)+wide,-otter.depth+.3*(Math.random()-.5),otter.z-t*Math.cos(otter.yaw)+wide,.8+.6*otter.trail*Math.random());
        }
        if (otter.given) {
          const {x,z,depth} = otter.given;
          for (let i=0; i<18; i++) bubble(x+.8*(Math.random()-.5),.1+.5*Math.random()-depth,z+.8*(Math.random()-.5),1+Math.random());
          present(otter.given);
          otter.given = null;
        }
      }
      oddities.done();
      for (const home of crabsNear(swim)) if (Math.hypot(home.x-swim.x,home.z-swim.z)<24) crabs.add(crabAt(home,time,swim));
      crabs.done();
      shade.count = 0;

      function visit(lair) {
        if (lair && !lookouts.has(lair) && Math.hypot(lair.x-swim.x,lair.z-swim.z)<hiding.seen) lookouts.set(lair,new Lookout(lair));
      }
      for (let k=0; k<banks.length; k++) {
        const place = nearestPlace(k,swim);
        if (place && Math.hypot(place.x-swim.x,place.z-swim.z)<hiding.seen+20) visit(denOf(place));
      }
      for (const place of reefsInSight(swim)) visit(reefDen(place));

      settled = [];
      if (sandDepth(-swim.z)<16) for (const ray of raysNear(swim)) {
        const r = rayNow(ray,time,dt,look==='stingray' ? 2.2 : 6,ray===asked ? eye : null), d = Math.hypot(r.x-swim.x,r.z-swim.z);
        if (d>scenery.seen) continue;
        settled.push({ray,at:r});
        rays.add({...r,phase:ray.phase+time*2.1,scale:.95});
        transform.position.set(r.x,sandHeight(r.x,r.z)+.045,r.z);
        transform.rotation.set(0,-r.yaw,0);
        transform.scale.set(1.15,1,.95);
        transform.updateMatrix();
        if (shade.count<5) shade.setMatrixAt(shade.count++,transform.matrix);
      }
      rays.done();
      shade.instanceMatrix.needsUpdate = true;
      shade.visible = shade.count>0;

      // An octopus sits out for a while, then curls up in disguise, or sooner if the turtle comes close.
      const wants = ({x,z,phase})=>{
        const cycle = (time+phase)%26;
        return look==='octopus' ? cycle<21 : (bold || cycle<15) && Math.hypot(x-swim.x,z-swim.z)>=hiding.shy;
      };
      kept = lookouts.get(asked?.home)===asked ? asked : null;
      const about = [];
      for (const [lair,o] of lookouts) {
        const looked = o===kept && looks;
        o.advance(swim,dt,wants,o===kept ? looks ? 2 : 1 : 0,looked && watched!==null ? watching(camera.position,watched,found) : null);
        const {x,z} = o.pose, away = Math.hypot(x-swim.x,z-swim.z);
        if (o!==kept && Math.hypot(lair.x-swim.x,lair.z-swim.z)>hiding.seen && (o.gone || away>hiding.seen)) lookouts.delete(lair);
        else if (!o.gone) about.push([away,o]);
        if (o.ink) squirt(o.ink);
        o.ink = null;
      }
      for (const [,o] of about.sort((a,b)=>a[0]-b[0]).slice(0,hiding.most)) {
        tone.setX(den.mesh.count,o.tone);
        den.add(o.pose);
      }
      tone.needsUpdate = true;
      den.done();

      if (nextDivers===undefined || dive!==seed) {
        dive = seed;
        nextDivers = time+(soon ? 10 : scenery.divers[0]);
      }
      if (sighting && !sighting.force && Math.hypot(sighting.x-swim.x,sighting.z-swim.z)>52) {
        sighting = null;
        nextDivers = time+(soon ? 10 : scenery.divers[1]);
      }
      if (!sighting && (look==='diver' || quiet && time>nextDivers)) {
        sighting = stage(swim,randomSource(1+(seed*31+Math.floor(time))%2147483646),look==='diver',soon);
        if (!sighting) nextDivers = time+4;
      }
      if (sighting) {
        const s = sighting;
        if (s.force) {
          const a = time*.12;
          Object.assign(s,{x:swim.x+Math.sin(swim.heading)*6.5+3.2*Math.sin(a),z:swim.z-Math.cos(swim.heading)*6.5-3.2*Math.cos(a),yaw:a+Math.PI/2});
        } else {
          s.x += Math.sin(s.yaw)*.75*dt;
          s.z -= Math.cos(s.yaw)*.75*dt;
        }
        for (let i=0; i<s.pair; i++) {
          const sin = Math.sin(s.yaw), cos = Math.cos(s.yaw), back = i*1.7, over = i*1.3;
          const depth = s.depth+i*.5;
          const p = {x:s.x-sin*back+cos*over,z:s.z+cos*back+sin*over,y:-depth,depth,yaw:s.yaw,pitch:.05,phase:time*3.1+i*2,own:i};
          people.push({...p,...greet(p,swim,i)});
        }
      }
      if (!look) people.push(...diversNear(swim,time,seed));
      people.push(...friends);
      let close, away = breath.heard;
      for (const p of people) {
        buddies.add(p,swim,time);
        const d = Math.hypot(p.x-swim.x,p.z-swim.z,p.depth-swim.depth);
        if (d<away) [close,away] = [p,d];
        // Two streams of bubbles, one on each side of the head and on the far side of it from
        // the turtle, so they never hide a face. Most of them come early in the breath.
        const since = breathing(p,time)-breath.out;
        if (dt && since>0 && since<breath.lasts && Math.random()<dt*breath.bubbles*(1-.6*since/breath.lasts)*(d<20 ? 1 : .5)) {
          const ahead = .72*Math.cos(p.pitch), side = Math.random()<.5 ? -.2 : .2, sin = (p.x-swim.x)/(d || 1), cos = (swim.z-p.z)/(d || 1);
          bubble(p.x+Math.sin(p.yaw)*ahead+sin*.2+cos*side,p.y+.72*Math.sin(p.pitch)+.02,p.z-Math.cos(p.yaw)*ahead-cos*.2+sin*side,breath.large);
        }
      }
      if (close && dt) {
        const at = breathing(close,time), way = at<breath.out ? 'in' : at<breath.out+breath.lasts ? 'out' : '';
        // Only from the start of a breath, so nobody is heard half way through one.
        if (way && way!==heard && at-(way==='in' ? 0 : breath.out)<.25) breathe(way,close,away);
        heard = way;
      }
      buddies.done();
    }
  };
}
