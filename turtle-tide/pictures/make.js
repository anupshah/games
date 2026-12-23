import * as THREE from 'three';
import { look } from '../coral-bank.js';
import { kinds, reefShape } from '../coral-reef.js';
import { Effort } from '../effort.js';
import { cell, columns, pictures, sheet } from '../map.js';
import { reef } from '../reef.js';
import { reefAt, reefsInSight } from '../reef-places.js';
import { swimmer } from '../swim.js';
import { turtle } from '../turtle.js';
import { water } from '../water.js';

// Takes the pictures on the map from the game's own models, for saving as one file. The
// game never loads this. Building the models a second time would hold up a phone.
const size = 1200; // Each one is drawn this large, then shrunk, so its edges are smooth.
const few = {apart:10.5, grown:6}; // Fewer, larger corals, because real ones would be specks.
const gate = {scale:.42, long:13, wide:13, closer:4}; // One pair of pillars from a row, moved nearer to each other.

const renderer = new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
renderer.setSize(size,size,false);
const scene = new THREE.Scene(), sea = water(scene);
const pale = {fade:{value:new THREE.Vector2()}, span:{value:new THREE.Vector2()}, squeeze:{value:new THREE.Vector2()}};
const everything = [-9999,9999];

// The same materials without the blue of the water in front of them. Low down they fade
// away, because on the map they rise from the deep.
function solid(paint,extra,move) {
  const material = sea.solid(paint,{...extra,...pale},move);
  material.onBeforeCompile = shader=>{
    // Coral has the detail of a near one, and the ground under it has that of a far one.
    const away = shader.fragmentShader.includes('vec4 heads(') ? '60.' : '9.';
    shader.fragmentShader = 'uniform vec2 fade, span, squeeze;\nconst float wide = '+(gate.wide*gate.scale).toFixed(2)+';\n'+shader.fragmentShader
      .replace('gl_FragColor = vec4(immerse(colour),1.);',`
        if (world.z<span.x || world.z>span.y || squeeze.y>0. && abs(world.x-squeeze.x)>wide) discard;
        float alpha = smoothstep(fade.x,fade.y,world.y);
        gl_FragColor = vec4(clamp(colour,0.,1.)*alpha,alpha);`)
      .replaceAll('distance(world,cameraPosition)',away)
      .replace('.5*broad.w)','0.)')
      .replace(/exp\(min\(0\.,(world|p)\.y\)\*\.1\d+\)/g,'1.');
    shader.vertexShader = 'uniform vec2 squeeze;\n'+shader.vertexShader
      .replace('world = (transform','transform[3].x -= sign(transform[3].x-squeeze.x)*squeeze.y;\nworld = (transform');
  };
  material.customProgramCacheKey = ()=>material.fragmentShader+material.vertexShader;
  return material;
}

for (const k of kinds.keys()) {
  const shape = reefShape(k), kept = [];
  for (const c of shape.colonies.filter(c=>c.size===0).sort((a,b)=>b.r-a.r)) {
    if (kept.every(o=>Math.hypot(o.x-c.x,o.z-c.z)>few.apart)) kept.push(c);
  }
  shape.colonies = kept.map(c=>({...c,r:c.r*few.grown,hue:c.hue*.7,lean:[0,0]}));
}
look.far.high = look.far.low = [900,900,900];
look.detail.high = look.detail.low = [900,0];
look.some = 0;

const land = reef(scene,{solid,uniforms:sea.uniforms}), player = turtle(scene,solid);
const pillars = scene.children.filter(c=>c.isGroup && c!==player.body);
const sand = scene.children.find(c=>c.geometry?.type==='PlaneGeometry' && c.renderOrder===2);
const camera = new THREE.PerspectiveCamera(24,1,1,900), above = new THREE.OrthographicCamera(-1,1,1,-1,.1,50);
const swim = {...swimmer(),x:0,z:0,depth:3,heading:0,yaw:0,turn:0,pitch:0};
player.pose(swim,.35,0,0,new Effort());

