import * as THREE from 'three';

const period = 96;
const frequency = 2*Math.PI/period;
const random = Math.random;

// Distance runs along -Z. The camera and every lane share this local frame.
export function center(s) {
  return 6.8*Math.cos(frequency*s) + 1.65*Math.sin(2*frequency*s);
}

export function heading(s) {
  return Math.atan(frequency*(6.8*Math.sin(frequency*s) - 3.3*Math.cos(2*frequency*s)));
}

function trail(start) {
  const vertices = [], colors = [], indices = [];
  const palette = [0x90cc42, 0xe4b161, 0xf2c37b, 0xffd792, 0xffd792, 0xf2c37b, 0xe4b161, 0x90cc42];
  for (let i = 0; i <= 24; i++) {
    const s = start + i/2, angle = heading(s);
    const edge = 4.45 + .06*Math.sin(s*frequency*27);
    const widths = [-edge-.16,-edge,-4.22,-3.7,3.7,4.22,edge,edge+.16];
    widths.forEach((x, j) => {
      const k = vertices.length/3;
      vertices.push(center(s)+x*Math.cos(angle), 0, start-s-x*Math.sin(angle));
      colors.push(...new THREE.Color(palette[j]).toArray());
      if (i && j) indices.push(k-9,k-8,k, k-9,k,k-1);
    });
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors:true }));
}

const crown = new THREE.DodecahedronGeometry(1, 1);
const trunk = new THREE.CylinderGeometry(.55, 1, 1, 8);
const bud = new THREE.IcosahedronGeometry(1);
const leaf = new THREE.ConeGeometry(1, 1, 4);
const disk = new THREE.CircleGeometry(1, 14);
const foliage = new THREE.MeshLambertMaterial({flatShading:true});

// Store only matrices and colors for the repeated details of each section.
function planter(group) {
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
      const mesh = new THREE.InstancedMesh(shape, foliage, data.length);
      data.forEach(([matrix,color],i) => {
        mesh.setMatrixAt(i,matrix);
        mesh.setColorAt(i,color);
      });
      group.add(mesh);
    }
  }
  return {add,finish};
}

function tree(add,x,z,r) {
  const greens = random()<.5 ? [0x248554,0x44a942,0x86c638] : [0x197b59,0x369f58,0x61be54];
  add(disk,0x62ad3b,x+.32*r,-.018,z,r*1.42,r,1,0,-Math.PI/2);
  add(trunk,0x905130,x,1.23*r,z,.235*r,2.52*r,.235*r);
  for (let i=0; i<5; i++) {
    const a = i*2.51;
    const dx = Math.cos(a), dz = -Math.sin(a);
    add(trunk,0x85452a,x+.21*r*dx,.16*r,z+.21*r*dz,.14*r,.66*r,.14*r,.97,0,a);
    add(trunk,0x99502d,x+.39*r*dx,(1.6+i*.11)*r,z+.39*r*dz,.113*r,1.38*r,.113*r,-.68,0,a);
    const size = (.84+random()*.38)*r;
    add(crown,greens[i%2],x+dx*.77*r,(2.36+i*.16)*r,z+dz*.77*r,size,size*.94,size,0,0,a);
    add(crown,greens[2],x+dx*.88*r,(2.89+i*.16)*r,z+dz*.88*r,size*.69,size*.66,size*.7);
  }
  add(crown,greens[1],x,3.42*r,z,1.29*r,1.23*r,1.24*r);
  add(crown,greens[2],x-.24*r,3.98*r,z,1.04*r,.86*r,1.02*r);
}

