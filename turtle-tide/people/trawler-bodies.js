import * as THREE from 'three';
import { declare, pool, sculpt, surface } from '../sculpt.js';
import { aboard, churnAt, churning, edgeAt, floorAt, following, halfAt, hull, net, netPlace, ropes, stretch, towed, waking, working } from './trawler.js';
import { place } from '../turtle/swim.js';
import { night, nightfall } from '../sea/night.js';
import { haze } from '../sea/water.js';

// How the fishing ship and the net in trawler.js are drawn. Both face -Z, and the sea is at 0. Everything is made once, and each part
// is one draw however many ships there are.
const most = 3; // How many there can be at once.
const bottom = [.30,.10,.09], side = [.10,.16,.24], line = [.93,.93,.88], deck = [.45,.33,.22], white = [.90,.92,.92], glass = [.10,.17,.24];
const dark = [.10,.11,.13], bronze = [.72,.52,.24], rope = [.97,.90,.62], orange = [1.05,.42,.06], steel = [.80,.86,.90], lead = [.17,.18,.21], bright = [1.1,.86,.10];
const clearing = {ship:.2, net:.16}; // How much of the usual haze there is in front of each, so they're seen in good time.
// The turtle is nearly twice life size. So are the floats, weights, ropes and bars, and the space between the bars. The ship is life size, like
// a boat half as long beside a real turtle. The holes in the net are a few times too big, so they can be seen on a phone.
export const cell = .36;
const cord = .034; // How big the holes are, and how thick the string is.
const worn = {uneven:.34, broken:.035, twists:3.5}; // How far the holes are out of shape, in holes, how many of the strings have snapped, and the turns in each.
// Bands that lean across a rope whichever way it goes, so it looks twisted. `at` is in metres.
export const twisted = at=>`(.80+.26*sin((${at}.x+${at}.y+${at}.z)*46.))`;

// What follows a ship that's turning bends along the way it came. `path` says where that is and which way it faces, every so often behind the
// stern, from the ship's own side. `behind` is a place in the ship's own directions, and `turnedAt` the way it faces there.
const bends = {every:6, count:10};
const bending = `
  uniform vec3 path[${bends.count}];
  float turnedAt(float b) {
    float k = clamp(b/${bends.every.toFixed(1)},0.,${(bends.count-1).toFixed(1)}), i = min(${(bends.count-2).toFixed(1)},floor(k));
    return mix(path[int(i)].z,path[int(i)+1].z,k-i);
  }
  vec3 behind(vec3 p) {
    float b = p.z-${hull.half.toFixed(1)};
    if (b<=0.) return p;
    float k = min(b/${bends.every.toFixed(1)},${(bends.count-1).toFixed(1)}), i = min(${(bends.count-2).toFixed(1)},floor(k)), t = k-i, a = turnedAt(b);
    vec3 from = path[int(i)], to = path[int(i)+1];
    vec2 out_ = vec2(-sin(from.z),cos(from.z))*${bends.every.toFixed(1)}, in_ = vec2(-sin(to.z),cos(to.z))*${bends.every.toFixed(1)};
    vec2 at = mix(from.xy,to.xy,t*t*(3.-2.*t))+t*(1.-t)*((1.-t)*out_-t*in_);
    return vec3(at.x+cos(a)*p.x,p.y,at.y+sin(a)*p.x);
  }
  vec3 swung(vec3 way,float a) { return vec3(cos(a)*way.x-sin(a)*way.z,way.y,sin(a)*way.x+cos(a)*way.z); }`;
// For a pool whose places are all in the ship's own directions.
const trails = `if (bent>.5) p = behind(p);`;
// For the net, whose places are measured from the middle of its front.
const tows = `if (bent>.5) {
      float first = ${(net.at.back-hull.half).toFixed(1)}, bend = ${ropes.bend.toFixed(1)}, long_ = ${ropes.long.toFixed(1)};
      float b = p.z>=-bend ? first+p.z/tow.y : p.z<=-long_ ? first+p.z : first-long_+(p.z+long_)*(long_-bend/tow.y)/(long_-bend);
      p = behind(vec3(p.x+tow.x,p.y,b+${hull.half.toFixed(1)}))-vec3(tow.x,0.,${net.at.back.toFixed(1)});
    }`;

// A round tube along some points.
function pipe(s,points,r,colour,sides=6) {
  s.tube(points.map((p,i)=>{
    const a = points[Math.max(0,i-1)], b = points[Math.min(points.length-1,i+1)], way = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize();
    const u = new THREE.Vector3().crossVectors(way,Math.abs(way.y)>.9 ? new THREE.Vector3(1,0,0) : new THREE.Vector3(0,1,0)).normalize(), v = new THREE.Vector3().crossVectors(u,way);
    return [p,u.multiplyScalar(r).toArray(),v.multiplyScalar(r).toArray()];
  }),sides,colour);
}
const box = (s,[x,y,z],[w,h,l],colour)=>s.loft([z-l,z+l].map(at=>[[x-w,y-h,at],[x+w,y-h,at],[x+w,y+h,at],[x-w,y+h,at]]),()=>colour);