function only(...shown) {
  for (const c of scene.children) c.visible = shown.includes(c);
  pale.fade.value.set(-99,-98);
  pale.span.value.set(...everything);
  pale.squeeze.value.set(0,0);
}
function aim(x,y,z,away,fov,degrees) {
  const up = degrees*Math.PI/180;
  camera.fov = fov;
  camera.position.set(x,y+away*Math.sin(up),z+away*Math.cos(up));
  camera.lookAt(x,y,z);
  camera.updateProjectionMatrix();
}
function down(x,y,z,half) {
  Object.assign(above,{left:-half,right:half,top:half,bottom:-half});
  above.position.set(x,y+10,z);
  above.up.set(0,0,-1);
  above.lookAt(x,y,z);
  above.updateProjectionMatrix();
}
// Far from anything, so the turtle leaves no shadow.
const nowhere = {body:{position:new THREE.Vector3(9999,0,9999)},nose:new THREE.Vector3(9999,0,9999)};
function take(view) {
  view.aspect = 1;
  view.updateMatrixWorld();
  sea.update(renderer,view,nowhere,swim,0,3,true);
  renderer.setClearColor(0,0);
  renderer.render(scene,view);
  const copy = new OffscreenCanvas(size,size);
  copy.getContext('2d').drawImage(renderer.domElement,0,0);
  return copy;
}
function edges(picture) {
  const {data} = picture.getContext('2d').getImageData(0,0,size,size);
  let left = size, right = 0, top = size, bottom = 0;
  for (let i=0; i<size*size; i++) if (data[4*i+3]>20) {
    const x = i%size, y = (i-x)/size;
    [left,right,top,bottom] = [Math.min(left,x),Math.max(right,x),Math.min(top,y),Math.max(bottom,y)];
  }
  return [left,top,right-left+1,bottom-top+1];
}

const canvas = document.createElement('canvas'), c = canvas.getContext('2d');
[canvas.width,canvas.height] = sheet;
c.imageSmoothingQuality = 'high';
// Fits a picture into its own cell, at most `share` of the cell's width.
function put(name,picture,share,light) {
  const n = pictures.indexOf(name), box = edges(picture), scale = Math.min(share*cell[0]/box[2],.95*cell[1]/box[3]);
  const wide = box[2]*scale, tall = box[3]*scale;
  c.filter = light;
  c.drawImage(picture,...box,(n%columns+.5)*cell[0]-wide/2,(Math.floor(n/columns)+.5)*cell[1]-tall/2,wide,tall);
  c.filter = 'none';
}

only(player.body);
player.body.position.set(0,-3,0);
down(0,-3,0,1.2);
put('turtle',take(above),.95,'brightness(1.06)');

// A place where only one reef of this kind can be seen.
function alone(k) {
  const group = ['shelf','shelf','lagoon','deep'][k];
  for (let n=0; n<400; n++) {
    const i = n%40-20, j = group==='shelf' ? 0 : Math.floor(n/40), place = reefAt(group,i,j);
    if (place?.k!==k) continue;
    for (let a=0; a<64; a++) {
      const away = 20+a%8*9, at = {x:place.x+away*Math.cos(a),z:place.z+away*Math.sin(a)}, seen = reefsInSight(at);
      if (seen.length===1 && seen[0]===place) return {place,at};
    }
  }
}
for (const k of kinds.keys()) {
  const {place,at} = alone(k), [left,back,right,front] = kinds[k].box, deep = kinds[k].form==='mount';
  place.yaw = 0;
  only();
  land({...swim,...at},3,size,false,true);
  for (const group of [sand,player.body,...pillars,...scene.children.filter(c=>c.isPoints)]) group.visible = false;
  pale.fade.value.set(deep ? -22 : -17,deep ? -9 : -8);
  aim(place.x+(left+right)/2,-6,place.z+(back+front)/2+(kinds[k].form==='fringe' ? 14 : 0),260,24,28);
  put(kinds[k].name,take(camera),.95,'saturate(1.05) brightness(1.12)');
}

pillars.forEach((group,i)=>{
  only(group);
  group.position.set(0,0,0);
  group.rotation.y = 0;
  const row = i<3, scale = row ? gate.scale : 1, light = 'saturate(1.2) brightness(1.7) contrast(.84)';
  group.scale.setScalar(scale);
  if (row) {
    const [x,z] = [[1,-18],[17,-95],[17,-95]][i];
    pale.fade.value.set(-26*scale,-14*scale);
    pale.span.value.set((z-gate.long)*scale,(z+gate.long)*scale);
    pale.squeeze.value.set(x*scale,gate.closer*scale);
    aim(x*scale,-9*scale,z*scale,46,34,22);
  } else {
    pale.fade.value.set(-27,-14);
    aim(0,-10,0,48,44,22);
  }
  put(pictures[5+i],take(camera),row ? .8 : .92,light);
});

// The sand of the shallows with sunlight on it, along the bottom of the sheet.
only();
land({...swim,x:0,z:0},3,size,false,true);
for (const c of scene.children) c.visible = c===sand;
down(0,-4,0,14);
const top = Math.ceil(pictures.length/columns)*cell[1], tall = sheet[1]-top;
c.filter = 'brightness(.84)';
c.drawImage(take(above),0,size*.3,size,size*tall/sheet[0],0,top,sheet[0],tall);

document.body.append(canvas);
canvas.toBlob(blob=>{
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'map.webp';
  link.textContent = 'Save map.webp ('+Math.round(blob.size/1024)+' KB)';
  document.getElementById('save').replaceChildren(link);
  window.made = blob;
},'image/webp',.88);
