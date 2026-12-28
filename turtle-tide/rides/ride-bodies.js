import * as THREE from 'three';
import { hulk, net, rides as plans, riding, sheets, stream } from './rides.js';
import { smooth } from '../sea/sand.js';
import { declare, pool, sculpt, surface } from '../sculpt.js';
import { cell, strung, twisted } from '../people/trawler-bodies.js';
import { flecks, swirl, vortex } from './vortex.js';
import { haze } from '../sea/water.js';
import { shipBody, shipPaint } from '../sea/wreck-bodies.js';

// How the fast rides in rides.js are drawn. Everything is made once, before the dive, from pieces that are used again for each ring,
// net and rock, so nothing is built when a ring appears. Each kind of piece is one draw.
const sight = {ahead:78, behind:12}; // Only what's this near along the stream is drawn.
const appears = 1.2; // How long the things in a ride take to show, once it begins.
const clearing = {ring:.10, rope:.14, rock:.22}; // How much of the usual haze there is in front of each, so they're seen in good time.
const orange = [1.05,.42,.06], cream = [1.05,1.02,.88], yellow = [1.10,.86,.10], rope = [.97,.90,.62], green = [.60,.92,.62], stone = [.50,.56,.60];
const gold = [1.25,1.05,.42], dim = [.80,.84,.72], white = [1.35,1.32,1.10];

// The old wreck is the middle of a ship like the ones in wrecks.js, without its ends. Its back is 10.88 m behind its middle.
const old = {name:'hulk', form:'wreck', seed:99, sand:hulk.floor, bank:[13,21], box:[-20,-25,20,25],
  ship:{long:34, wide:4.35, tall:hulk.floor-hulk.rail, ribs:1.3, colour:[.60,.47,.36]},
  pieces:[{from:.18, to:.886, x:0, z:0, yaw:0, heel:0, sunk:0, left:[[.18,.8],[.3,.98],[.5,.86],[.7,1],[.886,.8]], right:[[.18,.95],[.35,.84],[.6,1],[.886,.86]]}],
  way:[[0,12],[0,-12]], loose:[], dens:[]};
const stern = 10.88;

// The flecks of foam in the water, as in vortex.js. They stay out near the side and fade before the far rings, so they never hide the way ahead.
const foam = {along:54, out:[.55,1.1], fades:22};
const calmly = 3; // With reduced motion the water doesn't turn, and goes by this fast.

// A pillar from the bed of the sea almost to the top, 1 m from its middle to its side and with its top at 0. The ledges are in metres down.
function pillar() {
  const points = [], faces = [], sides = 18, rows = 34, deep = 75;
  for (let i=0; i<=rows; i++) for (let k=0; k<sides; k++) {
    const y = deep*(i/rows)**1.9, a = k*2*Math.PI/sides, x = Math.cos(a), z = Math.sin(a);
    const wide = (.93+.08*Math.cos(y*2.1+x*3-z)+.07*Math.sin(5*z+4*x+y*.6))*(i ? 1 : .05)*(i===1 ? .8 : 1)+.022*Math.max(0,y-12);
    points.push(x*wide,-y,z*wide);
    if (!i) continue;
    const p = i*sides+k, q = i*sides+(k+1)%sides;
    faces.push(p,p-sides,q,q,p-sides,q-sides);
  }
  return surface(points,faces,points.map(()=>1));
}
// A flat piece of net, 1 by 1. It bellies out most in the middle.
function sheet() {
  const points = [], knots = [], faces = [], n = 12;
  for (let i=0; i<=n; i++) for (let k=0; k<=n; k++) {
    points.push(k/n,i/n,0);
    knots.push(0,0,Math.min(1,5*Math.min(k,n-k,i,n-i)/n));
    if (i && k) faces.push(i*(n+1)+k,i*(n+1)+k-1,(i-1)*(n+1)+k,i*(n+1)+k-1,(i-1)*(n+1)+k-1,(i-1)*(n+1)+k);
  }
  const geometry = surface(points,faces,points.map(()=>1));
  geometry.setAttribute('knot',new THREE.Float32BufferAttribute(knots,3));
  return geometry;
}

