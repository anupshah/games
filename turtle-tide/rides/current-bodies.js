import * as THREE from 'three';
import { river } from './current.js';
import { between, smooth } from '../sea/sand.js';
import { send as upload } from '../sculpt.js';
import { most, turtleBodies } from '../life/turtle-bodies.js';
import { vortex } from './vortex.js';
import { haze } from '../sea/water.js';

// How the great current is drawn: a turning tunnel of water like the one round a fast ride but wilder, seen from outside as well as from inside,
// the flecks of foam it carries, and the other turtles in it. Its fish are drawn with all the others.
const seen = {
  behind:46, inside:9, // How far back along it it's drawn for a turtle outside, and for one in it.
  bright:[1.6,.95], // How bright it is from outside and from inside.
  far:60 // It isn't drawn from further away than this.
};
// The bands go round the other way from those in a fast ride, so that a turtle that swims past them sees them turn faster and not slower.
const look = {pitch:-52, clear:[1.6,6], fades:[34,60], foam:1.5};
// How fast it moves along and how many times a second it turns, from outside and from inside. In it, the water that goes by is what shows how
// fast the turtle is, so it moves along slowly there. With reduced motion it goes by at `calm` and doesn't turn.
const moving = {flows:[24,3], spins:[.14,.2], calm:3};
const flecks = {
  many:220, along:80, // How many there are, and how much of the current they fill.
  out:[.3,1.12], // How far from the middle they are, as a share of the way to the side.
  long:[.2,1.7], wide:[.04,.12], // How long and wide one is.
  bright:.95
};

// Where the turtle breaks through the side: a ring of white water that spreads over it, and spray.
const bursting = {
  lasts:1.3, // Seconds.
  from:.9, grows:6.5, quick:2.6, // How wide the ring is at first, how much wider it gets, and how fast.
  spray:110, throws:[3,11], // How many drops there are, and how fast they fly.
  small:.45 // All of it is this much of that with reduced motion.
};

