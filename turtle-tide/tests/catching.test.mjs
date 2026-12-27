import assert from 'node:assert/strict';
import test from 'node:test';
import * as airs from '../turtle/air.js';
import { build, ease, gentle, guiding, reach } from '../turtle/catching.js';
import * as energies from '../turtle/energy.js';
import * as fishes from '../life/fish.js';
import { Guide } from '../dive/guide.js';
import { preferences } from '../dive/preferences.js';
import { GameState } from '../state.js';
import { drag } from '../turtle/steering.js';
import * as swims from '../turtle/swim.js';
import { play } from './player.mjs';

const { Air, capacity } = airs, { Energy } = energies, { Shoal } = fishes;
const { advance, clearLine, depthLimit, maxDepth, openWater, step, swimmer, verticalRate } = swims;

// How far the turtle moves up or down for a press of this length.
function press(depth, vertical, seconds, warning = '', after = 1) {
  const body = swimmer(110, 80, depth);
  for (let i = 0; i < Math.round((seconds+after)/step); i++) {
    advance(body, 0, ease(body, i*step < seconds-1e-9 ? vertical : 0, warning, step), step);
  }
  return Math.abs(body.depth-depth);
}

test('a tap is a small move, the same up or down, and a longer press moves further', () => {
  for (const depth of [6, 12, 20]) for (const vertical of [-1, 1]) {
    const tap = press(depth, vertical, .1);
    assert.ok(tap > .1 && tap < .22, `${tap} m from ${depth} m`);
    assert.ok(Math.abs(tap-press(depth, -vertical, .1)) < 1e-9);
    assert.ok(press(depth, vertical, .2) > tap*2);
  }
  assert.ok(press(12, -1, .1) < .1*verticalRate(12, -1)/4);
});

test('holding builds up to the full rate within a second, and letting go stops at once', () => {
  for (const vertical of [-1, 1]) {
    const body = swimmer(110, 80, 15), full = verticalRate(15, vertical);
    let last = 0, i = 0;
    while (Math.abs(body.push) < full) {
      advance(body, 0, ease(body, vertical, '', step), step);
      assert.ok(Math.abs(body.push) >= Math.max(gentle, last) && Math.abs(body.push)-last <= gentle+build*step);
      last = Math.abs(body.push);
      i++;
    }
    assert.ok(i*step < 1, `${i*step} s`);
    assert.equal(ease(body, vertical, '', step), vertical);
    const {depth} = body;
    for (let k = 0; k < 60; k++) advance(body, 0, ease(body, 0, '', step), step);
    assert.equal(body.depth, depth);
    // The other way starts gently again.
    ease(body, vertical, '', step);
    ease(body, -vertical, '', step);
    assert.ok(Math.abs(Math.abs(body.push)-gentle) < .1);
  }
});

test('a small drag is exact from the start and a part drag never passes its own rate', () => {
  const body = swimmer(110, 80, 15), [, small] = drag(0, -12, 55);
  assert.equal(ease(body, small, '', step), small);
  body.push = 0;
  for (let i = 0; i < 3/step; i++) assert.ok(ease(body, -.5, '', step) >= -.5);
  assert.equal(ease(body, -.5, '', step), -.5);
});

// Seconds of air left on reaching the surface from 30 m. The climb starts
// `reaction` after the warning, as main.js runs it.
function escape(level, warning, reaction, eased, before = 0) {
  const air = new Air(), energy = new Energy(), body = swimmer(110, 80, maxDepth);
  energy.level = level;
  energy.speed = energies.pace(level);
  for (let i = 0; i < Math.round((capacity-warning)/step); i++) air.advance(-maxDepth);
  body.push = before;
  assert.equal(air.warning, warning === 10 ? 'up' : 'urgent');
  for (let i = 0; body.depth && air.level; i++) {
    body.speed = energy.advance(step);
    const vertical = i*step >= reaction ? -1 : 0;
    advance(body, 0, eased ? ease(body, vertical, air.warning, step) : vertical, step);
    air.advance(body.depth ? -body.depth : .062);
  }
  return air.level;
}

