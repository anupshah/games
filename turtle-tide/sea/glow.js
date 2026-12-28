import * as THREE from 'three';

// What lights up in the sea after dark: plankton where the flippers have just been, a soft light round each jellyfish and flashlight fish, and
// the dots that sea fireflies leave. All of it is one draw.
// Distances are in metres and times in seconds.
export const wake = {
  many:560, // How many specks there can be at once,
  every:42, // and how many each flipper leaves for each metre that it moves.
  lasts:2.1, // How long one shines.
  spread:.13, // How far from the flipper's tip one can start.
  size:[.012,.036], // How big they are,
  cloud:[.17,.30], often:3 // and one in so many is a soft, faint cloud of light that joins the rest together.
};
const halos = 100, dots = {many:220, lasts:4.6};

export function glow(scene,{time,night}) {
  const most = halos+wake.many+dots.many, at = new Float32Array(most*4), light = new Float32Array(most*4);
  const geometry = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(2,2));
  geometry.instanceCount = most;
  const spots = new THREE.InstancedBufferAttribute(at,4), colours = new THREE.InstancedBufferAttribute(light,4);
  for (const a of [spots,colours]) a.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('at',spots); // Where it is, and its size, which is below 0 for a firefly's dot.
  geometry.setAttribute('light',colours); // Its colour, and when it lit up. A negative time is for one that stays lit.
  const mesh = new THREE.Mesh(geometry,new THREE.ShaderMaterial({
    uniforms:{time,night}, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
    vertexShader:`
      attribute vec4 at, light;
      uniform float time, night;
      varying vec2 v;
      varying vec3 tint;
      varying float speck;
      void main() {
        v = position.xy;
        float dot = step(at.w,-.0001), size = abs(at.w), age = light.w<0. ? 0. : (time-light.w)/mix(${wake.lasts.toFixed(2)},${dots.lasts.toFixed(2)},dot);
        vec4 p = viewMatrix*vec4(at.xyz,1.);
        float far = -p.z, own = fract(at.x*7.13+at.z*3.71);
        speck = size<.1 ? 1. : 0.;
        // Each speck twinkles slowly in its own time.
        float shine = light.w<0. ? 1. : smoothstep(0.,.05,age)*(1.-age)*mix(1.-age,1.,dot)*mix(1.,.62+.38*sin(time*(4.+5.*own)+own*40.),speck*(1.-dot));
        tint = night*light.rgb*shine*exp(-.028*far)*smoothstep(.5,1.6,far);
        // One that stays on is inside an animal, so bring it forward of the body.
        p.xyz *= 1.-(light.w<0. ? min(.3,.16/far) : 0.);
        p.xy += v*max(size,light.w<0. && size<.3 ? .0105*far : speck*mix(.0021,.0032,dot)*far);
        gl_Position = age>=1. || age<0. || size==0. ? vec4(0.,0.,2.,1.) : projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 v;
      varying vec3 tint;
      varying float speck;
      void main() {
        float r = length(v), soft = max(0.,1.-r);
        gl_FragColor = vec4(tint*mix(soft*soft*(3.-2.*soft)*.55,min(1.,soft*soft*1.6)+.5*smoothstep(.45,.1,r),speck),1.);
      }`
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 5;
  mesh.layers.set(1);
  scene.add(mesh);
  const between = ([a,b],t)=>a+(b-a)*t, was = {};
  let next = 0, owed = 0, last, spot = 0;
  function put(i,x,y,z,size,colour,born) {
    at.set([x,y,z,size],i*4);
    light.set([...colour,born],i*4);
  }
  // `glowing` gives each light that stays on: where it is, its size and its colour. By day nothing asks for them. `left` has the fireflies' new dots.
  return (player,glowing,now,few,left=[])=>{
    mesh.visible = night.value>0;
    if (!mesh.visible) return;
    const tips = [-1,1].map(side=>player.tip(side).clone()), lit = glowing();
    const dt = last===undefined ? 0 : now-last;
    last = now;
    if (dt>0 && dt<.2) {
      tips.forEach((tip,k)=>{
        const from = was[k] ?? tip, moved = Math.hypot(tip.x-from.x,tip.y-from.y,tip.z-from.z);
        owed += Math.min(moved,1)*wake.every*(few ? .5 : 1);
        const many = Math.floor(owed);
        owed -= many;
        for (let i=0; i<many; i++) {
          const t = Math.random(), cloud = next%wake.often===0, near = ()=>(Math.random()+Math.random()-1)*wake.spread, blue = Math.random();
          put(halos+next,...['x','y','z'].map(n=>from[n]+(tip[n]-from[n])*t+near()),between(cloud ? wake.cloud : wake.size,Math.random()**2),
            cloud ? [.010,.105,.140] : [.20+.35*(1-blue),.95,.80+.2*blue],now-dt*(1-t));
          next = (next+1)%wake.many;
        }
        was[k] = {x:tip.x,y:tip.y,z:tip.z};
      });
    }
    for (const d of left) {
      put(halos+wake.many+spot,d.x,d.y,d.z,-d.size,[.14,.52,1.15],now);
      spot = (spot+1)%dots.many;
    }
    for (let i=0; i<halos; i++) {
      const h = lit[i];
      h ? put(i,h.x,h.y,h.z,h.size,h.colour,-1) : put(i,0,0,0,0,[0,0,0],-1);
    }
    spots.needsUpdate = colours.needsUpdate = true;
  };
}
