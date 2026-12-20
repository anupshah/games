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

// Build one leafy crown and reuse it on every branch near the trail.
function leafyCrown() {
  const positions = [], normals = [], colors = [], indices = [];
  const shade = new THREE.Color(0x208054), sun = new THREE.Color(0x99d83f);
  const mid = new THREE.Color(0x44b542);
  const count = 240;
  for (let i=0;i<count;i++) {
    // A golden-angle spiral distributes leaves evenly around the crown.
    const y = 2*(i+.5)/count-1, angle = i*2.4;
    const radius = Math.sqrt(1-y*y);
    const outward = new THREE.Vector3(radius*Math.cos(angle),y,radius*Math.sin(angle));
    const across = new THREE.Vector3(-Math.sin(angle),0,Math.cos(angle));
    across.applyAxisAngle(outward,random()*2.2-1.1);
    const down = outward.clone().cross(across);
    // Vary the length and curl around the rim, keeping each base in the core.
    const width = .75+random()*.56, length = .78+random()*.59;
    const reach = .92+.13*Math.sin(5*angle+3*y)+.105*random();
    const curl = random()*.22-.09;
    const color = mid.clone().lerp(y<0 ? shade : sun,Math.abs(y))
      .offsetHSL(random()*.044-.022,0,random()*.075-.035);
    const start = positions.length/3;
    // Each leaf arches along its midrib and tapers to a hanging tip.
    function vertex(x,v,depth,light) {
      const point = outward.clone().multiplyScalar(depth)
        .addScaledVector(across,x*width).addScaledVector(down,v*length);
      positions.push(...point.toArray());
      normals.push(...outward.toArray());
      colors.push(...color.clone().multiplyScalar(light).toArray());
    }
    vertex(0,-.22,.6,.65);
    vertex(-.144,-.05,reach-.06,.86);
    vertex(0,0,reach+.035,1.16);
    vertex(.144,-.05,reach-.06,.98);
    vertex(-.109,.13,reach,.91);
    vertex(.109,.13,reach,1.05);
    vertex(0,.33,reach+curl,1.12);
    for (const j of [0,2,1,0,3,2,1,2,4,2,3,5,4,2,6,2,5,6]) indices.push(start+j);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  return geometry;
}
const leaves = leafyCrown();
const leafMaterial = new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});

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
      const mesh = new THREE.InstancedMesh(shape, shape === leaves ? leafMaterial : foliage, data.length);
      data.forEach(([matrix,color],i) => {
        mesh.setMatrixAt(i,matrix);
        mesh.setColorAt(i,color);
      });
      group.add(mesh);
    }
  }
  return {add,finish};
}

function tree(add,x,z,r,nearTrail) {
  const greens = random()<.5 ? [0x248554,0x44a942,0x86c638] : [0x197b59,0x369f58,0x61be54];
  const hue = (random()-.5)*.035;
  const shades = greens.map(color => new THREE.Color(color).offsetHSL(hue,0,0));
  const tint = greens[0] === 0x248554 ? 0xfffcec : 0xbdefff;
  function canopy(cx,cy,cz,w,h,angle) {
    const core = nearTrail ? .74 : .94;
    add(crown,shades[0],cx,cy,cz,w*core,h*core,w*core,0,0,angle);
    if (nearTrail) {
      add(leaves,tint,cx,cy,cz,w,h,w,0,0,angle);
    } else {
      add(crown,shades[1],cx,cy+.26*h,cz,w*.88,h*.83,w*.88);
      add(crown,shades[2],cx-.13*w,cy+.62*h,cz,w*.64,h*.52,w*.64);
    }
  }
  add(disk,0x62ad3b,x+.32*r,-.018,z,r*1.42,r,1,0,-Math.PI/2);
  const turn = random()*Math.PI*2;
  const spread = (nearTrail ? 1.03 : .88)+random()*.31;
  add(trunk,0x905130,x,1.71*r,z,.26*r,3.46*r,.26*r);
  for (let i=0; i<5; i++) {
    const a = turn+i*2.51;
    const dx = Math.cos(a), dz = -Math.sin(a);
    add(trunk,0x85452a,x+.21*r*dx,.16*r,z+.21*r*dz,.14*r,.66*r,.14*r,.97,0,a);

    // Connect each elbow and fork in a vertical plane through the trunk.
    function limb(from,y,to,top,width) {
      const offset = (from+to)*r/2;
      const height = Math.hypot(to-from,top-y)*r;
      add(trunk,0x99552e,x+offset*dx,(y+top)*r/2,z+offset*dz,
        width*r,height+.055*r,width*r,-Math.atan2(to-from,top-y),0,a);
    }
    const y = 1.12+i*.19+random()*.15;
    const reach = spread*(1.12+.31*random());
    limb(0,y,reach*.62,y+.59,.148);
    limb(reach*.62,y+.59,reach,y+1.47,.092);
    limb(reach*.62,y+.59,reach*.68,y+1.58,.071);
    const size = (.77+random()*.23)*r;
    const cx = x+dx*reach*r, cy = (y+1.7)*r, cz = z+dz*reach*r;
    canopy(cx,cy+.17*r,cz,size*1.07,size*(.84+random()*.23),a);
  }
  canopy(x,4.02*r,z,1.33*r,1.21*r,turn);
}

