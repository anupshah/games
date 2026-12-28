import assert from 'node:assert/strict';
import test from 'node:test';
import { AfterDark, combs, fireflies, torches } from '../life/after-dark.js';
import { preferences } from '../dive/preferences.js';
import { all, filled } from '../screen/book.js';
import { bottom, clearOfRock, sandDepth } from '../turtle/swim.js';

const turtle = (x, z, depth, heading = 0) => ({x, z, depth, heading, yaw: heading});
const apart = (a, b) => Math.hypot(a.x-b.x, a.z-b.z, a.depth-b.depth);
// Let some time go by with the turtle in one place.
function wait(dark, swim, seconds, from = 0, options) {
  for (let t = 0; t <= seconds; t += 1/30) dark.advance(swim, from+t, options);
  return from+seconds;
}
// The first comb jellies out from the beach.
function findCombs(seed) {
  for (let i = 0; i < 60; i++) {
    const dark = new AfterDark(seed), swim = turtle(((i % 5)-2)*30, -110-30*Math.floor(i/5), 5);
    wait(dark, swim, 2);
    if (dark.jellies.length) return {dark, swim};
  }
  assert.fail('no comb jellies');
}

test('nearly every night dive starts with a school of flashlight fish by the coral, in clear water', () => {
  let found = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const dark = new AfterDark(seed);
    dark.advance(turtle(0, -20, 2), 0);
    const [school] = dark.schools;
    if (!school) continue;
    found++;
    assert.equal(school.fish.length, torches.school);
    assert.ok(clearOfRock(school.at, torches.room, school.at.depth+1.5));
  }
  assert.ok(found >= 36, `${found} of 40`);
});

test('flashlight fish put their lights out and dart away from the turtle, and never leave their clear water', () => {
  const dark = new AfterDark(3);
  dark.advance(turtle(0, -20, 2), 0);
  const {at, fish} = dark.schools[0], far = turtle(at.x, at.z+14, at.depth), near = turtle(at.x+1, at.z+1, at.depth);
  const later = wait(dark, far, 4);
  assert.ok(fish.filter(f => f.light > .9).length > torches.school*.6);
  let out = 0;
  for (let t = later; t < later+5; t += 1/30) {
    dark.advance(near, t);
    out = Math.max(out, fish.filter(f => f.light < .2).length);
    for (const f of fish) {
      assert.ok(Math.hypot(f.x-at.x, f.z-at.z) <= torches.room && f.depth >= 1 && f.depth <= at.depth+1.5);
      assert.ok([f.x, f.z, f.depth, f.yaw, f.pitch, f.light].every(Number.isFinite));
    }
  }
  assert.ok(out > torches.school*.6, `${out} went out`);
  wait(dark, far, 6, later+5);
  assert.ok(fish.filter(f => f.light > .9).length > torches.school*.6, 'they come back on');
});

test('with reduced motion no light blinks', () => {
  const dark = new AfterDark(3);
  dark.advance(turtle(0, -20, 2), 0);
  const {at, fish} = dark.schools[0], near = turtle(at.x+1, at.z+1, at.depth);
  for (let t = 0; t < 6; t += 1/30) {
    dark.advance(near, t, {still: true});
    assert.ok(fish.every(f => f.light > .95));
  }
});

test('a comb jelly lights up when the turtle comes close, and moves out of its way', () => {
  const {dark, swim} = findCombs(5), [m] = dark.jellies;
  assert.ok(dark.jellies.every(m => m.flash < .01));
  const beside = turtle(m.x+.4, m.z, m.depth);
  let lit = 0;
  for (let t = 2; t < 8; t += 1/30) {
    dark.advance(beside, t);
    if (dark.flashed === m) lit++;
  }
  assert.ok(lit > 1 && lit < 6, `${lit} times`);
  assert.ok(apart(m, beside) > .7);
  assert.ok(swim.z < -100 && sandDepth(-m.z) > m.depth+3);
});

test('comb jellies keep away from the jellyfish that sting', () => {
  const {dark} = findCombs(5), [m] = dark.jellies, stings = [{x: m.x+4, z: m.z}], swim = turtle(m.x, m.z+24, m.depth);
  wait(dark, swim, 3, 2, {stings});
  assert.ok(dark.jellies.every(j => Math.hypot(j.x-stings[0].x, j.z-stings[0].z) >= combs.apart));
});

test('a comb jelly beside the turtle never vanishes, even when one that stings comes', () => {
  const {dark} = findCombs(5), [m] = dark.jellies, swim = turtle(m.x, m.z+6, m.depth), shown = [];
  wait(dark, swim, 2, 2);
  for (let t = 4; t < 7; t += 1/30) {
    dark.advance(swim, t, {stings: [{x: m.x+4, z: m.z}]});
    shown.push(m.shown);
  }
  assert.ok(Math.min(...shown) > .95);
});

test('a link for one of them brings it straight ahead', () => {
  for (const [kind, near] of [['flashlight', dark => dark.schools.flatMap(s => s.fish)], ['comb', dark => dark.jellies]]) {
    const dark = new AfterDark(2, kind), swim = turtle(0, -300, 3);
    wait(dark, swim, 2);
    assert.ok(near(dark).filter(m => m.z < swim.z && m.shown > .9).length >= combs.group[1], kind);
  }
});

test('sea fireflies leave lines of dots that go up, only over shallow ground', () => {
  const near = new AfterDark(1), far = new AfterDark(1), dots = [];
  for (let t = 0; t < 30; t += 1/30) {
    near.advance(turtle(0, 40, 2), t);
    far.advance(turtle(0, -600, 5), t);
    dots.push(...near.dots);
    assert.equal(far.dots.length, 0);
  }
  assert.ok(dots.length > 80, `${dots.length} dots`);
  assert.ok(dots.every(d => -d.y > .6 && -d.y < bottom(d.x, d.z)+.2 && sandDepth(-d.z) <= fireflies.ground));
});

test('the night animals are always in the same places in one dive', () => {
  const places = [7, 7, 8].map(seed => {
    const dark = new AfterDark(seed);
    dark.advance(turtle(0, -20, 2), 0);
    return JSON.stringify(dark.schools.map(s => s.at));
  });
  assert.equal(places[0], places[1]);
  assert.notEqual(places[0], places[2]);
});

test('their boxes are saved, and add nothing to the book', () => {
  const kept = new Map(), storage = () => ({getItem: key => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, value)});
  preferences(storage).keepAnimals({flashlight: 2, comb: 1, turtle: 0});
  const known = preferences(storage).animals();
  assert.deepEqual(known, {turtle: 0, flashlight: 2, comb: 1});
  assert.deepEqual(filled(known), ['turtle']);
  assert.ok(!all.includes('comb') && !all.includes('flashlight'));
});

test('the choice of day or night is saved, and starts as neither', () => {
  const kept = new Map(), storage = () => ({getItem: key => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, value)});
  assert.equal(preferences(storage).values.night, '');
  kept.set('turtleTideNight', 'night');
  assert.equal(preferences(storage).values.night, 'night');
  kept.set('turtleTideNight', 'noon');
  assert.equal(preferences(storage).values.night, '');
});
