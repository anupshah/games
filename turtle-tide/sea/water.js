import * as THREE from 'three';
import { aloft, bending, looming, opening, sizeFor } from './aloft.js';
import { greenness } from './kelp.js';
import { afterDark, night } from './night.js';
import { randomSource } from './outcrops.js';
import { hides } from './sand.js';
import { surge, liftShader, numbers, surgeShader } from './surge.js';
import { waves } from '../turtle/swim.js';

// A seamless height field. Store its slopes too, so fine ripples don't need
// extra geometry. All wavelengths divide the same 24 m patch of ocean.
function ripples() {
  const n = 256;
  const height = new Float32Array(n*n);
  const random = randomSource(17);
  const mix = (a,b,t) => a + (b-a)*t*t*(3-2*t);
  for (const cells of [4, 8, 16, 32, 64]) {
    const lattice = Float32Array.from({ length: cells*cells }, () => random()-.5);
    const at = (x,y) => lattice[x % cells + (y % cells)*cells];
    for (let i = 0; i < n*n; i++) {
      const u = i%n * cells/n, v = Math.floor(i/n) * cells/n;
      const x = Math.floor(u), y = Math.floor(v);
      height[i] += mix(mix(at(x,y), at(x+1,y), u-x),
        mix(at(x,y+1), at(x+1,y+1), u-x), v-y) * (4/cells)**.75;
    }
  }
  const pixels = new Uint8ClampedArray(n*n*4);
  for (let i = 0; i < n*n; i++) {
    const row = i - i%n;
    pixels[4*i] = 128 + 1360*(height[row+(i+1)%n] - height[row+(i+n-1)%n]);
    pixels[4*i+1] = 128 + 1360*(height[(i+n)%(n*n)] - height[(i+n*n-n)%(n*n)]);
    pixels[4*i+2] = 128 + 145*height[i];
    pixels[4*i+3] = 255;
  }
  const texture = new THREE.DataTexture(new Uint8Array(pixels.buffer), n, n);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

const common = `
  uniform sampler2D ripple;
  uniform float time;
  const vec3 sun = vec3(-.32, 1., -.46);
  vec2 slope(vec2 p) {
    vec2 uv = p/24.;
    return texture2D(ripple, uv*2. + time*vec2(.018,.013)).rg
      + texture2D(ripple, uv.yx*3. + time*vec2(-.027,.012)).gr - 1.;
  }
`;

// The same sum as `hidden` in faraway.js, for a shader.
export const haze = far => `${hides[0]}*${far}+${hides[1]}*${far}*${far}`;

// Project a single animated light field onto every surface and into the
// water column. R = fine caustics, G = clusters of focused sunlight.
function lightField(uniforms) {
  const target = new THREE.WebGLRenderTarget(512, 512, {
    depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter,
    wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2,2), new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position, 1.); }`,
    fragmentShader: common + `
      varying vec2 vUv;
      vec2 seed(vec2 p) {
        p = mod(p, 19.);
        return .5 + .36*sin(vec2(dot(p,vec2(11.4,91.7)),dot(p,vec2(32.3,18.6))) + time*.76);
      }
      float network(vec2 p) {
        vec2 near = vec2(4.);
        for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++) {
          vec2 cell = vec2(float(i),float(j));
          vec2 delta = cell + seed(floor(p)+cell) - fract(p);
          float d = dot(delta,delta);
          near = vec2(min(d,near.x),min(max(d,near.x),near.y));
        }
        return exp(-9.*(near.y-near.x));
      }
      void main() {
        vec2 s = slope(vUv * 24.);
        vec2 uv = vUv + s*.015;
        float caustic = network(uv*19.)*(.6+.4*s.x);
        // Elongated folds let adjacent rays share pools of light instead
        // of averaging the whole field to an even haze.
        float warp = texture2D(ripple, vUv + time*vec2(.011,.002)).b;
        vec2 band = vec2(vUv.x + .038*warp, vUv.y);
        float focus = texture2D(ripple,band + time*vec2(-.008,.003)).b;
        float strand = texture2D(ripple,band*vec2(4.,1.)+time*vec2(.043,.009)).b;
        float broad = smoothstep(.36,.77,focus);
        float narrow = smoothstep(.42,.74,strand);
        float core = texture2D(ripple,band*vec2(10.,1.) - time*vec2(.064,.001)).b;
        narrow *= .38 + .92*smoothstep(.41,.62,core);
        gl_FragColor = vec4(caustic, broad*(.10 + .83*narrow + .07*caustic), 0., 1.);
      }`
  }));
  const camera = new THREE.Camera();
  uniforms.lightMap = { value: target.texture };
  return renderer => {
    renderer.setRenderTarget(target);
    renderer.render(quad, camera);
    renderer.setRenderTarget(null);
  };
}

// The people paddling, for the parts of the sea that they change: rings round their legs at the top of the water, and
// their shadows on the sand. There are none anywhere else, so it costs nothing there.
const most = 10;
export const paddled = `
  uniform float waders;
  uniform vec3 wader[${most}]; // Where each is, and how big they are.
`;
// Every one of them is looked at for each pixel of the sand, so only the nearest few have a shadow and make ripples.
export function ashore(uniforms,people) {
  const {x,z} = uniforms.turtle.value, far = p=>Math.hypot(p.x-x,p.z-z);
  uniforms.waders.value = Math.min(most,people.length);
  [...people].sort((a,b)=>far(a)-far(b)).slice(0,most).forEach((p,i)=>uniforms.wader.value[i].set(p.x,p.z,p.size));
}
export const waderShadow = `
  float waderShade(vec3 at) {
    float shade = 1.;
    for (int i=0; i<${most}; i++) {
      if (float(i)>=waders) break;
      // It falls away from the feet, on the side away from the sun.
      vec2 d = at.xz-wader[i].xy, way = vec2(.32,.46)*max(.4,-at.y);
      float t = clamp(dot(d,way)/dot(way,way),0.,1.), far = length(d-t*way);
      shade *= 1.-mix(.5,.3,t)*exp(-far*far/(mix(.05,.13,t)*wader[i].z));
    }
    return shade;
  }
