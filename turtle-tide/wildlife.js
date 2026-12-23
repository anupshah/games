import * as THREE from 'three';
import { nearestPlace, onBank } from './areas.js';
import { banks } from './banks.js';
import { center, randomSource } from './outcrops.js';
import { ease, mix, pool, sculpt } from './sculpt.js';
import { clamp, roomFor, sandDepth, sandHeight, smooth, speed } from './swim.js';

// Everything here is scenery and does no harm. The turtle bumps gently into the
// divers, and the rest keeps out of its way.
export const scenery = {
  school:26, // Fish in a school. Low quality shows half.
  schools:3, // The most in sight.
  sight:42,
  rays:40, // Metres between places a stingray might be.
  octopus:.45, // The share of banks with an octopus.
  divers:[70,150], // Seconds before the first divers, and at least this long between sightings.
  clear:14 // How far to the side of the turtle's way the divers swim.
};

const dark = [.04,.06,.08];

function reefFish() {
  const s = sculpt(), white = [1,1,1];
  s.body([[-.14,0,.004,.006],[-.115,.002,.017,.03],[-.07,.004,.026,.058],[-.015,.004,.027,.066],[.04,.002,.018,.046],[.085,0,.007,.017]],8,white);
  s.fin([0,0,.082],[0,.062,.135],.05,.03,.005,white,.02,2);
  s.fin([0,0,.082],[0,-.062,.135],.05,.03,.005,white,.02,2);
  s.fin([0,.05,-.01],[0,.092,.03],.10,.05,.004,white,.02,2);
  return s.geometry();
}
// Blue with pale stripes, turquoise, and orange with white bands. A plain gold
// fish is always one to catch.
const blue = [.16,.42,1.05], turquoise = [.12,.95,.86], orange = [1.0,.36,.16];
// Each stands out against the coral of its bank, in the order of `banks`.
const colours = [blue,turquoise,orange,turquoise,blue,turquoise,orange,orange,blue,turquoise];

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
      const y = .11+.13*Math.sin(Math.min(1,t*2.2)*Math.PI)*(1-t)-.13*t+.10*ease(.75,1,t);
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
        float haze = .034*far+.00144*far*far;
        gl_FragColor = vec4(.02,.17,.25,.46*smoothstep(1.,.25,length(v))*exp(-haze));
      }`
  }),3);
  mesh.layers.set(1);
  mesh.frustumCulled = false;
  mesh.renderOrder = 5;
  mesh.count = 0;
  scene.add(mesh);
  return mesh;
}

// A stingray belongs to its patch of sand, well away from the first swim.
export function raysNear({x,z}) {
  const found = [], size = scenery.rays, i = Math.round(x/size), j = Math.round(z/size);
  for (let a=i-1; a<=i+1; a++) for (let b=j-1; b<=j+1; b++) {
    const random = randomSource(1+Math.abs((a*83492791 ^ b*19349663)%2147483646));
    random();
    if (random()<.4) continue;
    const px = (a+.5*(random()-.5))*size, pz = (b+.5*(random()-.5))*size;
    if (pz<-32 || (Math.abs(px)<34 && pz<24) || !roomFor({x:px,z:pz},9,sandDepth(-pz)-1)) continue;
    found.push({x:px,z:pz,phase:random()*6.28,turn:random()<.5 ? -1 : 1});
  }
  return found;
}
function rayAt({x,z,phase,turn},time,r=6) {
  const a = phase+turn*time*.51/r;
  const px = x+r*Math.sin(a), pz = z-r*Math.cos(a);
  return {x:px,z:pz,y:sandHeight(px,pz)+.30+.06*Math.sin(time*.4+phase),yaw:a+turn*Math.PI/2,roll:-.09*turn,phase};
}

// Where a bank's octopus sits, if it has one.
export function denOf(place) {
  const {bank,i,j,lower} = place, random = randomSource(1+Math.abs((bank.seed*7919 ^ (i+50)*104729 ^ (j+50)*1299709)%2147483646));
  random();
  if (random()>scenery.octopus) return null;
  // On the edge of the highest crest, facing out to where the turtle swims.
  const {depths,bend} = bank, n = depths.indexOf(Math.min(...depths)), u = 2*n/(depths.length-1)-1;
  const phase = random()*26, side = random()<.5 ? -1 : 1;
  const [x,z] = onBank(place,(n-(depths.length-1)/2)*4.2,bend*u*u+side*2.7);
  return {x,z,y:.3-depths[n]-lower,phase,side,yaw:Math.atan2(side*Math.sin(place.yaw),-side*Math.cos(place.yaw))};
}

// Fish circle around a bank at the height of its crests, and part around the
// tallest ones.
export function schoolFish(place,k,n,time) {
  const {bank,yaw,lower} = place, {depths,bend} = bank, half = (depths.length-1)/2;
  const mean = depths.reduce((a,b)=>a+b)/depths.length;
  const h = Math.sin(n*12.9898+k*78.233)*43758.5453, a = h-Math.floor(h);
  const g = Math.sin(n*39.346+k*11.135)*24634.6345, b = g-Math.floor(g);
  const at = t=>{
    const w = t*.085+k*2.1+place.i+place.j*1.7;
    let u = (half*4.2+5.5)*Math.sin(w)+1.4*(a+b-1)*2, v = 6.6*Math.cos(w)+1.25*(a-b)*2;
    u += .16*Math.sin(t*.9+n); v += .16*Math.cos(t*1.1+n*1.7);
    let depth = Math.max(1.8,mean-2.2+.8*Math.sin(w*1.3))+(a*b-.25)*1.7+.1*Math.sin(t*1.3+n*2);
    for (let i=0; i<depths.length; i++) {
      const e = 2*i/(depths.length-1)-1, du = u-(i-half)*4.2, dv = v-bend*e*e, r = Math.hypot(du,dv)+.001;
      const inside = smooth(-1.1,.1,depth-depths[i])*smooth(4.9,2.4,r);
      v += inside*(dv<0 ? -1 : 1)*(4.5-Math.min(4.5,Math.abs(dv)))*.75;
    }
    depth = Math.max(.9,depth);
    const [x,z] = onBank(place,u,v);
    return {x,z,depth:depth+lower};
  };
  const p = at(time), q = at(time+.12);
  p.yaw = Math.atan2(q.x-p.x,p.z-q.z);
  p.pitch = clamp((p.depth-q.depth)*3,-.5,.5);
  p.phase = n*2.4;
  p.size = 1.5+.8*b;
  return p;
}

// Move something aside so the turtle never swims through it.
export function aside(p,swim,room) {
  const dx = p.x-swim.x, dz = p.z-swim.z, dy = p.y+swim.depth, d = Math.hypot(dx,dy,dz);
  if (d>=room) return p;
  const push = (room-d)/Math.max(.05,d);
  return {...p,x:p.x+dx*push,y:p.y+dy*push*.5,z:p.z+dz*push};
}

export function wildlife(scene,solid,uniforms,bubble=()=>{}) {
  const fish = pool(scene,solid,reefFish(),scenery.school*scenery.schools,`
    float warm = step(.6,tint.r), green = step(.7,tint.g)*(1.-warm);
    float band = warm>.5 ? smoothstep(.55,.75,cos(local.z*62.-.4))
      : green>.5 ? smoothstep(.2,.7,cos(local.y*150.)) : smoothstep(.1,.6,cos(local.y*105.+.7));
    vec3 scale = mix(tint,warm>.5 ? vec3(1.,.97,.93) : green>.5 ? vec3(.05,.42,.55) : vec3(.72,.94,1.),band*.9);
    colour = mix(lit(scale),scale,.32);
    float eye = length(vec2(local.z+.103,local.y-.012));
    if (eye<.011) colour = vec3(.04,.07,.10);
  `,`
    p.x += .035*smoothstep(-.05,.14,p.z)*sin(beat-9.*p.z);
    // The camera follows the turtle through a school, so shrink one that's about to fill the screen.
    p *= smoothstep(.5,1.6,distance(cameraPosition,instanceMatrix[3].xyz));
  `,false);
  const rays = pool(scene,solid,stingray(),3,`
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
  const buddies = pool(scene,solid,diver(),2,'colour = lit(tint);',`
    float leg = smoothstep(.18,1.4,p.z);
    p.y += .34*leg*sin(beat+(p.x>0. ? 0. : 3.1416)-1.1*p.z);
  `);
  const shade = shadows(scene,uniforms);
  const transform = new THREE.Object3D();
  let out, last = 0, sighting = null, nextDivers, dive, people = [];

  function stage(swim,time,random,force,close) {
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
      return {x,z,yaw,depth,pair,start:time,force};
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
    reset() { sighting = null; nextDivers = undefined; people = []; },
    draw(swim,time,economy,{seed=1,quiet=true,look,soon}={}) {
      const dt = clamp(time-last,0,.1);
      last = time;
      people = [];
      for (const p of [fish,rays,den,buddies]) p.clear();
      shade.count = 0;

      let shown = 0, home = null, nearest = 30;
      for (let k=0; k<banks.length; k++) {
        const place = nearestPlace(k,swim);
        if (!place) continue;
        const d = Math.hypot(place.x-swim.x,place.z-swim.z);
        const lair = d<nearest+20 && denOf(place);
        if (lair && Math.hypot(lair.x-swim.x,lair.z-swim.z)<nearest) {
          home = lair;
          nearest = Math.hypot(lair.x-swim.x,lair.z-swim.z);
        }
        if (d>scenery.sight || shown>=scenery.schools) continue;
        const colour = colours[k], count = economy ? scenery.school/2 : scenery.school;
        for (let n=0; n<count; n++) {
          const f = schoolFish(place,k,n,time);
          fish.add({...aside({...f,y:-f.depth},swim,1.7),scale:f.size,phase:f.phase+time*11,colour});
        }
        shown++;
      }
      fish.done();

      if (sandDepth(-swim.z)<16) for (const ray of raysNear(swim)) {
        const r = rayAt(ray,time,look==='stingray' ? 2.2 : 6), d = Math.hypot(r.x-swim.x,r.z-swim.z);
        if (d>38) continue;
        rays.add({...r,phase:ray.phase+time*2.1,scale:.95});
        transform.position.set(r.x,sandHeight(r.x,r.z)+.045,r.z);
        transform.rotation.set(0,-r.yaw,0);
        transform.scale.set(1.15,1,.95);
        transform.updateMatrix();
        if (shade.count<3) shade.setMatrixAt(shade.count++,transform.matrix);
      }
      rays.done();
      shade.instanceMatrix.needsUpdate = true;
      shade.visible = shade.count>0;

      // It sits out for a while, then slips down among the coral, or sooner if
      // the turtle comes close.
      if (home) {
        const cycle = (time+home.phase)%26, close = nearest<4.6;
        const want = look==='octopus' ? Number(cycle<21) : Number(cycle<15 && !close);
        out = out===undefined ? want : out+clamp(want-out,-dt*.8,dt*.45);
        if (out>.02) den.add({x:home.x,z:home.z,y:home.y-.75*(1-smooth(0,1,out)),yaw:home.yaw+.3*Math.sin(time*.2),
          phase:time*1.5,scale:2.1*(.25+.75*smooth(0,.8,out))});
      } else out = undefined;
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
        sighting = stage(swim,time,randomSource(1+(seed*31+Math.floor(time))%2147483646),look==='diver',soon);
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
          const p = {x:s.x-sin*back+cos*over,z:s.z+cos*back+sin*over,y:-s.depth-i*.5};
          people.push({...p,depth:-p.y,yaw:s.yaw,pitch:.05});
          buddies.add({...p,yaw:s.yaw,pitch:.05,phase:time*3.1+i*2,roll:.06*Math.sin(time*.7+i)});
          // A breath out every few seconds, one diver after the other.
          if (dt && (time+i*2.3)%4.6<1.1 && Math.random()<dt*16) bubble(p.x+sin*.9,p.y+.02,p.z-cos*.9);
        }
      }
      buddies.done();
    }
  };
}
