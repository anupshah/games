import * as THREE from 'three';
import { fishes } from '../life/reef-fish.js';
import { bleached } from '../sea/coral-bank.js';
import { species } from '../sea/coral-reef.js';
import { creatures } from '../life/creatures.js';
import { darkBodies } from '../life/after-dark-bodies.js';
import { curiousBodies } from '../life/curious-bodies.js';
import { diverBodies } from '../people/diver-bodies.js';
import { Effort } from '../turtle/effort.js';
import { goldBody, goldPaint } from '../sea/effects.js';
import { kelpPicture } from '../sea/kelp-bodies.js';
import { litterBodies } from '../people/litter-bodies.js';
import { fishBodies } from '../life/fish-bodies.js';
import { dress, octopus, paint as disguise, sway as curl } from '../life/octopus.js';
import { byDay } from '../sea/night.js';
import { pool } from '../sculpt.js';
import { submarineBody } from '../people/submarine-body.js';
import { flapping, speckled, stingray } from '../life/wildlife.js';
import { pictured, wrecks } from '../sea/wrecks.js';
import { turtleBodies } from '../life/turtle-bodies.js';
import { trawlerBodies } from '../people/trawler-bodies.js';
import { paddlerBodies } from '../people/paddler-bodies.js';
import { posing } from '../people/paddlers.js';
import { shipBody, shipPaint } from '../sea/wreck-bodies.js';

// How each animal stands for its picture in "What is this?": how much of the sea across it takes, in metres, which way
// it's turned and how far the camera is above it, in degrees, and how far up the middle of it is.
const poses = {
  shell:{wide:2.05, turn:-52, above:48},
  turtle:{wide:2.2, turn:-128, above:24}, ridley:{wide:2.9, turn:-128, above:20}, diver:{wide:3.1, turn:-62, above:6}, paddler:{wide:2.9, turn:-60, above:-2, up:.02}, humpback:{wide:16, turn:-126, above:10}, dolphin:{wide:3.2, turn:-122, above:8},
  whaleshark:{wide:11.5, turn:-125, above:14}, sunfish:{wide:4.6, turn:-114, above:4}, blacktip:{wide:2.3, turn:-126, above:12}, nurse:{wide:3.8, turn:-126, above:8},
  white:{wide:5.8, turn:-128, above:6}, tiger:{wide:6, turn:-128, above:8}, octopus:{wide:3.8, turn:-160, above:20, up:.2}, stingray:{wide:3.2, turn:-140, above:38},
  moonjelly:{wide:1.7, turn:0, above:20}, mauve:{wide:7.6, turn:0, above:4, up:-1.3}, flyingfish:{wide:2.1, turn:-130, above:30}, gold:{wide:.95, turn:-112, above:6},
  puffer:{wide:2, turn:-122, above:8}, lionfish:{wide:1.98, turn:-115, above:10}, boxfish:{wide:1.35, turn:-125, above:12}, seahorse:{wide:2.1, turn:-115, above:4, up:.68}, moray:{wide:3, turn:-140, above:8, up:.2},
  garibaldi:{wide:1.25, turn:-112, above:6}, otter:{wide:2.9, turn:-143, above:14}, urchin:{wide:.62, turn:0, above:30}, kelp:{wide:3.6, turn:0, above:0, up:-.2},
  coral:{wide:4.4, turn:0, above:24, up:.3}, hill:{wide:5.6, turn:0, above:20, up:.3}, wreck:{wide:40, turn:-50, above:22, up:-4.5}, submarine:{wide:5, turn:-50, above:10},
  trader:{wide:43, turn:-65, above:28, up:-3.5}, galleon:{wide:40, turn:-105, above:14, up:-4.5}, jars:{wide:25, turn:-40, above:30, up:-2.5},
  cup:{wide:1.75, turn:0, above:8, up:.14}, shoe:{wide:1.5, turn:0, above:6}, bag:{wide:2.15, turn:0, above:4, up:.12},
  bottle:{wide:1.9, turn:0, above:8}, can:{wide:1.75, turn:0, above:22}, wrapper:{wide:1.9, turn:0, above:6}, straw:{wide:1.85, turn:0, above:6}, rings:{wide:2.2, turn:0, above:10},
  ship:{wide:33, turn:-58, above:-6, up:2.2}, net:{wide:21, turn:150, above:16, up:-2.2}, hatch:{wide:5.4, turn:200, above:30, up:-1.6},
  flashlight:{wide:.46, turn:-118, above:4}, comb:{wide:1.5, turn:-70, above:10},
  banner:{wide:1.8, turn:-110, above:4, up:.17} // It has a long streamer on its back.
};
const small = {wide:1.25, turn:-112, above:4};
const nearest = 3.2;
const deep = 2.4; // They're this far down, where the light is good.
const time = 2.3, still = 99; // The same moment for each, and further off than anything that opens its mouth for the turtle.

