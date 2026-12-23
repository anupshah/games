import assert from 'node:assert/strict';
import test from 'node:test';
import { compass, showing } from '../compass.js';

// Just enough of a page, which counts every change to it.
function page() {
  const seen = {changes: 0}, noted = () => new Proxy({}, {set(all, key, value) { seen.changes++; all[key] = value; return true; }});
  const slider = {style: noted()}, element = {style: noted(), dataset: noted(), querySelector: () => slider};
  globalThis.document = {getElementById: () => element};
  const draw = compass(), at = () => parseFloat(slider.style.translate), alpha = () => element.style.visibility === 'visible' ? Number(element.style.opacity) : 0;
  const show = (angle, seconds = .05, shown = true) => {
    for (let t = 0; t < seconds; t += .05) draw({shown, angle}, .05);
  };
  return {seen, at, alpha, show, facing: () => element.dataset.facing};
}

test('the picture is in the middle and lights up when the turtle faces the shallows', () => {
  const {show, at, alpha, facing} = page();
  show(0, 1);
  assert.deepEqual([at(), alpha(), facing()], [0, 1, true]);
  show(-40);
  assert.ok(at() < -10 && facing() === '');
  show(40);
  assert.ok(at() > 10);
  for (const angle of [showing.spread, 140, 180, 210]) {
    show(angle);
    assert.equal(at(), 50);
  }
});

test('it fades out before it changes ends, and never slides across to the other side', () => {
  const {show, at, alpha} = page();
  show(200, 1);
  let last = at(), least = 1;
  for (let i = 0; i < 40; i++) {
    show(-150);
    least = Math.min(least, alpha());
    if (at() !== last) assert.ok(last === 50 && at() === -50 && alpha() < .2);
    last = at();
  }
  assert.deepEqual([last, alpha(), least], [-50, 1, 0]);
});

test('nothing on the page changes while it’s hidden or while the turtle swims straight', () => {
  const {show, seen, alpha} = page();
  show(0, 1, false);
  assert.equal(alpha(), 0);
  const hidden = seen.changes;
  show(60, 1, false);
  assert.equal(seen.changes, hidden);
  show(30, 1);
  const steady = seen.changes;
  show(30, 5);
  assert.equal(seen.changes, steady);
  show(30, .3, false);
  assert.equal(alpha(), 0);
});
