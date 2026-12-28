import * as THREE from 'three';
import { arms, lookAt } from './divers.js';
import { night, nightfall } from '../sea/night.js';
import { declare, pool, sculpt, through } from '../sculpt.js';
import { haze } from '../sea/water.js';

// How the divers are drawn. The pilot in submarine-body.js has the same face and hands. Each part of a body that moves on its own is one pool for
// everybody, so a whole group takes as many draws as one diver. They wear clear masks that
// cover the whole face, as divers with radios do, so a child can see them smile.
const suit = [.13,.16,.23], dark = [.05,.06,.08], grey = [.30,.34,.38], silver = [.80,.85,.90];
// Where the instance's own colour goes. The rest of a part keeps the colour it's modelled in.
const own = [1,1,1,1], skin = own;
// The two of a pair, so a child can tell them apart: the bright parts of the suit, then skin and hair.
const looks = [
  {trim:[1.10,.36,.30], skin:[.62,.40,.27], hair:[.09,.06,.05]},
  {trim:[.12,.86,.88], skin:[.97,.72,.57], hair:[.52,.30,.13]}
];

const ring = (points,thick,wide,colour,s,sides=6)=>s.tube(points.map((p,i)=>{
  const a = points[(i-1+points.length)%points.length], b = points[(i+1)%points.length];
  const way = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize(), out = new THREE.Vector3(...p).normalize();
  const side = new THREE.Vector3().crossVectors(way,out).normalize();
  return [p,out.multiplyScalar(thick).toArray(),side.multiplyScalar(wide).toArray()];
}),sides,colour);
const around = (n,at)=>Array.from({length:n+1},(_,i)=>at(i*2*Math.PI/n));

// The body faces -Z and swims level. Its middle is at the waist.
function trunk() {
  const s = sculpt();
  s.body([[-.67,.03,.05,.05],[-.6,.02,.068,.062],[-.55,.01,.13,.085],[-.45,0,.205,.125],[-.25,-.01,.19,.125],[.02,-.01,.155,.105],[.16,-.01,.168,.11],[.27,-.01,.12,.09]],16,
    p=>p[2]<-.58 ? suit : p[2]<-.02 && p[1]<.02 && Math.abs(p[0])<.045 ? grey : Math.abs(Math.abs(p[0])-.125)<.04 && p[2]<.02 ? own : p[2]>-.03 && p[2]<.05 ? dark : suit);
  // The air tank, its valve, and a hose over the shoulder to the chest. It stops there
  // because the head turns, and a hose to the mask would come away from it.
  s.body([[-.57,.215,.02,.02],[-.54,.215,.06,.06],[-.49,.215,.088,.088],[-.3,.215,.092,.092],[0,.215,.092,.092],[.05,.215,.05,.05]],14,p=>p[2]>-.42 && p[2]<-.36 || p[2]>-.12 && p[2]<-.07 ? dark : [.93,.86,.42]);
  s.ball([0,.215,-.6],[.055,.03,.03],silver,8,5);
  s.tube([[.05,.215,-.6],[.1,.17,-.6],[.125,.1,-.56],[.125,.02,-.53],[.1,-.08,-.47],[.07,-.11,-.36]].map(p=>[p,[.013,0,0],[0,.013,0]]),6,dark);
  for (const side of [-1,1]) {
    s.ball([side*.19,0,-.46],[.075,.075,.085],suit,10,7);
    s.tube([[[side*.09,-.01,.2],[.085,0,0],[0,.083,0]],[[side*.1,-.01,.5],[.064,0,0],[0,.064,0]],[[side*.1,0,.8],[.048,0,0],[0,.048,0]],[[side*.1,0,.95],[.045,0,0],[0,.035,0]]],10,p=>p[2]>.3 && p[2]<.62 && Math.abs(p[0])>.13 ? own : suit);
    s.tube([[[side*.1,0,.88],[.052,0,0],[0,.036,0]],[[side*.105,0,1.06],[.085,0,0],[0,.016,0]],[[side*.12,0,1.42],[.118,0,0],[0,.007,0]]],8,own);
  }
  return s.geometry();
}