test('a held climb from 30 m is as fast as ever from either warning, at every energy level', t => {
  const left = {10: Infinity, 6: Infinity};
  for (let level = energies.resting; level <= 1.001; level += .05) for (const warning of [10, 6]) for (const reaction of [0, .5, 1, 2]) {
    const now = escape(level, warning, reaction, true);
    assert.equal(now, escape(level, warning, reaction, false));
    assert.ok(now > warning-reaction-3.65, `${now} s left at energy ${level}`);
    if (!reaction) left[warning] = Math.min(left[warning], now);
  }
  t.diagnostic(`climb takes ${(10-left[10]).toFixed(2)} s from the first warning and ${(6-left[6]).toFixed(2)} s from the second`);
});

test('a climb already being held when the warning starts goes to the full rate', () => {
  const body = swimmer(110, 80, 25);
  ease(body, -1, '', step);
  assert.ok(-body.push < 2);
  assert.equal(ease(body, -1, 'up', step), -1);
  // The warning doesn't hurry a dive.
  body.push = 0;
  assert.ok(ease(body, 1, 'up', step) < .5);
});

test('fish are caught once each, up to the catch distance', () => {
  const at = (away, time = 0) => {
    const shoal = new Shoal(), body = swimmer(), caught = [];
    shoal.locate(body);
    const f = shoal.nearby.find(f => f.id === 'shelf/4');
    shoal.nearby = [f];
    const {x, y, z} = fishes.position(f, time);
    Object.assign(body, {x: x+away, z, depth: -y});
    for (let i = 0; i < 5; i++) shoal.advance(body, time, f => caught.push(f.id));
    return caught.length;
  };
  assert.deepEqual([at(0), at(reach-.01), at(reach+.01)], [1, 1, 0]);
  // Startled fish swing further from their places, and still count when close.
  const f = {id: 'x', x: 9, z: -9, depth: 5, phase: Math.PI/2, startled: 0}, shoal = new Shoal(), body = swimmer(9, 0, 5);
  shoal.locate(body);
  shoal.nearby = [f];
  const {x, y, z} = fishes.position(f, .17);
  Object.assign(body, {x: x+Math.sign(x-9)*(reach-.01), z, depth: -y});
  let count = 0;
  shoal.advance(body, .17, () => count++);
  assert.equal(count, 1);
});

test('a simulated player changes direction far less with easing, and catches as many fish', t => {
  const modules = {...swims, ...fishes, ...airs, ...energies};
  const total = (game, touch) => {
    const sum = {caught: 0, reversals: 0};
    for (let seed = 1; seed <= 30; seed++) {
      const seen = play(game, seed, {touch, seconds: 120});
      sum.caught += seen.caught;
      sum.reversals += seen.reversals;
    }
    return sum;
  };
  const plain = total(modules), eased = total({...modules, ease});
  t.diagnostic(`keys: ${plain.caught} fish and ${plain.reversals} reversals without easing, ${eased.caught} and ${eased.reversals} with it`);
  assert.ok(eased.caught > plain.caught*.95);
  assert.ok(eased.reversals/eased.caught < .85*plain.reversals/plain.caught);
  const touch = [total(modules, true), total({...modules, ease}, true)];
  t.diagnostic(`touch: ${touch[0].caught} without easing, ${touch[1].caught} with it`);
  assert.ok(touch[1].caught > touch[0].caught*.95);
});

// Someone who can only see the arrow, and answers it a moment later.
function follow(start, seconds, watch = () => {}, reaction = .25) {
  const body = start(), shoal = new Shoal(), energy = new Energy(), guide = new Guide(), seen = [];
  let caught = 0;
  for (let i = 0; i < seconds/step; i++) {
    const way = seen[i-Math.round(reaction/step)] ?? '';
    seen.push(guide.way);
    body.speed = energy.advance(step);
    const vertical = {up: -1, down: 1}[way] ?? 0, horizontal = {left: -1, right: 1}[way] ?? 0;
    advance(body, horizontal, ease(body, vertical, '', step), step);
    shoal.advance(body, i*step, () => { caught++; energy.feed(); guide.caught(); });
    guide.advance(body, shoal, true, true, step);
    watch({body, shoal, guide, caught, time: i*step});
  }
  return {caught, seen};
}
const starts = [swimmer, () => swimmer(135, 4, 9), () => swimmer(150, 53, 6, Math.PI/2), () => swimmer(300, -60, 14, 2),
  () => swimmer(420, 30, 8, -1), () => swimmer(90, 60, 5, 3), () => swimmer(240, 100, 12, 0)];

