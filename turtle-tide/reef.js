import { colony, forms } from './gardens.js';
import { banks, bankOrigin, bankRange, buildBank } from './banks.js';
import * as THREE from 'three';
import { maxDepth, guideOffset, reefOrigin, sandDepth, smooth } from './swim.js';
import { center, outcrops, randomSource } from './outcrops.js';

function beach(scene, solid) {
  // Slide the sample window by whole grid cells, keeping every dune
  // and triangle fixed in world space on long sideways or return swims.
  const sand = new THREE.PlaneGeometry(120,120,240,240);
  sand.rotateX(-Math.PI/2);
  const bottom = new THREE.Mesh(sand,solid(`
    float grain = texture2D(ripple,world.xz*.58).b;
    float drift = texture2D(ripple,world.xz*.055).b;
    float ridge = sin(18.*world.z+7.*drift+world.x*2.);
    vec3 sand = vec3(.99,.88,.65)*(.81+.16*grain+.09*drift+.038*ridge);
    vec2 delta = (world.xz-turtle.xz)*vec2(1.,.84);
    float height = max(0.,turtle.y-world.y);
    float shadow = exp(-dot(delta,delta)/(.19+.09*height)) * exp(-.22*height);
    colour = lit(sand)*(1.-.57*shadow);
  `));
  bottom.renderOrder = 2;
  scene.add(bottom);
  let lastX, lastZ;
  return ({x,z}) => {
    bottom.visible = z > -115;
    if (!bottom.visible) return;
    // Keep the deep end of the grid well below the deepest return view.
    const cx = 12*Math.round(x/12), cz = Math.max(-24,12*Math.round(z/12));
    if (cx === lastX && cz === lastZ) return;
    lastX = cx;
    lastZ = cz;
    bottom.position.set(cx,0,cz);
    const p = sand.attributes.position;
    for (let i=0; i<p.count; i++) {
      const x = p.getX(i)+cx, z = p.getZ(i)+cz;
      const dunes = .1*Math.sin(x*1.3+z*.6) + .06*Math.cos(x*2-z);
      p.setY(i,-sandDepth(-z)+dunes);
    }
    p.needsUpdate = true;
    sand.computeVertexNormals();
    sand.computeBoundingSphere();
  };
}

// Share the geometry and material across all deep formations. Only
// the opening needs a shorter cliff mesh beneath the sand.
function cliffs(scene, solid, opening = false) {
  const material = solid(`
    float algae = texture2D(ripple,world.xz*.14+world.y*.07).b;
    float layers = texture2D(ripple, world.zy*vec2(.2,.57)+world.x*.16).b;
    // Only living coral uses saturated pigments. Give it some diffuse
    // fill even on the shaded side of a ledge.
    float living = step(.65,max(tint.r,tint.g));
    colour = lit(tint*(.44+.44*algae+.32*layers));
    float light = smoothstep(-.14,.74,local.y);
    colour += living*tint*vec3(.55,.25,.32)*max(vec3(0.),1.-colour);
    colour *= mix(.58,1.15,light);
    colour += living*smoothstep(.54,.87,local.y)*vec3(.24,.22,.18);
  `);
  material.defines.REEF = 1;
  const cliff = new THREE.CylinderGeometry(.76,.94,2,12,12);
  const vertex = cliff.attributes.position;
  for (let i=0; i<vertex.count; i++) {
    const x = vertex.getX(i), y = vertex.getY(i), z = vertex.getZ(i);
    const ledge = .94 + .09*Math.cos(y*14+x*4-z) + .064*Math.sin(5*z+7*x+y);
    // Bury shelf bases in sand and carry the outer walls beyond visibility.
    // Keep every top, ledge and horizontal collision bound intact.
    const base = y < 0 ? y*(opening ? 5 : 10) : y;
    vertex.setXYZ(i,x*ledge,base-.085*(x*x+z*z),z*ledge);
  }
  cliff.computeVertexNormals();
  const geometries = {rock:cliff, coral:new THREE.SphereGeometry(1,9,6), branch:new THREE.SphereGeometry(1,6,4)};
  for (const kind of forms) {
    const {points,indices} = colony(kind);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    geometries[kind] = geometry;
  }
  return bank => {
    const group = new THREE.Group();
    const batches = new Map();
    const tipColour = new THREE.Color(0xfff4ef);
    const temp = new THREE.Object3D();
    const build = bank ? buildBank : outcrops;
    build(bank ?? opening,({kind,hex,tip,x,y,z,w,h,l,tilt,yaw,angle}) => {
      temp.position.set(x,y,z);
      temp.scale.set(w,h,l);
      temp.rotation.set(tilt,yaw,angle);
      temp.updateMatrix();
      const colour = new THREE.Color(hex);
      if (tip) colour.lerp(tipColour,.17);
      // Cull dense colonies in local patches. Keep the large substrate
      // and original fans batched across the whole formation.
      const detail = forms.includes(kind);
      const key = detail ? [kind,Math.round(x/20),Math.floor(y/16),Math.round(z/20)].join() : kind;
      if (!batches.has(key)) batches.set(key,{kind,detail,batch:[]});
      batches.get(key).batch.push([temp.matrix.clone(),colour.convertLinearToSRGB()]);
    });
    for (const {kind,detail,batch} of batches.values()) {
      const geometry = geometries[kind];
      const mesh = new THREE.InstancedMesh(geometry,material,batch.length);
      batch.forEach(([matrix,colour],i) => {
        mesh.setMatrixAt(i,matrix);
        mesh.setColorAt(i,colour);
      });
      if (detail) {
        mesh.computeBoundingSphere();
        mesh.userData.patch = true;
      }
      mesh.renderOrder = 1;
      group.add(mesh);
    }
    scene.add(group);
    return group;
  };
}

