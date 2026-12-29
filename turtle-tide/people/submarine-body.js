import * as THREE from 'three';
import { faceShell, joint, openHand, paintFace } from './diver-bodies.js';
import { lookAt } from './divers.js';
import { declare, pool, sculpt } from '../sculpt.js';
import { seat } from './submarine.js';
import { place } from '../turtle/swim.js';
import { smooth } from '../sea/sand.js';
import { night, nightfall } from '../sea/night.js';
import { haze } from '../sea/water.js';

// How the little submarine in submarine.js is drawn: a round yellow hull with a big clear window, the
// pilot behind it, four lamps, two folded arms and four propellers. It faces -Z.
const yellow = [1,.73,.05], grey = [.24,.27,.31], silver = [.62,.67,.72], black = [.07,.08,.10], cabin = [.10,.16,.22];
const coat = [.13,.62,.66], skin = [.72,.47,.32], hair = [.12,.07,.05];
// The second number says what the paint does with a part: 1 is the hull, 2 shines by itself, 3 is
// the light on top, and 4 is the inside of the cabin.
const [hull,shines,beacon,inside] = [[...yellow,1],[1.25,1.16,.92,2],[1.2,.42,.10,3],[...cabin,4]];
const window_ = {z:-.80, wide:.70, deep:.62};
const lamps = [-.56,-.20,.20,.56].map(x=>[x,.95-.30*x*x,-.86]);
// The robot arms, for the right one: the elbow, how long the rest is, and which way that points when it's folded and when it waves.
const robot = {elbow:[.86,-.92,-1.12], long:.7, folded:[-.59,.06,-.38], waves:[.26,.62,-.22], swings:.24};
const clearing = .3; // How much of the usual haze there is in front of it, as for the other animals in creatures.js.