const tip = [7.4,9.6,-1.5]; // The end of its right arm, which holds the net's ropes.
// From the bow to the stern: how wide it is at the water, how deep, how wide the deck is and how high.
const rows = [[-13.2,.05,.1,.5,2.9],[-12.4,.45,1.3,1.5,2.8],[-11,1.15,2.1,2.4,2.6],[-8.5,2.15,2.55,3.1,2.3],[-5,2.95,2.7,3.4,2],[0,3.2,2.75,3.5,1.8],[5,3.15,2.7,3.5,1.8],[8.5,3,2.35,3.4,1.9],[10.4,2.8,1.45,3.3,2],[12.2,2.6,.75,3.2,2.1],[13,2.5,.4,3.1,2.1]];
// The skin of the hull below the water at one of those, by how far round it is: -1 to 1 is from the water on the left to the water on the right.
function skin([z,wide,deep],round) {
  // It's sharp at the bow and round in the middle.
  const sharp = THREE.MathUtils.smoothstep(-z,3,12), a = round*Math.PI/2, x = Math.sin(a), y = Math.cos(a), full = Math.sign(x)*Math.abs(x)**.75;
  return [wide*(full+(x-full)*sharp),-deep*(y**.62+(1-Math.abs(x)-y**.62)*sharp),z];
}
function ship() {
  const s = sculpt(), {screw} = hull;
  s.loft(rows.map(row=>{
    const [z,wide,,top,high] = row, under = Array.from({length:15},(_,i)=>skin(row,i/7-1));
    return [[-top,high,z],[-(top+wide)/2,.35,z],...under,[(top+wide)/2,.35,z],[top,high,z]];
  }),([,y])=>y>1.7 ? deck : y>.2 ? side : y>-.12 ? line : bottom);
  // The keel, the arm that holds the propeller's shaft, and the rudder.
  s.body([[-9,-2.45,.12,.25],[-4,-2.7,.16,.3],[6,-2.7,.16,.3],[9,-2.5,.16,.42],[10.6,-2.1,.1,.5],[11.3,-2.15,.06,.12]],8,bottom);
  pipe(s,[[0,-screw.depth,9],[0,-screw.depth,screw.back+.1]],.13,dark,8);
  s.loft([-.55,-3.15].map(y=>[[-.07,y,13],[.07,y,13],[.05,y,13.95],[-.05,y,13.95]]),()=>bottom);
  // A round guard goes all the way round the propeller.
  const round = Array.from({length:29},(_,i)=>i*Math.PI/14);
  s.loft(round.map(a=>[[1.12,-.36],[1.24,-.3],[1.2,.3],[1.12,.34]].map(([r,z])=>[r*Math.sin(a),-screw.depth+r*Math.cos(a),screw.back+z])),()=>dark);
  box(s,[0,3.6,-4.6],[2.1,1.7,2.3],white);
  box(s,[0,4.35,-4.7],[2.14,.42,2.28],glass);
  box(s,[0,5.6,-4.2],[1.5,.3,1.6],white);
  pipe(s,[[0,2,-1.6],[0,10.5,-1.6]],.14,line,8);
  for (const way of [-1,1]) {
    pipe(s,[[way*.4,2.4,-1.5],[way*tip[0],tip[1],tip[2]]],.12,orange,8);
    pipe(s,[[0,10.3,-1.6],[way*tip[0],tip[1],tip[2]]],.035,dark,4);
    box(s,[way*3.15,2.45,1],[.05,.35,9],white);
  }
  box(s,[0,2.5,4],[1.2,.6,1.4],lead);
  return s.geometry();
}

function blades() {
  const s = sculpt();
  s.ball([0,0,0],[.2,.2,.3],bronze,10,6);
  for (let i=0; i<4; i++) {
    const a = i*Math.PI/2, out = [Math.sin(a),Math.cos(a)], on = [Math.cos(a),-Math.sin(a)];
    s.tube([[.12,.1],[.35,.26],[.65,.34],[.88,.25],[.99,.05]].map(([r,w])=>[[out[0]*r,out[1]*r,0],[on[0]*w,on[1]*w,w*.55],[on[0]*-.02,on[1]*-.02,.035]]),8,bronze);
  }
  return s.geometry();
}

// The churning water behind the propeller: foam along the top, then a wide turning cone, then a narrow one inside it. `marks` are how far round
// or across, how far back, and which of the three it is. Low quality leaves out the last, so it's at the end.
const cones = {across:8, rows:20, sides:32, long:churning.strong[3]};
function churned() {
  const points = [], normals = [], marks = [], faces = [], {across,rows,sides,long} = cones;
  let first = 0, few = 0;
  for (const [kind,n] of [[0,across],[1,sides],[2,sides]]) {
    if (kind===2) few = faces.length;
    first = points.length/3;
    for (let i=0; i<=rows; i++) for (let k=0; k<=n; k++) {
      // The rows are closer together near the propeller.
      const t = i/rows, back = long*(.4*t+.6*t*t), {depth,wide} = churnAt(back), u = k/n, a = 2*Math.PI*u, r = kind===2 ? .5*wide : wide;
      points.push(...kind ? [r*Math.sin(a),r*Math.cos(a)-depth,hull.screw.back+.4+back] : [(2*u-1)*1.25*wide,-.22,hull.screw.back+.4+back]);
      normals.push(...kind ? [Math.sin(a),Math.cos(a),0] : [0,1,0]);
      marks.push(kind ? u : 2*u-1,back,kind);
      if (!i || !k) continue;
      const at = first+i*(n+1)+k;
      faces.push(at,at-1,at-n-2,at,at-n-2,at-n-1);
    }
  }
  const geometry = surface(points,faces,points.map(()=>1));
  geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
  geometry.setAttribute('marks',new THREE.Float32BufferAttribute(marks,3));
  return {geometry,few,all:faces.length};
}

