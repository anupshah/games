import test from 'node:test';
import assert from 'node:assert/strict';
import { GoldenRun } from '../state.js';

test('gold eases in and out over 30 seconds of running, then waits before another offer', () => {
  const gold = new GoldenRun();
  assert.equal(gold.offer(), false);
  gold.advance(8);
  assert.equal(gold.offer(), true);
  gold.collect();
  assert.equal(gold.pace, 1);
  assert.equal(gold.windup, 3);
  gold.advance(2.5);
  assert.equal(gold.left, 0);
  assert.equal(gold.pickupSize(), 1);
  assert.equal(gold.offer(), false);
  gold.advance(.5);
  assert.equal(gold.left, 30);
  gold.advance(.5);
  assert.equal(gold.pace, 1.5);
  for (let i = 0; i < 24.5*60; i++) gold.advance(1/60);
  assert.equal(gold.pace, 2);
  gold.advance(2.5);
  assert.equal(gold.offer(), false);
  assert.ok(Math.abs(gold.pace - 1.5) < 1e-9);
  gold.advance(2.5);
  assert.equal(gold.left, 0);
  assert.equal(gold.pace, 1);
  gold.advance(23);
  assert.equal(gold.offer(), false);
  gold.advance(17);
  assert.equal(gold.offer(), true);
});

test('pickup values are single carrots outside gold and whole bunches during gold', t => {
  const gold = new GoldenRun();
  assert.equal(gold.pickupSize(), 1);
  gold.collect();
  gold.advance(3);
  for (const [roll, count] of [[0,2], [.5,3], [.999,5]]) {
    t.mock.method(Math, 'random', () => roll);
    assert.equal(gold.pickupSize(), count);
    t.mock.restoreAll();
  }
  gold.advance(30);
  assert.equal(gold.pickupSize(), 1);
});

test('preview offers gold immediately, avoids stacking and resets on replay', () => {
  const gold = new GoldenRun(true);
  assert.ok(gold.offer());
  assert.ok(!gold.offer());
  gold.collect();
  gold.advance(20);
  assert.equal(gold.pace, 2);
  assert.ok(!gold.offer());
  gold.reset();
  assert.equal(gold.left, 0);
  assert.ok(gold.offer());
});
