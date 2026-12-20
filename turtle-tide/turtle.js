import * as THREE from 'three';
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
    c.beginPath();
    for (const [u,v] of points) c.lineTo(u,v);
    c.closePath();
    c.fillStyle = g;
    c.fill();
    for (const [width,col] of [[.045,'#c3bc64'],[.026,'#374f31']]) {
      c.lineWidth = width;
      c.strokeStyle = col;
      c.stroke();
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
  const paint = (hex, shader = 'colour = lit(pigment);') =>
    solid(shader, { pigment: { value: new THREE.Color(hex).convertLinearToSRGB() } });
  const skin = paint('#78af78', `
    vec2 uv = local.xz + vec2(.21,.76)*local.y;
    float freckle = texture2D(ripple,uv*.48).b;
    float spots = smoothstep(.48,.56,freckle)*smoothstep(-.46,.09,local.y);
    vec3 tone = mix(vec3(1.,.92,.64),pigment,smoothstep(-.35,-.18,local.y+.06*freckle));
    colour = lit(mix(tone,vec3(.205,.42,.28),spots*.77));
  `);
  const cream = paint('#ffeda9');
  const dark = paint('#263c32');
  const shell = solid(`
    vec2 uv = vec2(local.x/(1.-.23*local.z),local.z)*.495+.5;
    vec3 plate = texture2D(pattern,uv).rgb;
    colour = lit(mix(vec3(.97,.88,.58),plate,smoothstep(.03,.22,local.y)));
  `, { pattern: { value: carapace() } });
  const dome = deform(new THREE.SphereGeometry(1,80,48), (x,y,z) =>
    [x*(1-.23*z), y < 0 ? y*.48 : y*(1-.16*z), z]);
  ellipsoid(body, shell,0,0,0,.394,.239,.55,dome);
  ellipsoid(body, cream,0,-.06,0,.345,.099,.468);
  ellipsoid(body, skin,0,-.033,-.49,.149,.122,.26);
  const head = new THREE.Group();
  head.position.set(0,.032,-.61);
  body.add(head);
  ellipsoid(head,skin,0,.011,-.081,.194,.166,.221);
  ellipsoid(head,cream,0,-.065,-.194,.137,.066,.126);
  ellipsoid(head,skin,0,-.015,-.19,.139,.084,.139);
  const eye = paint('#14252a', 'colour = pigment + .042*norm.y;');
  const iris = paint('#e8ab50');
  const sparkle = paint('#fffef2','colour = pigment;');
  const mouth = new THREE.CatmullRomCurve3(Array.from({length:13},(_,i) => {
    const a = (i-6)*.21;
    return new THREE.Vector3(.122*Math.sin(a),-.056+.018*a*a,-.194-.124*Math.cos(a));
  }));
  head.add(new THREE.Mesh(new THREE.TubeGeometry(mouth,24,.005,6),dark));

  const fins = [];
  for (const side of [-1,1]) {
    const socket = new THREE.Group();
    socket.position.set(.133*side,.045,-.187);
    socket.rotation.y = -.7*side;
    head.add(socket);
    ellipsoid(socket,skin,0,.004,0,.079,.085,.041);
    ellipsoid(socket,dark,0,0,-.014,.064,.069,.035);
    ellipsoid(socket,iris,0,0,-.024,.057,.061,.034);
    ellipsoid(socket,eye,0,.003,-.031,.05,.054,.033);
    ellipsoid(socket,sparkle,-.014,.023,-.06,.013,.014,.007);
    ellipsoid(socket,sparkle,.015,-.009,-.063,.006,.006,.004);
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
        vec2 uv = vec2(local.x,local.z*.27);
        float mottling = texture2D(ripple,uv*.48).b;
        vec3 top = mix(vec3(.22,.45,.31),vec3(.55,.74,.45),smoothstep(.37,.58,mottling));
        colour = lit(mix(vec3(.92,.85,.53),top,smoothstep(-.32,-.12,local.y)));
      `, {}, rear ? '' : 'p.y += p.x*p.x*1.38*sin(time*3.35 - 2.8*p.x);');
      ellipsoid(fin,material,0,0,0,side*(rear ? .23 : .59),rear ? .043 : .065,rear ? .154 : .186,geometry);
      fins.push({fin,side,rear});
    }
  }

  const nose = new THREE.Vector3();
  function pose(swim, time, greeting) {
    const phase = time*3.35;
    const beat = .5-.5*Math.cos(phase);
    const sweep = smooth(.08,.95,beat);
    const turn = swim.turn;
    const lift = smooth(.9,0,swim.depth);
    body.rotation.set(swim.pitch + .034*Math.sin(phase-.6) + .045*greeting,
      -swim.yaw - .22*turn + greeting*2.48, -.32*turn + .025*Math.sin(phase));
    head.rotation.y = -.28*turn + greeting*(.43+.19*Math.sin(time*1.55));
    head.rotation.x = .08 + .27*lift + .054*Math.sin(phase-.9);
    head.rotation.z = greeting*.105*Math.sin(time*1.55);
    if (swim.depth < 1) head.localToWorld(nose.set(0,.013,-.313));
    for (const {fin,side,rear} of fins) {
      if (rear) {
        fin.rotation.y = -side*.46 + .23*turn;
        fin.rotation.x = -.13 + .12*Math.sin(phase-1.2) - swim.pitch;
      } else {
        fin.rotation.order = 'YZX';
        fin.rotation.y = side*(-.58*sweep + .28 - .08*side*turn);
        fin.rotation.z = side*(.38*Math.sin(phase+.46)*(1-.75*sweep) - .16*sweep)
          + turn*.13;
        fin.rotation.x = -.2 + .3*Math.sin(phase);
      }
    }
  }
  return { body, pose, nose };
}
