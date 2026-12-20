import * as THREE from 'three';

export const crown = new THREE.DodecahedronGeometry(1, 1);
export const trunk = new THREE.CylinderGeometry(.55, 1, 1, 8);
export const bud = new THREE.IcosahedronGeometry(1);
export const leaf = new THREE.ConeGeometry(1, 1, 4);
export const disk = new THREE.CircleGeometry(1, 14);
const foliage = new THREE.MeshLambertMaterial({flatShading:true});

const leafMaterial = new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});

// Store only matrices and colors for the repeated details of each section.
export function planter(group, material = foliage) {
  const batches = new Map();
  const dummy = new THREE.Object3D();
  function add(shape, color, x,y,z, w,h,d, tilt=0, pitch=0, yaw=0) {
    dummy.position.set(x,y,z);
    dummy.scale.set(w,h,d);
    dummy.rotation.set(pitch,yaw,tilt,'YXZ');
    dummy.updateMatrix();
    if (!batches.has(shape)) batches.set(shape, []);
    batches.get(shape).push([dummy.matrix.clone(),new THREE.Color(color)]);
  }
  function finish() {
    for (const [shape, data] of batches) {
      const mesh = new THREE.InstancedMesh(shape, shape.attributes.color ? leafMaterial : material, data.length);
      data.forEach(([matrix,color],i) => {
        mesh.setMatrixAt(i,matrix);
        mesh.setColorAt(i,color);
      });
      group.add(mesh);
    }
  }
  return {add,finish};
}

// Face local +X. Keep the neck and head in one batch that pivots at the shoulder.
export function deerModel({fawn, walking} = {}) {
  const body = new THREE.Group(), neck = new THREE.Group();
  neck.position.set(.48,1.16,0);
  body.add(neck);
  const coat = fawn ? 0xe68b43 : 0xbc6436, cream = 0xffebc4, dark = 0x392426;
  // Smooth the foreground silhouette without changing the distant herds.
  const shape = walking ? new THREE.SphereGeometry(1,20,14) : crown;
  const material = walking ? new THREE.MeshLambertMaterial() : foliage;
  const {add,finish} = planter(body,material);
  if (!walking) add(disk,0x60a438,.08,-.014,0,1.12,.54,1,0,-Math.PI/2);
  if (walking) {
    // A warm flank fading into a darker saddle along the spine.
    const flank = shape.clone();
    const colors = [];
    for (let i=0; i<flank.attributes.position.count; i++) {
      const y = flank.attributes.position.getY(i);
      const tint = new THREE.Color(0xe69854).lerp(new THREE.Color(0xab502d),
        THREE.MathUtils.smoothstep(y,-.8,.95));
      colors.push(tint.r,tint.g,tint.b);
    }
    flank.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    const torso = new THREE.Mesh(flank,new THREE.MeshLambertMaterial({vertexColors:true}));
    torso.scale.set(.88,.46,.39);
    torso.position.y = 1.09;
    body.add(torso);
    add(shape,coat,.51,1.1,0,.35,.397,.324);
  } else add(shape,coat,0,1.09,0,.88,.46,.39);
  add(shape,cream,0,.91,0,.67,.31,.34);
  let tail;
  if (walking) {
    tail = new THREE.Group();
    tail.position.set(-.74,1.2,0);
    body.add(tail);
    const tuft = planter(tail,material);
    tuft.add(shape,cream,-.12,.09,0,.21,.11,.13,-.65);
    tuft.finish();
  } else add(shape,cream,-.86,1.29,0,.21,.11,.13,-.65);
  for (const side of [-1,1]) {
    if (!walking) for (const end of [-1,1]) {
      const leg = end*.51+side*.08;
      add(shape,coat,leg,.84,side*.2,.17,.4,.14);
      add(trunk,0x974729,leg,.4,side*.2,.065,.69,.065,Math.PI);
      add(shape,dark,leg+.02,.07,side*.2,.09,.09,.08);
    }
    if (fawn) for (const [u,v,w] of [[-.57,1.2,.28],[-.35,1.32,.3],[-.18,1.16,.38],[.06,1.3,.34]]) {
      add(shape,cream,u,v,side*w,.077,.069,.045);
    }
  }
  finish();

  const throat = planter(neck,material);
  throat.add(shape,coat,.42,0,0,.65,.24,.23);
  throat.add(shape,cream,.46,-.137,0,.49,.13,.17);
  throat.finish();
  const skull = new THREE.Group();
  skull.position.x = .94;
  neck.add(skull);
  const head = planter(skull,material);
  function detail(color,u,v,w,a,b,c,angle=0,pitch=0) {
    head.add(shape,color,u,v,w,a,b,c,angle,pitch);
  }
  detail(coat,0,0,0,.36,.34,.31);
  detail(cream,.27,-.105,0,.25,.17,.21);
  detail(dark,.476,-.065,0,.09,.085,.13);
  for (const side of [-1,1]) {
    detail(coat,-.14,.39,side*.23,.125,.31,.095,.52,side*.58);
    detail(0xf6aa89,-.066,.41,side*.25,.069,.216,.072,.52,side*.58);
    detail(dark,.128,.037,side*.275,.073,.096,.055);
    detail(0xffffff,.15,.077,side*.319,.023,.025,.018);
  }
  head.finish();
  return { body, neck, skull, tail };
}
