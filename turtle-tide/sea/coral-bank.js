import * as THREE from 'three';
import { send, surface } from '../sculpt.js';
import { coral } from './coral-forms.js';
import { kinds, noise, reefShape, species } from './coral-reef.js';
import { reefsInSight } from './reef-places.js';
import { bleaching, patchNear } from './bleaching.js';
import { clamp, smooth } from './sand.js';
import { surge } from './surge.js';
import { shipBody, shipPaint } from './wreck-bodies.js';

// How the wide reefs look, and how much of them is drawn. Distances are in metres.
export const look = {
  // The furthest each size of coral is drawn, largest first. Each shrinks away
  // over the last part of that. The ground keeps the colour beyond it.
  far:{high:[54,34,15], low:[48,28,9], mirror:[26,13,0]},
  detail:{high:[3,13], low:[1.5,6]}, // The full shape is used up to this far, plus this many times its radius.
  shimmer:1, // How bright the moving sunlight is.
  // Families of colours that grow near each other. No gold, which is for fish to catch.
  colours:[
    [0xff3f86,0xff78b0,0xd935b0,0xb98cff,0xff5f55],
    [0x8a45ff,0xbb7bff,0x4f6cff,0xee52cc,0x2fd2cc],
    [0x35e0c4,0x4fb4ff,0x7ff0b0,0x8f7bff,0xff7fb2],
    [0xff5a52,0xff8a80,0xf0418c,0x9ee05a,0xb06cff],
    [0xa6e85a,0x46d9a0,0x37b9e8,0xe964c4,0xff7a78]
  ],
  // Quieter ones in between, which make the rest look brighter.
  quiet:[0x8f6f63,0x6d8b57,0xb99a94,0x7d5f8c,0x4c8280],
  some:.2 // This share of the coral is one of those.
};
// A patch of coral can turn white: its middle in the world, its radius, and how
// white it is from 0 to 1. bleaching.js says where they are.
export const bleached = {value:new THREE.Vector4(0,0,1,0)};

const cellSize = 8, room = 1500; // The most of one shape at once.

const light = `
  // Flat coordinates on whichever way a surface mostly faces, in metres.
  vec2 skinned() {
    vec3 n = abs(normalize(norm));
    return n.y>.62 ? world.xz : n.x>n.z ? world.zy : world.xy;
  }
  // Small uneven bumps, like the polyps of a coral, that fade before they shimmer.
  float polyps(vec2 p) {
    float bumps = smoothstep(.38,.62,texture2D(ripple,p*1.9).b*.6+texture2D(ripple,p.yx*1.1).b*.4);
    return mix(.55,bumps,smoothstep(12.,4.,distance(world,cameraPosition)));
  }
  vec3 living(vec3 skin,float white) {
    // Its edge is uneven, as if some of the coral there has lasted longer.
    float gone = pale.w*smoothstep(pale.z,pale.z*.8,distance(world.xz,pale.xy)+1.6*(texture2D(ripple,world.xz*.11).b-.5));
    float most = max(skin.r,max(skin.g,skin.b));
    skin = mix(skin*mix(vec3(1.),skin/max(.05,most),.42),vec3(1.,.99,.94)*white*(.6+.68*most),gone);
    float near = exp(min(0.,world.y)*.105), up = .25+.75*max(0.,normalize(norm).y);
    // Two nets of light slide over each other, so bright lines flash and move on.
    vec2 at = projection(world);
    float net = texture2D(lightMap,at).r, other = texture2D(lightMap,at*1.63+time*vec2(.011,-.008)).r;
    float cloud = texture2D(lightMap,at*.7).g;
    float dance = smoothstep(.10,.75,net)*1.15+smoothstep(.16,.8,other)*.6+net*other*1.5;
    vec3 seen = lit(skin)*.72+skin*(.16+.26*up);
    return seen*(.72+.6*cloud*near)+(skin*1.45+vec3(.13,.17,.13))*dance*near*up*shimmer;
  }
  vec3 living(vec3 skin) { return living(skin,1.); }
`;
// `head` comes before main() in the fragment shader.
function material(solid,paint,sway='',head='') {
  const m = solid(paint,{pale:bleached,shimmer:{value:look.shimmer}},sway);
  m.fragmentShader = m.fragmentShader.replace('void main() {','uniform vec4 pale;\nuniform float shimmer;\n'+light+head+'void main() {');
  m.vertexColors = true;
  m.defines.REEF = 1;
  return m;
}

