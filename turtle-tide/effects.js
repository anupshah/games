import * as THREE from 'three';
import { position } from './fish.js';
import { eachBubble } from './streams.js';
import { smooth, step, swell } from './swim.js';

// Cross-sections from the forked tail to the nose, in metres.
function fishGeometry() {
  const points = [], faces = [];
  for (const [x,height,width] of [
    [-.35,.145,.012],[-.20,.03,.022],[-.13,.066,.055],
    [0,.13,.09],[.12,.12,.085],[.21,.078,.06],[.26,.003,.003]
  ]) {
    const start = points.length/3;
    for (let j=0; j<10; j++) {
      const a = Math.PI*2*j/10, y = Math.cos(a);
      points.push(x+(start ? 0 : .09*(1-Math.abs(y))),height*y,width*Math.sin(a));
      if (!start) continue;
      const i = start+j, next = start+(j+1)%10;
      faces.push(i-10,next-10,i,i,next-10,next);
    }
  }
  const fin = points.length/3;
  points.push(-.15,.06,0, -.103,.177,0, .055,.116,0,
    -.12,-.056,0, -.11,-.14,0, .056,-.108,0);
  faces.push(fin,fin+1,fin+2,fin+3,fin+4,fin+5);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  return geometry;
}

export function effects(scene,solid) {
  const gold = solid(`
    float edge = abs(dot(normalize(norm),normalize(cameraPosition-world)));
    float stripe = (1.-smoothstep(.01,.035,abs(local.y+.014)));
    vec3 scale = mix(vec3(1.,.43,.025),vec3(1.,.85,.09),smoothstep(-.08,.08,local.y));
    scale += stripe*vec3(.16,.24,.30);
    if (local.x < -.2 || abs(local.y)>.13) scale = vec3(1.,.51,.02);
    colour = mix(lit(scale),scale,.73);
    colour *= mix(vec3(.65,.45,.24),vec3(1.),smoothstep(.04,.38,edge));
    float eye = length(local.xy-vec2(.166,.032));
    if (eye<.032) colour = eye<.021 ? vec3(.08,.12,.17) : vec3(1.,.95,.55);
  `,{},`
    // A missed fish can pass between the lens and the turtle on a turn.
    // Taper it out before it can fill the screen.
    float range = distance(cameraPosition,instanceMatrix[3].xyz);
    p.z += .085*(1.-smoothstep(-.31,-.08,p.x))*sin(time*13.+instanceMatrix[3].x*2.);
    p *= smoothstep(1.15,2.7,range);
  `);
  gold.defines = {REEF:1};
  gold.side = THREE.DoubleSide;
  const school = new THREE.InstancedMesh(fishGeometry(),gold,256);
  school.frustumCulled = false;
  school.setColorAt(0,new THREE.Color(1,1,1));
  scene.add(school);
  const transform = new THREE.Object3D();

  // Screen-facing discs stay small and depth-tested. Gold stars and
  // transparent air rings share the pool and one chase-camera draw.
  const pool = Array.from({length:72},()=>({life:0}));
  const geometry = new THREE.PlaneGeometry(2,2);
  const sparks = new THREE.InstancedMesh(geometry,new THREE.ShaderMaterial({
    transparent:true, depthWrite:false,
    vertexShader:`
      varying vec2 v;
      varying float alpha, star;
      void main() {
        v = position.xy;
        vec4 p = viewMatrix*instanceMatrix[3];
        alpha = instanceMatrix[1].y*smoothstep(.65,1.55,-p.z);
        star = instanceMatrix[2].z;
        p.xy += v*instanceMatrix[0].x;
        gl_Position = projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 v;
      varying float alpha, star;
      void main() {
        float r = length(v);
        if (star>.5) {
          float crossLight = max(0.,1.-sqrt(abs(v.x))-sqrt(abs(v.y)));
          gl_FragColor = vec4(1.,.74+crossLight,.16+crossLight,alpha*min(1.,crossLight*5.));
        } else {
          float rim = smoothstep(.55,.87,r)*(1.-smoothstep(.87,1.,r));
          float shine = 1.-smoothstep(.06,.28,length(v-vec2(-.32,.54)));
          gl_FragColor = vec4(.78,.97,1.,alpha*(.06+.62*rim+shine)*(1.-smoothstep(.95,1.,r)));
        }
      }`
  }),pool.length+180);
  sparks.layers.set(1);
  sparks.frustumCulled = false;
  school.count = sparks.count = 0;
  scene.add(sparks);
  let next = 0, trail = 0, breath = 0;
  function emit(x,y,z,vx,vy,vz,star) {
    const life = star ? .5 : 1.6+Math.random();
    Object.assign(pool[next++%pool.length],{x,y,z,vx,vy,vz,star,life,
      size:star ? .16+Math.random()*.11 : .018+Math.random()*.027});
  }
  function catchFish(x,y,z) {
    for (let i=0; i<6; i++) {
      const a = i*Math.PI/3;
      emit(x,y,z,Math.cos(a)*2,Math.sin(a)*2+1,Math.sin(a*2),true);
    }
  }
  // Match the recordings of a diver breathing out, which last about 2 s.
  function breatheOut() { breath = 1.7; }
  function advance(swim,body,time,diving) {
    if (diving) trail = .55;
    if (trail>0 && Math.random()<step*19) {
      const side = (Math.random()<.5 ? -1 : 1)*(.24+Math.random()*.37);
      const s = Math.sin(swim.heading), c = Math.cos(swim.heading);
      emit(body.x+side*c,body.y-.08,body.z+side*s,s+side*2,.5,-c,false);
    }
    trail -= step;
    if (breath>0 && Math.random()<step*(4+8*breath)) {
      const s = Math.sin(swim.heading), c = Math.cos(swim.heading), ahead = .4*Math.cos(swim.pitch);
      const side = (Math.random()-.5)*.09;
      emit(body.x+s*ahead+side*c,body.y+.4*Math.sin(swim.pitch)+.03,body.z-c*ahead+side*s,
        2.6*s+side*5*c,.55+Math.random()*.3,-2.6*c+side*5*s,false);
    }
    breath -= step;
    for (const p of pool) {
      if (p.life<=0) continue;
      p.life -= step;
      const drift = p.star ? 0 : .17;
      p.x += (p.vx+drift*Math.sin(p.life*9))*step;
      p.y += (p.vy+drift*3)*step;
      p.z += (p.vz-drift)*step;
      p.vx *= .97;
      p.vy *= .97;
      p.vz *= .97;
      if (p.y>=swell(p.x,p.z,time)) p.life = 0;
    }
  }
  function draw(shoal,swim,time,streams) {
    school.count = 0;
    for (const f of shoal.nearby) {
      if (Math.hypot(f.x-swim.x,f.z-swim.z,f.depth-swim.depth)>38) continue;
      const {x,y,z,yaw} = position(f,time);
      transform.position.set(x,y,z);
      transform.rotation.set(0,yaw-Math.PI/2,.12*Math.sin(time*3+f.phase));
      transform.updateMatrix();
      school.setMatrixAt(school.count++,transform.matrix);
    }
    school.instanceMatrix.needsUpdate = true;
    sparks.count = 0;
    for (const p of pool) {
      if (p.life<=0) continue;
      transform.matrix.makeScale(p.size,smooth(0,.32,p.life),Number(p.star));
      transform.matrix.setPosition(p.x,p.y,p.z);
      sparks.setMatrixAt(sparks.count++,transform.matrix);
    }
    if (streams) eachBubble(swim,time,(x,y,z,size,alpha)=>{
      if (sparks.count>=pool.length+180) return;
      transform.matrix.makeScale(size,alpha,0);
      transform.matrix.setPosition(x,y,z);
      sparks.setMatrixAt(sparks.count++,transform.matrix);
    });
    sparks.instanceMatrix.needsUpdate = true;
  }
  function reset() {
    trail = breath = 0;
    for (const p of pool) p.life = 0;
  }
  return {draw,advance,breatheOut,catchFish,reset};
}
