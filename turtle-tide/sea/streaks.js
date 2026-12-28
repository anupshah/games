import * as THREE from 'three';
import { night, nightfall } from './night.js';
import { view } from '../rides/race.js';

const count = 110;
const box = 22; // They fill a cube this wide around the turtle, in metres.

// Thin lines of bubbles that stay where they are in the water, so they rush past
// at just the turtle's speed. They're drawn only during a race.
export function streaks(scene) {
  const uniforms = {night,turtle:{value:new THREE.Vector3()},way:{value:new THREE.Vector3()},alpha:{value:0}};
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1,2),new THREE.ShaderMaterial({
    uniforms, transparent:true, depthWrite:false, side:THREE.DoubleSide,
    vertexShader:`
      uniform vec3 turtle, way;
      uniform float alpha;
      varying vec2 v;
      varying float bright;
      void main() {
        vec3 seed = instanceMatrix[3].xyz*${box.toFixed(1)};
        vec3 p = turtle+mod(seed-turtle,${box.toFixed(1)})-${(box/2).toFixed(1)};
        vec3 line = way*(.55+.65*fract(seed.x*7.3));
        vec4 a = viewMatrix*vec4(p-line,1.), b = viewMatrix*vec4(p+line,1.);
        v = position.xy;
        vec4 q = mix(a,b,.5+.5*position.y);
        // Keep the lines away from the turtle, the lens and the air above.
        vec3 off = p-turtle;
        float beside = length(off-way*dot(off,way));
        bright = alpha*smoothstep(1.1,2.4,beside)*smoothstep(1.,3.,-max(a.z,b.z))*smoothstep(11.,7.,length(off))
          *smoothstep(-.1,-.5,p.y)*step(a.z,-.1)*step(b.z,-.1);
        vec2 along = b.xy/-b.z-a.xy/-a.z;
        along = length(along)>1e-5 ? normalize(along) : vec2(0.,1.);
        q.xy += vec2(-along.y,along.x)*position.x*(.024+.002*-q.z);
        gl_Position = projectionMatrix*q;
      }`,
    fragmentShader:nightfall+`
      varying vec2 v;
      varying float bright;
      void main() {
        float across = 1.-smoothstep(.1,.5,abs(v.x)), ends = 1.-v.y*v.y;
        gl_FragColor = vec4(stirred(vec3(.80,.97,1.)),bright*across*ends);
      }`
  }),count);
  const place = new THREE.Matrix4();
  for (let i=0; i<count; i++) mesh.setMatrixAt(i,place.setPosition(i*.7548777%1,i*.5698403%1,(i*.4301597+.37)%1));
  mesh.layers.set(1);
  mesh.frustumCulled = false;
  mesh.visible = false;
  scene.add(mesh);
  // `rush` runs from 0 to 1. `flows` is which way the turtle goes, when it isn't only swimming.
  return function(swim,body,rush,flows) {
    mesh.visible = rush>.01;
    if (!mesh.visible) return;
    uniforms.turtle.value.copy(body);
    uniforms.way.value.set(Math.sin(swim.heading)*swim.speed,-swim.push,-Math.cos(swim.heading)*swim.speed);
    if (flows) uniforms.way.value.set(...flows);
    uniforms.way.value.normalize();
    uniforms.alpha.value = rush*view.streaks;
  };
}
