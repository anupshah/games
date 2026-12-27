import * as THREE from 'three';
import { forest, kelpBed, kelpKind, urchins } from './kelp.js';
import { noise, randomSource } from './outcrops.js';
import { kelpInSight } from './reef-places.js';
import { reefShape, kinds } from './coral-reef.js';
import { declare, send, surface } from '../sculpt.js';

// How the kelp forest in kelp.js looks, and how much of it is drawn. Distances are in metres.
export const look = {
  // Each stem is drawn as the first of three shapes up to the first of these distances, and as the last from the second.
  // Beyond the third it's hidden by the water.
  far:{high:[8,19,54], low:[4.5,12,42], mirror:[0,0,17]},
  close:{high:24, low:15, mirror:0}, // How far away the foot of a plant and the small seaweeds are drawn, and the rocks nearly twice as far.
  blade:[.62,.92], wide:.135, // How long and how wide a blade is.
  every:.27, // One blade for this much of a stem.
  // Dull olive browns. The light through them is what turns them amber, and never as bright as a gold fish.
  colours:{stem:[.36,.30,.13], float:[.60,.56,.26], blade:[.40,.37,.13], tip:[.50,.43,.15], foot:[.42,.27,.17]},
  rock:[[.40,.37,.36],[.55,.36,.40],[.33,.33,.22],[.46,.41,.33]] // Bare rock, the pink crust that grows on it, and two seaweeds.
};
const {tall} = forest, add = (a,b,n=1)=>a.map((v,k)=>v+n*b[k]);
const cross = (a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit = a=>{ const l = Math.hypot(...a) || 1; return a.map(v=>v/l); };

// Points, colours and faces for one shape. Each point also has the place on the stem that it grows from, and how freely it
// flutters. A blade moves with its place on the stem, so it's never stretched.
function shape() {
  const points = [], colours = [], faces = [], stalks = [];
  const put = (p,c,root,free)=>{ points.push(...p); colours.push(...c); stalks.push(...root,free); return stalks.length/4-1; };
  return {
    put, faces,
    tube(line,widths,sides,colour,root,free=0) {
      const first = stalks.length/4;
      line.forEach((p,i)=>{
        const way = unit(add(line[Math.min(line.length-1,i+1)],line[Math.max(0,i-1)],-1)), u = unit(cross(way,Math.abs(way[1])>.8 ? [1,0,0] : [0,1,0])), v = cross(way,u);
        for (let k=0; k<sides; k++) {
          const a = k*2*Math.PI/sides;
          put(add(add(p,u,widths[i]*Math.cos(a)),v,widths[i]*Math.sin(a)),colour,root ?? p,free);
          if (!i) continue;
          const n = first+i*sides, j = (k+1)%sides;
          faces.push(n-sides+k,n+k,n-sides+j,n-sides+j,n+k,n+j);
        }
      });
    },
    done() {
      const geometry = surface(points,faces,colours);
      geometry.setAttribute('stalk',new THREE.Float32BufferAttribute(stalks,4));
      return geometry;
    }
  };
}

// One blade: it leaves the stem at `root` towards `out`, on a small float full of gas, and hangs over at the end. `detail` is 2 close
// by, 1 further off and 0 in the distance.
function blade(s,root,out,long,wide,twist,detail,random,floats=true) {
  const {float,blade:base,tip} = look.colours, side = unit(cross(out,[0,1,0])), bends = .55+.75*random(), wave = random()*6.28;
  const steps = detail===2 ? 5 : detail===1 ? 2 : 1, start = floats ? .15 : 0;
  if (detail && floats) {
    // It's the shape of a pear, on a short stalk.
    const at = t=>add(add(root,out,.15*t),[0,.05*t*t,0]);
    if (detail===2) s.tube([0,.28,.55,.8,1].map(at),[.007,.012,.034,.031,.012],5,float,root,.1);
    else s.tube([0,.65,1].map(at),[.008,.032,.012],3,float,root,.1);
  }
  const line = t=>{
    const x = start+long*t*(1-.22*bends*t), y = .05+long*(.34*t-bends*t*t);
    return add(add(root,out,x),[0,y,0]);
  };
  const across = t=>wide*(steps<3 ? [.5,1,.12][Math.round(2*t)] ?? 0 : Math.sin(Math.PI*Math.min(1,.09+.95*t)**.72)**.8);
  let before = null;
  for (let i=0; i<=steps; i++) {
    const t = i/steps, p = line(t), a = twist*(.4+t), way = add(side.map(v=>v*Math.cos(a)),[0,Math.sin(a),0]), w = detail ? across(t) : i ? wide*.25 : wide*1.1, free = .12+t;
    const c = base.map((v,k)=>v+(tip[k]-v)*t);
    // The edges are ruffled, and the middle is a shallow furrow.
    const ruffle = detail===2 ? .022*Math.sin(wave+i*2.3) : 0, dip = detail===2 ? -.18*w : 0;
    const row = [s.put(add(add(p,way,-w),[0,ruffle,0]),c,root,free),...detail===2 ? [s.put(add(p,[0,dip,0]),c.map(v=>v*.86),root,free)] : [],s.put(add(add(p,way,w),[0,-ruffle,0]),c,root,free)];
    if (before) for (let k=1; k<row.length; k++) s.faces.push(before[k-1],row[k-1],before[k],before[k],row[k-1],row[k]);
    before = row;
  }
}

// A stem from the sea floor to the top of the water, with its blades. It has a gentle curve of its own.
const stemAt = y=>[.10*Math.sin(y*.9)+.05*Math.sin(y*2.3+1),y,.09*Math.cos(y*.75)+.04*Math.sin(y*1.9)];
function frond(detail) {
  const s = shape(), {every,colours} = look, count = Math.floor((tall-.9)/every), keep = detail ? 1 : 2;
  const line = Array.from({length:detail===2 ? 31 : detail===1 ? 13 : 7},(_,i,n=detail===2 ? 30 : detail===1 ? 12 : 6)=>stemAt(tall*i/n));
  s.tube(line,line.map((_,i)=>(detail===2 ? .017 : detail===1 ? .021 : .032)*(1-.4*i/line.length)),detail===2 ? 5 : 3,colours.stem);
  for (let i=0; i<count; i++) {
    const random = randomSource(911+137*i); // Each blade is the same one in all three shapes.
    const y = .9+every*(i+.5*random()), a = i*2.4+.9*random(), long = look.blade[0]+(look.blade[1]-look.blade[0])*random(), rise = .25+.35*random(), twist = 1.5*(random()-.5), thin = random();
    // The lowest ones are old and many have gone.
    if (y<3.4 && thin<.55 || i%keep) continue;
    const out = unit([Math.sin(a),rise,Math.cos(a)]), grown = detail ? 1 : 1.35;
    blade(s,stemAt(y),out,long*grown*(y>tall-1.6 ? .75 : 1),look.wide*(detail ? .85+.3*thin : 1.5),twist,detail,random);
  }
  return s.done();
}
// The end of a long stem, four metres of it, which floats along the surface towards -Z with its blades hanging down. It starts
// where `frond` ends.
function streamer(detail) {
  const s = shape(), random = randomSource(577), [x,y,z] = stemAt(tall), long = 4, count = detail ? 21 : 11;
  const at = t=>[x*(1-t)+.10*Math.sin(t*7),y+.16*Math.sin(Math.min(1,t*4)*Math.PI/2),z*(1-t)-long*t];
  const steps = detail===2 ? 12 : detail===1 ? 6 : 3;
  s.tube(Array.from({length:steps+1},(_,i)=>at(i/steps)),Array.from({length:steps+1},(_,i)=>.014*(1-.5*i/steps)),3,look.colours.stem);
  for (let i=0; i<count; i++) {
    const t = (i+.7*random())/count, side = i%2 ? 1 : -1, out = unit([side*(.5+.5*random()),-.35-.5*random(),-.4-.5*random()]);
    blade(s,at(t),out,(.6+.35*random())*(detail ? 1 : 1.3),look.wide*(detail ? 1 : 1.6),2*(random()-.5),detail,random);
  }
  return s.done();
}
// The tangle of roots that grips the rock, and the broad blades without floats that grow just above it.
function foot() {
  const s = shape(), random = randomSource(313), {foot:brown} = look.colours;
  for (let i=0; i<17; i++) {
    const a = i*2.4, out = .28+.22*random(), high = .30+.16*random(), bend = .6*(random()-.5), n = 5;
    const line = Array.from({length:n},(_,k)=>{
      const t = k/(n-1), r = .05+out*t**1.3, turn = a+bend*t;
      return [r*Math.sin(turn),high*(1-t)**1.2*(1+.2*Math.sin(t*9+i))-.07*t,r*Math.cos(turn)];
    });
    s.tube(line,[.030,.027,.023,.019,.010],4,brown.map(v=>v*(.75+.5*random())));
  }
  for (let i=0; i<11; i++) {
    const a = i*2.4+random(), up = .22+.9*random(), out = unit([Math.sin(a),.35+.4*random(),Math.cos(a)]);
    blade(s,[.1*Math.sin(a),up,.1*Math.cos(a)],out,.55+.4*random(),look.wide*1.05,1.5*(random()-.5),2,random,false);
  }
  return s.done();
}
// A small seaweed that grows on the rock, with wide red or brown leaves.
function tuft() {
  const s = shape(), random = randomSource(271);
  for (let i=0; i<9; i++) {
    const a = i*2.4+random(), out = unit([Math.sin(a),.9+1.1*random(),Math.cos(a)]);
    blade(s,[.05*Math.sin(a),.02,.05*Math.cos(a)],out,.38+.3*random(),.10+.05*random(),2*(random()-.5),1,random,false);
  }
  return s.done();
}
// A purple urchin, a ball of spines.
function spiny() {
  const s = shape(), many = 110;
  for (let i=0; i<many; i++) {
    const y = 1-1.35*(i+.5)/many, a = i*2.4, r = Math.sqrt(Math.max(0,1-y*y)), out = [r*Math.cos(a),y,r*Math.sin(a)], u = unit(cross(out,[.31,1,.17])), v = cross(out,u);
    const root = [.075*out[0],.055*out[1]+.05,.075*out[2]], long = .085+.05*(i*.618%1), first = [0,1,2].map(k=>s.put(add(add(root,u,.0085*Math.cos(k*2.1)),v,.0085*Math.sin(k*2.1)),[.23,.10,.36],root,0));
    const tip = s.put(add(root,out,long),[.56,.33,.74],root,1);
    s.faces.push(first[0],first[1],tip,first[1],first[2],tip,first[2],first[0],tip);
  }
  // The dark shell between them.
  s.tube([[0,-.02,0],[0,.02,0],[0,.06,0],[0,.095,0],[0,.107,0]],[.05,.078,.08,.045,.004],10,[.17,.07,.25]);
  return s.done();
}
// A rounded boulder, with its middle at the origin and flat enough underneath to sit in the rock.
function boulder() {
  const geometry = new THREE.IcosahedronGeometry(1,3), at = geometry.attributes.position, bumps = noise(77);
  const v = new THREE.Vector3();
  for (let i=0; i<at.count; i++) {
    v.fromBufferAttribute(at,i);
    const n = .78+.34*bumps(v.x*1.7+5,v.y*1.7+v.z*1.3+5)+.12*bumps(v.z*4+9,v.x*4+v.y*3+9);
    at.setXYZ(i,v.x*n,v.y*n,v.z*n);
  }
  geometry.computeVertexNormals();
  geometry.setAttribute('bare',new THREE.BufferAttribute(new Float32Array(at.count),1));
  return geometry;
}

// The forest for the map, where a whole one is no wider than a thumb: fewer stems, each far too thick and leafy for its size.
export function smallForest() {
  const s = shape(), random = randomSource(41), {blade:base,tip,stem} = look.colours, spots = [];
  for (let tries=0; tries<400 && spots.length<17; tries++) {
    const a = random()*6.28, d = 27*Math.sqrt(random()), x = d*Math.sin(a), z = d*Math.cos(a);
    if (spots.every(p=>Math.hypot(p[0]-x,p[1]-z)>9.5)) spots.push([x,z]);
  }
  for (const [x,z] of spots) {
    const high = 30+13*random(), turn = random()*6.28, at = t=>[x+2.6*Math.sin(t*5+turn),-17+high*t,z+2.6*Math.cos(t*4+turn)-2], root = [x,-17,z];
    s.tube([0,.25,.5,.75,1].map(at),[.9,.8,.7,.6,.4],4,stem,root);
    for (let i=0; i<11; i++) {
      const t = .12+.85*i/10, a = i*2.4+turn, long = 6.5+2.5*random(), c = at(t), out = [Math.sin(a),0,Math.cos(a)], side = [Math.cos(a),0,-Math.sin(a)];
      const point = (u,w,up)=>c.map((v,k)=>v+long*u*out[k]+w*side[k]+(k===1 ? up : 0)), light = base.map((v,k)=>(v+(tip[k]-v)*t)*(.8+.5*t));
      const [p,q,r,e] = [[0,0,0],[.45,1.5,2.4],[.45,-1.5,2.4],[1,0,.4]].map(n=>s.put(point(...n),light,root,1));
      s.faces.push(p,r,q,q,r,e);
    }
  }
  return s.done();
}

const num = n=>Number.isInteger(n) ? n+'.' : String(n);
// Moves a point of the kelp in the world, once it's where it would be in still water. It bends from its root, more and more towards
// the top, and the lower part follows a little behind.
const {sway,bend,late,brush} = forest;
const bending = `
  {
    vec3 root = transform[3].xyz, stem = (transform*vec4(stalk.xyz,1.)).xyz;
    float loose = stalk.w, high = max(0.,stem.y-root.y), t = clamp(high/${num(tall)},0.,1.1);
    vec2 push = surgeWave(vec3(root.x,0.,root.z-${num(late)}*(1.-t)),surgeNow.z);
    vec2 moved = (push*${num(sway)}+lean)*pow(t,${num(bend)});
    stem.xz += moved;
    float drop = .5*dot(moved,moved)/max(2.,high);
    stem.y -= drop;
    // Loose ends trail behind the stem and flutter.
    float beat = time*1.15+dot(root.xz,vec2(1.7,2.3))+stalk.y*1.9;
    vec2 flutter = loose*(push*.225*(.3+t)+.05*(.35+surgeNow.z)*vec2(sin(beat),cos(beat*.83)));
    world += vec3(moved.x+flutter.x,loose*.035*sin(beat*1.21)-drop,moved.y+flutter.y);
    // Aside for the turtle and the camera behind it. The whole stem goes to the side it's already on, so it never jumps across.
    vec2 way = turtle.xz-cameraPosition.xz;
    float reach = max(.01,length(way));
    way /= reach;
    vec2 across = vec2(-way.y,way.x), off = stem.xz-turtle.xz;
    float side = dot(off,across), ahead = dot(off,way), back = clamp(-ahead/reach,0.,1.);
    float room = mix(${num(brush.turtle)},${num(brush.camera)},back), level = mix(turtle.y,cameraPosition.y,back);
    // Its foot stays on the rock. One that hangs down goes by the side it's on at the turtle's height. One that lies along the surface parts gently.
    float lying = step(${num(tall-.02)},stalk.y)*step(stalk.z,-.3), here = clamp((level-root.y)/${num(tall)},0.,1.1);
    vec2 mid = (transform*vec4(0.,here*${num(tall)},0.,1.)).xz+(push*${num(sway)}+lean)*pow(here,${num(bend)})-turtle.xz;
    float to = lying>.5 ? clamp(side/.4,-1.,1.) : dot(mid,across)<0. ? -1. : 1.;
    float aside = max(0.,room-to*side)*smoothstep(${num(brush.before)},.3,ahead)*smoothstep(-reach-1.1,-reach-.2,ahead)
      *smoothstep(2.6,.7,abs(stem.y-level))*smoothstep(.2,2.4,high)*to*step(tank,0.);
    world.xz += across*aside;
    stem.xz += across*aside;
    // What would still be right in front of the camera folds away to nothing: a blade into its stem, and a stem into a line.
    float close = distance(world,cameraPosition), fold = loose>.01 ? smoothstep(.95,.45,close) : smoothstep(1.7,.95,close);
    if (lying>.5) {
      // All of it goes at once, or a long piece of its stem would cross the view.
      vec3 from = (transform*vec4(0.,${num(tall+.16)},0.,1.)).xyz, line = (transform*vec4(0.,${num(tall+.16)},-4.,1.)).xyz-from, eye = cameraPosition-from;
      fold = smoothstep(2.6,1.5,length(eye-line*clamp(dot(eye,line)/dot(line,line),0.,1.)));
    }
    world = mix(world,stem,fold);
  }`;

const leaf = `
  vec3 n = normalize(norm), ray = normalize(world-cameraPosition);
  if (!gl_FrontFacing) n = -n;
  float down = exp(min(0.,world.y)*.075), grain = texture2D(ripple,local.xz*1.3+local.y*vec2(.37,.61)).b;
  float net = texture2D(lightMap,projection(world)).r;
  // The canopy keeps much of the light out lower down.
  float open = mix(.34,1.,smoothstep(-15.,-1.,world.y));
  vec3 skin = tint*(.72+.5*grain);
  float up = .5+.5*n.y;
  colour = skin*(vec3(.40,.56,.50)+vec3(.62,.60,.44)*up*down)*open+skin*vec3(.9,.95,.6)*net*down*max(0.,n.y)*.8;
  // Sunlight comes through a blade that's between the eye and the sun, or above it.
  float through = pow(max(0.,dot(ray,normalize(sun))),2.)*.9+.28*max(0.,ray.y);
  colour += skin*vec3(2.3,1.5,.35)*through*down*(.55+.9*net);
`;
const stone = `
  vec3 n = normalize(norm);
  vec3 away = abs(n);
  vec2 p = away.y>.6 ? world.xz : away.x>away.z ? world.zy : world.xy;
  float broad = texture2D(ripple,p*.11).b, fine = texture2D(ripple,p*.62).b, grit = texture2D(ripple,p*2.3).b;
  vec3 skin = mix(vec3(${look.rock[0]}),vec3(${look.rock[1]}),smoothstep(.45,.62,broad+.35*(fine-.5)));
  skin = mix(skin,vec3(${look.rock[2]}),smoothstep(.52,.62,fine+.3*(broad-.5))*smoothstep(-.1,.6,n.y)*.85);
  skin = mix(skin,vec3(${look.rock[3]}),smoothstep(.6,.72,grit));
  skin *= tint*(.55+.55*fine+.35*grit);
  float sand = smoothstep(.35,.7,sandy+.6*(fine-.5));
  skin = mix(skin,vec3(.80,.74,.56)*(.62+.35*grit+.25*fine),sand);
  colour = lit(skin)*1.05;
`;

// The rock and sand under it all.
function floor() {
  const {ground,sand} = reefShape(kinds.indexOf(kelpKind)), [left,back,right,front] = kelpKind.box, cell = 1, wide = (right-left)/cell+1;
  const points = [], bare = [], faces = [], kept = new Map();
  const at = (i,j)=>{
    const key = j*wide+i, x = left+i*cell, z = back+j*cell;
    if (!kept.has(key)) {
      const [y,sandy] = ground(x,z);
      points.push(x,-y,z);
      bare.push(sandy);
      kept.set(key,bare.length-1);
    }
    return kept.get(key);
  };
  for (let j=0; j<(front-back)/cell; j++) for (let i=0; i<wide-1; i++) {
    if (ground(left+(i+.5)*cell,back+(j+.5)*cell)[0]>42) continue;
    const [a,b,c,d] = [at(i,j),at(i+1,j),at(i,j+1),at(i+1,j+1)];
    faces.push(a,c,b,b,c,d);
  }
  const geometry = surface(points,faces);
  geometry.setAttribute('bare',new THREE.Float32BufferAttribute(bare,1));
  return geometry;
}

function leafPaint(solid) {
  const lean = {value:new THREE.Vector2()}, paint = solid(leaf,{lean});
  paint.vertexShader = paint.vertexShader.replace('world = (transform*vec4(p,1.)).xyz;',`world = (transform*vec4(p,1.)).xyz;${bending}`);
  declare(paint,'attribute vec4 stalk;\nuniform vec2 lean;\nuniform vec3 turtle;\nuniform float tank;','');
  paint.vertexColors = true;
  paint.side = THREE.DoubleSide;
  paint.defines.KELP = 1;
  return {paint,lean};
}
// An urchin's spines turn slowly, each in its own time.
function spinePaint(solid) {
  const paint = solid(`
    float grain = texture2D(ripple,local.xz*3.).b;
    colour = lit(tint*(.8+.5*grain))*1.1+tint*.18;
  `,{},`
    float turn = time*.55+instanceMatrix[3].x*3.+stalk.x*70.+stalk.z*50.;
    p += stalk.w*.016*vec3(sin(turn),0.,cos(turn*.87));`);
  declare(paint,'attribute vec4 stalk;','');
  paint.vertexColors = true;
  paint.defines.KELP = 1;
  return paint;
}
// For the pictures in the ocean book: the top of a few stems, and one urchin.
const pictured = {
  kelp:solid=>[frond(2),leafPaint(solid).paint,[[-1.25,-13.2,-.3,3.3],[-.55,-13.7,.1,.6],[-.1,-13.1,-.7,5.1],[.45,-12.9,-.1,2.2],[1.0,-13.4,-.4,4.3],[1.6,-13.0,0,1.4]]],
  urchin:solid=>[spiny(),spinePaint(solid),[[0,-.06,0,0]]]
};
export function kelpPicture(kind,scene,solid,depth) {
  const [geometry,paint,places] = pictured[kind](solid), m = new THREE.InstancedMesh(geometry,paint,places.length), place = new THREE.Object3D();
  places.forEach(([x,y,z,yaw],i)=>{
    place.position.set(x,y-depth,z);
    place.rotation.y = yaw;
    place.updateMatrix();
    m.setMatrixAt(i,place.matrix);
    m.setColorAt(i,new THREE.Color(1.5,1.35,1.1));
  });
  m.frustumCulled = false;
  scene.add(m);
}

export function kelpForest(scene,solid) {
  const {rocks,plants,fronds,tufts} = kelpBed(), {at} = forest;
  const {paint:leaves,lean} = leafPaint(solid);
  const rock = solid(stone,{},'sandy = bare;');
  declare(rock,'attribute float bare;\nvarying float sandy;','varying float sandy;');
  const prickles = spinePaint(solid);
  rock.defines.KELP = 1;

  function mesh(geometry,material,room,order=1) {
    const m = new THREE.InstancedMesh(geometry,material,room);
    m.setColorAt(0,new THREE.Color(1,1,1));
    m.setMatrixAt(0,new THREE.Matrix4());
    for (const a of [m.instanceMatrix,m.instanceColor]) a.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false;
    m.renderOrder = order;
    m.visible = false;
    scene.add(m);
    return m;
  }
  const stems = [2,1,0].map(d=>mesh(frond(d),leaves,fronds.length)), ends = [2,1,0].map(d=>mesh(streamer(d),leaves,fronds.length));
  const feet = mesh(foot(),leaves,plants.length), stones = mesh(boulder(),rock,rocks.length), weeds = mesh(tuft(),leaves,tufts.length), spines = mesh(spiny(),prickles,urchins.length), bed = mesh(floor(),rock,1,1.5);
  bed.position.set(at.x,0,at.z);
  bed.updateMatrixWorld();
  const moving = [...stems,...ends,feet,stones,weeds,spines];

  // Where everything stands, worked out once. A stem's own upward axis leans, and its length is stretched.
  const place = new THREE.Object3D(), shade = tone=>.82+.36*tone;
  const footing = plants.map(p=>{
    place.position.set(at.x+p.x,-p.depth-.05,at.z+p.z);
    place.rotation.set(0,p.yaw,0);
    place.scale.setScalar(p.size);
    place.updateMatrix();
    return place.matrix.toArray();
  });
  const leafy = tufts.map(t=>{
    place.position.set(at.x+t.x,-t.depth-.04,at.z+t.z);
    place.rotation.set(0,t.yaw,0);
    place.scale.setScalar(t.size);
    place.updateMatrix();
    return {t,matrix:place.matrix.toArray(),tint:t.tone<.45 ? [1.15,.52,.95] : t.tone<.7 ? [.85,.72,.7] : [.8,1.02,.75]};
  });
  const prickly = urchins.map(u=>{
    place.position.set(u.x,-u.depth,u.z);
    place.rotation.set(0,u.yaw,0);
    place.scale.setScalar(u.size*1.15);
    place.updateMatrix();
    return {at:[u.x,-u.depth,u.z],matrix:place.matrix.toArray(),tint:[.85+.5*u.tone,.85+.3*u.tone,1]};
  });
  const stood = rocks.map(r=>{
    place.position.set(at.x+r.x,r.y,at.z+r.z);
    place.rotation.set(0,r.yaw,0);
    place.scale.set(r.r,r.tall*1.05,r.r);
    place.updateMatrix();
    return place.matrix.toArray();
  });
  const grown = new Map(plants.map(p=>[p,[]]));
  for (const f of fronds) {
    const x = at.x+f.x, z = at.z+f.z, y = -f.depth, s = f.stretch, up = [f.lean[0]/forest.tall,s,f.lean[1]/forest.tall];
    const turned = (yaw,long)=>{ const c = Math.cos(yaw), n = Math.sin(yaw); return [c,0,n,0, ...up,0, -n*long,0,c*long,0, x,y,z,1]; };
    const light = shade(f.tone), tint = [light*(1.03+.1*(f.plant.tone-.5)),light,light*(.95-.2*(f.plant.tone-.5))];
    // `yaw` is only for the look of it. The end trails the way that `way` says, from its foot's own -Z.
    grown.get(f.plant).push({foot:[x,y,z],head:[x+f.lean[0],y+f.high,z+f.lean[1]],stem:turned(f.yaw,1),end:f.trail && turned(f.way,f.trail/4),tint});
  }
  const near = plants.map((p,i)=>({p,i,away:0}));

  let here = false;
  function settle(swim) {
    here = kelpInSight(swim).length>0;
    lean.value.set(forest.lean.x,forest.lean.z);
    bed.visible = here;
    if (!here) for (const m of moving) m.visible = false;
  }
  function put(m,matrix,tint) {
    m.instanceMatrix.array.set(matrix,m.count*16);
    m.instanceColor.array.set(tint,m.count*3);
    m.count++;
  }
  const v = new THREE.Vector3(), plain = [1,1,1];
  // Whether a line from one point to another could be in view, with this much room round it.
  const seen = ({planes},a,b,room)=>planes.every(plane=>plane.distanceToPoint(v.fromArray(a))>-room || plane.distanceToPoint(v.fromArray(b))>-room);
  function cull(camera,frustum,mirror,economy) {
    if (!here) return;
    const name = mirror ? 'mirror' : economy ? 'low' : 'high', [first,second,last] = look.far[name], close = look.close[name], {x,y,z} = camera.position;
    for (const m of moving) m.count = 0;
    for (const n of near) n.away = Math.hypot(at.x+n.p.x-x,at.z+n.p.z-z);
    // The nearest first, because it hides much of the rest.
    near.sort((a,b)=>a.away-b.away);
    for (const {p,i,away} of near) {
      if (away>last) break;
      const k = away<first ? 0 : away<second ? 1 : 2;
      for (const f of grown.get(p)) if (seen(frustum,f.foot,f.head,f.end ? 5.5 : 2.2)) {
        put(stems[k],f.stem,f.tint);
        if (f.end) put(ends[k],f.end,f.tint);
      }
      if (Math.hypot(away,y+p.depth)<close && seen(frustum,[at.x+p.x,-p.depth,at.z+p.z],[at.x+p.x,-p.depth+1,at.z+p.z],1.5)) put(feet,footing[i],plain);
    }
    rocks.forEach((r,i)=>{
      const middle = [at.x+r.x,r.y,at.z+r.z];
      if (Math.hypot(middle[0]-x,middle[1]-y,middle[2]-z)<close*1.7 && seen(frustum,middle,middle,r.r*1.3)) put(stones,stood[i],plain);
    });
    for (const {at:middle,matrix,tint} of prickly) {
      if (Math.hypot(middle[0]-x,middle[1]-y,middle[2]-z)<close*.75 && seen(frustum,middle,middle,.4)) put(spines,matrix,tint);
    }
    for (const {t,matrix,tint} of leafy) {
      const middle = [at.x+t.x,-t.depth,at.z+t.z];
      if (Math.hypot(middle[0]-x,middle[1]-y,middle[2]-z)<close && seen(frustum,middle,middle,1)) put(weeds,matrix,tint);
    }
    for (const m of moving) {
      m.visible = m.count>0;
      send(m.count,m.instanceMatrix,m.instanceColor);
    }
  }
  return {settle,cull,bed,rock};
}