// The back of the head, about the top of the neck. Heads are a third bigger
// than real ones, or the smile would be a few pixels wide on a phone.
const middle = [0,.075,-.1];
function head() {
  const s = sculpt(), [x,y,z] = middle, at = (u,v,w)=>[x+u,y+v,z+w];
  s.tube([[[0,-.03,.06],[.07,0,0],[0,.05,.03]],[[0,.02,0],[.075,0,0],[0,.06,.03]]],10,suit);
  s.ball(at(0,.018,.05),[.146,.166,.132],own,18,14);
  // The mask's straps.
  for (const v of [.055,-.05]) ring(around(20,a=>[.151*Math.cos(a)*Math.sqrt(1-(v/.17)**2),v,.155*Math.sin(a)*Math.sqrt(1-(v/.17)**2)]),.006,.013,dark,{tube:(sections,...rest)=>s.tube(sections.map(([c,...axes])=>[at(c[0],c[1]+.016,Math.max(-.02,c[2]+.03)),...axes]),...rest)});
  return s.geometry();
}

// The mask, about the same point. Its window is wide, with square corners, as on a real full-face mask, but bigger and clear all over so that
// the smile shows. A deep frame in the suit's bright colour stands out round it, with a block at the top and each side. Pale padding inside
// and two small lamps low down light the face after dark. The breathing part and its hose are under the chin.
const lamps = [-1,1].map(side=>[side*.137,-.112,-.112]);
const pane = (a,grow=0)=>{
  const squared = n=>Math.sign(n)*Math.abs(n)**.5, x = squared(Math.cos(a)), y = squared(Math.sin(a));
  const v = y>0 ? y*(.130+grow) : y*(.146+grow), u = x*(.146+grow)*(1-.2*Math.max(0,-y)**2);
  return [u,v,-.092+.040*(u/.15)**2];
};
function mask() {
  const s = sculpt(), [x,y,z] = middle, at = ([u,v,w])=>[x+u,y+v,z+w], n = 56, angles = around(n,a=>a-Math.PI/2); // From the chin.
  const pad = [.66,.74,.78,0,.55], shade = [.34,.40,.44,0,.2], block = [.10,.12,.16];
  // Across the frame, from its inner edge at the front and round: how far out, then how far back.
  const edge = [[-.013,-.030],[-.004,-.040],[.014,-.040],[.022,-.028],[.022,.026],[.012,.036],[-.006,.036],[-.013,.026]];
  // It's two halves, each from the chin to the top. Their ends go past each other and shrink inside, or the light would show where they meet.
  for (const way of [-1,1]) {
    const along = Array.from({length:33},(_,i)=>[-Math.PI/2+way*(-.06+i*(Math.PI+.12)/32),1]), [first,last] = [along[0][0],along[32][0]];
    s.loft([[first-way*.06,.5],...along,[last+way*.06,.5]].map(([a,size])=>edge.map(([out,back])=>{ const [u,v,w] = pane(a,.004+(out-.004)*size); return at([u,v,w+back*size]); })),()=>own);
  }
  // The padding goes from the frame in to the face, and a dark skirt goes from the frame back to the head.
  const strip = (from,to,colours)=>s.patch(angles.flatMap(a=>[at(from(a)),at(to(a))]),angles.flatMap(()=>colours),Array.from({length:n},(_,i)=>[2*i,2*i+1,2*i+2,2*i+1,2*i+3,2*i+2]).flat());
  const oval = (a,w,h,back)=>{ const [u,v] = pane(a), turn = Math.atan2(v/h,u/w); return [w*Math.cos(turn),h*Math.sin(turn)-.004,back]; };
  strip(a=>{ const [u,v,w] = pane(a,-.011); return [u,v,w-.026]; },a=>{ const [u,v,w] = pane(a,-.022); return [u,v,w+.008]; },[pad,pad]);
  strip(a=>{ const [u,v,w] = pane(a,-.022); return [u,v,w+.008]; },a=>oval(a,.119,.144,-.036),[pad,shade]);
  strip(a=>{ const [u,v,w] = pane(a,.016); return [u,v,w+.03]; },a=>oval(a,.140,.158,.02),[suit,suit]);
  const box = ([u,v,w],[wide,high,deep],colour)=>s.loft([[-1,.72],[-.8,1],[.8,1],[1,.72]].map(([back,size])=>[[1,.6],[.8,1],[-.8,1],[-1,.6],[-1,-.6],[-.8,-1],[.8,-1],[1,-.6]].map(([p,q])=>at([u+wide*size*p,v+high*size*q,w+deep*back]))),()=>colour);
  box([0,.158,-.092],[.046,.017,.040],block);
  box([0,.158,-.130],[.026,.008,.007],silver);
  for (const side of [-1,1]) box([side*.176,.012,-.052],[.013,.038,.036],block);
  const disc = ([u,v,w],turn,r,deep,colour)=>s.tube([[-1,.80],[-.7,1],[1,1]].map(([k,size])=>[at([u+Math.sin(turn)*-k*deep,v,w+Math.cos(turn)*k*deep]),[r*size*Math.cos(turn),0,r*size*Math.sin(turn)],[0,r*size,0]]),16,colour);
  lamps.forEach(([u,v,w],i)=>{
    const turn = (i ? 1 : -1)*.42;
    disc([u,v,w],turn,.031,.020,block);
    disc([u+Math.sin(turn)*.013,v,w-.013],turn,.021,.012,[1.08,.88,.46,0,1]);
  });
  // The breathing part, with a grille in front, and a ribbed hose that goes round to the back of the neck.
  box([0,-.172,-.098],[.056,.026,.044],block);
  disc([0,-.172,-.142],0,.021,.010,silver);
  disc([0,-.172,-.150],0,.013,.006,block);
  const path = through([[0,.050,-.176,-.098],[1,.105,-.186,-.092],[2,.158,-.168,-.050],[3,.176,-.125,.020],[4,.150,-.085,.095],[5,.095,-.060,.150]]);
  s.tube(Array.from({length:41},(_,i)=>{
    const t = i/8, p = path(Math.min(t,4.999)), q = path(Math.min(t+.05,5)), way = new THREE.Vector3(...q.map((v,k)=>v-p[k])).normalize(), up = new THREE.Vector3(0,1,0), across = new THREE.Vector3().crossVectors(way,up).normalize(), r = i%2 ? .0155 : .0195;
    return [at(p),across.clone().multiplyScalar(r).toArray(),new THREE.Vector3().crossVectors(across,way).multiplyScalar(r).toArray()];
  }),8,p=>dark);
  return s.geometry();
}

