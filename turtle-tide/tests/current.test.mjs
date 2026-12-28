import assert from 'node:assert/strict';
import test from 'node:test';
import { capacity } from '../turtle/air.js';
import { ease } from '../turtle/catching.js';
import { beside, calmer, carrying, Current, currents, riders, river, startBeforeTurns, startBeside, toCurrent, turns, way } from '../rides/current.js';
import { turned } from '../sea/sand.js';
import { advance, bottom, deepest, roomFor, sandDepth, step, swimmer, verticalRate } from '../turtle/swim.js';
import { lowAir } from '../turtle/heartbeat.js';
import { inKelp } from '../sea/kelp.js';
import { level } from '../rides/way.js';
import { swept } from '../sound/ride-music.js';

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
function riding(s = 200, x = 0, down = 0, options = {}) {
  const {x: px, z, yaw} = way.at(s), at = way.point(s, x, 0), current = new Current(options.seed ?? 4);
  const body = Object.assign(swimmer(), {x: at.x, z: at.z, heading: yaw, yaw, depth: (options.still ? calmer : way).level(s) + down, turn: 0, push: 0});
  swim(body, current, .1, {still: options.still});
  assert.ok(current.on, `not on at ${s} ${px} ${z}`);
  return {body, current};
}
const across = (body, current) => way.find(body, current.s).x;

for (const {id, river, way, calmer} of currents) test(id + ' runs through deep, open water, clear of the reefs, the wrecks, the kelp, the shallows and the seabed', () => {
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
  for (let s = 0; s <= river.long; s += 1) for (const w of [way, calmer]) {
    const deep = w.level(s);
    assert.ok(deep - river.wide > .4 && deep + river.wide < river.deep - 1 && Math.abs(w.level(s + 1) - deep) < (id === 'current' ? .4 : .5), `${s} ${deep}`);
  }
  for (let s = 0; s < river.long; s += 5) {
    const a = way.at(s), b = way.at(s + 1), off = Math.abs(turned(b.yaw - a.yaw));
    assert.ok(Math.abs(Math.hypot(a.x - b.x, a.z - b.z) - 1) < .06 && off < .055, `${s}`);
  }
  // No part of it is near another.
  for (let s = 0; s < river.long; s += 10) for (let t = s + 90; t < river.long; t += 10) {
    assert.ok(Math.hypot(way.at(s).x - way.at(t).x, way.at(s).z - way.at(t).z) > 60);
  }
});

test('the twisty current drops and banks both ways in five seconds, and lets go in half the time', () => {
  for (const still of [false, true]) {
    const body = Object.assign(swimmer(), startBeforeTurns()), current = new Current();
    assert.ok(roomFor(body, 6, 12) && body.depth <= deepest(body));
    const start = swim(body, current, 8, {still, until: (_, c) => c.on});
    assert.deepEqual(start.heard, ['in']);
    assert.equal(current.route, turns);
    let deep = 0, left = 0, right = 0, crest = Infinity, bottom = 0;
    const {heard, time} = swim(body, current, 30, {still, until: (_, c) => !c.on, watch(b, _, c) {
      if (!c.on) return;
      if (c.s > 40) crest = Math.min(crest, b.depth);
      bottom = Math.max(bottom, b.depth);
      if (c.since >= 5) return;
      deep = Math.max(deep, b.depth);
      left = Math.min(left, c.lean);
      right = Math.max(right, c.lean);
    }});
    assert.deepEqual(heard.filter(e => e !== 'fish'), ['end']);
    assert.ok(time > 19 && time < 23 && roomFor(body, 8, 12));
    if (still) assert.ok(bottom < 13 && !left && !right);
    else assert.ok(deep > 22 && left < -.5 && right > .5 && crest < 4 && bottom > 25 && bottom < 30);
  }
});

test('two dolphins pass on opposite sides, ride the bends and swim on beyond the exit', () => {
  const body = Object.assign(swimmer(), startBeforeTurns(), {depth: 1.65}), current = new Current(3);
  let closest = Infinity, alongside = 0;
  swim(body, current, 30, {until: (_, c) => !c.on && c.s >= turns.river.long, watch(b, _, c, event) {
    if (event || !c.on) return;
    assert.equal(c.dolphins.length, 2);
    const [left, right] = c.dolphins;
    if (left.distance < 9 && right.distance < 9 && left.s > c.s && right.s > c.s) alongside += step;
    for (const m of c.dolphins) {
      closest = Math.min(closest, m.distance);
      assert.ok(Number.isFinite(m.pitch + m.roll + m.yaw + m.beat) && m.depth > 0 && m.depth < deepest(m));
    }
  }});
  assert.ok(closest > 2 && alongside > 15);
  assert.ok(current.dolphins.every(m => m.s > turns.river.long));
  const pair = current.dolphins;
  swim(body, current, 7);
  assert.ok(!current.dolphins.length && pair.every(m => m.distance > riders.hidden));
  for (let s = 0; s <= 75; s += 3) assert.ok(roomFor(turns.way.at(turns.river.long + s), 7, 14));
});

