import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { carrying } from '../current.js';
import { fastest } from '../energy.js';
import { sandHeight } from '../swim.js';

// The only Three.js object constructed on import is the bleaching uniform.
registerHooks({
  resolve(name,context,next) {
    return name==='three' ? {url:'data:text/javascript,export class Vector4 {}',shortCircuit:true} : next(name,context);
  }
});
const { moveSand } = await import('../reef.js');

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

