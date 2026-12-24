import assert from 'node:assert/strict';
import test from 'node:test';
import { homesNear } from '../curious-fish.js';
import { Encounters, pacing } from '../encounters.js';
import { fishAround } from '../fish.js';
import { at, forest, greenness, inKelp, kelpBed, larder, nests, offPath, paths, start, startBefore, swayed, trail, urchins, ways } from '../kelp.js';
import { living, Otter } from '../otter.js';
import { banks } from '../banks.js';
import { placesNear } from '../areas.js';
import { kelpNear } from '../reef-places.js';
import { advance, ascend, bottom, clearOfRock, deepest, roomFor, speed, startDepth, swimmer } from '../swim.js';
import { wave } from '../surge.js';

const world = ([x, z]) => ({x: at.x+x, z: at.z+z}), out = (x, z) => Math.hypot(x-at.x, z-at.z);
const turtle = (x, z, depth = startDepth, heading = 0) => ({...swimmer(), x, z, depth, heading, yaw: heading});
const {plants, rocks, fronds} = kelpBed();

test('the forest is away from the reefs, the pillars and the wrecks, and near enough for one breath', () => {
  // All round it there's deep water first, and no reef for a good way. Two pillars are nearer, with open water between.
  banks.forEach((_, k) => { for (const p of placesNear(k, at, 160)) assert.ok(Math.hypot(p.x-at.x, p.z-at.z)-p.radius-forest.wide > 14, `pillar ${k}`); });
  for (let i = 0; i < 90; i++) {
    const a = i*Math.PI/45, rock = d => bottom(at.x+d*Math.sin(a), at.z+d*Math.cos(a));
    assert.ok(rock(forest.bank+14) > 30, `${rock(forest.bank+14)} m`);
    for (let d = forest.bank+6; d < forest.wide+31; d++) assert.ok(rock(d) > 14, `${rock(d)} m deep, ${d} m out`);
  }
  assert.equal(kelpNear(at, 1).length, 1);
  assert.ok((out(0, 0)-forest.wide)/speed < 80); // A full breath lasts 90 seconds.
});

test('every path is clear and leads somewhere, and the plants stand apart', () => {
  for (const way of ways) for (const [x, z] of way) {
    assert.ok(plants.every(p => Math.hypot(p.x-x, p.z-z) > forest.path-.6), `${x}, ${z}`);
  }
  for (const path of paths) for (const [x, z] of [path[0], path.at(-1)]) {
    const outside = Math.hypot(x, z) > forest.wide+3, joins = paths.some(other => other !== path && other.some(([a, b]) => a === x && b === z));
    assert.ok(outside || joins, `a path stops at ${x}, ${z}`);
  }
  for (const [i, p] of plants.entries()) for (const q of plants.slice(i+1)) assert.ok(Math.hypot(p.x-q.x, p.z-q.z) > forest.apart-.01);
  for (const f of fronds) assert.ok(Number.isFinite(f.x+f.z));
});

test('the turtle swims through from every side, never gets stuck, and can always climb for air at once', () => {
  let tries = 0;
  for (let n = 0; n < 48; n++) for (const depth of [startDepth, 7, 13]) {
    const a = n/48*2*Math.PI, far = n%3 ? 46 : 4+n%7*4, aim = a+Math.PI+(n%5-2)*.12;
    const body = turtle(at.x+far*Math.sin(a), at.z-far*Math.cos(a), depth, aim), from = {x: body.x, z: body.z};
    body.depth = Math.min(depth, deepest(body));
    let last = {x: body.x, z: body.z}, slowest = Infinity;
    for (let i = 0; i < 24*120; i++) {
      // Down against the rocks for a while, with a turn now and then.
      advance(body, Math.sin(i/170+n)*.35, i%900 < 500 ? 1 : -.2, 1/120);
      assert.ok(body.depth <= deepest(body)+.02, `under the rock at ${body.x}, ${body.z}`);
      if (i%120 === 119) {
        slowest = Math.min(slowest, Math.hypot(body.x-last.x, body.z-last.z));
        last = {x: body.x, z: body.z};
      }
    }
    assert.ok(slowest > 1.5, `only ${slowest} m in a second, from ${from.x}, ${from.z}`);
    const low = body.depth;
    let time = 0;
    for (; body.depth > startDepth && time < 12; time += 1/120) advance(body, 0, -1, 1/120);
    assert.ok(body.depth <= startDepth+.01 && time < 2+low, `${time} s from ${low} m`);
    tries++;
  }
  assert.equal(tries, 144);
});

test('no danger, race or visit has room in it, but the gold trail does', () => {
  for (let i = 0; i < 400; i++) {
    const a = i*2.4, d = (forest.wide+forest.keep)*Math.sqrt(i/400), p = {x: at.x+d*Math.sin(a), z: at.z+d*Math.cos(a)};
    assert.ok(!roomFor(p, .5, 3));
  }
  assert.ok(roomFor({x: at.x-50, z: at.z+30}, 4, 5));
  for (const [x, z, depth] of trail) assert.ok(clearOfRock({x, z}, 1.6, depth) && depth <= deepest({x, z}) && offPath(x-at.x, z-at.z) < .6);
  const here = fishAround({x: at.x, z: at.z}, 60).filter(f => inKelp(f.x, f.z));
  assert.ok(here.length >= 12, `${here.length} gold fish`);
});