// The white water round the ship: foam at the top of the water beside it and in its wake, then bubbles swept down over its sides. `marks` are
// how far out from the hull or the wake's edge, how far back from the bow, how deep on the hull (or -1 for the foam), and how far out the bow's wave is.
// Low quality leaves out the bubbles on the hull, so they're at the end.
const front = -13.2, stern = hull.half-front;
function whitened() {
  const points = [], marks = [], faces = [];
  function sheet(lines,n) {
    const first = points.length/3;
    lines.forEach((line,i)=>line.forEach(([p,m],k)=>{
      points.push(...p);
      marks.push(...m);
      if (!i || !k) return;
      const at = first+i*(n+1)+k;
      faces.push(at,at-1,at-n-2,at,at-n-2,at-n-1);
    }));
  }
  const {beside,long,crest,breaks} = waking, across = 6, down = 4, backs = [0,1,2.2,3.6,5.2,7,9,11.5,14,17,20,23,stern-.2];
  for (let i=1; i<=12; i++) backs.push(stern+long*(i/12)**1.4);
  for (const way of [-1,1]) sheet(backs.map(back=>{
    const edge = edgeAt(front+back), wave = .05+crest*back, inner = back<stern ? Math.max(0,edge-.1) : 0;
    const outer = Math.max(edge+beside[0]+(beside[1]-beside[0])*Math.min(1,back/stern)+.5,(wave+1.3)*THREE.MathUtils.smoothstep(breaks+6-back,0,6));
    return Array.from({length:across+1},(_,k)=>{
      const x = inner+(outer-inner)*k/across;
      return [[way*x,-.16,front+back],[x-edge,back,-1,wave-edge]];
    });
  }),across);
  const few = faces.length;
  for (const way of [-1,1]) sheet(rows.map(row=>Array.from({length:down+1},(_,k)=>{
    // At the same places round it as the hull's own points, so that the hull never pokes through.
    const [x,y,z] = skin(row,way*(1-k/7));
    return [[x+way*(.12+.04*k),y-.03,z-.22*THREE.MathUtils.smoothstep(-z,3,12)],[0,z-front,-y,0]];
  })),down);
  const geometry = surface(points,faces,points.map(()=>1));
  geometry.setAttribute('marks',new THREE.Float32BufferAttribute(marks,4));
  return {geometry,few,all:faces.length};
}

// Streaks of bubbles and balls of foam that rush back from the nearest ship's propeller, round and round. The graphics chip moves them all.
const froth = {
  many:150, few:64, // How many there are, and how many in low quality.
  puffs:4, // One in this many is a ball of foam.
  beside:320, fewBeside:90, // The same, for those that go from the bow along the sides and into the wake.
  far:75 // They aren't drawn from further away than this.
};
function frothing(scene,ripple,path) {
  const geometry = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(2,2)), seeds = new Float32Array((froth.many+froth.beside)*4);
  // Low quality draws the first of them, so those come first of both kinds. The last number is 1 for foam, and 2 more for one beside the ship.
  const order = [];
  const line = (from,to,add)=>{ for (let i=from; i<to; i++) order.push([i,add]); };
  line(0,froth.few,0); line(0,froth.fewBeside,2); line(froth.few,froth.many,0); line(froth.fewBeside,froth.beside,2);
  order.forEach(([i,add],k)=>seeds.set([i*.7548777%1,i*.5698403%1,(i*.4301597+.37)%1,add+Number(i%froth.puffs===0)],k*4));
  geometry.setAttribute('seed',new THREE.InstancedBufferAttribute(seeds,4));
  const uniforms = {ripple,night,ship:{value:new THREE.Matrix4()},path,bent:{value:0},beat:{value:0},much:{value:0}};
  const mesh = new THREE.Mesh(geometry,new THREE.ShaderMaterial({uniforms, transparent:true, depthWrite:false, side:THREE.DoubleSide,
    vertexShader:`
      attribute vec4 seed;
      uniform mat4 ship;
      uniform float beat, much, bent;
      ${bending}
      varying vec2 v, own;
      varying float bright, puff;
      // Where one is when it's t of the way through its trip. It starts fast, and slows down as the cone gets wider.
      vec3 trip(float t,float luck) {
        float back = ${cones.long.toFixed(1)}*(1.-pow(1.-t,1.7)), wide = ${churning.wide.toFixed(2)}+${churning.spreads.toFixed(3)}*back;
        float turn = 6.2832*(seed.y+luck-2.6*(1.-pow(1.-t,2.2))), away = wide*mix(.12,1.12,sqrt(fract(seed.z+luck)))*(.55+.45*smoothstep(0.,.12,t));
        away *= 1.+.22*sin(t*21.+seed.y*40.);
        return vec3(away*sin(turn),away*cos(turn)-${hull.screw.depth.toFixed(2)}-${churning.sinks.toFixed(3)}*back,${(hull.screw.back+.4).toFixed(2)}+back);
      }
      // One beside the ship goes back from the bow, is swept down the side, and comes up again in the wake. Some only leap out at the bow.
      vec3 along(float t,float luck,float far) {
        float back = far*t, out_ = fract(seed.z*7.+luck), low = fract(seed.y*5.+luck), leap = step(far,20.), way = seed.y<.5 ? -1. : 1.;
        // Balls of foam stay close to the hull and the top of the water. On their own, further out, they'd look like snowballs.
        if (seed.w>2.5 && leap<.5) { out_ *= .3; low *= .2; }
        float edge = 3.2*sin(min(1.57,back*.15))-.7*smoothstep(18.,27.,back)+${waking.spreads.toFixed(2)}*max(0.,back-${stern.toFixed(1)});
        float x = edge+.12+mix(.1+out_*(.9+.15*min(back,26.)),.38*back*out_,leap);
        x *= mix(1.,out_,smoothstep(24.,33.,back));
        float down = .12+low*mix(4.2*sin(3.14*min(1.,back/40.)),1.5*sin(3.14*t),leap)*(1.-.6*out_);
        return vec3(way*(x+.12*sin(back*1.1+seed.x*30.)),-down-.1*sin(back*1.7+seed.z*30.),${front.toFixed(1)}+back);
      }
      void main() {
        float beside = step(1.5,seed.w), far_ = fract(seed.x*13.)<.36 ? 10. : ${(stern+30).toFixed(1)};
        puff = seed.w-2.*beside;
        float trips = seed.x+beat*mix(.105,1.9/far_,beside), t = fract(trips), luck = fract(floor(trips)*.618+seed.x*7.);
        float ahead = mix(.005,.018,seed.z*seed.z);
        vec3 from, to;
        if (beside>.5) { from = along(t,luck,far_); to = along(min(1.,t+ahead*100./far_),luck,far_); }
        else { from = trip(t,luck); to = trip(min(1.,t+ahead),luck); }
        // A ball of foam stays under the top of the water, which would cut it off in a straight line.
        float size = mix(.45,1.05,seed.z)*mix(1.,.72,beside)*mix(.55+1.3*t,.6+.6*t,beside), top = -.1-puff*.8*size;
        from.y = min(top,from.y); to.y = min(top,to.y);
        if (bent>.5) { from = behind(from); to = behind(to); }
        vec4 a = viewMatrix*ship*vec4(from,1.), b = viewMatrix*ship*vec4(to,1.), p = mix(a,b,.5+.5*position.y);
        float far = length(a.xyz);
        if (puff>.5) {
          p = a+vec4(position.xy*size,0.,0.);
          // One beside the ship is drawn a little nearer, or the hull would cut it off in a straight line.
          p.xyz *= 1.-beside*min(.5,1.6*size/far);
        } else {
          vec2 along = b.xy/min(-.1,b.z)-a.xy/min(-.1,a.z);
          along = length(along)>1e-5 ? -normalize(along) : vec2(0.,1.);
          // Far ones stay wide enough to see.
          p.xy += vec2(-along.y,along.x)*position.x*mix(1.,.9,beside)*(mix(.015,.05,luck)+.0013*far);
        }
        // It never fills the view as the camera goes through it.
        bright = much*smoothstep(0.,.03,t)*smoothstep(1.,.6,t)*mix(smoothstep(.8,2.4,-max(a.z,b.z)),smoothstep(mix(2.,1.2,beside),mix(8.,5.,beside),far),puff)*mix(1.,1.5,beside)*exp(-.2*(${haze('far')}));
        v = position.xy;
        own = vec2(seed.x*9.+luck,beat*.22+seed.y*6.);
        gl_Position = projectionMatrix*p;
      }`,
    fragmentShader:nightfall+`
      uniform sampler2D ripple;
      varying vec2 v, own;
      varying float bright, puff;
      void main() {
        float shape;
        if (puff>.5) {
          float r = dot(v,v);
          if (r>1.) discard;
          vec2 q = mat2(cos(own.y),-sin(own.y),sin(own.y),cos(own.y))*v;
          shape = .75*smoothstep(.36,.68,texture2D(ripple,q*.17+own.x).b*.6+texture2D(ripple,q*.41-own.x).b*.4+.3*(1.-r)-.14)*(1.-r)*(1.-.5*r);
        } else shape = (1.-smoothstep(.1,1.,abs(v.x)))*(1.-v.y*v.y)*smoothstep(.34,.6,texture2D(ripple,vec2(v.x*.02+own.x,v.y*.16+own.x*3.)).b);
        if (shape*bright<.01) discard;
        gl_FragColor = vec4(stirred(vec3(.93,1.,1.)),min(.95,shape*bright));
      }`}));
  Object.assign(mesh,{frustumCulled:false,visible:false,renderOrder:3});
  mesh.layers.set(1);
  scene.add(mesh);
  return {
    hide() { mesh.visible = false; },
    draw(matrix,beat,much,few,bent) {
      uniforms.bent.value = bent;
      mesh.visible = much>.01;
      geometry.instanceCount = few ? froth.few+froth.fewBeside : froth.many+froth.beside;
      uniforms.ship.value.copy(matrix);
      uniforms.beat.value = beat;
      uniforms.much.value = much;
    }
  };
}