test('swimming well outside a tight bend never pulls the turtle in', () => {
  const body = Object.assign(swimmer(), {x: 526, z: -58, depth: 8}), current = new Current();
  assert.ok(toCurrent(body.x, body.z) > 70);
  for (let i = 0; i < 6; i++) {
    current.advance(body, {});
    assert.ok(!current.busy && current.gap > 50);
  }
});

test('both currents keep Training rides away, and the turtle can leave either for air in one dive', () => {
  const current = new Current();
  for (const route of currents) {
    const {way, river} = route;
    for (let s = 0; s <= river.long; s += 4) {
      const {x, z} = way.at(s);
      assert.ok(toCurrent(x, z) <= 4.1);
      for (const other of currents) if (other !== route) assert.ok(other.nearest(x, z).far > 75);
    }
    const {x, z, yaw} = way.at(32), body = Object.assign(swimmer(), {x, z, yaw, heading: yaw, depth: way.level(32)});
    swim(body, current, .1);
    assert.ok(current.on && current.route === route && current.words);
    const {heard} = swim(body, current, 9, {steer: () => [0, -1], warned: true});
    assert.ok(heard.includes('out') && !current.on && body.depth < .05);
  }
});

for (const {id, river, way} of currents) test(id + ' carries the turtle from the start to the end, fast, and then it swims as usual', () => {
  const start = way.at(-6), current = new Current(2);
  const body = Object.assign(swimmer(), {x: start.x, z: start.z, heading: start.yaw, yaw: start.yaw, depth: 6});
  let fastest = 0, slowest = Infinity, most = 0;
  const speeds = [];
  const {heard, time} = swim(body, current, 120, {until: (_, c) => !c.on && c.s >= river.long, watch(b, was) {
    const speed = Math.hypot(b.x - was.x, b.z - was.z, b.depth - was.depth) / step;
    if (current.s > 40 && current.s < river.long - 54) slowest = Math.min(slowest, speed);
    fastest = Math.max(fastest, speed);
    // Over a tenth of a second.
    speeds.push(speed);
    if (speeds.length > 12) most = Math.max(most, Math.abs(speed - speeds.at(-13)) / .1);
  }});
  assert.deepEqual(heard.filter(e => e !== 'fish'), ['in', 'end']);
  assert.ok(id === 'current' ? time > 38 && time < 50 : time > 20 && time < 25, `${time}`);
  // It never goes slowly for long, and it's a good deal faster than a race.
  assert.ok(id === 'current' ? slowest > 14 && fastest > 18 && fastest < 23
    : slowest > 18 && fastest > 30 && fastest < 36, `${slowest} to ${fastest}`);
  // No jolts.
  assert.ok(most < 45, `${most} m/s each second`);
  swim(body, current, 1);
  assert.equal(current.speed(4), 4);
  assert.equal(current.agility, 1);
  assert.ok(sandDepth(-body.z) > 20 && roomFor(body, 8, 12));
});

test('it drops, climbs and banks, swings the turtle right round in each corkscrew, and is gentler with reduced motion', () => {
  const ride = (still, light = 0) => {
    const {body, current} = riding(4, 0, 0, {still}), seen = {deepest: 0, sink: 0, rise: 0, bank: 0, rounds: [], tips: 0, far: 0, jerk: 0};
    const sinks = [];
    let angle = null, round = 0, inside = null;
    swim(body, current, 60, {still, steer: () => [light, light / 2], until: (_, c) => !c.on || c.s > 690, watch(b, was, c, event) {
      if (event) return;
      const dx = across(b, c), dy = b.depth - c.way.level(c.s), now = Math.atan2(dy, dx), sink = (b.depth - was.depth) / step;
      const screw = river.screws.findIndex(([from, to]) => c.s >= from && c.s <= to);
      if (screw !== inside) { if (inside >= 0 && inside !== null) seen.rounds.push(round); round = 0; inside = screw; }
      if (angle !== null && Math.hypot(dx, dy) > .1) round += turned(now - angle); // Right in the middle, a tiny move is half a turn.
      angle = now;
      sinks.push(sink);
      if (sinks.length > 12) seen.jerk = Math.max(seen.jerk, Math.abs(sink - sinks.at(-13)) / .1);
      seen.far = Math.max(seen.far, Math.hypot(dx, dy));
      seen.deepest = Math.max(seen.deepest, b.depth);
      seen.sink = Math.max(seen.sink, sink);
      seen.rise = Math.max(seen.rise, -sink);
      seen.tips = Math.max(seen.tips, Math.abs(c.tips));
      if (screw < 0) seen.bank = Math.max(seen.bank, Math.abs(c.lean));
    }});
    return seen;
  };
  const wild = ride(false), calm = ride(true);
  // A phone that's held a little to one side doesn't stop the corkscrews.
  for (const light of [0, .25, -.25]) {
    const {rounds} = ride(false, light);
    assert.equal(rounds.length, 5);
    for (const round of rounds) assert.ok(round > (light ? 4.5 : 5.2) && round < 7.6, `${light}: ${rounds}`);
  }
  assert.ok(wild.deepest > 18 && wild.sink > 4.5 && wild.rise > 4.5 && wild.bank > .5 && wild.far < river.wide - 1.5 && wild.jerk < 40, JSON.stringify(wild));
  assert.ok(calm.rounds.every(n => Math.abs(n) < .8) && calm.bank < .01 && calm.tips < .01 && calm.sink < 3.5 && calm.deepest < 13, JSON.stringify(calm));
});

