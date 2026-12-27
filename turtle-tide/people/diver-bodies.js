import * as THREE from 'three';
import { arms, lookAt } from './divers.js';
import { declare, pool, sculpt } from '../sculpt.js';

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

// The back of the head and the mask, about the top of the neck. Heads are a third bigger
// than real ones, or the smile would be a few pixels wide on a phone.
const middle = [0,.075,-.1];
function head() {
  const s = sculpt(), [x,y,z] = middle, at = (u,v,w)=>[x+u,y+v,z+w];
  s.tube([[[0,-.03,.06],[.07,0,0],[0,.05,.03]],[[0,.02,0],[.075,0,0],[0,.06,.03]]],10,suit);
  s.ball(at(0,.018,.05),[.146,.166,.132],own,18,14);
  // The rim of the mask, then its straps.
  const rim = a=>{ const u = .131*Math.cos(a), v = .158*Math.sin(a); return at(u,v-.004,-.035-.028*(1-(u/.131)**2)); };
  s.tube(around(30,a=>rim(a)).map((p,i)=>{
    const a = i*2*Math.PI/30;
    return [p,[.017*Math.cos(a),.017*Math.sin(a),0],[0,0,.026]];
  }),6,grey);
  for (const v of [.055,-.05]) ring(around(20,a=>[.151*Math.cos(a)*Math.sqrt(1-(v/.17)**2),v,.155*Math.sin(a)*Math.sqrt(1-(v/.17)**2)]),.006,.013,dark,{tube:(sections,...rest)=>s.tube(sections.map(([c,...axes])=>[at(c[0],c[1]+.016,Math.max(-.02,c[2]+.03)),...axes]),...rest)});
  // The regulator hangs under the chin, where it hides nothing.
  s.tube([[-.07],[-.1],[-.142],[-.156]].map(([w],i)=>[at(0,-.168,w),[[.036,.05,.05,.036][i],0,0],[0,[.032,.044,.044,.03][i],0]]),14,(p,v,t)=>t>.9 ? silver : dark);
  s.tube([[.04,-.168,-.115],[.085,-.165,-.1],[.105,-.14,-.05],[.09,-.1,.03],[.05,-.07,.09]].map(p=>[at(...p),[.016,0,0],[0,.016,0]]),6,dark);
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
  const top = part(head(),size,plain), front = part(faceShell(),size,paintFace,'mood = vec2(effort,beat);');
  const upper = part(upperArm(),2*size,plain), lower = part(lowerArm(),2*size,plain), palm = part(openHand(),2*size,'colour = mix(lit(tint),tint,.3);');
  const pools = [body,top,front,upper,lower,palm], light = handGlow(scene);
  // An instance's colour only goes on the parts marked as its own.
  for (const {mesh} of pools) mesh.material.vertexShader = mesh.material.vertexShader.replace('tint = instanceColor;','tint = mix(vec3(1.),instanceColor,marks.x);');
  const root = new THREE.Object3D(), spare = new THREE.Matrix4();
  root.rotation.order = 'YXZ';
  return {
    clear() {
      for (const p of pools) p.clear();
      light.clear();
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
      // A quick blink every few seconds.
      const since = (time+p.own*1.7)%3.9, blink = Math.max(0,1-Math.abs(since-.1)/.1);
      put(front,basis,{phase:blink,effort:p.smile ?? .4,colour:skin});
      for (const side of [-1,1]) {
        const {shoulder,elbow,wrist,point,up} = arms.reach(p,side,time);
        put(upper,joint(basis,shoulder,elbow.map((n,k)=>n-shoulder[k]),[0,1,.01]),{colour:trim});
        put(lower,joint(basis,elbow,wrist.map((n,k)=>n-elbow[k]),[0,1,.01]),{colour:trim});
        joint(basis,wrist,point,up);
        if (side<0) basis.multiply(flip);
        put(palm,basis,{colour:skin});
        if (p.glow>.01 && side===p.hand) light.show(p.glow,time).fromArray(wrist.map((n,k)=>n+point[k]*arms.palm)).applyMatrix4(root.matrix);
      }
    },
    done() { for (const p of pools) p.done(); }
  };
}