test('following only the arrow soon catches fish', t => {
  for (const reaction of [.2, .25, .4]) {
    const times = starts.map(start => {
      let when;
      follow(start, 90, ({caught, time}) => { if (caught >= 10) when ??= time; }, reaction);
      return when;
    });
    t.diagnostic(`answering after ${reaction} s, seconds to catch 10 from each start: ${times.map(s => s?.toFixed(0) ?? 'over 90').join(', ')}`);
    assert.ok(times[0] < 45);
    assert.ok(times.filter(Boolean).length >= 6);
  }
});

test('the arrow stays with one fish, never flickers and never points through a reef', t => {
  let changes = 0, time = 0;
  for (const start of starts) {
    let target, way = '', since = 0, off = -9, shown = 0;
    follow(start, 90, now => {
      const {guide, body, shoal} = now;
      if (target && guide.target !== target) {
        // Only a catch, passing it, distance or a reef ends the interest in it.
        const dx = target.x-body.x, dz = target.z-body.z, ahead = dx*Math.sin(body.heading)-dz*Math.cos(body.heading);
        assert.ok(shoal.collected.has(target.id) || ahead < 0 || Math.hypot(dx, dz) > guiding.range || !clearLine(body, target));
      }
      target = guide.target;
      const pointing = guide.way && guide.way !== 'ahead';
      if (pointing) {
        shown += step;
        assert.ok(target && openWater(target) && target.depth <= depthLimit(-target.z));
      }
      if (guide.way === way) return;
      changes++;
      if (way && pointing) assert.ok(now.time-since >= guiding.hold-step);
      if (!way) assert.ok(now.time-off >= guiding.rest-2*step);
      if (pointing) assert.ok(clearLine(body, target), `points through a reef at ${now.time}`);
      if (!guide.way) off = now.time;
      way = guide.way;
      since = now.time;
    });
    time += shown;
  }
  // Appearing, going, turning and lining up each count as a change. Only the time with an arrow counts,
  // or a swim past fewer fish would look steadier.
  t.diagnostic(`${changes} changes in ${starts.length*90} s, shown for ${time.toFixed(0)} s`);
  assert.ok(changes/time < 2.4);
});

test('it points towards the fish, and shows one ahead when the turtle is lined up', () => {
  for (const [dx, dy, way] of [[0, 3, 'down'], [0, -3, 'up'], [4, 0, 'right'], [-4, 0, 'left'], [.5, .5, 'ahead']]) {
    const body = swimmer(240, 100, 10, 0), guide = new Guide();
    const f = {id: 'f', x: body.x+dx, z: body.z-12, depth: 10+dy};
    const shoal = {nearby: [f], collected: new Set()};
    guide.advance(body, shoal, true, true, step);
    assert.equal(guide.way, way);
    Object.assign(body, {x: f.x, depth: f.depth});
    guide.advance(body, shoal, true, true, step);
    assert.equal(guide.way, 'ahead');
  }
});

test('the first arrow brings its words, for long enough to read, and each return brings them again', () => {
  const body = swimmer(240, 100, 10, 0), guide = new Guide(), fish = {id: 'f', x: body.x, z: body.z-15, depth: 10};
  const shoal = {nearby: [fish], collected: new Set()};
  const run = (seconds, learning = true) => {
    const said = {};
    for (let i = 0; i < Math.round(seconds/step); i++) {
      guide.advance(body, shoal, learning, true, step);
      if (guide.words) assert.ok(guide.way);
      said[guide.words] = (said[guide.words] ?? 0)+step;
    }
    return said;
  };
  assert.deepEqual(Object.keys(run(2)), ['Swim into the gold fish!']);
  fish.depth = 13;
  const follow = 'Follow the arrow to a fish!', first = run(20);
  assert.ok(Math.abs(first[follow]-guiding.words) < .05 && first[''] > 10);
  // Lining up again keeps quiet.
  fish.depth = 10;
  assert.deepEqual(Object.keys(run(5)), ['']);
  guide.caught();
  fish.depth = 13;
  assert.ok(!run(guiding.lost-1, false)[follow]);
  assert.ok(Math.abs(run(guiding.help, false)[follow]-guiding.words) < .1);
});

