import assert from 'node:assert/strict';
import test from 'node:test';
import { capacity } from '../air.js';
import { ease } from '../catching.js';
import { beside, carrying, Current, riders, river, startBeside, toCurrent, way } from '../current.js';
import { turned } from '../sand.js';
import { advance, bottom, deepest, roomFor, sandDepth, step, swimmer, verticalRate } from '../swim.js';
import { inKelp } from '../kelp.js';
import { level } from '../way.js';

// Someone swimming. `steer` gives [across, down] from how long it has been, and `watch` sees every step.
function swim(body, current, seconds, {steer = () => [0, 0], watch = () => {}, until = () => false, speed = 4, ...options} = {}) {
  const heard = [];
  let time = 0;
  for (; time < seconds && !until(body, current); time += step) {
    const [across, down] = steer(time, body, current), was = {...body};
    body.speed = current.speed(speed);
    body.agile = current.agility;
    advance(body, across, ease(body, down, '', step), step);
    current.advance(body, {across, down, time, ...options}, (event, what) => { heard.push(event); watch(body, was, current, event, what); });
    watch(body, was, current);
  }
  return {heard, time};
}
// A turtle in it, `s` along, `x` to the right and this deep.
function riding(s = 200, x = 0, depth = level, options = {}) {
  const {x: px, z, yaw} = way.at(s), at = way.point(s, x, 0), current = new Current(options.seed ?? 4);
  const body = Object.assign(swimmer(), {x: at.x, z: at.z, heading: yaw, yaw, depth, turn: 0, push: 0});
  swim(body, current, .1);
  assert.ok(current.on, `not on at ${s} ${px} ${z}`);
  return {body, current};
}
const across = (body, current) => way.find(body, current.s).x;

test('it runs through deep, open water, clear of the reefs, the wrecks, the kelp, the shallows and the seabed', () => {
  let shallowest = Infinity;
  for (let s = 0; s <= river.long + 12; s += 2) {
    const {x, z} = way.at(s);
    assert.ok(roomFor({x, z}, river.room, river.deep), `${s} m along`);
    assert.ok(-z > 90 && !inKelp(x, z, 40));
    for (const side of [-river.room, 0, river.room]) {
      const p = way.point(s, side, 0);
      shallowest = Math.min(shallowest, bottom(p.x, p.z), sandDepth(-p.z));
    }
  }
  assert.ok(shallowest > river.deep + 1, `${shallowest}`);
  // The top of it is under the top of the water, and the points really are as far apart as they should be.
  assert.ok(level - river.wide > .4);
  for (let s = 0; s < river.long; s += 5) {
    const a = way.at(s), b = way.at(s + 1), off = Math.abs(turned(b.yaw - a.yaw));
    assert.ok(Math.abs(Math.hypot(a.x - b.x, a.z - b.z) - 1) < .06 && off < .02, `${s}`);
  }
  // No part of it is near another.
  for (let s = 0; s < river.long; s += 10) for (let t = s + 90; t < river.long; t += 10) {
    assert.ok(Math.hypot(way.at(s).x - way.at(t).x, way.at(s).z - way.at(t).z) > 60);
  }
});

test('someone who does nothing is carried from the start to the end, fast, and then swims as usual', () => {
  const start = way.at(-6), current = new Current(2);
  const body = Object.assign(swimmer(), {x: start.x, z: start.z, heading: start.yaw, yaw: start.yaw, depth: 6});
  let fastest = 0, most = 0, last = null;
  const {heard, time} = swim(body, current, 120, {until: (_, c) => c.words && false || heard_(c), watch(b, was) {
    const speed = Math.hypot(b.x - was.x, b.z - was.z) / step;
    fastest = Math.max(fastest, speed);
    if (last !== null) most = Math.max(most, Math.abs(speed - last) / step);
    last = speed;
  }});
  function heard_(c) { return !c.on && c.s > 600; }
  assert.deepEqual(heard.filter(e => e !== 'fish'), ['in', 'end']);
  assert.ok(time > 55 && time < 90, `${time}`);
  assert.ok(fastest > 10 && fastest < 12.5, `${fastest}`);
  // No jolts.
  assert.ok(most < 25, `${most} m/s each second`);
  swim(body, current, 1);
  assert.equal(current.speed(4), 4);
  assert.equal(current.agility, 1);
  assert.ok(sandDepth(-body.z) > 20 && roomFor(body, 8, 12));
});