// How high the top edge of each side is. It's at the top of the water until it comes down to the roof.
const topAt = back=>-.1-(net.roof-.1)*THREE.MathUtils.smoothstep(back,4.6,net.neck);
// One line of string across the net, from the top of one side, round under it, to the top of the other.
function around(back,u) {
  const half = halfAt(back), low = floorAt(back), top = topAt(back), a = u*Math.PI/2, x = Math.sin(a), y = Math.cos(a);
  return [half*Math.sign(x)*Math.abs(x)**.7,top-(low+top)*y**.6,back];
}
const door = {from:7.95, to:9.55, half:.72}; // The hole for the hatch, in the roof.
const over = (back,u)=>[halfAt(back)*u,topAt(back)+.16*(1-u*u),back];

// The netting. Each point has its place in the pattern of holes, and how freely it moves.
function netting() {
  const points = [], knots = [], faces = [], across = 26, holes = 34;
  const rows = [...Array.from({length:20},(_,i)=>net.tail*i/19)];
  const add = (p,k)=>{ points.push(...p); knots.push(...k); return points.length/3-1; };
  let before = null;
  for (const back of rows) {
    const now = Array.from({length:across+1},(_,i)=>{
      const u = 2*i/across-1, free = Math.min(1,back/1.5)*Math.min(1,(1-Math.abs(u))*4)*(back>8 && back<11 ? .2 : 1);
      return add(around(back,u),[u*holes/2,back/cell,free]);
    });
    if (before) for (let i=1; i<now.length; i++) faces.push(now[i],before[i],now[i-1],before[i],before[i-1],now[i-1]);
    before = now;
  }
  // The roof, with a hole in it.
  const ends = [net.neck,door.from,door.to,10.5,12.5,14.5,net.tail];
  for (let r=1; r<ends.length; r++) {
    const [a,b] = [ends[r-1],ends[r]], hole = r===2, at = back=>door.half/halfAt(back);
    for (const [from,to] of hole ? [[-1,-1],[1,1]] : [[-1,1]]) {
      const n = hole ? 2 : 8, line = (back)=>Array.from({length:n+1},(_,i)=>{
        const u = !hole ? from+(to-from)*i/n : from*(1-(1-at(back))*i/n);
        return add(over(back,u),[u*halfAt(back)/cell*1.3,back/cell,0]);
      });
      const [p,q] = [line(a),line(b)];
      for (let i=1; i<=n; i++) faces.push(q[i],q[i-1],p[i],p[i],q[i-1],p[i-1]);
    }
  }
  const geometry = surface(points,faces,points.map(()=>1));
  geometry.setAttribute('knot',new THREE.Float32BufferAttribute(knots,3));
  return geometry;
}
// The flap over the hatch. It turns about its back edge, and lies on the roof once it has opened, out of the way of the turtle.
function flap() {
  const long = door.to-door.from, points = [], knots = [], faces = [];
  for (let i=0; i<=3; i++) for (let k=0; k<=3; k++) {
    const x = door.half*(2*k/3-1), z = -long*i/3;
    points.push(x,.04+.1*(1-(x/door.half)**2),z);
    knots.push(x/cell*2,z/cell*1.5,0);
    if (i && k) faces.push(i*4+k,i*4+k-1,i*4+k-4,i*4+k-1,i*4+k-5,i*4+k-4);
  }
  const geometry = surface(points,faces,points.map(()=>1));
  geometry.setAttribute('knot',new THREE.Float32BufferAttribute(knots,3));
  return geometry;
}

