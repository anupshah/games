import assert from 'node:assert/strict';
import test from 'node:test';
import { preferences } from '../dive/preferences.js';
import { decode, encode, every, fingerprint, replay } from '../rides/ghost.js';
import { rides, versions } from '../rides/rides.js';
import { go } from './rider.mjs';

const seed = 3;
const off = (a, b) => Math.hypot(a.x - b.x, a.depth - b.depth, a.z - b.z);
const apart = ({body, rides}) => off(body, rides.ghost);

test('a saved ghost is within about half a metre of where the player was, on every ride, and all five together are small', () => {
  let size = 0;
  rides.forEach((_, i) => {
    const seen = [];
    const {end} = go(i+1, seed, 'good', {watch: ({rides}) => { if (rides.on) { const {clock, s, x, y} = rides.ride; seen.push({clock, s, x, y}); } }});
    const text = encode(end.run, versions[i]), run = decode(text, versions[i]);
    size += text.length;
    assert.equal(run.score, end.score);
    // The last part of a second isn't saved.
    for (const was of seen.filter(w => w.clock < seen.at(-1).clock - every)) {
      const now = replay(run, was.clock);
      assert.ok(Math.hypot(now.s-was.s, now.x-was.x, now.y-was.y) < .6, `ride ${i+1} at ${was.clock}`);
    }
    // Someone who does nothing is the slowest, so theirs is the longest.
    assert.ok(encode(go(i+1, seed, 'nobody').end.run, versions[i]).length < 5000);
  });
  assert.ok(size < 20000, `${size}`);
});

test('the ghost swims the best run from the start of the ride, and a pause does not leave the player behind', () => {
  for (const paused of [false, true]) {
    const run = go(1, seed, 'nobody').end.run, ghosts = [run];
    let worst = 0, steps = 0, done = false;
    go(1, seed, 'nobody', {ghosts, watch: ({body, rides}) => {
      if (!rides.on) return;
      if (paused && !done && rides.ride.s > 150) rides.again(), done = true;
      steps++;
      assert.ok(rides.ghost || rides.ride.clock > (run.points.length/3)*every);
      if (rides.ghost) worst = Math.max(worst, apart({body, rides}));
    }});
    assert.ok(steps > 1000);
    assert.ok(worst < (paused ? 1.5 : .5), `${paused} ${worst}`);
  }
});

test('the ghost cannot be seen when it is on top of the turtle, and can when it is ahead', () => {
  const run = go(1, seed, 'good').end.run, shown = [];
  go(1, seed, 'nobody', {ghosts: [run], watch: ({body, rides}) => { if (rides.on && rides.ghost) shown.push([apart({body, rides}), rides.ghost.shown]); }});
  assert.ok(shown.some(([d, v]) => d > 6 && v > .9));
  assert.ok(shown.every(([d, v]) => d > 1 || v === 0));
});

const storage = (saved = {}, full = false) => () => ({
  getItem: key => saved[key] ?? null,
  setItem(key, value) {
    if (full) throw new Error('full');
    saved[key] = value;
  }
});
const run = {score: 40, points: [0, 0, 7, 3.1, -1.2, 7.4]};

test('a ghost is saved for its ride, and only a better one replaces it', () => {
  const saved = {}, {ghost, keepGhost} = preferences(storage(saved));
  assert.equal(ghost(0), null);
  keepGhost(0, run);
  assert.deepEqual(ghost(0), run);
  keepGhost(0, {...run, score: 30});
  assert.equal(ghost(0).score, 40);
  keepGhost(0, {...run, score: 41});
  assert.equal(ghost(0).score, 41);
  assert.equal(ghost(1), null);
});

test('a damaged or out-of-date recording is left out, and full or blocked storage breaks nothing', () => {
  const good = encode(run, versions[0]);
  const damaged = ['', 'x', 'null', '{}', good.slice(0, -5), encode(run, versions[0]+1), encode({...run, score: -1}, versions[0]),
    encode({...run, points: run.points.slice(0, 3)}, versions[0]), encode({...run, points: [0, 0, 7, 9000, 0, 7]}, versions[0]),
    JSON.stringify({v: versions[0], score: 4, d: [0, 0, 'a', 1, 1, 1]})];
  for (const text of damaged) assert.equal(preferences(storage({turtleTideGhost1: text})).ghost(0), null, text);
  const full = preferences(storage({}, true));
  full.keepGhost(0, run);
  assert.equal(full.ghost(0), null);
  const blocked = preferences(() => { throw new Error('blocked'); });
  blocked.keepGhost(0, run);
  assert.equal(blocked.ghost(0), null);
  assert.notEqual(fingerprint([rides[0].rings]), fingerprint([rides[1].rings]));
});
