import * as THREE from 'three';
import { nearestPlace, onBank, remember } from './areas.js';
import { banks } from './banks.js';
import { Companions } from './companions.js';
import { crab, crabAt, crabsNear, sway as scurry } from './crabs.js';
import { diversNear, diving } from './divers.js';
import { fishBodies } from './fish-bodies.js';
import { center, randomSource } from './outcrops.js';
import { fishes, living, ReefFish } from './reef-fish.js';
import { chanceOn, perch, reefsInSight } from './reef-places.js';
import { mix, pool, sculpt } from './sculpt.js';
import { clamp, roomFor, sandDepth, sandHeight, smooth, speed } from './swim.js';
import { haze } from './water.js';

// Everything here is scenery and does no harm. The turtle bumps gently into the
// divers, and the rest keeps out of its way.
export const scenery = {
  rays:32, // Metres between places a stingray might be,
  some:.78, // and the share of them that have one.
  seen:38, // It's in sight from this close.
  octopus:.7, // The share of banks and wide reefs with an octopus,
  den:30, // which is in sight from this close.
  divers:[200,240], // Seconds before the first divers in open water, and at least this long between sightings. divers.js has the ones who keep to the reefs.
  clear:14 // How far to the side of the turtle's way they swim.
};

const dark = [.04,.06,.08];

