import test from 'node:test';
import assert from 'node:assert/strict';
import { center, heading } from '../sea/outcrops.js';
import { drag } from '../turtle/steering.js';
import {
  advance, bodyHeight, cameraRise, depthLimit, turnRate,
  maxDepth, sandDepth, speed, step, swell, swimmer, waves
} from '../turtle/swim.js';

function run(body, seconds, x = 0, y = 0) {
  for (let i = 0; i < Math.round(seconds/step); i++) advance(body,x,y,step);
}

test('the shallows give way to blue without pulling the swimmer down', () => {
  const body = swimmer();
  const start = body.depth;
  run(body,5);
  assert.equal(sandDepth(-body.z),5.2);
  assert.ok(sandDepth(-body.z)-start > 3 && sandDepth(-body.z)-start < 4);
  run(body,7);
  assert.ok(sandDepth(-body.z) > 16);
  assert.equal(body.depth,start);
  assert.ok(Math.abs(-body.z-12*speed) < 1e-8);
});

test('diving eases to a stop above sand, follows the shelf and reaches the depth cap', () => {
  const body = swimmer();
  let first, second;
  for (let i=0; i<17/step; i++) {
    const before = body.depth;
    advance(body,0,1,step);
    assert.ok(body.depth >= before && body.depth <= depthLimit(-body.z));
    assert.ok(sandDepth(-body.z-1)-body.depth > .75);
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

test('small corrections and full circles keep forward speed and the chase yaw continuous', () => {
  for (const side of [-1,1]) {
    const body = swimmer(60,100,6);
    run(body,.1,side);
    assert.ok(Math.abs(body.heading-heading(60,6)-side*turnRate*.1)<1e-9);
    const {x,z,heading:start} = body;
    for (let i=0; i<12/step; i++) {
      const {yaw,x,z} = body;
      advance(body,side,0,step);
      assert.ok(Math.abs(body.yaw-yaw) <= turnRate*step+1e-10);
      assert.ok(Math.abs(body.heading-body.yaw)<.21);
      assert.ok(Math.abs(Math.hypot(body.x-x,body.z-z)-speed*step)<1e-10);
    }
    assert.ok(Math.abs(body.heading-start-side*4*Math.PI)<1e-9);
    assert.ok(Math.hypot(body.x-x,body.z-z)<1e-8);
    run(body,10);
    assert.ok(Math.abs(body.yaw-body.heading)<1e-9);
    assert.ok(Math.abs(body.x-x-34*Math.sin(start))<1e-8);
    assert.ok(Math.abs(body.z-z+34*Math.cos(start))<1e-8);
  }
});

test('returning from deep water follows the shelf back up even while trying to dive', () => {
  for (const input of [0,1]) {
    const body = swimmer(60,90,maxDepth,Math.PI);
    for (let i=0; i<30/step; i++) {
      const before = body.depth;
      advance(body,0,input,step);
      assert.ok(before >= body.depth && before-body.depth < (body.depth > 11 ? 5.6 : 3.15)*step);
      assert.ok(body.depth <= depthLimit(-body.z));
    }
    assert.equal(body.depth,depthLimit(0));
    assert.ok(body.z>40);
  }
});

test('a drag up and to the left dives and turns together', () => {
  const body = swimmer(80,-100,2,0);
  run(body,3,...drag(-55,-60,55));
  const held = body.depth;
  assert.ok(held>10.9 && held<maxDepth);
  assert.ok(Math.abs(body.heading+Math.PI)<1e-9);
  run(body,1);
  assert.ok(Math.abs(body.turn)<.002);
  assert.ok(Math.abs(body.heading+Math.PI)<1e-9);
  assert.equal(body.depth,held);
});

test('holding up always surfaces within four seconds, including diagonal turns', () => {
  for (const d of [0,20,30,45,90,105,130,210,330]) {
    for (const side of [-1,1]) {
      const body = swimmer(d,4.4*side,maxDepth);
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
        const camera = shell+cameraRise(-d,shell,rise);
        assert.ok(camera < trough-.1);
        assert.ok(camera > -sandDepth(d)+.3);
      }
    }
  }
});

test('the guide bends ahead without turning the camera on blind approaches', () => {
  for (const [start, side] of [[10, -1], [26, 1]]) {
    const body = swimmer(start*speed,side*4.4,10);
    const initial = body.yaw;
    run(body,3);
    assert.ok(Math.abs(body.yaw-initial) < 1e-9);
    assert.ok((heading(-body.z,22)-initial)*side < 0);
    run(body,2);
    assert.equal(body.yaw,initial);
  }
});

test('a full dive from air settles at 30 m and the last four metres of ascent ease off', () => {
  const body = swimmer(18*speed,0,0);
  assert.equal(swimmer(18*speed,0,40).depth,30);
  run(body,7.5,0,1);
  assert.ok(body.depth>29.9 && body.depth<30);
  run(body,.3,0,1);
  assert.equal(body.depth,30);
  let ticks = 0, previous = 9;
  while (body.depth && ticks < 4/step) {
    const before = body.depth;
    advance(body,0,-1,step);
    const rate = (before-body.depth)/step;
    assert.ok(rate>0 && rate<=previous+1e-9);
    if (before>=4) assert.ok(Math.abs(rate-9)<1e-9);
    if (before<.3) assert.ok(rate<3.3);
    previous = rate;
    ticks++;
  }
  assert.equal(body.depth,0);
  assert.ok(ticks*step<=3.64);
});

test('reverse a dive, release mid-climb and resume while turning away from the shelf', () => {
  for (const side of [-1,1]) {
    const body = swimmer(90,80,20,Math.PI);
    run(body,2,0,1);
    assert.ok(body.pitch<0 && body.depth>29);
    run(body,1,side,-1);
    assert.ok(body.pitch>0 && body.depth<21);
    const held = body.depth;
    run(body,2,side);
    assert.equal(body.depth,held);
    run(body,3,-side,-1);
    assert.equal(body.depth,0);
  }
});

test('a diagonal reversal reaches air within budget from either side of the pillar and shelf', () => {
  for (const [distance,x,bearing] of [[133.71,1,-90],[133.71,7,90],[61.2,0,180],[55,100,180]]) {
    for (const side of [-1,1]) {
      const body = swimmer(distance,x,maxDepth,bearing*Math.PI/180);
      assert.equal(body.depth,30);
      run(body,1.75,side,-1);
      run(body,1.89,-side,-1);
      assert.equal(body.depth,0);
    }
  }
});

test('no time passing changes nothing', () => {
  const body = swimmer(110, 0, 8), was = {...body};
  advance(body, 1, 1, 0);
  assert.deepEqual(body, was);
});
