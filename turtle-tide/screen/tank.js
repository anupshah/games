import * as THREE from 'three';
import { bends, charting } from './chart.js';
import { kinds, noise, species } from '../sea/coral-reef.js';
import { Effort } from '../turtle/effort.js';
import { palmTree } from './palm.js';
import { byDay } from '../sea/night.js';
import { smooth } from '../sea/sand.js';
import { smallForest } from '../sea/kelp-bodies.js';
import { declare, send } from '../sculpt.js';
import { shipBody } from '../sea/wreck-bodies.js';
import { pictured } from '../sea/wrecks.js';

// The map is a small model of the sea, like a fish tank seen from above and behind. Every value
// that sets how it looks is here. It's about 20 metres wide, so that the dive's own light and
// colours suit it, and lengths are in those metres. chart.js says where on the picture each thing
// goes, in the map's units, and it's put wherever it will be seen there.
export const model = {
  unit:1/16, // Metres for each of the map's units, across the middle.
  away:34, // The camera is this far from the middle,
  tilt:46, // and looks down by this many degrees.
  murk:1.15, // How much the water colours what's under it.
  place:3.3, // How wide a reef or a bank of pillars is.
  ship:{long:4.1, bank:50, turn:-1.05}, // How long a wreck is there, how much of its bank of sand is as wide as a reef, and which way it's turned.
  nearer:.55, // For this share of the way, things further off are made larger to make up for it.
  turtle:{size:1.95, clear:.6, tip:.5}, // The turtle is near the top of the water, at least this far above the sand and tipped towards the camera.
  river:{wide:1.05, over:.45, arrows:1.1}, // How wide the great current is, how far over the sand, and how far from one arrow to the next.
  palm:1.12,
  grid:[80,92] // Squares of sand across and up.
};

// Fewer and larger corals than the real ones, which would be specks.
const few = {
  reef:{apart:9.5,grown:5.4},
  bank:{ledge:.8,every:4,grown:1.9}, // Every ledge, and one small coral in this many,
  garden:{every:11,grown:3.6} // and of the plants on them.
};
// One pair of pillars stands for a whole row of them: its middle, how far it reaches and how much
// nearer to each other the two sides are.
const gates = {start:{x:1,z:-18}, channel:{x:17,z:-95}}, gate = {wide:15,long:10,closer:4,scale:1.3/15};

const sun = [-.32,-.46]; // How far the light moves across for each metre down, as in water.js.

