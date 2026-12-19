import { rabbitMotion } from './rabbit-motion.js';
import * as THREE from 'three';

const sphere = new THREE.SphereGeometry(1, 16, 12);
const stone = new THREE.DodecahedronGeometry(1);
const small = new THREE.SphereGeometry(1, 10, 7);
const detailMaterial = new THREE.MeshLambertMaterial();

function profile(points) {
  return new THREE.LatheGeometry(points.map(([r,y]) => new THREE.Vector2(r,y)), 20);
}

const root = profile([[0,-.41],[.041,-.34],[.146,-.05],[.205,.15],
  [.212,.24],[.194,.305],[.145,.347],[.07,.36],[0,.35]]);
const stem = profile([[0,0],[.203,0],[.244,.057],[.25,.14],[.192,.32],
  [.178,.43],[.24,.53],[0,.54]]);
const quill = new THREE.ConeGeometry(1,1,7);

// Batch repeated accents on each pooled model.
function details(parent, shape, count) {
  const mesh = new THREE.InstancedMesh(shape, detailMaterial, count);
  parent.add(mesh);
  const item = new THREE.Object3D();
  let index = 0;
  return (color,x,y,z,w,h,d,rotation) => {
    item.position.set(x,y,z);
    item.scale.set(w,h,d);
    item.rotation.copy(rotation);
    item.updateMatrix();
    mesh.setMatrixAt(index,item.matrix);
    mesh.setColorAt(index++,new THREE.Color(color));
  };
}
const materials = new Map();

function part(parent, color, x, y, z, w, h = w, d = w, shape = sphere) {
  if (!materials.has(color)) materials.set(color, new THREE.MeshLambertMaterial({ color }));
  const mesh = new THREE.Mesh(shape, materials.get(color));
  mesh.position.set(x, y, z);
  mesh.scale.set(w, h, d);
  parent.add(mesh);
  return mesh;
}

export function shadow(radius) {
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(radius, 24),
    new THREE.MeshBasicMaterial({ color: 0x365519, transparent: true, opacity: .24 }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = .014;
  return mesh;
}


export const sizes = {
  carrot: [.3, .36], rock: [.68, .56], mushroom: [.55, .9],
  hedgehog: [.59, .7], bees: [.96, .35]
};

export function entity(kind) {
  const group = new THREE.Group();
  if (kind === 'carrot') {
    part(group, 0xff7912, 0,0,0, 1,1,1, root);
    const accent = details(group,small,14);
    // Shallow root creases wrap around the spinning carrot.
    for (let i=0;i<5;i++) {
      const a = i*2.4, y = .21-i*.091;
      const r = [.207,.193,.166,.138,.105][i];
      accent(0xda4a09,r*Math.sin(a),y,r*Math.cos(a),r*.54,.014,.014,
        new THREE.Euler(0,a,.09,'YXZ'));
    }
    for (let i=-1;i<=1;i++) {
      const a = i*2.094, tilt = i ? .63 : .34;
      const dx = Math.sin(a), dz = Math.cos(a);
      const green = [0x35b836,0x76d522,0x18a945][i+1];
      accent(green,.11*dx,.51,.11*dz,.078,.216,.045,new THREE.Euler(tilt,a,0,'YXZ'));
      for (const side of [-1,1]) {
        accent(green,.11*dx+side*.057*dz,.531,.11*dz-side*.057*dx,
          .048,.113,.039,new THREE.Euler(tilt,a,-side*.69,'YXZ'));
      }
    }
    group.rotation.z = .36;
  } else if (kind === 'rock') {
    part(group, 0x726e80, -.08, .16, 0, .73, .54, .6, stone).rotation.set(.3, .6, -.2);
    part(group, 0x98909a, .37, .11, .32, .39, .32, .34, stone).rotation.y = .7;
    part(group, 0x57556a, -.46, .065, .39, .26, .17, .21, stone);
    part(group, 0x8fab51, -.17, .58, -.07, .36, .11, .32, stone).rotation.z = -.18;
  } else if (kind === 'mushroom') {
    part(group, 0xffe8bd, 0,0,0, 1,1,1, stem);
    part(group, 0xffce91, 0,.527,0, .598,.088,.598);
    const gill = details(group,small,24);
    for (let i=0;i<24;i++) {
      const a = i*Math.PI/12;
      gill(0xffeabe,.385*Math.sin(a),.464,.385*Math.cos(a),
        .034,.028,.2,new THREE.Euler(-.2,a,0,'YXZ'));
    }
    part(group, 0xff4926, 0,.55,0, .614,.051,.614);
    part(group, 0xee241b, 0, .54, 0, .61, .46, .61, cap);
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5, b = i%2 ? .77 : 1.22;
      const r = i%2 ? .115 : .068+.017*Math.sin(a*2);
      const dot = part(group, 0xfff9df, .61*Math.sin(b)*Math.sin(a),
        .54+.46*Math.cos(b), .61*Math.sin(b)*Math.cos(a), r, .027, r);
      dot.rotation.set(Math.atan(.46/.61*Math.tan(b)), a, 0, 'YXZ');
    }
    part(group, 0xfff9df, 0, .994, 0, .13, .034, .13);
  } else if (kind === 'hedgehog') {
    part(group, 0x633125, 0, .31, -.06, .54, .41, .43);
    const spine = details(group,quill,55);
    for (let row=-2;row<=2;row++) {
      for (let i=-5;i<=5;i++) {
        const a = i*.306+(row%2)*.13;
        const width = 1-.054*row*row;
        const shade = [0x54252a,0x954a27,0x703423,0xc68245][(i+row+8)%4];
        spine(shade,.524*width*Math.sin(a),.31+.411*width*Math.cos(a),row*.151-.074,
          .099,.29+.058*Math.cos(i*4+row),.105,new THREE.Euler(row*.32-.32,0,-a,'ZXY'));
      }
    }
    part(group, 0xffc18b, 0, .32, .3, .4, .32, .26);
    for (const s of [-1,1]) {
      part(group, 0xa65c40, s*.31, .54, .29, .11);
      part(group, 0xffac87, s*.31,.55,.363, .073,.071,.038);
      part(group, 0xffdfaf, s*.154,.377,.472, .167,.163,.085);
      part(group, 0x391e2a, s*.175,.395,.544, .059,.069,.05);
      part(group, 0xfffcef, s*.175-.014, .416, .59, .018);
      part(group, 0x85472f, s*.27, .083, .23, .115, .09, .16);
    }
    part(group, 0xffe2b4, 0, .26, .51, .21, .14, .13);
    part(group, 0x301d25, 0,.31,.635, .094,.073,.079);
  } else {
    swarm(group);
  }
  return group;
}