`;

const ocean = common + `
  uniform sampler2D lightMap;
  uniform vec3 turtle;
  uniform vec3 forwardRay;
  uniform bool economy;
  uniform float tank;
  uniform float green;
  uniform float dark; // How much of the daylight is gone, on a ride into the dark. What glows stays as bright.
  uniform float storm, flash; // How stormy it is, and how much lightning there is in the water. Both run from 0 to 1.
  uniform float night; // 1 for a dive after dark. The moon is where the sun would be, so its shafts and ripples fall the same way.
  varying vec3 world;
  float glows = 0.; // How much of its own light something has. After dark that much of it is as bright as by day.
  ${afterDark}
  vec2 projection(vec3 p) { return (p.xz - sun.xz*p.y)/24.; }
  float caustic(vec3 p) {
    return texture2D(lightMap, projection(p)).r * exp(min(0.,p.y)*.17);
  }
  vec3 blue(vec3 ray) {
    float day = exp(min(0., cameraPosition.y)*(.068+.022*green));
    float up = smoothstep(-.8, .55, ray.y);
    float gap = pow(max(0., dot(ray,forwardRay)), 18.);
    vec3 water = mix(vec3(.012,.115,.265), vec3(.005,.58,.77), up);
    water = mix(water,mix(vec3(.002,.066,.062),vec3(.025,.50,.385),up),green);
    water = mix(water,dot(water,vec3(.2,.5,.3))*vec3(.62,.98,1.22),.5*storm)*(1.-.5*storm);
    vec3 bolt = flash*vec3(.27,.38,.50)*(.22+.78*up)*max(.45,day);
    float high = max(0.,dot(ray,normalize(sun)));
    vec3 open = water * mix(vec3(.22,.34,.65),vec3(1.),day)
      + vec3(.0,.17,.15)*gap*max(.36,day)*(1.-.6*storm) + vec3(.16,.21,.18)*(1.-storm)*pow(high,6.);
    if (night>0.) {
      vec3 after = mix(mix(vec3(.008,.034,.102),vec3(.006,.038,.056),green),mix(vec3(.026,.200,.370),vec3(.026,.200,.225),green),up)*mix(.66,1.,day)*(1.-.4*storm)
        + vec3(.02,.09,.12)*gap + vec3(.24,.38,.43)*(1.-.8*storm)*max(.5,day)*(.55*pow(high,5.)+.6*pow(high,26.));
      open = mix(open,after,night);
    }
    return bolt + (1.-dark) * open + dark*vec3(.002,.008,.022);
  }

  // March only this far. Opaque geometry writes depth, so even a close
  // flipper cuts the integration short. Use wider footprints far away.
  vec3 beams(vec3 ray, float reach) {
    vec2 start = projection(cameraPosition);
    vec2 travel = projection(ray)*reach;
    float count = economy ? 14. : 28.;
    float stepSize = reach/count;
    float lod = log2(max(1.,length(travel*vec2(175.,41.))/count));
    float light = 0.;
    for (int i=0; i<28; i++) {
      if (float(i)>=count) break;
      float f = (float(i)+.5)/count;
      float y = cameraPosition.y + ray.y*f*reach;
      float shaft = textureLod(lightMap,start+f*travel,lod + f*.47).g;
      light += shaft * exp(min(0.,y)*.095 - f*reach*.105);
    }
    float scatter = .34 - .18*max(ray.y,0.);
    return (1.-dark)*(1.-.8*storm) * light * scatter * (1.+.3*green) * stepSize * mix(mix(vec3(.58,.92,.91),vec3(.42,.92,.66),green),vec3(.27,.46,.58),night);
  }

  vec3 immerse(vec3 colour) {
    // Subtle spatial dithering for the long blue gradients.
    float grain = fract(52.982*fract(dot(gl_FragCoord.xy, vec2(.06711,.005838))));
    if (tank>0.) {
      // The model on the pause screen is seen through the top of the water, which takes the red
      // out first. So whatever is deeper is bluer.
      float under = max(0.,-world.y);
      vec3 water = mix(vec3(.04,.66,.76),vec3(.01,.33,.62),smoothstep(.2,3.,under));
      return mix(colour*exp(-tank*under*vec3(.36,.09,.04)),water,1.-exp(-tank*.27*under)) + (grain-.5)/255.;
    }
    vec3 dir = world-cameraPosition;
    float dist = length(dir);
    vec3 ray = dir/dist;
    vec3 full = beams(ray,min(30.,dist)), shafts = full;
    #if defined(CREATURE) || defined(FAINT)
      shafts *= .45;
    #endif
    float haze = ${haze('dist')};
    #ifdef REEF
      // Clear the approach without changing the blue beyond the next pillars.
      haze *= mix(.24,1.,smoothstep(21.,34.,dist));
    #endif
    #ifdef KELP
      haze *= mix(.42,1.,smoothstep(26.,54.,dist));
    #endif
    #ifdef CREATURE
      // Show a large animal's outline well before the turtle reaches it.
      #if defined(WHALE)
        haze *= clearing;
      #elif defined(DANGER)
        // A player has to see a dangerous one in time to steer away at a race's speed.
        haze *= mix(.13,1.,smoothstep(38.,66.,dist))*(1.-.6*night);
      #else
        haze *= mix(.34,1.,smoothstep(26.,64.,dist));
      #endif
    #endif
    #ifdef FAINT
      haze *= clearing;
    #endif
    haze *= 1.-.62*night*min(1.,glows); // Light carries further through dark water.
    float visibility = exp(-haze);
    vec3 result = mix(blue(ray), colour, visibility);
    result += (1.-exp(-shafts)) * (1.-result) * smoothstep(0.,6.,dist);
    #if defined(FAINT) || defined(WHALE)
      // One of these can come and go in the blue, wherever it is. It's mixed with the open water
      // behind it, light and all, or the last of it would be a dark outline.
      if (shown<1.) {
        vec3 open = blue(ray);
        if (dist<30.) full = beams(ray,30.);
        open += (1.-exp(-full)) * (1.-open);
        result = mix(open,result,shown);
      }
    #endif
    return result + (grain-.5)/255.;
  }