export function tank(renderer,sea,landscape,player) {
  const {solid,uniforms} = sea, {wide:reefs} = landscape;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(24,1,5,90), tilt = model.tilt*Math.PI/180;
  camera.position.set(0,model.away*Math.sin(tilt),model.away*Math.cos(tilt));
  camera.lookAt(0,0,0);

  // Everything but the sand is drawn first in black from where the sun is. The sand reads that for its shadows.
  const cover = new THREE.WebGLRenderTarget(512,512,{depthBuffer:false,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
  const reach = {value:new THREE.Vector4(0,0,1,1)}; // The middle of what the shadows cover, and half its size.
  const strand = {value:1}; // How large the beach is, next to how it looks when the turtle is near it.
  const shelf = {value:new THREE.Vector2()}; // Where the shore is, and how far out the shallows end.
  const black = new THREE.ShaderMaterial({uniforms:{reach,shelf},side:THREE.DoubleSide,depthTest:false,depthWrite:false,
    vertexShader:`uniform vec4 reach;
      uniform vec2 shelf;
      varying float above;
      void main() {
        mat4 transform = modelMatrix;
        #ifdef USE_INSTANCING
          transform *= instanceMatrix;
        #endif
        vec3 world = (transform*vec4(position,1.)).xyz;
        // Rock goes on down a long way under the sand, where it casts no shadow. This is 'slope'.
        float off = shelf.x-world.z;
        above = world.y+.13*min(off,shelf.y)+1.15*smoothstep(.55*shelf.y,1.5*shelf.y,off)+1.5*smoothstep(shelf.y,26.,off);
        gl_Position = vec4((world.xz-vec2(${sun})*world.y-reach.xy)/reach.zw,0.,1.);
      }`,
    fragmentShader:`varying float above;
      void main() {
        if (above<-.1) discard;
        gl_FragColor = vec4(0.,0.,0.,1.);
      }`});

  const [across,along] = model.grid, ground = new THREE.PlaneGeometry(1,1,across,along);
  const sand = solid(`
    float grain = texture2D(ripple,world.xz*.31).b, drift = texture2D(ripple,world.xz*.05).b, fine = .5*texture2D(ripple,world.xz*.77).b+.5*texture2D(ripple,world.zx*vec2(1.13,-1.27)).b;
    float ridge = sin(9.*world.z+9.*drift+world.x*1.4)*smoothstep(.2,1.4,-world.y);
    vec3 base = vec3(.99,.88,.65)*(.62+.20*grain+.24*drift+.16*fine+.03*ridge);
    vec3 n = normalize(norm);
    float diffuse = max(0.,dot(n,normalize(sun)));
    vec2 at = .5+.5*(world.xz-sun.xz*world.y-reach.xy)/reach.zw;
    float shadow = 1.-.5*textureLod(cover,at,1.2).r-.5*textureLod(cover,at,3.2).r, around = 1.-textureLod(cover,at-.012,4.6).r;
    float light = (1.-.8*shadow)*(1.-.5*around);
    // A thin sheet of water runs up the beach and back, with foam where it stops.
    vec2 along = world.xz/strand;
    float edge = world.y/strand+.03*sin(along.x*1.1)+.02*sin(along.x*2.7+1.)+.10*(texture2D(ripple,along*.045).b-.5);
    vec3 dry = base*(vec3(.52,.53,.58)+vec3(.60,.55,.42)*diffuse*light)*mix(.74,1.,smoothstep(.015,.10,edge));
    vec3 wet = base*(vec3(.44,.52,.56)+vec3(.62,.58,.48)*diffuse*light)+vec3(.55,.60,.50)*caustic(world)*light*exp(world.y*.35);
    colour = mix(wet,dry,smoothstep(-.03,.02,edge));
    float foam = smoothstep(.035+.03*fine,.0,abs(edge+.015))+.5*smoothstep(.02,.0,abs(edge+.10+.09*grain));
    colour = mix(colour,vec3(.96,1.,1.)*(1.-.3*shadow),clamp(foam*(.35+.95*fine),0.,.9));
  `,{cover:{value:cover.texture},reach,strand});
  declare(sand,'','uniform sampler2D cover;\nuniform vec4 reach;\nuniform float strand;');
  const bed = new THREE.Mesh(ground,sand);
  bed.frustumCulled = false;

  const leaf = solid(`
    vec3 n = normalize(norm);
    if (!gl_FrontFacing) n = -n;
    colour = seen*(vec3(.60,.62,.64)+vec3(.52,.48,.36)*max(0.,dot(n,normalize(sun)))+.12*n.y);
  `,{},'seen = color;');
  declare(leaf,'varying vec3 seen;','varying vec3 seen;');
  leaf.vertexColors = true;
  leaf.side = THREE.DoubleSide;
  const palm = new THREE.Mesh(palmTree(),leaf);

  // Soft light round the turtle, and a beam the way it's facing.
  const lamp = new THREE.Mesh(new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,
    blending:THREE.AdditiveBlending,
    vertexShader:`varying vec2 at;
      void main() { at = position.xz; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`varying vec2 at;
      void main() {
        float r = length(at), a = abs(atan(at.x,-at.y));
        float glow = .5*smoothstep(.66,.15,r), beam = .95*smoothstep(.42,.30,a)*smoothstep(1.,.45,r)*smoothstep(.12,.4,r);
        gl_FragColor = vec4(1.,.97,.78,glow+beam*(1.-glow));
      }`}));
  // Separate ribbons so that there's no line joining the end of one to the start of another.
  const river = new THREE.Group(), ribbons = new Map();
  function makeRibbon(id) {
    const ribbon = new THREE.BufferGeometry(), points = new Float32Array(bends*6), marks = new Float32Array(bends*4);
    const strip = [];
    for (let i=0; i<bends; i++) {
      marks.set([0,-1,0,1],4*i);
      if (i) strip.push(2*i-2,2*i,2*i-1,2*i-1,2*i,2*i+1);
    }
    ribbon.setAttribute('position',new THREE.BufferAttribute(points,3));
    ribbon.setAttribute('at',new THREE.BufferAttribute(marks,2));
    ribbon.setIndex(strip);
    const mesh = new THREE.Mesh(ribbon,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,
      vertexShader:`attribute vec2 at;
        varying vec2 v;
        void main() { v = at; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader:`varying vec2 v;
        void main() {
          float side = abs(v.y), arrow = fract(v.x+.45*side), edge = smoothstep(1.,.72,side);
          float cover = edge*(.42+.45*smoothstep(.0,.12,arrow)*smoothstep(.55,.4,arrow));
          gl_FragColor = vec4(mix(${id==='current' ? 'vec3(.45,.86,1.)' : 'vec3(1.,.68,.12)'},vec3(.93,1.,1.),smoothstep(.45,.85,cover)),cover);
        }`}));
    mesh.frustumCulled = false;
    mesh.renderOrder = 1;
    river.add(mesh);
    return {mesh,ribbon,points,marks};
  }
  const stand = new THREE.Group(), places = new THREE.Group();
  scene.add(bed,palm,places,river,lamp,stand);
  river.renderOrder = 1;
  lamp.renderOrder = 2;

  const inert = mesh=>{ mesh.frustumCulled = false; return mesh; };
  // The rock and ledges of a bank or a row of pillars, with the plants on them. Its middle is at
  // the origin and its top is the same height as in the dive.
  const banks = new Map();
  function bankOf(look) {
    if (banks.has(look)) return banks.get(look);
    const [name,k] = look.split('/'), row = gates[name], from = row ?? {x:0,z:0};
    const group = row ? landscape.rows[name==='start' ? 0 : 1+Number(k)] : landscape.offshore[k];
    const kept = e=>!row || Math.abs(e[12]-from.x)<gate.wide && Math.abs(e[14]-from.z)<gate.long;
    const settle = m=>{
      const e = m.elements;
      if (row) e[12] -= Math.sign(e[12]-from.x)*gate.closer;
      e[12] -= from.x;
      e[14] -= from.z;
      return m;
    };
    const parts = [], plants = [], {gardens} = group.userData, colour = new THREE.Color();
    for (const mesh of group.children) {
      if (!['rock','coral'].includes(mesh.name)) continue;
      const found = [], tints = [];
      for (let i=0; i<mesh.count; i++) {
        const m = new THREE.Matrix4(), e = m.elements;
        mesh.getMatrixAt(i,m);
        if (!kept(e)) continue;
        if (Math.hypot(e[0],e[1],e[2])<few.bank.ledge) {
          if (i%few.bank.every) continue;
          for (let n=0; n<11; n++) e[n] *= few.bank.grown;
        }
        found.push(settle(m));
        mesh.getColorAt(i,colour);
        tints.push(...colour.toArray());
      }
      parts.push({geometry:mesh.geometry,material:mesh.material,count:found.length,
        matrix:new THREE.InstancedBufferAttribute(new Float32Array(found.flatMap(m=>m.elements)),16),
        colour:new THREE.InstancedBufferAttribute(new Float32Array(tints),3)});
    }
    for (const {kind,batch} of gardens) for (let i=0; i<batch.length; i+=few.garden.every) {
      const {matrix,colour:{r,g,b}} = batch[i];
      if (kept(matrix.elements)) plants.push({kind,matrix:settle(matrix.clone()),tint:[r,g,b],grown:few.garden.grown});
    }
    const scale = row ? gate.scale : model.place/38;
    const bank = {parts,plants,scale,tall:(row ? 14 : 20)*scale,pool:[]};
    banks.set(look,bank);
    return bank;
  }
  // The same buffers can be drawn in many places.
  function standing(bank) {
    return bank.pool.find(g=>!g.visible) ?? (()=>{
      const group = new THREE.Group();
      for (const {geometry,material,count,matrix,colour} of bank.parts) {
        const mesh = inert(new THREE.InstancedMesh(geometry,material,0));
        mesh.count = count;
        mesh.instanceMatrix = matrix;
        mesh.instanceColor = colour;
        group.add(mesh);
      }
      places.add(group);
      bank.pool.push(group);
      return group;
    })();
  }

  // The ground of each kind of wide reef, more roughly than in the dive, and its largest corals.
  const most = 24;
  const lands = kinds.map(({box:[left,back,right,front],form},k)=>{
    if (form==='kelp') {
      const {geometry,material} = landscape.kelp.bed, ground = inert(new THREE.InstancedMesh(geometry,material,1)), ship = inert(new THREE.InstancedMesh(smallForest(),leaf,1));
      for (const mesh of [ground,ship]) mesh.setColorAt(0,new THREE.Color(1.7,1.5,1.3));
      places.add(ground,ship);
      return {ground,ship,larger:1,plants:[],turn:0,scale:model.place/62,x:0,z:0,sunk:17,sand:17};
    }
    const ground = inert(reefs.rough(k,1.7,most)), all = [], plants = [];
    for (const {matrices,tints,forms,sizes,radii} of reefs.stock(k)) for (let i=0; i<matrices.length; i++) {
      if (!sizes[i]) all.push({kind:forms[i],matrix:matrices[i],r:radii[i],tint:[...tints.subarray(3*i,3*i+3)],grown:few.reef.grown});
    }
    all.sort((a,b)=>b.r-a.r);
    for (const p of all) {
      const e = p.matrix.elements;
      if (plants.every(({matrix:{elements:o}})=>Math.hypot(o[12]-e[12],o[14]-e[14])>few.reef.apart)) plants.push(p);
    }
    places.add(ground);
    if (form==='wreck') {
      const {sand,ship:{long}} = kinds[k], scale = model.place/model.ship.bank, larger = model.ship.long/long/scale;
      const ship = inert(new THREE.InstancedMesh(shipBody(pictured(kinds[k])),reefs.ships[k].material,1));
      ship.setColorAt(0,new THREE.Color(3.3,2.2,1.35)); // Pale enough to stand out, and redder because the water takes that out.
      places.add(ship);
      const beside = plants.filter(({matrix:{elements:e}})=>Math.abs(e[12])>6*larger || Math.abs(e[14])>long*larger*.55);
      return {ground,ship,larger,plants:beside,turn:model.ship.turn,scale,x:0,z:0,sunk:sand+2,sand};
    }
    return {ground,plants,turn:0,scale:model.place/(form==='mount' ? 62 : right-left),x:(left+right)/2,z:(back+front)/2,sunk:form==='mount' ? 17 : form==='patch' ? 6.4 : 10};
  });
  // All the coral goes in the buffers that the dive fills again before each time it's drawn.
  const coral = reefs.shapes.map(([,far])=>{
    const mesh = inert(new THREE.InstancedMesh(far.geometry,far.material,0));
    mesh.instanceMatrix = far.instanceMatrix;
    mesh.instanceColor = far.instanceColor;
    places.add(mesh);
    return mesh;
  });
  const moved = new THREE.Matrix4();
  // Smaller pillars have fewer corals, and larger ones for their size, so they can still be seen and
  // there's room for them all. Every small place is brighter, because its top is further under the water.
  let share, fuller, bright;
  function thin(shrunk) {
    share = shrunk**.9;
    fuller = share**-.5;
    bright = [1+1.1*(1-shrunk),1+.35*(1-shrunk),1+.35*(1-shrunk)];
  }
  function plant(at,{kind,matrix,tint,grown},larger = 1) {
    const mesh = coral[typeof kind==='number' ? kind : species.indexOf(kind)];
    if (16*(mesh.count+1)>mesh.instanceMatrix.array.length) return;
    const e = moved.multiplyMatrices(at,matrix).elements;
    for (let n=0; n<11; n++) e[n] *= grown*larger;
    mesh.instanceMatrix.array.set(e,16*mesh.count);
    for (let n=0; n<3; n++) mesh.instanceColor.array[3*mesh.count+n] = tint[n]*bright[n];
    mesh.count++;
  }

  // Where the map's units are in the model.
  const ray = new THREE.Vector3();
  let width, tall, shore, brink;
  function level(x,y,height) {
    ray.set(2*x/width-1,1-2*y/tall,.5).unproject(camera).sub(camera.position).normalize();
    const far = (height-camera.position.y)/ray.y;
    return {x:camera.position.x+far*ray.x,y:height,z:camera.position.z+far*ray.z,far};
  }
  const rough = noise(77);
  // How high the sand is this far from the shore, before any dunes. It falls away past the shallows.
  const slope = out=>out<0 ? -.13*out : -(.13*Math.min(out,brink)+1.15*smooth(.55*brink,1.5*brink,out)+1.5*smooth(brink,26,out));
  const dunes = (x,z)=>.62*(rough(x/2.9,z/2.9)-.5)+.24*(rough(x/1.15+9,z/1.15)-.5);
  const floor = (x,z)=>{
    const low = .12*strand.value; // They're lower on the beach.
    return slope(shore-z)+dunes(x,z)*(low+(1-low)*smooth(0,3,shore-z));
  };
  // The point this far above the sand that's seen at one place on the map.
  function over(x,y,above) {
    let p = level(x,y,above);
    for (let i=0; i<7; i++) p = level(x,y,floor(p.x,p.z)+above);
    return p;
  }

  const heights = new Float32Array((across+1)*(along+1));
  function shapeSand() {
    const {position,normal} = ground.attributes, n = across+1;
    let left = 0, right = 0, back = 0, front = 0;
    for (let j=0; j<=along; j++) {
      const y = tall*(-.05+1.1*j/along);
      let at = 0;
      for (let i=0; i<3; i++) at = slope(shore-level(0,y,at).z);
      const a = level(-.06*width,y,at), b = level(1.06*width,y,at);
      if (!j) [left,right,back] = [a.x,b.x,a.z];
      front = a.z;
      for (let i=0; i<n; i++) {
        const x = a.x+(b.x-a.x)*i/across;
        position.setXYZ(j*n+i,x,heights[j*n+i] = floor(x,a.z),a.z);
      }
    }
    for (let j=0; j<=along; j++) for (let i=0; i<n; i++) {
      const k = j*n+i, w = i ? k-1 : k, e = i<across ? k+1 : k, u = j ? k-n : k, d = j<along ? k+n : k;
      const x = (heights[w]-heights[e])/(position.getX(e)-position.getX(w)), z = (heights[u]-heights[d])/(position.getZ(d)-position.getZ(u)), size = Math.hypot(x,1,z);
      normal.setXYZ(k,x/size,1/size,z/size);
    }
    position.needsUpdate = normal.needsUpdate = true;
    reach.value.set((left+right)/2,(back+front)/2,(right-left)/2+1,(front-back)/2+2);
  }

  const calm = new Effort(), put = new THREE.Object3D(), viewport = new THREE.Vector4();
  // Puts everything where it goes on this map.
  function arrange({turtle,spots,lines,shallows,sand,size:shrunk},palmAt) {
    const beach = sand/charting.sand;
    camera.fov = 2*Math.atan(tall*model.unit/2/model.away)*180/Math.PI;
    camera.aspect = width/tall;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const size = p=>shrunk*(p.far/model.away)**model.nearer;
    strand.value = beach;
    thin(shrunk);
    shore = level(width/2,tall-.92*sand,0).z;
    brink = Math.max(2.2*beach,shore-level(width/2,shallows,-.5).z);
    shelf.value.set(shore,brink);
    shapeSand();

    for (const {pool} of banks.values()) for (const g of pool) g.visible = false;
    for (const {ground,ship} of lands) {
      ground.count = 0;
      if (ship) ship.visible = false;
    }
    for (const mesh of coral) mesh.count = 0;
    for (const {look,x,y} of spots) {
      const k = kinds.findIndex(kind=>kind.name===look), lift = (k<0 ? .5 : .3)*shrunk, p = over(x,y,lift), grown = size(p);
      if (k<0) {
        const bank = bankOf(look), group = standing(bank);
        group.visible = true;
        group.position.set(p.x,p.y-lift+bank.tall*grown,p.z);
        group.scale.setScalar(bank.scale*grown);
        group.updateMatrixWorld();
        bank.plants.forEach((c,i)=>{ if (i*.618%1<share) plant(group.matrixWorld,c,fuller); });
      } else {
        const {ground,ship,larger,plants,turn,scale,x,z,sunk,sand} = lands[k], s = scale*grown;
        if (ground.count===most) continue;
        put.position.set(p.x-x*s,p.y-lift+sunk*s,p.z-z*s);
        put.rotation.y = turn;
        put.scale.setScalar(s);
        put.updateMatrix();
        ground.setMatrixAt(ground.count++,put.matrix);
        for (const c of plants) plant(put.matrix,c);
        if (!ship) continue;
        // Larger about the sand it stands on.
        put.position.y += sand*s*(larger-1);
        put.scale.setScalar(s*larger);
        put.updateMatrix();
        ship.setMatrixAt(0,put.matrix);
        ship.instanceMatrix.needsUpdate = ship.visible = true;
      }
    }
    for (const {ground} of lands) {
      ground.visible = ground.count>0;
      ground.instanceMatrix.needsUpdate = true;
    }
    for (const mesh of coral) {
      mesh.visible = mesh.count>0;
      send(mesh.count,mesh.instanceMatrix,mesh.instanceColor);
    }

    for (const {mesh} of ribbons.values()) mesh.visible = false;
    for (const {id,line:bent} of lines) {
      if (!ribbons.has(id)) ribbons.set(id,makeRibbon(id));
      const {mesh,ribbon,points,marks} = ribbons.get(id);
      mesh.visible = true;
      const line = bent.map(({x,y})=>over(x,y,model.river.over));
      let far = 0;
      for (let i=0; i<bends; i++) {
        const p = line[i], a = line[Math.max(0,i-1)], b = line[Math.min(bends-1,i+1)], long = Math.hypot(b.x-a.x,b.z-a.z) || 1, half = model.river.wide*size(p)/2;
        const dx = (b.z-a.z)/long*half, dz = -(b.x-a.x)/long*half;
        if (i) far += Math.hypot(p.x-a.x,p.z-a.z);
        points.set([p.x-dx,p.y,p.z-dz,p.x+dx,p.y,p.z+dz],6*i);
        marks[4*i] = marks[4*i+2] = far/(model.river.arrows*shrunk);
      }
      ribbon.attributes.position.needsUpdate = ribbon.attributes.at.needsUpdate = true;
    }

    const {size:big,clear,tip} = model.turtle, under = over(turtle.x,turtle.y,clear), at = under.y>-.2 ? under : level(turtle.x,turtle.y,-.2), grown = at.far/model.away;
    stand.position.copy(at);
    stand.rotation.x = tip;
    stand.scale.setScalar(big*grown);
    lamp.position.set(at.x,at.y-.3,at.z);
    lamp.rotation.set(tip,-turtle.turn*Math.PI/180,0);
    lamp.scale.setScalar(3.2*grown);
    const foot = over(palmAt.x,palmAt.y,0);
    palm.position.copy(foot);
    palm.scale.setScalar(model.palm*palmAt.size);
  }

  // Draws a map of the sea in `canvas`, with everything where `view` from chart.js says. The game's
  // own canvas is used to draw it, so the next frame of the dive has to be drawn after this.
  function draw(canvas,view,palmAt,scale,swim,time) {
    ({width,height:tall} = view);
    const {domElement:screen} = renderer, ratio = renderer.getPixelRatio();
    const sharp = Math.min(scale*Math.min(devicePixelRatio,2),screen.width/width,screen.height/tall);
    canvas.width = Math.floor(width*sharp);
    canvas.height = Math.floor(tall*sharp);
    const {body} = player, home = body.parent, turn = view.turtle.turn*Math.PI/180;
    arrange(view,palmAt);
    renderer.getViewport(viewport);
    try {
      stand.add(body);
      player.pose({...swim,x:0,z:-400,depth:8,heading:turn,yaw:turn,turn:0,pitch:0},time,0,0,calm);
      body.position.set(0,0,0);
      uniforms.tank.value = model.murk;
      bed.visible = lamp.visible = river.visible = false;
      scene.overrideMaterial = black;
      renderer.setRenderTarget(cover);
      renderer.setClearColor(0xffffff);
      renderer.render(scene,camera);
      renderer.setRenderTarget(null);
      renderer.setClearColor(0);
      scene.overrideMaterial = null;
      bed.visible = lamp.visible = river.visible = true;
      renderer.setViewport(0,0,canvas.width/ratio,canvas.height/ratio);
      // The light falls on everything below the turtle, and then the turtle goes over it.
      stand.visible = false;
      byDay(()=>renderer.render(scene,camera));
      stand.visible = true;
      renderer.autoClear = false;
      byDay(()=>renderer.render(stand,camera));
      canvas.getContext('2d').drawImage(screen,0,screen.height-canvas.height,canvas.width,canvas.height,0,0,canvas.width,canvas.height);
    } finally {
      home.add(body);
      uniforms.tank.value = 0;
      scene.overrideMaterial = null;
      renderer.autoClear = true;
      renderer.setRenderTarget(null);
      renderer.setClearColor(0);
      renderer.setViewport(viewport);
    }
  }

  // Something by itself, on nothing, for the compass.
  function picture(canvas,thing,eye) {
    const {width,height} = canvas, target = new THREE.WebGLRenderTarget(width,height);
    const pixels = new Uint8Array(4*width*height), image = new ImageData(width,height);
    uniforms.tank.value = model.murk;
    renderer.setRenderTarget(target);
    renderer.setClearColor(0,0);
    byDay(()=>renderer.render(thing,eye));
    renderer.setRenderTarget(null);
    renderer.setClearColor(0,1);
    uniforms.tank.value = 0;
    renderer.readRenderTargetPixels(target,0,0,width,height,pixels);
    for (let y=0; y<height; y++) image.data.set(pixels.subarray(4*width*(height-1-y),4*width*(height-y)),4*width*y);
    canvas.getContext('2d').putImageData(image,0,0);
    target.dispose();
  }

  function beach(canvas) {
    const eye = new THREE.PerspectiveCamera(17.5,canvas.width/canvas.height,1,30), alone = new THREE.Scene(), tree = new THREE.Mesh(palmTree(true),leaf);
    tree.position.y = .3; // Clear of the water.
    alone.add(tree);
    eye.position.set(.2,3,7.5);
    eye.lookAt(.2,1.36,0);
    picture(canvas,alone,eye);
    tree.geometry.dispose();
  }

  // The turtle from straight above, facing up.
  function above(canvas,swim) {
    const {body,moment} = player, home = body.parent, alone = new THREE.Scene(), eye = new THREE.PerspectiveCamera(12,1,1,30);
    eye.up.set(0,0,-1);
    eye.position.set(0,10,0);
    eye.lookAt(0,0,0);
    alone.add(body);
    player.moment = [];
    player.pose({...swim,x:0,z:-400,depth:8,heading:0,yaw:0,turn:0,pitch:0},0,0,0,calm);
    player.moment = moment;
    body.position.set(0,0,0);
    picture(canvas,alone,eye);
    home.add(body);
  }

  // Draws a map with one of everything while the game loads, so that the first pause is as quick as the rest.
  function prepare(swim,turtle,palm) {
    above(turtle,swim);
    beach(palm);
    const looks = ['start',...landscape.rows.slice(1).map((_,k)=>'channel/'+k),...landscape.offshore.map((_,k)=>'bank/'+k),...kinds.map(k=>k.name)];
    const {width,height} = charting, spots = looks.map((look,i)=>({look,x:40+48*(i%6),y:40+45*Math.floor(i/6)}));
    draw(document.createElement('canvas'),{width,height,sand:charting.sand,size:1,spots,lines:[{id:'current',line:Array.from({length:bends},(_,i)=>({x:20+6*i,y:180-i}))}],turtle:{x:width/2,y:height/2,turn:0},shallows:150},{x:60,y:height-10,size:1},1,swim,0);
  }
  return {draw,prepare,above};
}