function flower(add,x,z,color) {
  const h = .26+random()*.35, r = .066+random()*.042;
  const tilt = random()*.9-.45, y = h*Math.cos(tilt);
  const lean = Math.sin(tilt)*h;
  add(trunk,0x348538,x-lean/2,y/2,z,.018,h,.018,tilt);
  for (const side of [-1,1]) {
    add(bud,0x4caa32,x-.13*Math.tan(tilt)+side*.061,.13,z,.053,.14,.044,-side*.94);
  }
  x -= lean;
  const pitch = -.28-random()*.8;
  for (let i=0;i<6;i++) {
    const a = i*Math.PI/3;
    const dy = r*Math.cos(a);
    add(bud,color,x-r*Math.sin(a),y+dy*Math.cos(pitch),z+dy*Math.sin(pitch),
      r*.63,r,r*.4,a,pitch);
  }
  add(bud,0xffa315,x,y-.04*Math.sin(pitch),z+.04*Math.cos(pitch),r*.77,r*.77,r*.77);
}

// Face local +X. Keep the neck and head in one batch that pivots at the shoulder.
function deer(group, x, z, yaw, {grazing, fawn, glanceAt}) {
  const body = new THREE.Group(), neck = new THREE.Group();
  body.position.set(x,0,z);
  body.rotation.y = yaw;
  body.scale.setScalar(fawn ? .64 : 1.06);
  group.add(body);
  neck.position.set(.48,1.16,0);
  body.add(neck);
  const coat = fawn ? 0xe68b43 : 0xbc6436, cream = 0xffebc4, dark = 0x392426;
  const {add,finish} = planter(body);
  add(disk,0x60a438,.08,-.014,0,1.12,.54,1,0,-Math.PI/2);
  add(crown,coat,0,1.09,0,.88,.46,.39);
  add(crown,cream,0,.91,0,.67,.31,.34);
  add(crown,cream,-.86,1.29,0,.21,.11,.13,-.65);
  for (const side of [-1,1]) {
    for (const end of [-1,1]) {
      const leg = end*.51+side*.08;
      add(crown,coat,leg,.84,side*.2,.17,.4,.14);
      add(trunk,0x974729,leg,.4,side*.2,.065,.69,.065,Math.PI);
      add(crown,dark,leg+.02,.07,side*.2,.09,.09,.08);
    }
    if (fawn) for (const [u,v,w] of [[-.57,1.2,.28],[-.35,1.32,.3],[-.18,1.16,.38],[.06,1.3,.34]]) {
      add(crown,cream,u,v,side*w,.077,.069,.045);
    }
  }
  finish();

  const throat = planter(neck);
  throat.add(crown,coat,.42,0,0,.65,.24,.23);
  throat.add(crown,cream,.46,-.137,0,.49,.13,.17);
  throat.finish();
  const skull = new THREE.Group();
  skull.position.x = .94;
  neck.add(skull);
  const head = planter(skull);
  function detail(color,u,v,w,a,b,c,angle=0,pitch=0) {
    head.add(crown,color,u,v,w,a,b,c,angle,pitch);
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
  return (time,sectionZ,reducedMotion) => {
    const ahead = -sectionZ-z;
    const {smoothstep,lerp} = THREE.MathUtils;
    // Use trail distance so the glance follows the rabbit at any running speed.
    let lift = grazing ? 0 : 1;
    if (glanceAt && !reducedMotion) {
      const approach = glanceAt-ahead;
      lift = smoothstep(approach,0,5)*(1-smoothstep(approach,8,13));
    }
    neck.rotation.z = lerp(-.85+.055*Math.sin(time*3.4+x),1.11+.045*Math.sin(time*1.5+x),lift);
    skull.rotation.z = lerp(.09,-1.08,lift);
  };
}

// Leave gaps between sightings and reserve the near tree's spot for each family.
const clearings = {
  0:  {side:-1, gap:8, depth:5.4, family:true},
  // The first glance starts after the Go badge clears.
  24: {side:1, gap:8.6, depth:2, grazing:true, glanceAt:20},
  36: {side:-1, gap:13, grazing:true, glanceAt:22, family:true},
  60: {side:1, gap:8.3, family:true},
  72: {side:-1, gap:10.6, grazing:true}
};

function section(start) {
  const group = new THREE.Group();
  group.add(trail(start));
  const {add,finish} = planter(group);
  const flowers = new THREE.Group();
  flowers.matrixAutoUpdate = false;
  group.add(flowers);
  const moving = planter(flowers);
  const herd = [];
  const clearing = clearings[start];
  if (clearing) {
    const {side, gap, depth=7, family} = clearing;
    const yaw = side < 0 ? -.56 : .56-Math.PI;
    const x = center(start+depth)+side*gap;
    herd.push(deer(group,x,-depth,yaw,clearing));
    if (family) {
      // Offset across the meadow and slightly away from the approaching camera.
      const spacing = clearing.grazing ? 3.4 : 2.25;
      herd.push(deer(group,x-side*spacing,-depth-.65,yaw-side*.2,{fawn:true}));
    }
  }
  function place(offset) {
    const s = start+12*random(), a = heading(s);
    return [center(s)+offset*Math.cos(a),start-s-offset*Math.sin(a)];
  }
  for (const side of [-1,1]) {
    for (let i=0;i<7;i++) {
      const s = start+random()*12;
      // Keep the approach to a clearing open as well as the spot where the deer stand.
      const next = clearings[(start+12)%period];
      const open = side === clearing?.side || side === next?.side;
      const gap = open || i ? Math.max(12,side === clearing?.side ? clearing.gap+4 : 0)+random()*20
        : 7.8+random()*1.6;
      tree(add,center(s)+side*gap,start-s,.86+random()*.89,gap<16);
    }
    for (let i=0;i<95;i++) {
      const [x,z] = place(side*(4.64+random()*5));
      for (const sign of [-1,0,1]) {
        add(leaf,i%2 ? 0x67b338 : 0xa2d63d,x+sign*.07,.09,z,.046,.18+random()*.27,.055,-sign*.51);
      }
      if (i%4) continue;
      const color = [0xfffcdf,0xff5782,0xffca29,0xaf77ff][i/4%4];
      flower(i%12 === 0 ? moving.add : add,x,z,color);
      flower(add,x+side*.28,z+.21,color);
    }
    for (let i=0;i<54;i++) {
      const [x,z] = place(side*(random()**.65*4.33));
      add(disk,i%3 ? 0xf2bf77 : 0xffe3a9,x,.004,z,.025+random()*.105,.047,1,0,-Math.PI/2);
    }
  }
  finish();
  moving.finish();
  return {group,flowers,herd};
}

function makeClouds(scene) {
  const puff = new THREE.SphereGeometry(1, 20, 12);
  const positions = puff.getAttribute('position');
  const colors = [];
  const shade = new THREE.Color(0xdce6f3);
  const light = new THREE.Color(0xffffff);
  const tint = new THREE.Color();
  for (let i=0; i<positions.count; i++) {
    const lightAngle = positions.getY(i)-.35*positions.getX(i)-.22*positions.getZ(i);
    const brightness = THREE.MathUtils.smoothstep(lightAngle,-.95,.8);
    colors.push(...tint.copy(shade).lerp(light,brightness).toArray());
  }
  puff.setAttribute('color', new THREE.Float32BufferAttribute(colors,3));
  const material = new THREE.MeshBasicMaterial({vertexColors:true});
  const puffTransform = new THREE.Object3D();

  return Array.from({length:21},(_,i) => {
    const width = 4.5+random()*4.4;
    const height = 1.25+random()*1.65;
    const crest = (random()-.5)*.56;
    const count = 3+Math.floor(random()*3);
    const cloud = new THREE.InstancedMesh(puff,material,count);
    // Tuck the core behind the puffs so their curves also shape the underside.
    puffTransform.position.set(width*crest*.4,-height*.06,-.85);
    puffTransform.scale.set(width*.77,height*.79,2.3);
    puffTransform.updateMatrix();
    cloud.setMatrixAt(0,puffTransform.matrix);
    for (let j=1; j<count; j++) {
      const offset = (j-1)/(count-2)*1.16-.58+(random()-.5)*.18;
      const lift = 1-Math.abs(offset-crest);
      const rise = height*(lift*.43+random()*.34-.16);
      puffTransform.position.set(width*offset,rise,random()*1.7);
      puffTransform.scale.set(width*(.31+random()*.13),height*(.4+lift*.65),1.7+random());
      puffTransform.updateMatrix();
      cloud.setMatrixAt(j,puffTransform.matrix);
    }
    const x = i*16+(random()-.5)*15;
    cloud.position.set(x-168,12+random()*7,-43-random()*23);
    cloud.rotation.y = (random()-.5)*.52;
    scene.add(cloud);
    return {cloud,x,speed:i%2 ? .48 : .31};
  });
}

export function landscape(scene) {
  const meadow = new THREE.Mesh(new THREE.PlaneGeometry(230,150),
    new THREE.MeshLambertMaterial({color:0x84cd45}));
  meadow.rotation.x = -Math.PI/2;
  meadow.position.set(0,-.025,-44);
  scene.add(meadow);
  const strips = Array.from({length:8},(_,i)=>section(i*12));
  for (const {group} of strips) scene.add(group);

  const hills = new THREE.Group();
  const {add,finish} = planter(hills);
  for (let i=-10;i<=10;i++) {
    add(crown,0x5fa4b3,i*14,-4,-68,21,13+random()*11,14);
    add(crown,0x4fb491,i*12,-3,-52,16,9+random()*7,11);
    add(crown,0x87cd51,i*10,-3,-41,12,5+random()*5,8);
  }
  finish();
  scene.add(hills);
  const clouds = makeClouds(scene);
  return (distance,time=0,reducedMotion=false) => {
    strips.forEach(({group,flowers,herd},i) => {
      group.position.z = (distance-i*12+72+period)%period-72;
      for (const pose of herd) pose(reducedMotion ? 0 : time,group.position.z,reducedMotion);
      // Shear by height so flower heads drift together and roots stay planted.
      const phase = time*1.65-i*Math.PI/4;
      flowers.matrix.elements[4] = reducedMotion ? 0 : .115*Math.sin(phase)+.038*Math.sin(time*2.7+i);
      flowers.matrixWorldNeedsUpdate = true;
    });
    clouds.forEach(({cloud,x,speed}) => {
      const drift = reducedMotion ? 0 : time*speed;
      cloud.position.x = (x+drift+336)%336-168;
    });
  };
}