function body() {
  const s = sculpt();
  // A round tube along some points.
  function pipe(points,r,colour,sides=8) {
    s.tube(points.map((p,i)=>{
      const a = points[Math.max(0,i-1)], b = points[Math.min(points.length-1,i+1)], way = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize();
      const u = new THREE.Vector3().crossVectors(way,Math.abs(way.y)>.9 ? new THREE.Vector3(1,0,0) : new THREE.Vector3(0,1,0)).normalize(), v = new THREE.Vector3().crossVectors(u,way);
      const size = Array.isArray(r) ? r[i] : r;
      return [p,u.multiplyScalar(size).toArray(),v.multiplyScalar(size).toArray()];
    }),sides,colour);
  }
  // A ring round a line that points along z. `out` is half its thickness and `long` half its length.
  const hoop = ([x,y,z],r,out,long,colour,n=24)=>s.tube(Array.from({length:n+1},(_,i)=>{
    const a = i*2*Math.PI/n, c = Math.cos(a), d = Math.sin(a);
    return [[x+r*c,y+r*d,z],[out*c,out*d,0],[0,0,long]];
  }),6,colour);

  // The hull. Its front goes in again at the window, to make the cabin.
  const {z,wide} = window_, sections = [[-.42,.02,1],[-.42,.62,1],[z+.02,wide-.02,1],[z-.03,wide+.01,2],[z-.03,wide+.06,2],[z+.03,wide+.09,2],[-.62,.84,0],[-.35,.91,0],[0,.945,0],[.35,.93,0],[.7,.84,0],[1,.68,0],[1.25,.48,0],[1.42,.28,0],[1.48,.03,0]];
  s.body(sections.map(([at,r])=>[at,0,r,r]),36,(p,u,t)=>[inside,inside,inside,grey,grey,grey][Math.round(t*(sections.length-1))] ?? hull);
  for (let i=0; i<14; i++) {
    const a = i*2*Math.PI/14;
    s.ball([(wide+.045)*Math.cos(a),(wide+.045)*Math.sin(a),z-.035],[.022,.022,.018],silver,6,4);
  }
  // The hatch on top, with a light that comes and goes.
  s.tube([[.84,.40],[.98,.36],[1.08,.35]].map(([y,r])=>[[0,y,.12],[r,0,0],[0,0,r]]),22,hull);
  s.tube([[1.06,.39],[1.12,.39],[1.15,.34],[1.19,.18],[1.20,.02]].map(([y,r])=>[[0,y,.12],[r,0,0],[0,0,r]]),22,grey);
  pipe([[0,1.18,.12],[0,1.27,.12]],.035,black);
  s.ball([0,1.31,.12],[.06,.07,.06],beacon,12,8);
  // Two skids, and what holds them.
  for (const side of [-1,1]) {
    const x = side*.72;
    pipe([[x,-.86,-1.42],[x,-1.03,-1.36],[x,-1.14,-1.18],[x,-1.17,-.95],[x,-1.17,.95],[x,-1.12,1.12]],.055,grey);
    for (const at of [-.55,.6]) pipe([[side*.52,-.68,at],[x,-1.15,at+.05]],.045,grey);
  }
  for (const at of [-.95,.85]) pipe([[-.72,-1.16,at],[.72,-1.16,at]],.035,grey);
  // The round guards of the propellers: one on each side and two at the back.
  for (const [x,y,at] of propellers) {
    hoop([x,y,at],.21,.022,.10,black);
    pipe([[x-.2,y,at+.07],[x+.2,y,at+.07]],.014,grey,6);
    pipe(Math.abs(x)>.9 ? [[Math.sign(x)*.72,y,at],[x-Math.sign(x)*.2,y,at]] : [[x*.72,y,1.02],[x,y+.17,at]],.05,grey);
  }
  // The lamps, on a bar over the window.
  pipe([[-.74,.52,-.62],[-.70,.74,-.76],...lamps.map(([x,y,at])=>[x,y-.02,at+.12]),[.70,.74,-.76],[.74,.52,-.62]],.03,grey);
  for (const [x,y,at] of lamps) {
    const round = (rings,colour)=>s.tube(rings.map(([z,r])=>[[x,y,at+z],[r,0,0],[0,r,0]]),16,colour);
    round([[.15,.05],[.12,.085],[0,.115],[-.02,.115]],black);
    round([[-.021,.098],[-.035,.085],[-.045,.03]],shines);
  }
  // Two arms, as far as the elbows, which are out and down. The rest of each one moves.
  for (const side of [-1,1]) {
    const shoulder = [side*.42,-.74,-.74], [x,y,z] = robot.elbow, elbow = [side*x,y,z];
    pipe([shoulder,elbow],.058,silver);
    pipe([[side*.36,-.80,-.80],[side*.74,-.82,-1.04]],.022,black,6);
    for (const [p,r] of [[shoulder,.09],[elbow,.082]]) s.ball(p,[r,r,r],black,12,8);
  }
  // A wire basket for what the arms pick up.
  const [l,b,f] = [.40,-.92,-1.28];
  for (const y of [-1.13,-1.02]) pipe([[-l,y,b],[-l,y,f],[l,y,f],[l,y,b],[-l,y,b]],.013,silver,5);
  for (let i=0; i<=6; i++) {
    const x = -l+i*l/3;
    pipe([[x,-1.02,b],[x,-1.13,b],[x,-1.13,f],[x,-1.02,f]],.008,silver,4);
  }
  // The pilot's seat, chest and headphones' lead stay still. What moves is further down.
  const [,neck,back] = seat;
  s.tube([[-.56,.20,.14],[-.42,.21,.14],[-.24,.205,.125],[-.12,.15,.10],[-.05,.075,.075],[.02,.065,.065]].map(([y,w,d])=>[[0,neck+y,back+.03],[w,0,0],[0,0,d]]),16,p=>p[1]>neck-.045 ? skin : coat);
  s.tube([[-.5,.24],[.14,.21],[.2,.14]].map(([y,w])=>[[0,neck+y,back+.27],[w,0,0],[0,0,.05]]),14,black);
  pipe([[-.42,-.50,-1.08],[0,-.46,-1.16],[.42,-.50,-1.08]],.05,grey);
  return s.geometry();
}
const propellers = [[-1.02,.10,.30],[1.02,.10,.30],[-.50,.10,1.50],[.50,.10,1.50]];