`;

const broad = waves.map(([amp,a,b,rate]) => `
  {
    vec2 k = vec2(${a},${b});
    float phase = dot(k,world.xz) + ${rate} * time;
    world.y += ${amp} * sin(phase);
    gradient += ${amp} * k * cos(phase);
  }`).join('')+liftShader;

// Move the foam and the surface together when the whale leaps.
export const breakers = `
      uniform vec4 takeoff, impact;
      // A train of short, steep waves. The leading crest of the landing travels with the wave that rolls the turtle.
      void rings(inout vec3 world, inout vec2 gradient, inout float crest, vec4 source, float speed, float lengthOfWave) {
        if (source.w<=0.) return;
        vec2 d = world.xz-source.xy;
        float r = length(d), behind = 4.+source.z*speed-r;
        if (behind<0. || r>38.) return;
        float strength = source.w*smoothstep(0.,2.,behind)*(1.-smoothstep(18.,38.,r));
        // Crossing ripples break up the rings, especially where the spray comes back down.
        float chop = sin(dot(d,vec2(.83,.49))+source.z*2.)+.52*sin(dot(d,vec2(-1.3,1.1))-source.z*3.);
        float phase = (r-source.z*speed)*lengthOfWave+.83*chop;
        float h = strength*(.68*sin(phase)+.32*sin(phase*1.73));
        // Only lift the water. A trough must never expose a camera just below the surface.
        world.y += .5*(strength+h);
        gradient += .5*strength*lengthOfWave*(.68*cos(phase)+.554*cos(phase*1.73))*d/max(.1,r);
        crest += max(0.,h)*(.65+.22*chop);
      }
      void breakers(inout vec3 world, inout vec2 gradient, inout float crest) {
        rings(world,gradient,crest,takeoff,6.,2.2);
        rings(world,gradient,crest,impact,11.,1.6);
      }`;

// The same 320 by 320 cells in one instanced draw. Tile centres and
// vertices are in whole cells so both sides of a seam use the same point.
const spacing = .3, cells = 20, across = 16, half = cells*across/2;
export function surfaceTiles(mesh, extraLift=()=>0) {
  const {geometry} = mesh, tile = geometry.attributes.tile;
  const lift = waves.reduce((sum,[amp])=>sum+Math.abs(amp),0)+surge.waves.reduce((sum,w)=>sum+Math.abs(w.high),0);
  const box = new THREE.Box3(), edge = cells*spacing/2+.01;
  return frustum=>{
    const height = lift+extraLift();
    let count = 0;
    for (let i=cells/2-half; i<half; i+=cells) for (let j=cells/2-half; j<half; j+=cells) {
      const x = mesh.position.x+i*spacing, z = mesh.position.z+j*spacing;
      box.min.set(x-edge,-lift-.01,z-edge);
      box.max.set(x+edge,height+.01,z+edge);
      if (frustum.intersectsBox(box)) tile.setXY(count++,i,j);
    }
    geometry.instanceCount = count;
    tile.needsUpdate = true;
  };
}

// The waves in a storm: how high each is, which way it runs, how close together its crests are, and how fast it goes.
const squally = [['1.05','.42','.19','2.1'],['.65','-.38','.71','-2.7'],['.34','1.25','-.62','3.9']];
function surface(uniforms) {
  const geometry = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(cells,cells,cells,cells));
  geometry.rotateX(-Math.PI/2);
  const tile = new THREE.InstancedBufferAttribute(new Float32Array(across*across*2),2);
  tile.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('tile',tile);
  // Use the same Float32 coordinates as PlaneGeometry. Multiplying by .3
  // in the shader can round differently and shift highlights by a pixel.
  const metre = Float32Array.from({length:half+1},(_,i)=>i*spacing);
  return new THREE.Mesh(geometry, new THREE.ShaderMaterial({
    uniforms:{...uniforms,metre:{value:metre}}, side: THREE.DoubleSide,
    vertexShader: surgeShader + `
      uniform float time;
      varying vec3 world;
      varying vec2 gradient;
      varying float crest;
      ${breakers}
      uniform float storm;
      // Steep waves that cross each other. They only lift the water, as the rings do.
      void heave(inout vec3 world, inout vec2 gradient) {
        vec2 at = world.xz;
        ${squally.map(([high,a,b,rate])=>`{
          vec2 k = vec2(${a},${b});
          float phase = dot(k,at)+${rate}*time;
          world.y += storm*${high}*(.5+.5*sin(phase));
          gradient += storm*${high}*.5*k*cos(phase);
        }`).join('')}
      }
      attribute vec2 tile;
      uniform float metre[${half+1}];
      void main() {
        vec2 cell = position.xz+tile;
        vec2 grid = sign(cell)*vec2(metre[int(abs(cell.x))],metre[int(abs(cell.y))]);
        world = (modelMatrix*vec4(grid.x,0.,grid.y,1.)).xyz;
        gradient = vec2(0.);
        ${broad}
        crest = 0.;
        breakers(world,gradient,crest);
        if (storm>0.) heave(world,gradient);
        gl_Position = projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader: ocean + paddled + `
      uniform sampler2D mirror;
      uniform mat4 mirrorView;
      uniform float mirrorStrength;
      uniform vec3 contact;
      varying float crest;
      uniform vec3 surfaceView;
      uniform vec3 moon; // Which way the full moon is while a whale leaps.
      uniform vec4 takeoff, impact;
      uniform vec3 breach;
      uniform vec3 opening;
      uniform vec2 travel;
      uniform sampler2D aloft, aloftDepth;
      uniform vec2 aloftReach;
      uniform bool aloftOn;
      uniform vec3 aloftSize;
      uniform float aloftBend;
      varying vec2 gradient;

      // Wind ripples run across the slower swells. Filter the short waves
      // as they approach a pixel, especially when looking along the surface.
      // Raindrops hit the water, one at a time in each square, and a ring spreads out from each.
      vec2 rain(vec2 p, float size, float rate) {
        vec2 cell = floor(p/size), h = fract(sin(mod(vec2(dot(cell,vec2(127.1,311.7)),dot(cell,vec2(269.5,183.3))),628.318))*4375.85);
        float t = time*rate+h.x*7., turn = floor(t), age = t-turn;
        vec2 spot = .3+.4*fract(h+turn*vec2(.618,.382)), d = (fract(p/size)-spot)*size;
        float r = length(d), front = .3*size*age, wide = .05+.05*age;
        return d/max(r,.01)*sin((r-front)*40.)*exp(-pow((r-front)/wide,2.))*(1.-age)*1.1;
      }
      vec2 rippling(vec2 p) {
        vec2 coarse = slope(p);
        vec2 q = p + .055*coarse;
        q += .18*texture2D(ripple,p*.065+time*vec2(.018,-.009)).bb;
        vec2 wind = texture2D(ripple, q*vec2(.28,.63) + time*vec2(.035,-.11)).rg-.5;
        vec2 detail = texture2D(ripple, q.yx*vec2(1.33,.62) + time*vec2(.17,.055)).gr-.5;
        vec2 normal = .32*coarse + wind*vec2(.095,.21) + .14*detail;
        if (!economy) {
          vec2 capillary = texture2D(ripple,p*vec2(3.,5.)+time*vec2(.19,-.34)).rg-.5;
          normal += .075*capillary;
        }
        // The tip of the snout interrupts the wave field at the waterline.
        vec2 delta = p-contact.xy;
        float radius = length(delta);
        float ring = sin(52.*radius-time*10.)*.155*exp(-4.*radius);
        vec2 across = vec2(-travel.y,travel.x);
        vec2 wake = vec2(dot(delta,across), -dot(delta,travel));
        float crest = abs(wake.x)-.32*wake.y;
        float trail = .11*sin(48.*crest+time*4.)*exp(-8.*abs(crest)-max(0.,wake.y))
          * smoothstep(0.,.24,wake.y);
        vec2 wakeSlope = across*sign(wake.x) + .35*travel;
        normal += (delta/max(radius,.01)*ring + wakeSlope*trail)*contact.z;
        for (int i=0; i<${most}; i++) {
          if (float(i)>=waders) break;
          vec2 d = p-wader[i].xy;
          float r = length(d);
          if (r<4.) normal += d/max(r,.05)*sin(17.*r-time*6.-float(i)*2.)*.13*exp(-1.1*r);
        }
        if (storm>0.) normal += storm*(rain(p,2.1,1.4)+rain(p+7.3,1.3,1.9));
        return normal;
      }

      vec3 daylight(vec3 view, float blur) {
        // Directions outside the water. The sun refracts into the same
        // underwater direction used to project the shafts and caustics.
        vec3 solar = refract(normalize(sun),vec3(0.,-1.,0.),1.333);
        vec2 uv = .49*view.xz/(.48+max(0.,view.y)) + vec2(.0017,.0008)*time;
        float cloud = textureLod(ripple,uv,1.5).b + .43*textureLod(ripple,uv*2.48,2.).b;
        cloud += .21*textureLod(ripple,uv*5.03,2.5).b;
        float horizon = pow(1.-clamp(view.y,0.,1.),2.);
        vec3 sky = mix(vec3(.30,.78,1.),vec3(.88,.99,1.),horizon);
        sky = mix(sky,vec3(.94,1.,1.),smoothstep(.55,1.13,cloud)*.89);
        float glare = max(0.,dot(view,solar));
        float width = .0013 + blur*blur*.08;
        float sparkle = exp((glare-1.)/width)*.0013/width;
        return sky + vec3(1.,.86,.61)*(.32*pow(glare,13.)+.32*pow(glare,110.)+2.5*sparkle);
      }

      // The near edge of the split view cuts through the rings. Measure sideways from each splash
      // in metres, so the crests run out from the whale even when the player turns.
      float breaker(vec4 source, vec2 right, float side, float chop, float speed) {
        if (source.w<=0.) return 0.;
        vec2 away = source.xy-cameraPosition.xz;
        float x = side*length(away)-dot(away,right);
        float behind = 4.+source.z*speed-abs(x);
        float phase = behind*.89+.32*sin(1.55*x+source.z*4.)+1.45*chop+.55*sin(.71*x);
        float peak = .5+.34*sin(phase)+.16*sin(phase*1.68);
        return source.w*smoothstep(0.,2.,behind)*(.05+.8*peak+.32*chop);
      }

      // The sky after dark, with a full moon. It's drawn bigger than the real one, or the ripples would break it into specks.
      vec3 moonlight(vec3 view, float blur) {
        vec3 solar = refract(normalize(sun),vec3(0.,-1.,0.),1.333);
        float off = length(view-solar), soft = .012+.30*blur;
        vec2 uv = .49*view.xz/(.48+max(0.,view.y)) + vec2(.0017,.0008)*time;
        float cloud = smoothstep(.62,1.12,textureLod(ripple,uv,1.5).b + .43*textureLod(ripple,uv*2.48,2.).b);
        float near = exp(-off*3.1);
        vec3 sky = mix(vec3(.030,.085,.200),vec3(.060,.190,.310),pow(1.-clamp(view.y,0.,1.),2.));
        sky += cloud*(vec3(.030,.055,.085)+near*vec3(.22,.29,.34));
        vec2 q = 15.*view.xz/(.42+max(0.,view.y)), cell = floor(q);
        vec2 h = fract(sin(vec2(dot(cell,vec2(127.1,311.7)),dot(cell,vec2(269.5,183.3))))*43758.5);
        float star = length(fract(q)-.2-.6*h)/(.05+.07*h.x+.9*blur);
        sky += (1.-.8*cloud)*step(.45,h.y)*exp(-star*star)*vec3(.75,.90,1.)*(.35+.65*h.x)/(1.+9.*blur);
        float seas = textureLod(ripple,view.xz*2.6+.31,1.).b;
        return sky + vec3(.34,.47,.54)*near*near + vec3(.95,1.,.96)*(.86+.22*smoothstep(.35,.6,seas))*smoothstep(.082+soft,.082-soft,off);
      }

      // The face of the full moon as it is in photos, north up, with its edge at 1. Dark seas first, then the craters that rays spread from.
      float lunarSea(vec2 p, vec2 at, vec2 size) { return smoothstep(1.42,.66,length((p-at)/size)); }
      float crater(vec2 p, vec2 at, float core, float reach, float many) {
        vec2 q = p-at;
        float off = length(q), turn = atan(q.y,q.x);
        float ray = .5+.28*sin(turn*many+1.3)+.22*sin(turn*(many*1.7+.3)+.7*many);
        return .8*exp(-off*off/(core*core))+.62*ray*ray*exp(-off/reach)*smoothstep(core*.5,core*1.5,off);
      }
      vec3 lunar(vec2 p) {
        float rough = textureLod(ripple,p*.31+.37,1.).b-.5, fine = textureLod(ripple,p*.93+.11,0.).b-.5;
        vec2 q = p+vec2(rough,textureLod(ripple,p*.31+.81,1.).b-.5)*.30+fine*.09;
        float seas = max(lunarSea(q,vec2(-.34,.55),vec2(.33,.29)),lunarSea(q,vec2(-.64,.20),vec2(.26,.46)));
        seas = max(seas,max(lunarSea(q,vec2(.46,.42),vec2(.19,.18)),lunarSea(q,vec2(.58,.13),vec2(.24,.20))));
        seas = max(seas,max(lunarSea(q,vec2(.76,-.12),vec2(.11,.21)),lunarSea(q,vec2(.57,-.21),vec2(.10,.10))));
        seas = max(seas,max(lunarSea(q,vec2(.89,.13),vec2(.065,.13)),lunarSea(q,vec2(-.60,-.22),vec2(.13,.12))));
        seas = max(seas,max(lunarSea(q,vec2(-.32,-.20),vec2(.24,.16)),.7*lunarSea(q,vec2(.08,.29),vec2(.16,.10))));
        seas = max(seas,.75*lunarSea(q,vec2(-.02,.86),vec2(.42,.055)));
        // Small craters, each a dark hollow with a bright rim.
        vec2 cell = floor(p*7.), h = fract(sin(vec2(dot(cell,vec2(127.1,311.7)),dot(cell,vec2(269.5,183.3))))*43758.5);
        float off = length(fract(p*7.)-.3-.4*h)/(.10+.17*h.x*h.y), pit = step(.35,h.x)*(.10*exp(-pow((off-1.)*3.2,2.))-.13*smoothstep(1.,.5,off));
        float light = .90+.20*rough+.16*fine-(.33+.22*fine+.12*rough)*seas+pit*(1.-.6*seas);
        light += .30*crater(p,vec2(-.25,-.58),.055,.34,6.)+.26*crater(p,vec2(-.20,.32),.050,.12,5.)+.22*crater(p,vec2(-.47,.33),.030,.07,4.)+.20*crater(p,vec2(-.52,.60),.030,.05,4.);
        light -= .16*smoothstep(.022,.012,length(p-vec2(-.25,-.58)))+.22*smoothstep(1.2,.6,length((p-vec2(-.12,.77))/vec2(.045,.028)));
        light *= .80+.20*sqrt(max(0.,1.-dot(p,p)));
        return mix(vec3(.80,.98,1.16),vec3(1.05,1.03,.94),clamp(light,0.,1.))*light;
      }

      // A full moon hangs beside the leaping whale, low enough to be in the picture. The one seen from under the water has its own place.
      float starry(vec2 q, float size) {
        vec2 cell = floor(q), h = fract(sin(vec2(dot(cell,vec2(127.1,311.7)),dot(cell,vec2(269.5,183.3))))*43758.5);
        float own = fract(h.x*17.3+h.y*5.1), off = length(fract(q)-.12-.76*h)/(size*(.6+own));
        return step(.62,fract(h.x*7.7+h.y*3.3))*exp(-off*off)*(.22+own*own*(.85+.15*sin(time*(1.5+2.*own)+own*40.)));
      }
      vec3 starlit(vec3 ray, float high) {
        float off = length(ray-moon);
        vec2 q = .25*ray.xz/(.21+high)+time*vec2(.002,.0006);
        float cloud = smoothstep(.74,1.16,textureLod(ripple,q,1.).b+.38*textureLod(ripple,q*2.8,1.).b);
        vec3 sky = mix(vec3(.085,.215,.330),vec3(.012,.040,.115),1.-exp(-3.2*high));
        vec2 around = vec2(atan(ray.x,ray.z),asin(clamp(ray.y,-1.,1.)));
        float stars = starry(around*26.,.045)+.6*starry(around*43.+7.3,.055);
        sky += stars*vec3(.80,.92,1.)*smoothstep(.02,.22,high)*(1.-.85*cloud)*smoothstep(.16,.42,off);
        sky += cloud*(vec3(.022,.045,.070)+.30*exp(-off*3.)*vec3(.80,.95,1.))+vec3(.24,.36,.42)*exp(-off*4.6);
        if (off>.125) return sky;
        vec3 right = normalize(vec3(-moon.z,0.,moon.x));
        vec2 face = vec2(dot(ray,right),dot(ray,cross(right,moon)))/.12;
        return mix(sky,lunar(face),smoothstep(.1215,.1175,off));
      }

      // On the far side of the breaking waves the sea flattens into a thin strip at the horizon.
      vec3 beyondWaves(vec3 ray, float side, float chop, float level) {
        float horizon = level+.029+.002*sin(side*35.+time)+chop*.01;
        if (ray.y<horizon+.002) {
          float depth = clamp((horizon-ray.y)*16.,0.,1.);
          // Broaden the filter towards the horizon where several wavelets fit in a pixel.
          float mip = mix(4.5,1.8,smoothstep(0.,.72,depth));
          vec2 q = vec2(side*2.7,log(.18+depth)*.85);
          float wind = textureLod(ripple,q+vec2(.04,.24)*time,mip).b;
          float fleck = textureLod(ripple,q*2.7-vec2(.23,.49)*time,mip+.8).b;
          float sunlit = smoothstep(.65,.92,wind+.32*fleck);
          vec3 sea = mix(vec3(.045,.39,.58),vec3(.12,.69,.78),depth)+sunlit*vec3(.59,.33,.23);
          sea = mix(sea,mix(vec3(.045,.130,.210),vec3(.010,.060,.120),depth)+sunlit*vec3(.10,.17,.20)
            +smoothstep(.40,.85,wind+.5*fleck)*vec3(.66,.80,.80)*exp(-pow(dot(ray.xz,normalize(vec2(-moon.z,moon.x)))/(.05+.12*depth),2.)),night);
          return mix(sea,mix(vec3(.83,.96,1.),vec3(.10,.23,.34),night),smoothstep(horizon-.003,horizon+.002,ray.y));
        }
        // Distant cloud banks flatten towards the horizon.
        float high = ray.y-horizon;
        vec2 q = .25*ray.xz/(.21+high)+time*vec2(.002,.0006);
        float cloud = textureLod(ripple,q,1.).b + .38*textureLod(ripple,q*2.8,1.).b;
        cloud += .14*textureLod(ripple,q*8.3,1.).b;
        vec3 sky = mix(vec3(.79,.94,1.),vec3(.13,.63,.98),1.-exp(-4.2*high));
        sky = mix(sky,vec3(.99,1.,1.),.88*smoothstep(.82,1.08,cloud));
        return night>0. ? mix(sky,starlit(ray,high),night) : sky;
      }

      vec3 reflected(vec3 ray, vec3 n) {
        vec3 bounce = reflect(ray,n);
        float lit = smoothstep(-.64,.12,bounce.y);
        vec3 under = mix(vec3(.005,.21,.36),vec3(.02,.56,.72),lit);
        under += vec3(.55,.43,.28)*smoothstep(.04,.55,bounce.y);
        under += vec3(.13,.41,.4)*smoothstep(.24,.72,-bounce.y);
        under *= mix(vec3(1.),vec3(.17,.27,.40),night);
        if (mirrorStrength > 0.) {
          // A planar reflection supplies the actual silhouettes. Bend the
          // lookup around the local wave, fading smoothly at the frame edge.
          vec3 level = ray*vec3(1.,-1.,1.);
          vec4 projected = mirrorView*vec4(mix(level,bounce,.39),0.);
          vec2 uv = .5+.5*projected.xy/max(.001,projected.w);
          float edge = max(abs(uv.x-.5),abs(uv.y-.5));
          vec4 sampleColour = textureLod(mirror,uv,1.5);
          float weight = mirrorStrength*(1.-smoothstep(.42,.50,edge));
          under = under*(1.-weight*sampleColour.a) + weight*sampleColour.rgb*vec3(.56,.87,1.);
        }
        return under;
      }

      void main() {
        vec3 ray = normalize(world-cameraPosition);
        vec2 slopes = gradient + rippling(world.xz);
        vec3 n = normalize(vec3(-slopes.x,1.,-slopes.y));
        float cosine = clamp(dot(ray,n),0.,1.);
        // Snell's law, with a filtered transition at total internal reflection.
        float k = 1.-1.333*1.333*(1.-cosine*cosine);
        float blur = min(.18,length(fwidth(slopes)));
        float band = .056 + 1.38*blur;
        float transmission = smoothstep(-band,band,k);
        vec3 air = normalize(1.333*(ray-n*cosine) + n*sqrt(max(k,.0001)));
        float fresnel = .02+.98*pow(1.-sqrt(max(k,.015)),5.);
        vec3 sky = night>0. ? mix(daylight(air,blur),moonlight(air,blur),night) : daylight(air,blur);
        sky = mix(sky,dot(sky,vec3(.3,.4,.3))*vec3(.15,.23,.30)+flash*vec3(.72,.82,.90),storm);
        vec3 colour = mix(reflected(ray,n),sky,transmission*(1.-fresnel));
        if (storm>0.) {
          colour *= 1.-.38*storm*(1.-flash);
          // White caps are torn along the tops of the waves, and each raindrop's ring catches the light.
          float torn = texture2D(ripple,world.xz*vec2(.11,.19)+time*vec2(.05,-.03)).b+.6*texture2D(ripple,world.xz*.47-time*vec2(.09,.04)).b;
          float cap = smoothstep(.72,1.12,torn)*smoothstep(.75,1.45,world.y);
          float wet = min(1.,length(rain(world.xz,2.1,1.4))+length(rain(world.xz+7.3,1.3,1.9)));
          colour = mix(colour,stirred(vec3(.74,.86,.92))*(.75+.5*flash),storm*min(.92,.9*cap+.75*wet));
        }
        colour = immerse(colour);
        // A split view. As the lens comes up, the water drains down across the view.
        // Project the plane through the crossing, so the bright lip meets the foam at the whale's depth.
        float dry = 0., lipLight = 0.;
        if (surfaceView.z>0.) {
          vec2 toSea = surfaceView.xy-cameraPosition.xz;
          float level = -cameraPosition.y*dot(ray.xz,toSea)/max(1.,dot(toSea,toSea));
          vec2 right = vec2(viewMatrix[0][0],viewMatrix[2][0]);
          float side = dot(ray.xz,right);
          float chop = textureLod(ripple,vec2(side*1.6,time*.13),1.).b-.5;
          float wake = breaker(takeoff,right,side,chop,6.);
          float crash = breaker(impact,right,side,chop,11.);
          float rim = level+.004+.009*sin(17.*side+time*3.)+.028*chop+.092*wake+.14*crash;
          float line = rim+1.14*pow(1.-surfaceView.z,2.);
          float edge = ray.y-line;
          dry = smoothstep(-.008,.004,edge);
          // White caps spill down the face of a breaking wave.
          float froth = textureLod(ripple,vec2(side*6.,edge*8.+time*.8),1.).b;
          float spill = (wake+crash)*(.018+.072*froth);
          lipLight = (1.-smoothstep(.001,.009+spill,abs(edge)))*(.86+froth);
          lipLight += smoothstep(.46,.76,froth)*smoothstep(.25,.7,crash)*(1.-smoothstep(.01,.085,abs(edge)));
          if (dry>0.) colour = mix(colour,beyondWaves(ray,side,chop,level),dry);
        }
        float foam = 0., sheet = 0.;
        if (breach.z>0.) {
          // At a shallow angle the eye sees the whale through water much nearer than the whale itself.
          // Follow the ray to its distance, but keep the wash down at the waterline.
          vec2 away = breach.xy-cameraPosition.xz;
          float along = dot(ray.xz,normalize(away));
          if (along>.25) {
            vec3 p = cameraPosition+ray*(length(away)/along);
            float across = dot(p.xz-breach.xy,normalize(vec2(-away.y,away.x)));
            float high = clamp(p.y/opening.y,0.,1.);
            vec2 q = vec2(across-opening.z*(high-.38),p.y);
            float swell = textureLod(ripple,q*vec2(.13,.21)+time*vec2(.04,.17),1.).b;
            float froth = textureLod(ripple,q*vec2(.38,.68)+time*vec2(-.09,.36),1.).b;
            // The water climbs the flanks and streams back down in broken sheets.
            float side = abs(q.x)/opening.x;
            float lip = .65+4.6*swell*swell+1.6*froth;
            float wash = breach.z*(1.-smoothstep(.42,1.15,side))*(1.-smoothstep(.1,lip,p.y));
            wash *= smoothstep(-.8,.1,p.y+.5*(froth-.5));
            sheet = wash*(.4+.6*swell);
            foam = wash*smoothstep(.46,.84,froth+.2*swell);
            colour = mix(colour,stirred(vec3(.27,.75,.83)),sheet);
          }
        }
        if (aloftOn) {
          // It's straight ahead through the water, so it joins up with what's under the water, and only the ripples bend it.
          // The fine ripples would break it into specks.
          vec2 q = world.xz/24., easy = gradient+.55*(textureLod(ripple,q*1.7+time*vec2(.021,.012),2.5).rg-.5)+.3*(textureLod(ripple,q.yx*4.3+time*vec2(-.04,.03),2.).gr-.5)+.12*slopes;
          vec2 bent = vec2(dot(easy,vec2(viewMatrix[0][0],viewMatrix[2][0]))*aloftSize.z,-dot(easy,vec2(viewMatrix[0][2],viewMatrix[2][2])));
          vec2 here = gl_FragCoord.xy*aloftSize.xy, there = here+bent*aloftBend*(1.-dry)/(1.+6.*blur);
          // Anything nearer than the surface is under the water, like a leg, and it would show twice.
          float near = aloftReach.x*aloftReach.y/(aloftReach.y-textureLod(aloftDepth,there,0.).r*(aloftReach.y-aloftReach.x));
          vec4 above = textureLod(aloft,near<-(viewMatrix*vec4(world,1.)).z ? here : there,0.);
          // Some of the rippling reflection stays in front of the airborne whale.
          float clear = mix(.94-breach.z*(.09+.13*smoothstep(.09,.36,length(slopes))),1.,dry);
          colour = colour*(1.-clear*above.a)+clear*above.rgb;
          colour = mix(colour,stirred(vec3(.44,.84,.89)),.54*sheet);
          colour = mix(colour,stirred(vec3(.93,1.,1.)),foam);
        }
        colour = mix(colour,stirred(vec3(.64,.94,1.)),min(1.,.62*lipLight));
        if (crest>.06 && dry<1.) {
          float bubbles = textureLod(ripple,world.xz*.24+time*.09,1.).b;
          colour = mix(colour,stirred(vec3(.78,.96,1.)),.62*(1.-dry)*smoothstep(.06,.46,crest)*smoothstep(.34,.72,bubbles));
        }
        gl_FragColor = vec4(colour,1.);
      }`
  }));
}

