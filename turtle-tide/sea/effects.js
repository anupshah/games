import * as THREE from 'three';
import { gulp } from '../turtle/catching.js';
import { leapt } from '../life/curious-bodies.js';
import { position } from '../life/fish.js';
import { night, nightfall } from './night.js';
import { eachBubble } from './streams.js';
import { wave } from '../life/leap.js';
import { randomSource } from './outcrops.js';
import { ball } from '../rides/race.js';
import { send, surface } from '../sculpt.js';
import { flow } from './surge.js';
import { smooth, step, swell, waves } from '../turtle/swim.js';
import { breakers, haze } from './water.js';
import { meeting } from '../life/whale-shark.js';

// Cross-sections from the forked tail to the nose, in metres.
export function goldBody() {
  const points = [], faces = [];
  for (const [x,height,width] of [
    [-.35,.145,.012],[-.20,.03,.022],[-.13,.066,.055],
    [0,.13,.09],[.12,.12,.085],[.21,.078,.06],[.26,.003,.003]
  ]) {
    const start = points.length/3;
    for (let j=0; j<10; j++) {
      const a = Math.PI*2*j/10, y = Math.cos(a);
      points.push(x+(start ? 0 : .09*(1-Math.abs(y))),height*y,width*Math.sin(a));
      if (!start) continue;
      const i = start+j, next = start+(j+1)%10;
      faces.push(i-10,next-10,i,i,next-10,next);
    }
  }
  const fin = points.length/3;
  points.push(-.15,.06,0, -.103,.177,0, .055,.116,0,
    -.12,-.056,0, -.11,-.14,0, .056,-.108,0);
  faces.push(fin,fin+1,fin+2,fin+3,fin+4,fin+5);
  return surface(points,faces);
}

export function goldPaint(solid) {
  const gold = solid(`
    float edge = abs(dot(normalize(norm),normalize(cameraPosition-world)));
    float stripe = (1.-smoothstep(.01,.035,abs(local.y+.014)));
    vec3 scale = mix(vec3(1.,.43,.025),vec3(1.,.85,.09),smoothstep(-.08,.08,local.y));
    scale += stripe*vec3(.16,.24,.30);
    if (local.x < -.2 || abs(local.y)>.13) scale = vec3(1.,.51,.02);
    colour = mix(lit(scale),scale,.73);
    colour *= mix(vec3(.65,.45,.24),vec3(1.),smoothstep(.04,.38,edge));
    float eye = length(local.xy-vec2(.166,.032));
    if (eye<.032) colour = eye<.021 ? vec3(.08,.12,.17) : vec3(1.,.95,.55);
    glows = .72;
  `,{},`
    // A missed fish can pass between the lens and the turtle on a turn.
    // Taper it out before it can fill the screen.
    float range = distance(cameraPosition,instanceMatrix[3].xyz);
    p.z += .085*(1.-smoothstep(-.31,-.08,p.x))*sin(time*13.+instanceMatrix[3].x*2.);
    p *= smoothstep(1.15,2.7,range);
  `);
  gold.defines = {REEF:1};
  gold.side = THREE.DoubleSide;
  return gold;
}

