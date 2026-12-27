import assert from 'node:assert/strict';
import test from 'node:test';
import { compass } from '../screen/compass.js';
import { Homeward, homing } from '../dive/homeward.js';
import { turned } from '../sea/sand.js';
import { advance, step, swimmer } from '../turtle/swim.js';

const degrees = Math.PI/180, apart = (a, b) => turned((a-b)*degrees)/degrees;

// Just enough of a page, which counts every change to it.
function page() {
  const seen = {changes: 0}, noted = extra => new Proxy(extra, {set(all, key, value) { seen.changes++; all[key] = value; return true; }});
  const style = noted({setProperty(name, value) { style[name] = value; }}), element = {style, dataset: noted({})};
  globalThis.document = {getElementById: () => element};
  const draw = compass(), at = () => parseFloat(style['--turn']), alpha = () => style.visibility === 'visible' ? Number(style.opacity) : 0;
  const show = (angle, seconds = .05, shown = true) => {
    for (let t = 0; t < seconds; t += .05) draw({shown, angle}, .05);
  };
  return {seen, at, alpha, show, draw, facing: () => element.dataset.facing};
}

test('the beach is as far round the dial as it is from the way the turtle faces', () => {
  const {show, at, alpha, facing} = page();
  show(0, 1);
  assert.deepEqual([at(), alpha(), facing()], [0, 1, true]);
  for (const angle of [-40, 90, -90, 179, -179]) {
    show(angle);
    assert.deepEqual([at(), alpha(), facing()], [angle, 1, '']);
  }
});

test('a turn of any size moves the beach round by the same amount, both ways, with no jump or fade', () => {
  for (const way of [1, -1]) for (const from of [0, 45, 180, 300]) {
    const {draw, at, alpha} = page(), home = new Homeward(), body = {x: 40, z: -300, yaw: from*degrees};
    const face = by => {
      body.yaw = (from+by)*degrees;
      home.advance(body, true);
      draw(home, .05);
      return at();
    };
    for (let t = 0; t < homing.calm+1; t += step) { home.advance(body, true); draw(home, step); }
    const start = face(0);
    let last = start, round = 0;
    for (let by = 3; by <= 360; by += 3) {
      const now = face(way*by), moved = apart(now, last);
      // Turning right brings something on the right towards the top, which is to the left.
      assert.ok(Math.abs(moved+way*3) < .11, `${from} ${way*by} moved ${moved}`);
      assert.equal(alpha(), 1);
      round += moved;
      if ([90, 180, 270].includes(by)) assert.ok(Math.abs(round+way*by) < .11, `${from} ${way*by} is ${round}`);
      last = now;
    }
    assert.ok(Math.abs(round+way*360) < .11 && Math.abs(apart(last, start)) < .11);
  }
});

test('steering right brings a beach on the right to the top, and the dial keeps up with the screen', () => {
  const {draw, at} = page(), home = new Homeward(), body = Object.assign(swimmer(), {x: 80, z: -420, depth: 9, heading: Math.PI/2, yaw: Math.PI/2, speed: 4});
  for (let t = 0; t < homing.calm+1; t += step) { home.advance(body, true); draw(home, step); }
  assert.equal(at(), 90);
  let last = 90;
  for (let t = 0; t < 1.6; t += step) {
    advance(body, at() > 1 ? 1 : 0, 0, step);
    home.advance(body, true);
    draw(home, step);
    assert.ok(at() <= last && last-at() < 5);
    assert.ok(Math.abs(apart(at(), 180-body.yaw/degrees)) < .06);
    last = at();
  }
  assert.ok(last < 15);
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