// The front of the face is a smooth shell, and everything on it is painted.
export function faceShell() {
  const s = sculpt(), rows = 18, [x,y,z] = middle;
  s.tube(Array.from({length:rows+1},(_,i)=>{
    const a = Math.PI/2*i/rows, r = Math.max(.02,Math.sin(a));
    return [[x,y-.004,z-.034-.082*Math.cos(a)],[.124*r,0,0],[0,.15*r,0]];
  }),28,skin);
  s.ball([x,y-.006,z-.119],[.017,.021,.022],skin,10,7);
  return s.geometry();
}
export const paintFace = `
  vec2 f = local.xy-vec2(0.,${(middle[1]-.004).toFixed(3)}), g = vec2(abs(f.x),f.y);
  float px = max(length(fwidth(local.xy))*.75,.0006), smiling = mood.x, blink = mood.y;
  vec3 skin = tint;
  // Rosy cheeks.
  skin = mix(skin,skin*vec3(1.18,.70,.68),.62*(.35+.65*smiling)*(1.-smoothstep(.006,.036,length(g-vec2(.074,-.026)))));
  skin *= 1.-.22*smoothstep(.085,.13,length(f*vec2(1.,.83)));
  // Eyes. A real smile lifts the lower lids.
  vec2 e = g-vec2(.05,.03);
  float open = (1.-blink)*(.031-.004*smiling), low = -open*(1.-.38*smiling*(1.-e.x*e.x/.001));
  float side = 1.-e.x*e.x/(.034*.034);
  float white = smoothstep(-px,px,min(open*sqrt(max(0.,side))-e.y,e.y-low*sqrt(max(0.,side))))*step(0.,side);
  vec2 gaze = vec2(f.x>0. ? e.x : -e.x,e.y-.001);
  vec3 ball = mix(vec3(1.02),vec3(.30,.17,.07),1.-smoothstep(.0185-px,.0185+px,length(gaze)));
  ball = mix(ball,vec3(.02),1.-smoothstep(.0115-px,.0115+px,length(gaze)));
  ball = mix(ball,vec3(1.3),1.-smoothstep(.0052-px,.0052+px,length(gaze-vec2(-.006,.0085))));
  float line = 1.-smoothstep(.0028,.0028+2.*px,abs(length(e*vec2(.031/.034,1.))-.0315));
  vec3 c = mix(skin,vec3(.10,.06,.05),line*step(-.004,e.y)*(1.-blink));
  c = mix(c,vec3(.10,.06,.05),blink*(1.-smoothstep(.003,.003+2.*px,abs(e.y+.006-7.*e.x*e.x)))*step(abs(e.x),.033));
  c = mix(c,ball,white);
  // Eyebrows, lifted a little.
  float arch = .078+.009*smiling-4.5*e.x*e.x;
  c = mix(c,skin*.30,(1.-smoothstep(.0036,.0036+2.*px,abs(f.y-arch)))*(1.-smoothstep(.028,.034,abs(e.x+.002))));
  // The smile.
  float wide = mix(.030,.063,smiling), u = f.x/wide, in1 = 1.-u*u;
  float top = -.058+.020*smiling*u*u, bottom = top-mix(.004,.036,smiling)*in1;
  float mouth = smoothstep(-px,px,min(top-f.y,f.y-bottom))*step(0.,in1);
  float lips = smoothstep(-px,px,min(top+.0065-f.y,f.y-bottom+.0075))*step(-.10,in1);
  c = mix(c,skin*vec3(.80,.40,.40),lips);
  vec3 inside = mix(vec3(.35,.05,.07),vec3(1.05,1.04,1.),smoothstep(-px,px,f.y-(top-.017*in1*smiling)));
  c = mix(c,mix(vec3(.35,.07,.08),inside,smoothstep(.2,.5,smiling)),mouth);
  // Lit from above, a face would be too dark to make out from in front.
  colour = mix(lit(c),c*1.02,.55);
  // A soft shine across the glass.
  float shine = smoothstep(.012,.0,abs(f.x*.8+f.y-.118))+.6*smoothstep(.006,.0,abs(f.x*.8+f.y-.088));
  colour += vec3(.20,.27,.29)*shine*smoothstep(.0,.05,f.y)+vec3(.0,.03,.045);
  // After dark the light round the mask shines in on the face.
  colour += night*(vec3(.05,.15,.17)*smoothstep(.06,.135,length(f*vec2(1.,.83)))+vec3(.34,.25,.12)*exp(-dot(g-vec2(.105,-.095),g-vec2(.105,-.095))/.0032));
  glows = .86;
`;