test('the turtle is rolled gently round the middle, the same way all along, and not at all with reduced motion', () => {
  for (const [x, depth] of [[0, level], [5, level], [-4, 10], [1, 3]]) {
    const {body, current} = riding(100, x, depth);
    swim(body, current, 9);
    let turned_ = 0, angle = null, most = 0, was = null, sink = null, jerk = 0;
    swim(body, current, 20, {watch(b, before, c) {
      const dx = across(b, c), dy = b.depth - level, r = Math.hypot(dx, dy), now = Math.atan2(dy, dx);
      assert.ok(r > 1.5 && r < 4.6, `${r}`);
      if (angle !== null) turned_ += turned(now - angle);
      angle = now;
      const speed = (b.depth - before.depth) / step;
      if (sink !== null && was) jerk = Math.max(jerk, Math.abs(speed - sink) / step);
      most = Math.max(most, Math.abs(speed));
      [sink, was] = [speed, b];
    }});
    // Once round in about 15 seconds, and never more than a slow lift or a slow fall.
    assert.ok(turned_ > 6.5 && turned_ < 9.5, `${turned_}`);
    assert.ok(most < 1.4 && jerk < 1.5, `${most} ${jerk}`);
    const calm = riding(100, x, depth), from = [across(calm.body, calm.current), calm.body.depth];
    swim(calm.body, calm.current, 20, {still: true});
    assert.ok(calm.current.on && Math.abs(calm.body.depth - from[1]) < .1 && Math.abs(across(calm.body, calm.current) - from[0]) < 1);
    assert.equal(calm.current.lean < .01, true);
    // It goes as far along either way.
    assert.ok(Math.abs(current.s - calm.current.s) > 80 && calm.current.s > 290);
  }
});

test('the player can leave through any side within a few seconds, from anywhere, and it lets go at once', () => {
  let slowest = 0;
  for (const s of [30, 200, 420, 640]) for (const [x, depth] of [[0, level], [3, 9], [-3, 6], [0, 11], [2, 4]]) for (const steer of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const still of [false, true]) {
    const {body, current} = riding(s, x, depth);
    const {heard, time} = swim(body, current, 12, {steer: () => steer, still, until: (_, c) => !c.on});
    assert.ok(heard.includes('out') || heard.includes('end'), `${s} ${x} ${depth} ${steer}`);
    slowest = Math.max(slowest, time);
    // Swimming on, the turtle has its own speed and turns as usual.
    swim(body, current, carrying.after + .1, {steer: () => steer, still});
    assert.ok(!current.on);
    const was = {...body}, t = .5;
    swim(body, current, t, {steer: () => [0, 0], still});
    assert.ok(Math.abs(Math.hypot(body.x - was.x, body.z - was.z) / t - 4) < .3 && current.agility === 1);
  }
  assert.ok(slowest < 5.5, `${slowest}`);
});

test('climbing for air is as quick as anywhere, at every oxygen level, from anywhere in it', () => {
  for (const s of [20, 300, 660]) for (const [x, depth] of [[0, level], [5, level], [-5, level], [0, 13], [3, 12], [-2, 2]]) for (const warned of [false, true]) for (const after of [0, 4]) {
    const {body, current} = riding(s, x, depth);
    swim(body, current, after, {warned});
    const free = {...body};
    let time = 0;
    for (; time < 6 && body.depth > .05; time += step) {
      const was = body.depth;
      swim(body, current, step / 2, {steer: () => [0, -1], warned});
      advance(free, 0, ease(free, -1, '', step), step);
      assert.ok(body.depth <= was + 1e-9, 'it never goes down');
      assert.ok(body.depth <= free.depth + .02, `${body.depth} and ${free.depth}`);
    }
    // It has let go before the top, so a breath is in still water.
    assert.ok(body.depth <= .06 && !current.on, `${s} ${x} ${depth}`);
    const {x: px, z} = body;
    swim(body, current, 1.2, {steer: () => [0, -1], speed: 0, warned});
    swim(body, current, 2, {steer: () => [0, -1], speed: 0, warned});
    assert.ok(!current.on && Math.hypot(body.x - px, body.z - z) < 4.5);
  }
  assert.ok(verticalRate(2, -1) > 0);
});

test('it takes the turtle through its side from any way it faces, and turns it along gently', () => {
  for (const side of [-1, 1]) for (const turn of [-2.6, -1.57, -.6, .6, 1.57, 2.6]) {
    const s = 300, at = way.point(s, side * (river.wide + 3), 0), {x, z} = way.at(s), current = new Current(3);
    const heading = Math.atan2(x - at.x, at.z - z) + (turn - Math.sign(turn) * 1.57) * .3;
    const body = Object.assign(swimmer(), {x: at.x, z: at.z, heading, yaw: heading, depth: 6});
    let fastest = 0;
    const {heard} = swim(body, current, 8, {watch(b, was) { fastest = Math.max(fastest, Math.abs(b.heading - was.heading) / step); }});
    assert.equal(heard[0], 'in');
    assert.ok(current.on && Math.abs(turned(body.heading - way.at(current.s).yaw)) < .1);
    assert.ok(fastest < 2.2, `${fastest}`);
  }
});