test('the shell rolls five times hands off and turns smoothly with partial steering', () => {
  for (const right of [0, .4, .3, .35, .45, .5]) {
    const body = Object.assign(swimmer(), startBeside()), current = new Current();
    let last = 0, total = 0, fastest = 0;
    const {heard} = swim(body, current, 65, {speed: 3.4, steer: () => [current.s >= 100 ? right : 0, 0],
      until: () => current.s >= 100 && !current.on, watch(b, was, c, event) {
        if (event) return;
        const change = turned(c.lean - last);
        total += change;
        fastest = Math.max(fastest, Math.abs(change) / step);
        last = c.lean;
      }});
    assert.ok(current.s > 135);
    assert.ok(fastest < 4, `steering ${right}, peak ${fastest} rad/s`);
    if (!right || right === .4) assert.ok(heard.includes('end'));
    if (!right) assert.ok(Math.abs(total + 5 * 2 * Math.PI) < .2, `${total} radians`);
  }
});

test('the shell rolls over just the same while the player steers, and is upright when oxygen is low', () => {
  const rolls = (steer, warned = false) => {
    const {body, current} = riding(97), leans = new Map();
    swim(body, current, 6, {steer: () => steer, warned, until: (_, c) => !c.on || c.s > 164, watch(b, was, c, event) {
      if (!event && c.on) leans.set(Math.round(c.s), c.lean);
    }});
    return leans;
  };
  const free = rolls([0, 0]);
  for (const steer of [[1, 0], [-1, 0], [.4, .4], [0, .6], [0, -.6]]) {
    const leans = [...rolls(steer)].filter(([s]) => free.has(s));
    assert.ok(leans.length > 10, `${steer}: ${leans.length}`);
    for (const [s, lean] of leans) assert.ok(Math.abs(turned(lean - free.get(s))) < .3, `${steer} at ${s}: ${lean}, not ${free.get(s)}`);
  }
  assert.ok([...free.values()].some(lean => Math.cos(lean) < -.95));
  // It was on its way over before the oxygen ran low.
  assert.ok([...rolls([0, 0], true)].every(([s, lean]) => s < 110 || Math.abs(lean) < .05));
});

test('changing reduced motion at the deepest drop keeps the rider aboard, including on resume', () => {
  for (const still of [false, true]) for (const resume of [false, true]) {
    const body = Object.assign(swimmer(), startBeside()), current = new Current();
    swim(body, current, 40, {speed: 3.4, still, until: () => current.s >= 342});
    assert.ok(current.on && current.s >= 342);
    const offset = body.depth - current.way.level(current.s);
    if (resume) current.again();
    const next = swim(body, current, step, {speed: 3.4, still: !still});
    assert.ok(current.on && !next.heard.includes('out'), `still was ${still}, resume ${resume}`);
    assert.ok(Math.abs(body.depth - current.way.level(current.s) - offset) < .05);
    const {heard} = swim(body, current, 30, {speed: 3.4, still: !still, until: () => !current.on});
    assert.deepEqual(heard.filter(e => e !== 'fish'), ['end']);
  }
});

