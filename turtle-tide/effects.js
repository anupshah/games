import * as THREE from 'three';
import { gulp } from './catching.js';
import { position } from './fish.js';
import { eachBubble } from './streams.js';
import { ball } from './race.js';
import { send, surface } from './sculpt.js';
import { flow } from './surge.js';
import { smooth, step, swell } from './swim.js';

// Cross-sections from the forked tail to the nose, in metres.
export function goldBody() {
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
  return surface(points,faces);
}

export function goldPaint(solid) {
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
  return gold;
}

export function effects(scene,solid) {
  const gold = goldPaint(solid);
  // In a race, two balls of fish can still be leaving when a third arrives.
  const most = 256+3*ball.fish, school = new THREE.InstancedMesh(goldBody(),gold,most);
  school.frustumCulled = false;
  school.setColorAt(0,new THREE.Color(1,1,1));
  scene.add(school);
  const transform = new THREE.Object3D();

  const glows = 12; // Soft discs behind the turtle, the rainbow fish and each group in a race.
  // Screen-facing discs stay small and depth-tested. Gold stars and
  // transparent air rings share the pool and one chase-camera draw.
  const pool = Array.from({length:220},()=>({life:0})), discs = pool.length+180+glows;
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
        if (star<-.5) {
          // A soft, uneven cloud of sand.
          vec2 q = v+.16*sin(v.yx*4.6+star*vec2(23.,31.));
          float lump = .5+.5*sin(q.x*4.+star*17.)*sin(q.y*4.7-star*11.);
          gl_FragColor = vec4(mix(vec3(.60,.58,.43),vec3(.91,.90,.76),smoothstep(-.7,.5,q.y+.5*lump)),alpha*(1.-smoothstep(.1,.86,length(q)))*(.55+.45*lump));
        } else if (star>1.5) {
          // A pale rainbow glow, or a mote of it.
          float glow = 1.-smoothstep(0.,1.,r);
          vec3 tint = .84+.16*cos(6.283*(star+.34*v.x+.22*v.y+vec3(0.,.35,.67)));
          gl_FragColor = vec4(tint,alpha*glow*glow);
        } else if (star>.5) {
          float crossLight = max(0.,1.-sqrt(abs(v.x))-sqrt(abs(v.y)));
          gl_FragColor = vec4(1.,.74+crossLight,.16+crossLight,alpha*min(1.,crossLight*5.));
        } else {
          float rim = smoothstep(.55,.87,r)*(1.-smoothstep(.87,1.,r));
          float shine = 1.-smoothstep(.06,.28,length(v-vec2(-.32,.54)));
          gl_FragColor = vec4(.78,.97,1.,alpha*(.06+.62*rim+shine)*(1.-smoothstep(.95,1.,r)));
        }
      }`
  }),discs);
  sparks.layers.set(1);
  sparks.frustumCulled = false;
  school.count = sparks.count = 0;
  scene.add(sparks);
  let next = 0, trail = 0, breath = 0;
  function emit(x,y,z,vx,vy,vz,star) {
    const life = star ? .5 : 1.6+Math.random();
    return Object.assign(pool[next++%pool.length],{x,y,z,vx,vy,vz,star,life,ring:null,grows:0,dim:1,
      follow:0,size:star ? .16+Math.random()*.11 : .018+Math.random()*.027});
  }
  function bubble(x,y,z,large=1.5) {
    emit(x+(Math.random()-.5)*.16,y,z+(Math.random()-.5)*.16,(Math.random()-.5)*.3,.7+Math.random()*.5,(Math.random()-.5)*.3,false).size *= large;
  }
  // Air in the churning water behind a ship. It starts a little way upstream of the turtle, and streams past it the way the water `flows`.
  function froth({x,y,z},[east,up,south],many=1,strong=1) {
    for (let i=0; i<many; i++) {
      const a = Math.random()*6.283, out = .5+1.7*Math.random(), side = out*Math.cos(a), before = .5+2.5*Math.random(), fast = strong*(4+4*Math.random());
      const p = emit(x-east*before-south*side,y-up*before+out*Math.sin(a),z-south*before+east*side,east*fast+Math.random()-.5,up*fast+1.6*Math.random()-.8,south*fast+Math.random()-.5,false);
      p.size *= 1.4+3.2*Math.random()**2;
      p.life *= .7;
    }
  }
  // A foot stirs up a little sand, which spreads out low down and settles. `strong` is from 0 to 1.
  function sand(x,y,z,strong=1) {
    for (let i=0; i<5; i++) {
      const a = Math.random()*6.283, out = .3+.6*Math.random();
      const p = emit(x+.13*Math.cos(a),y+.07,z+.13*Math.sin(a),Math.cos(a)*out,.2+.4*Math.random(),Math.sin(a)*out,false);
      Object.assign(p,{star:-1-Math.random(),life:1.5+.7*Math.random(),size:.17+.1*Math.random(),grows:.16+.12*Math.random(),dim:.6*strong});
    }
  }
  // Somebody's leg pushing through the top of the water, or a hand going in: a small ring, and air pulled down.
  function dip(x,z,strong=1) {
    for (let i=0; i<5; i++) {
      const p = emit(x,0,z,0,0,0,false);
      Object.assign(p,{ring:{x,z,a:i*1.26+x,r:.16,out:.5,spin:.5},life:.9});
      p.size *= 1.6;
    }
    for (let i=0; i<2+5*strong; i++) emit(x+(Math.random()-.5)*.3,-.1-.35*strong*Math.random(),z+(Math.random()-.5)*.3,(Math.random()-.5)*.5,-.5*strong,(Math.random()-.5)*.5,false).size *= 1.1+.8*Math.random();
  }
  // A puff from the top of the head, then a ring that spreads out and turns
  // on the waterline.
  function blow({x,z,yaw},kind) {
    const large = kind==='whale', sin = Math.sin(yaw), cos = Math.cos(yaw), ahead = large ? 3.6 : .66;
    const px = x+sin*ahead, pz = z-cos*ahead, size = large ? 3 : 1.25;
    for (let i=0; i<(large ? 28 : 13); i++) {
      emit(px+(Math.random()-.5)*.2*size,-.75*Math.random()*size**.5-.1,pz+(Math.random()-.5)*.2*size,
        (Math.random()-.5)*size*.5,1.4+Math.random()*size*.6,(Math.random()-.5)*size*.5,false).size *= large ? 4.6 : 3;
    }
    for (let i=0; i<(large ? 24 : 10); i++) {
      const a = i*2.4;
      const p = emit(px,0,pz,0,0,0,false);
      Object.assign(p,{ring:{x:px,z:pz,a,r:.2*size,out:large ? 1.7 : .75,spin:large ? .9 : 1.7},life:large ? 3 : 1.7});
      p.size *= large ? 4.6 : 2.8;
    }
  }
  // A dolphin diving back in after a leap pulls a trail of bubbles down with it, and leaves rings
  // of foam on the waterline.
  function splash({x,z,yaw},kind) {
    const sin = Math.sin(yaw), cos = Math.cos(yaw);
    if (kind==='whale') return crash(x,z,sin,cos);
    for (let i=0; i<26; i++) {
      const along = 1.5*Math.random(), side = (Math.random()-.5)*.7;
      emit(x+sin*along+cos*side,-.15-.75*along,z-cos*along+sin*side,sin*(1+3*Math.random())+(Math.random()-.5)*1.4,-1.8*Math.random(),-cos*(1+3*Math.random())+(Math.random()-.5)*1.4,false).size *= 1.6+2.2*Math.random();
    }
    for (let i=0; i<20; i++) {
      const a = i*2.4, p = emit(x,0,z,0,0,0,false);
      Object.assign(p,{ring:{x,z,a,r:.15+.3*Math.random(),out:1.1+.5*(i%2),spin:.6},life:1.5+.5*Math.random()});
      p.size *= 3.4;
    }
  }
  // The same for a whale, all along its body. It's a long way off, so the bubbles are large.
  function crash(x,z,sin,cos) {
    for (let i=0; i<90; i++) {
      const along = 12*Math.random()-6, side = 4*Math.random()-2;
      const p = emit(x+sin*along+cos*side,-.2-2.5*Math.random(),z-cos*along+sin*side,(Math.random()-.5)*4,-3.5*Math.random(),(Math.random()-.5)*4,false);
      p.size *= 7+9*Math.random();
      p.life += .8;
    }
    for (let i=0; i<30; i++) {
      const a = i*2.4, p = emit(x,0,z,0,0,0,false);
      Object.assign(p,{ring:{x,z,a,r:2+2*Math.random(),out:3+1.5*(i%2),spin:.4},life:2.2+.6*Math.random()});
      p.size *= 9;
    }
  }
  // A flying fish going through the surface leaves a small ring, and a few bubbles.
  function flick({x,z}) {
    for (let i=0; i<5; i++) {
      const p = emit(x,0,z,0,0,0,false);
      Object.assign(p,{ring:{x,z,a:i*1.26,r:.08,out:.55,spin:.5},life:.9});
      p.size *= 2;
    }
    for (let i=0; i<3; i++) emit(x+(Math.random()-.5)*.2,-.25-.3*Math.random(),z+(Math.random()-.5)*.2,0,.2,0,false).size *= 1.6;
  }
  // Near the surface, where the water is full of air, animals leave a loose
  // wake. Deeper down they leave none. Dolphins only do right at the top, since a dozen of them
  // would leave rows of bubbles like strings of beads.
  function wake(group) {
    for (const m of group?.members ?? []) {
      if (group.kind==='jellyfish' || m.depth>(group.kind==='dolphin' ? .8 : 2.2) || m.distance>34 || Math.random()>step*(group.kind==='whale' ? 16 : 11)) continue;
      const large = group.kind==='whale' ? 1.1 : .22, side = (Math.random()-.5)*2*large, back = large*(1+Math.random());
      emit(m.x-Math.sin(m.yaw)*back+Math.cos(m.yaw)*side,-m.depth+.1,m.z+Math.cos(m.yaw)*back+Math.sin(m.yaw)*side,0,.1,0,false);
    }
  }
  // Draw a caught fish into the turtle's mouth, then show a glint just above it,
  // where the shell doesn't hide it in a dive.
  const eaten = [];
  // `wait` holds one from a group back for its turn, beside the turtle.
  function catchFish(x,y,z,f,wait=0) { eaten.push({f,from:{x,y,z},x,y,z,age:-wait}); }
  function swallow(swim,body) {
    const flat = .82*Math.cos(swim.pitch);
    const mouth = {x:body.x+Math.sin(swim.heading)*flat,y:body.y+.82*Math.sin(swim.pitch),z:body.z-Math.cos(swim.heading)*flat};
    for (const fish of eaten) {
      fish.age += step;
      if (fish.age<0) {
        fish.from.x += Math.sin(swim.heading)*swim.speed*step;
        fish.from.z -= Math.cos(swim.heading)*swim.speed*step;
      }
      const t = smooth(0,gulp,fish.age);
      for (const axis of ['x','y','z']) fish[axis] = fish.from[axis]+(mouth[axis]-fish.from[axis])*t;
    }
    for (const fish of eaten.filter(fish=>fish.age>=gulp)) {
      eaten.splice(eaten.indexOf(fish),1);
      glint(fish);
    }
  }
  function glint({x,y,z}) {
    for (let i=0; i<6; i++) {
      const a = i*Math.PI/3;
      emit(x,y+.3,z,Math.cos(a)*2,Math.sin(a)*2+1,Math.sin(a*2),true);
    }
  }
  // A ring of rainbow motes where the rainbow fish was caught.
  function burst({x,y,z}) {
    for (let i=0; i<20; i++) {
      const a = i*Math.PI/10, out = 1.5+1.3*Math.random();
      Object.assign(emit(x,y,z,Math.cos(a)*out,Math.sin(a)*out,(Math.random()-.5)*2,true),{star:2+Math.random(),follow:.9,life:.9+.5*Math.random(),size:.05+.06*Math.random()});
    }
  }
  // A few pale bubbles and motes where the turtle ate a jellyfish.
  function swallowed({x,z,depth}) {
    for (let i=0; i<9; i++) {
      const a = i*Math.PI*2/9, p = emit(x,.1-depth,z,Math.cos(a)*.9,Math.sin(a)*.9+.3,(Math.random()-.5)*.8,i%3===0);
      Object.assign(p,p.star ? {star:2+Math.random(),size:.09} : {size:.03+.03*Math.random()},{follow:.9,life:.7+.3*Math.random()});
    }
  }
  // A few motes drift off the shell while the energy lasts.
  function shimmer(swim,body) {
    if (Math.random()>step*9) return;
    const a = Math.random()*2*Math.PI, sin = Math.sin(swim.heading), cos = Math.cos(swim.heading);
    const side = .5*Math.cos(a), along = .5*Math.sin(a);
    const p = emit(body.x+side*cos+along*sin,body.y+.16,body.z+side*sin-along*cos,0,.25,0,true);
    Object.assign(p,{star:2+Math.random(),follow:.8,life:1.1,size:.03+.035*Math.random()});
  }
  // Match the recordings of a diver breathing out, which last about 2 s.
  function breatheOut() { breath = 1.7; }
  // One slow bubble from a tired turtle. It drifts along beside the turtle, or it
  // would be behind the camera within a second.
  function sigh({x,y,z}) {
    Object.assign(emit(x,y,z,(Math.random()-.5)*.4,0,(Math.random()-.5)*.4,false),{follow:.97,life:2.1,size:.034+Math.random()*.02});
  }
  function advance(swim,body,time,diving) {
    swallow(swim,body);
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
    const water = flow(swim.x,swim.z,swim.depth,time); // Near enough for bubbles that only last a second or two.
    for (const p of pool) {
      if (p.life<=0) continue;
      p.life -= step;
      if (p.ring) {
        const {ring} = p;
        ring.r += ring.out*step*Math.min(1,p.life);
        ring.a += ring.spin*step/(1+ring.r);
        p.x = ring.x+ring.r*Math.cos(ring.a);
        p.z = ring.z+ring.r*Math.sin(ring.a);
        p.y = swell(p.x,p.z,time)-.03;
        continue;
      }
      p.size += p.grows*step;
      const drift = p.star ? 0 : .17;
      const along = p.follow*swim.speed;
      p.x += (p.vx+water.vx+drift*Math.sin(p.life*9)+along*Math.sin(swim.heading))*step;
      p.y += (p.vy+drift*3)*step;
      p.z += (p.vz+water.vz-drift-along*Math.cos(swim.heading))*step;
      p.vx *= .97;
      p.vy *= .97;
      p.vz *= .97;
      if (p.y>=swell(p.x,p.z,time)) p.life = 0;
    }
  }
  function disc(x,y,z,size,alpha,star) {
    transform.matrix.makeScale(size,alpha,star);
    transform.matrix.setPosition(x,y,z);
    sparks.setMatrixAt(sparks.count++,transform.matrix);
  }
  // `racing` are a race's fish, and `glowing` lists soft discs to draw.
  function draw(shoal,swim,time,streams,racing=[],glowing=[]) {
    school.count = 0;
    for (const f of [...shoal.nearby,...racing]) {
      if (school.count>=most-eaten.length) break;
      if (Math.hypot(f.x-swim.x,f.z-swim.z,f.depth-swim.depth)>38) continue;
      const {x,y,z,yaw,size=1} = position(f,time);
      transform.scale.setScalar(size);
      transform.position.set(x,y,z);
      transform.rotation.set(0,yaw-Math.PI/2,.12*Math.sin(time*3+f.phase));
      transform.updateMatrix();
      school.setMatrixAt(school.count++,transform.matrix);
    }
    for (const {f,x,y,z,age} of eaten) {
      transform.position.set(x,y,z);
      transform.rotation.set(0,position(f,time).yaw-Math.PI/2,0);
      transform.scale.setScalar(1-.55*Math.max(0,age)/gulp);
      transform.updateMatrix();
      school.setMatrixAt(school.count++,transform.matrix);
    }
    send(school.count,school.instanceMatrix);
    sparks.count = 0;
    for (const p of pool) {
      if (p.life>0) disc(p.x,p.y,p.z,p.size,p.star<0 ? p.dim*smooth(0,1.3,p.life) : smooth(0,.32,p.life),Number(p.star));
    }
    for (const {x,y,z,size,alpha} of glowing.slice(0,glows)) disc(x,y,z,size,alpha,2);
    if (streams) eachBubble(swim,time,(x,y,z,size,alpha)=>{
      if (sparks.count<discs) disc(x,y,z,size,alpha,0);
    });
    send(sparks.count,sparks.instanceMatrix);
  }
  function reset() {
    trail = breath = 0;
    eaten.length = 0;
    for (const p of pool) p.life = 0;
  }
  return {draw,advance,breatheOut,sigh,burst,swallowed,shimmer,catchFish,bubble,froth,sand,dip,blow,splash,flick,wake,reset};
}