const cap = new THREE.SphereGeometry(1, 24, 10, 0, 2*Math.PI, 0, Math.PI/2);
function pivot(parent, x, y, z) {
  const joint = new THREE.Group();
  joint.position.set(x, y, z);
  parent.add(joint);
  return joint;
}

function swarm(group) {
  const bees = [-1,0,1].map(i => {
    const bee = pivot(group, i*.63, 0, i*.14);
    bee.rotation.y = -i*.36;
    part(bee, 0xffbe05, 0,0,0, .296,.205,.202);
    part(bee, 0xffd12c, 0,.005,.143, .152,.153,.102);
    const detail = details(bee,small,8);
    for (const s of [-1,1]) {
      part(bee, 0x3f2228, s*.147,0,0, .067,.19,.189);
      detail(0x301628,s*.071,.021,.23,.036,.052,.029,new THREE.Euler());
      detail(0xffffff,s*.071-.009,.04,.255,.011,.014,.009,new THREE.Euler());
      detail(0x462331,s*.079,.18,.149,.012,.102,.012,new THREE.Euler(.23,0,-s*.43));
      detail(0x462331,s*.12,.268,.17,.026,.026,.026,new THREE.Euler());
      const wing = pivot(bee, s*.044, .14, -.015);
      part(wing, 0xd9faff, 0,.15,0, .096,.206,.037);
      part(wing, 0xa9eaff, 0,.102,-.072, .078,.15,.032).rotation.x = -.59;
      wing.userData.side = s;
    }
    return bee;
  });
  group.userData.buzz = time => bees.forEach((bee, i) => {
    bee.position.y = (i === 1 ? .14 : -.06) + .074*Math.sin(time*8+i*2);
    bee.rotation.z = .15*Math.cos(time*7+i);
    for (const wing of bee.children) {
      const side = wing.userData.side;
      if (side) wing.rotation.z = -side*(.9+.6*Math.sin(time*68+i));
    }
  });
}

// Grow tapered locks in the joint's local frame so they follow every hop.
// Surface normals keep the coat softly lit across the individual triangles.
const plush = new THREE.MeshLambertMaterial({ vertexColors:true, side:THREE.DoubleSide });
function coat(parent, color, x,y,z, w,h,d, count, length, taper=0) {
  // Narrow the shoulders and fit the fur to the same pear-shaped surface.
  const shape = taper ? sphere.clone() : sphere;
  if (taper) {
    const points = shape.attributes.position;
    for (let i=0;i<points.count;i++) {
      points.setX(i,points.getX(i)*(1-taper*points.getY(i)));
    }
    shape.computeVertexNormals();
  }
  part(parent, color, x,y,z, w,h,d, shape);
  const positions = [], normals = [], colors = [];
  const base = new THREE.Color(color);
  for (let i=0; i<count; i++) {
    const v = 1-2*(i+Math.random())/count;
    const angle = i*2.4 + Math.random()*.35;
    const radius = Math.sqrt(1-v*v);
    const u = radius*Math.cos(angle), t = radius*Math.sin(angle);
    const width = 1-taper*v;
    const normal = new THREE.Vector3(u/(w*width),(v+taper*u*u/width)/h,t/d).normalize();
    const root = new THREE.Vector3(w*u*width,h*v,d*t).addScaledVector(normal,-.006);
    const across = new THREE.Vector3(t,0,-u).normalize();
    const down = across.clone().cross(normal);
    const size = length*(.55+.6*Math.random());
    const tip = root.clone().addScaledVector(normal,size*.61)
      .addScaledVector(down,size).addScaledVector(across,size*(Math.random()-.5));
    const tint = .84+.14*Math.random();
    for (const side of [1,-1,0]) {
      const point = side ? root.clone().addScaledVector(across,side*size*.46) : tip;
      positions.push(...point.toArray());
      normals.push(...normal.toArray());
      colors.push(...base.clone().multiplyScalar(side ? tint : 1.1).toArray());
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  const fur = new THREE.Mesh(geometry,plush);
  fur.position.set(x,y,z);
  parent.add(fur);
}

function starRing() {
  const ring = new THREE.Group();
  const shape = new THREE.Shape();
  for (let i=0; i<10; i++) {
    const a = i*Math.PI/5, r = i%2 ? .061 : .135;
    const x = r*Math.sin(a), y = r*Math.cos(a);
    if (i) shape.lineTo(x,y);
    else shape.moveTo(x,y);
  }
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth:.018, bevelThickness:.009, bevelSize:.009, bevelSegments:1
  });
  const gold = new THREE.MeshStandardMaterial({color:0xffba10, emissive:0xff9500, emissiveIntensity:.48});
  for (let i=0; i<3; i++) ring.add(new THREE.Mesh(geometry,gold));
  return ring;
}

