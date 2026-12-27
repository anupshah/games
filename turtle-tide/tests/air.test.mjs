import assert from 'node:assert/strict';
import test from 'node:test';
import { Air, capacity } from '../turtle/air.js';
import { drag } from '../turtle/steering.js';
import { advance, maxDepth, step, swimmer } from '../turtle/swim.js';

function tick(air, count, clearance = -2) {
  for (let i = 0; i < count; i++) air.advance(clearance);
}

// Drain to a reserve in seconds.
function drain(air, left) {
  tick(air, Math.round((capacity - left) / step));
}

function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} !== ${expected}`);
}

test('air starts full and drains at the fixed swim rate', () => {
  const air = new Air();
  assert.equal(air.level, capacity);
  assert.equal(air.breathing, false);
  assert.equal(air.age, 0);
  assert.equal(air.warning, '');
  tick(air, Math.round((capacity-10)/step)-1);
  near(air.level, 10 + step);
  assert.equal(air.warning, '');
  air.advance(-2);
  assert.equal(air.level, 10);
  assert.equal(air.warning, 'up');
  tick(air, 479);
  near(air.level, 6 + step);
  assert.equal(air.warning, 'up');
  air.advance(-2);
  assert.equal(air.level, 6);
  assert.equal(air.warning, 'urgent');
  tick(air, 719);
  assert.equal(air.level, step);
  air.advance(-2);
  assert.equal(air.level, 0);
  assert.equal(air.warning, 'urgent');
  tick(air, 1000, .062);
  assert.equal(air.level, 0);
  assert.equal(air.breathing, false);
});

test('a breath starts at the surface, exhales briefly and fills by one second', () => {
  const air = new Air();
  drain(air, 3);
  assert.equal(air.level, 3);
  air.advance(-.015);
  assert.equal(air.breathing, false);
  const initial = air.level;
  tick(air, 18, 0);
  assert.equal(air.breathing, true);
  assert.equal(air.age, .15);
  assert.equal(air.level, initial);
  assert.equal(air.warning, '');
  tick(air, 51, .062);
  near(air.level, (capacity + initial) / 2);
  tick(air, 50, .062);
  assert.ok(air.level < capacity);
  air.advance(.062);
  assert.equal(air.level, capacity);
  assert.equal(air.age, 1);
  tick(air, 120, .062);
  assert.equal(air.level, capacity);
  assert.equal(air.age, 2);
});

test('small dips do not restart a breath, but a real submersion preserves a partial refill', () => {
  const air = new Air();
  drain(air, 10);
  tick(air, 12, .062);
  tick(air, 6, -.025);
  assert.equal(air.age, .15);
  assert.equal(air.level, 10);
  for (let i = 0; i < 51; i++) air.advance(i % 2 ? .001 : -.025);
  near(air.level, (capacity+10)/2);
  air.advance(-.1);
  assert.equal(air.breathing, false);
  assert.equal(air.age, 0);
  near(air.level, (capacity+10)/2 - step);
  air.advance(-.01);
  assert.equal(air.breathing, false);
  const previous = air.level;
  tick(air, 18, .062);
  assert.equal(air.level, previous);
  tick(air, 102, .062);
  assert.equal(air.level, capacity);
});

test('surfacing on the last tick wins over depletion', () => {
  const air = new Air();
  drain(air, step);
  assert.equal(air.level, step);
  air.advance(0);
  assert.equal(air.breathing, true);
  assert.equal(air.level, step);
  tick(air, 119, .062);
  assert.equal(air.level, capacity);
});

// Use depth zero as the conservative contact point. The posed nostrils
// actually clear the swell before then during ascent.
function ascend(air, vertical) {
  const body = swimmer(110, 80, maxDepth);
  let ticks = 0;
  while (body.depth > 0 && air.level > 0) {
    advance(body, ticks < 210 ? 1 : -1, vertical, step);
    air.advance(body.depth === 0 ? .062 : -body.depth);
    ticks++;
  }
  return ticks;
}

test('the 10s and 6s warnings allow the 3.64s full-depth ascent plus reaction time', () => {
  for (const [warning, remaining] of [['up', 10], ['urgent', 6]]) {
    const air = new Air();
    drain(air, remaining);
    assert.equal(air.warning, warning);
    const budget = 436;
    tick(air, remaining / step - budget);
    near(air.level, budget * step);
    assert.ok(ascend(air, -1) <= budget);
    assert.equal(air.breathing, true);
    assert.ok(air.level > 0);
    tick(air, 120, .062);
    assert.equal(air.level, capacity);
  }
});

test('a partial touch drag takes longer to reach air and can run out of time', () => {
  const [, partial] = drag(3, 30, 55);
  assert.equal(partial, -.5);
  const early = new Air();
  drain(early, 10);
  assert.ok(ascend(early, partial) > 436);
  assert.equal(early.breathing, true);
  const late = new Air();
  drain(late, 6);
  assert.equal(ascend(late, partial), 720);
  assert.equal(late.level, 0);
  assert.equal(late.breathing, false);
});

test('a bag’s extra drain never takes the last part of a step below nothing', () => {
  // Leaving the surface part way through a breath can leave part of a step.
  for (let n = 20; n < 60; n++) {
    const air = new Air(1);
    tick(air, n, 0);
    while (air.level) {
      air.advance(-2);
      air.drain();
      assert.ok(air.level >= 0, `${n}: ${air.level}`);
    }
  }
});

test('a turtle with rings holds more, fills up to that, and is warned at the same seconds left', () => {
  for (const more of [0, 7.5, 15]) {
    const full = capacity + more, air = new Air(full, full);
    assert.deepEqual([air.level, air.full], [full, full]);
    for (const [left, warning] of [[10 + step, ''], [10, 'up'], [6 + step, 'up'], [6, 'urgent']]) {
      tick(air, Math.round((air.level - left) / step));
      near(air.level, left);
      assert.equal(air.warning, warning);
    }
    tick(air, Math.round(1 / step), .01);
    near(air.level, full);
  }
});

test('growing adds the same seconds to what is left, also in the middle of a breath', () => {
  const air = new Air(40);
  air.grow(capacity + 5);
  near(air.level, 45);
  air.grow(capacity + 5);
  air.grow(capacity);
  near(air.level, 45);
  near(air.full, capacity + 5);
  tick(air, Math.round(.5 / step), .01);
  const {level} = air;
  air.grow(capacity + 8);
  air.advance(.01);
  assert.ok(air.level > level);
  tick(air, Math.round(.5 / step), .01);
  near(air.level, capacity + 8);
  // One that has run out stays out.
  const empty = new Air(0);
  empty.grow(capacity + 5);
  assert.equal(empty.level, 0);
});