function particles(scene, uniforms) {
  const random = randomSource(1538);
  const geometry = new THREE.BufferGeometry();
  // Repeat the original four depth bands down the water column.
  const layerSize = 3200, spacing = 4*2.89;
  const count = layerSize * (1 + Math.ceil(maxDepth/spacing));
  const positions = new THREE.BufferAttribute(new Float32Array(count*3),3);
  const style = new THREE.BufferAttribute(new Float32Array(count*2),2);
  geometry.setAttribute('position',positions);
  geometry.setAttribute('style',style);
  const seeds = Array.from({length:count}, (_,i) => {
    const guide = i%4 !== 0;
    return { guide, depth: Math.floor(i/layerSize)*spacing, d: random()*76, band: Math.floor(random()*4),
      x: guide ? (random()+random()-1)*1.45 : random()*76, y: guide ? random()-.5 : -random()*14,
      size: .018+random()**3*.052, rate: guide ? 4.8+random()*1.8 : .12 };
  });
  const sparse = seeds.filter((_,i) => i%layerSize < layerSize/2);
  const points = new THREE.Points(geometry,new THREE.ShaderMaterial({
    uniforms: { ...uniforms, scale: {value: 1} },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec2 style;
      varying float alpha;
      uniform sampler2D lightMap;
      uniform float scale;
      void main() {
        vec4 view = viewMatrix*vec4(position,1.);
        float catchLight = texture2D(lightMap,(position.xz+vec2(.32,.46)*position.y)/24.).g;
        alpha = style.y*(.67+catchLight*2.)*(1.-smoothstep(12.,30.,length(view.xyz)))*smoothstep(1.8,4.5,-view.z);
        gl_Position = projectionMatrix*view;
        gl_PointSize = clamp(style.x*scale/max(.1,-view.z),2.1,6.);
      }`,
    fragmentShader: `
      varying float alpha;
      void main(){
        float disc = 1.-smoothstep(.08,.5,length(gl_PointCoord-.5));
        gl_FragColor = vec4(.67,.98,1.,alpha*disc);
      }`
  }));
  points.layers.set(1);
  points.frustumCulled = false;
  scene.add(points);
  // Recycle motes outside the fade radius, whichever way the camera
  // faces. Only the loose guiding streams belong to the suggested route.
  const wrap = v => v-76*Math.round(v/76);
  return (body,time,height,guides,economy) => {
    const active = economy ? sparse : seeds;
    points.material.uniforms.scale.value = height;
    geometry.setDrawRange(0,active.length);
    for (let i=0; i<active.length; i++) {
      const s = active[i];
      const d = wrap(s.d + time*s.rate + body.z) - body.z;
      const a = d*.32+s.band*3.7-time*.56;
      const drift = .36*Math.sin(a*.69);
      const offset = s.x + drift;
      const x = s.guide
        ? center(d)+guideOffset(d,offset+1.54*Math.sin(d*.091+s.band*2.4-time*.22),i%8 < 4)
        : body.x+wrap(offset-body.x);
      const y = s.y - s.depth + (s.guide ? -1.55-s.band*2.89+.52*Math.sin(a*.54) : drift);
      const glow = s.guide ? (guides ? .56*smooth(-.62,.85,Math.cos(a)) : 0) : .39;
      positions.setXYZ(i,x,y,-d);
      style.setXY(i,s.size,glow);
    }
    positions.needsUpdate = style.needsUpdate = true;
  };
}

export function reef(scene, water) {
  const sand = beach(scene,water.solid);
  const shallows = cliffs(scene,water.solid,true)();
  const deep = cliffs(scene,water.solid);
  const channel = deep();
  const offshore = banks.map(deep);
  const formations = [shallows,channel,...offshore];
  const local = new THREE.Vector3();
  const dust = particles(scene,water.uniforms);
  return (body, time, height, guides, economy) => {
    sand(body);
    shallows.visible = Math.abs(body.z+23)<85 && Math.abs(body.x)<85;
    const origin = reefOrigin(body.z);
    channel.position.z = -origin;
    channel.visible = Math.abs(body.z+origin+105)<114 && Math.abs(body.x-17)<103;
    banks.forEach((bank,i) => {
      const {x,z} = bankOrigin(bank,body);
      const group = offshore[i];
      group.position.set(x,0,z);
      group.visible = Math.hypot(body.x-x,body.z-z)<bankRange;
    });
    for (const group of formations) {
      if (!group.visible) continue;
      local.set(body.x,-body.depth,body.z).sub(group.position);
      for (const mesh of group.children) {
        if (!mesh.userData.patch) continue;
        mesh.visible = mesh.boundingSphere.distanceToPoint(local)<48;
      }
    }
    dust(body,time,height,guides,economy);
  };
}