function upperArm() {
  const s = sculpt(), long = arms.upper;
  s.tube([[0,.062],[-.08,.062],[-.17,.055],[-long,.048]].map(([z,r])=>[[0,0,z],[r,0,0],[0,r,0]]),10,p=>p[2]<-.1 && p[2]>-.18 ? own : suit);
  s.ball([0,0,-long],[.05,.05,.05],suit,8,6);
  return s.geometry();
}
function lowerArm() {
  const s = sculpt(), long = arms.lower;
  s.tube([[0,.049],[-.09,.049],[-.19,.039],[-long+.02,.036]].map(([z,r])=>[[0,0,z],[r,0,0],[0,r,0]]),10,p=>p[2]<-.18 ? own : suit);
  return s.geometry();
}
// An open right hand: the fingers point to -Z, the palm faces up and the thumb is on the right.
export function openHand() {
  const s = sculpt();
  s.tube([[.02,.027,.022],[-.02,.034,.021],[-.055,.048,.019],[-.092,.046,.015],[-.1,.035,.01]].map(([z,w,h])=>[[0,0,z],[w,0,0],[0,h,0]]),12,skin);
  for (const [x,long,turn] of [[-.036,.062,-.2],[-.0125,.08,-.05],[.012,.084,.06],[.035,.074,.19]]) {
    // The fingertips curl up a little, as they do when a hand is relaxed.
    s.tube([0,.35,.7,.93,1].map((t,i)=>[[x+Math.sin(turn)*long*t,.02*t*t,-.09-Math.cos(turn)*long*t],[[.0125,.0125,.0115,.0095,.003][i],0,0],[0,[.0125,.0125,.0115,.0095,.003][i],0]]),7,skin);
  }
  s.tube([[.03,0,-.02],[.062,.007,-.045],[.081,.015,-.072],[.089,.021,-.092],[.091,.023,-.099]].map((p,i)=>[p,[[.017,.016,.0135,.011,.003][i],0,0],[0,[.017,.016,.0135,.011,.003][i],0]]),7,skin);
  return s.geometry();
}