test('it leaves out fish that are too close, too steep, too far round or behind a reef', () => {
  const look = (ahead, side, down, at = [240, 100]) => {
    const body = swimmer(...at, 10, 0), guide = new Guide();
    guide.advance(body, {nearby: [{id: 'f', x: body.x+side, z: body.z-ahead, depth: 10+down}], collected: new Set()}, true, true, step);
    return guide.target;
  };
  assert.ok(look(12, 0, 3));
  for (const miss of [[2, 0, 2], [4, 0, 12], [-8, 0, 3], [3.2, 3.2, 0], [3.2, 7.5, 0], [30, 0, 3]]) assert.equal(look(...miss), null, String(miss));
  // Wherever a reef is in the way, there is no arrow.
  let blocked = 0;
  for (let d = 80; d < 135; d += 3) for (let x = -12; x <= 12; x += 3) {
    const body = swimmer(d, x, 6, 0), f = {id: 'f', x: body.x, z: body.z-14, depth: 9}, guide = new Guide();
    guide.advance(body, {nearby: [f], collected: new Set()}, true, true, step);
    if (clearLine(body, f)) continue;
    blocked++;
    assert.equal(guide.target, null);
  }
  assert.ok(blocked > 20);
});

test('it hides at once when something else matters, and waits a moment before coming back', () => {
  const body = swimmer(240, 100, 10, 0), guide = new Guide();
  const shoal = {nearby: [{id: 'f', x: body.x, z: body.z-15, depth: 13}], collected: new Set()};
  guide.advance(body, shoal, true, true, step);
  assert.equal(guide.way, 'down');
  guide.advance(body, shoal, true, false, step);
  assert.equal(guide.way, '');
  let wait = 0;
  while (!guide.way && wait < 5) {
    guide.advance(body, shoal, true, true, step);
    wait += step;
  }
  assert.ok(Math.abs(wait-guiding.calm) < .05);
});

test('after the lesson it only comes back after a long time near fish, and then rests again', () => {
  const body = swimmer(240, 100, 10, 0), shoal = {nearby: [{id: 'f', x: body.x, z: body.z-15, depth: 13}], collected: new Set()};
  const guide = new Guide(), run = seconds => {
    let shown = 0;
    for (let i = 0; i < Math.round(seconds/step); i++) {
      guide.advance(body, shoal, false, true, step);
      if (guide.way) shown += step;
    }
    return shown;
  };
  assert.equal(run(guiding.lost-1), 0);
  assert.ok(run(guiding.help) > guiding.help-1.5);
  assert.equal(run(3)+run(guiding.lost-5) < 2, true);
  run(10);
  assert.ok(guide.way);
  guide.caught();
  assert.equal(run(guiding.lost-1), 0);
  // With no fish around, time doesn't count.
  const {idle} = guide;
  shoal.nearby = [];
  guide.target = null;
  run(30);
  assert.ok(guide.idle-idle < .1);
});

function storage(saved = {}) {
  const data = new Map(Object.entries(saved));
  return Object.assign(() => ({getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v)}), {data});
}

test('the lesson is remembered, and a player with a best dive of 20 has finished it', () => {
  const learnt = saved => preferences(storage(saved)).values.practice;
  assert.equal(learnt({}), 0);
  assert.equal(learnt({turtleTidePractice: '4'}), 4);
  assert.equal(learnt({turtleTidePractice: '400'}), guiding.enough);
  for (const bad of ['', 'x', '-3', '2.5', 'null']) assert.equal(learnt({turtleTidePractice: bad}), 0);
  assert.equal(guiding.enough, 20);
  assert.equal(learnt({turtleTideBest: '19'}), 0);
  assert.equal(learnt({turtleTideBest: '20'}), guiding.enough);
  assert.equal(learnt({turtleTideDives: '[22,3]'}), guiding.enough);
  assert.equal(learnt({turtleTideBest: '30', turtleTidePractice: '0'}), 0);
  const blocked = preferences(() => { throw new Error('blocked'); });
  assert.equal(blocked.values.practice, 0);
});

test('how often each danger has been explained is remembered on the device', () => {
  const store = storage({turtleTideSharks: '2'}), {values, remember} = preferences(store), game = new GameState();
  assert.deepEqual([values.jellyfish, values.shark], [0, 2]);
  game.update(values);
  remember(game);
  game.update({jellyfish: 1, shark: 3});
  const again = preferences(store).values;
  assert.deepEqual([again.jellyfish, again.shark], [1, 3]);
  for (const bad of ['', 'x', '-3', '2.5', 'null']) assert.equal(preferences(storage({turtleTideJellyfish: bad})).values.jellyfish, 0);
  assert.equal(preferences(() => { throw new Error('blocked'); }).values.shark, 0);
});
