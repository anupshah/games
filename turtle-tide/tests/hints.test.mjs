import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { Hints, least } from '../hints.js';

test('one line shows at a time, the most important first', () => {
  const hints = new Hints();
  hints.say('guide', 'Follow');
  hints.advance(.1);
  assert.deepEqual([hints.text, hints.from], ['Follow', 'guide']);
  hints.say('danger', 'Jellyfish');
  hints.advance(.1);
  assert.deepEqual([hints.text, hints.from], ['Jellyfish', 'danger']);
  hints.say('treat', 'Boost');
  hints.advance(least+.1);
  assert.equal(hints.text, 'Jellyfish');
  hints.say('danger', '');
  hints.advance(.1);
  assert.equal(hints.text, 'Boost');
});

test('a line stays long enough to see, unless something more important or urgent comes', () => {
  const hints = new Hints();
  hints.say('guide', 'Follow');
  hints.advance(.1);
  hints.say('guide', '');
  hints.advance(least-.2);
  assert.equal(hints.text, 'Follow');
  hints.advance(.3);
  assert.equal(hints.text, '');
  hints.say('guide', 'Follow');
  hints.advance(.1);
  hints.advance(.01, true);
  assert.deepEqual([hints.text, hints.from], ['', '']);
  // It comes back once the warning is over.
  hints.advance(.01);
  assert.equal(hints.text, 'Follow');
});

// A camera 3 m behind the turtle, and just enough of a page.
registerHooks({resolve: (name, context, next) => name !== 'three' ? next(name, context) : {shortCircuit: true, url: 'data:text/javascript,'+encodeURIComponent(`
  export class Vector3 { set(x,y,z) { return Object.assign(this,{x,y,z}); } applyMatrix4(move) { return this.set(...move(this)); } }`)}});
const {arrow} = await import('../arrow.js');
function bubble() {
  const element = {style: {}, dataset: {}, clientWidth: 56}, box = bottom => ({getBoundingClientRect: () => ({bottom})});
  globalThis.document = {getElementById: id => id === 'guide' ? element : box(150), querySelector: () => box(98)};
  Object.assign(globalThis, {innerWidth: 390, innerHeight: 844});
  const draw = arrow({matrixWorldInverse: ({x, y, z}) => [x, y-.6, z-3], projectionMatrix: {elements: [0, 0, 0, 0, 0, 1.2]}});
  const swim = {x: 0, z: 0, yaw: 0, pitch: 0};
  const run = (way, fish = [], seconds = .5, clear = true) => {
    for (let i = 0; i < seconds*60; i++) draw(way, clear, swim, 0, fish, 0, 1/60);
    return {alpha: Number(element.style.opacity), way: element.dataset.way, x: parseFloat(element.style.translate)};
  };
  return run;
}
// `at` makes a fish that keeps still, beside the turtle.
const beside = side => ({id: side, x: side*1.4, z: 0, depth: 0, phase: 0, at: () => ({x: side*1.4, y: 0, z: 0})});

test('the arrow still shows with fish on both sides, and keeps to a clear side when there is one', () => {
  const run = bubble();
  assert.ok(run('right').x > 195);
  assert.equal(run('right', [beside(1), beside(-1)], 3).alpha, 1);
  assert.ok(run('right', [beside(1)], 2).x < 195);
  assert.equal(run('up', [beside(-1)], .5).alpha, 1);
  assert.ok(run('up', [beside(-1)], 2).x > 195);
});

test('it turns at once, fades away, and goes at once for a warning', () => {
  const run = bubble();
  run('left');
  assert.deepEqual([run('down', [], .02).way, run('down', [], .02).alpha], ['down', 1]);
  assert.equal(run('ahead', [], .02).way, 'ahead');
  const fading = run('', [], .1);
  assert.ok(fading.alpha > 0 && fading.alpha < 1 && fading.way === 'ahead');
  assert.equal(run('', [], .2).alpha, 0);
  run('up');
  assert.equal(run('up', [], .02, false).alpha, 0);
});