function materials(solid) {
  // Where the shared wave reaches, it takes over from most of a plant's own movement.
  const drift = (much,rate,gives)=>`
    mat4 on = modelMatrix*instanceMatrix;
    float size = dot(on[0],on[0]), own = 1.-.7*surgeStrength(on[3].xyz);
    vec3 bend = surgeBend(on[3].xyz,max(0.,p.y)*sqrt(size),${gives.toFixed(2)});
    float swing = time*${rate}+instanceMatrix[3].x*.7+instanceMatrix[3].z*.5;
    p.xz += own*${much}*max(0.,p.y)*vec2(sin(swing+p.x*2.),cos(swing*.83+p.z*2.));
    p += (bend*mat3(on))/size;`;
  // Darker low down, where the coral around it keeps the light out.
  const root = 'float root = .5+.5*smoothstep(-.12,.42,local.y);';
  const all = {
    stone:material(solid,`${root}
      float grain = texture2D(ripple,skinned()*.7).b;
      colour = living(tint*root*(.46+.44*grain+.56*polyps(skinned())));`),
    // Branchlets that spread from the middle to a pale edge.
    table:material(solid,`
      float r = length(local.xz), a = atan(local.z,local.x);
      float rays = texture2D(ripple,vec2(a*.64,r*.16)+tint.rg).b, twigs = polyps(skinned());
      float edge = smoothstep(.62,.95,r);
      vec3 skin = mix(tint*.84,tint*1.05+.10,edge*step(.33,local.y));
      colour = living(skin*(.34+.62*smoothstep(.3,.7,rays)+.42*twigs));`),
    // Winding grooves, from the contours of a smooth pattern.
    maze:material(solid,`${root}
      vec2 p = local.xz*(1.-.35*local.y)+tint.rg*5.;
      float lines = texture2D(ripple,p*.13).b*13.+texture2D(ripple,p*.4).b*2.;
      float groove = .3+.7*smoothstep(.04,.34,abs(fract(lines)-.5));
      groove = mix(.72,groove,smoothstep(16.,6.,distance(world,cameraPosition)));
      colour = living(tint*root*(.62+.58*groove));`),
    soft:material(solid,`colour = living(tint*(.62+.5*smoothstep(-.05,.55,local.y)));`,drift('.17','1.15',surge.gives.soft)),
    fan:material(solid,`
      vec2 q = local.xy+vec2(0.,.12);
      float r = length(q), a = atan(q.x,q.y), n = r<.28 ? 2.2 : r<.52 ? 4.4 : 8.8;
      if (r>.8+.05*sin(a*7.) || abs(a)>1.1) discard;
      float branch = abs(fract(a*n+.35*sin(r*9.))-.5), web = abs(fract(r*15.+.4*sin(a*11.))-.5);
      float close = smoothstep(15.,7.,distance(world,cameraPosition));
      if (max(branch,web)<.31*close) discard;
      colour = living(tint*(.7+.8*smoothstep(.2,.5,branch)));`,drift('.09','.9',surge.gives.fan))
  };
  all.fan.side = THREE.DoubleSide; // It's a single flat sheet.
  return all;
}
const skins = {table:'table',brain:'maze',soft:'soft',fan:'fan'};