const paint = `
  vec3 n = normalize(norm);
  vec3 view = normalize(cameraPosition-world), c = tint;
  float shine = pow(max(0.,dot(reflect(-normalize(sun),n),view)),24.)*exp(min(0.,world.y)*.06);
  float px = max(length(fwidth(local)),.001), side = abs(local.x);
  if (part>3.5) {
    // Rows of small lights on the back wall of the cabin.
    vec2 cell = fract(local.xy*11.)-.5, at = floor(local.xy*11.);
    float which = fract(sin(dot(at,vec2(12.99,78.23)))*43758.5);
    float dot_ = (1.-smoothstep(.10,.10+11.*px,length(cell)))*step(-.5,local.z)*step(length(local.xy),.56)*step(.45,which);
    vec3 lamp = which>.82 ? vec3(1.,.45,.25) : which>.64 ? vec3(.35,1.,.6) : vec3(.4,.85,1.);
    colour = c*.9+lamp*dot_*(.65+.35*sin(time*1.3+which*40.));
    colour += vec3(.13,.09,.05)*smoothstep(-.7,.7,local.y);
    glows = .75; // The lights are on in the cabin.
  } else if (part>2.5) {
    colour = c*(.45+.75*smoothstep(-.2,1.,sin(time*2.4)));
    glows = 1.;
  } else if (part>1.5) {
    colour = c;
    glows = 1.;
  } else {
    if (part>.5) {
      // A white band low down, thin joins between the plates, and a round window on each side.
      float y = local.y, z = local.z;
      c = mix(c,vec3(1.,.97,.88),smoothstep(-px,px,.055-abs(y+.40))*step(y,.8));
      float seam = min(min(abs(z+.42),abs(z-.62)),abs(y-.62)+step(.8,y)+step(z,-.42)+step(.62,z));
      c *= 1.-.42*(1.-smoothstep(.006,.006+px,seam))*step(y,.8);
      float round_ = length(vec2(z-.02,y-.13)), there_ = step(.5,side);
      c = mix(c,vec3(.24,.27,.31),(1.-smoothstep(.225,.225+px,round_))*there_);
      float pane = (1.-smoothstep(.17,.17+px,round_))*there_;
      c = mix(c,vec3(.05,.13,.19)+.35*smoothstep(.05,.0,abs(z+y-.23)),pane);
      c *= .93+.12*texture2D(ripple,local.zy*.5).b;
      shine *= 1.6;
    }
    colour = lit(c)+c*.10+vec3(1.,.97,.85)*shine*.5;
  }
`;

function sleeve(long,r1,r2) {
  const s = sculpt();
  s.tube([[0,r1],[-long*.5,(r1+r2)/2],[-long,r2]].map(([z,r])=>[[0,0,z],[r,0,0],[0,r,0]]),10,coat);
  s.ball([0,0,-long],[r2,r2,r2],coat,8,6);
  return s.geometry();
}
// A robot arm from the elbow to its claw. It points along -Z.
function claw() {
  const s = sculpt(), tube = (points,sides)=>s.tube(points.map(([y,z,r])=>[[0,y,z],[r,0,0],[0,r,0]]),sides,silver);
  tube([[0,0,.054],[0,-robot.long,.042]],8);
  s.ball([0,0,-robot.long],[.062,.062,.062],black,12,8);
  for (const lift of [-1,1]) tube([[0,0,.028],[.075,.13,.026],[.06,.21,.02],[.012,.27,.008]].map(([y,z,r])=>[lift*y,-robot.long-z,r]),7);
  return s.geometry();
}
// The back of the head, ears, and headphones with a microphone, about the top of the neck.
function crown() {
  const s = sculpt(), [x,y,z] = [0,.075,-.1];
  s.ball([x,y+.018,z+.05],[.146,.166,.132],hair,18,14);
  s.tube(Array.from({length:13},(_,i)=>{
    const a = Math.PI*i/12, c = Math.cos(a), d = Math.sin(a);
    return [[x+.155*c,y+.01+.18*d,z+.04],[.010*c,.010*d,0],[0,0,.022]];
  }),6,black);
  for (const side of [-1,1]) {
    s.ball([x+side*.143,y-.005,z+.03],[.034,.056,.052],[.95,.35,.22],12,8);
  }
  s.tube([[.150,-.03,.0],[.142,-.075,-.05],[.105,-.105,-.10],[.075,-.112,-.115]].map(p=>[[x+p[0],y+p[1],z+p[2]],[.006,0,0],[0,.006,0]]),6,black);
  s.ball([x+.066,y-.112,z-.118],[.016,.012,.012],black,8,6);
  return s.geometry();
}
function blades() {
  const s = sculpt();
  s.ball([0,0,0],[.045,.045,.07],silver,10,6);
  for (let i=0; i<3; i++) {
    const a = i*2*Math.PI/3, c = Math.cos(a), d = Math.sin(a);
    s.tube([[.03,.03],[.10,.055],[.165,.05],[.18,.02]].map(([r,w])=>[[r*c,r*d,0],[-w*d,w*c,w*.6],[.006*d*.6,-.006*c*.6,.006]]),6,silver);
  }
  return s.geometry();
}