export function rabbit() {
  const body = new THREE.Group();
  const legs = [], ears = [], eyes = [];
  const stars = starRing();
  const ink = 0x392033;
  const torso = pivot(body, 0,0,0);
  coat(torso, 0xf9e6d5, 0,.56,0, .515,.5,.62, 3200,.06,.2);
  const head = pivot(torso, 0,1.035,-.22);
  head.scale.setScalar(.91);
  coat(head, 0xfff8ef, 0,0,0, .49,.44,.45, 2800,.052);
  part(head, 0xd76779, 0,-.042,-.478, .064,.042,.042);
  const smile = new THREE.TorusGeometry(.093,.017,6,16,Math.PI*.84);
  part(head, ink, 0,-.063,-.452, 1,1,1,smile).rotation.z = Math.PI*1.08;
  const tail = pivot(torso, 0, .54, .58);
  coat(tail, 0xffffff, 0,.04,.087, .213,.218,.21, 1250,.07);
  for (const side of [-1, 1]) {
    coat(head, 0xfff8ef, side*.365,-.096,.04, .15,.144,.21, 420,.059);
    const ear = pivot(torso, side*.165, 1.26, -.2);
    coat(ear, 0xfffcf7, 0,.32,0, .14,.45,.105, 900,.028);
    part(ear, 0xff91a8, 0, .34, .064, .083, .34, .055);
    ears.push(ear);
    part(ear, 0xff91a8, 0, .34, -.064, .083, .34, .055);
    const eye = pivot(head,side*.203,.046,-.416);
    part(eye, ink, 0,0,0, .061,.087,.052);
    part(eye, 0xffffff, .014,.032,-.045, .021);
    eyes.push(eye);
    part(head, 0xff9a9f, side*.28,-.086,-.368, .085,.043,.027).rotation.y = -side*.59;
    const leg = pivot(body, side*.35, .47, .15);
    coat(leg, 0xffe9da, 0,-.064,.05, .23,.294,.287, 860,.044);
    part(leg, 0xfff6ed, 0, -.333, .09, .174, .136, .3);
    part(leg, 0xffb3ad, 0, -.347, .37, .088, .066, .03);
    const arm = pivot(torso, side*.27, .54, -.3);
    part(arm, 0xfff6ec, 0, -.22, -.04, .129, .265, .15);
    legs.push({leg, arm});
  }
  function pose(time, phase, airborne, greeting = 0) {
    stars.visible = false;
    torso.position.y = 0;
    torso.rotation.set(0,0,0);
    body.rotation.y = (Math.PI-.18)*greeting;
    head.rotation.set(.38*greeting,.18*greeting,(.14+.06*Math.sin(time*3))*greeting);
    const wink = THREE.MathUtils.smoothstep(Math.cos(time*2-2),.86,.98);
    eyes[0].scale.y = 1;
    eyes[1].scale.y = 1-.87*wink*greeting;
    tail.rotation.x = -.3 + .38*Math.sin(phase-.7) + .09*Math.sin(time*5);
    ears.forEach((ear, i) => {
      const flick = Math.sin(time*(i ? 2.7 : 3.2)+i*2);
      ear.rotation.z = (i ? -1 : 1)*(.23+.058*Math.sin(phase+i*.55)+airborne*.12+.064*flick);
      ear.rotation.x = .19+.16*Math.sin(phase-.8+i*.42)+airborne*.68+.085*flick;
      const {leg, arm} = legs[i];
      leg.rotation.z = 0;
      leg.rotation.x = -.08-.48*Math.sin(phase)-.65*airborne;
      arm.rotation.z = i ? -.23*greeting : -(2.36+.32*Math.sin(time*9))*greeting;
      arm.rotation.x = .23+.45*Math.sin(phase)+.58*airborne;
    });
  }
  const motion = rabbitMotion({body, torso, head, tail, ears, eyes, legs, stars});
  return { body, pose, stars, ...motion };
}