function mesh(kind,distant,material) {
  const {points,indices,shades} = coral(kind,distant), geometry = surface(points,indices,shades);
  const m = new THREE.InstancedMesh(geometry,material,room);
  m.setColorAt(0,new THREE.Color(1,1,1));
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  m.instanceColor.setUsage(THREE.DynamicDrawUsage);
  m.frustumCulled = false;
  m.renderOrder = 1;
  m.count = 0;
  m.visible = false;
  return m;
}

const channels = hex=>[hex>>16&255,hex>>8&255,hex&255].map(v=>v/255);
const colours = look.colours.map(family=>family.map(channels)), quiet = look.quiet.map(channels);
// The coral and the ground under it share this, so a reef keeps its colours far away.
const familyAt = tone=>colours[Math.floor(tone*1.7*colours.length)%colours.length];
function pigment({tone,hue}) {
  const family = familyAt(tone);
  const plain = hue*7%1<look.some, base = plain ? quiet[Math.floor(hue*quiet.length)] : family[Math.floor(hue**1.4*family.length)];
  const bright = .84+.3*(hue*17%1);
  return base.map((v,k)=>clamp((v+.1*((hue*(31+k*11)%1)-.5))*bright,.02,1.1));
}

// The coral of one kind of reef in its own axes, sorted into square cells.
const stocks = [];
function stock(k) {
  if (stocks[k]) return stocks[k];
  const {colonies} = reefShape(k), cells = new Map(), o = new THREE.Object3D(), turn = new THREE.Quaternion(), up = new THREE.Vector3(0,1,0);
  for (const c of colonies) {
    const key = Math.floor(c.x/cellSize)+','+Math.floor(c.z/cellSize);
    if (!cells.has(key)) cells.set(key,[]);
    cells.get(key).push(c);
  }
  return stocks[k] = [...cells.values()].map(list=>{
    const box = new THREE.Box3();
    const matrices = [], tints = [];
    for (const c of list) {
      o.position.set(c.x,c.y,c.z);
      o.rotation.set(c.lean[0],0,c.lean[1]);
      o.quaternion.multiply(turn.setFromAxisAngle(up,c.yaw));
      o.scale.setScalar(c.r);
      o.updateMatrix();
      matrices.push(o.matrix.clone());
      tints.push(...pigment(c));
      box.expandByPoint(o.position);
    }
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    sphere.radius += 2;
    return {sphere,matrices,tints:new Float32Array(tints),forms:list.map(c=>species.indexOf(c.form)),sizes:list.map(c=>c.size),radii:list.map(c=>c.r)};
  });
}

// The hard ground, coloured as if it's covered in small coral, so that it still
// looks like a reef from too far away to draw each piece.
function ground(k,paint,cell = .7,copies = 1) {
  const {kind:{box:[left,back,right,front],seed},ground,sand} = reefShape(k);
  const wide = Math.ceil((right-left)/cell)+1, long = Math.ceil((front-back)/cell)+1;
  const points = [], tints = [], bare = [], indices = [], kept = new Int32Array(wide*long).fill(-1), tone = noise(seed+5), patch = noise(seed+9);
  const depths = [], sunk = [];
  for (let j=0; j<long; j++) for (let i=0; i<wide; i++) {
    const x = left+i*cell, z = back+j*cell, [y,sandy] = ground(x,z);
    depths.push([x,y,z,sandy]);
    sunk.push(y>sand(z)+.35 || y>43);
  }
  const at = n=>{
    if (kept[n]>=0) return kept[n];
    const [x,y,z,sandy] = depths[n];
    const family = familyAt(tone(x/6.5,z/6.5)), pick = patch(x/2.3,z/2.3);
    const bloom = family[Math.floor(pick*family.length*.999)];
    // Darker in the hollows, where less light gets in.
    let around = 0;
    for (const [dx,dz] of [[2,0],[-2,0],[0,2],[0,-2]]) around += y-ground(x+dx,z+dz)[0];
    const shade = clamp(1-.32*around/4,.45,1.12);
    points.push(x,-y,z);
    tints.push(...bloom.map(v=>v*shade));
    bare.push(Math.max(sandy,smooth(.55,.15,sand(z)-y))); // Sand drifts over its low edges.
    return kept[n] = points.length/3-1;
  };
  for (let j=1; j<long; j++) for (let i=1; i<wide; i++) {
    const a = (j-1)*wide+i-1, b = a+1, c = a+wide, d = c+1;
    if (sunk[a] && sunk[b] && sunk[c] && sunk[d]) continue;
    indices.push(at(a),at(c),at(b),at(b),at(c),at(d));
  }
  const geometry = surface(points,indices,tints);
  geometry.setAttribute('bare',new THREE.Float32BufferAttribute(bare,1));
  const m = new THREE.InstancedMesh(geometry,paint,copies);
  for (let i=0; i<copies; i++) {
    m.setMatrixAt(i,new THREE.Matrix4());
    m.setColorAt(i,new THREE.Color(1,1,1));
  }
  m.frustumCulled = false;
  m.renderOrder = 1.5; // After the coral on it, which hides a good deal of it.
  m.visible = false;
  return m;
}

