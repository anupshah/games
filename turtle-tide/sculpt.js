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

// Add a shader's own variables to a material, given as the lines that declare them.
export function declare(material,vertex,fragment) {
  material.vertexShader = vertex+'\n'+material.vertexShader;
  material.fragmentShader = fragment+'\n'+material.fragmentShader;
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
  const points = [], colours = [], marks = [], faces = [];
  // A colour can have two more numbers. The first is for the animal's own shader: how much of a
  // shark's jaw's turn this point makes, or how far round a whale's side it is. The second is 1
  // where the colour is final and nothing is to be painted over it.
  function add(p,colour) {
    points.push(...p);
    colours.push(...colour.slice(0,3));
    marks.push(colour[3] ?? 0,colour[4] ?? 0);
    return points.length/3-1;
  }
  // Join rings of points, each the same size, and close both ends.
  function loft(rings,look) {
    const first = points.length/3, drawn = faces.length, sides = rings[0].length;
    rings.forEach((ring,s)=>ring.forEach((p,i)=>{
      add(p,look(p,s,i));
      if (!s) return;
      const j = first+(s-1)*sides+i, k = first+(s-1)*sides+(i+1)%sides;
      faces.push(j,k,j+sides,k,k+sides,j+sides);
    }));
    const end = points.length/3-sides;
    for (let i=1; i<sides-1; i++) faces.push(first,first+i+1,first+i,end,end+i,end+i+1);
    // Light comes from the way the faces point, which depends on which way round the
    // rings go. Turn them over if they'd point into the animal.
    const middle = rings[Math.floor(rings.length/2)], way = rings.at(-1)[0].map((n,k)=>n-rings[0][0][k]);
    let out = 0;
    middle.forEach((a,i)=>{
      const b = middle[(i+1)%sides], [p,q] = [a,b].map(c=>c.map((n,k)=>n-middle[0][k]));
      out += way[0]*(p[1]*q[2]-p[2]*q[1])+way[1]*(p[2]*q[0]-p[0]*q[2])+way[2]*(p[0]*q[1]-p[1]*q[0]);
    });
    if (out<0) for (let i=drawn; i<faces.length; i+=3) [faces[i],faces[i+1]] = [faces[i+1],faces[i]];
  }
  // Each section is [centre, across, up], where the last two are half-axes.
  function tube(sections,sides,paint) {
    const turn = i=>i*2*Math.PI/sides;
    loft(sections.map(([c,a,b])=>Array.from({length:sides},(_,i)=>{
      const u = Math.cos(turn(i)), v = Math.sin(turn(i));
      return c.map((n,k)=>n+a[k]*u+b[k]*v);
    })),(p,s,i)=>typeof paint==='function' ? paint(p,Math.sin(turn(i)),s/(sections.length-1)) : paint);
  }
  // A few loose faces: the corners, a colour for each, and three corners to a face.
  function patch(corners,colour,joins) {
    const at = corners.map((p,i)=>add(p,Array.isArray(colour[0]) ? colour[i] : colour));
    faces.push(...joins.map(i=>at[i]));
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
  // `size` is for one that was made bigger than it is.
  function geometry(size=1) {
    const made = surface(size===1 ? points : points.map(n=>n*size),faces,colours);
    if (marks.some(Boolean)) made.setAttribute('marks',new THREE.Float32BufferAttribute(marks,2));
    return made;
  }
  return {loft,tube,patch,body,fin,ball,geometry};
}

// A smooth line through some rows of numbers. Give it a value of the first number for the rest.
export function through(rows) {
  const last = rows.length-1;
  const slope = (i,n)=>{ const a = rows[Math.max(0,i-1)], b = rows[Math.min(last,i+1)]; return (b[n]-a[n])/(b[0]-a[0]); };
  return at=>{
    const after = rows.findIndex(r=>r[0]>at), k = after<0 ? last-1 : Math.max(0,after-1), a = rows[k], b = rows[k+1];
    const wide = b[0]-a[0], t = (at-a[0])/wide;
    return a.slice(1).map((_,i)=>{
      const n = i+1;
      return (1+2*t)*(1-t)**2*a[n]+t*(1-t)**2*wide*slope(k,n)+t*t*(3-2*t)*b[n]+t*t*(t-1)*wide*slope(k+1,n);
    });
  };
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
    // A part that's joined to something else has a `matrix` in place of where it is and how it's turned.
    add({matrix,x,y,z,yaw=0,pitch=0,roll=0,scale=1,phase=0,effort:strength=1,colour}) {
      if (mesh.count>=size) return;
      const i = mesh.count++;
      if (!matrix) {
        transform.position.set(x,y,z);
        transform.rotation.set(pitch,-yaw,roll);
        transform.scale.setScalar(scale);
        transform.updateMatrix();
      }
      mesh.setMatrixAt(i,matrix ?? transform.matrix);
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
