import * as THREE from 'three';

// A mesh from its corners, the faces that join them and a colour for each corner.
export function surface(points,faces,colours) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  if (colours) geometry.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  return geometry;
}

// Send only the part of a buffer that's drawn to the graphics card. Asking for none
// of it would send it all.
export function send(count,...attributes) {
  if (count) for (const attribute of attributes) {
    attribute.clearUpdateRanges();
    attribute.addUpdateRange(0,count*attribute.itemSize);
    attribute.needsUpdate = true;
  }
}

// Build one mesh from tubes with elliptical cross-sections. Animals face -Z.
// Colours are stored on the vertices, so each animal is a single draw.
export function sculpt() {
  const points = [], colours = [], faces = [];
  // Each section is [centre, across, up], where the last two are half-axes.
  function tube(sections,sides,paint) {
    const first = points.length/3, drawn = faces.length;
    sections.forEach(([c,a,b],s)=>{
      for (let i=0; i<sides; i++) {
        const t = i*2*Math.PI/sides, u = Math.cos(t), v = Math.sin(t);
        const p = c.map((n,k)=>n+a[k]*u+b[k]*v);
        points.push(...p);
        colours.push(...(typeof paint==='function' ? paint(p,v,s/(sections.length-1)) : paint));
        if (!s) continue;
        const j = first+(s-1)*sides+i, k = first+(s-1)*sides+(i+1)%sides;
        faces.push(j,k,j+sides,k,k+sides,j+sides);
      }
    });
    const end = points.length/3-sides;
    for (let i=1; i<sides-1; i++) faces.push(first,first+i+1,first+i,end,end+i,end+i+1);
    // Light comes from the way the faces point, which depends on which way round
    // the half-axes go. Turn them over if they'd point into the animal.
    const way = sections.at(-1)[0].map((n,k)=>n-sections[0][0][k]), [,a,b] = sections[Math.floor(sections.length/2)];
    const out = way[0]*(a[1]*b[2]-a[2]*b[1])+way[1]*(a[2]*b[0]-a[0]*b[2])+way[2]*(a[0]*b[1]-a[1]*b[0]);
    if (out<0) for (let i=drawn; i<faces.length; i+=3) [faces[i],faces[i+1]] = [faces[i+1],faces[i]];
  }
  // Sections as [z, y, half width, half height].
  function body(sections,sides,paint) {
    tube(sections.map(([z,y,w,h])=>[[0,y,z],[w,0,0],[0,h,0]]),sides,paint);
  }
  // A tapering fin. `sweep` curves the tip back.
  function fin(root,tip,from,to,thick,paint,sweep=0,steps=5) {
    const span = tip.map((n,k)=>n-root[k]), length = Math.hypot(...span);
    // Thickness is at right angles to the span and to the direction of travel.
    const across = [-span[1]/length,span[0]/length,0], size = Math.hypot(...across) || 1;
    tube(Array.from({length:steps+1},(_,i)=>{
      const t = i/steps, chord = (from+(to-from)*t)*Math.sqrt(Math.max(.04,1-t**5));
      const c = root.map((n,k)=>n+span[k]*t);
      c[2] += sweep*t*t;
      return [c,[0,0,chord/2],across.map(n=>n/size*thick*(1-.75*t))];
    }),8,paint);
  }
  function ball([x,y,z],[w,h,l],paint,sides=8,rows=6) {
    tube(Array.from({length:rows+1},(_,i)=>{
      const a = Math.PI*i/rows, r = Math.max(.02,Math.sin(a));
      return [[x,y,z-l*Math.cos(a)],[w*r,0,0],[0,h*r,0]];
    }),sides,paint);
  }
  const geometry = ()=>surface(points,faces,colours);
  return {tube,body,fin,ball,geometry};
}

export const mix = (a,b,t)=>a.map((n,k)=>n+(b[k]-n)*t);

// A pool of one animal. `sway` is GLSL that moves point p using `beat`, the
// phase of its stroke, and `effort`, which each animal can use as it likes.
export function pool(scene,solid,geometry,size,paint,sway,clear=true) {
  const material = solid(paint,{},sway);
  material.vertexShader = 'attribute float beat, effort;\n'+material.vertexShader;
  material.vertexColors = true;
  if (clear) material.defines.CREATURE = 1;
  material.side = THREE.DoubleSide;
  const mesh = new THREE.InstancedMesh(geometry,material,size);
  const beat = new THREE.InstancedBufferAttribute(new Float32Array(size),1);
  const effort = new THREE.InstancedBufferAttribute(new Float32Array(size),1);
  geometry.setAttribute('beat',beat);
  geometry.setAttribute('effort',effort);
  for (let i=0; i<size; i++) mesh.setColorAt(i,new THREE.Color(1,1,1));
  mesh.frustumCulled = false;
  mesh.count = 0;
  mesh.visible = false;
  scene.add(mesh);
  const transform = new THREE.Object3D();
  transform.rotation.order = 'YXZ';
  return {
    mesh,
    clear() { mesh.count = 0; mesh.visible = false; },
    add({x,y,z,yaw=0,pitch=0,roll=0,scale=1,phase=0,effort:strength=1,colour}) {
      if (mesh.count>=size) return;
      const i = mesh.count++;
      transform.position.set(x,y,z);
      transform.rotation.set(pitch,-yaw,roll);
      transform.scale.setScalar(scale);
      transform.updateMatrix();
      mesh.setMatrixAt(i,transform.matrix);
      if (colour) mesh.instanceColor.setXYZ(i,...colour);
      beat.setX(i,phase);
      effort.setX(i,strength);
    },
    done() {
      mesh.visible = mesh.count>0;
      if (!mesh.visible) return;
      for (const a of [mesh.instanceMatrix,beat,effort,mesh.instanceColor]) a.needsUpdate = true;
    }
  };
}