// Where a leaping whale lands: white water thrown up, a cloud of foam and bubbles driven down under it, and foam that spreads out over the
// surface. Two draws, and the graphics chip moves everything. Distances are in metres and times in seconds.
const landing = {
  many:650, few:235, // How many pieces there are, and how many in low quality.
  long:8.4, wide:2.7, // Half of the whale's length and width, which is where they start.
  deep:10.5, // How far down the cloud goes.
  falls:6.6, // How fast the spray comes back down, in metres a second each second.
  lasts:10, // How long until the last of it has gone,
  thins:[3.6,8.6], // and when each lump of the cloud goes.
  reach:44, // How far out the foam on the surface is drawn.
  grows:[4.5,7], ring:[4,13], // How much longer and wider the patch gets, and where the ring starts and how far out it goes.
  crest:1 // Whether the wave that reaches the turtle comes from it.
};
// Where it comes up: white water thrown up all round it, and foam that keeps to where its body goes through the surface. Without that,
// nothing shows which part of it is out of the water.
const rising = {many:420, few:168, long:2.7, wide:2.5, deep:4.5, falls:5.3, lasts:6.5, thins:[1.6,3.8], reach:22, grows:[2.6,3], ring:[2.4,6], crest:0};
const f = n=>n.toFixed(2);
function whiteWater(scene,{ripple,time,takeoff,impact},{many,few,long,wide,deep,falls,lasts,thins,reach,grows,ring:[near,out],crest}) {
  const uniforms = {ripple,time,night,takeoff,impact,lens:{value:0},age:{value:0},at:{value:new THREE.Vector3()}}; // `at` is east, south and which way the whale faces.
  // Two kinds go down, lumps of foam and bubbles, and two go up, lumps of spray and drops. The kinds are mixed all along the list, so low
  // quality can draw just the start of it.
  const drops = crest ? 48 : 0;
  const kinds = [1,0,0,3,0,2,0,crest ? 3 : 0,1,2,0,0,2], seeds = new Float32Array((many+drops)*4), random = randomSource(7);
  for (let i=0; i<many; i++) seeds.set([random(),random(),random(),kinds[i%kinds.length]],i*4);
  // Put the spray that hits the lens just after the first batch, so both qualities get it.
  if (drops) {
    seeds.copyWithin(4*(few+drops),4*few,4*many);
    for (let i=0; i<drops; i++) seeds.set([random(),random(),random(),5],4*(few+i));
  }
  // Stagger some of the drops so that water keeps running off the whale after the first burst.
  if (!crest) for (let i=2; i<many; i+=4) seeds[4*i+3] = 4;
  const pieces = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(2,2));
  pieces.instanceCount = many+drops;
  pieces.setAttribute('seed',new THREE.InstancedBufferAttribute(seeds,4));
  const place = `
    uniform vec3 at;
    // From along the whale, across it and up, to the world.
    vec3 around(vec3 p) { return vec3(at.x+p.x*sin(at.z)+p.z*cos(at.z),p.y,at.y-p.x*cos(at.z)+p.z*sin(at.z)); }`;
  const cloud = new THREE.Mesh(pieces,new THREE.ShaderMaterial({uniforms, transparent:true, depthWrite:false, side:THREE.DoubleSide,
    vertexShader:place+`
      attribute vec4 seed;
      uniform float age, lens;
      varying vec2 v, own;
      varying float bright, lump, worn, low;
      vec3 down(float t,float size) {
        float along = 2.*seed.x-1., across = 2.*seed.y-1., foam = lump, luck = fract(seed.z*7.3);
        // The middle of the body hits hardest, so the cloud is deepest there.
        float far = ${f(deep)}*mix(.10+.9*seed.z,.12+.95*pow(seed.z,1.35),foam)*(1.-.45*along*along)*(1.-exp(-1.9*t));
        float spread = 1.+.55*(1.-exp(-.7*t))+.05*t, rises = mix(.35+.75*luck,.10+.16*luck,foam)*max(0.,t-.5);
        vec3 p = vec3(along*${f(long)}*spread+1.3*(1.-exp(-t)),-.25-far+rises,across*${f(wide)}*(1.+1.3*(spread-1.)*2.)*(1.-.3*along*along));
        p.xz += (.10+.22*(1.-foam))*vec2(sin(t*1.7+seed.y*30.),cos(t*1.4+seed.x*30.));
        // Lumps stay under the top of the water, which would cut them off in a straight line.
        p.y = mix(p.y,min(p.y,-.12-.75*size),foam);
        return p;
      }
      vec3 up(float t,float size) {
        float a = 6.2832*seed.x, luck = fract(seed.z*5.7), ends = cos(a);
        float quick = mix(3.2+7.6*seed.z*sqrt(seed.y),3.6+4.*seed.z,lump), out_ = mix(1.2+3.6*luck,.8+2.4*luck,lump);
        return vec3(ends*(${f(long)}*(.55+.45*seed.y)+out_*t),.3*lump+quick*t-${f(falls/2)}*t*t,sin(a)*(${f(wide)}*(.6+.5*seed.y)+out_*1.25*t));
      }
      void main() {
        // A few drops strike the glass, cling briefly and start to run. Keep them on the
        // screen as the camera dips and the turtle rolls beneath them.
        if (seed.w>4.5) {
          float t = age-.22-.24*fract(seed.y*6.);
          bright = lens*smoothstep(0.,.055,t)*(1.-smoothstep(1.05,1.85,t));
          if (bright<.01) { gl_Position = vec4(0.,0.,2.,1.); return; }
          float run = max(0.,t-.26*fract(seed.x*9.));
          float fall = run*run*(.23+1.16*seed.z);
          float aspect = projectionMatrix[0][0]/projectionMatrix[1][1];
          // On contact the spray spreads into a splash before it gathers into beads.
          low = 1.-smoothstep(0.,.28,t);
          float radius = (.014+.064*seed.z*seed.z)*(1.+2.15*low);
          vec2 scale = radius*min(vec2(aspect,1.),vec2(1.,1./aspect));
          vec2 hit = vec2(2.*seed.x-1.,1.-1.48*seed.y);
          worn = min(10.,fall/scale.y);
          own = vec2(seed.x*33.,fall/scale.y);
          v = position.xy;
          v.y += .5*(1.+v.y)*worn;
          lump = 2.;
          gl_Position = vec4(hit+v*scale-vec2(0.,fall),-.99,1.);
          return;
        }
        float rises = step(1.5,seed.w), t = age-.22*seed.y*rises-.12*seed.x;
        if (seed.w>3.5) t -= 3.1*seed.z;
        lump = mod(seed.w,2.);
        float life = mix(mix(${f(thins[0])},${f(thins[1])},seed.y),4.,rises), size = mix(mix(.05,.15,seed.y*seed.y),mix(.75,1.5,seed.y)*(.55+1.1*(1.-exp(-1.1*max(0.,t)))),lump);
        size = mix(size,mix(.07,1.+.5*seed.y+.7*max(0.,t),lump),rises);
        vec3 from = rises>.5 ? up(t,size) : down(t,size), to = rises>.5 ? up(t+(seed.w>3.5 ? .17 : .07),size) : from;
        vec4 a = viewMatrix*vec4(around(from),1.), b = viewMatrix*vec4(around(to),1.);
        float far = length(a.xyz);
        size = max(size,(1.-lump)*.0032*far);
        if (rises*(1.-lump)>.5) {
          vec2 way = b.xy-a.xy;
          way = length(way)>1e-4 ? normalize(way) : vec2(0.,1.);
          a = mix(a,b,.5+.5*position.y);
          a.xy += (vec2(way.y,-way.x)*position.x*.45+way*position.y)*size;
        } else a.xy += position.xy*size;
        low = from.y>0. ? -min(1.,.5*from.y) : clamp(-from.y/${f(deep)},0.,1.); // Less than 0 for how far out of the water it is.
        worn = clamp(t/life,0.,1.);
        // What goes up is gone as it falls back in, and bubbles as they reach the top. None of it fills the view as the camera goes through it.
        float under = mix(step(from.y,-.05),smoothstep(.1,mix(.3,1.3,lump),from.y),rises);
        bright = step(0.,t)*step(worn,.999)*under*smoothstep(1.,.62,worn)*smoothstep(0.,mix(.05,.22,lump),t)
          *mix(smoothstep(.6,2.,far),smoothstep(2.,6.5,far),lump)*exp(-.32*(${haze('far')}));
        v = position.xy;
        own = vec2(seed.x*9.+seed.z,seed.y*6.+t*.12*(seed.x-.5));
        vec3 world = around(from);
        gl_Position = projectionMatrix*a;
        // The surface is a solid mirror, so what's above it is drawn through it, as the flying fish are.
        ${leapt}
        if (bright<.01) gl_Position = vec4(0.,0.,2.,1.);
      }`,
    fragmentShader:nightfall+`
      uniform sampler2D ripple;
      varying vec2 v, own;
      varying float bright, lump, worn, low;
      void main() {
        if (lump>1.5) {
          // A narrow wet trail follows the round, bright foot of each drop.
          vec2 p = v;
          p.x += .17*sin(own.x+.74*(own.y-p.y));
          float trail = smoothstep(.1,1.4,p.y);
          float width = mix(.81,.34,trail)*(1.-.48*smoothstep(0.,1.,p.y/(1.+worn)));
          vec2 q = vec2(p.x/width,p.y-clamp(p.y,0.,worn));
          float r = length(q);
          if (low>0.) r += low*.85*(texture2D(ripple,v*.23+own.x).b-.4);
          if (r>1.) discard;
          float glint = 1.-smoothstep(.08,.31,length(p-vec2(-.28,.4)));
          float light = glint+.87*smoothstep(.42,.91,-p.y)+.28*smoothstep(.65,1.,r);
          float shade = smoothstep(.3,.83,r)*(1.-smoothstep(.83,1.,r));
          vec3 tint = mix(vec3(.43,.88,.97),vec3(.015,.19,.26),shade);
          float alpha = (.16+.38*shade+light)*(1.-.49*trail)*(1.-smoothstep(.84-.45*trail,1.,r));
          gl_FragColor = vec4(dusky(mix(tint,vec3(.96,1.,1.),min(1.,light+.44*low))),bright*min(.92,alpha));
          return;
        }
        float r = dot(v,v), shape;
        if (r>1.) discard;
        if (lump>.5) {
          vec2 q = mat2(cos(own.y),-sin(own.y),sin(own.y),cos(own.y))*v;
          float rough = texture2D(ripple,q*.14+own.x).b*.5+texture2D(ripple,q*.43-own.x).b*.5;
          // It breaks up into shreds as it gets older.
          shape = .92*smoothstep(.38+.12*worn,.62+.10*worn,rough+.34*(1.-r)-.14)*(1.-r*r);
        } else shape = .55+.45*smoothstep(.35,.8,r)*(1.-smoothstep(.9,1.,r));
        if (shape*bright<.01) discard;
        vec3 white = mix(vec3(.96,1.,1.),vec3(.60,.88,.95),max(0.,low)*(.35+.65*lump));
        // After dark it glows in the water, and the moon turns what flies up silver.
        if (night>0.) white = mix(white,mix(vec3(.10,.46,.68)+vec3(.24,.50,.32)*shape*shape,vec3(.40,.58,.70)+.36*shape,max(0.,-low))*(.35+.75*shape),night);
        gl_FragColor = vec4(white,min(.96,shape*bright));
      }`}));
  // The foam on the surface: a wide patch that breaks up, a ring that spreads out and slows down, and the crest of the wave that reaches the turtle.
  const spokes = 80, rings = 40, points = [], faces = [];
  for (let i=0; i<=rings; i++) for (let k=0; k<=spokes; k++) {
    points.push(2*Math.PI*k/spokes,(i/rings)**1.5*reach,0);
    if (i && k) {
      const n = points.length/3-1, before = n-spokes-1;
      faces.push(n,n-1,before,n-1,before-1,before);
    }
  }
  const disc = new THREE.BufferGeometry();
  disc.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  disc.setIndex(faces);
  const foam = new THREE.Mesh(disc,new THREE.ShaderMaterial({uniforms, transparent:true, depthWrite:false, side:THREE.DoubleSide,
    vertexShader:place+`
      uniform float time;
      ${breakers}
      varying vec2 v;
      varying float far;
      void main() {
        v = position.y*vec2(cos(position.x),sin(position.x));
        vec3 p = around(vec3(v.x,0.,v.y));
        p.y = -.10${waves.map(([high,a,b,rate])=>`+${f(high*100)}*.01*sin(${f(a)}*p.x+${f(b)}*p.z+${f(rate)}*time)`).join('')};
        vec2 slope = vec2(0.);
        float crest = 0.;
        breakers(p,slope,crest);
        // Bubbles churn below the tips of the breakers.
        p.y -= .38*crest;
        vec4 q = viewMatrix*vec4(p,1.);
        far = length(q.xyz);
        gl_Position = projectionMatrix*q;
      }`,
    fragmentShader:nightfall+`
      uniform sampler2D ripple;
      uniform float age;
      varying vec2 v;
      varying float far;
      void main() {
        float grown = 1.-exp(-.75*age), r = length(v), gone = age/${f(lasts)};
        float rough = texture2D(ripple,v*.031+.2).b*.5+texture2D(ripple,v*.083+vec2(.3,.1)).b*.3+texture2D(ripple,v*.21).b*.2;
        float edge = r*(1.+.5*(rough-.5));
        float patch_ = smoothstep(1.15,.45,length(v/vec2(${f(long)}+${f(grows[0])}*grown,${f(wide)}+${f(grows[1])}*grown))*(1.+.7*(rough-.5)))*smoothstep(1.,.35,gone);
        float out_ = ${f(near)}+${f(out)}*grown, ring = smoothstep(1.4+3.6*grown,.3,abs(edge-out_))*smoothstep(.75,.1,gone);
        float crest = (r-${f(wave.from)}-${f(wave.speed)}*age)/.9, front = exp(-crest*crest)*smoothstep(${f(reach-2)},14.,r)*${f(crest)};
        // The foam breaks into smaller patches as it spreads.
        float much = max(max(patch_,ring)*(1.-.42*smoothstep(1.2,4.5,age)),.8*front), thick = smoothstep(.80-.40*much,.95-.36*much,rough+.045*much);
        float cover = (thick*.95+.16*much)*smoothstep(0.,.25,much)*smoothstep(0.,.12,age)*smoothstep(1.5,5.,far)*exp(-.32*(${haze('far')}));
        if (cover<.01) discard;
        gl_FragColor = vec4(stirred(mix(vec3(.55,.88,.97),vec3(.96,1.,1.),thick)),min(.95,cover));
      }`}));
  let born = null, warm = 2; // It's drawn in the first frames of the page too, with nothing to see, so the first splash doesn't stop the game for a moment.
  const both = [foam,cloud];
  both.forEach((mesh,i)=>{
    Object.assign(mesh,{frustumCulled:false,visible:false,renderOrder:2+i});
    mesh.layers.set(1);
    scene.add(mesh);
  });
  const show = on=>both.forEach(mesh=>{ mesh.visible = on; });
  return {
    start({x,z,yaw,surface=0},less) {
      uniforms.at.value.set(x,z,yaw);
      uniforms.lens.value = smooth(.5,1,surface);
      pieces.instanceCount = (less ? few : many)+drops;
      born = -1;
    },
    move({x,z}) { uniforms.at.value.set(x,z,uniforms.at.value.z); },
    draw(now) {
      if (born===null) {
        uniforms.age.value = -1;
        return show(warm-->0);
      }
      if (born<0) born = now;
      uniforms.age.value = now-born;
      show(now-born<lasts);
      if (now-born>=lasts) born = null;
    },
    stop() {
      born = null;
      show(false);
    }
  };
}

