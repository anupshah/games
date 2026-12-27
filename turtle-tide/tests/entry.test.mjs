import assert from 'node:assert/strict';
import test from 'node:test';
import { Shoal } from '../life/fish.js';
import { advance, ascend, plunge, startDepth, step, swimmer } from '../turtle/swim.js';

function dive(body, seconds, vertical = 0, each = () => {}) {
  let entering = true, finished;
  for (let i = 0; i < Math.round(seconds/step); i++) {
    const entry = entering ? plunge(body,vertical) : undefined;
    if (entering && entry === undefined) finished = i*step;
    entering = entry !== undefined;
    advance(body,0,entry ?? vertical,step);
    each((i+1)*step);
  }
  return finished;
}
function surfaced() {
  const body = swimmer();
  ascend(body,0);
  return body;
}

test('the countdown is a smooth rise and one whole breath, ending at the surface', () => {
  const body = swimmer(), {x, z, pitch} = body, ages = [];
  assert.equal(ascend(body,3),0);
  assert.equal(body.depth,startDepth);
  assert.equal(body.pitch,pitch);
  for (let t = 3-step; t > 0; t -= step) {
    const {depth, pitch} = body, age = ascend(body,t);
    assert.ok(body.depth <= depth && depth-body.depth < 2*step);
    assert.ok(Math.abs(body.pitch-pitch) < 1.2*step);
    if (age) assert.equal(body.depth,0);
    if (age && age < 1) ages.push(age);
  }
  assert.ok(ages[0] < .02 && ages.at(-1) > .98);
  assert.equal(ascend(body,0),1);
  assert.deepEqual([body.x,body.z,body.depth],[x,z,0]);
});

test('the dive leaves the surface on the first step and settles at the starting depth', () => {
  const body = surfaced();
  let depth = 0, pitch = body.pitch;
  const finished = dive(body,2,0,time => {
    if (time === step) assert.ok(body.depth > 0);
    assert.ok(body.depth >= depth && body.depth-depth < 3.6*step);
    assert.ok(Math.abs(body.pitch-pitch) < 6*step);
    ({depth, pitch} = body);
  });
  assert.ok(finished > .5 && finished < 1.2);
  assert.ok(Math.abs(body.depth-startDepth) < .011);
  assert.ok(Math.abs(body.pitch) < .01);
});

test('the opening fish are the same as from a level start', () => {
  function caught(body, move) {
    const fish = new Shoal(), ids = [];
    move(body,time => fish.advance(body,time,f => ids.push(f.id)));
    return ids;
  }
  const level = caught(swimmer(),(body,each) => {
    for (let i = 0; i < 6/step; i++) {
      advance(body,0,0,step);
      each((i+1)*step);
    }
  });
  assert.ok(level.length > 0);
  assert.deepEqual(caught(surfaced(),(body,each) => dive(body,6,0,each)),level);
});

test('the player can take over the dive in either direction', () => {
  const deeper = surfaced(), up = surfaced();
  dive(deeper,1.5,1);
  assert.ok(deeper.depth > 3);
  assert.equal(dive(up,1,-1),0);
  assert.equal(up.depth,0);
});