function flower(add,x,z,color) {
  const h = .26+random()*.35, r = .066+random()*.042;
  const tilt = random()*.9-.45, y = h*Math.cos(tilt);
  add(trunk,0x348538,x,y/2,z,.018,h,.018,tilt);
  for (const side of [-1,1]) {
    add(bud,0x4caa32,x+side*.061,.13,z,.053,.14,.044,-side*.94);
  }
  x -= Math.sin(tilt)*h/2;
  const pitch = -.28-random()*.8;
  for (let i=0;i<6;i++) {
    const a = i*Math.PI/3;
    const dy = r*Math.cos(a);
    add(bud,color,x-r*Math.sin(a),y+dy*Math.cos(pitch),z+dy*Math.sin(pitch),
      r*.63,r,r*.4,a,pitch);
  }
  add(bud,0xffa315,x,y-.04*Math.sin(pitch),z+.04*Math.cos(pitch),r*.77,r*.77,r*.77);
}

function section(start) {
  const group = new THREE.Group();
  group.add(trail(start));
  const {add,finish} = planter(group);
  function place(offset) {
    const s = start+12*random(), a = heading(s);
    return [center(s)+offset*Math.cos(a),start-s-offset*Math.sin(a)];
  }
  for (const side of [-1,1]) {
    for (let i=0;i<7;i++) {
      const s = start+random()*12;
      const gap = i ? 12+random()*20 : 7.8+random()*1.6;
      tree(add,center(s)+side*gap,start-s,.86+random()*.89);
    }
    for (let i=0;i<95;i++) {
      const [x,z] = place(side*(4.64+random()*5));
      for (const sign of [-1,0,1]) {
        add(leaf,i%2 ? 0x67b338 : 0xa2d63d,x+sign*.07,.09,z,.046,.18+random()*.27,.055,-sign*.51);
      }
      if (i%4) continue;
      const color = [0xfffcdf,0xff5782,0xffca29,0xaf77ff][i/4%4];
      flower(add,x,z,color);
      flower(add,x+side*.28,z+.21,color);
    }
    for (let i=0;i<54;i++) {
      const [x,z] = place(side*(random()**.65*4.33));
      add(disk,i%3 ? 0xf2bf77 : 0xffe3a9,x,.004,z,.025+random()*.105,.047,1,0,-Math.PI/2);
    }
  }
  finish();
  return group;
}

export function landscape(scene) {
  const meadow = new THREE.Mesh(new THREE.PlaneGeometry(230,150),
    new THREE.MeshLambertMaterial({color:0x84cd45}));
  meadow.rotation.x = -Math.PI/2;
  meadow.position.set(0,-.025,-44);
  scene.add(meadow);
  const strips = Array.from({length:8},(_,i)=>section(i*12));
  scene.add(...strips);

  const hills = new THREE.Group();
  const {add,finish} = planter(hills);
  const clouds = [];
  const puff = new THREE.SphereGeometry(1,12,8);
  const white = new THREE.MeshLambertMaterial({color:0xfffeff});
  for (let i=-10;i<=10;i++) {
    add(crown,0x5fa4b3,i*14,-4,-68,21,13+random()*11,14);
    add(crown,0x4fb491,i*12,-3,-52,16,9+random()*7,11);
    add(crown,0x87cd51,i*10,-3,-41,12,5+random()*5,8);
    const cloud = new THREE.InstancedMesh(puff,white,5);
    const mesh = new THREE.Object3D();
    for (let j=-2;j<=2;j++) {
      mesh.position.set(j*2.2,0,0);
      mesh.scale.set(3,1.2+(2-Math.abs(j))*random()*1.55,2.2);
      mesh.updateMatrix();
      cloud.setMatrixAt(j+2,mesh.matrix);
    }
    cloud.position.set(i*16,9+random()*10,-43-random()*20);
    clouds.push(cloud);
    scene.add(cloud);
  }
  finish();
  scene.add(hills);
  return (distance,time=0) => {
    strips.forEach((strip,i) => {
      strip.position.z = (distance-i*12+72+period)%period-72;
    });
    clouds.forEach((cloud,i) => {
      cloud.position.x = (i*16+time*(i%2 ? .48 : .31))%336-168;
    });
  };
}
