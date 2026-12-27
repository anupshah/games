import assert from 'node:assert/strict';
import test from 'node:test';
import { alarm, beats, lowAir, throb } from '../turtle/heartbeat.js';
import { Air } from '../turtle/air.js';

test('the heartbeat starts with the first warning and only gets quicker', () => {
  const air = new Air();
  while (!air.warning) air.advance(-1);
  assert.ok(Math.abs(air.level - lowAir) < 1e-6);
  assert.equal(beats[0].at, 0);
  for (let i = 1; i < beats.length; i++) assert.ok(beats[i].gap < beats[i - 1].gap);
  assert.ok(beats.at(-1).at < lowAir);
});

test('the panel never throbs more than three times in a second', () => {
  for (const {at} of beats) assert.ok(beats.filter(b => b.at >= at && b.at < at + 1).length <= 3);
});

test('the panel swells on each beat and moves steadily from orange to red', () => {
  assert.equal(alarm(lowAir), 0);
  assert.equal(alarm(0), 1);
  for (const {at, gap} of beats) if (at + gap < lowAir) {
    assert.ok(throb(lowAir - at) < .01);
    assert.ok(throb(lowAir - at - gap * .15) > .99);
  }
  let last = throb(lowAir);
  for (let left = lowAir; left > 0; left -= 1 / 120) {
    const now = throb(left);
    assert.ok(now >= 0 && now <= 1 && Math.abs(now - last) < .25);
    last = now;
  }
});
