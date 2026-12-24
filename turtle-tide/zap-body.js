import * as THREE from 'three';

// How the zap in zap.js is drawn: a second, slightly bigger skin over the turtle, which shows only thin threads of lightning and a soft violet
// edge. It's on the same parts as the real skin, so it moves with every stroke. The threads slide along and never blink. With reduced motion
// they stay where they are. `coat` is from turtle.js.
const bigger = 1.035;
export function zapBody({coat,flex}) {
  const uniforms = {flex,time:{value:0},bright:{value:0}};
  // `bends` is for the flippers: true for the front ones, which bend at the tip, and false for the others. The threads run along each.
  const paint = bends=>new THREE.ShaderMaterial({
    uniforms, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
    vertexShader:`
      uniform float flex;
      varying vec3 at, norm, eye; varying float tip;
      void main() {
        vec3 p = position;
        ${bends ? 'p.y += p.x*p.x*flex;' : ''}
        vec3 size = vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));
        tip = position.x;
        at = position*size;
        norm = normalize(mat3(modelMatrix)*(normal/(size*size)));
        vec4 world = modelMatrix*vec4(p,1.);
        eye = cameraPosition-world.xyz;
        gl_Position = projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader:`
      uniform float time, bright;
      varying vec3 at, norm, eye; varying float tip;
      float chance(float n) { return fract(sin(n*127.1)*43758.5); }
      // Straight pieces between points that wander slowly from side to side, which is what makes it crooked.
      float crooked(float x, float own) {
        float k = floor(x), a = chance(k+own)*6.28, b = chance(k+1.+own)*6.28;
        return mix(sin(a+time*3.*(.6+chance(k-own))),sin(b+time*3.*(.6+chance(k+1.-own))),x-k);
      }
      // One thread along p.x. Only a piece of it shows, and that runs from one end to the other.
      vec2 thread(vec2 p, float middle, float own) {
        float path = middle+.050*crooked(p.x*7.,own)+.022*crooked(p.x*21.,own+40.), off = abs(p.y-path);
        float run = fract(p.x*.7+time*.75*(own>3. ? -1. : 1.)+own*.37), shown = smoothstep(0.,.12,run)*smoothstep(.72,.45,run);
        return shown*vec2(1.-smoothstep(.004,.010,off),exp(-off*42.));
      }
      void main() {
        if (bright<.004) discard;
        vec2 p = ${bends===null ? 'at.zx' : 'at.xz'}, found = vec2(0.);
        ${bends===null ? 'for (int i=0; i<5; i++) found += thread(p,-.29+.145*float(i),float(i)+1.)+.8*thread(p.yx,-.42+.2*float(i),float(i)+11.);'
          : `float middle = ${bends ? '.186*(2.32*tip*tip-.58*tip)' : '.154*1.15*tip*tip'};
        for (int i=0; i<3; i++) found += thread(p-vec2(0.,middle),-.055+.055*float(i),float(i)+21.);
        // They're nearly edge on to the camera, so a soft light runs out along them too.
        float wave = fract(tip*.8-time*.8);
        found.y += .75*smoothstep(0.,.3,wave)*smoothstep(1.,.5,wave);`}
        float edge = pow(1.-abs(dot(normalize(norm),normalize(eye))),2.5);
        gl_FragColor = vec4((vec3(1.,.97,1.)*min(1.2,found.x)+vec3(.50,.34,1.)*(.75*min(1.3,found.y)+.55*edge))*bright,1.);
      }`
  });
  const skins = {body:paint(null),front:paint(true),back:paint(false)};
  const layers = coat.map(({mesh,part})=>{
    const over = new THREE.Mesh(mesh.geometry,skins[part]);
    over.scale.setScalar(bigger);
    over.renderOrder = 4;
    over.layers.set(1); // Not in the reflection.
    mesh.add(over);
    return over;
  });
  let warm = 2; // It's drawn in the first frames of the page too, with nothing to see, so it's ready when it's needed.
  return function(zap,time,still) {
    const {bright} = zap, on = bright>.004 || warm>0;
    warm--;
    for (const l of layers) l.visible = on;
    uniforms.bright.value = bright*(still ? .8 : 1);
    uniforms.time.value = still ? 3 : time%60;
  };
}