// Everything solid about the net: its floats, weights and ropes, the boards that hold it open, and the bars.
function rig() {
  const s = sculpt(), edge = Array.from({length:25},(_,i)=>around(0,i/12-1)), wide = net.half[0][1];
  pipe(s,edge,.05,rope);
  pipe(s,[[-wide,-.1,0],[0,-.1,0],[wide,-.1,0]],.05,rope);
  // Floats go along the front, and down both sides to the neck.
  for (let x=-wide; x<=wide+.01; x+=1) s.ball([x,-.1,0],[.21,.19,.19],orange,8,6);
  for (const way of [-1,1]) {
    const top = [0,1.5,3,4.5,6,net.neck].map(back=>[way*halfAt(back),topAt(back),back]);
    pipe(s,top,.045,rope);
    for (const [x,y,z] of top.slice(1,-1)) s.ball([x,y,z],[.18,.18,.2],orange,8,6);
    // The boards that hold the net open, and the ropes to them.
    const board = [way*(wide+.7),-1.9,-5];
    s.loft([-1,1].map(end=>[[board[0]-way*.5*end-.05,-2.7,board[2]+end*.95],[board[0]-way*.5*end+.05,-2.7,board[2]+end*.95],[board[0]-way*.5*end+.05,-1.1,board[2]+end*.95],[board[0]-way*.5*end-.05,-1.1,board[2]+end*.95]]),()=>[.42,.30,.18]);
    pipe(s,[[board[0]-way*.5,-1.3,-4.1],[way*wide,-.1,0]],.035,rope,5);
    pipe(s,[[board[0]-way*.5,-2.5,-4.1],edge[way<0 ? 6 : 18]],.035,rope,5);
    pipe(s,[board,[way*3,.4,-14],[0,3,-21]],.045,rope,5);
  }
  // Loose ends of string hang from the ropes round the front, clear of the way out.
  for (const [i,long,lean] of [[2,.5,.1],[5,.34,-.12],[8,.42,.06],[13,.3,.1],[17,.45,-.08],[21,.38,.12]]) {
    const [x,y,z] = edge[i];
    for (const way of [-1,1]) pipe(s,[[x,y,z],[x+lean*.4,y-long*.5,z+.05*way],[x+lean+.05*way,y-long*(way>0 ? 1 : .8),z+.12*way]],.012,rope,4);
  }
  // The weights along the bottom.
  for (let i=5; i<=19; i++) s.ball(edge[i],[.13,.13,.13],lead,7,5);
  // The bars lean back at the top, towards the hatch.
  const mid = -(net.roof+net.floor[3][1])/2, tall = (net.floor[3][1]-net.roof)/2, broad = halfAt(net.bars)-.05, lean = y=>net.bars+.42*(y-mid)/tall;
  pipe(s,Array.from({length:21},(_,i)=>{ const a = i*Math.PI/10, y = mid+tall*Math.cos(a); return [broad*Math.sin(a),y,lean(y)]; }),.05,steel,7);
  for (let i=-5; i<=5; i++) {
    const x = i*.22;
    const y = tall*Math.sqrt(1-(x/broad)**2);
    pipe(s,[[x,mid-y,lean(mid-y)],[x,mid+y,lean(mid+y)]],.028,steel,6);
  }
  // The way out has a bright edge.
  const [a,b,h] = [door.from,door.to,door.half], roof = back=>topAt(back)+.1;
  pipe(s,[[-h,roof(a),a],[h,roof(a),a],[h,roof(b),b],[-h,roof(b),b],[-h,roof(a),a]],.05,bright,7);
  // Where the tail is tied up.
  const end = [0,-(net.roof+floorAt(net.tail))/2,net.tail];
  s.ball(end,[.34,.4,.16],[.30,.52,.40],10,4);
  return s.geometry();
}