// Draws one animal at a time, alone, on a clear background. Each needs shapes of its own, which are made when it's first drawn.
export function portraits(renderer,sea,landscape,player) {
  const {solid,uniforms} = sea, stages = new Map(), eye = new THREE.PerspectiveCamera(24,1.5,.1,120), calm = new Effort();
  eye.layers.enable(1);
  const rad = Math.PI/180;
  // `make` gets a scene of its own, and returns what draws an animal in it.
  function stage(name,make) {
    if (!stages.has(name)) {
      const scene = new THREE.Scene();
      stages.set(name,{scene,put:make(scene)});
    }
    return stages.get(name);
  }
  const alone = {x:0,z:0,depth:deep,y:-deep,pitch:0,roll:0,scale:1,phase:.9,beat:.9,clear:1,distance:still,act:.3,effort:1,shade:1,bend:0,swing:.05,aim:[0,0],own:0,eaten:0,seen:true};
  const beast = (kind,show)=>stage(kind,scene=>{
    const {draw,show:one,crowd} = creatures(scene,solid);
    return m=>show({draw,one,crowd},m);
  });
  const one = name=>kind=>beast(kind,({one},m)=>one(name,[m],time));
  const group = values=>kind=>beast(kind,({draw},m)=>draw({...values,members:[m]},time,true));
  // Only the otter can `look`, and it looks at the camera.
  const curious = ()=>stage('curious',scene=>{
    const bodies = curiousBodies(scene,solid);
    return (m,kind)=>{
      bodies.clear();
      bodies.add({...m,kind,look:[-.45,.1],effort:{puffer:.8,boxfish:0,seahorse:0,otter:.5}[kind] ?? 1},1);
      bodies.done();
    };
  });
  const pooled = (name,make)=>()=>stage(name,scene=>{
    const p = make(scene);
    return m=>{
      p.clear();
      p.add({...m,y:-deep});
      p.done();
    };
  });
  const grows = kind=>stage(kind,scene=>{
    kelpPicture(kind,scene,solid,deep);
    return ()=>{};
  });
  const litter = kind=>stage(kind,scene=>{
    const bodies = litterBodies(scene,solid);
    return ()=>bodies.portrait(kind,-deep);
  });
  const trawls = kind=>stage('trawls',scene=>{
    const bodies = trawlerBodies(scene,solid);
    return (m,kind)=>bodies.portrait(kind,m.yaw,-deep);
  });
  const makers = {
    humpback:kind=>beast(kind,({draw},m)=>draw(null,time,true,[m])),
    dolphin:kind=>beast(kind,({draw},m)=>draw(null,time,true,[],[m])),
    white:group({kind:'shark',breed:'white'}), tiger:group({kind:'shark',breed:'tiger'}), mauve:group({kind:'jellyfish'}),
    moonjelly:kind=>beast(kind,({crowd},m)=>crowd({stinging:[],tasty:[m]},eye,true)),
    blacktip:one('reef'), nurse:one('nurse'), whaleshark:one('whaleshark'), sunfish:one('sunfish'),
    puffer:curious, lionfish:curious, boxfish:curious, seahorse:curious, moray:curious, flyingfish:curious, garibaldi:curious, otter:curious,
    octopus:pooled('octopus',scene=>{
      const den = pool(scene,solid,octopus(),1,disguise,curl);
      dress(den.mesh,1);
      return {...den,add:m=>den.add({...m,effort:0,scale:1.5,phase:3})};
    }),
    stingray:pooled('stingray',scene=>pool(scene,solid,stingray(),1,speckled,flapping)),
    diver:()=>stage('diver',scene=>{
      const bodies = diverBodies(scene,solid,1);
      return m=>{
        bodies.clear();
        bodies.add({...m,smile:1,look:1,wave:1,hold:0,hand:1,kick:.6},eyeAt(),time);
        bodies.done();
      };
    }),
    // Only up to the waist, which is what a turtle sees.
    paddler:()=>stage('paddler',scene=>{
      const bodies = paddlerBodies(scene,solid,1);
      return m=>bodies.draw([posing('dad',m.yaw,-deep-.95)],time,()=>0,true);
    }),
    flashlight:()=>stage('dark',scene=>glowers(scene)), comb:()=>stage('dark',scene=>glowers(scene)),
    submarine:()=>stage('submarine',scene=>{
      const draw = submarineBody(scene,solid);
      return m=>draw([{...m,pilot:{look:1,smile:1,wave:1}}],eyeAt(),time);
    }),
    gold:()=>stage('gold',scene=>{
      const mesh = new THREE.InstancedMesh(goldBody(),goldPaint(solid),1), place = new THREE.Object3D();
      mesh.setColorAt(0,new THREE.Color(1,1,1));
      mesh.frustumCulled = false;
      scene.add(mesh);
      return m=>{
        place.position.set(m.x,-m.depth,m.z);
        place.rotation.y = Math.PI/2-m.yaw; // This shape faces along x.
        place.updateMatrix();
        mesh.setMatrixAt(0,place.matrix);
        mesh.instanceMatrix.needsUpdate = true;
      };
    }),
    kelp:grows, urchin:grows,
    cup:litter, shoe:litter, bag:litter, bottle:litter, can:litter, wrapper:litter, straw:litter, rings:litter, ship:trawls, net:trawls, hatch:trawls,
    turtle:()=>stage('turtle',scene=>m=>{
      scene.add(player.body);
      player.pose({x:0,z:-400,depth:8,heading:m.yaw,yaw:m.yaw,turn:0,pitch:.12,speed:3,push:0,agile:1},time,0,0,calm);
      player.body.position.set(0,-deep,0);
    }),
    ridley:()=>stage('ridley',scene=>{
      const draw = turtleBodies(scene,solid,player,1);
      return m=>draw([{...m,own:1,heading:m.yaw,turn:0,wave:1,flipper:1,gaze:.55,nuzzle:0,toward:0,side:1}],time);
    }),
    wreck:ship, trader:ship, galleon:ship, jars:ship,
    coral:()=>stage('coral',scene=>corals(scene)), hill:()=>stage('hill',scene=>corals(scene,true))
  };
  function glowers(scene) {
    const show = darkBodies(scene,solid);
    return (m,kind)=>show({
      schools:kind==='flashlight' ? [{fish:[{...m,long:1,light:1,shown:1}]}] : [],
      jellies:kind==='comb' ? [{...m,turn:m.yaw,pitch:.25,roll:.3,flash:.25,shown:1}] : []
    },time);
  }
  function ship(kind) {
    const one = wrecks.find(w=>w.name===kind) ?? wrecks[1];
    // The trader's simpler ship for the map is in one piece, and the book says that it broke in two.
    return stage('ship/'+one.name,scene=>{
      const ship = new THREE.InstancedMesh(shipBody(kind==='trader' ? one : pictured(one)),shipPaint(solid),1);
      ship.setMatrixAt(0,new THREE.Matrix4().makeTranslation(0,-deep,0));
      ship.setColorAt(0,new THREE.Color(2.4,1.9,1.4));
      ship.frustumCulled = false;
      scene.add(ship);
      return m=>{ ship.rotation.y = -m.yaw; };
    });
  }
  // A few pieces of coral from the same shapes as the reefs, white unless it's `bright`.
  function corals(scene,bright) {
    const {shapes} = landscape.wide, place = new THREE.Object3D();
    const sand = new THREE.InstancedMesh(new THREE.SphereGeometry(1,40,12).scale(2.3,.3,1.6),solid('colour = lit(vec3(.80,.72,.55));'),1);
    sand.setMatrixAt(0,new THREE.Matrix4().makeTranslation(0,-deep-.55,0));
    sand.setColorAt(0,new THREE.Color(1,1,1));
    sand.frustumCulled = false;
    scene.add(sand);
    for (const [form,x,z,size,colour] of [['antler',-.75,.45,.8,0xff8a5c],['brain',.8,.25,.72,0x7fe0a0],['table',0,-.65,1.1,0xb58cff],['finger',1.5,-.35,.62,0xff6f9f],['head',-1.4,-.2,.7,0xffd070],['plate',.05,.95,.42,0x6fd6e8]]) {
      const [{geometry,material}] = shapes[species.indexOf(form)], own = geometry.clone(), mesh = new THREE.InstancedMesh(own,material,1);
      place.position.set(x,-deep-.4,z);
      place.scale.setScalar(size);
      place.updateMatrix();
      mesh.setMatrixAt(0,place.matrix);
      mesh.setColorAt(0,new THREE.Color(bright ? colour : 0xffffff));
      mesh.frustumCulled = false;
      scene.add(mesh);
    }
    return ()=>{};
  }
  // The divers look at whoever is looking at them.
  const eyeAt = ()=>({x:eye.position.x,z:eye.position.z,y:eye.position.y,depth:-eye.position.y});

  // `shell` is for a turtle that wears another one just for the picture.
  function draw(canvas,kind,shell) {
    const {width,height} = canvas, {wide,turn,above,up=0} = poses[shell ? 'shell' : kind] ?? small, wears = player.shell, {moment} = player, home = player.body.parent;
    // The smallest ones shrink when a camera is close, so they're seen from further off with a longer lens.
    const tall = wide*height/width/2, far = Math.max(nearest,tall/Math.tan(12*rad));
    eye.fov = 2*Math.atan(tall/far)/rad;
    eye.aspect = width/height;
    eye.position.set(0,-deep+up+far*Math.sin(above*rad),far*Math.cos(above*rad));
    eye.lookAt(0,-deep+up,0);
    eye.updateProjectionMatrix();
    eye.updateMatrixWorld();
    const target = new THREE.WebGLRenderTarget(width,height,{samples:4}), pixels = new Uint8Array(4*width*height), image = new ImageData(width,height);
    const was = bleached.value.toArray();
    try {
      player.moment = [];
      const {scene,put} = kind in fishes ? stage('small',school) : makers[kind](kind);
      byDay(()=>put({...alone,yaw:turn*rad},kind));
      if (kind==='coral') bleached.value.set(0,0,9,1);
      uniforms.tank.value = .4;
      if (shell) player.wear(shell);
      renderer.setRenderTarget(target);
      renderer.setClearColor(0,0);
      byDay(()=>renderer.render(scene,eye));
      renderer.readRenderTargetPixels(target,0,0,width,height,pixels);
    } finally {
      home.add(player.body);
      player.moment = moment;
      if (shell) player.wear(wears);
      uniforms.tank.value = 0;
      bleached.value.fromArray(was);
      renderer.setRenderTarget(null);
      renderer.setClearColor(0,1);
      target.dispose();
    }
    // The colour at an edge has some of the empty background in it.
    for (let i=0; i<pixels.length; i+=4) {
      const a = pixels[i+3];
      if (a && a<255) for (let k=0; k<3; k++) pixels[i+k] = Math.min(255,pixels[i+k]*255/a);
    }
    for (let y=0; y<height; y++) image.data.set(pixels.subarray(4*width*(height-1-y),4*width*(height-y)),4*width*y);
    canvas.getContext('2d').putImageData(image,0,0);
  }
  function school(scene) {
    const bodies = fishBodies(scene,solid,fishes,1);
    return (m,kind)=>{
      bodies.clear(eye);
      bodies.add({...m,kind,long:1},1);
      bodies.done();
    };
  }
  return {draw};
}