// A picture of what's above the water, from the same place as the screen's. See aloft.js.
function overhead(scene, uniforms) {
  const group = new THREE.Group(), target = new THREE.WebGLRenderTarget(1,1,{samples:4,depthTexture:new THREE.DepthTexture(1,1)}), whole = new THREE.Vector2();
  const frustum = new THREE.Frustum(), matrix = new THREE.Matrix4(), ball = new THREE.Sphere();
  scene.add(group);
  Object.assign(uniforms,{ aloft: { value: target.texture }, aloftDepth: { value: target.depthTexture }, aloftReach: { value: new THREE.Vector2() }, aloftOn: { value: false }, aloftSize: { value: new THREE.Vector3() }, aloftBend: { value: 0 }, raised: { value: false } });
  const sees = (x,y,z,radius)=>frustum.intersectsSphere(ball.set(ball.center.set(x,y,z),radius));
  function size(renderer, economy) {
    renderer.getDrawingBufferSize(whole);
    target.setSize(...sizeFor(whole.x,whole.y,economy));
  }
  function take(renderer, view) {
    const alpha = renderer.getClearAlpha();
    uniforms.aloftOn.value = false;
    uniforms.raised.value = true;
    renderer.setClearAlpha(0);
    renderer.setRenderTarget(target);
    renderer.render(group,view);
    renderer.setRenderTarget(null);
    renderer.setClearAlpha(alpha);
    uniforms.raised.value = false;
  }
  // Take one before the dive with everything in it. Otherwise the first ship to come near would hold up the game for a moment.
  function prepare(renderer, view, economy) {
    const were = group.children.map(m=>[m,m.count,m.visible]);
    for (const m of group.children) Object.assign(m,{count:1,visible:true});
    size(renderer,economy);
    take(renderer,view);
    for (const [m,count,visible] of were) Object.assign(m,{count,visible});
  }
  function look(renderer, view, {crafts,people,calm,whale}, economy) {
    uniforms.aloftOn.value = false;
    const breach = uniforms.breach.value;
    breach.z = whale?.breach || 0;
    if (!crafts.length && !people.length && !breach.z) return;
    view.updateMatrixWorld();
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse));
    let looks = looming(crafts,people,view.position,sees);
    if (breach.z && sees(whale.x,-whale.depth,whale.z,16)) {
      const {x,z,width,height,lean} = opening(whale,view.position);
      breach.set(x,z,breach.z);
      uniforms.opening.value.set(width,height,lean);
      looks = Math.max(looks,.42);
    } else breach.z = 0;
    if (!looks) return;
    size(renderer,economy);
    uniforms.aloftReach.value.set(view.near,view.far);
    uniforms.aloftSize.value.set(1/whole.x,1/whole.y,whole.y/whole.x);
    uniforms.aloftBend.value = bending(looks,calm);
    take(renderer,view);
    uniforms.aloftOn.value = true;
  }
  return {group, prepare, look};
}