// A pool of netting. `geometry` has a `knot` for each point: its place in the pattern of holes, and how freely it moves. `sway` is GLSL that
// moves point `p` and can change `knots`.
// The string is twisted, thicker at its knots and here and there worn thin, and the holes aren't quite even. A few strings have snapped, and
// their loose ends curl into the hole. Only one ever goes in the same place, so no hole looks big enough to swim through.
// The string is as wide as it is near by, and never thinner than a pixel. Where it would be, it gets fainter instead, so it doesn't
// shimmer, and from far off it's an even veil.
export function strung(scene,solid,geometry,size,calm,sway) {
  const look = `
    if (reflecting) discard;
    vec2 at = knots+${worn.uneven.toFixed(2)}*2.*(texture2D(ripple,knots*.012+.31,3.).rg-.5);
    vec2 a = stringy(at.x+at.y,at.x-at.y,3.), b = stringy(at.x-at.y,at.x+at.y,7.);
    float cover = 1.-(1.-a.x)*(1.-b.x), light = mix(b.y,a.y,step(b.x,a.x));
    float far = distance(world,cameraPosition);
    cover = (cover*.94+.05)*shown*exp(-clearing*(${haze('far')}))*smoothstep(.25,.9,far);
    if (cover<.012) discard;
    colour = (lit(tint)*.75+tint*.32)*light;
    glows = .38;`;
  const p = pool(scene,solid,geometry,size,look,`
    shown = effort; knots = knot.xy;
    ${sway}`,false), {material} = p.mesh;
  Object.assign(material.uniforms,{clearing:{value:clearing.net},calm});
  declare(material,'attribute vec3 knot; uniform float calm; varying float shown; varying vec2 knots;',`uniform float clearing; varying float shown; varying vec2 knots;
    float chance(vec2 n) { return fract(sin(dot(n,vec2(127.1,311.7)))*43758.5); }
    // How much of one of the two ways the string goes there is here, and how light it is. The strings are where k is whole, and knots where along is.
    vec2 stringy(float k,float along,float own) {
      const float usual = ${(cord/cell/1.4).toFixed(4)};
      float wide = fwidth(k), veil = smoothstep(.35,.8,wide);
      if (veil>.99) return vec2(2.*usual,1.);
      float id = floor(k+.5), part = floor(along), t = fract(along), near = min(t,1.-t), off = k-id;
      float luck = chance(vec2(id+own,part)), snapped = step(${(1-worn.broken).toFixed(3)},luck);
      off += snapped*(chance(vec2(part,id-own))-.5)*5.*near*near;
      float half_ = usual*(.72+.5*chance(vec2(id,part+own))*sin(t*3.14)+.75*smoothstep(.17,.05,near))*(1.-.65*snapped*smoothstep(.08,.32,near));
      float drawn = max(half_,.6*wide);
      float on = (1.-smoothstep(drawn-.5*wide,drawn+.5*wide,abs(off)))*half_/drawn*(1.-snapped*smoothstep(.30,.36,near));
      float turn = along*${worn.twists.toFixed(1)}+.45*off/half_, clear = smoothstep(.5,.15,fwidth(along)*${worn.twists.toFixed(1)});
      return vec2(mix(on,2.*usual,veil),1.+clear*.38*sin(turn*6.28));
    }`);
  material.fragmentShader = material.fragmentShader.replace('vec4(immerse(colour),1.)','vec4(colour,cover)');
  Object.assign(material,{transparent:true,depthWrite:false});
  p.mesh.renderOrder = 1;
  p.mesh.layers.set(1);
  return p;
}

