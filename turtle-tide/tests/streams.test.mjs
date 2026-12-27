import assert from 'node:assert/strict';
import test from 'node:test';
import { eachBubble, passing, streamsNear } from '../sea/streams.js';
import { openWater } from '../turtle/swim.js';

const at = (x, z, depth = 3, heading = 0) => ({x, z, depth, heading});

test('streams stay put, stand clear of the reef and are not everywhere', () => {
  const seen = new Map();
  let crowded = 0;
  for (let x = -600; x <= 600; x += 40) for (let z = -900; z <= 500; z += 40) {
    let close = 0;
    for (const s of streamsNear(at(x, z))) {
      const known = seen.get(s.id);
      if (known) assert.deepEqual(s, known);
      seen.set(s.id, s);
      assert.ok(openWater({...s, depth: 0}), s.id);
      if (Math.hypot(s.x - x, s.z - z) < 40) close++;
    }
    crowded = Math.max(crowded, close);
  }
  assert.ok(seen.size > 50);
  assert.ok(crowded <= 4);
});

test('a stream is heard on the side it is on and fades with distance', () => {
  const [first] = streamsNear(at(0, -30));
  const left = passing(at(first.x + 3, first.z));
  const right = passing(at(first.x - 3, first.z));
  assert.ok(left.side < -.9 && right.side > .9);
  assert.ok(passing(at(first.x + 3, first.z, 3, Math.PI)).side > .9);
  assert.ok(left.near > passing(at(first.x + 6, first.z)).near);
  assert.equal(passing(at(first.x + 12, first.z)).near, 0);
});

test('bubbles only move up, slowly, and stay under the surface', () => {
  const swim = at(0, -30), read = time => {
    const all = [];
    eachBubble(swim, time, (x, y, z, size, alpha) => all.push({y, size, alpha}));
    return all;
  };
  const before = read(10), after = read(10.01);
  assert.ok(before.length > 10 && before.length <= 180);
  for (const b of before) {
    assert.ok(b.alpha >= 0 && b.alpha <= 1 && (b.y < 0 || !b.alpha));
    const same = after.find(a => a.size === b.size);
    if (same) assert.ok(same.y > b.y && same.y - b.y < .02);
  }
});
