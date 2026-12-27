import * as THREE from 'three';
import { smooth } from '../sea/sand.js';
import { haze } from '../sea/water.js';

// Water that swirls round a stream, as seen from inside: a tunnel of long bands that wind round its edge, turn slowly and move along with it. It's
// one mesh, bent to follow the stream on each frame, so it works for any `way` like the one in rides.js. Distances are in metres.
export const swirl = {
  behind:9, ahead:62, // How much of the stream it's drawn along, from the turtle.
  pitch:56, // How far along a band goes round once. Longer is calmer, because the turtle swims past them.
  spins:.035, flows:4, // How many times a second it turns, and how fast it moves along.
  wide:1.06, // How wide it is, next to the stream.
  clear:[2.5,9], fades:[30,54], // It's faint this near the camera and gone by the first of these, and it fades out over the other two, so it never hides what's ahead.
  bright:.56,
  top:[.15,1.5], // It fades out this far under the top of the water.
  foam:0 // How much white foam there is on it.
};
const rings = 40, sides = 40;

// `look` can have other values, for a stream of another kind.
export function vortex(scene,{ripple},look) {
  const {pitch,clear,fades,bright,wide:wider,top,foam} = {...swirl,...look};
  const many = (rings+1)*(sides+1), points = new Float32Array(many*3), marks = new Float32Array(many*3), faces = [];
  for (let i=1; i<=rings; i++) for (let k=1; k<=sides; k++) {
    const at = i*(sides+1)+k, before = at-sides-1;
    faces.push(at,at-1,before,at-1,before-1,before);
  }
  const geometry = new THREE.BufferGeometry(), position = new THREE.BufferAttribute(points,3), mark = new THREE.BufferAttribute(marks,3);
  for (const a of [position,mark]) a.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position',position);
  geometry.setAttribute('mark',mark); // How far round, how far along and how bright.
  geometry.setIndex(faces);
  const uniforms = {ripple,spin:{value:0},flow:{value:0},outside:{value:0},wind:{value:1/pitch}};
  const mesh = new THREE.Mesh(geometry,new THREE.ShaderMaterial({
    uniforms, transparent:true, depthWrite:false, side:THREE.DoubleSide,
    vertexShader:`
      attribute vec3 mark;
      varying vec3 v, at;
      varying float far;
      void main() {
        v = mark;
        vec4 p = viewMatrix*vec4(position,1.);
        at = p.xyz;
        far = length(p.xyz);
        gl_Position = projectionMatrix*p;
      }`,
    fragmentShader:`
      uniform sampler2D ripple;
      uniform float spin, flow, outside, wind;
      varying vec3 v, at;
      varying float far;
      void main() {
        float seen = v.z*smoothstep(${clear.map(n=>n.toFixed(1))},far)*smoothstep(${fades[1].toFixed(1)},${fades[0].toFixed(1)},far);
        // From outside, its edge would be a hard line, so it fades where the water is seen side on.
        vec3 across = cross(dFdx(at),dFdy(at));
        seen *= mix(1.,smoothstep(.05,.6,abs(dot(across,at))/max(1e-9,length(across)*far)),outside);
        if (seen<.01) discard;
        // Along a band, only on changes. Going once round adds a whole number to turn, so there's no seam.
        float on = v.y-flow, turn = v.x+on*wind-spin;
        float thin = texture2D(ripple,vec2(turn*4.,on*.011)).b, soft = texture2D(ripple,vec2(turn+.37,on*.004+.5)).b;
        float arms = .5+.5*sin(6.2832*(turn*4.+.35*(soft-.5)));
        float cover = .55*arms*arms*arms+.75*smoothstep(.50,.74,thin)*(.35+.65*arms)+.10*smoothstep(.4,.7,soft);
        float white = smoothstep(.5,.75,thin);
        ${foam ? `// Clumps of foam that are short enough to be seen going by.
        float clumps = texture2D(ripple,vec2(turn*7.+.2,on*.05)).b*.6+texture2D(ripple,vec2(turn*3.,on*.021+.3)).b*.4;
        float foam = smoothstep(.50,.66,clumps)*(.4+.6*arms);
        cover += ${foam.toFixed(2)}*foam;
        white = max(white,foam);` : ''}
        cover *= ${bright.toFixed(2)}*seen*exp(-.3*(${haze('far')}));
        if (cover<.008) discard;
        gl_FragColor = vec4(mix(vec3(.50,.86,.97),vec3(.90,1.,1.),white),cover);
      }`
  }));
  Object.assign(mesh,{frustumCulled:false,visible:false,renderOrder:2});
  mesh.layers.set(1);
  scene.add(mesh);
  const round = Array.from({length:sides+1},(_,k)=>[Math.sin(k*2*Math.PI/sides),Math.cos(k*2*Math.PI/sides)]);
  return {
    mesh,
    hide() { mesh.visible = false; },
    // `s` is how far along the `way` the turtle is, `long` how long that is, `radius` how wide, and `much` from 0 to 1. With reduced motion,
    // `still`, it stays the same all round the turtle. `behind` is more for one that's seen from `outside`, which is from 0 to 1.
    // `flow` is how far the water has moved along, `spin` how many times it has gone round, and `wind` how many times the bands go round in a metre.
    draw(way,s,{long,radius,much,time,still,behind=swirl.behind,outside=0,flow=still ? s : swirl.flows*time,spin=still ? 0 : swirl.spins*time%1,wind=1/pitch}) {
      mesh.visible = much>.01;
      if (!mesh.visible) return;
      const wide = radius*wider;
      for (let i=0, n=0; i<=rings; i++) {
        // The rings are closer together near the turtle.
        const t = i/rings, at = s-behind+(behind+swirl.ahead)*(.55*t+.45*t*t), {x,z,yaw} = way.at(at), c = Math.cos(yaw), d = Math.sin(yaw), middle = way.level(at);
        const bright = much*smooth(-3,5,at)*smooth(long+4,long-10,at)*smooth(0,.08,t);
        for (let k=0; k<=sides; k++, n+=3) {
          const [a,b] = round[k], y = -middle+wide*b;
          points[n] = x+c*wide*a;
          points[n+1] = Math.min(-.1,y);
          points[n+2] = z+d*wide*a;
          marks[n] = k/sides;
          marks[n+1] = at;
          marks[n+2] = bright*smooth(...top,-y);
        }
      }
      position.needsUpdate = mark.needsUpdate = true;
      uniforms.outside.value = outside;
      uniforms.flow.value = flow;
      uniforms.spin.value = spin;
      uniforms.wind.value = wind;
    }
  };
}
