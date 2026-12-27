import { exhaleDuration } from './air.js';
import * as THREE from 'three';
import { bill, chin, floor, hinge, lower, palate, smile, upper, widest } from './beak.js';
import { gliding, held, motion, strokeSeconds } from './motion.js';
import { surface } from '../sculpt.js';
import { smooth } from './swim.js';

// Paint the vertebral, side and marginal scutes in plan view. A pale growth
// line inside each seam keeps the pattern legible when the shell is small.
function carapace() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 768;
  const c = canvas.getContext('2d');
  c.translate(384,384);
  c.scale(380,380);
  c.fillStyle = '#e7d796';
  c.fillRect(-1.1,-1.1,2.2,2.2);
  c.lineJoin = 'round';
  let index = 0;
  function scute(points) {
    const x = points.reduce((sum,p) => sum+p[0],0)/points.length;
    const y = points.reduce((sum,p) => sum+p[1],0)/points.length;
    const g = c.createRadialGradient(x-.04,y-.04,.01,x,y,.44);
    g.addColorStop(0, ['#99a849','#afad51','#8e9b41','#adb352'][index++ % 4]);
    g.addColorStop(.63,'#74853b');
    g.addColorStop(1,'#435f39');
    const path = new Path2D();
    for (const [u,v] of points) path.lineTo(u,v);
    path.closePath();
    c.fillStyle = g;
    c.fill(path);
    c.save();
    c.clip(path);
    // A soft shadow just inside the raised lip of each plate.
    c.strokeStyle = 'rgba(47,61,23,.32)';
    c.lineWidth = .08;
    c.stroke(path);
    c.translate(x,y);
    for (const scale of [.78,.57,.38]) {
      c.save();
      c.scale(scale,scale);
      c.translate(-x,-y);
      c.strokeStyle = 'rgba(245,217,123,.25)';
      c.lineWidth = .012/scale;
      c.stroke(path);
      c.restore();
    }
    c.restore();
    for (const [width,col] of [[.045,'#babe68'],[.023,'#465d36']]) {
      c.lineWidth = width;
      c.strokeStyle = col;
      c.stroke(path);
    }
  }
  const ring = (a,r) => [r*Math.sin(a),-r*Math.cos(a)];
  for (let i=0; i<24; i++) {
    const a = i*Math.PI/12, b = (i+1)*Math.PI/12;
    scute([ring(a,.77),ring(a,.949),ring(b,.949),ring(b,.77)]);
  }
  const rows = [-.83,-.54,-.19,.17,.52,.83];
  const widths = [0,.235,.29,.275,.21,0];
  for (let i=0; i<5; i++) {
    const y = rows[i], next = rows[i+1], mid = (y+next)*.5;
    const w = widths[i], v = widths[i+1], corner = (w+v)*.5+.107;
    for (const side of [-1,1]) {
      const a = Math.acos(-y/.83), b = Math.acos(-next/.83);
      const arc = Array.from({length: 9}, (_,k) => ring(side*(a+(b-a)*k/8),.83));
      scute([[w*side,y], ...arc, [v*side,next], [corner*side,mid]]);
    }
    scute([[-w,y],[w,y],[corner,mid],[v,next],[-v,next],[-corner,mid]]);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.flipY = false;
  map.anisotropy = 4;
  return map;
}

// Every smooth shape here is a sphere, bent by `shape`. `light` makes the same one with fewer corners, for the other turtles.
function rounded(across, down, shape) {
  const make = (w,h) => shape ? deform(new THREE.SphereGeometry(1,w,h),shape) : new THREE.SphereGeometry(1,w,h);
  const geometry = make(across,down);
  geometry.userData.light = (w,h) => make(w,h);
  return geometry;
}

function deform(geometry, shape) {
  const p = geometry.attributes.position;
  for (let i=0; i<p.count; i++) p.setXYZ(i,...shape(p.getX(i),p.getY(i),p.getZ(i)));
  geometry.computeVertexNormals();
  return geometry;
}

// A sheet bent into the shape that `shape(a,v)` describes. `under` is for one
// that's seen from below.
function sheet(shape, [[x,y,z],[wide,high,long]], under = false, across = 56, along = 24) {
  const points = [], index = [];
  for (let i=0; i<=along; i++) for (let j=0; j<=across; j++) {
    const p = shape((j/across-.5)*3.5,i/along);
    points.push((p[0]-x)/wide,(p[1]-y)/high,(p[2]-z)/long);
    if (i<along && j<across) {
      const n = i*(across+1)+j, m = n+across+1;
      index.push(...under ? [n,n+1,m,n+1,m+1,m] : [n,m,n+1,n+1,m,m+1]);
    }
  }
  const geometry = surface(points,index);
  geometry.userData.light = (w,h) => sheet(shape,[[x,y,z],[wide,high,long]],under,w,h);
  return geometry;
}

