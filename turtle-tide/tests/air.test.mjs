import assert from 'node:assert/strict';
import test from 'node:test';
import { Air } from '../air.js';
import { advance, drag, maxDepth, step, swimmer } from '../swim.js';

function tick(air, count, clearance = -2) {
  for (let i = 0; i < count; i++) air.advance(clearance);
}

function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} !== ${expected}`);
}

test('air starts at 30 seconds and drains at the fixed swim rate', () => {
  const air = new Air();
  assert.equal(air.level, 30);
  assert.equal(air.breathing, false);
  assert.equal(air.age, 0);
  assert.equal(air.warning, '');
  tick(air, 2399);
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
  tick(air, 3240);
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
  near(air.level, (30 + initial) / 2);
  tick(air, 50, .062);
  assert.ok(air.level < 30);
  air.advance(.062);
  assert.equal(air.level, 30);
  assert.equal(air.age, 1);
  tick(air, 120, .062);
  assert.equal(air.level, 30);
  assert.equal(air.age, 2);
});

test('small dips do not restart a breath, but a real submersion preserves a partial refill', () => {
  const air = new Air();
  tick(air, 2400);
  tick(air, 12, .062);
  tick(air, 6, -.025);
  assert.equal(air.age, .15);
  assert.equal(air.level, 10);
  for (let i = 0; i < 51; i++) air.advance(i % 2 ? .001 : -.025);
  assert.equal(air.level, 20);
  air.advance(-.1);
  assert.equal(air.breathing, false);
  assert.equal(air.age, 0);
  near(air.level, 20 - step);
  air.advance(-.01);
  assert.equal(air.breathing, false);
  const previous = air.level;
  tick(air, 18, .062);
  assert.equal(air.level, previous);
  tick(air, 102, .062);
  assert.equal(air.level, 30);
});

test('surfacing on the last tick wins over depletion', () => {
  const air = new Air();
  tick(air, 3599);
  assert.equal(air.level, step);
  air.advance(0);
  assert.equal(air.breathing, true);
  assert.equal(air.level, step);
  tick(air, 119, .062);
  assert.equal(air.level, 30);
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
    tick(air, (30 - remaining) / step);
    assert.equal(air.warning, warning);
    const budget = 436;
    tick(air, remaining / step - budget);
    near(air.level, budget * step);
    assert.ok(ascend(air, -1) <= budget);
    assert.equal(air.breathing, true);
    assert.ok(air.level > 0);
    tick(air, 120, .062);
    assert.equal(air.level, 30);
  }
});

test('a partial touch drag takes longer to reach air and can run out of time', () => {
  const [, partial] = drag(3, -29, 50);
  assert.equal(partial, -.5);
  const early = new Air();
  tick(early, 2400);
  assert.ok(ascend(early, partial) > 436);
  assert.equal(early.breathing, true);
  const late = new Air();
  tick(late, 2880);
  assert.equal(ascend(late, partial), 720);
  assert.equal(late.level, 0);
  assert.equal(late.breathing, false);
});
