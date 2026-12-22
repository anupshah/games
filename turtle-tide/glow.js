import * as THREE from 'three';
import { coming } from './pearl.js';
import { smooth } from './swim.js';

const half = 2; // Metres from the middle of the picture to its edge.

// A white pearl in a large clear bubble with a soft light round it. It always
// faces the camera, and it's brighter than the water at every depth.
export function glow(scene) {
  const uniforms = {time:{value:0},alpha:{value:0},centre:{value:new THREE.Vector3()},size:{value:1}};
  const bubble = new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
    uniforms, transparent:true, depthWrite:false,
    vertexShader:`
      uniform vec3 centre;
      uniform float size;
      varying vec2 v;
      void main() {
        v = position.xy*${half.toFixed(1)};
        vec4 p = viewMatrix*vec4(centre,1.);
        // A little larger far away, so it can be seen on a phone.
        p.xy += v*size*(1.+.6*smoothstep(7.,24.,-p.z));
        gl_Position = projectionMatrix*p;
      }`,
    fragmentShader:`
      uniform float time, alpha;
      varying vec2 v;
      vec3 sheen(float t) {
        return .82+.18*cos(6.283*(t+vec3(0.,.36,.68)));
      }
      void main() {
        float a = atan(v.y,v.x), r = length(v);
        float skin = .74+.018*sin(3.*a+time*1.7)+.014*sin(2.*a-time*1.3);
        float glow = pow(max(0.,1.-r/${half.toFixed(1)}),2.2);
        vec4 c = vec4(1.,.93,.98,.75*glow);
        float d = r/skin;
        // The bubble: nearly clear, with a bright edge that changes colour.
        float rim = smoothstep(.74,.95,d)*(1.-smoothstep(.96,1.,d));
        float inside = 1.-smoothstep(.96,1.,d);
        vec3 edge = sheen(a*.32+.25*r+time*.05);
        c.rgb = mix(c.rgb,edge,rim);
        c.a = max(c.a,max(.92*rim,.2*inside));
        float shine = (1.-smoothstep(.04,.085,abs(r-.56)))*smoothstep(.5,.2,abs(a-2.2));
        c = mix(c,vec4(1.),.9*shine);
        // The pearl, lit from above.
        float s = r/.34;
        if (s<1.) {
          vec3 n = vec3(v/.34,sqrt(max(0.,1.-s*s)));
          float light = .5+.5*dot(n,normalize(vec3(-.4,.75,.55)));
          vec3 pearl = mix(vec3(.86,.68,.86),vec3(1.,.985,.96),smoothstep(.12,.75,light));
          pearl = mix(pearl,sheen(.55*n.y+.35*n.x+.1),.4*(1.-n.z)+.12);
          pearl += .5*pow(max(0.,dot(n,normalize(vec3(-.38,.55,.75)))),40.);
          c = mix(c,vec4(pearl,1.),1.-smoothstep(.94,1.,s));
        }
        gl_FragColor = vec4(c.rgb,c.a*alpha);
      }`
  }));
  bubble.layers.set(1);
  bubble.frustumCulled = false;
  bubble.visible = false;
  scene.add(bubble);
  return function(pearl,time,still) {
    bubble.visible = !!pearl;
    if (!pearl) return;
    const come = smooth(0,1.2,pearl.age), go = pearl.leaving/coming.leaving;
    uniforms.time.value = still ? 0 : time;
    uniforms.alpha.value = come*smooth(1,.2,go);
    uniforms.size.value = .4+.6*come;
    uniforms.centre.value.set(pearl.x,-pearl.depth+(still ? 0 : .12*Math.sin(time*1.1)),pearl.z);
  };
}