export function rideBodies(scene,solid,uniforms) {
  const calm = {value:1};
  function made(geometry,size,haziness,look) {
    const p = pool(scene,solid,geometry,size,look,'shown = effort;',false), {material} = p.mesh;
    material.defines.FAINT = 1;
    material.uniforms.clearing = {value:haziness};
    declare(material,'varying float shown;','uniform float clearing;\nvarying float shown;');
    p.mesh.layers.set(1);
    return p;
  }
  const ball = sculpt(), cord = new THREE.CylinderGeometry(1,1,1,7,1,true), hoop = new THREE.TorusGeometry(1,.05,8,44);
  ball.ball([0,0,0],[1,1,1],[1,1,1],10,8);
  for (const g of [cord,hoop]) g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3));
  const hoops = made(hoop,26,clearing.ring,'colour = tint*(.86+.14*normalize(norm).y);');
  const floats = made(ball.geometry(),280,clearing.rope,'colour = lit(tint)+tint*.35;'), ropes = made(cord,220,clearing.rope,`colour = (lit(tint)*.8+tint*.42)*${twisted('world')};`);
  const rocks = made(pillar(),8,clearing.rock,`
    float algae = texture2D(ripple,world.xz*.14+world.y*.07).b, layers = texture2D(ripple,world.zy*vec2(.2,.57)+world.x*.16).b;
    float crust = smoothstep(.50,.66,texture2D(ripple,vec2(world.x+world.z,world.y)*.31).b);
    vec3 skin = tint*(.50+.50*algae+.38*layers);
    skin = mix(skin,mix(vec3(.80,.36,.52),vec3(.92,.56,.32),smoothstep(.42,.58,texture2D(ripple,world.xy*.05).b)),.62*crust);
    colour = lit(skin)*(.72+.4*smoothstep(-.3,.8,normalize(norm).y))+skin*.14;`);
  const panels = 16, corner = new THREE.InstancedBufferAttribute(new Float32Array(panels*3),3);
  const sheetsOf = strung(scene,solid,sheet(),panels,calm,`
    knots = vec2(p.x*length(instanceMatrix[0].xyz),p.y*length(instanceMatrix[1].xyz))/${cell.toFixed(2)};
    // On a bend the far rope turns with the stream. Fit all four corners, then let the
    // string hang and billow between the ropes. Nothing moves at the opening.
    vec3 across = instanceMatrix[0].xyz, up = instanceMatrix[1].xyz;
    vec3 bend = corner-instanceMatrix[3].xyz-across-up;
    float swing = time*1.1-knots.x*.36+knots.y*.22+beat;
    vec3 shift = bend*p.x*p.y;
    shift.y -= knot.z*(.65+.16*calm*sin(swing));
    p += inverse(mat3(instanceMatrix))*shift;
    p.z += knot.z*(.52+calm*(.33*sin(swing)+.12*sin(time*.8+knots.y*.4+beat)));`);
  sheetsOf.mesh.geometry.setAttribute('corner',corner);
  declare(sheetsOf.mesh.material,'attribute vec3 corner;','');

  const wreck = new THREE.Mesh(shipBody(old),shipPaint(solid));
  wreck.layers.set(1);
  wreck.visible = false;
  scene.add(wreck);

  // Flat discs behind each ring, with a soft light round its edge. The ones at each end of a ride also have water that turns slowly inside.
  const lights = new THREE.InstancedMesh(new THREE.PlaneGeometry(3,3),new THREE.ShaderMaterial({
    uniforms:{pace:{value:0}}, transparent:true, depthWrite:false, side:THREE.DoubleSide,
    vertexShader:`
      attribute vec2 look;
      varying vec2 v, kind;
      varying float far;
      void main() {
        v = position.xy;
        kind = look;
        vec4 p = viewMatrix*instanceMatrix*vec4(position,1.);
        far = length(p.xyz);
        gl_Position = projectionMatrix*p;
      }`,
    fragmentShader:`
      uniform float pace;
      varying vec2 v, kind;
      varying float far;
      void main() {
        float r = length(v), edge = (r-1.)*6.5, turn = atan(v.y,v.x);
        float cover = .50*exp(-edge*edge);
        float swirl = .5+.5*sin(turn*4.+r*7.-pace);
        cover += kind.y*smoothstep(1.,.93,r)*(.07+.20*swirl*smoothstep(.05,.9,r));
        cover *= kind.x*exp(-${clearing.ring.toFixed(2)}*(${haze('far')}))*smoothstep(1.2,3.5,far);
        if (cover<.01) discard;
        gl_FragColor = vec4(mix(vec3(1.,.93,.62),vec3(.80,1.,1.),kind.y*smoothstep(1.02,.90,r)),cover);
      }`
  }),26);
  const look = new THREE.InstancedBufferAttribute(new Float32Array(52),2);
  lights.geometry.setAttribute('look',look);
  Object.assign(lights,{frustumCulled:false,visible:false,renderOrder:3});
  lights.layers.set(1);
  scene.add(lights);

  const swirling = vortex(scene,uniforms), spray = flecks(scene,Math.max(...plans.map(plan=>plan.rough.flecks))); // Round the whole stream.
  // It turns against its bands, so that a turtle that swims past them sees them turn faster and not slower.
  function flood(way,s,{rough},{long,much,time,still,few}) {
    const water = {long,radius:stream.wide,flow:still ? s-calmly*time : swirl.flows*time,spin:still ? 0 : -(rough.spins*time%1)};
    swirling.draw(way,s,{...water,much,foam:rough.foam,wind:still ? 0 : 1/rough.pitch});
    spray.draw(way,s-swirl.behind,{...foam,...water,many:Math.round(rough.flecks/(few ? 2 : 1)),much,still});
  }

  const pools = [hoops,floats,ropes,rocks,sheetsOf], matrix = new THREE.Matrix4(), x = new THREE.Vector3(), y = new THREE.Vector3(), z = new THREE.Vector3(), up = new THREE.Vector3(0,1,0);
  const world = (way,s,side,depth)=>{ const p = way.point(s,side,0); return new THREE.Vector3(p.x,-depth,p.z); };
  // Each part of a thing: which pool it's from, where along the stream it is, where in the world and its colour.
  function rod(a,b,r) {
    y.subVectors(b,a);
    x.crossVectors(y,Math.abs(y.y)>.9*y.length() ? z.set(1,0,0) : up).setLength(r);
    z.crossVectors(x,y).setLength(r);
    return new THREE.Matrix4().makeBasis(x,y,z).setPosition((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);
  }
  function build(parts,way,thing) {
    const add = (from,at,where,colour,end)=>parts.push({from,at,matrix:where,colour,end});
    // A rope with floats along it. The one beside a gap is thick and bright, with floats of two colours close together.
    function line(at,a,b,bright) {
      add(ropes,at,rod(a,b,bright ? .085 : .05),bright ? yellow : rope);
      const long = a.distanceTo(b), many = Math.round(long/(bright ? 1.15 : 1)), size = bright ? .27 : .20;
      for (let i=0; i<=many; i++) add(floats,at,new THREE.Matrix4().makeScale(size*1.1,size,size).setPosition(a.clone().lerp(b,i/many)),bright && i%2 ? cream : orange);
    }
    const {kind,at} = thing;
    if (kind==='pillar') {
      const p = world(way,at,thing.x,.35), r = thing.r;
      add(rocks,at,new THREE.Matrix4().makeRotationY(at).scale(new THREE.Vector3(r,1,r)).setPosition(p),stone);
    } else if (kind==='wreck') {
      const {yaw} = way.at(at+stern), p = world(way,at+stern,thing.x,0), rock = world(way,at+hulk.long/2,thing.x,hulk.rock.top);
      add(wreck,at+hulk.long/2,new THREE.Matrix4().makeRotationY(-yaw).setPosition(p));
      // The rock that it rests on.
      add(rocks,at+hulk.long/2,new THREE.Matrix4().makeRotationY(1).scale(new THREE.Vector3(hulk.rock.r,.8,hulk.rock.r)).setPosition(rock),stone);
    } else for (const {flat,a,b} of ['ship','jelly'].includes(kind) ? [] : sheets(thing)) {
      const [p,q,r,s] = flat ? [world(way,a[0],a[1],net.low),world(way,b[0],b[1],net.low),world(way,a[0],a[1],.05),world(way,b[0],b[1],.05)]
        : [world(way,a[0],-net.wide,a[1]),world(way,a[0],net.wide,a[1]),world(way,b[0],-net.wide,b[1]),world(way,b[0],net.wide,b[1])];
      // From p to q is across it, and from p to r is up it.
      x.subVectors(q,p);
      y.subVectors(r,p);
      z.crossVectors(x,y).normalize();
      add(sheetsOf,at-2,new THREE.Matrix4().makeBasis(x,y,z).setPosition(p),green,s);
      // Loose ends of string hang from its outer ropes, never beside the gap.
      const [top,low] = flat ? [r,s] : kind==='above' ? [p,q] : [p,r];
      for (let i=0; i<4; i++) {
        const from = top.clone().lerp(low,.12+.2*i), long = .35+.3*(i*.618%1);
        for (const way of [-1,1]) add(ropes,at-3,rod(from,new THREE.Vector3(from.x+.14*way,from.y-long*(way>0 ? 1 : .75),from.z+.1*way),.013),rope);
      }
      if (flat) {
        line(at,q,s,true);
        line(at-4,r,s);
        add(ropes,at-4,rod(p,q,.05),rope);
        add(ropes,at-4,rod(p,r,.05),rope);
      } else {
        line(at,r,s,true);
        if (kind==='above') line(at-4,p,q);
        else add(ropes,at-4,rod(p,q,.05),rope);
        for (const [e,f] of [[p,r],[q,s]]) add(ropes,at-2,rod(e,f,.05),rope);
      }
    }
  }

  // Everything for a ride is made while its ring is in view, one thing in each frame, and drawn once then, too small to see. All of it at once
  // would hold up the frame in which the turtle goes through the ring.
  let laid = null, parts = [], left = [];
  const unseen = new THREE.Matrix4().makeScale(0,0,0), fresh = [wreck,floats,ropes,rocks,sheetsOf];
  function lay(way,things) {
    if (laid!==way) [laid,parts,left] = [way,[],[...things]];
    if (left.length) build(parts,way,left.shift());
  }
  function draft() {
    const first = fresh.pop();
    if (!first) return;
    if (first!==wreck) return first.add({matrix:unseen,effort:0,colour:white});
    stand(unseen);
    wreck.frustumCulled = false;
  }
  function stand(matrix) {
    wreck.visible = true;
    wreck.frustumCulled = true;
    wreck.matrixAutoUpdate = false;
    wreck.matrix.copy(matrix);
    wreck.matrixWorldNeedsUpdate = true;
  }
  function hoopAt({x:px,z:pz,depth,yaw},size,colour,alpha,inside) {
    if (alpha<.02 || lights.count>=26) return;
    hoops.add({x:px,y:-depth,z:pz,yaw,scale:size,effort:alpha,colour});
    lights.setMatrixAt(lights.count,matrix.makeRotationY(-yaw).scale(x.set(size,size,1)).setPosition(px,-depth,pz));
    look.setXY(lights.count++,alpha,inside);
  }
  // The ring that starts a ride. It has one, two or three lights on it, which say which ride it is.
  function door(ring,alpha,size=1) {
    hoopAt(ring,riding.ring*size,white,alpha,1);
    const c = Math.cos(ring.yaw), s = Math.sin(ring.yaw);
    for (let i=0; i<=ring.n; i++) {
      const a = (i-ring.n/2)*.42, out = (riding.ring+.75)*size, side = out*Math.sin(a), r = .40*size;
      floats.add({matrix:matrix.makeScale(r,r,r).setPosition(ring.x+side*c,-ring.depth+out*Math.cos(a),ring.z+side*s),effort:alpha,colour:gold});
    }
  }
  return {
    draw({ring,ride},swim,time,still,few) {
      if (!ring && !ride && !hoops.mesh.visible && !swirling.mesh.visible) return;
      for (const p of pools) p.clear();
      lights.count = 0;
      wreck.visible = false;
      calm.value = still ? .3 : 1;
      lights.material.uniforms.pace.value = time*(still ? .25 : 1.5);
      if (ring) {
        const alpha = smooth(0,riding.fades,ring.age)*smooth(riding.fades,0,ring.leaving), beat = still ? 0 : .025*Math.sin(time*2.2);
        door(ring,alpha,1+beat);
        flood(ring.way,0,plans[ring.n],{long:1e3,much:.8*alpha,time,still,few});
        lay(ring.way,plans[ring.n].things);
        draft();
      } else if (ride) {
        do lay(ride.way,ride.things); while (left.length);
        const fading = ride.over ? smooth(stream.after,0,ride.over) : 1, coming = smooth(0,appears,ride.age)*fading;
        for (const p of parts) {
          const on = p.at-ride.s;
          if (on<-sight.behind-6 || on>sight.ahead) continue;
          const effort = coming*smooth(sight.ahead,sight.ahead-14,on);
          if (p.from===sheetsOf) {
            corner.setXYZ(sheetsOf.mesh.count,p.end.x,p.end.y,p.end.z);
            corner.needsUpdate = true;
          }
          if (p.from!==wreck) p.from.add({matrix:p.matrix,effort,colour:p.colour,phase:p.at});
          else if (coming>.5) stand(p.matrix);
        }
        // A ring opens out and fades as the turtle goes through it, and one that was missed goes dim.
        const last = ride.rings.length-1;
        if (ride.door.passed<.8) door(ride.door,smooth(.6,0,ride.door.passed),1+(still ? 0 : .5*ride.door.passed));
        ride.rings.forEach((g,i)=>{
          const on = g.at-ride.s;
          if (on<-sight.behind || on>sight.ahead) return;
          const gone = g.passed ? smooth(.45,0,g.passed) : g.missed ? .4*smooth(.7,0,g.missed) : 1, next = i===ride.next;
          const size = g.r*(1+(g.passed && !still ? .9*g.passed : next && !still ? .02*Math.sin(time*5) : 0));
          hoopAt(g,size,g.missed ? dim : next ? white : gold,coming*gone*(next || g.passed ? 1 : .8)*smooth(sight.ahead,sight.ahead-14,on),i===last ? 1 : 0);
        });
        flood(ride.way,ride.s,ride.plan,{long:ride.plan.long,much:fading,time,still,few});
      } else {
        laid = null;
        parts = [];
        swirling.hide();
        spray.hide();
      }
      for (const p of pools) p.done();
      lights.visible = lights.count>0;
      if (lights.visible) lights.instanceMatrix.needsUpdate = look.needsUpdate = true;
    }
  };
}