test('while something else is going on it is faint and takes nobody, and it never takes a turtle back straight away', () => {
  const {x, z, yaw} = way.at(300), body = Object.assign(swimmer(), {x, z, heading: yaw, yaw, depth: level}), current = new Current(5);
  const {heard} = swim(body, current, 5, {open: false});
  assert.ok(!heard.length && !current.on && current.much < .35 && !current.words && Math.abs(body.depth - level) < .01);
  swim(body, current, .1);
  assert.ok(current.on);
  swim(body, current, 6, {steer: () => [1, 0], until: (_, c) => !c.on});
  assert.ok(!current.on && current.busy);
  const again = swim(body, current, carrying.rests - .1, {steer: () => [-1, 0]});
  assert.ok(!again.heard.includes('in'));
});

test('a pause builds the speed up again gently, and oxygen goes down at half its usual rate', () => {
  const {body, current} = riding(200);
  swim(body, current, 4);
  const full = current.s;
  swim(body, current, 1);
  const usual = current.s - full;
  current.again();
  const from = current.s;
  swim(body, current, .3);
  assert.ok((current.s - from) / .3 < .72 * usual, `${(current.s - from) / .3} of ${usual}`);
  let spared = 0;
  for (let i = 0; i < 120; i++) { swim(body, current, step / 2); spared += current.spares; }
  assert.equal(spared, 60);
  // A whole ride leaves more than half of the oxygen.
  assert.ok(river.long / (carrying.water + carrying.own) / carrying.shares < capacity / 2);
});

test('other turtles and fish ride along, near enough to see and never in the way, and the fish can be eaten', () => {
  let eaten = 0, near = 0, all = 0;
  for (const seed of [1, 2, 3]) for (const still of [false, true]) {
    const {body, current} = riding(20, 0, level, {seed});
    const ids = new Set();
    let least = Infinity, jump = 0;
    const was = new Map();
    swim(body, current, 60, {still, until: (_, c) => !c.on, watch(b, _, c, event, what) {
      if (event === 'fish') for (const {f} of what) { assert.ok(!ids.has(f.id)); ids.add(f.id); eaten++; }
      if (event) return;
      assert.equal(c.turtles.length, riders.turtles);
      for (const m of c.turtles) {
        const d = Math.hypot(m.x - b.x, m.z - b.z, m.depth - b.depth);
        if (m.shown > .2 && c.s > 60) least = Math.min(least, d);
        if (d < 24 && m.shown > .9) near++;
        const before = was.get(m);
        if (before && m.shown > .05 && before.shown > .05) jump = Math.max(jump, Math.hypot(m.x - before.x, m.z - before.z) / step);
        was.set(m, {x: m.x, z: m.z, shown: m.shown});
        all++;
      }
    }});
    assert.ok(least > 1.7, `${least}`);
    assert.ok(jump < 19, `${jump} m/s`);
  }
  assert.ok(near / all > .7, `${near / all}`);
  assert.ok(eaten > 0);
});

test('someone who waits beside it sees them go by, and its fish keep coming', () => {
  const start = startBeside(), current = new Current(6), body = Object.assign(swimmer(), {...start, turn: 0});
  let seen = 0, steps = 0;
  swim(body, current, 60, {speed: 0, watch(b, _, c) {
    steps++;
    if ([...c.turtles, ...c.fish.map(f => ({...f, shown: 1}))].some(m => m.shown > .5 && Math.hypot(m.x - b.x, m.z - b.z) < 38)) seen++;
  }});
  assert.ok(!current.on && seen / steps > .5, `${seen / steps}`);
});

test('the link starts beside it, facing it, with its words, and swimming straight on goes in through the side', () => {
  const body = Object.assign(swimmer(), startBeside()), current = new Current(7);
  assert.ok(roomFor(body, 6, 12) && body.depth <= deepest(body));
  let said = '';
  const {heard, time} = swim(body, current, 15, {watch(_, __, c) { said ||= c.words; }, until: (_, c) => c.on});
  assert.deepEqual(heard, ['in']);
  assert.match(said, /current/);
  assert.ok(time > 4 && time < 9, `${time}`);
  swim(body, current, .5);
  assert.match(current.words, /Swim out/);
  // Once in each dive.
  swim(body, current, 6);
  assert.ok(!current.words);
  swim(body, current, 6, {steer: () => [1, 0], until: (_, c) => !c.on});
  swim(body, current, 1);
  assert.ok(!current.words);
});

test('it is quiet and still from far off, and only keeps others away when the turtle is near', () => {
  const current = new Current(1), body = Object.assign(swimmer(), {x: -220, z: -580});
  swim(body, current, 1);
  assert.ok(!current.busy && !current.near && !current.turtles.length && !current.fish.length && toCurrent(body.x, body.z) > 400);
  Object.assign(body, startBeside(beside.quiet + 8));
  swim(body, current, .5, {speed: 0});
  assert.ok(!current.busy && current.near > 0);
  Object.assign(body, startBeside(beside.quiet - 6));
  swim(body, current, .5, {speed: 0});
  assert.ok(current.busy && !current.on);
});
