import { exhaleDuration } from './air.js';
import * as THREE from 'three';
import { gliding, motion, strokeSeconds } from './motion.js';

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

function deform(geometry, shape) {
  const p = geometry.attributes.position;
  for (let i=0; i<p.count; i++) p.setXYZ(i,...shape(p.getX(i),p.getY(i),p.getZ(i)));
  geometry.computeVertexNormals();
  return geometry;
}

const gasping = 6.2; // How fast its mouth opens and closes, in radians a second: about a breath a second.

export function turtle(scene, solid) {
  const body = new THREE.Group();
  body.rotation.order = 'YXZ';
  scene.add(body);
  const sphere = new THREE.SphereGeometry(1,40,28);
  function ellipsoid(parent, material, x,y,z, w,h,l, geometry = sphere) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x,y,z);
    mesh.scale.set(w,h,l);
    parent.add(mesh);
    return mesh;
  }
  const paint = (hex, shader = 'colour = lit(pigment);', extra = {}) =>
    solid(shader, { ...extra, pigment: { value: new THREE.Color(hex).convertLinearToSRGB() } });
  const skin = (detail = '', extra) => paint('#78af78', `
    vec2 uv = local.xz + vec2(.21,.76)*local.y;
    float freckle = texture2D(ripple,uv*.48).b;
    float spots = smoothstep(.48,.56,freckle)*smoothstep(-.46,.09,local.y);
    vec3 tone = mix(vec3(1.,.92,.64),pigment,smoothstep(-.35,-.18,local.y+.06*freckle));
    ${detail}
    colour = lit(mix(tone,vec3(.205,.42,.28),spots*.77));
  `, extra);
  const cream = paint('#ffeda9');
  const dark = paint('#263c32');
  const shell = solid(`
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
  const dome = deform(new THREE.SphereGeometry(1,80,48), (x,y,z) =>
    [x*(1-.23*z), y < 0 ? y*.48 : y*(1-.16*z), z]);
  ellipsoid(body, shell,0,0,0,.394,.239,.55,dome);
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
  const crown = skin(`
    vec2 cell = uv*2.6 + .26*texture2D(ripple,uv*.62).rg;
    cell.x += .5*floor(cell.y);
    float scale = 1.-smoothstep(.25,.53,length(fract(cell)-.5));
    tone *= 1.+(.04-.14*scale)*smoothstep(.1,.55,local.y);
    ${cheeks([0,.011,-.081],[.194,.166,.221])}
  `, { flush });
  ellipsoid(head,crown,0,.011,-.081,.194,.166,.221);
  const muzzle = skin(cheeks([0,-.015,-.19],[.139,.084,.139]), { flush });
  ellipsoid(head,muzzle,0,-.015,-.19,.139,.084,.139);
  // The chin turns about the back of the jaw, and opens on a dark mouth.
  const jaw = new THREE.Group();
  jaw.position.set(0,-.05,-.09);
  head.add(jaw);
  const chin = paint('#ffeda9',`
    vec3 tone = pigment;
    float spots = 0.;
    ${cheeks([0,-.065,-.194],[.137,.066,.126])}
    colour = lit(tone);
  `,{ flush });
  ellipsoid(jaw,chin,0,-.015,-.104,.137,.066,.126);
  for (const material of [crown,muzzle,chin]) material.fragmentShader = 'uniform float flush;\n' + material.fragmentShader;
  const eye = paint('#14252a', 'colour = pigment + .042*norm.y;');
  const brow = paint('#87b775', `
    float arch = smoothstep(.16,.76,local.y);
    colour = lit(mix(pigment*.68,vec3(.67,.77,.47),arch));
  `);
  const ridge = paint('#4d7d4d');
  const iris = paint('#e8ab50');
  const sparkle = paint('#fffef2','colour = pigment;');
  const mouth = new THREE.CatmullRomCurve3(Array.from({length:13},(_,i) => {
    const a = (i-6)*.21;
    return new THREE.Vector3(.122*Math.sin(a),-.056+.018*a*a,-.194-.124*Math.cos(a));
  }));
  const lip = new THREE.Mesh(new THREE.TubeGeometry(mouth,24,.005,6).translate(0,.056,0),dark);
  lip.position.y = -.056;
  head.add(lip);
  const gape = new THREE.Group();
  gape.position.set(0,-.086,-.252);
  head.add(gape);
  ellipsoid(gape,dark,0,0,.004,.078,.069,.09);
  ellipsoid(gape,paint('#5a1f2b','colour = pigment*(.75-.35*local.y);'),0,-.001,0,.068,.06,.093);
  ellipsoid(gape,paint('#d9717c','colour = lit(pigment);'),0,-.032,-.028,.042,.019,.057);

  // Each lid is a cap that rolls down over the eye, with a dark edge.
  const lids = [], frowns = [];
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
    lids.push({lid,side});
    // A ridge above the eye. Its inner end lifts when the turtle is worn out.
    const frown = ellipsoid(socket,ridge,0,0,0,1,1,1);
    frowns.push({frown,side});
    ellipsoid(head,dark,.043*side,.013,-.313,.009,.007,.009);

    for (const rear of [false,true]) {
      // Long tapered paddles with a swept trailing edge. Bend their tips
      // separately from the shoulder so they trail through the power stroke.
      const fin = new THREE.Group();
      body.add(fin);
      fin.position.set(side*(rear ? .17 : .25),-.049,rear ? .30 : -.29);
      const geometry = deform(new THREE.SphereGeometry(1,48,32), (x,y,z) => {
        const t = (x+1)*.5;
        return [t, y*(1-.61*t), z*(1-.65*t) + (rear ? 1.15*t*t : 2.32*t*t-.58*t)];
      });
      const material = solid(`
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
      if (!rear) material.vertexShader = 'uniform float flex;\n' + material.vertexShader;
      ellipsoid(fin,material,0,0,0,side*(rear ? .23 : .59),rear ? .043 : .065,rear ? .154 : .186,geometry);
      fins.push({fin,side,rear});
    }
  }

  const nose = new THREE.Vector3(), lips = new THREE.Vector3();
  let phase, lastTime;
  // `mood` is the turtle's effort. Without it, every stroke is a normal one.
  function pose(swim, time, greeting, breath = 0, mood) {
    // Slow the greeting without jumping to a different stroke on Swim.
    const slow = 1-.4*greeting, stroke = mood?.stroke;
    // The sweep and the glide each have their own rate, so a tired turtle can
    // glide for longer. The flippers are still where one changes to the other.
    const rate = slow*(!stroke ? 1/strokeSeconds
      : phase-Math.floor(phase)<gliding ? gliding/stroke.sweep : (1-gliding)/stroke.glide);
    phase = lastTime === undefined ? time*slow/strokeSeconds : phase+(time-lastTime)*rate;
    lastTime = time;
    const p = motion(swim,phase,greeting,time,mood);
    body.rotation.set(p.pitch,p.yaw,p.roll);
    const exhale = breath < exhaleDuration ? Math.sin(Math.PI*breath/exhaleDuration) : 0;
    const inhale = breath > exhaleDuration && breath < 1
      ? Math.sin(Math.PI*(breath-exhaleDuration)/(1-exhaleDuration)) : 0;
    head.rotation.set(p.headPitch + .09*inhale - .04*exhale,p.headYaw,p.headRoll);
    head.position.x = p.headOut;
    head.position.y = .032+p.headLift;
    const worn = mood?.look ?? 0, gasp = worn*(.8+.2*Math.sin(time*gasping));
    flush.value = worn;
    for (const {lid,side} of lids) {
      lid.visible = mood?.lids>.01;
      lid.rotation.x = 1-1.9*(mood?.lids ?? 0);
      // Level at first, then lower at the outside, which looks upset.
      lid.rotation.z = side*(.25-1.05*worn);
    }
    for (const {frown,side} of frowns) {
      frown.visible = worn>.01;
      frown.position.set(-.012*side,.05+.028*worn,-.02);
      frown.scale.set(.05,.009*worn+.001,.022);
      frown.rotation.z = -.42*side*worn;
    }
    jaw.rotation.x = -.5*gasp;
    lip.scale.set(1-.3*worn,1-1.9*worn,1-.03*worn);
    gape.visible = gasp>.02;
    gape.scale.set(.6+.4*gasp,Math.max(.01,gasp),.75+.25*gasp);
    gape.position.y = -.062-.042*gasp;
    if (swim.depth < 1) head.localToWorld(nose.set(0,.013,-.313));
    flex.value = p.flex/.065;
    for (const {fin,side,rear} of fins) {
      if (rear) {
        fin.rotation.set(p.rudder + side*.21*p.steer, -side*.46 + .29*p.steer, -.16*p.steer);
      } else {
        fin.rotation.set(p.twist, side*p.sweep - .12*p.steer,
          side*p.elevation + .14*p.steer, 'YZX');
      }
    }
    return p.bob;
  }
  return { body, pose, nose, get stroke() { return phase; },
    // A little to one side, so bubbles don't cover its face when it looks back.
    mouth: side => head.localToWorld(lips.set(-.15*side,-.06,-.32)) };
}