// How a back flipper and a front one are turned at one moment of `motion`. `up` is how far the front one is lifted to wave,
// and `hold` is how much something on it slows it. Both are from 0 to 1.
export const trail = (rotation,p,side) => rotation.set(p.rudder + side*.21*p.steer, -side*.46 + .29*p.steer, -.16*p.steer);
export function row(rotation,p,side,up = 0,hold = 0) {
  const keep = 1-up, {twist,sweep,elevation} = hold ? held(p,hold) : p;
  return rotation.set(twist*keep-.35*up, side*(sweep*keep+.28*up) - .12*p.steer,
    side*(elevation*keep+1.2*up+(up && .34*p.waved)) + .14*p.steer, 'YZX');
}

const gasping = 6.2; // How fast its mouth opens and closes, in radians a second: about a breath a second.

export function turtle(scene, solid) {
  const body = new THREE.Group();
  body.rotation.order = 'YXZ';
  scene.add(body);
  const sphere = rounded(40,28);
  function ellipsoid(parent, material, x,y,z, w,h,l, geometry = sphere) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x,y,z);
    mesh.scale.set(w,h,l);
    parent.add(mesh);
    return mesh;
  }
  // Each material keeps its own paint, so turtle-bodies.js can put them all in one.
  const cover = (shader, extra, moves) => Object.assign(solid(shader,extra,moves),{userData:{shader}});
  const wearing = (name, material) => { material.userData.wears = name; return material; }; // Which of another turtle's own colours it takes.
  const paint = (hex, shader = 'colour = lit(pigment);', extra = {}) =>
    cover(shader, { ...extra, pigment: { value: new THREE.Color(hex).convertLinearToSRGB() } });
  const skin = (detail = '', extra) => wearing('skin',paint('#78af78', `
    vec2 uv = local.xz + vec2(.21,.76)*local.y;
    float freckle = texture2D(ripple,uv*.48).b;
    float spots = smoothstep(.48,.56,freckle)*smoothstep(-.46,.09,local.y);
    vec3 tone = mix(vec3(1.,.92,.64),pigment,smoothstep(-.35,-.18,local.y+.06*freckle));
    ${detail}
    colour = lit(mix(tone,vec3(.205,.42,.28),spots*.77));
  `, extra));
  const cream = paint('#ffeda9');
  const dark = paint('#263c32');
  const shell = cover(`
    vec2 uv = vec2(local.x/(1.-.23*local.z),local.z)*.495+.5;
    vec3 plate = texture2D(pattern,uv).rgb;
    float mottle = texture2D(ripple,uv*.91).b;
    plate = mix(plate,vec3(.94,.63,.22),.23*smoothstep(.49,.63,mottle));
    plate = mix(plate,vec3(.26,.36,.17),.24*(1.-smoothstep(.31,.48,mottle)));
    // Sample the static, mipmapped field in shell coordinates. Fade before the rim.
    float grain = texture2D(ripple,uv*4.3).b - .5;
    plate += vec3(.22,.13,.025)*grain*(1.-smoothstep(.8,.94,length(uv-.5)*2.));
    vec3 halfLight = normalize(normalize(sun)+normalize(cameraPosition-world));
    float satin = pow(max(0.,dot(normalize(norm),halfLight)),14.);
    plate += .09*satin*exp(min(0.,world.y)*.11);
    colour = lit(mix(vec3(.97,.88,.58),plate,smoothstep(.03,.22,local.y)));
  `, { pattern: { value: carapace() } });
  wearing('shell',shell);
  const dome = rounded(80,48, (x,y,z) =>
    [x*(1-.23*z), y < 0 ? y*.48 : y*(1-.16*z), z]);
  const coat = [{mesh:ellipsoid(body, shell,0,0,0,.394,.239,.55,dome),part:'body'}]; // The parts that zap-body.js covers.
  const belly = paint('#ffeda9', `
    float seam = min(abs(local.x),abs(fract(local.z*2.4+.25*abs(local.x))-.5));
    colour = lit(pigment*(.88+.12*smoothstep(.01,.06,seam)));
  `);
  ellipsoid(body, belly,0,-.06,0,.345,.099,.468);
  ellipsoid(body, skin(),0,-.033,-.49,.149,.122,.26);
  const head = new THREE.Group();
  head.position.set(0,.032,-.61);
  body.add(head);
  // Pink cheeks below the eyes, across the crown, the muzzle and the chin. They
  // fade out slowly on every side, so the blush has no edge.
  const flush = { value: 0 };
  const vec = numbers => `vec3(${numbers.map(n => n.toFixed(3))})`;
  const cheeks = (middle, size) => `
    vec3 spot = local*${vec(size)}+${vec(middle)};
    vec3 off = (vec3(abs(spot.x),spot.yz)-vec3(.13,-.022,-.235))/vec3(.056,.044,.062);
    float cheek = flush*exp(-dot(off,off));
    tone = mix(tone,vec3(1.36,.6,.66),.78*cheek);
    spots *= 1.-.7*cheek;
  `;
  const brain = [[0,.011,-.081],[.194,.166,.221]];
  const crown = skin(`
    vec2 cell = uv*2.6 + .26*texture2D(ripple,uv*.62).rg;
    cell.x += .5*floor(cell.y);
    float scale = 1.-smoothstep(.25,.53,length(fract(cell)-.5));
    tone *= 1.+(.04-.14*scale)*smoothstep(.1,.55,local.y);
    ${cheeks(...brain)}
  `, { flush });
  // Leave room for the mouth under the front of the head, inside the beak.
  const skull = rounded(96,64, (x,y,z) => {
    const front = smooth(-.04,-.3,z), low = front*smooth(0,-.35,y);
    return [x*(1-.2*low),y+(Math.max(y,-.25)-y)*front,z*(1-.2*low)];
  });
  coat.push({mesh:ellipsoid(head,crown,...brain[0],...brain[1],skull),part:'body'});
  // A pale plate of horn covers the front of the snout, below the nostrils.
  const snout = [[0,-.015,-.19],[.139,.084,.139]];
  const muzzle = skin(`
    // Horn at the front, and skin again towards the corners of the mouth.
    float plate = smoothstep(.02,-.2,local.y-.12*abs(local.x))*smoothstep(.4,-.1,local.z);
    tone = mix(tone,vec3(1.,.91,.6)*(.86+.14*smoothstep(-.9,-.3,local.y)),plate);
    spots *= 1.-plate;
    ${cheeks(...snout)}
  `, { flush });
  ellipsoid(head,muzzle,...snout[0],...snout[1],sheet(bill,snout));
  // Pink and dark inside, with horn along the biting edge.
  const lining = ({width,length,point},z) => paint('#6b2733',`
    vec2 plan = abs(vec2(local.x,local.z-(${z.toFixed(3)})))/vec2(${width.toFixed(3)},${length.toFixed(3)});
    float lip = smoothstep(.92,.97,pow(pow(plan.x,${point.toFixed(2)})+pow(plan.y,${point.toFixed(2)}),${(1/point).toFixed(3)}));
    colour = lit(mix(pigment*smoothstep(0.,.7,plan.y),vec3(.9,.8,.52),lip));
  `);
  const flat = [[0,0,0],[1,1,1]];
  const roof = lining(upper,hinge.z);
  const top = ellipsoid(head,roof,0,0,0,1,1,1,sheet(palate,flat,true));
  const throat = ellipsoid(head,paint('#3a1019','colour = pigment;'),0,-.078,hinge.z-.028,.129,.062,.03);
  // The lower jaw turns at the corners of the mouth.
  const jaw = new THREE.Group();
  jaw.position.set(0,hinge.y,hinge.z);
  head.add(jaw);
  const joint = [[0,hinge.y,hinge.z],[1,1,1]];
  const shut = { value: 1 };
  const horn = paint('#ffeda9',`
    // The upper beak's shadow draws the line of the mouth.
    float rise = ${smile}*smoothstep(.1,1.5,abs(atan(local.x,-local.z)));
    float line = shut*smoothstep(-.041,-.033,local.y-rise);
    colour = lit(mix(pigment,vec3(.1,.13,.08),line));
  `,{ shut });
  ellipsoid(jaw,horn,0,0,0,1,1,1,sheet(chin,joint,true));
  const bed = lining(lower,0);
  ellipsoid(jaw,bed,0,0,0,1,1,1,sheet(floor,joint));
  ellipsoid(jaw,paint('#7d3843','colour = lit(pigment*(.6+.4*smoothstep(.6,-.8,local.z)));'),0,-.047,-.085,.056,.009,.078);
  for (const material of [crown,muzzle]) material.fragmentShader = 'uniform float flush;\n' + material.fragmentShader;
  horn.fragmentShader = 'uniform float shut;\n' + horn.fragmentShader;
  // An open mouth that turns up at the corners looks like laughing, so they drop
  // when the turtle is worn out.
  const sag = (material, [,y,z], [w,h,l]) => {
    material.uniforms.flush = flush;
    material.vertexShader = 'uniform float flush;\n' + material.vertexShader.replace('local = position;',`local = position;
      vec3 q = p*vec3(${[w,h,l].map(n => n.toFixed(3))})+vec3(0.,${y.toFixed(3)},${(z-hinge.z).toFixed(3)});
      p.y -= flush*${(2.9*smile/h).toFixed(4)}*smoothstep(.1,1.5,abs(atan(q.x,-q.z)))*smoothstep(.02,-.03,q.y)*smoothstep(-.13,-.06,q.y);`);
  };
  sag(muzzle,...snout);
  sag(roof,...flat);
  for (const material of [horn,bed]) sag(material,...joint);
  const eye = paint('#14252a', 'colour = pigment + .042*norm.y;');
  const brow = paint('#87b775', `
    float arch = smoothstep(.16,.76,local.y);
    colour = lit(mix(pigment*.68,vec3(.67,.77,.47),arch));
  `);
  wearing('skin',brow);
  const ridge = paint('#4d7d4d');
  const iris = paint('#e8ab50');
  const sparkle = paint('#fffef2','colour = pigment;');
  // Each lid is a cap that rolls down over the eye, with a dark edge.
  const brows = [];
  const cap = new THREE.SphereGeometry(1,24,12,0,Math.PI*2,0,Math.PI/2);
  const rim = new THREE.TorusGeometry(1,.07,6,32);
  const fins = [];
  const flex = { value: 0 };
  for (const side of [-1,1]) {
    const socket = new THREE.Group();
    socket.position.set(.133*side,.045,-.187);
    socket.rotation.y = -.7*side;
    head.add(socket);
    ellipsoid(socket,brow,0,.004,0,.079,.085,.041);
    ellipsoid(socket,dark,0,0,-.014,.064,.069,.035);
    ellipsoid(socket,iris,0,0,-.024,.057,.061,.034);
    ellipsoid(socket,eye,0,.003,-.031,.05,.054,.033);
    ellipsoid(socket,sparkle,-.014,.023,-.06,.013,.014,.007);
    ellipsoid(socket,sparkle,.015,-.009,-.063,.006,.006,.004);
    const lid = new THREE.Group();
    lid.position.set(0,.003,.002);
    lid.scale.set(.069,.071,.08);
    ellipsoid(lid,brow,0,0,0,1,1,1,cap);
    ellipsoid(lid,dark,0,0,0,1,1,1,rim).rotation.x = Math.PI/2;
    socket.add(lid);
    // A ridge above the eye. Its inner end lifts when the turtle is worn out.
    const frown = ellipsoid(socket,ridge,0,0,0,1,1,1);
    brows.push({lid,frown,side});
    ellipsoid(head,dark,.036*side,.006,-.299,.009,.008,.007);

    for (const rear of [false,true]) {
      // Long tapered paddles with a swept trailing edge. Bend their tips
      // separately from the shoulder so they trail through the power stroke.
      const fin = new THREE.Group();
      body.add(fin);
      fin.position.set(side*(rear ? .17 : .25),-.049,rear ? .30 : -.29);
      const geometry = rounded(48,32, (x,y,z) => {
        const t = (x+1)*.5;
        return [t, y*(1-.61*t), z*(1-.65*t) + (rear ? 1.15*t*t : 2.32*t*t-.58*t)];
      });
      const material = cover(`
        float t = local.x;
        float edge = (local.z - (${rear ? '1.15*t*t' : '2.32*t*t-.58*t'}))/(1.-.65*t);
        vec2 uv = vec2(t,edge*.27);
        float mottling = texture2D(ripple,uv*.48).b;
        vec3 top = mix(vec3(.22,.45,.31),vec3(.55,.74,.45),smoothstep(.37,.58,mottling));
        vec2 cell = uv*${rear ? '8.' : '6.'} + .32*texture2D(ripple,uv*.44).rg;
        cell.x += .5*floor(cell.y);
        float scale = 1.-smoothstep(.29,.5,length(fract(cell)-.5));
        top = mix(top,vec3(.14,.31,.21),.62*scale);
        top = mix(top,vec3(.88,.84,.5),smoothstep(.28,.82,edge));
        colour = lit(mix(vec3(.92,.85,.53),top,smoothstep(-.32,-.12,local.y)));
      `, { flex }, rear ? '' : 'p.y += p.x*p.x*flex;');
      wearing('skin',material);
      if (!rear) material.vertexShader = 'uniform float flex;\n' + material.vertexShader;
      const mesh = ellipsoid(fin,material,0,0,0,side*(rear ? .23 : .59),rear ? .043 : .065,rear ? .154 : .186,geometry);
      coat.push({mesh,part:rear ? 'back' : 'front'});
      fins.push({fin,side,rear});
    }
  }

  // For turtle-bodies.js: the groups that move, and what never shows while the mouth is shut and the eyes are open.
  const joints = {head,fins}, hidden = [top,throat,...jaw.children.slice(1),...brows.flatMap(({lid,frown}) => [...lid.children,frown])];
  const nose = new THREE.Vector3(), lips = new THREE.Vector3(), end = new THREE.Vector3();
  let phase, lastTime;
  // `mood` is the turtle's effort, and `friend` is the meeting with the divers.
  function pose(swim, time, greeting, breath = 0, mood, friend, caught) {
    // Slow the greeting without jumping to a different stroke on Swim.
    const slow = 1-.4*greeting, {stroke,look:worn} = mood;
    // Its eyes close a little as it nuzzles, because it likes it.
    const lids = Math.max(mood.lids,.62*(friend?.nuzzle ?? 0));
    // The sweep and the glide each have their own rate, so a tired turtle can
    // glide for longer. The flippers are still where one changes to the other.
    const rate = slow*(phase-Math.floor(phase)<gliding ? gliding/stroke.sweep : (1-gliding)/stroke.glide);
    phase = lastTime === undefined ? time*slow/strokeSeconds : phase+(time-lastTime)*rate;
    lastTime = time;
    const p = motion(swim,phase,greeting,time,mood,friend);
    body.rotation.set(p.pitch,p.yaw,p.roll+(swim.lean ?? 0));
    const exhale = breath < exhaleDuration ? Math.sin(Math.PI*breath/exhaleDuration) : 0;
    const inhale = breath > exhaleDuration && breath < 1
      ? Math.sin(Math.PI*(breath-exhaleDuration)/(1-exhaleDuration)) : 0;
    head.rotation.set(p.headPitch + .09*inhale - .04*exhale,p.headYaw,p.headRoll);
    head.position.x = p.headOut;
    head.position.y = .032+p.headLift;
    const gasp = worn*(.65+.35*Math.sin(time*gasping));
    flush.value = worn;
    for (const {lid,frown,side} of brows) {
      lid.visible = lids>.01;
      lid.rotation.x = 1-1.9*lids;
      // Level at first, then lower at the outside, which looks upset.
      lid.rotation.z = side*(.25-1.05*worn);
      frown.visible = worn>.01;
      frown.position.set(-.012*side,.05+.028*worn,-.02);
      frown.scale.set(.05,.009*worn+.001,.022);
      frown.rotation.z = -.42*side*worn;
    }
    jaw.rotation.x = -widest*gasp;
    shut.value = 1-Math.min(1,gasp*4);
    throat.visible = gasp>.02;
    if (swim.depth < 1) head.localToWorld(nose.set(0,.013,-.313));
    flex.value = p.flex/.065;
    for (const {fin,side,rear} of fins) {
      if (rear) trail(fin.rotation,p,side);
      else row(fin.rotation,p,side,side===friend?.flipper ? p.wave : 0,side===caught?.side ? caught.hold : 0);
    }
    return p.bob;
  }
  return { body, coat, flex, joints, hidden, pattern: shell.uniforms.pattern, pose, nose, get stroke() { return phase; },
    // A point near the end of a front flipper, for what gets caught on it.
    tip: side => fins.find(f=>!f.rear && f.side===side).fin.localToWorld(end.set(.43*side,0,.13)),
    // A little to one side, so bubbles don't cover its face when it looks back.
    mouth: side => head.localToWorld(lips.set(-.15*side,-.06,-.32)) };
}