// Where the arm bends, for a hand at `to`. The elbow is down and out.
const arm = {upper:.235, lower:.215};
function bend(from,to,side) {
  const way = to.map((n,k)=>n-from[k]), long = Math.hypot(...way), far = Math.min(long,arm.upper+arm.lower-.003), along = way.map(n=>n/long);
  const half = (arm.upper**2-arm.lower**2+far*far)/(2*far), out = Math.sqrt(Math.max(0,arm.upper**2-half**2)), pole = [side*.7,-.7,.1];
  const dot = pole.reduce((sum,n,k)=>sum+n*along[k],0), flat = pole.map((n,k)=>n-dot*along[k]), size = Math.hypot(...flat) || 1;
  return [from.map((n,k)=>n+along[k]*half+flat[k]/size*out),from.map((n,k)=>n+along[k]*far)];
}

export function submarineBody(scene,solid) {
  const shared = {night,there:{value:1}, clearing:{value:clearing}}, vary = 'uniform float there;\nvarying float shown, part;\nvarying vec2 mood;\n';
  function made(geometry,count,look='colour = lit(tint)+tint*.12;',sway='') {
    const found = pool(scene,solid,geometry,count,look,'shown = there; mood = vec2(effort,beat); part = 0.;'+sway,false), {material} = found.mesh;
    material.defines.FAINT = 1;
    Object.assign(material.uniforms,shared);
    declare(material,(geometry.attributes.marks ? 'attribute vec2 marks;\n' : '')+vary,'uniform float clearing;\nvarying float shown, part;\nvarying vec2 mood;');
    found.mesh.layers.set(1); // It's never near enough to the top to be in the reflection.
    return found;
  }
  const shell = made(body(),1,paint,'part = marks.x;'), turning = made(blades(),4);
  const head = made(crown(),1), face = made(faceShell(),1,paintFace), upper = made(sleeve(arm.upper,.062,.05),2), lower = made(sleeve(arm.lower,.05,.04),2), hands = made(openHand(),2,'colour = mix(lit(tint),tint,.4);');
  const claws = made(claw(),2);
  const pools = [shell,claws,turning,head,face,upper,lower,hands];

  // The clear window: almost nothing from in front, and brighter where it curves away.
  const clear = {...shared, sun:{value:new THREE.Vector3(-.35,.8,-.5).normalize()}};
  const away = `float far = distance(world,cameraPosition), seen = there*exp(-clearing*(${haze('far')}));`;
  const see = `varying vec3 world, norm; varying float along;
    void main() {
      world = (modelMatrix*vec4(position,1.)).xyz;
      norm = normalize(mat3(modelMatrix)*normal);
      along = uv.x;
      gl_Position = projectionMatrix*viewMatrix*vec4(world,1.);
    }`;
  const {z,wide,deep} = window_, dome = new THREE.SphereGeometry(1,40,16,0,2*Math.PI,0,Math.PI/2);
  dome.rotateX(-Math.PI/2);
  dome.scale(wide,wide,deep);
  dome.computeVertexNormals();
  const glass = new THREE.Mesh(dome,new THREE.ShaderMaterial({uniforms:clear, transparent:true, depthWrite:false, vertexShader:see, fragmentShader:nightfall+`
    uniform float there, clearing;
    uniform vec3 sun;
    varying vec3 world, norm;
    void main() {
      ${away}
      vec3 n = normalize(norm), view = normalize(cameraPosition-world);
      float edge = pow(1.-abs(dot(n,view)),2.6), glint = smoothstep(.965,.985,dot(n,normalize(sun+view*.55)));
      gl_FragColor = vec4(dusky(mix(vec3(.55,.85,.95),vec3(1.),glint)),seen*min(.85,.05+.62*edge+.55*glint));
    }`}));
  glass.position.z = z-.02;
  glass.renderOrder = 4;

  // The light in front of the two outer lamps. It's soft at its edges and fades as it goes.
  const rays = new THREE.ShaderMaterial({uniforms:shared, transparent:true, depthWrite:false, side:THREE.DoubleSide, blending:THREE.AdditiveBlending, vertexShader:see, fragmentShader:nightfall+`
    uniform float there, clearing;
    varying vec3 world, norm;
    varying float along;
    void main() {
      ${away}
      float across = abs(dot(normalize(norm),normalize(cameraPosition-world)));
      float light = pow(1.-along,1.7)*smoothstep(0.,.02,along)*across*across*smoothstep(1.5,7.,far);
      gl_FragColor = vec4(vec3(1.,.86,.56),seen*light*mix(.25,.62,night));
    }`});
  const cones = [0,3].map(i=>{
    const g = new THREE.CylinderGeometry(.10,1.55,8,28,10,true);
    const {position,uv} = g.attributes;
    for (let k=0; k<position.count; k++) uv.setX(k,(4-position.getY(k))/8);
    g.translate(0,-4,0);
    g.rotateX(Math.PI/2-.12);
    g.rotateY(i ? -.07 : .07);
    const m = new THREE.Mesh(g,rays);
    m.position.set(...lamps[i]);
    m.renderOrder = 3;
    return m;
  });
  // A soft glow round the lamps when they face the turtle, so they show from far off.
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:shared, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
    vertexShader:`varying vec2 v; varying vec3 world; varying float facing;
      void main() {
        v = position.xy;
        world = (modelMatrix*vec4(0.,.9,-.95,1.)).xyz;
        facing = max(0.,dot(normalize(cameraPosition-world),normalize(mat3(modelMatrix)*vec3(0.,0.,-1.))));
        vec4 p = viewMatrix*vec4(world,1.);
        p.xy += v*vec2(1.5,.8);
        gl_Position = projectionMatrix*p;
      }`,
    fragmentShader:nightfall+`uniform float there, clearing; varying vec2 v; varying vec3 world; varying float facing;
      void main() {
        ${away}
        float soft = max(0.,1.-length(v));
        gl_FragColor = vec4(vec3(1.,.93,.72),seen*soft*soft*mix(.62,1.,night)*facing*facing);
      }`}));
  glow.renderOrder = 5;
  glow.frustumCulled = false;
  const group = new THREE.Group();
  group.rotation.order = 'YXZ';
  group.add(glass,...cones,glow);
  group.traverse(m=>m.layers.set(1));
  group.visible = false;
  scene.add(group);

  const root = new THREE.Object3D(), spare = new THREE.Matrix4(), basis = new THREE.Matrix4(), flip = new THREE.Matrix4().makeScale(-1,1,1);
  root.rotation.order = 'YXZ';
  const put = (to,matrix,extra)=>to.add({matrix:spare.multiplyMatrices(root.matrix,matrix),...extra});
  // `members` are from submarine.js, and the pilot looks at `swim`.
  return (members,swim,time)=>{
    for (const p of pools) p.clear();
    const [m] = members;
    group.visible = !!m?.clear;
    if (group.visible) {
      shared.there.value = m.clear;
      root.position.set(m.x,-m.depth,m.z);
      root.rotation.set(m.pitch,-m.yaw,m.roll);
      root.updateMatrix();
      group.position.copy(root.position);
      group.rotation.copy(root.rotation);
      shell.add({matrix:root.matrix});
      propellers.forEach(([x,y,at],i)=>put(turning,basis.makeRotationZ((i%2 ? -1 : 1)*m.beat+i).setPosition(x,y,at)));
      for (const side of [-1,1]) {
        const up = side===m.hand ? smooth(0,1,m.robot) : 0, [x,y,z] = robot.folded.map((n,k)=>n+(robot.waves[k]-n)*up);
        put(claws,joint(basis,[side*robot.elbow[0],robot.elbow[1],robot.elbow[2]],[side*(x+robot.swings*Math.sin(time*4)*up),y,z],[0,1,.01]));
      }
      const {look,smile,wave} = m.pilot, at = place(m,-seat[2],0), depth = m.depth-seat[1];
      const [turn,lift] = lookAt({...at,depth,yaw:m.yaw,pitch:m.pitch,look},swim), nod = .05*Math.sin(time*1.3)*smile, cos = Math.cos(lift+nod);
      joint(basis,seat,[Math.sin(turn)*cos,Math.sin(lift+nod),-Math.cos(turn)*cos],[.1*Math.sin(turn),1,0]);
      put(head,basis);
      // A quick blink every few seconds.
      put(face,basis,{phase:Math.max(0,1-Math.abs(time%3.9-.1)/.1),effort:smile,colour:skin});
      for (const side of [-1,1]) {
        const up = side>0 ? wave : 0, swing = .4*Math.sin(time*8.2)*up, from = [side*.185,seat[1]-.17,seat[2]+.02];
        const to = [[side*.16,-.42,-1.15],[.36+.06*swing,.02,-1.12]].reduce((a,b)=>a.map((n,k)=>n+(b[k]-n)*up));
        const [elbow,wrist] = bend(from,to,side);
        put(upper,joint(basis,from,elbow.map((n,k)=>n-from[k]),[0,1,.01]));
        put(lower,joint(basis,elbow,wrist.map((n,k)=>n-elbow[k]),[0,1,.01]));
        joint(basis,wrist,[swing,up-.35*(1-up),-(1-up)-.12],[0,1-up,-up-.01]);
        if (side<0) basis.multiply(flip);
        put(hands,basis,{colour:skin});
      }
    }
    for (const p of pools) p.done();
  };
}
