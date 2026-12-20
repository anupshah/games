import * as THREE from 'three';
import { center, guideOffset, reefPeriod, sandDepth, smooth } from './swim.js';
import { outcrops, randomSource } from './outcrops.js';

function beach(scene, solid) {
  const sand = new THREE.PlaneGeometry(84,82,168,164);
  sand.rotateX(-Math.PI/2);
  const p = sand.attributes.position;
  for (let i=0; i<p.count; i++) {
    const x = p.getX(i), z = p.getZ(i)-19;
    const dunes = .1*Math.sin(x*1.3+z*.6) + .06*Math.cos(x*2-z);
    p.setXYZ(i,x,-sandDepth(-z)+dunes,z);
  }
  sand.computeVertexNormals();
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
  return bottom;
}

// Bake the outcrops once. The later reef repeats on the course's two-bend
// period, with a second stretch of empty water between passages.
function cliffs(scene, solid, opening, wide) {
  const group = new THREE.Group();
  const batches = {rock: [], coral: [], branch: []};
  const tipColour = new THREE.Color(0xfff4ef);
  const temp = new THREE.Object3D();
  outcrops(opening,wide,({kind,hex,tip,x,y,z,w,h,l,tilt,yaw,angle}) => {
    temp.position.set(x,y,z);
    temp.scale.set(w,h,l);
    temp.rotation.set(tilt,yaw,angle);
    temp.updateMatrix();
    const colour = new THREE.Color(hex);
    if (tip) colour.lerp(tipColour,.17);
    batches[kind].push([temp.matrix.clone(),colour.convertLinearToSRGB()]);
  });
  const material = solid(`
    float algae = texture2D(ripple,world.xz*.14+world.y*.07).b;
    float layers = texture2D(ripple, world.zy*vec2(.2,.57)+world.x*.16).b;
    // Only living coral uses saturated pigments. Give it some diffuse
    // fill even on the shaded side of a ledge.
    float living = step(.65,max(tint.r,tint.g));
    colour = lit(tint*(.44+.44*algae+.32*layers));
    colour += living*tint*vec3(.68,.32,.39)*max(vec3(0.),1.-colour);
  `);
  material.defines.REEF = 1;
  const cliff = new THREE.CylinderGeometry(.76,.94,2,12,12);
  const vertex = cliff.attributes.position;
  for (let i=0; i<vertex.count; i++) {
    const x = vertex.getX(i), y = vertex.getY(i), z = vertex.getZ(i);
    const ledge = .94 + .09*Math.cos(y*14+x*4-z) + .064*Math.sin(5*z+7*x+y);
    vertex.setXYZ(i,x*ledge, y-.085*(x*x+z*z),z*ledge);
  }
  cliff.computeVertexNormals();
  for (const [batch,geometry] of [[batches.rock,cliff],
      [batches.coral,new THREE.SphereGeometry(1,9,6)], [batches.branch,new THREE.SphereGeometry(1,6,4)]]) {
    const mesh = new THREE.InstancedMesh(geometry,material,batch.length);
    batch.forEach(([matrix,colour],i) => {
      mesh.setMatrixAt(i,matrix);
      mesh.setColorAt(i,colour);
    });
    mesh.renderOrder = 1;
    group.add(mesh);
  }
  scene.add(group);
  return group;
}

function particles(scene, uniforms, wide) {
  const random = randomSource(1538);
  const geometry = new THREE.BufferGeometry();
  const count = 1600;
  const positions = new THREE.BufferAttribute(new Float32Array(count*3),3);
  const style = new THREE.BufferAttribute(new Float32Array(count*2),2);
  geometry.setAttribute('position',positions);
  geometry.setAttribute('style',style);
  const seeds = Array.from({length:count}, (_,i) => {
    const guide = i%4 !== 0;
    return { guide, d: random()*38, band: Math.floor(random()*4),
      x: (random()+random()-1)*(guide ? 1.45 : 18), y: guide ? random()-.5 : -random()*14,
      size: .018+random()**3*.052, rate: guide ? 4.8+random()*1.8 : .12 };
  });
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
        alpha = style.y*(.67+catchLight*2.)*(1.-smoothstep(12.,30.,-view.z))*smoothstep(1.8,4.5,-view.z);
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
  return (distance,time,height,guides,economy) => {
    const n = economy ? count/2 : count;
    points.material.uniforms.scale.value = height;
    geometry.setDrawRange(0,n);
    for (let i=0; i<n; i++) {
      const s = seeds[i];
      const d = distance - 6 + (s.d + time*s.rate - distance%38 + 38)%38;
      const a = d*.32+s.band*3.7-time*.56;
      const drift = .36*Math.sin(a*.69);
      let offset = s.x + (s.guide ? 1.54*Math.sin(d*.091+s.band*2.4-time*.22) + drift : drift);
      if (wide && s.guide) offset = guideOffset(d,offset,i%8 < 4);
      const x = center(d)+offset;
      const y = s.y + (s.guide ? -1.55-s.band*2.89+.52*Math.sin(a*.54) : drift);
      const glow = s.guide ? (guides ? .56*smooth(-.62,.85,Math.cos(a)) : 0) : .39;
      positions.setXYZ(i,x,y,-d);
      style.setXY(i,s.size,glow);
    }
    positions.needsUpdate = style.needsUpdate = true;
  };
}

export function reef(scene, water, wide) {
  const sand = beach(scene,water.solid);
  const shallows = cliffs(scene,water.solid,true,wide);
  const channel = cliffs(scene,water.solid,false,wide);
  const dust = particles(scene,water.uniforms,wide);
  return (distance, time, height, guides, economy) => {
    sand.visible = distance < 70;
    shallows.visible = distance < 52;
    const cycle = Math.floor(distance/reefPeriod)*reefPeriod;
    channel.position.z = -cycle;
    channel.visible = distance-cycle > 8 && distance-cycle < 168;
    dust(distance,time,height,guides,economy);
  };
}
