import * as THREE from 'three';

const sphere = new THREE.SphereGeometry(1, 16, 12);
const stone = new THREE.DodecahedronGeometry(1);
const cone = new THREE.ConeGeometry(1, 1, 10);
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
    part(group, 0xff7011, 0, 0, 0, .22, .72, .22, cone).rotation.z = Math.PI;
    part(group, 0xff8420, 0, .33, 0, .22, .07, .22);
    for (const i of [-1, 0, 1]) {
      part(group, 0x2bbb37, i * .1, .5, 0, .074, .19, .074).rotation.z = -i * .56;
    }
    group.rotation.z = .36;
  } else if (kind === 'rock') {
    part(group, 0x726e80, -.08, .16, 0, .73, .54, .6, stone).rotation.set(.3, .6, -.2);
    part(group, 0x98909a, .37, .11, .32, .39, .32, .34, stone).rotation.y = .7;
    part(group, 0x57556a, -.46, .065, .39, .26, .17, .21, stone);
    part(group, 0x8fab51, -.17, .58, -.07, .36, .11, .32, stone).rotation.z = -.18;
  } else if (kind === 'mushroom') {
    part(group, 0xffe3ab, 0, .31, 0, .26, .38, .26);
    part(group, 0xffce91, 0, .51, 0, .55, .11, .55);
    part(group, 0xee241b, 0, .54, 0, .61, .46, .61, cap);
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5, b = i%2 ? .77 : 1.22;
      const r = i%2 ? .103 : .073;
      const dot = part(group, 0xfff9df, .61*Math.sin(b)*Math.sin(a),
        .54+.46*Math.cos(b), .61*Math.sin(b)*Math.cos(a), r, .027, r);
      dot.rotation.set(Math.atan(.46/.61*Math.tan(b)), a, 0, 'YXZ');
    }
    part(group, 0xfff9df, 0, .994, 0, .13, .034, .13);
  } else if (kind === 'hedgehog') {
    part(group, 0x633125, 0, .31, -.06, .54, .41, .43);
    for (let row = -1; row <= 1; row++) {
      for (let i = -4; i <= 4; i++) {
        const a = i*.36 + row*.13;
        part(group, (i+row)%2 ? 0x713a28 : 0x46212a,
          .49*Math.sin(a), .31+.37*Math.cos(a), row*.21-.08,
          .13, .35, .13, cone).rotation.set(row*.5-.26, 0, -a, 'ZXY');
      }
    }
    part(group, 0xffc18b, 0, .32, .3, .4, .32, .26);
    for (const s of [-1,1]) {
      part(group, 0xa65c40, s*.31, .54, .29, .11);
      part(group, 0x391e2a, s*.175, .395, .526, .054, .063, .05);
      part(group, 0xfffcef, s*.175-.014, .416, .57, .018);
      part(group, 0x85472f, s*.27, .083, .23, .115, .09, .16);
    }
    part(group, 0xffe2b4, 0, .26, .51, .21, .14, .13);
    part(group, 0x301d25, 0, .303, .635, .083);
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
    part(bee, 0xffbb09, 0, 0, 0, .28, .208, .206);
    for (const s of [-1,1]) {
      part(bee, 0x40202a, s*.108, 0, 0, .069, .204, .201);
      part(bee, 0x301628, s*.069, .012, .195, .029, .044, .03);
      const wing = pivot(bee, s*.044, .14, -.015);
      part(wing, 0xe1fcff, 0, .139, 0, .099, .19, .06);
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

export function rabbit() {
  const body = new THREE.Group();
  const legs = [], ears = [];
  part(body, 0xfff3e4, 0, .55, 0, .458, .48, .57);
  part(body, 0xfffcf7, 0, 1, -.22, .49, .44, .45);
  const tail = pivot(body, 0, .54, .53);
  part(tail, 0xffffff, 0, .04, .087, .208);
  for (let i = 0; i < 7; i++) {
    const a = 2*Math.PI*i/7;
    part(tail, 0xfffdf9, .133*Math.cos(a), .04+.133*Math.sin(a), .08, .103);
  }
  for (const side of [-1, 1]) {
    const ear = pivot(body, side*.18, 1.26, -.2);
    part(ear, 0xfffcf7, 0, .32, 0, .14, .45, .105);
    part(ear, 0xff91a8, 0, .34, .064, .083, .34, .055);
    ears.push(ear);
    part(body, 0x342130, side*.3, 1, -.56, .054, .08, .05);
    const leg = pivot(body, side*.322, .47, .15);
    part(leg, 0xffe9da, 0, -.064, .05, .205, .27, .26);
    part(leg, 0xfff6ed, 0, -.333, .09, .174, .136, .3);
    part(leg, 0xffb3ad, 0, -.347, .37, .088, .066, .03);
    const arm = pivot(body, side*.27, .54, -.3);
    part(arm, 0xfff6ec, 0, -.22, -.04, .129, .265, .15);
    legs.push({leg, arm});
  }
  function pose(time, phase, airborne) {
    tail.rotation.x = -.3 + .38*Math.sin(phase-.7) + .09*Math.sin(time*5);
    ears.forEach((ear, i) => {
      ear.rotation.z = (i ? -1 : 1)*(.23+.058*Math.sin(phase+i*.3)+airborne*.12);
      ear.rotation.x = .19+.16*Math.sin(phase-.8+i*.23)+airborne*.68+.065*Math.sin(time*4+i);
      const {leg, arm} = legs[i];
      leg.rotation.x = -.08-.48*Math.sin(phase)-.65*airborne;
      arm.rotation.x = .23+.45*Math.sin(phase)+.58*airborne;
    });
  }
  return { body, pose };
}