// The reflection camera faces down from the opposite side of mean sea
// level. Only draw nearby opaque scenery, at a fraction of display resolution.
function reflections(scene, uniforms) {
  const camera = new THREE.PerspectiveCamera();
  const target = new THREE.WebGLRenderTarget(1,1, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  uniforms.mirror = { value: target.texture };
  uniforms.mirrorView = { value: new THREE.Matrix4() };
  uniforms.mirrorStrength = { value: 0 };
  uniforms.reflecting = { value: false };
  // A material needs a second version for the reflection. Making one in the middle of
  // a dive, when an animal first comes near the surface, can stop the game for a moment.
  function prepare(renderer, view) {
    renderer.setRenderTarget(target);
    renderer.compile(scene,view);
    renderer.setRenderTarget(null);
  }
  function reflect(renderer, view, economy) {
    const strength = THREE.MathUtils.smoothstep(view.position.y,-5,-1);
    uniforms.mirrorStrength.value = economy ? 0 : .56*strength;
    if (!uniforms.mirrorStrength.value) return;

    const scale = 448/Math.max(1,view.aspect);
    target.setSize(Math.round(view.aspect*scale),Math.round(scale));
    camera.position.copy(view.position);
    camera.position.y *= -1;
    camera.rotation.set(-view.rotation.x,view.rotation.y,0,'YXZ');
    camera.zoom = view.zoom;
    camera.fov = view.fov+9;
    camera.aspect = view.aspect;
    camera.far = 32;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    uniforms.mirrorView.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const alpha = renderer.getClearAlpha();
    uniforms.reflecting.value = true;
    renderer.setClearAlpha(0);
    renderer.setRenderTarget(target);
    renderer.render(scene,camera);
    renderer.setRenderTarget(null);
    renderer.setClearAlpha(alpha);
    uniforms.reflecting.value = false;
  }
  return {prepare, reflect};
}

// Colours are authored directly in display space throughout the study.
export function water(scene) {
  const uniforms = { time: { value: 0 }, turtle: { value: new THREE.Vector3() },
    forwardRay: { value: new THREE.Vector3() }, ripple: { value: ripples() }, economy: { value: false }, tank: { value: 0 }, green: { value: 0 }, storm: { value: 0 }, flash: { value: 0 }, dark: { value: 0 }, night };
  // Where the shared wave in surge.js has got to. Four numbers go together in one uniform.
  for (const [name,{length}] of Object.entries(numbers(0))) uniforms[name] = { value: length===4 ? new THREE.Vector4() : new THREE.Vector2() };
  Object.assign(uniforms,{ waders: { value: 0 }, wader: { value: Array.from({length:most},()=>new THREE.Vector3()) } });
  const illuminate = lightField(uniforms);
  const {prepare:prepareReflection,reflect} = reflections(scene,uniforms), above = overhead(scene,uniforms);
  uniforms.travel = { value: new THREE.Vector2() };
  uniforms.takeoff = { value: new THREE.Vector4(0,0,0,0) };
  uniforms.impact = { value: new THREE.Vector4(0,0,0,0) };
  uniforms.surfaceView = { value: new THREE.Vector3() };
  uniforms.moon = { value: new THREE.Vector3(0,.37,-.93) };
  let risenMoon = false; // Whether the moon has its place for this leap.
  uniforms.breach = { value: new THREE.Vector3() };
  uniforms.opening = { value: new THREE.Vector3() };
  uniforms.contact = { value: new THREE.Vector3() };
  const roof = surface(uniforms);
  roof.renderOrder = 3;
  roof.frustumCulled = false;
  const cullSurface = surfaceTiles(roof,()=>uniforms.takeoff.value.w+uniforms.impact.value.w+2.1*uniforms.storm.value);
  const sea = new THREE.Mesh(new THREE.SphereGeometry(65,32,16), new THREE.ShaderMaterial({
    uniforms, side: THREE.BackSide,
    vertexShader: `varying vec3 world;
      void main() {
        world = cameraPosition + position;
        gl_Position = projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader: ocean + `void main() { gl_FragColor = vec4(immerse(vec3(0.)),1.); }`
  }));
  sea.frustumCulled = false;
  sea.renderOrder = 4;
  // Layer 1 is only visible to the chase camera.
  roof.layers.set(1);
  sea.layers.set(1);
  scene.add(roof, sea);

  function solid(paint, extra = {}, displacement = '') {
    return new THREE.ShaderMaterial({
      uniforms: { ...uniforms, ...extra },
      vertexShader: surgeShader + `
        uniform float time;
        uniform bool raised;
        varying vec3 world, norm, local;
        varying vec3 tint;
        void main() {
          vec3 p = position;
          ${displacement}
          local = position;
          mat4 transform = modelMatrix;
          tint = vec3(1.);
          #ifdef USE_INSTANCING
            transform *= instanceMatrix;
            tint = instanceColor;
            #ifdef USE_COLOR
              tint *= color;
            #endif
          #endif
          world = (transform*vec4(p,1.)).xyz;
          #ifdef RISES
            if (raised) world.y *= world.y>0. ? ${aloft.taller} : 1.;
          #endif
          mat3 m = mat3(transform);
          norm = normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
          gl_Position = projectionMatrix*viewMatrix*vec4(world,1.);
        }`,
      fragmentShader: ocean + `
        varying vec3 norm, local;
        varying vec3 tint;
        uniform bool reflecting, raised;
        uniform sampler2D pattern;
        uniform vec3 pigment;
        vec3 lit(vec3 albedo) {
          vec3 n = normalize(norm);
          float diffuse = max(0.,dot(n,normalize(sun)));
          float shallow = exp(min(0.,world.y)*.111);
          vec3 fill = vec3(.42,.59,.65) + .13*n.y;
          fill += vec3(.0,.08,.17)*smoothstep(10.,30.,-world.y);
          vec3 direct = vec3(.71,.58,.39)*shallow*diffuse;
          vec3 glow = vec3(.91,1.,.81)*caustic(world)*diffuse;
          vec3 rim = vec3(.07,.19,.19)*pow(max(0.,1.-abs(dot(n,normalize(cameraPosition-world)))),3.);
          return (1.-.72*dark)*(1.-.22*storm+.5*flash) * (albedo * (fill+direct+glow) + rim + glow*.23);
        }
        // Everything is painted for the day first. By moonlight it keeps its shading and loses most of its colour, except near the turtle.
        vec3 moonlit(vec3 day) {
          vec3 n = normalize(norm), to = turtle+vec3(0.,.5,0.)-world;
          float away = length(to), lamp = exp(-.075*away*away)*(.5+.5*max(0.,dot(n,to/max(.01,away))));
          vec3 colour = day*(vec3(.135,.265,.430)+lamp*vec3(.52,.62,.50));
          float grey = min(day.r,min(day.g,day.b));
          #ifdef KELP
            colour += day*vec3(.10,.22,.16);
          #endif
          #ifdef REEF
            // Living coral glows a little in its own colour.
            colour += (day-grey)*vec3(.40,.45,.56)*(.62+.38*n.y);
          #endif
          #if defined(CREATURE) || defined(FAINT)
            // Moonlight on an animal's back and round its edges, or a dark one would be a hole in the water.
            float side = 1.-abs(dot(n,normalize(cameraPosition-world)));
            colour += (vec3(.040,.110,.160)+vec3(.12,.26,.32)*side*side*side)*(.35+.65*max(0.,n.y))+vec3(.13,.27,.31)*caustic(world)*max(0.,n.y);
          #endif
          #ifdef DANGER
            // The moon catches a dangerous one, more so from far off, so that it's as clear as by day. It keeps its markings.
            float off = distance(world,cameraPosition), far = smoothstep(8.,32.,off)+1.6*smoothstep(42.,60.,off), above = .45+.55*max(0.,n.y);
            colour = day*mix(vec3(.70,.96,1.08),vec3(1.25,1.55,1.60),far)+(vec3(.38,.68,.74)*side*side+far*vec3(.22,.32,.32))*above;
          #endif
          return mix(colour,day,min(1.,glows));
        }
        // Out of the water, in plain daylight.
        vec3 sunlit(vec3 albedo) { return albedo*(.86+.14*norm.y+.36*max(0.,dot(normalize(norm),normalize(sun)))); }
        void main() {
          vec3 colour;
          ${paint}
          if (night>0.) colour = mix(colour,moonlit(colour),night);
          #ifdef RISES
            if (raised) {
              float far = distance(world,cameraPosition), seen = smoothstep(.45,1.3,far);
              #ifdef WHALE
                seen *= shown*exp(-.025*(${haze('far')}));
              #elif defined(FAINT)
                seen *= shown*exp(-clearing*(${haze('far')}));
              #else
                seen *= exp(-(${haze('far')}));
              #endif
              if (seen<.01) discard;
              colour *= 1.+.45*night;
              gl_FragColor = vec4((colour*vec3(.84,.93,.98)+dusky(vec3(.04,.10,.13)))*seen,seen);
              return;
            }
          #endif
          if (reflecting) {
            float fade = 1.-smoothstep(5.,28.,distance(world,cameraPosition));
            gl_FragColor = vec4(colour*fade,fade);
          } else {
            gl_FragColor = vec4(immerse(colour),1.);
          }
        }`
    });
  }

  function update(renderer, camera, player, swim, heading, time, economy, risen = {crafts:[],people:[]}) {
    const at = risen.crossing ?? risen.whale;
    uniforms.surfaceView.value.set(at?.x ?? 0,at?.z ?? 0,risen.whale?.surface ?? 0);
    // The moon is so far away that it stays put however the camera or the whale moves. It's placed as each leap begins.
    if (!risen.whale?.surface) risenMoon = false;
    else if (!risenMoon) {
      const x = at.x-camera.position.x, z = at.z-camera.position.z, away = Math.hypot(x,z) || 1;
      uniforms.moon.value.set((x-.34*z)/away,.40,(z+.34*x)/away).normalize();
      risenMoon = true;
    }
    const {swell,crash} = risen.whale ?? {};
    const ramp = THREE.MathUtils.smoothstep;
    const up = !risen.calm && swell ? .64*ramp(swell.age,0,.28)*(1-ramp(crash?.age ?? 0,0,.9)) : 0;
    const down = !risen.calm && crash ? 1.05*ramp(crash.age,0,.15)*(1-ramp(crash.age,.65,3.3)) : 0;
    uniforms.takeoff.value.set(swell?.x ?? 0,swell?.z ?? 0,swell?.age ?? 0,up);
    uniforms.impact.value.set(crash?.x ?? 0,crash?.z ?? 0,crash?.age ?? 0,down);
    uniforms.economy.value = economy;
    uniforms.time.value = time;
    uniforms.green.value = greenness(camera.position.x,camera.position.z);
    for (const [name,values] of Object.entries(numbers(time))) uniforms[name].value.fromArray(values);
    uniforms.turtle.value.copy(player.body.position);
    const touch = 1-THREE.MathUtils.smoothstep(swim.depth,0,.16);
    uniforms.travel.value.set(Math.sin(swim.heading),-Math.cos(swim.heading));
    uniforms.contact.value.set(player.nose.x,player.nose.z,touch);
    uniforms.forwardRay.value.set(Math.sin(heading),.08,-Math.cos(heading)).normalize();
    roof.position.set(Math.round(camera.position.x/spacing)*spacing,0,Math.round(camera.position.z/spacing)*spacing);
    illuminate(renderer);
    reflect(renderer,camera,economy);
    above.look(renderer,camera,risen,economy);
  }
  function prepare(renderer, camera, economy) {
    if (!economy) prepareReflection(renderer,camera);
    above.prepare(renderer,camera,economy);
  }
  // Whatever comes up out of the water goes in `above`, and its material needs RISES.
  return { solid, update, prepare, uniforms, cullSurface, above: above.group };
}