// `above` is for what comes up out of the water.
export function trawlerBodies(scene,solid,above=scene) {
  const calm = {value:1}, path = {value:Array.from({length:bends.count},(_,i)=>new THREE.Vector3(0,hull.half+i*bends.every,0))}, tow = {value:new THREE.Vector2(net.at.side,1)};
  // Lets a pool bend behind a ship. Only one ship turns at a time, and `bent` is 1 for what belongs to it.
  function bendy(p) {
    const {geometry,material} = p.mesh;
    geometry.setAttribute('bent',p.bent = new THREE.InstancedBufferAttribute(new Float32Array(most),1));
    Object.assign(material.uniforms,{path,tow});
    material.vertexShader = `attribute float bent; uniform vec2 tow; ${bending}\n`+material.vertexShader;
    return p;
  }
  // Like `add`, for one of those.
  function tie(p,what,bent) {
    p.bent.setX(p.mesh.count,bent);
    p.bent.needsUpdate = true;
    p.add(what);
  }
  function made(geometry,haziness,look='colour = lit(tint)+tint*.06;',shown='effort',rises=true) {
    const p = pool(rises ? above : scene,solid,geometry,most,look,`shown = ${shown};`,false), {material} = p.mesh;
    if (rises) material.defines.RISES = 1;
    material.defines.FAINT = 1;
    material.uniforms.clearing = {value:haziness};
    declare(material,'varying float shown;','uniform float clearing;\nvarying float shown;');
    p.mesh.layers.set(1);
    return p;
  }
  const hulls = made(ship(),clearing.ship,'colour = raised ? sunlit(tint) : lit(tint)*.55+tint*.06;'), screws = made(blades(),clearing.ship,undefined,undefined,false);
  // The ropes go up to the end of the ship's arm on that side, which `beat` says. With no ship, they'd end in the air, so they're left out.
  const hauled = `raised && abs(beat)<.5 ? 0. : effort;
    if (raised && p.y>.4) p += (p.y-.4)/2.6*vec3(beat*${(tip[0]-net.at.side).toFixed(2)},${(tip[1]-3).toFixed(2)},${(21-net.at.back+tip[2]).toFixed(2)});
    ${tows}`;
  const rigs = bendy(made(rig(),clearing.net,`
    // Only the ropes are this yellow.
    float ropes = step(.9,tint.r)*step(.8,tint.g)*step(.5,tint.b)*step(tint.b,.75);
    vec3 own = tint*mix(1.,${twisted('local')},ropes);
    colour = raised ? sunlit(own) : lit(own)+own*.22;`,hauled));

  // A slow wave goes along it from the front to the tail. It's never so big that the net isn't where the turtle meets it.
  const drift = 'p += knot.z*calm*vec3(.17*sin(time*1.3-p.z*1.1+p.y*.6),.13*sin(time*1.1-p.z*.9+p.x*.7),0.);';
  const nets = bendy(strung(scene,solid,netting(),most,calm,drift+tows)), flaps = strung(scene,solid,flap(),most,calm,drift);

  const water = churned(), foam = pool(scene,solid,water.geometry,most,`
    if (reflecting) discard;
    float far = distance(world,cameraPosition), back = trailing.y, t = back/${cones.long.toFixed(1)}, cone = step(.5,trailing.z), inner = step(1.5,trailing.z);
    // Its edge would be a hard line where it's seen side on.
    float side = dot(normalize(norm),world-cameraPosition), facing = smoothstep(.10+.08*outside,.6,abs(side)/far);
    // From outside, the far wall is faint, or its bands would cross those of the near one like a net.
    facing *= 1.-.7*outside*step(0.,side);
    float seen = shown*mix(1.-trailing.x*trailing.x,facing*smoothstep(-.05,-.7,world.y),cone)*smoothstep(1.,.45,t)*smoothstep(0.,.8,back)*smoothstep(1.5,7.,far)*exp(-.15*(${haze('far')}));
    if (seen<.015) discard;
    // It goes back with the water. The bands lean so that they turn the same way as the propeller, and a whole number of them go round.
    float on = back-own*mix(1.7,2.5,inner), turn = trailing.x+own*mix(.13,.22,inner)-on*mix(.05,.09,inner);
    vec2 at = mix(vec2(trailing.x*(.5+.05*back)+.03*sin(on),on*.16),vec2(turn*2.,on*.055),cone);
    float rough = texture2D(ripple,at).b*.45+texture2D(ripple,at*vec2(3.,2.7)+vec2(.3,.1)).b*.35+texture2D(ripple,at*vec2(7.,9.)+vec2(.1,.6)).b*.2;
    float arms = mix(1.,.5+.5*sin(6.2832*(turn*3.+1.2*(rough-.5))),cone);
    float thick = smoothstep(.40+.12*t,.62+.1*t,rough+.16*(arms-.5)*cone+.05*inner);
    float cover = seen*(thick*mix(.95,.42+.5*arms,cone)+.10*cone*arms);
    if (cover<.01) discard;
    colour = stirred(mix(vec3(.55,.88,.97),vec3(.95,1.,1.),thick));
    glows = 1.;`,`shown = effort; trailing = marks; own = beat;
    // It heaves as it goes back.
    if (marks.z>.5) p.xy += normalize(p.xy+vec2(0.,${hull.screw.depth.toFixed(2)})+1e-4)*(.05+.018*marks.y)*calm*(sin(marks.y*1.3-beat*2.6+marks.x*12.566)+.6*sin(marks.y*2.1-beat*3.7+marks.x*18.85));
    p.y = min(p.y,-.12);
    vec3 eye = (cameraPosition-instanceMatrix[3].xyz)*mat3(instanceMatrix);
    if (bent>.5) {
      // Where the camera is along the bent water, found in a few steps.
      vec3 seen = eye;
      float b = max(0.,eye.z-${hull.half.toFixed(1)});
      for (int i=0; i<4; i++) {
        seen = swung(eye-behind(vec3(0.,0.,b+${hull.half.toFixed(1)}+1e-3)),-turnedAt(b));
        if (i<3) b = clamp(b+seen.z,0.,${((bends.count-1)*bends.every).toFixed(1)});
      }
      eye = vec3(seen.xy,b+seen.z+${hull.half.toFixed(1)});
    }
    outside = smoothstep(.8,1.4,length(eye.xy+vec2(0.,${hull.screw.depth.toFixed(2)}))/(${churning.wide.toFixed(2)}+${churning.spreads.toFixed(3)}*max(0.,eye.z-${hull.half.toFixed(1)})));
    ${trails}`,false), {material:froths} = foam.mesh;
  bendy(foam);
  // The cone's walls turn with it.
  froths.vertexShader = froths.vertexShader.replace('gl_Position =',`if (bent>.5) norm = mat3(instanceMatrix)*swung(normal,turnedAt(position.z-${hull.half.toFixed(1)}));\n          gl_Position =`);
  froths.uniforms.calm = calm;
  declare(froths,'attribute vec3 marks; uniform float calm; varying float shown, own, outside; varying vec3 trailing;','varying float shown, own, outside; varying vec3 trailing;');
  froths.fragmentShader = froths.fragmentShader.replace('vec4(immerse(colour),1.)','vec4(colour,min(.95,cover))');
  Object.assign(froths,{transparent:true,depthWrite:false});
  foam.mesh.renderOrder = 2;
  foam.mesh.layers.set(1);
  const wide = whitened(), sides = pool(scene,solid,wide.geometry,most,`
    if (reflecting) discard;
    float far = distance(world,cameraPosition), out_ = trailing.x, back = trailing.y, onHull = step(0.,trailing.z), aft = min(1.,back/${stern.toFixed(1)});
    float wake = max(0.,back-${stern.toFixed(1)}), wide = mix(${waking.beside.map(n=>n.toFixed(2)).join(',')},aft);
    float band = (1.-smoothstep(.2*wide,wide,out_))*mix(.68,1.,aft)*(1.+.4*smoothstep(8.,1.,back))*smoothstep(${waking.long.toFixed(1)},6.,wake);
    float wave = (out_-trailing.w)/(.35+.02*back), crest = exp(-wave*wave)*smoothstep(${waking.breaks.toFixed(1)},${(waking.breaks*.35).toFixed(1)},back);
    float swept = smoothstep(.7+1.3*sin(3.14*min(1.,back/30.)),0.,trailing.z)*mix(.75,1.,aft)*(1.+.5*smoothstep(8.,1.,back))*smoothstep(${stern.toFixed(1)},${(stern-1.5).toFixed(1)},back);
    float much = mix(max(band,crest),swept,onHull)*smoothstep(0.,.5,back);
    // Seen side on, the bubbles over the hull would be a line of dots.
    float seen = shown*smoothstep(.6,3.,far)*exp(-.15*(${haze('far')}))*mix(1.,smoothstep(.06,.3,abs(dot(normalize(norm),world-cameraPosition))/far),onHull);
    if (seen*much<.02) discard;
    float on = back-own*1.1;
    vec2 at = mix(vec2(out_*.10+.04*sin(on*.7),on*.07),vec2(trailing.z*.16+.02*back,on*.05),onHull);
    float rough = texture2D(ripple,at*1.3).b*.55+texture2D(ripple,at*vec2(4.6,5.)+vec2(.3,.1)).b*.45;
    float thick = smoothstep(.68-.32*much,.86-.32*much,rough), cover = seen*(thick*.92+.12*much*(1.-onHull))*smoothstep(0.,.3,much);
    if (cover<.01) discard;
    colour = stirred(mix(vec3(.55,.88,.97),vec3(.95,1.,1.),thick));
    glows = 1.;`,`shown = effort; trailing = marks; own = beat;
    // The foam hangs down in lumps that go back with the water.
    if (marks.z<0.) p.y -= (.10+.05*max(0.,1.-abs(marks.x)))*(1.+calm*sin(marks.y*1.4-beat*1.5+marks.x)*sin(marks.x*1.7+marks.y*.6));
    p.y = min(p.y,-.12);
    ${trails}`,false), {material:whites} = sides.mesh;
  bendy(sides);
  declare(whites,'attribute vec4 marks; uniform float calm; varying float shown, own; varying vec4 trailing;','varying float shown, own; varying vec4 trailing;');
  whites.uniforms.calm = calm;
  whites.fragmentShader = whites.fragmentShader.replace('vec4(immerse(colour),1.)','vec4(colour,min(.95,cover))');
  Object.assign(whites,{transparent:true,depthWrite:false});
  sides.mesh.renderOrder = 2;
  sides.mesh.layers.set(1);
  const bubbles = frothing(scene,froths.uniforms.ripple,path);

  const pools = [hulls,screws,rigs,nets,flaps,foam,sides], matrix = new THREE.Matrix4(), turn = new THREE.Matrix4(), base = new THREE.Matrix4();
  const green = [.60,.92,.62], pale = [.95,.92,.55];
  // How far on the churning water is. It goes with the propeller, and more slowly with reduced motion.
  const stirred = (c,still)=>c.beat*(still ? .4 : 1);
  // Where the water and the net behind a turning ship go.
  function lay(c) {
    path.value.forEach((v,i)=>{
      const at = following(c,i*bends.every), {ahead,right} = aboard(c,at);
      v.set(right,-ahead,at.yaw-c.yaw);
    });
    tow.value.set(c.side*net.at.side,stretch(c));
  }
  // `lift` is for its picture, where there's no water to float in.
  function add(c,time,still,lift=0) {
    base.makeRotationY(-c.yaw).setPosition(c.x,lift,c.z);
    const bent = Number(!!c.bent);
    if (bent) lay(c);
    if (c.hull) {
      hulls.add({matrix:base,effort:c.shown});
      turn.makeRotationZ(c.beat*(still ? .5 : 1.6)).setPosition(0,-hull.screw.depth,hull.screw.back);
      screws.add({matrix:matrix.multiplyMatrices(base,turn),effort:c.shown});
      const much = working(c);
      if (much>.01) for (const p of [sides,foam]) tie(p,{matrix:base,effort:much,phase:stirred(c,still)},bent);
    }
    if (!c.net) return;
    const at = place({...c,depth:0},-net.at.back,c.side*net.at.side), open = c.flap ?? 0;
    base.setPosition(at.x,lift,at.z);
    tie(rigs,{matrix:base,effort:c.shown,phase:c.hull ? c.side : 0},bent);
    tie(nets,{matrix:base,effort:c.shown,colour:green},bent);
    turn.makeRotationX(.1+(still ? 0 : .04*Math.sin(time*1.7)*(1-open))+3.02*open).setPosition(0,topAt(door.to)+.1,bent ? 0 : door.to);
    if (bent) {
      const hinge = netPlace(c,door.to,0,0);
      base.makeRotationY(-following(c,towed(c,door.to)).yaw).setPosition(hinge.x,lift,hinge.z);
    }
    flaps.add({matrix:matrix.multiplyMatrices(base,turn),effort:c.shown,colour:pale});
  }
  return {
    // `few` is for low quality.
    draw(crafts,swim,time,still,few) {
      calm.value = still ? .3 : 1;
      if (!crafts.length && !hulls.mesh.visible && !nets.mesh.visible) return bubbles.hide();
      for (const p of pools) p.clear();
      for (const {geometry,few:less,all} of [water,wide]) geometry.setDrawRange(0,few ? less : all);
      let near = null, least = froth.far;
      for (const c of crafts.slice(0,most)) {
        add(c,time,still);
        const away = Math.hypot(c.x-swim.x,c.z-swim.z);
        if (working(c)>.01 && away<least) [near,least] = [c,away];
      }
      for (const p of pools) p.done();
      if (near) bubbles.draw(base.makeRotationY(-near.yaw).setPosition(near.x,0,near.z),stirred(near,still),working(near),few,Number(!!near.bent));
      else bubbles.hide();
    },
    // Alone, for its picture in "What is this?".
    portrait(kind,yaw,y) {
      for (const p of pools) p.clear();
      const c = {hull:kind==='ship',net:kind!=='ship',side:1,yaw,x:0,z:0,shown:1,speed:0,beat:.4,flap:kind==='hatch' ? .75 : 0};
      // The middle of what's shown is at 0.
      if (c.net) Object.assign(c,place({...c,depth:0},net.at.back+(kind==='hatch' ? 8.8 : 5),-net.at.side));
      add(c,2,true,y);
      for (const p of pools) p.done();
    }
  };
}
