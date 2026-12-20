import * as THREE from 'three';
import { center, edge, sandDepth, smooth } from './swim.js';

function randomSource(seed) {
  return () => (seed = seed * 16807 % 2147483647) / 2147483647;
}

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
function outcrops(scene, solid, opening) {
  const random = randomSource(opening ? 175 : 514);
  const group = new THREE.Group();
  const rock = [], coral = [], branch = [];
  const ledges = [];
  const colours = [0xff785e,0xff416a,0xb881ff,0xef59bc,0x4cf5bf];
  const tipColour = new THREE.Color(0xfff4ef);
  const temp = new THREE.Object3D();
  function add(batch, hex, x,y,z, w,h,l, angle = 0, tilt = 0) {
    temp.position.set(x,y,z);
    temp.scale.set(w,h,l);
    temp.rotation.set(tilt, random()*.3, angle);
    temp.updateMatrix();
    batch.push([temp.matrix.clone(), new THREE.Color(hex).convertLinearToSRGB()]);
  }
  function fan(x,y,z, size, hex) {
    // Separate the forks and lighten just the ends against shaded rock.
    const tip = new THREE.Color(hex).lerp(tipColour,.17);
    function grow(x,y,z, angle, length, n) {
      const dx = -Math.sin(angle)*length, dy = Math.cos(angle)*length;
      const r = .043*size*(1+n*.33);
      add(branch,n === 0 ? tip : hex,x+dx*.5,y+dy*.5,z,r,length*.63,r,angle);
      if (n > 0) {
        for (const s of [-1,1]) {
          grow(x+dx,y+dy,z+random()*.036*size,angle*.71+s*(.40+random()*.51),length*.80,n-1);
        }
      }
    }
    grow(x,y,z,(random()-.5)*.72,.38*size,3);
  }
  if (!opening) {
    // A distant shoulder outside the right bend, leaving a lit gap to its right.
    for (let i=0; i<7; i++) {
      const d = 65+i*2.6;
      const top = -5 - 5*random();
      add(rock,0x15455a,center(d)-12-random()*3,top-12,-d,3+random()*2,12,4);
    }
  }
  for (const side of [-1,1]) {
    for (let i=0; i<(opening ? 8 : 15); i++) {
      const d = (opening ? 10 : 96)+i*3.35+random()*2;
      const radius = 1.45 + random()*2.6;
      const x = center(d) + side*(edge + 1.42 + radius*(opening ? 1.1 : 1.38) + random()*1.15);
      const top = opening ? -3.6+random()*2.6 : -8+random()*6.4;
      const h = opening ? 4 : 14;
      add(rock,0x397d77,x,top-h,-d,radius,h,radius*1.25);
      add(coral,0x448278,x,top-.33,-d,radius*.92,.42,radius*1.12);
      fan(x,top,-d,.83,0xff5971);
      for (let k=0; k<6; k++) {
        const angle = k*2.4;
        const r = .31+random()*.37;
        add(coral,k%2 ? 0xff957f : 0xf45976,x+radius*.41*Math.cos(angle),top-.04,
          -d+radius*.48*Math.sin(angle),r,.13+random()*.27,r);
      }
      let inner;
      for (let j=0; j<10; j++) {
        const a = random()*Math.PI*2;
        const dx = radius*.63*Math.sin(a);
        const z = -d+radius*.72*Math.cos(a);
        const y = top-.25-random()*(opening ? 1.35 : 5.5);
        const w = radius*(.35+random()*.32);
        add(rock,j%2 ? 0x508572 : 0x326163,x+dx,y-h*.72,z,w,h*.72,w*1.2);
        // A squat ledge joins the cliff to each cluster of coral.
        add(coral,0x589176,x+dx,y-.29,z,w,.35,w*1.14);
        const hue = colours[j%colours.length];
        const lip = x+dx-side*w*.78;
        if (!inner || side*(lip-inner.x)<0) inner = {x:lip,y:y-.19,z,w,hue};
        if (j%3 === 0) fan(x+dx,y-.18,z,.64+random(),hue);
        else {
          for (let k=0; k<5; k++) {
            const r = (.17+random()*.42)*Math.min(1,w);
            add(coral,hue,x+dx+(random()-.5)*w,y-.055+random()*.12,z+(random()-.5)*w,
              r,j%2 ? r*.29 : r*.90,r,(random()-.5)*.65,random()*.35);
          }
        }
      }
      ledges.push(inner);
    }
  }
  // Grow on the exposed lip after placing the rocks so the seed still
  // gives exactly the same channel, even when the fans change.
  for (const {x,y,z,w,hue} of ledges) {
    // Leave flipper room where a wide ledge reaches into the bend.
    const room = Math.abs(x-center(-z))-edge-1.05;
    if (room > 0) fan(x,y,z,Math.min(opening ? 1.25 : 1.85,.9+w*.6,room),hue);
  }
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
  for (const [batch,geometry] of [[rock,cliff],
      [coral,new THREE.SphereGeometry(1,9,6)], [branch,new THREE.SphereGeometry(1,6,4)]]) {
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

function particles(scene, uniforms) {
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
      const x = center(d)+s.x + (s.guide ? 1.54*Math.sin(d*.091+s.band*2.4-time*.22) + drift : drift);
      const y = s.y + (s.guide ? -1.55-s.band*2.89+.52*Math.sin(a*.54) : drift);
      const glow = s.guide ? (guides ? .56*smooth(-.62,.85,Math.cos(a)) : 0) : .39;
      positions.setXYZ(i,x,y,-d);
      style.setXY(i,s.size,glow);
    }
    positions.needsUpdate = style.needsUpdate = true;
  };
}

export function reef(scene, water) {
  const sand = beach(scene,water.solid);
  const shallows = outcrops(scene,water.solid,true);
  const channel = outcrops(scene,water.solid,false);
  const dust = particles(scene,water.uniforms);
  return (distance, time, height, guides, economy) => {
    sand.visible = distance < 70;
    shallows.visible = distance < 52;
    const cycle = Math.floor(distance/216)*216;
    channel.position.z = -cycle;
    channel.visible = distance-cycle > 8 && distance-cycle < 168;
    dust(distance,time,height,guides,economy);
  };
}