test('the player can leave through any side within a few seconds, from anywhere, and it lets go at once', () => {
  let slowest = 0;
  for (const s of [30, 55, 90, 210, 320, 365, 500, 640]) for (const [x, depth] of [[0, 0], [3, 1.4], [-3, -1.6], [0, 3.4], [2, -3.6]]) for (const steer of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const still of [false, true]) {
    const {body, current} = riding(s, x, depth, {still});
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
  // Half of that is enough too, and with low oxygen so is pointing up a little.
  for (const s of [30, 130, 210, 390, 500, 640]) for (const [steer, warned] of [[[.5, 0]], [[-.5, 0]], [[0, -.5]], [[0, -.15], true]]) {
    const {body, current} = riding(s);
    const {time} = swim(body, current, 12, {steer: () => steer, warned, until: (b, c) => !c.on || b.depth < 1});
    assert.ok(time < 8, `${s} ${steer} ${time}`);
  }
});

test('it bursts where the turtle breaks through its side, less with reduced motion, and has its music while it lasts', () => {
  for (const still of [false, true]) {
    const body = Object.assign(swimmer(), startBeside()), current = new Current(7);
    assert.ok(current.since < 0);
    const {heard} = swim(body, current, 15, {still, until: (_, c) => c.on});
    const {burst} = current;
    assert.deepEqual(heard, ['in']);
    assert.ok(burst.into && burst.side && burst.strong === !still && Math.abs(Math.hypot(burst.x, burst.down) - river.wide) < 1);
    assert.equal(current.number, swept);
    swim(body, current, 1, {still});
    assert.ok(Math.abs(current.since - 1) < .1 && burst.age > .9);
    swim(body, current, 6, {still, steer: () => [1, 0], until: (_, c) => !c.on});
    assert.ok(!current.burst.into && current.burst.side && current.since < 0);
    // Flung out, and back to swimming as usual within a second.
    const {x, z} = body;
    swim(body, current, .3, {still});
    assert.ok(Math.hypot(body.x - x, body.z - z) > 2.4);
    swim(body, current, .6, {still});
    const was = {...body};
    swim(body, current, .5, {still});
    assert.ok(Math.abs(Math.hypot(body.x - was.x, body.z - was.z) / .5 - 4) < .3);
  }
});

test('climbing for air is as quick as anywhere, at every oxygen level, from anywhere in it', () => {
  for (const s of [20, 50, 85, 220, 320, 342, 370, 500, 660]) for (const [x, depth] of [[0, 0], [5, 0], [-5, 0], [0, 5.4], [3, 4.4], [-2, -5.6]]) for (const warned of [false, true]) for (const after of [0, 4]) {
    const {body, current} = riding(s, x, depth);
    swim(body, current, after, {warned});
    const free = {...body};
    let time = 0;
    for (; time < 14 && body.depth > .05; time += step) {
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
    assert.ok(!current.on && Math.hypot(body.x - px, body.z - z) < 6);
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
  const {x, z, yaw} = way.at(300), body = Object.assign(swimmer(), {x, z, heading: yaw, yaw, depth: way.level(300)}), current = new Current(5);
  const {heard} = swim(body, current, 5, {open: false});
  assert.ok(!heard.length && !current.on && current.much < .35 && !current.words && Math.abs(body.depth - way.level(300)) < .01);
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
  assert.ok((current.s - from) / .3 < .75 * usual, `${(current.s - from) / .3} of ${usual}`);
  let spared = 0;
  for (let i = 0; i < 120; i++) { swim(body, current, step / 2); spared += current.spares; }
  assert.equal(spared, 60);
  // A whole ride leaves more than half of the oxygen.
  assert.ok(river.long / (carrying.water + carrying.own) / carrying.shares < capacity / 2);
});

test('other turtles and fish ride along, near enough to see and never in the way, and the fish can be eaten', () => {
  let eaten = 0, near = 0, all = 0;
  for (const seed of [1, 2, 3]) for (const still of [false, true]) {
    const {body, current} = riding(20, 0, 0, {seed, still});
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
    assert.ok(jump < 32, `${jump} m/s`);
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

test('with little oxygen left it never takes the turtle further down, and there is time to reach the air from its lowest point', () => {
  const lowest = river.dips.reduce((a, b) => b[1] > a[1] ? b : a);
  for (const [s, down] of [[lowest[0], river.wide - .8], [lowest[0] - 30, 0], [55, 3]]) for (const after of [0, 2]) {
    const {body, current} = riding(s, 0, down), from = body.depth;
    let deepest = 0;
    swim(body, current, after, {warned: true, watch(b) { deepest = Math.max(deepest, b.depth); }});
    assert.ok(deepest < from + 1.9, `${deepest} from ${from}`);
    const {time} = swim(body, current, 20, {warned: true, steer: () => [0, -1], until: b => b.depth < .05});
    assert.ok(after + time < lowAir - 1, `${after + time} s`);
  }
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
