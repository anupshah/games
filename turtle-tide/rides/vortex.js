import * as THREE from 'three';
import { mix, send as upload } from '../sculpt.js';
import { night, nightfall } from '../sea/night.js';
import { between, smooth } from '../sea/sand.js';
import { haze } from '../sea/water.js';

// Water that swirls round a stream, as seen from inside: a tunnel of long bands that wind round its edge, turn and move along with it. It's
// one mesh, bent to follow the stream on each frame, so it works for any `way` like the one in rides.js. Distances are in metres.
export const swirl = {
  behind:9, ahead:62, // How much of the stream it's drawn along, from the turtle.
  pitch:56, // How far along a band goes round once. Longer is calmer, because the turtle swims past them.
  flows:4, // How fast it moves along.
  wide:1.06, // How wide it is, next to the stream.
  clear:[2.5,9], fades:[30,54], // It's faint this near the camera and gone by the first of these, and it fades out over the other two, so it never hides what's ahead.
  bright:.56,
  frothy:[9,27], // Its white foam fades out over these, so that the rings and nets ahead have dark water behind them.
  top:[.15,1.5] // It fades out this far under the top of the water.
};
const rings = 40, sides = 40;

const foam = [.93,1,1], plankton = [.22,.95,1]; // The colours of flecks in the light and in the dark, where they glow. The dark is a ride or a night dive.
// A set of `n` streaks. Each has a place, a width, half of its length and which way that goes, and how bright it is.
export function streaked(scene,n) {
  const spots = new Float32Array(n*4), ways = new Float32Array(n*4), geometry = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(2,2));
  const [spot,going] = [spots,ways].map(a=>new THREE.InstancedBufferAttribute(a,4).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('spot',spot); // Where it is, and how wide.
  geometry.setAttribute('going',going); // Which way it goes, as long as it is, and how bright.
  geometry.instanceCount = n;
  const tint = {value:[...foam]}, mesh = new THREE.Mesh(geometry,new THREE.ShaderMaterial({uniforms:{tint}, transparent:true, depthWrite:false, side:THREE.DoubleSide,
    vertexShader:`
      attribute vec4 spot, going;
      varying vec2 v;
      varying float bright;
      void main() {
        vec4 a = viewMatrix*vec4(spot.xyz-going.xyz,1.), b = viewMatrix*vec4(spot.xyz+going.xyz,1.), p = mix(a,b,.5+.5*position.y);
        float far = length(p.xyz);
        bright = going.w*smoothstep(1.2,3.5,-max(a.z,b.z))*exp(-.3*(${haze('far')}));
        vec2 along = b.xy/min(-.1,b.z)-a.xy/min(-.1,a.z);
        along = length(along)>1e-5 ? -normalize(along) : vec2(0.,1.);
        // Far ones stay wide enough to see.
        p.xy += (vec2(-along.y,along.x)*position.x+along*position.y)*(spot.w+.0016*-p.z);
        v = position.xy;
        gl_Position = projectionMatrix*p;
      }`,
    fragmentShader:`
      uniform vec3 tint;
      varying vec2 v;
      varying float bright;
      void main() {
        float shape = (1.-smoothstep(.2,1.,abs(v.x)))*(1.-v.y*v.y);
        if (shape*bright<.01) discard;
        gl_FragColor = vec4(tint,shape*bright);
      }`}));
  Object.assign(mesh,{frustumCulled:false,visible:false,renderOrder:3});
  mesh.layers.set(1);
  scene.add(mesh);
  return {mesh,tint,spots,ways,send(count) { geometry.instanceCount = count; upload(count,spot,going); }};
}