// A torch in a closed hand, for after dark. It points to -Z, with its lamp this far from the wrist.
const torch = {lamp:.215, high:.034, long:6.5, wide:[.035,.80]}; // `high` is how far over the palm it is, and the rest is how long and wide its beam is.
function grip() {
  const s = sculpt(), y = torch.high, yellow = [1.05,.78,.12];
  s.tube([[.02,.027,.022],[-.02,.034,.021],[-.06,.044,.018],[-.10,.036,.012]].map(([z,w,h])=>[[0,-.008,z],[w,0,0],[0,h,0]]),12,skin);
  s.tube([[.055,.012],[.05,.025],[-.115,.025],[-.135,.040],[-.205,.046],[-.213,.043]].map(([z,r])=>[[0,y,z],[r,0,0],[0,r,0]]),14,p=>p[2]>.04 || p[2]<-.13 ? dark : yellow);
  s.ball([0,y,-.208],[.038,.038,.010],[2.1,2.0,1.6],14,6);
  for (let i=0; i<4; i++) s.tube([-.6,.2,1,1.8,2.5].map((a,k)=>{
    const r = .038, w = [.013,.013,.012,.011,.004][k];
    return [[-r*Math.cos(a),y+r*Math.sin(a),-.022-.026*i],[0,0,w],[-w*Math.cos(a),w*Math.sin(a),0]];
  }),7,skin);
  s.tube([[.036,.0,-.01],[.044,.03,-.04],[.032,.062,-.065],[.018,.068,-.085]].map((p,i)=>[p,[[.015,.014,.012,.004][i],0,0],[0,0,[.015,.014,.012,.004][i]]]),7,skin);
  return s.geometry();
}
// Its beam, and a glare round each lamp when it faces the camera: the torch's, and the two on the mask. Both are for everybody at once.
function beams(scene,size) {
  const {long,wide:[from,to]} = torch, cone = new THREE.CylinderGeometry(from,to,long,24,8,true), {position,uv} = cone.attributes;
  for (let i=0; i<position.count; i++) uv.setX(i,(long/2-position.getY(i))/long);
  cone.translate(0,-long/2,0);
  cone.rotateX(Math.PI/2);
  const look = {uniforms:{night}, transparent:true, depthWrite:false, side:THREE.DoubleSide, blending:THREE.AdditiveBlending};
  const seen = `night*exp(-.34*(${haze('far')}))`;
  const rays = new THREE.InstancedMesh(cone,new THREE.ShaderMaterial({...look,
    vertexShader:`varying vec3 world, norm; varying float along;
      void main() {
        mat4 m = modelMatrix*instanceMatrix;
        world = (m*vec4(position,1.)).xyz;
        norm = mat3(m)*normal;
        along = uv.x;
        gl_Position = projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:nightfall+`varying vec3 world, norm; varying float along;
      void main() {
        float far = distance(world,cameraPosition), across = abs(dot(normalize(norm),normalize(cameraPosition-world)));
        float light = pow(1.-along,1.6)*across*across*smoothstep(.6,3.,far);
        gl_FragColor = vec4(vec3(1.,.94,.72)*light*.62*${seen},1.);
      }`}),size);
  const glare = new THREE.InstancedMesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({...look,
    vertexShader:`varying vec2 v; varying float facing, far; varying vec3 tint;
      void main() {
        v = position.xy;
        tint = instanceColor;
        mat4 m = modelMatrix*instanceMatrix;
        vec3 world = m[3].xyz, to = cameraPosition-world;
        far = length(to);
        facing = max(0.,dot(to/far,-normalize(m[2].xyz)));
        vec4 p = viewMatrix*vec4(world,1.);
        p.xyz *= 1.-min(.5,.12/far);
        p.xy += v*mix(.16,.62,facing*facing)*length(m[0].xyz);
        gl_Position = projectionMatrix*p;
      }`,
    fragmentShader:nightfall+`varying vec2 v; varying float facing, far; varying vec3 tint;
      void main() {
        float soft = max(0.,1.-length(v));
        gl_FragColor = vec4(tint*soft*soft*soft*mix(.35,1.15,facing*facing)*${seen},1.);
      }`}),3*size);
  glare.setColorAt(0,new THREE.Color(1,1,1));
  const both = [rays,glare];
  for (const m of both) {
    Object.assign(m,{frustumCulled:false,visible:false,count:0,renderOrder:5});
    m.layers.set(1);
    scene.add(m);
  }
  return {
    clear() { for (const m of both) m.count = 0; },
    beam(matrix) { if (rays.count<size) rays.setMatrixAt(rays.count++,matrix); },
    glare(matrix,colour) {
      if (glare.count>=3*size) return;
      glare.setMatrixAt(glare.count,matrix);
      glare.instanceColor.setXYZ(glare.count++,...colour);
    },
    done() {
      for (const m of both) { m.visible = m.count>0; m.instanceMatrix.needsUpdate = true; }
      glare.instanceColor.needsUpdate = true;
    }
  };
}

// A soft glow round a hand that's held out, so a child can see where to swim. It's drawn behind
// the diver, so it never covers the hand or the face. The pink isn't a colour that a warning, a
// golden fish or the guide's arrow uses.
const glow = {
  size:.4, // Metres from the middle to the edge,
  least:17, // but never fewer pixels than this, because far away a hand is only a few pixels wide.
  back:1.1, // How far behind the hand it's drawn, in metres.
  every:2.8, // Seconds from one pulse to the next.
  colour:[1,.62,.62]
};
function handGlow(scene) {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const uniforms = {hand:{value:new THREE.Vector3()}, strength:{value:0}, pulse:{value:0}, least:{value:0}};
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
    uniforms, transparent:true, depthWrite:false,
    vertexShader:`
      uniform vec3 hand;
      uniform float pulse, least;
      varying vec2 v;
      void main() {
        v = position.xy;
        vec4 p = viewMatrix*vec4(hand,1.);
        float away = max(.1,-p.z), further = (away+${glow.back.toFixed(2)})/away;
        float size = max(${glow.size.toFixed(2)},least*away/projectionMatrix[1][1])*(.88+.12*pulse);
        p.xyz *= further;
        p.xy += v*size*further;
        gl_Position = projectionMatrix*p;
      }`,
    fragmentShader:`
      uniform float strength, pulse;
      varying vec2 v;
      void main() {
        float soft = 1.-smoothstep(0.,1.,length(v)), core = soft*soft;
        gl_FragColor = vec4(mix(vec3(${glow.colour.join()}),vec3(1.,.95,.9),core),strength*(.72+.28*pulse)*min(1.,.95*soft+.25*core));
      }`
  }));
  mesh.layers.set(1); // Like the bubbles, it isn't in the reflection.
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.onBeforeRender = ()=>{ uniforms.least.value = 2*glow.least/innerHeight; };
  scene.add(mesh);
  return {
    clear() { mesh.visible = false; },
    show(strength,time) {
      uniforms.strength.value = strength;
      uniforms.pulse.value = still.matches ? .5 : .5-.5*Math.cos(time*2*Math.PI/glow.every);
      mesh.visible = true;
      return uniforms.hand.value;
    }
  };
}

const vector = new THREE.Vector3(), basis = new THREE.Matrix4(), flip = new THREE.Matrix4().makeScale(-1,1,1);
const [f,u,r,back] = Array.from({length:4},()=>new THREE.Vector3());
// A joint at `p`, with -Z along `forward` and +Y as near as it can be to `up`.
export function joint(matrix,p,forward,up) {
  f.fromArray(forward).normalize();
  r.crossVectors(f,vector.fromArray(up)).normalize();
  u.crossVectors(r,f);
  return matrix.makeBasis(r,u,back.copy(f).negate()).setPosition(...p);
}

export function diverBodies(scene,solid,size) {
  // Two of each arm and hand for everyone.
  const part = (geometry,count,paint,sway='')=>{
    const made = pool(scene,solid,geometry,count,paint,sway);
    declare(made.mesh.material,'attribute vec2 marks;\nvarying vec2 mood;','varying vec2 mood;');
    return made;
  };
  const plain = 'colour = lit(tint);';
  const body = part(trunk(),size,plain,`
    float leg = smoothstep(.18,1.4,p.z);
    p.y += .34*effort*leg*sin(beat+(p.x>0. ? 0. : 3.1416)-1.1*p.z);
  `);
  const top = part(head(),size,plain), window = part(mask(),size,'glows = mood.y; colour = mix(lit(tint),mood.y>.9 ? tint*1.3 : vec3(.62,1.12,1.16),mood.y*night);','mood = marks;'), front = part(faceShell(),size,paintFace,'mood = vec2(effort,beat);');
  const upper = part(upperArm(),2*size,plain), lower = part(lowerArm(),2*size,plain), palm = part(openHand(),2*size,'colour = mix(lit(tint),tint,.3);');
  const held = part(grip(),size,'glows = .35+step(1.3,tint.r); colour = mix(lit(tint),tint,.4);');
  const pools = [body,top,window,front,upper,lower,palm,held], light = handGlow(scene), shine = beams(scene,size), lamp = new THREE.Matrix4().makeTranslation(0,torch.high,-torch.lamp), small = lamps.map(p=>new THREE.Matrix4().makeScale(.42,.42,.42).setPosition(...p.map((n,k)=>n+middle[k])));
  // An instance's colour only goes on the parts marked as its own.
  for (const {mesh} of pools) mesh.material.vertexShader = mesh.material.vertexShader.replace('tint = instanceColor;','tint = mix(vec3(1.),instanceColor,marks.x);');
  const root = new THREE.Object3D(), spare = new THREE.Matrix4();
  root.rotation.order = 'YXZ';
  return {
    clear() {
      for (const p of pools) p.clear();
      light.clear();
      shine.clear();
    },
    // `p` is a diver from divers.js or meeting.js, and `swim` is what they look at.
    add(p,swim,time) {
      const {trim,skin,hair} = looks[p.own%2], roll = (p.roll ?? 0)+.05*Math.sin(time*.7+p.own);
      root.position.set(p.x,p.y,p.z);
      root.rotation.set(p.pitch,-p.yaw,roll);
      root.updateMatrix();
      const put = (pool,matrix,extra)=>pool.add({matrix:spare.multiplyMatrices(root.matrix,matrix),...extra});
      body.add({matrix:root.matrix,phase:p.phase,effort:p.kick ?? 1,colour:trim});
      const [turn,lift] = lookAt(p,swim), nod = .06*Math.sin(time*1.3+p.own*2)*(p.smile ?? 0);
      const cos = Math.cos(lift+nod), way = [Math.sin(turn)*cos,Math.sin(lift+nod),-Math.cos(turn)*cos];
      joint(basis,[0,.04,-.655],way,[.12*Math.sin(turn),1,0]);
      put(top,basis,{colour:hair});
      put(window,basis,{colour:trim});
      if (night.value) for (const at of small) shine.glare(spare.multiplyMatrices(root.matrix,basis).multiply(at),[.62,.52,.28]);
      // A quick blink every few seconds.
      const since = (time+p.own*1.7)%3.9, blink = Math.max(0,1-Math.abs(since-.1)/.1);
      put(front,basis,{phase:blink,effort:p.smile ?? .4,colour:skin});
      for (const side of [-1,1]) {
        const {shoulder,elbow,wrist,point,up} = arms.reach(p,side,time,!!night.value);
        put(upper,joint(basis,shoulder,elbow.map((n,k)=>n-shoulder[k]),[0,1,.01]),{colour:trim});
        put(lower,joint(basis,elbow,wrist.map((n,k)=>n-elbow[k]),[0,1,.01]),{colour:trim});
        joint(basis,wrist,point,up);
        if (side<0) basis.multiply(flip);
        if (night.value && side!==(p.hand ?? 1)) {
          put(held,basis,{colour:skin});
          shine.beam(spare.multiply(lamp));
          shine.glare(spare,[1,.95,.76]);
        } else put(palm,basis,{colour:skin});
        if (p.glow>.01 && side===p.hand) light.show(p.glow,time).fromArray(wrist.map((n,k)=>n+point[k]*arms.palm)).applyMatrix4(root.matrix);
      }
    },
    done() {
      for (const p of pools) p.done();
      shine.done();
    }
  };
}
