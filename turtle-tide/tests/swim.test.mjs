import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advance, bodyHeight, cameraRise, center, depthLimit, drag, edge, heading,
  maxDepth, sandDepth, speed, step, swell, swimmer, waves
} from '../swim.js';

function run(body, seconds, x = 0, y = 0) {
  for (let i = 0; i < Math.round(seconds/step); i++) advance(body,x,y,step);
}

test('the shallows give way to blue without pulling the swimmer down', () => {
  const body = swimmer();
  const start = body.depth;
  run(body,5);
  assert.equal(sandDepth(body.distance),5.2);
  assert.ok(sandDepth(body.distance)-start > 3 && sandDepth(body.distance)-start < 4);
  run(body,7);
  assert.ok(sandDepth(body.distance) > 16);
  assert.equal(body.depth,start);
  assert.ok(Math.abs(body.distance-12*speed) < 1e-8);
});

test('diving eases to a stop above sand, follows the shelf and reaches the depth cap', () => {
  const body = swimmer();
  let first, second;
  for (let i=0; i<14/step; i++) {
    const before = body.depth;
    advance(body,0,1,step);
    assert.ok(body.depth >= before && body.depth <= depthLimit(body.distance));
    assert.ok(sandDepth(body.distance-1)-body.depth > .75);
    if (i===0) first = body.depth-before;
    if (i===120) second = body.depth-before;
    if (i===600) assert.ok(Math.abs(body.depth-4.44)<1e-6);
  }
  assert.ok(second > 0 && second < first);
  assert.equal(body.depth,maxDepth);
});

test('continuous left and right arcs join straight approaches and the repeating route', () => {
  assert.equal(heading(44,6),0);
  assert.ok(heading(44,22)>0);
  assert.ok(heading(98,22)<heading(98,6));
  assert.ok(heading(80)>.4 && heading(140)<-.4);
  for (let d=0; d<500; d+=.1) {
    assert.ok(Math.abs(center(d+.1)-center(d)) < .047);
    assert.ok(Math.abs(heading(d+.1)-heading(d)) < .004);
    if (d>=75) assert.ok(Math.abs(center(d+216)-center(d))<1e-8);
  }
});

test('the original passage preserves released offset and depth through bends, including both outer edges', () => {
  for (const x of [-edge,-2,0,2,edge]) {
    const body = swimmer(41,x,8,false);
    let previous = body.yaw;
    for (let i=0; i<90/step; i++) {
      advance(body,0,0,step);
      assert.equal(body.offset,x);
      assert.equal(body.depth,8);
      assert.ok(Math.abs(body.yaw-previous) < .002);
      previous = body.yaw;
    }
  }
});

test('relative drag supports proportional diagonals, dead zone and full reach', () => {
  assert.deepEqual(drag(3,0,50),[0,0]);
  assert.deepEqual(drag(-29,54,50),[-.5,1]);
  const body = swimmer(80);
  run(body,4,...drag(100,80,50));
  assert.equal(body.depth,maxDepth);
  assert.equal(body.offset,edge);
  run(body,1);
  assert.ok(Math.abs(body.turn)<.002);
  assert.equal(body.offset,edge);
  assert.equal(body.depth,maxDepth);
});

test('holding up always surfaces within four seconds, even steering into the edge', () => {
  for (const d of [0,20,30,45,90,105,130,210,330]) {
    for (const side of [-1,1]) {
      const body = swimmer(d,edge*side,maxDepth);
      run(body,4,side,-1);
      assert.equal(body.depth,0);
      assert.ok(body.pitch>.26);
      run(body,2);
      assert.equal(body.depth,0);
    }
  }
});

test('surfacing tracks the local swell and leaves the chase and look-up cameras submerged', () => {
  const trough = -waves.reduce((sum,[amplitude])=>sum+amplitude,0);
  for (let d=0; d<150; d+=.25) {
    const t = d/speed;
    const nose = {x:center(d),y:.3+.05*Math.sin(t),z:-d-.88};
    const y = bodyHeight(0,t,nose);
    assert.ok(y+nose.y > swell(nose.x,nose.z,t)+.05);
    for (const depth of [0,1.65,depthLimit(d)]) {
      const shell = bodyHeight(depth,t,nose);
      for (const rise of [-.8,1.4]) {
        const camera = shell+cameraRise(d,shell,rise);
        assert.ok(camera < trough-.1);
        assert.ok(camera > -sandDepth(d-4)+.3);
      }
    }
  }
});

test('blind approaches stop before the camera turns, with the next arc in sight', () => {
  for (const [start, side] of [[10, -1], [26, 1]]) {
    const body = swimmer(start*speed,side*edge,10);
    const initial = body.yaw;
    // Allow one extra step for rounding at the hold boundary.
    run(body,3+step);
    assert.ok(Math.abs(body.yaw-initial) < 1e-9);
    assert.ok((heading(body.distance,22)-initial)*side < 0);
    run(body,2);
    assert.ok((body.yaw-initial)*side < -.04);
  }
});
