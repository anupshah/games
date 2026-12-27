import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { carrying } from '../rides/current.js';
import { fastest } from '../turtle/energy.js';
import { sandHeight } from '../turtle/swim.js';

// Three.js is served to the browser. These tests only need boxes, typed
// attributes and translated instances, not a renderer.
class Point {
  set(x,y,z) { Object.assign(this,{x,y,z}); return this; }
}
class Box3 {
  min = new Point().set(Infinity,Infinity,Infinity);
  max = new Point().set(-Infinity,-Infinity,-Infinity);
  copy(box) { Object.assign(this.min,box.min); Object.assign(this.max,box.max); return this; }
  translate(p) {
    for (const axis of ['x','y','z']) {
      this.min[axis] += p[axis];
      this.max[axis] += p[axis];
    }
    return this;
  }
  applyMatrix4(matrix) { return this.translate(matrix); }
  expandByScalar(r) {
    for (const axis of ['x','y','z']) {
      this.min[axis] -= r;
      this.max[axis] += r;
    }
    return this;
  }
  union(box) {
    for (const axis of ['x','y','z']) {
      this.min[axis] = Math.min(this.min[axis],box.min[axis]);
      this.max[axis] = Math.max(this.max[axis],box.max[axis]);
    }
  }
}
const three = 'export class Vector4 {}\n'+Point+'\nexport '+Box3;
registerHooks({
  resolve(name,context,next) {
    return name==='three' ? {url:'data:text/javascript,'+encodeURIComponent(three),shortCircuit:true} : next(name,context);
  }
});
const { surfaceTiles } = await import('../sea/water.js');
const { moveSand, reefPieces } = await import('../sea/reef.js');

// Reference from the original beach. Round to Float32 before taking slopes,
// including the neighbours just beyond the edges of the visible mesh.
function reference(cx,cz) {
  const heights = new Float32Array(243*243), y = new Float32Array(241*241), normals = new Float32Array(3*y.length);
  for (let j=0,k=0; j<243; j++) for (let i=0; i<243; i++,k++) {
    heights[k] = sandHeight(cx-60+(i-1)*.5,cz-60+(j-1)*.5);
  }
  for (let j=0,n=0; j<241; j++) for (let i=0; i<241; i++,n++) {
    const k = (j+1)*243+i+1, x = heights[k-1]-heights[k+1], z = heights[k-243]-heights[k+243];
    const size = Math.hypot(x,1,z);
    y[n] = heights[k];
    normals[3*n] = x/size;
    normals[3*n+1] = 1/size;
    normals[3*n+2] = z/size;
  }
  return {y,normals};
}

function beach() {
  const position = {array:new Float32Array(241*241*3)}, normal = {array:new Float32Array(position.array.length)};
  let at, samples;
  const bottom = {geometry:{attributes:{position,normal}},position:{set(...xyz) { at = xyz; }}};
  const move = moveSand(bottom,(x,z)=>{ samples++; return sandHeight(x,z); });
  function check() {
    const {y,normals} = reference(at[0],at[2]);
    assert.deepEqual(position.array.filter((_,i)=>i%3===1),y);
    assert.deepEqual(normal.array,normals);
  }
  function frame(x,z) {
    samples = 0;
    position.needsUpdate = normal.needsUpdate = false;
    const previous = at;
    move({x,z});
    assert.equal(bottom.visible,z > -115);
    if (bottom.visible) {
      assert.deepEqual(at,[12*Math.round(x/12),0,Math.max(-24,12*Math.round(z/12))]);
      if (at!==previous) check();
    }
    assert.equal(position.needsUpdate,at!==previous);
    assert.equal(normal.needsUpdate,at!==previous);
    return samples;
  }
  return {frame,check};
}

test('preparation is spread over frames and leaves the visible sand untouched',()=>{
  const {frame,check} = beach();
  const full = frame(48,12);
  let busy = 0;
  for (let i=0; i<20; i++) {
    const samples = frame(48,12+i/4);
    if (samples) busy++;
    assert.ok(samples<full/10);
  }
  assert.ok(busy>1);
  check();
  assert.equal(frame(48,18),0);
  assert.equal(frame(48,17.99),0);
  assert.equal(frame(48,18.01),0);
});

test('a diagonal crossing and immediate turns back through both edges use prepared sand',()=>{
  const {frame} = beach();
  for (let i=0; i<20; i++) frame(-48+i/4,12+i/4);
  for (const [x,z] of [[-42,18],[-42.1,18],[-42.1,17.9],[-42,17.9]]) {
    assert.equal(frame(x,z),0);
  }
});