function stingray() {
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

function octopus() {
  const s = sculpt(), skin = [1.0,.34,.24], pale = [1.0,.78,.66];
  // The mantle leans back over the arms.
  s.tube([[.06,.12,.10],[.18,.135,.12],[.27,.12,.11],[.36,.17,.155],[.48,.205,.19],[.60,.19,.175],[.69,.12,.11],[.73,.03,.03]]
    .map(([y,w,l])=>[[0,y,.42*Math.max(0,y-.25)],[w,0,0],[0,.16*l,-l]]),14,(p,v)=>mix(skin,[1.0,.56,.36],.5+.5*Math.sin(p[1]*30)*Math.sin(p[0]*28)));
  for (const side of [-1,1]) {
    s.ball([side*.105,.30,-.07],[.05,.055,.055],pale,8,6);
    s.ball([side*.128,.305,-.105],[.022,.014,.022],dark,6,4);
  }
  for (let i=0; i<8; i++) {
    const a = (i+.5)*Math.PI/4, c = Math.cos(a), n = Math.sin(a), long = .72+.16*Math.sin(i*2.7);
    s.tube(Array.from({length:12},(_,k)=>{
      const t = k/11, w = .062*(1-t)**.8+.006, r = .05+long*t, bend = .30*t*t*Math.sin(i*1.9);
      const y = .11+.13*Math.sin(Math.min(1,t*2.2)*Math.PI)*(1-t)-.13*t+.10*smooth(.75,1,t);
      return [[r*c-bend*n,y,r*n+bend*c],[-w*n,0,w*c],[0,w,0]];
    }),7,(p,v)=>v<-.35 ? pale : skin);
  }
  return s.geometry();
}

function diver() {
  const s = sculpt(), suit = [.10,.13,.19], trim = [.10,.72,.80], face = [.80,.58,.46], fins = [.55,.95,.35];
  // Swimming level, face forward.
  s.body([[-.62,.03,.06,.05],[-.55,.02,.12,.09],[-.42,0,.20,.125],[-.2,-.01,.185,.12],[.02,-.01,.15,.105],[.16,-.01,.165,.11],[.26,-.01,.12,.09]],12,
    (p)=>Math.abs(Math.abs(p[0])-.13)<.045 ? trim : suit);
  s.ball([0,.08,-.76],[.105,.115,.125],[.20,.13,.10],12,8);
  s.ball([0,.035,-.80],[.092,.09,.11],face,10,7);
  // Mask and regulator.
  s.ball([0,.07,-.885],[.085,.05,.045],[.62,.95,1.05],10,6);
  s.ball([0,-.02,-.90],[.04,.034,.045],dark,8,5);
  s.tube([[[.05,-.02,-.89],[.013,0,0],[0,.013,0]],[[.17,.03,-.74],[.013,0,0],[0,.013,0]],[[.13,.16,-.55],[.013,0,0],[0,.013,0]]],5,dark);
  s.body([[-.56,.2,.03,.03],[-.5,.2,.085,.085],[-.3,.2,.088,.088],[-.02,.2,.088,.088],[.05,.2,.05,.05]],12,[.86,.90,.94]);
  for (const side of [-1,1]) {
    // Arms rest along the body and legs trail behind.
    s.tube([[[side*.2,-.02,-.44],[.05,0,0],[0,.05,0]],[[side*.27,-.07,-.2],[.043,0,0],[0,.043,0]],[[side*.2,-.13,-.02],[.034,0,0],[0,.034,0]],[[side*.12,-.15,-.12],[.034,0,0],[0,.025,0]]],8,(p)=>p[2]>-.09 && p[2]<.05 ? face : suit);
    s.tube([[[side*.09,-.01,.22],[.082,0,0],[0,.08,0]],[[side*.1,-.01,.5],[.062,0,0],[0,.062,0]],[[side*.1,0,.8],[.048,0,0],[0,.048,0]],[[side*.1,0,.95],[.045,0,0],[0,.035,0]]],9,suit);
    s.tube([[[side*.1,0,.9],[.05,0,0],[0,.032,0]],[[side*.105,.0,1.1],[.085,0,0],[0,.014,0]],[[side*.12,.0,1.42],[.115,0,0],[0,.007,0]]],8,fins);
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
    fragmentShader:`varying vec2 v; varying float far;
      void main() {
        float haze = ${haze('far')};
        gl_FragColor = vec4(.02,.17,.25,.46*smoothstep(1.,.25,length(v))*exp(-haze));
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
  return {x:px,z:pz,y:sandHeight(px,pz)+.30+.06*Math.sin(time*.4+phase),yaw:a+turn*Math.PI/2,roll:-.09*turn};
}

// Where a bank's octopus sits, if it has one.
export function denOf(place) {
  if (place.den!==undefined) return place.den;
  const {bank,i,j,lower} = place, random = randomSource(1+Math.abs((bank.seed*7919 ^ (i+50)*104729 ^ (j+50)*1299709)%2147483646));
  random();
  if (random()>scenery.octopus) return place.den = null;
  // On the edge of the highest crest, facing out to where the turtle swims.
  const {depths,bend} = bank, n = depths.indexOf(Math.min(...depths)), u = 2*n/(depths.length-1)-1;
  const phase = random()*26, side = random()<.5 ? -1 : 1;
  const [x,z] = onBank(place,(n-(depths.length-1)/2)*4.2,bend*u*u+side*2.7);
  return place.den = {x,z,y:.3-depths[n]-lower,phase,side,yaw:Math.atan2(side*Math.sin(place.yaw),-side*Math.cos(place.yaw)),scale:2.1};
}

// An octopus on a wide reef sits on one of its big round corals.
export function reefDen(place) {
  if (place.den!==undefined) return place.den;
  const random = chanceOn(place,4409), some = random()<scenery.octopus;
  const head = some && perch(place,random,c=>c.form!=='table' && c.form!=='plate' && c.r>1 && -c.y<8);
  if (!head) return place.den = null;
  return place.den = {x:head.x,z:head.z,y:head.on.y+head.on.tall*.86,phase:random()*26,yaw:random()*6.28,scale:1.5};
}

// Only the octopus at the nearest den is drawn, and `out` is how far out it is, from 0 to 1.
export class Lookout {
  home = null; out = 0;

  // `wants` says whether an octopus would be out at a den.
  advance(nearest,swim,dt,wants) {
    if (!nearest || !this.home || Math.hypot(this.home.x-swim.x,this.home.z-swim.z)>=scenery.den) {
      this.home = nearest;
      this.out = Number(!!nearest && wants(nearest));
      return;
    }
    // One that's out slips down before another comes up.
    if (this.out<=.02) this.home = nearest;
    const want = Number(this.home===nearest && wants(this.home));
    this.out += clamp(want-this.out,-dt*.8,dt*.45);
  }
}

export function wildlife(scene,solid,uniforms,bubble=()=>{}) {
  const small = new ReefFish(), lookout = new Lookout(), fish = fishBodies(scene,solid,fishes,living.shape);
  const rays = pool(scene,solid,stingray(),5,`
    float speckle = texture2D(ripple,local.xz*.5).b;
    colour = lit(tint*(.82+.36*speckle));
  `,`
    float wing = smoothstep(.12,1.,abs(p.x));
    p.y += wing*(.20*sin(beat-3.4*p.z)+.07);
    p.x += .09*max(0.,p.z-.7)*sin(beat*.5-2.*p.z);
  `);
  const den = pool(scene,solid,octopus(),1,`
    float blotch = texture2D(ripple,local.xz*.8+local.y).b;
    vec3 skin = tint*(.72+.56*blotch);
    colour = mix(lit(skin),skin,.4);
  `,`
    float high = smoothstep(.3,.55,p.y);
    p.xz *= 1.+.13*high*sin(beat);
    p.y += .03*high*sin(beat);
    float reach = max(0.,length(p.xz)-.16)*(1.-high);
    p.y += .26*reach*reach*sin(beat*.7+atan(p.z,p.x)*3.);
    p.xz += .20*reach*reach*vec2(sin(beat*.6+p.z*5.),cos(beat*.5+p.x*5.));
  `);
  const crabs = pool(scene,solid,crab(),4,'colour = mix(lit(tint),tint,.35);',scurry,false);
  const buddies = pool(scene,solid,diver(),diving.most+2,'colour = lit(tint);',`
    float leg = smoothstep(.18,1.4,p.z);
    p.y += .34*leg*sin(beat+(p.x>0. ? 0. : 3.1416)-1.1*p.z);
  `);
  const shade = shadows(scene,uniforms);
  const transform = new THREE.Object3D();
  let company = new Companions(), last = 0, sighting = null, nextDivers, dive, people = [];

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
    // Where each diver in the water is, for the turtle to bump into.
    get people() { return people; },
    reset(seed,soon) { small.reset(); company = new Companions(seed,soon); sighting = null; nextDivers = undefined; people = []; },
    draw(swim,time,economy,{seed=1,quiet=true,look,soon,clear=true,calm=quiet,gold=[],camera}={}) {
      const dt = clamp(time-last,0,.1);
      last = time;
      people = [];
      for (const p of [rays,den,buddies,crabs]) p.clear();
      fish.clear(camera);
      small.advance(swim,time,dt,economy,fish.add);
      company.advance(swim,dt,{clear,calm,gold},fish.add);
      fish.done();
      for (const home of crabsNear(swim)) if (Math.hypot(home.x-swim.x,home.z-swim.z)<24) crabs.add(crabAt(home,time,swim));
      crabs.done();
      shade.count = 0;

      let home = null, nearest = scenery.den;
      function visit(lair) {
        const d = lair ? Math.hypot(lair.x-swim.x,lair.z-swim.z) : Infinity;
        if (d<nearest) [home,nearest] = [lair,d];
      }
      for (let k=0; k<banks.length; k++) {
        const place = nearestPlace(k,swim);
        if (!place) continue;
        if (Math.hypot(place.x-swim.x,place.z-swim.z)<nearest+20) visit(denOf(place));
      }
      for (const place of reefsInSight(swim)) visit(reefDen(place));

      if (sandDepth(-swim.z)<16) for (const ray of raysNear(swim)) {
        const r = rayAt(ray,time,look==='stingray' ? 2.2 : 6), d = Math.hypot(r.x-swim.x,r.z-swim.z);
        if (d>scenery.seen) continue;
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

      // It sits out for a while, then slips down among the coral, or sooner if
      // the turtle comes close.
      lookout.advance(home,swim,dt,({x,z,phase})=>{
        const cycle = (time+phase)%26;
        return look==='octopus' ? cycle<21 : cycle<15 && Math.hypot(x-swim.x,z-swim.z)>=4.6;
      });
      const {home:lair,out} = lookout;
      if (out>.02) den.add({x:lair.x,z:lair.z,y:lair.y-.75*(1-smooth(0,1,out)),yaw:lair.yaw+.3*Math.sin(time*.2),
        phase:time*1.5,scale:lair.scale*(.25+.75*smooth(0,.8,out))});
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
          people.push({x:s.x-sin*back+cos*over,z:s.z+cos*back+sin*over,y:-depth,depth,yaw:s.yaw,pitch:.05,phase:time*3.1+i*2,own:i});
        }
      }
      if (!look) people.push(...diversNear(swim,time,seed,economy ? diving.few : diving.most));
      for (const p of people) {
        buddies.add({...p,roll:.06*Math.sin(time*.7+p.own)});
        // A breath out every few seconds, one diver after the other.
        if (dt && (time+p.own*2.3)%4.6<1.1 && Math.random()<dt*16) bubble(p.x+Math.sin(p.yaw)*.9,p.y+.02,p.z-Math.cos(p.yaw)*.9);
      }
      buddies.done();
    }
  };
}