// A set of `n` streaks. Each has a place, a width, half of its length and which way that goes, and how bright it is.
function streaked(scene,n) {
  const spots = new Float32Array(n*4), ways = new Float32Array(n*4), geometry = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(2,2));
  const [spot,going] = [spots,ways].map(a=>new THREE.InstancedBufferAttribute(a,4).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('spot',spot); // Where it is, and how wide.
  geometry.setAttribute('going',going); // Which way it goes, as long as it is, and how bright.
  geometry.instanceCount = n;
  const mesh = new THREE.Mesh(geometry,new THREE.ShaderMaterial({transparent:true, depthWrite:false, side:THREE.DoubleSide,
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
      varying vec2 v;
      varying float bright;
      void main() {
        float shape = (1.-smoothstep(.2,1.,abs(v.x)))*(1.-v.y*v.y);
        if (shape*bright<.01) discard;
        gl_FragColor = vec4(.93,1.,1.,shape*bright);
      }`}));
  Object.assign(mesh,{frustumCulled:false,visible:false,renderOrder:3});
  mesh.layers.set(1);
  scene.add(mesh);
  return {mesh,spots,ways,send(count) { geometry.instanceCount = count; upload(count,spot,going); }};
}

// Streaks of foam that go along and round with the water.
function foam(scene) {
  const {mesh,spots,ways,send} = streaked(scene,flecks.many);
  const own = Array.from({length:flecks.many},(_,i)=>[i*.7548777%1,i*.5698403%1,(i*.4301597+.37)%1,(i*.6180340+.11)%1]);
  return {
    hide() { mesh.visible = false; },
    draw(way,from,{much,flow,spin,still},count) {
      mesh.visible = much>.01;
      if (!mesh.visible) return;
      for (let i=0; i<count; i++) {
        const [a,b,c,d] = own[i];
        const s = from+(((a*flecks.along+flow-from)%flecks.along)+flecks.along)%flecks.along, angle = 2*Math.PI*(b+spin), out = river.wide*between(flecks.out,Math.sqrt(c));
        const {x,z,yaw} = way.at(s), side = out*Math.cos(angle), depth = way.level(s)+out*Math.sin(angle), k = i*4;
        const half = between(flecks.long,d*d)/2, turn = still ? 0 : .35*out/river.wide*half;
        spots[k] = x+side*Math.cos(yaw);
        spots[k+1] = -Math.max(.2,depth);
        spots[k+2] = z+side*Math.sin(yaw);
        spots[k+3] = between(flecks.wide,a);
        ways[k] = Math.sin(yaw)*half-Math.sin(angle)*Math.cos(yaw)*turn;
        ways[k+1] = -Math.cos(angle)*turn;
        ways[k+2] = -Math.cos(yaw)*half-Math.sin(angle)*Math.sin(yaw)*turn;
        ways[k+3] = much*flecks.bright*(.45+.55*d)*smooth(0,6,s-from)*smooth(flecks.along,flecks.along-14,s-from)*smooth(-2,4,s)*smooth(river.long+3,river.long-8,s)*smooth(.2,1.2,depth);
      }
      send(count);
    }
  };
}

function breaking(scene,{ripple}) {
  const {mesh:drops,spots,ways,send} = streaked(scene,bursting.spray), rings = 8, sides = 40;
  const points = new Float32Array((rings+1)*(sides+1)*3), marks = new Float32Array((rings+1)*(sides+1)*2), faces = [];
  for (let i=0, n=0; i<=rings; i++) for (let k=0; k<=sides; k++, n+=2) {
    marks[n] = i/rings;
    marks[n+1] = k/sides;
    if (i && k) faces.push(n/2,n/2-1,n/2-sides-2,n/2,n/2-sides-2,n/2-sides-1);
  }
  const geometry = new THREE.BufferGeometry(), position = new THREE.BufferAttribute(points,3).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position',position);
  geometry.setAttribute('mark',new THREE.BufferAttribute(marks,2));
  geometry.setIndex(faces);
  const uniforms = {ripple,age:{value:0},seed:{value:0}}, sheet = new THREE.Mesh(geometry,new THREE.ShaderMaterial({uniforms, transparent:true, depthWrite:false, side:THREE.DoubleSide,
    vertexShader:`
      attribute vec2 mark;
      varying vec2 v;
      varying vec3 at;
      varying float near;
      void main() {
        v = mark;
        vec4 p = viewMatrix*vec4(position,1.);
        // It never fills the view as the camera goes through it.
        at = p.xyz;
        near = smoothstep(.8,2.6,-p.z)*smoothstep(-.15,-1.6,position.y);
        gl_Position = projectionMatrix*p;
      }`,
    fragmentShader:`
      uniform sampler2D ripple;
      uniform float age, seed;
      varying vec2 v;
      varying vec3 at;
      varying float near;
      void main() {
        vec3 across = cross(dFdx(at),dFdy(at));
        float facing = smoothstep(.06,.4,abs(dot(across,at))/max(1e-9,length(across)*length(at)));
        vec2 q = v.x*vec2(cos(v.y*6.2832),sin(v.y*6.2832));
        float rough = texture2D(ripple,q*(.42-.12*age)+seed).b*.6+texture2D(ripple,q*(1.1-.3*age)-seed).b*.4;
        float edge = v.x*(.86+.09*sin(v.y*6.2832*5.+seed*40.)+.05*sin(v.y*6.2832*13.))+.75*(rough-.5), rim = smoothstep(.45,.78,edge)*smoothstep(1.,.86,edge), inner = smoothstep(.12,.4,v.x)*smoothstep(.36+.4*age,.62+.4*age,rough);
        float cover = near*facing*(rim*(.55+.6*rough)+.8*inner*smoothstep(1.,.7,v.x))*smoothstep(1.,.9,v.x)*smoothstep(1.,.35,age);
        if (cover<.01) discard;
        gl_FragColor = vec4(mix(vec3(.72,.95,1.),vec3(1.),rough),min(.92,cover));
      }`}));
  Object.assign(sheet,{frustumCulled:false,visible:false,renderOrder:4});
  sheet.layers.set(1);
  scene.add(sheet);
  return function({burst,way},ready,count) {
    const on = burst && burst.age<bursting.lasts;
    drops.visible = on || ready;
    sheet.visible = on && burst.side || ready;
    if (!on) return;
    const {age,strong,into,id} = burst, share = strong ? 1 : bursting.small, spread = 1-Math.exp(-bursting.quick*age);
    // It's carried along for a moment, as the turtle is.
    const at = burst.s+6*spread, out = Math.max(.1,Math.hypot(burst.x,burst.down)), angle = Math.atan2(burst.down,burst.x), wide = (bursting.from+bursting.grows*spread)*share;
    uniforms.age.value = age/bursting.lasts;
    uniforms.seed.value = id*.37%1;
    if (burst.side) for (let i=0, n=0; i<=rings; i++) for (let k=0; k<=sides; k++, n+=3) {
      const a = 2*Math.PI*k/sides, r = wide*i/rings, s = at+r*Math.cos(a), round = angle+r*Math.sin(a)/river.wide, p = way.point(s,river.wide*Math.cos(round),0);
      points[n] = p.x;
      points[n+1] = Math.min(-.12,-way.level(s)-river.wide*Math.sin(round));
      points[n+2] = p.z;
    }
    position.needsUpdate = true;
    const {x,z,yaw} = way.at(at), sin = Math.sin(yaw), cos = Math.cos(yaw), middle = way.level(at), slow = (1-Math.exp(-3*age))/3;
    for (let i=0, k=0; i<count; i++, k+=4) {
      const a = i*2.4, b = i*.7549%1, c = i*.5698%1, fast = between(bursting.throws,b*b)*share, open = .35+.9*c;
      // Away from the side the way the turtle went, in a wide cone.
      const away = (into ? -1 : 1)*fast*Math.cos(open)*(i%4 ? 1 : -.8), up = fast*Math.sin(open)*Math.sin(a), along = fast*Math.sin(open)*Math.cos(a);
      const h = away*Math.cos(angle)-up*Math.sin(angle), v = away*Math.sin(angle)+up*Math.cos(angle), left = Math.exp(-3*age)*.05;
      const side = out*Math.cos(angle)+h*slow, depth = middle+out*Math.sin(angle)+v*slow-.5*age*age, on = along*slow;
      spots[k] = x+side*cos+on*sin;
      spots[k+1] = Math.min(-.08,-depth);
      spots[k+2] = z+side*sin-on*cos;
      spots[k+3] = (.015+.045*c*c)*(1+.6*age);
      ways[k] = (h*cos+along*sin)*left;
      ways[k+1] = -v*left;
      ways[k+2] = (h*sin-along*cos)*left;
      ways[k+3] = .95*(1-smooth(.3,1,age/bursting.lasts*(1+.3*b)));
    }
    send(count);
  };
}

export function currentBodies(scene,{solid,uniforms},player) {
  const water = vortex(scene,uniforms,look), spray = foam(scene), drawBurst = breaking(scene,uniforms), drawTurtles = turtleBodies(scene,solid,player,Math.min(most,3));
  let ready = 0, flow = 0, spin = 0, was = 0, last = 0;
  return {
    draw(current,time,still,few) {
      // Drawn once as the game starts, too faint to see, so that nothing waits for it later.
      const first = ready++<2, near = current.gap<seen.far, {inside,s} = current, dt = Math.max(0,Math.min(.1,time-was));
      const went = Math.max(-2,Math.min(2,s-last));
      [was,last] = [time,s];
      flow += still ? moving.calm*dt*(1-2*inside)+went*inside : between(moving.flows,inside)*dt;
      if (!still) spin = (spin+between(moving.spins,inside)*dt)%1;
      if (near || first) {
        const much = first && !near ? .02 : current.much*between(seen.bright,inside), behind = between([seen.behind,seen.inside],inside);
        water.draw(current.way,s,{long:river.long,radius:river.wide,much,behind,outside:1-inside,flow,spin,wind:still ? 0 : 1/look.pitch});
        spray.draw(current.way,s-behind,{much:Math.min(1,much),flow,spin,still},few ? flecks.many/2 : flecks.many);
      } else {
        water.hide();
        spray.hide();
      }
      drawBurst(current,first,few ? bursting.spray/2 : bursting.spray);
      drawTurtles(current.turtles.filter(m=>m.shown>.02),time);
    }
  };
}