export function effects(scene,solid) {
  const gold = goldPaint(solid), crash = whiteWater(scene,gold.uniforms,landing), burstOut = whiteWater(scene,gold.uniforms,rising);
  // In a race, two balls of fish can still be leaving when a third arrives.
  const most = 256+3*ball.fish, school = new THREE.InstancedMesh(goldBody(),gold,most);
  school.frustumCulled = false;
  school.setColorAt(0,new THREE.Color(1,1,1));
  scene.add(school);
  const transform = new THREE.Object3D();

  const glows = 12; // Soft discs behind the turtle, the rainbow fish and each group in a race.
  // Screen-facing discs stay small and depth-tested. Gold stars and
  // transparent air rings share the pool and one chase-camera draw.
  const pool = Array.from({length:220},()=>({life:0})), discs = pool.length+180+glows+meeting.motes;
  const geometry = new THREE.PlaneGeometry(2,2);
  const sparks = new THREE.InstancedMesh(geometry,new THREE.ShaderMaterial({
    uniforms:{night}, transparent:true, depthWrite:false,
    vertexShader:`
      varying vec2 v;
      varying float alpha, star;
      void main() {
        v = position.xy;
        vec4 p = viewMatrix*instanceMatrix[3];
        alpha = instanceMatrix[1].y*smoothstep(.65,1.55,-p.z);
        star = instanceMatrix[2].z;
        p.xy += v*instanceMatrix[0].x;
        gl_Position = projectionMatrix*p;
      }`,
    fragmentShader:nightfall+`
      varying vec2 v;
      varying float alpha, star;
      void main() {
        float r = length(v);
        if (star<-2.5) {
          // A soft cloud of ink, with ragged edges.
          vec2 q = v+.20*sin(v.yx*5.2+star*vec2(23.,31.));
          float lump = .5+.5*sin(q.x*5.+star*17.)*sin(q.y*5.7-star*11.);
          gl_FragColor = vec4(dusky(mix(vec3(.02,.02,.07),vec3(.13,.09,.20),lump)),alpha*(1.-smoothstep(.05,.9,length(q)))*(.6+.4*lump));
        } else if (star<-.5) {
          // A soft, uneven cloud of sand.
          vec2 q = v+.16*sin(v.yx*4.6+star*vec2(23.,31.));
          float lump = .5+.5*sin(q.x*4.+star*17.)*sin(q.y*4.7-star*11.);
          gl_FragColor = vec4(dusky(mix(vec3(.60,.58,.43),vec3(.91,.90,.76),smoothstep(-.7,.5,q.y+.5*lump))),alpha*(1.-smoothstep(.1,.86,length(q)))*(.55+.45*lump));
        } else if (star>5.5) {
          // A tiny shrimp: a curled body that gets thinner towards its tail, with feelers, legs and a dark eye.
          float turn = 6.283*(star-6.), s = sin(turn), c = cos(turn);
          vec2 q = mat2(c,s,-s,c)*v;
          vec2 to = q-vec2(0.,-.28);
          float bend = atan(to.x,to.y), off = length(to)-.52, thick = mix(.17,.05,smoothstep(-.6,1.7,bend));
          float body = smoothstep(thick,thick-.07,abs(off))*smoothstep(-1.05,-.9,bend)*smoothstep(1.8,1.6,bend);
          float legs = .7*smoothstep(.35,.6,sin(bend*17.))*smoothstep(-.34,-.26,off)*smoothstep(-.1,-.16,off)*smoothstep(-.8,-.6,bend)*smoothstep(1.1,.9,bend);
          float feelers = .7*smoothstep(.05,.02,abs(q.y-.12-.35*q.x*q.x))*step(q.x,-.42)*smoothstep(-.98,-.85,q.x);
          float eye = smoothstep(.075,.045,length(q-vec2(-.40,.10)));
          vec3 shell = mix(vec3(1.,.60,.52),vec3(1.,.88,.80),smoothstep(-.12,.12,off)*.7+.3*sin(bend*13.));
          gl_FragColor = vec4(mix(shell,vec3(.10,.05,.08),eye)*mix(1.,.62,night),alpha*max(max(body,eye),max(legs,feelers)));
        } else if (star>3.5) {
          // A speck of plankton.
          gl_FragColor = vec4(mix(vec3(1.,.96,.84),vec3(1.,.70,.68),star-4.),alpha*.92*(1.-smoothstep(.3,1.,r)));
        } else if (star>1.5) {
          // A pale rainbow glow, or a mote of it.
          float glow = 1.-smoothstep(0.,1.,r);
          vec3 tint = .84+.16*cos(6.283*(star+.34*v.x+.22*v.y+vec3(0.,.35,.67)));
          gl_FragColor = vec4(tint,alpha*glow*glow);
        } else if (star>.5) {
          float crossLight = max(0.,1.-sqrt(abs(v.x))-sqrt(abs(v.y)));
          gl_FragColor = vec4(1.,.74+crossLight,.16+crossLight,alpha*min(1.,crossLight*5.));
        } else {
          float rim = smoothstep(.55,.87,r)*(1.-smoothstep(.87,1.,r));
          float shine = 1.-smoothstep(.06,.28,length(v-vec2(-.32,.54)));
          gl_FragColor = vec4(mix(vec3(.78,.97,1.),vec3(.36,.62,.76),night),alpha*(.06+.62*rim+shine)*(1.-smoothstep(.95,1.,r)));
        }
      }`
  }),discs);
  sparks.layers.set(1);
  sparks.frustumCulled = false;
  school.count = sparks.count = 0;
  scene.add(sparks);
  let next = 0, trail = 0, breath = 0;
  function emit(x,y,z,vx,vy,vz,star) {
    const life = star ? .5 : 1.6+Math.random();
    return Object.assign(pool[next++%pool.length],{x,y,z,vx,vy,vz,star,life,ring:null,grows:0,dim:1,
      follow:0,size:star ? .16+Math.random()*.11 : .018+Math.random()*.027});
  }
  function bubble(x,y,z,large=1.5) {
    emit(x+(Math.random()-.5)*.16,y,z+(Math.random()-.5)*.16,(Math.random()-.5)*.3,.7+Math.random()*.5,(Math.random()-.5)*.3,false).size *= large;
  }
  // Air in the churning water behind a ship. It starts a little way upstream of the turtle, and streams past it the way the water `flows`.
  function froth({x,y,z},[east,up,south],many=1,strong=1) {
    for (let i=0; i<many; i++) {
      const a = Math.random()*6.283, out = .5+1.7*Math.random(), side = out*Math.cos(a), before = .5+2.5*Math.random(), fast = strong*(4+4*Math.random());
      const p = emit(x-east*before-south*side,y-up*before+out*Math.sin(a),z-south*before+east*side,east*fast+Math.random()-.5,up*fast+1.6*Math.random()-.8,south*fast+Math.random()-.5,false);
      p.size *= 1.4+3.2*Math.random()**2;
      p.life *= .7;
    }
  }
  // A foot stirs up a little sand, which spreads out low down and settles. `strong` is from 0 to 1.
  function sand(x,y,z,strong=1) {
    for (let i=0; i<5; i++) {
      const a = Math.random()*6.283, out = .3+.6*Math.random();
      const p = emit(x+.13*Math.cos(a),y+.07,z+.13*Math.sin(a),Math.cos(a)*out,.2+.4*Math.random(),Math.sin(a)*out,false);
      Object.assign(p,{star:-1-Math.random(),life:1.5+.7*Math.random(),size:.17+.1*Math.random(),grows:.16+.12*Math.random(),dim:.6*strong});
    }
  }
  // An octopus squirts ink, which spreads out into a cloud and thins away.
  function ink({x,y,z,scale}) {
    for (let i=0; i<24; i++) {
      const a = Math.random()*6.283, out = 1.3*scale*Math.random(), p = emit(x,y,z,Math.cos(a)*out,(.2+.8*Math.random())*.7*scale,Math.sin(a)*out,false);
      Object.assign(p,{star:-3-Math.random(),life:1.3+1.1*Math.random(),size:.10*scale,grows:(.10+.10*Math.random())*scale,dim:.5});
    }
  }
  // Somebody's leg pushing through the top of the water, or a hand going in: a small ring, and air pulled down.
  function dip(x,z,strong=1) {
    for (let i=0; i<5; i++) {
      const p = emit(x,0,z,0,0,0,false);
      Object.assign(p,{ring:{x,z,a:i*1.26+x,r:.16,out:.5,spin:.5},life:.9});
      p.size *= 1.6;
    }
    for (let i=0; i<2+5*strong; i++) emit(x+(Math.random()-.5)*.3,-.1-.35*strong*Math.random(),z+(Math.random()-.5)*.3,(Math.random()-.5)*.5,-.5*strong,(Math.random()-.5)*.5,false).size *= 1.1+.8*Math.random();
  }
  // A puff from the top of the head, then a ring that spreads out and turns
  // on the waterline.
  function blow({x,z,yaw},kind) {
    const large = kind==='whale', sin = Math.sin(yaw), cos = Math.cos(yaw), ahead = large ? 3.6 : .66;
    const px = x+sin*ahead, pz = z-cos*ahead, size = large ? 3 : 1.25;
    for (let i=0; i<(large ? 28 : 13); i++) {
      emit(px+(Math.random()-.5)*.2*size,-.75*Math.random()*size**.5-.1,pz+(Math.random()-.5)*.2*size,
        (Math.random()-.5)*size*.5,1.4+Math.random()*size*.6,(Math.random()-.5)*size*.5,false).size *= large ? 4.6 : 3;
    }
    for (let i=0; i<(large ? 24 : 10); i++) {
      const a = i*2.4;
      const p = emit(px,0,pz,0,0,0,false);
      Object.assign(p,{ring:{x:px,z:pz,a,r:.2*size,out:large ? 1.7 : .75,spin:large ? .9 : 1.7},life:large ? 3 : 1.7});
      p.size *= large ? 4.6 : 2.8;
    }
  }
  // A dolphin diving back in after a leap pulls a trail of bubbles down with it, and leaves rings
  // of foam on the waterline. A whale's is much bigger, and has `few` pieces in low quality.
  function splash(body,kind,few=false) {
    if (kind==='whale') return crash.start(body,few);
    const {x,z,yaw} = body;
    const sin = Math.sin(yaw), cos = Math.cos(yaw);
    for (let i=0; i<26; i++) {
      const along = 1.5*Math.random(), side = (Math.random()-.5)*.7;
      emit(x+sin*along+cos*side,-.15-.75*along,z-cos*along+sin*side,sin*(1+3*Math.random())+(Math.random()-.5)*1.4,-1.8*Math.random(),-cos*(1+3*Math.random())+(Math.random()-.5)*1.4,false).size *= 1.6+2.2*Math.random();
    }
    for (let i=0; i<20; i++) {
      const a = i*2.4, p = emit(x,0,z,0,0,0,false);
      Object.assign(p,{ring:{x,z,a,r:.15+.3*Math.random(),out:1.1+.5*(i%2),spin:.6},life:1.5+.5*Math.random()});
      p.size *= 3.4;
    }
  }
  // A leaping whale comes up through the surface at `where`, and later its body goes through it somewhere else.
  const breach = (where,few=false)=>burstOut.start(where,few), follow = where=>burstOut.move(where);
  // A flying fish going through the surface leaves a small ring, and a few bubbles.
  function flick({x,z}) {
    for (let i=0; i<5; i++) {
      const p = emit(x,0,z,0,0,0,false);
      Object.assign(p,{ring:{x,z,a:i*1.26,r:.08,out:.55,spin:.5},life:.9});
      p.size *= 2;
    }
    for (let i=0; i<3; i++) emit(x+(Math.random()-.5)*.2,-.25-.3*Math.random(),z+(Math.random()-.5)*.2,0,.2,0,false).size *= 1.6;
  }
  // Near the surface, where the water is full of air, animals leave a loose
  // wake. Deeper down they leave none. Dolphins only do right at the top, since a dozen of them
  // would leave rows of bubbles like strings of beads.
  function wake(group) {
    for (const m of group?.members ?? []) {
      if (group.kind==='jellyfish' || m.depth>(group.kind==='dolphin' ? .8 : 2.2) || m.distance>34 || Math.random()>step*(group.kind==='whale' ? 16 : 11)) continue;
      const large = group.kind==='whale' ? 1.1 : .22, side = (Math.random()-.5)*2*large, back = large*(1+Math.random());
      emit(m.x-Math.sin(m.yaw)*back+Math.cos(m.yaw)*side,-m.depth+.1,m.z+Math.cos(m.yaw)*back+Math.sin(m.yaw)*side,0,.1,0,false);
    }
  }
  // Draw a caught fish into the turtle's mouth, then show a glint just above it,
  // where the shell doesn't hide it in a dive.
  const eaten = [];
  // `wait` holds one from a group back for its turn, beside the turtle.
  function catchFish(x,y,z,f,wait=0) { eaten.push({f,from:{x,y,z},x,y,z,age:-wait}); }
  function swallow(swim,body) {
    const flat = .82*Math.cos(swim.pitch);
    const mouth = {x:body.x+Math.sin(swim.heading)*flat,y:body.y+.82*Math.sin(swim.pitch),z:body.z-Math.cos(swim.heading)*flat};
    for (const fish of eaten) {
      fish.age += step;
      if (fish.age<0) {
        fish.from.x += Math.sin(swim.heading)*swim.speed*step;
        fish.from.z -= Math.cos(swim.heading)*swim.speed*step;
      }
      const t = smooth(0,gulp,fish.age);
      for (const axis of ['x','y','z']) fish[axis] = fish.from[axis]+(mouth[axis]-fish.from[axis])*t;
    }
    for (const fish of eaten.filter(fish=>fish.age>=gulp)) {
      eaten.splice(eaten.indexOf(fish),1);
      glint(fish);
    }
  }
  function glint({x,y,z}) {
    for (let i=0; i<6; i++) {
      const a = i*Math.PI/3;
      emit(x,y+.3,z,Math.cos(a)*2,Math.sin(a)*2+1,Math.sin(a*2),true);
    }
  }
  // A ring of rainbow motes where the rainbow fish was caught.
  function burst({x,y,z}) {
    for (let i=0; i<20; i++) {
      const a = i*Math.PI/10, out = 1.5+1.3*Math.random();
      Object.assign(emit(x,y,z,Math.cos(a)*out,Math.sin(a)*out,(Math.random()-.5)*2,true),{star:2+Math.random(),follow:.9,life:.9+.5*Math.random(),size:.05+.06*Math.random()});
    }
  }
  // A few pale bubbles and motes where the turtle ate a jellyfish.
  function swallowed({x,z,depth}) {
    for (let i=0; i<9; i++) {
      const a = i*Math.PI*2/9, p = emit(x,.1-depth,z,Math.cos(a)*.9,Math.sin(a)*.9+.3,(Math.random()-.5)*.8,i%3===0);
      Object.assign(p,p.star ? {star:2+Math.random(),size:.09} : {size:.03+.03*Math.random()},{follow:.9,life:.7+.3*Math.random()});
    }
  }
  // A few motes drift off the shell while the energy lasts.
  function shimmer(swim,body) {
    if (Math.random()>step*9) return;
    const a = Math.random()*2*Math.PI, sin = Math.sin(swim.heading), cos = Math.cos(swim.heading);
    const side = .5*Math.cos(a), along = .5*Math.sin(a);
    const p = emit(body.x+side*cos+along*sin,body.y+.16,body.z+side*sin-along*cos,0,.25,0,true);
    Object.assign(p,{star:2+Math.random(),follow:.8,life:1.1,size:.03+.035*Math.random()});
  }
  // Match the recordings of a diver breathing out, which last about 2 s.
  function breatheOut() { breath = 1.7; }
  // One slow bubble from a tired turtle. It drifts along beside the turtle, or it
  // would be behind the camera within a second.
  function sigh({x,y,z}) {
    Object.assign(emit(x,y,z,(Math.random()-.5)*.4,0,(Math.random()-.5)*.4,false),{follow:.97,life:2.1,size:.034+Math.random()*.02});
  }
  function advance(swim,body,time,diving) {
    swallow(swim,body);
    if (diving) trail = .55;
    if (trail>0 && Math.random()<step*19) {
      const side = (Math.random()<.5 ? -1 : 1)*(.24+Math.random()*.37);
      const s = Math.sin(swim.heading), c = Math.cos(swim.heading);
      emit(body.x+side*c,body.y-.08,body.z+side*s,s+side*2,.5,-c,false);
    }
    trail -= step;
    if (breath>0 && Math.random()<step*(4+8*breath)) {
      const s = Math.sin(swim.heading), c = Math.cos(swim.heading), ahead = .4*Math.cos(swim.pitch);
      const side = (Math.random()-.5)*.09;
      emit(body.x+s*ahead+side*c,body.y+.4*Math.sin(swim.pitch)+.03,body.z-c*ahead+side*s,
        2.6*s+side*5*c,.55+Math.random()*.3,-2.6*c+side*5*s,false);
    }
    breath -= step;
    const water = flow(swim.x,swim.z,swim.depth,time); // Near enough for bubbles that only last a second or two.
    for (const p of pool) {
      if (p.life<=0) continue;
      p.life -= step;
      if (p.ring) {
        const {ring} = p;
        ring.r += ring.out*step*Math.min(1,p.life);
        ring.a += ring.spin*step/(1+ring.r);
        p.x = ring.x+ring.r*Math.cos(ring.a);
        p.z = ring.z+ring.r*Math.sin(ring.a);
        p.y = swell(p.x,p.z,time)-.03;
        continue;
      }
      p.size += p.grows*step;
      const drift = p.star ? 0 : .17;
      const along = p.follow*swim.speed;
      p.x += (p.vx+water.vx+drift*Math.sin(p.life*9)+along*Math.sin(swim.heading))*step;
      p.y += (p.vy+drift*3)*step;
      p.z += (p.vz+water.vz-drift-along*Math.cos(swim.heading))*step;
      p.vx *= .97;
      p.vy *= .97;
      p.vz *= .97;
      if (p.y>=swell(p.x,p.z,time)) p.life = 0;
    }
  }
  function disc(x,y,z,size,alpha,star) {
    transform.matrix.makeScale(size,alpha,star);
    transform.matrix.setPosition(x,y,z);
    sparks.setMatrixAt(sparks.count++,transform.matrix);
  }
  // `racing` are a race's fish, `glowing` lists soft discs to draw, and `plankton` is what a whale shark is about to swallow.
  function draw(shoal,swim,time,streams,racing=[],glowing=[],plankton=[]) {
    crash.draw(time);
    burstOut.draw(time);
    school.count = 0;
    for (const f of [...shoal.nearby,...racing]) {
      if (school.count>=most-eaten.length) break;
      if (Math.hypot(f.x-swim.x,f.z-swim.z,f.depth-swim.depth)>38) continue;
      const {x,y,z,yaw,size=1} = position(f,time);
      transform.scale.setScalar(size);
      transform.position.set(x,y,z);
      transform.rotation.set(0,yaw-Math.PI/2,.12*Math.sin(time*3+f.phase));
      transform.updateMatrix();
      school.setMatrixAt(school.count++,transform.matrix);
    }
    for (const {f,x,y,z,age} of eaten) {
      transform.position.set(x,y,z);
      transform.rotation.set(0,position(f,time).yaw-Math.PI/2,0);
      transform.scale.setScalar(1-.55*Math.max(0,age)/gulp);
      transform.updateMatrix();
      school.setMatrixAt(school.count++,transform.matrix);
    }
    send(school.count,school.instanceMatrix);
    sparks.count = 0;
    for (const p of pool) {
      if (p.life>0) disc(p.x,p.y,p.z,p.size,p.star<0 ? p.dim*smooth(0,1.3,p.life) : smooth(0,.32,p.life),Number(p.star));
    }
    for (const {x,y,z,size,alpha} of glowing.slice(0,glows)) disc(x,y,z,size,alpha,2);
    for (const {x,y,z,size,alpha,star} of plankton.slice(0,meeting.motes)) disc(x,y,z,size,alpha,star);
    if (streams) eachBubble(swim,time,(x,y,z,size,alpha)=>{
      if (sparks.count<discs) disc(x,y,z,size,alpha,0);
    });
    send(sparks.count,sparks.instanceMatrix);
  }
  function reset() {
    trail = breath = 0;
    crash.stop();
    burstOut.stop();
    eaten.length = 0;
    for (const p of pool) p.life = 0;
  }
  return {draw,advance,breatheOut,sigh,burst,swallowed,shimmer,catchFish,bubble,froth,sand,ink,dip,blow,splash,breach,follow,flick,wake,reset};
}