test('no dangerous animal starts near it or swims into it, whichever way the turtle is going', () => {
  let started = 0;
  for (let n = 0; n < 160; n++) {
    const a = n*2.4, d = 50+n%50, body = {...turtle(at.x+d*Math.sin(a), at.z+d*Math.cos(a), 4, n*1.7), turn: 0};
    const e = new Encounters(n+1, n%3 ? 'jellyfish' : 'white');
    e.clock = pacing.quiet+100;
    if (!e.begin(body, {level: 80})) continue;
    started++;
    for (let i = 0; i < 40*120 && e.current; i++) {
      // Half the time the turtle has gone into the kelp, where the leaves hide what's outside.
      const inside = n%2 && i > 600;
      assert.equal(e.advance(inside ? {...body, x: at.x+20, z: at.z} : body, {level: 80}) && inside, undefined);
      for (const m of e.current?.members ?? []) assert.ok(!inKelp(m.x, m.z, forest.keep) && !(inside && m.visible), `${n} at ${out(m.x, m.z)}`);
    }
  }
  assert.ok(started > 15, `${started} started`);
});

test('the start is in open water at the edge, facing in', () => {
  assert.ok(roomFor(start, 3) && !inKelp(start.x, start.z, 10) && inKelp(start.x+30*Math.sin(start.heading), start.z-30*Math.cos(start.heading)));
  assert.ok(greenness(start.x, start.z) < .7 && greenness(at.x, at.z) === 1 && greenness(0, 0) === 0);
  for (const goal of [nests[0], urchins[0]]) assert.ok(offPath(startBefore(goal, 8, 10).x-at.x, startBefore(goal, 8, 10).z-at.z) < .1);
});

test('things in the kelp sway with the shared wave, and a current can lean them', () => {
  const still = swayed({x: 1, z: 2}, {x: 0, z: 0}), moved = swayed({x: 1, z: 2}, wave(at.x, at.z, 12));
  assert.deepEqual(still, {x: 1, z: 2});
  assert.ok(Math.hypot(moved.x-1, moved.z-2) < 2);
  forest.lean.x = .5;
  assert.equal(swayed({x: 1, z: 2}, {x: 0, z: 0}).x, 1.5);
  forest.lean.x = 0;
});

test('the garibaldis, the urchins and the otter are in water the turtle can reach', () => {
  assert.ok(nests.length === 4 && homesNear(at).filter(h => h.kind === 'garibaldi').length === 4);
  for (const n of nests) assert.ok(offPath(n.x-at.x, n.z-at.z) < 7);
  for (const u of urchins) assert.ok(u.depth > 10 && u.depth < bottom(u.x, u.z)+3);
  assert.ok(larder.length > 2 && offPath(...living.bed) < forest.path);
});

test('the otter rests, dives for an urchin and eats it, looks round the turtle, and never touches it', () => {
  for (const [still, seconds] of [[false, 240], [true, 120]]) {
    const otter = new Otter(), states = new Set(), body = {...turtle(at.x+2, at.z+4, 3), speed: 0};
    let nearest = Infinity, last = {x: otter.x, z: otter.z, depth: otter.depth};
    for (let t = 0; t < seconds; t += 1/30) {
      // The turtle swims round the glade, up and down.
      const a = t*.25;
      Object.assign(body, {x: at.x+5*Math.sin(a), z: at.z+5*Math.cos(a), depth: 5+4*Math.sin(t*.2), speed: 1.3});
      otter.advance(body, 1/30, t, still);
      states.add(otter.state);
      const moved = Math.hypot(otter.x-last.x, otter.z-last.z, otter.depth-last.depth);
      assert.ok(moved < .35, `it jumped ${moved} m`);
      last = {x: otter.x, z: otter.z, depth: otter.depth};
      nearest = Math.min(nearest, Math.hypot(otter.x-body.x, otter.z-body.z, otter.depth-body.depth));
      assert.ok(otter.depth >= 0 && otter.depth < bottom(otter.x, otter.z));
    }
    for (const state of ['rest', 'down', 'feed', 'up', 'eat']) assert.ok(states.has(state), `${state}, still ${still}`);
    assert.equal(states.has('look'), !still);
    assert.ok(nearest > 1.2, `${nearest} m away`);
  }
});

test('a turtle that keeps following the otter never pushes it out of the forest', () => {
  const otter = new Otter(), body = turtle(at.x, at.z+20, 1);
  for (let t = 0; t < 150; t += 1/60) {
    const turn = Math.atan2(otter.x-body.x, body.z-otter.z)-body.heading, side = Math.atan2(Math.sin(turn), Math.cos(turn));
    for (let i = 0; i < 2; i++) advance(body, Math.max(-1, Math.min(1, 2*side)), Math.max(-1, Math.min(1, otter.depth-body.depth)), 1/120);
    assert.ok(otter.advance(body, 1/60, t), `it was left ${out(otter.x, otter.z)} m out`);
    assert.ok(inKelp(otter.x, otter.z));
  }
});
