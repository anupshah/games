import assert from 'node:assert/strict';
import test from 'node:test';
import { FlyingFish, flyer, flying, heightAt } from '../life/flying-fish.js';
import { from, step } from '../turtle/swim.js';

const open = () => ({x: -40, z: -290, depth: 2, heading: 0, yaw: 0, speed: 3.6, turn: 0});
function dive(shoal, body, seconds, {quiet = true, ...rest} = {}, each = () => {}, on) {
  for (let i = 0; i < seconds/step; i++) {
    body.x += Math.sin(body.heading)*body.speed*step;
    body.z -= Math.cos(body.heading)*body.speed*step;
    shoal.advance(body, {quiet: typeof quiet === 'function' ? quiet(i*step) : quiet, narrow: 1, ...rest}, on);
    each(i*step);
  }
}

test('they leave the water in front of the turtle, glide and go back in', () => {
  for (let seed = 1; seed < 9; seed++) {
    const shoal = new FlyingFish(seed, true), body = open();
    let out = 0, into = 0, seen = 0, first, nearest = 99;
    const was = new Map();
    dive(shoal, body, 14, {}, time => {
      const up = shoal.members.filter(f => f.up);
      if (up.length) first ??= time;
      seen = Math.max(seen, up.filter(f => { const p = from(body, f); return p.ahead > 6 && p.ahead < 24 && Math.abs(p.side) < .38*p.ahead; }).length);
      for (const f of shoal.members) {
        nearest = Math.min(nearest, f.distance);
        const last = was.get(f);
        if (last) assert.ok(Math.hypot(f.x-last.x, f.z-last.z, f.depth-last.depth) < .11, 'it jumped');
        else assert.ok(Math.abs(Math.atan2(from(body, f).side, from(body, f).ahead)) > .95, 'it began in view');
        was.set(f, {...f});
        assert.ok(f.depth > -2 && f.depth < 1.8);
      }
    }, f => f.depth < 0 ? out++ : into++);
    assert.ok(out >= flying.many && out === into, `${out} out and ${into} in`);
    assert.ok(seen >= 6, `${seen} in the air at once in an upright view`);
    assert.ok(first < 5, `the first after ${first} s`);
    assert.ok(nearest > 3.5, `one came within ${nearest} m`);
  }
});

test('they only come in the open sea, near the surface, when nothing else is going on', () => {
  for (const [change, rest] of [[{}, {quiet: false}], [{depth: 12}, {}], [{}, {air: 20}], [{x: 45, z: -20, speed: 0}, {}]]) {
    const shoal = new FlyingFish(3, true);
    dive(shoal, {...open(), ...change}, 8, rest);
    assert.equal(shoal.shoals, 0);
  }
});

test('no more leave the water once something else starts', () => {
  const shoal = new FlyingFish(2, true);
  let late = 0, now = 0;
  dive(shoal, open(), 12, {quiet: t => t < 3}, t => { now = t; }, f => { if (f.depth < 0 && now > 3+flying.runs) late++; });
  assert.equal(shoal.shoals, 1);
  assert.equal(late, 0);
});

test('a shoal goes out of sight, and another comes later in the dive', () => {
  const shoal = new FlyingFish(5), body = open();
  let begun;
  dive(shoal, body, 100, {}, t => { if (shoal.shoals) begun ??= t; if (shoal.members.length === 0) body.z = -290; });
  assert.ok(begun >= flying.first[0] && begun < flying.first[1]+2);
  assert.equal(shoal.members.length, 0);
  dive(shoal, body, 150, {}, () => { if (shoal.members.length === 0) body.z = -290; });
  assert.ok(shoal.shoals >= 2);
});

test('a height never jumps, and none looks like a gold fish', () => {
  const fish = {under: 1.2, flights: [{at: 2, lasts: 2, high: 1}, {at: 4.8, lasts: 2.4, high: .8}]};
  for (let t = 0; t < 10; t += .01) assert.ok(Math.abs(heightAt(fish, t+.01)-heightAt(fish, t)) < .035, `at ${t}`);
  for (const [r, , b] of flyer.colours) assert.ok(b > r);
});
