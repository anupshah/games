import test from 'node:test';
import assert from 'node:assert/strict';
import {nextCrossing, travel, step, strideTime, scale, touchesDeer} from '../deer-motion.js';

test('crossings stay on the open stretch and skip at least two laps', () => {
  let previous = 0;
  for (let i=0; i<100; i++) {
    const at = nextCrossing(previous);
    assert.ok(at%96 >= 88 && at%96 <= 94);
    if (previous) assert.ok(at-previous >= 282);
    previous = at;
  }
});

test('planted hooves hold their ground through braking and acceleration', () => {
  assert.equal(travel(-2.8),travel(-2.1));
  for (const phase of [0,.21,.5,.71]) {
    for (let cycle=-6; cycle<2; cycle++) {
      const start = (cycle-phase+.01)*strideTime;
      const print = t => travel(t)+scale*step(t,phase).reach;
      assert.ok(Math.abs(print(start)-print(start+.54*strideTime)) < 1e-10);
    }
  }
});

test('both outside lanes and a centered jump are safe at either speed', () => {
  for (const speed of [9,13.5]) {
    for (const direction of [-1,1]) {
      for (let i=-10; i<=10; i++) {
        const t = i/100;
        const hit = (x,y) => touchesDeer(-t*speed,x*direction-travel(t),y);
        assert.equal(hit(0,0),Math.abs(t*speed)<=.62);
        assert.ok(!hit(-2.6,0) && !hit(2.6,0));
        for (const lead of [.34,.43,.53]) {
          const u = t+lead;
          assert.ok(!hit(0,9.4*u-11*u*u));
        }
      }
    }
  }
});