export function coralBanks(scene,solid) {
  const skin = materials(solid);
  const shapes = species.map(kind=>[false,true].map(distant=>mesh(kind,distant,skin[skins[kind] ?? 'stone'])));
  // Small round heads packed together, each its own colour, with dark gaps.
  const carpet = material(solid,`
    vec2 p = skinned();
    vec2 bent = 1.6*texture2D(ripple,p*.21).rg;
    float away = distance(world,cameraPosition), plain = smoothstep(7.,16.,away);
    // Larger heads further off, where the small ones would flicker.
    vec4 near = vec4(0.), broad = vec4(0.);
    if (plain<1.) near = heads(p*6.5+bent);
    if (plain>0.) broad = heads(p*2.1+bent);
    float soft = smoothstep(18.,44.,away);
    float grain = texture2D(ripple,p*.31).b, fine = texture2D(ripple,p*1.3).b;
    vec3 other = near.z<.5 ? tint : near.z<.75 ? mix(tint,tint.brg,.38) : mix(tint,tint.gbr,.38);
    vec3 skin = mix(other,vec3(.38,.26,.34),.55*near.w)*(.7+.5*fine);
    skin = mix(skin*near.x,mix(tint,broad.z<.5 ? tint.gbr : tint.brg,.5*broad.w)*mix(broad.x,.66,soft)*(.6+.75*smoothstep(.34,.66,grain)),plain);
    vec3 bed = vec3(.93,.84,.64)*(.62+.42*fine+.2*grain);
    float sand = smoothstep(.3,.7,sandy+.5*(grain-.5));
    // The low growths between the coral turn white too, but a little duller, so it doesn't look like snow.
    colour = living(mix(skin*(.55+.7*grain),bed,sand),.55+.35*fine);
  `,'sandy = bare;',`
    varying float sandy;
    // How far up its dome this is, how close to its edge, and two random numbers.
    vec4 heads(vec2 p) {
      vec2 best = vec2(9.), id, cell = floor(p), at = fract(p);
      for (int j=-1; j<=1; j++) for (int i=-1; i<=1; i++) {
        vec2 o = vec2(float(i),float(j)), c = mod(cell+o,97.);
        vec2 h = fract(sin(vec2(dot(c,vec2(12.71,31.17)),dot(c,vec2(26.95,18.33))))*4375.85);
        float d = length(o+.12+.76*h-at);
        if (d<best.x) { best = vec2(d,best.x); id = h; }
        else best.y = min(best.y,d);
      }
      float gap = smoothstep(.0,.42,best.y-best.x);
      return vec4(.30+gap*(.9-.75*best.x*best.x),gap,id);
    }
  `);
  carpet.vertexShader = 'attribute float bare;\nvarying float sandy;\n'+carpet.vertexShader;
  scene.add(...shapes.flat());
  // Built while the game loads, because it would hold up a frame later on.
  const beds = [...kinds.keys()].map(k=>{
    if (kinds[k].form==='kelp') return []; // kelp-bodies.js draws it.
    stock(k);
    const bed = ground(k,carpet);
    return kinds[k].form==='wreck' ? [bed] : [bed,bed.clone(),bed.clone(),bed.clone()];
  }), shown = [];
  scene.add(...beds.flat());
  // The ship on each bank of sand that has one, as a single mesh.
  const wood = shipPaint(solid), ships = kinds.map(kind=>{
    if (kind.form!=='wreck') return null;
    const m = new THREE.InstancedMesh(shipBody(kind),wood,1);
    m.setMatrixAt(0,new THREE.Matrix4());
    m.setColorAt(0,new THREE.Color(1,1,1));
    m.frustumCulled = false;
    m.renderOrder = 1;
    m.visible = false;
    scene.add(m);
    return m;
  });
  const sphere = new THREE.Sphere(), world = new THREE.Matrix4();

  // Near the beach, up to four of a kind can be in sight at once. There's only one of each wreck.
  function settle(swim) {
    const patch = patchNear(swim);
    if (patch) bleached.value.set(patch.x,patch.z,patch.r,bleaching.white);
    else bleached.value.w = 0;
    shown.length = 0;
    for (const m of beds.flat()) m.visible = false;
    for (const m of ships) if (m) m.visible = false;
    const away = place=>Math.hypot(place.x-swim.x,place.z-swim.z);
    for (const place of reefsInSight(swim).sort((a,b)=>away(a)-away(b))) {
      const m = beds[place.k].find(m=>!m.visible);
      if (!m) continue;
      m.position.set(place.x,0,place.z);
      m.rotation.y = place.yaw;
      m.updateMatrixWorld();
      m.visible = true;
      const ship = ships[place.k];
      if (ship) {
        ship.position.copy(m.position);
        ship.rotation.y = place.yaw;
        ship.updateMatrixWorld();
        ship.visible = true;
      }
      shown.push({k:place.k,matrixWorld:m.matrixWorld});
    }
  }

  function cull(camera,frustum,mirror,economy) {
    const far = look.far[mirror ? 'mirror' : economy ? 'low' : 'high'], [base,each] = mirror ? [0,0] : look.detail[economy ? 'low' : 'high'];
    for (const m of shapes.flat()) m.count = 0;
    if (shown.length) {
      const cells = [], {x:cx,y:cy,z:cz} = camera.position;
      for (const {k,matrixWorld} of shown) {
        for (const cell of stock(k)) {
          sphere.copy(cell.sphere).applyMatrix4(matrixWorld);
          const away = sphere.center.distanceTo(camera.position)-sphere.radius;
          if (away<far[0] && frustum.intersectsSphere(sphere)) cells.push({away,cell,matrixWorld});
        }
      }
      // The nearest first, because it hides much of the rest.
      cells.sort((a,b)=>a.away-b.away);
      for (const {away,cell:{matrices,tints,forms,sizes,radii},matrixWorld} of cells) for (let i=0; i<matrices.length; i++) {
        const most = far[sizes[i]];
        if (away>=most) continue;
        const e = world.multiplyMatrices(matrixWorld,matrices[i]).elements;
        const distance = Math.hypot(e[12]-cx,e[13]-cy,e[14]-cz), grown = smooth(most,most*.74,distance);
        if (!grown) continue;
        const m = shapes[forms[i]][Number(distance>base+each*radii[i])];
        if (m.count>=room) continue;
        for (let n=0; n<11; n++) e[n] *= grown;
        m.instanceMatrix.array.set(e,m.count*16);
        m.instanceColor.array.set(tints.subarray(i*3,i*3+3),m.count*3);
        m.count++;
      }
    }
    for (const m of shapes.flat()) {
      m.visible = m.count>0;
      send(m.count,m.instanceMatrix,m.instanceColor);
    }
  }
  return {settle,cull,shapes,stock,ships,rough:(k,cell,copies)=>ground(k,carpet,cell,copies)};
}
