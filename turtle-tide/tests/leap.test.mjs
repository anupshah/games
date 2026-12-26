import assert from 'node:assert/strict';
import test from 'node:test';
import { Leap, leaping } from '../leap.js';
import { advance, from, step, swimmer } from '../swim.js';

const start = values => Object.assign(swimmer(), {x: -220, z: -580, depth: 3, heading: 2, yaw: 2, speed: 4.3}, values);
function run(leap, body, seconds, values = {}, each = () => {}) {
  const heard = [];
  for (let t = 0; t < seconds; t += step) {
    advance(body, 0, 0, step);
    leap.advance(body, {quiet: true, air: 80, narrow: 1, ...values}, event => heard.push(event));
    each(leap.members[0]);
  }
  return heard;
}

test('it comes up well ahead, leaves the water once, falls back with a splash and swims off without coming near', () => {
  for (const speed of [3.4, 4.3]) for (let seed = 1; seed <= 6; seed++) {
    const leap = new Leap(seed, true), body = start({speed});
    let top = Infinity, near = Infinity, wide = 0, at = null;
    const heard = run(leap, body, 14, {}, m => {
      if (!m) return;
      if (m.depth < top) [top, at] = [m.depth, from(body, m)];
      if (m.clear > .02) near = Math.min(near, m.distance);
      wide = Math.max(wide, Math.abs(from(body, m).side));
      assert.ok(m.depth < 24 && Number.isFinite(m.pitch+m.roll+m.yaw));
    });
    assert.deepEqual(heard.slice(0, 2), ['breath', 'splash']);
    assert.ok(Math.abs(top+leaping.high) < .1, top);
    assert.ok(near > 17, near);
    assert.ok(at.ahead > 24 && Math.abs(at.side) < .35*at.ahead, JSON.stringify(at));
  }
});

test('on a wide screen the whole whale stays below the top row', () => {
  for (let seed = 1; seed <= 6; seed++) {
    const leap = new Leap(seed, true), body = start({depth: 2});
    let top = 0;
    run(leap, body, 14, {narrow: 0}, m => {
      // About 13 m from nose to tail.
      if (m && m.depth < 0) top = Math.max(top, (6.5*Math.abs(Math.sin(m.pitch))-m.depth+.8)/from(body, m).ahead);
    });
    assert.ok(top > .05 && top < .145, String(top));
  }
});

test('it moves smoothly, with no jump from one step to the next', () => {
  const leap = new Leap(2, true), body = start();
  let last = null;
  run(leap, body, 14, {}, m => {
    if (m && last) {
      assert.ok(Math.abs(m.depth-last.depth) < 10*step, `${last.depth} ${m.depth}`);
      assert.ok(Math.abs(m.pitch-last.pitch) < 3*step && Math.abs(m.roll-last.roll) < 3*step);
    }
    last = m && {...m};
  });
});

test('it comes a few times at most, and waits for quiet, air, open sea and a turtle near the surface', () => {
  let first = Infinity, count = 0;
  for (let seed = 1; seed <= 4; seed++) {
    const leap = new Leap(seed), body = start();
    let since = 0;
    for (let t = 0; t < 600; t += step) {
      leap.advance(body, {quiet: true, air: 80, narrow: 1});
      if (leap.leaps && !since) since = t;
    }
    first = Math.min(first, since);
    count += leap.leaps;
  }
  assert.ok(first >= leaping.first[0] && count <= 16, `${first} ${count}`);
  for (const [values, place] of [[{quiet: false}], [{turn: false}], [{air: 40}], [{}, {depth: 12}], [{}, {x: 0, z: -20, depth: 1.5, heading: 0, yaw: 0}]]) {
    const leap = new Leap(3, true), body = start(place);
    for (let t = 0; t < 20; t += step) leap.advance(body, {quiet: true, air: 80, narrow: 1, ...values});
    assert.equal(leap.leaps, 0);
  }
});

test('with reduced motion only its back comes up', () => {
  const leap = new Leap(1, true), body = start();
  let top = Infinity, turned = 0;
  run(leap, body, 14, {calm: true}, m => { if (m) [top, turned] = [Math.min(top, m.depth), Math.max(turned, Math.abs(m.roll))]; });
  assert.ok(top > .5 && turned < .05, `${top} ${turned}`);
});