test('at full speed even 100 ms frames prepare successive steps before they appear',()=>{
  const {frame} = beach();
  frame(0,0);
  for (let i=1; i<=120; i++) {
    const x = i*fastest*.1, samples = frame(x,0);
    if (x%12===6) assert.equal(samples,0);
  }
});

test('the great current speed at 60 fps also crosses steps without new samples',()=>{
  const {frame} = beach();
  frame(0,0);
  const distance = (carrying.water+carrying.own)/60;
  for (let i=1; i<=180; i++) {
    const z = i*distance, samples = frame(0,z);
    if (Math.round(z/12)!==Math.round((z-distance)/12)) assert.equal(samples,0);
  }
});

test('fresh starts, distant restored dives and jumps before the border is ready fill immediately',()=>{
  const {frame} = beach();
  assert.ok(frame(-47,18)>0);
  assert.ok(frame(50,18)>0);
  assert.ok(frame(54,18)>0);
  assert.equal(frame(600,-115),0);
  assert.ok(frame(600,-114.9)>0);
  frame(600,-31);
  frame(-305,-17);
  frame(0,0);
});

function attribute(itemSize) {
  return {itemSize,setUsage() {},clearUpdateRanges() {},addUpdateRange(start,length) { this.range = [start,length]; }};
}

test('opposite cameras and fast turns keep colours and roots with each swaying fan',()=>{
  const batch = Array.from({length:45},(_,i)=>({matrix:{x:Math.floor(i/15)*10,y:2,z:0},colour:i+100,foot:i/100}));
  const boundingBox = new Box3();
  boundingBox.min.set(-.1,-.1,-.1);
  boundingBox.max.set(.1,.1,.1);
  const buffer = (size,value)=>{
    const array = new Float32Array(size*batch.length);
    batch.forEach((piece,i)=>array[i*size] = value(piece));
    return {...attribute(size),array};
  };
  const foot = buffer(1,p=>p.foot);
  const mesh = {
    name:'branch',geometry:{attributes:{foot},boundingBox,computeBoundingBox() {}},
    instanceMatrix:buffer(16,p=>p.matrix.x), instanceColor:buffer(3,p=>p.colour), computeBoundingSphere() {}
  };
  const cull = reefPieces(mesh,batch);
  function view(left,right,start,count) {
    cull({intersectsBox:box=>box.max.x>=left && box.min.x<=right});
    assert.equal(mesh.visible,count>0);
    assert.equal(mesh.count,count);
    for (let i=0; i<count; i++) {
      assert.equal(mesh.instanceMatrix.array[i*16],batch[start+i].matrix.x);
      assert.equal(mesh.instanceColor.array[i*3],batch[start+i].colour);
      assert.equal(foot.array[i],Math.fround(batch[start+i].foot));
    }
    if (count) assert.deepEqual(foot.range,[0,count]);
  }
  view(10,20,15,30);
  view(-2,1,0,15);
  view(50,60,0,0);
  view(11,12,15,15); // Only a bending tip can enter here.
  view(10,20,15,30);
});

test('surface tiles cover every cell once, follow a turn and include the moving crest',()=>{
  const centres = [];
  const tile = {setXY(i,x,z) { centres[i] = [x,z]; }};
  const geometry = {attributes:{tile}}, position = {x:12,z:-6};
  const cull = surfaceTiles({geometry,position});
  function view(intersectsBox) {
    tile.needsUpdate = false;
    cull({intersectsBox});
    assert.ok(tile.needsUpdate);
    return centres.slice(0,geometry.instanceCount);
  }
  const all = view(()=>true);
  assert.equal(all.length,256);
  assert.equal(new Set(all.map(String)).size,256);
  for (const [x,z] of all) for (const v of [x,z]) {
    assert.ok(v>=-150 && v<=150);
    assert.equal((v+150)%20,0);
  }
  // A plane through a seam must keep both sides. The raised tips of waves
  // must be considered even if the flat surface is outside the view.
  const edge = view(b=>b.min.x<=12 && b.max.x>=12 && b.max.y>=.43);
  assert.deepEqual(edge,all.filter(([x])=>Math.abs(x)===10));
  assert.deepEqual(view(b=>b.max.z>=39),all.filter(([,z])=>z===150));
  assert.deepEqual(view(b=>b.min.z<=-51),all.filter(([,z])=>z===-150));
  position.z += 100;
  assert.deepEqual(view(b=>b.min.z<=-51),[]);
  assert.deepEqual(view(()=>true),all);
});