// Flecks of foam that go along and round with the water, `most` of them at once. `long` and `wide` are the sizes of one.
const fleck = {long:[.2,1.7], wide:[.04,.12], bright:.95};
export function flecks(scene,most) {
  const {mesh,tint,spots,ways,send} = streaked(scene,most);
  const own = Array.from({length:most},(_,i)=>[i*.7548777%1,i*.5698403%1,(i*.4301597+.37)%1,(i*.6180340+.11)%1]);
  return {
    hide() { mesh.visible = false; },
    // `many` of them fill the stream for `along` metres on from `from`, and fade out over the last `fades` of those. `out` is how far from the
    // middle they are, as a share of the way to the side. The rest is as in vortex(). A negative `spin` goes round the other way.
    // `glow` is from 0 for white foam to 1 for plankton that glows.
    draw(way,from,{many,along,out:apart,fades,long,radius,much,flow,spin,still,glow=0}) {
      mesh.visible = much>.01;
      if (!mesh.visible) return;
      tint.value = mix(foam,plankton,Math.max(glow,.9*night.value));
      for (let i=0; i<many; i++) {
        const [a,b,c,d] = own[i];
        const s = from+(((a*along+flow-from)%along)+along)%along, angle = 2*Math.PI*(b+spin), out = radius*between(apart,Math.sqrt(c));
        const {x,z,yaw} = way.at(s), side = out*Math.cos(angle), depth = way.level(s)+out*Math.sin(angle), k = i*4;
        const half = between(fleck.long,d*d)/2, turn = still ? 0 : (spin<0 ? -.35 : .35)*out/radius*half;
        spots[k] = x+side*Math.cos(yaw);
        spots[k+1] = -Math.max(.2,depth);
        spots[k+2] = z+side*Math.sin(yaw);
        spots[k+3] = between(fleck.wide,a);
        ways[k] = Math.sin(yaw)*half-Math.sin(angle)*Math.cos(yaw)*turn;
        ways[k+1] = -Math.cos(angle)*turn;
        ways[k+2] = -Math.cos(yaw)*half-Math.sin(angle)*Math.sin(yaw)*turn;
        ways[k+3] = much*fleck.bright*(.45+.55*d)*smooth(0,6,s-from)*smooth(along,along-fades,s-from)*smooth(-2,4,s)*smooth(long+3,long-8,s)*smooth(.2,1.2,depth);
      }
      send(many);
    }
  };
}

// `look` can have other values, for a stream of another kind.
export function vortex(scene,{ripple},look) {
  const {pitch,clear,fades,frothy,bright,wide:wider,top} = {...swirl,...look};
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
  const uniforms = {ripple,night,spin:{value:0},flow:{value:0},outside:{value:0},wind:{value:1/pitch}, foam:{value:0}};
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
    fragmentShader:nightfall+`
      uniform sampler2D ripple;
      uniform float spin, flow, outside, wind, foam;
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
        // Clumps of foam that are short enough to be seen going by.
        float clumps = texture2D(ripple,vec2(turn*7.+.2,on*.05)).b*.6+texture2D(ripple,vec2(turn*3.,on*.021+.3)).b*.4;
        float froth = smoothstep(.50,.66,clumps)*(.4+.6*arms)*smoothstep(${frothy[1].toFixed(1)},${frothy[0].toFixed(1)},far);
        cover += foam*froth;
        white = max(white,froth*min(1.,foam));
        cover *= ${bright.toFixed(2)}*seen*exp(-.3*(${haze('far')}));
        if (cover<.008) discard;
        gl_FragColor = vec4(stirred(mix(vec3(.50,.86,.97),vec3(.90,1.,1.),white)),cover);
      }`
  }));
  Object.assign(mesh,{frustumCulled:false,visible:false,renderOrder:2});
  mesh.layers.set(1);
  scene.add(mesh);
  const round = Array.from({length:sides+1},(_,k)=>[Math.sin(k*2*Math.PI/sides),Math.cos(k*2*Math.PI/sides)]);
  return {
    mesh,
    hide() { mesh.visible = false; },
    // `s` is how far along the `way` the turtle is, `long` how long that is, `radius` how wide, and `much` from 0 to 1. `behind` is
    // more for one that's seen from `outside`, which is from 0 to 1. `foam` is how much white foam there is on it.
    // `flow` is how far the water has moved along, `spin` how many times it has gone round, and `wind` how many times the bands go round in a metre.
    draw(way,s,{long,radius,much,flow,spin,foam=0,behind=swirl.behind,outside=0,wind=1/pitch}) {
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
      uniforms.foam.value = foam;
    }
  };
}
