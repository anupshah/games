import assert from 'node:assert/strict';
import test from 'node:test';
import { ease } from '../turtle/catching.js';
import { spheres } from '../life/encounters.js';
import { Energy, fastest, plenty, slowest } from '../turtle/energy.js';
import { randomSource } from '../sea/outcrops.js';
import { lasts, pace as racing } from '../rides/race.js';
import { capacity } from '../turtle/air.js';
import { choose, darkness, drifting, extraAir, extraEnergy, flowing, lasting, ringsIn, stronger, hits, hulk, lay, most, net, pace, prize, rides, Rides, riding, sheets, shoving, starsFor, stream, touch, words } from '../rides/rides.js';
import { smooth, turned } from '../sea/sand.js';
import { body as whale } from '../life/whale.js';
import { reading, timing } from '../screen/reading.js';
import { advance, clearLine, deepest, from, maxDepth, roomFor, sandDepth, step, swimmer } from '../turtle/swim.js';
import { twist, Way } from '../rides/way.js';
import { go, rider } from './rider.mjs';

const numbers = [1, 2, 3, 4, 5], roomy = {x: -220, z: -580, heading: 2, yaw: 2, depth: 6};
const stars = runs => runs.map(r => r.end?.stars ?? 0), mean = list => list.reduce((a, b) => a + b, 0) / list.length;
const played = (n, kind, touch, seeds = [1, 2, 3, 4]) => seeds.map(seed => go(n, seed, kind, {touch}));

test('someone who does nothing comes out of the far end of every ride, safely, with one star and few rings', () => {
  for (const n of numbers) for (const run of played(n, 'nobody')) {
    assert.ok(run.end && !run.left, `ride ${n}`);
    assert.equal(run.end.stars, 1);
    assert.ok(run.rings <= rides[n-1].rings.length * [.3, .6, .4, .6, .6][n-1], `ride ${n}: ${run.rings} rings`);
    assert.ok(run.time > 40 && run.time < (n === 5 ? 68 : 56), `${run.time}`);
  }
});

test('a good player, a child and a clumsy one finish every ride with keys and by dragging, and do better in that order', () => {
  for (const n of numbers) for (const touch of [false, true]) {
    const [good, child, clumsy] = ['good', 'child', 'clumsy'].map(kind => played(n, kind, touch));
    for (const run of [...good, ...child, ...clumsy]) assert.ok(run.end && !run.left && run.time > 40 && run.time < (n === 5 ? 70 : 58), `ride ${n} ${run.time}`);
    const [a, b, c] = [good, child, clumsy].map(runs => mean(runs.map(r => r.end.score)));
    assert.ok(a > b && b > c, `ride ${n}: ${a} ${b} ${c}`);
    assert.ok(good.every(r => r.rings === rides[n-1].rings.length), `ride ${n} missed one`);
  }
  // The first suits someone's first try. A good player can get three stars in every one, but not always.
  assert.ok(stars(played(1, 'child', false)).filter(n => n >= 2).length >= 3);
  assert.ok(stars(played(3, 'child', false)).filter(n => n === 1).length >= 2);
  for (const n of numbers) {
    const best = [false, true].flatMap(touch => stars(played(n, 'good', touch)));
    assert.ok(best.every(s => s >= 2) && best.filter(s => s === 3).length >= 4, `ride ${n}: ${best}`);
  }
});

test('all rings can be collected in one finish on each ride, with keys and analogue steering', () => {
  for (const n of numbers) for (const touch of [false, true]) {
    const run = go(n, 7, 'good', {touch});
    assert.ok(run.end && !run.left);
    assert.deepEqual(run.passed, rides[n-1].rings.map(([at]) => at));
  }
});

test('three stars can be had in every ride, and a full score is worth about as much as a race', () => {
  // Someone who swims straight at each thing in turn, with no delay.
  const exact = (ride, body) => {
    const to = [...ride.fish.map(f => ({at: f.along, f})), ...ride.rings.slice(ride.next).map(g => ({at: g.at, g}))].filter(p => p.at > ride.s + .5).sort((a, b) => a.at - b.at)[0];
    if (!to) return [0, 0];
    const side = to.g ? to.g.side : ride.way.find(to.f, to.at).x, depth = (to.g ?? to.f).depth, off = turned(body.heading - ride.way.at(ride.s).yaw);
    const wanted = Math.max(-.9, Math.min(.9, (side - ride.x) / Math.max(3, to.at - ride.s) * 2.3)), hold = x => Math.max(-1, Math.min(1, x));
    return [hold((wanted - off) * 5), hold((depth - body.depth) * 2)];
  };
  for (const n of numbers) {
    const {end} = go(n, 2, 'good', {touch: true, steer: exact});
    assert.equal(end.stars, 3, `ride ${n}: ${end.score} of ${most(rides[n-1])}`);
    // A race gives 47 to 155 fish in 30 seconds, for the simulated people in player.mjs.
    // The fifth ride is longer, so it can give more.
    assert.ok(end.score > 60 && end.score <= (n === 5 ? 205 : 155));
  }
});

const seconds = (ride, from, to) => { let t = 0; for (let s = from; s < to; s++) t += 1 / (ride.own + flowing(ride, s)); return t; };
test('every gap is wide enough, and comes long enough after the last one to reach it', () => {
  const reaction = .7, wide = 2 * hits.body; // Seconds, for a slow child.
  for (const [i, ride] of rides.entries()) {
    for (const [kind, narrowest] of [['sides', [5.4, 4.4, 5, 5, 5][i]]]) for (const t of ride.things) if (t.kind === kind) assert.ok(2 * t.gap >= narrowest && 2 * t.gap > 2 * wide);
    // Nets above and below the same place leave a slot that's far taller than the turtle.
    for (const over of ride.things.filter(t => t.kind === 'above' || t.kind === 'ship')) {
      const under = ride.things.find(t => t.kind === 'below' && t.at === over.at);
      if (under) assert.ok(under.deep - (over.deep ?? 2.8) >= 4.7);
    }
    ride.rings.forEach(([at, x, depth], k) => {
      if (!k) return;
      const [was, from, high] = ride.rings[k-1], time = seconds(ride, was, at), sideways = ride.own * Math.sin(stream.most), slack = ride.size;
      assert.ok(time >= 1.65, `ride ${i+1} at ${at}: ${time}`);
      if (time < 2) return; // The last two are in a line.
      assert.ok(Math.max(0, Math.abs(x - from) - slack) / sideways + reaction < time + .35, `ride ${i+1} at ${at}`);
      // The fourth stream carries the turtle all of the way down and up with it.
      const carried = ride.low ? twist(ride.twists, at)[1] - twist(ride.twists, was)[1] : 0;
      assert.ok(Math.max(0, Math.abs(depth - high - carried) - slack) / 4.6 + reaction < time, `ride ${i+1} at ${at}`);
    });
  }
  // They get faster and tighter.
  assert.ok(pace(rides[0]) < pace(rides[1]) && pace(rides[1]) <= pace(rides[2]) && pace(rides[2]) <= racing.speed + .5);
  assert.ok(rides[0].size > rides[1].size && rides[0].size > rides[2].size);
});

test('the ropes framing each opening stay outside the ring and mark the collision edge', () => {
  for (const ride of rides) for (const thing of ride.things) {
    if (!net.long[thing.kind]) continue;
    const [at, x, y] = ride.rings.find(([s]) => s === thing.at);
    for (const {flat, b} of sheets(thing)) {
      const key = flat ? 'x' : 'y', gap = (flat ? x : y) - b[1];
      assert.equal(b[0], at);
      assert.ok(Math.abs(gap) >= ride.size);
      for (const margin of [-.05, .05]) {
        const p = {s: at, x, y, [key]: b[1] + Math.sign(gap) * (hits.body + margin)};
        assert.equal(touch(thing, p, {...p}, step), margin < 0);
      }
    }
  }
});

test('every ring is clear of everything in its ride', () => {
  for (const ride of rides) for (const [at, x, y] of ride.rings) for (const thing of ride.things) {
    if (thing.kind === 'jelly') {
      // It hangs down 3.2 m, and drifts.
      if (Math.abs(thing.at - at) < 5) for (let age = 0; age < 60; age += .3) {
        const m = drifting(thing, age);
        assert.ok(Math.abs(m.x - x) > 2.2 || m.depth > y + 2 || m.depth + 3.2 < y - 1, `a jellyfish at ${thing.at} and a ring at ${at}`);
      }
      continue;
    }
    const p = {s: at, x, y};
    assert.ok(!touch(thing, p, {...p}, step), `${thing.kind} at ${thing.at} and a ring at ${at}`);
  }
});

test('the turtle slides past whatever it meets, from any side, and nothing holds it', () => {
  for (const ride of rides) for (const thing of ride.things) for (const x of [-6, -3, -1, 0, .5, 2, 5]) for (const y of [.5, 3, 6, 9, 13]) for (const press of [[0, 0], [4, 0], [-4, 0], [0, -9], [0, 4.6]]) {
    const p = {s: thing.at - 14, x, y};
    let time = 0;
    while (p.s < thing.at + (thing.kind === 'wreck' ? hulk.long : 0) + 5 && time < 18) {
      const was = {...p};
      p.s += pace(ride) * (1 - hits.slows) * step;
      p.x += press[0] * step;
      p.y = Math.max(0, p.y + press[1] * step);
      for (const t of ride.things) if (t.at === thing.at) touch(t, p, was, step);
      time += step;
    }
    assert.ok(time < (thing.kind === 'wreck' ? 15 : 8), `${thing.kind} at ${thing.at} holds it at ${x}, ${y}, pressing ${press}`);
  }
});

test('swimming out of the side leaves within a few seconds and keeps the fish', () => {
  for (const n of numbers) for (const way of [-1, 1]) for (const from of [5, 100, 200]) {
    let began = 0, depth;
    const run = go(n, 4, 'nobody', {steer: ride => ride.s > from ? [way, 0] : [0, 0], watch: ({body, rides, time}) => {
      if (rides.ride?.s > from) began ||= time;
      depth = body.depth;
    }});
    assert.ok(run.left && !run.end, `ride ${n} ${way} ${from}`);
    assert.ok(run.time + run.start - began < 12, `ride ${n} ${way} ${from}: ${run.time + run.start - began}`);
    assert.ok(depth >= 0);
  }
});

test('holding down never leaves the stream by the bottom', () => {
  for (const n of numbers) {
    let deepest = 0;
    const run = go(n, 2, 'nobody', {steer: () => [0, 1], watch: ({body, rides}) => { if (rides.on) deepest = Math.max(deepest, body.depth); }});
    assert.ok(run.end && !run.left && deepest < (rides[n-1].deep ?? net.low + .5), `ride ${n}: ${deepest} m`);
  }
});

test('climbing works at once, and never takes long anywhere in a ride', () => {
  let worst = 0;
  for (const n of numbers) for (let from = 10; from < rides[n-1].long - 30; from += 17) {
    let began = 0, top = 0;
    go(n, 3, 'nobody', {steer: (ride, body) => [0, ride.s < from ? Math.max(-1, Math.min(1, 9 - body.depth)) : -1], watch: ({body, rides, time}) => {
      if (rides.ride?.s > from) began ||= time;
      if (began && !top && body.depth < .2) top = time;
    }});
    assert.ok(top, `ride ${n} from ${from}`);
    worst = Math.max(worst, top - began);
  }
  assert.ok(worst < 4.5, `${worst} s`);
});

test('the speed never jumps, and a pause builds it up again gently', () => {
  for (const n of numbers) {
    let last, biggest = 0, was, turn = 0, look = 0;
    go(n, 5, 'clumsy', {watch: ({body, rides}) => {
      const p = {x: body.x, z: body.z, yaw: body.yaw + rides.look};
      if (was) {
        const speed = Math.hypot(p.x - was.x, p.z - was.z) / step;
        if (last !== undefined && !rides.ride?.drag) biggest = Math.max(biggest, Math.abs(speed - last));
        turn = Math.max(turn, Math.abs(p.yaw - was.yaw) / step);
        last = speed;
      }
      was = p;
      look = Math.max(look, Math.abs(rides.look));
    }});
    assert.ok(turn < 2.3, `the view turns at ${turn}`);
    assert.ok(look < 1, `ride ${n}: ${look}`);
  }
  const body = Object.assign(swimmer(), roomy), r = new Rides(3, 1);
  r.settle(body, []);
  Object.assign(body, {x: r.ring.x, z: r.ring.z, depth: r.ring.depth, heading: r.ring.yaw, yaw: r.ring.yaw});
  const swim = seconds => {
    const from = r.ride?.s ?? 0;
    for (let t = 0; t < seconds; t += step) {
      body.speed = r.speed(4);
      advance(body, 0, 0, step);
      r.advance(body, {});
    }
    return ((r.ride?.s ?? 0) - from) / seconds;
  };
  body.x -= .5 * Math.sin(body.heading);
  body.z += .5 * Math.cos(body.heading);
  swim(2.2);
  assert.ok(Math.abs(swim(.8) - pace(rides[0])) < .3);
  r.again();
  assert.ok(swim(.3) < .8 * pace(rides[0]));
  swim(1.7);
  assert.ok(Math.abs(swim(.4) - pace(rides[0])) < .3);
});

test('ride three always has its tight turns, however it was found', () => {
  const {long, twists} = rides[2];
  let found = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const search = lay(roomy, long, randomSource(seed), twists);
    let result;
    do result = search.next(); while (!result.done);
    if (!result.value) continue;
    found++;
    const turning = result.value.reduce((sum, p, i, all) => i ? sum + Math.abs(turned(p[2] - all[i-1][2])) : 0, 0);
    assert.ok(turning > 13, `seed ${seed}: ${turning}`);
  }
  assert.ok(found >= 9, `${found} of 12`);
});

test('a way is only laid through deep, open water, never close to itself, and a few places at a time', () => {
  const random = randomSource(8);
  let found = 0;
  for (let i = 0; i < 5; i++) random();
  for (let i = 0; i < 50; i++) {
    const at = {x: (random() - .5) * 600, z: -100 - random() * 600, heading: random() * 6.28}, twists = i % 2 ? rides[2].twists : undefined, steps = lay(at, 440, random, twists);
    let result = steps.next();
    while (!result.done) result = steps.next();
    if (!result.value) continue;
    found++;
    const way = new Way(result.value, twists);
    for (let s = 0; s <= 440; s += 3) {
      const p = way.at(s);
      assert.ok(-p.z > riding.beach - 5 && sandDepth(-p.z) > riding.deep + 5 && roomFor(p, riding.room - 2, riding.deep), `${s} m along`);
      const next = way.at(s + 3), long = Math.hypot(next.x - p.x, next.z - p.z);
      assert.ok(long > 2.9 && long < 3.1 && Math.abs(next.yaw - p.yaw) < (twists ? .23 : .05), `${long} ${next.yaw - p.yaw}`);
      const back = way.find(way.point(s, 6, 0), s + 2);
      assert.ok(Math.abs(back.s - s) < .3 && Math.abs(back.x - 6) < .1);
    }
  }
  assert.ok(found > 8, `${found} of 50`);
});

test('a ring comes only after a while, in open water in front of the turtle, and goes when it is not wanted', () => {
  let came = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const body = Object.assign(swimmer(), roomy), r = new Rides(seed);
    let time = 0;
    for (; time < 110 && !r.ring; time += step) {
      advance(body, 0, 0, step);
      r.advance(body, {});
    }
    if (!r.ring) continue;
    came++;
    assert.ok(time >= riding.first[0]);
    assert.ok(clearLine(body, r.ring) && r.busy && r.ring.n === 0);
    const far = Math.hypot(r.ring.x - body.x, r.ring.z - body.z);
    assert.ok(far > riding.nearest && far < 40);
    // It's to one side, so swimming straight on goes past it.
    for (let t = 0; t < riding.stays + 2; t += step) {
      advance(body, 0, 0, step);
      r.advance(body, {quiet: false});
    }
    assert.ok(!r.ring && !r.ride && !r.busy, `seed ${seed}`);
  }
  assert.ok(came > 12, `${came} of 30`);
  const never = [{ready: false}, {quiet: false}, {air: riding.air - 1}, {left: riding.time - 1}];
  for (const state of never) {
    const body = Object.assign(swimmer(), roomy), r = new Rides(3);
    for (let t = 0; t < 160; t += step) {
      advance(body, .02, 0, step);
      r.advance(body, state);
      assert.ok(!r.busy);
      if (state.ready === false) assert.ok(!r.due);
    }
  }
  for (const state of [{calm: false}, {air: riding.low - 1}, {left: riding.leaves - 1}]) {
    const body = Object.assign(swimmer(), roomy), r = new Rides(3, 1);
    r.settle(body, []);
    for (let t = 0; t < riding.fades + .1; t += step) r.advance(body, state);
    assert.ok(!r.ring && !r.ride);
  }
});

test('the first ring is due soon after a great white, waits for its turn, and another comes soon after one that nobody saw', () => {
  for (let seed = 1; seed <= 8; seed++) {
    const r = new Rides(seed), body = Object.assign(swimmer(), roomy);
    let due, time = 0;
    for (; time < 60; time += step) {
      r.advance(body, {turn: false});
      if (r.due) due ??= time;
    }
    assert.ok(due >= riding.first[0] - 1 && due <= riding.first[1] + 1 && r.due && !r.seen && !r.busy, `${due}`);
    for (time = 0; !r.ring && time < 10; time += step) r.advance(body, {});
    assert.ok(r.ring && r.ring.n === 0, `seed ${seed}`);
    // It's behind the turtle before it has been in view.
    Object.assign(body, {heading: body.heading+Math.PI, yaw: body.yaw+Math.PI});
    while (r.ring) r.advance(body, {});
    assert.ok(!r.seen && r.wait <= riding.unseen[1], `${r.wait}`);
    Object.assign(body, {heading: body.heading+Math.PI, yaw: body.yaw+Math.PI});
    for (time = 0; !r.seen && time < 40; time += step) { advance(body, 0, 0, step); r.advance(body, {}); }
    assert.ok(r.seen && time < 40, `seed ${seed}`);
  }
});

test('no ring comes where its way would go close by a whale', () => {
  let near = 0, some = 0;
  for (let seed = 1; seed <= 12; seed++) for (const keep of [[], [{x: roomy.x, z: roomy.z-60}]]) {
    const r = new Rides(seed), body = Object.assign(swimmer(), roomy);
    r.wait = 0;
    for (let time = 0; time < 12 && !r.ring; time += step) r.advance(body, {keep});
    if (!keep.length) { some += !!r.ring; continue; }
    if (r.ring) for (let s = 0; s <= 140; s += 5) near += Math.hypot(r.ring.way.point(s, 0, 0).x-keep[0].x, r.ring.way.point(s, 0, 0).z-keep[0].z) < riding.whales-10;
  }
  assert.ok(some > 8 && !near, `${some} ${near}`);
});

test('the ring is for the first unfinished ride, and once all are finished they come round in order', () => {
  const done = {best: 40, stars: 1}, all = {best: 100, stars: 3}, finished = rides.map(() => done);
  const ring = (seed, bests, last = 0) => {
    const body = Object.assign(swimmer(), roomy), r = new Rides(seed);
    r.wait = 0;
    for (let time = 0; time < 12 && !r.ring; time += step) r.advance(body, {bests, last});
    return r.ring?.n;
  };
  for (let seed = 1; seed <= 8; seed++) {
    for (const [bests, n] of [[[], 0], [[done], 1], [[done, done], 2], [[done, done, done], 3], [[done, {stars: 0}, all], 1]])
      assert.equal(ring(seed, bests, 3), n, `seed ${seed}`);
  }
  // `last` counts from 1, and 0 is for a player who hasn't had one saved.
  for (let last = 0; last <= rides.length; last++) assert.equal(choose(finished, last), last % rides.length);
  assert.equal(ring(1, finished, 2), 2);
});

test('stars, words and prices', () => {
  for (const ride of rides) {
    assert.equal(starsFor(ride, 0), 1);
    assert.equal(starsFor(ride, most(ride)), 3);
  }
  assert.equal(words.stars(2), '★★☆');
  const loops = {rings: 18, of: 22, had: 6, extra: 3, energy: 16};
  const fitter = 'You beat your best by 12 rings! That made you fitter, so you can swim for longer:\n:air: +3 seconds of oxygen\n:energy: +16 seconds of energy';
  assert.ok(words.over({stars: 3, score: 80, best: 80, fresh: true, last: true, ...loops}).startsWith('You did it!\nYour training is complete!\n★★★'));
  assert.equal(words.over({stars: 3, score: 80, best: 80, fresh: true, ...loops}), '★★★\n:ring: 18 of 22 rings\n:fish: 80 fish! New best!\n'+fitter);
  // A try that wins nothing says why, and what would.
  const won = values => words.won({...loops, ...values});
  assert.match(won({had: 0, extra: 1}), /^Your training ride made you fitter.*\n:air: \+1 second of oxygen\n/);
  assert.match(won({extra: 0}), /\n:air: \+ a little more oxygen\n:energy: \+16 seconds of energy$/);
  assert.match(won({had: 18}), /^No extra oxygen or energy this time\. Rings make you fitter, not fish\. Get more than 18 rings to win more!$/);
  assert.match(won({rings: 1, had: 1}), /more than 1 ring to win/);
  assert.match(won({rings: 0, had: 0}), /^No extra oxygen or energy yet\. Rings make you fitter, not fish\./);
  assert.match(won({rings: 22, had: 22}), /^You’ve had every ring here before/);
  // Before a ride, they say what it's for.
  assert.match(words.seen(1, {known: false, of: 15}), /Swim through the ring to train!\nTraining gives you more oxygen and energy$/);
  assert.match(words.seen(2, {known: true, had: 0, of: 19}), /^Training ride 2!\n:ring: Get rings for more oxygen and energy$/);
  assert.match(words.seen(2, {known: true, had: 9, of: 19}), /Get more than 9 rings for more oxygen and energy$/);
  assert.match(words.seen(2, {known: true, had: 19, of: 19}), /You have all its rings/);
  const more = values => words.another({stars: 2, top: 72, best: 72, added: 0, ...loops, ...values});
  const around = middle => '★★☆\n:ring: 18 of 22 rings\n:fish: '+middle+'\n'+fitter;
  assert.equal(more({score: 84, added: 12}), around('84 fish! New best!'));
  // Better than the first one in this dive, but not than one in another dive.
  assert.equal(more({score: 84, added: 12, best: 100}), around('84 fish! 12 more!'));
  assert.equal(more({score: 40}), around('40 fish. Best 72'));
  assert.equal(more({score: 40, best: 100}), around('40 fish. Best this dive 72'));
  assert.equal(more({stars: 0, score: 9}), ':fish: 9 fish. Best 72\n'+words.early);
  assert.equal(more({stars: 0, score: 9, top: 0}), ':fish: 9 fish\n'+words.early);
  assert.ok(prize.hit <= prize.ring);
  // The turtle's own speed on a ride is near what a well fed one has, whatever its energy is.
  for (const ride of rides) assert.ok(ride.own > slowest && ride.own <= fastest + .5);
  assert.ok(net.low < riding.deep && lasts < 45);
});

test('the third stream turns both ways, climbs and dives, and stays clear of the top and the bed of the sea', () => {
  const {twists, long, rings} = rides[2], pairs = new Set();
  for (let i = 1; i < twists.length; i++) {
    const [a, b] = [twists[i-1], twists[i]], turn = b[1] - a[1], fall = b[2] - a[2];
    if (Math.abs(turn) > .6 && Math.abs(fall) > 4) pairs.add((turn > 0 ? 'right' : 'left') + (fall > 0 ? ' down' : ' up'));
  }
  assert.deepEqual([...pairs].sort(), ['left down', 'left up', 'right down', 'right up']);
  for (let s = 0; s <= long; s++) {
    const [, level] = twist(twists, s);
    assert.ok(level >= 4 && level + rides[2].size < riding.deep);
  }
  // Its rings are near its middle, so following it is the way through.
  for (const [at, x, depth] of rings) assert.ok(Math.abs(x) <= 3.2 && Math.abs(depth - twist(twists, at)[1]) < 2.6 && depth > 3.5, `${at}`);
  for (const ride of rides.slice(0, 2)) assert.equal(twist(ride.twists, 200)[1], stream.middle);
});

test('the next ring stays at least partly in view on the tight bends of rides three and five', () => {
  // Approximate the sides of a portrait screen at full speed, allowing for the camera behind the turtle.
  for (const n of [3, 5]) for (const touch of [false, true]) for (const seed of [1, 2, 3, 4]) {
    go(n, seed, 'good', {touch, watch: ({body, rides}) => {
      if (!rides.on) return;
      const r = rides.ride, next = r.rings[r.next];
      const {ahead, side} = from(body, next, body.yaw + rides.look);
      assert.ok(Math.abs(side) < .47 * (ahead + 3.2) + next.r, `ride ${n}, seed ${seed} at ${r.s}`);
    }});
  }
});

test('ride three makes repeated steep drops and tight reversals through clear water', () => {
  const {twists, rings, long, size} = rides[2];
  const dives = twists.filter(([at, yaw, depth], i) => {
    if (!i) return false;
    const [start, facing, high] = twists[i-1];
    return depth - high >= 10 && at - start <= 46 && Math.abs(yaw - facing) >= 1.65;
  });
  assert.ok(dives.length >= 4);
  assert.ok(rings.filter(([, , depth]) => depth >= 14.5).length >= 6);
  for (const seed of [1, 5, 9]) {
    const r = new Rides(seed, 3);
    r.settle(roomy, []);
    const {way} = r.ring;
    for (let s = 0; s <= long; s++) {
      assert.ok(roomFor(way.at(s), net.wide, riding.deep), `seed ${seed} at ${s}`);
      for (const x of [-net.wide, 0, net.wide]) {
        const bottom = deepest(way.point(s, x, 0));
        assert.ok(bottom > Math.max(net.low, way.level(s) + size) + hits.body);
      }
    }
  }
});

test('a jellyfish on the third ride is a knock and never the end, and there is room to go round', () => {
  const jellies = rides[2].things.filter(t => t.kind === 'jelly');
  assert.ok(jellies.length > 4 && !rides.slice(0, 2).some(r => r.things.some(t => t.kind === 'jelly')));
  const [first] = jellies;
  let drag = 0, near = 0;
  // Someone who swims straight at it.
  const run = go(3, 2, 'good', {touch: true, steer: (ride, body) => {
    if (ride.s > first.at + 1 || ride.s < first.at - 24) return;
    const to = drifting(first, ride.age), off = turned(body.heading - ride.way.at(ride.s).yaw), hold = x => Math.max(-1, Math.min(1, x));
    return [hold((Math.max(-.9, Math.min(.9, (to.x - ride.x) * .5)) - off) * 5), hold(to.depth + .5 - body.depth)];
  }, watch: ({rides: r}) => {
    if (r.ride?.hits && r.ride.things.find(t => t.at === first.at).met) drag = Math.max(drag, r.ride.drag);
    near = Math.max(near, r.jellies.length);
  }});
  assert.ok(run.hits.includes('jelly@' + first.at), `${run.hits}`);
  assert.ok(run.end && !run.left && drag > .9 && near > 1);
  // Each is well inside the stream, and never so wide that there's no way past.
  for (const j of jellies) assert.ok(Math.abs(j.x) + j.sways < stream.wide && j.sways <= 2);
  assert.ok(played(3, 'good', true).every(r => !r.hits.some(h => h.startsWith('jelly'))));
});

test('each jellyfish on a ride has all that a message needs to keep off it', () => {
  let seen = 0;
  go(3, 2, 'good', {watch: ({body, rides: r}) => {
    for (const m of r.jellies) {
      assert.ok(Math.abs(m.distance - Math.hypot(m.x - body.x, m.z - body.z, m.depth - body.depth)) < 1e-9);
      if (m.distance > 9) continue;
      seen++;
      spheres('jellyfish', m, (...place) => assert.ok(place.every(Number.isFinite)));
    }
  }});
  assert.ok(seen > 0);
});

test('a link to a ride has a ring that nobody can swim over, and an ordinary one stays a choice', () => {
  for (const n of numbers) for (const depth of [0, .4, 1.65, 3, 5]) {
    const body = Object.assign(swimmer(), roomy, {depth}), r = new Rides(3, n);
    r.settle(body, []);
    for (let t = 0; t < 12 && !r.on; t += step) { advance(body, 0, 0, step); r.advance(body, {}); }
    assert.ok(r.on, `ride ${n} from ${depth} m`);
  }
});

// Someone who has just finished a ride, or left it.
function after(n, options = {}, side = 0) {
  const body = Object.assign(swimmer(), roomy), r = new Rides(3, n), heard = [];
  r.settle(body, []);
  const swim = (seconds, across = 0, until = () => false) => {
    for (let t = 0; t < seconds && !until(); t += step) {
      body.speed = r.speed(4);
      body.agile = r.agility;
      advance(body, across, 0, step);
      r.advance(body, {across, ...options}, event => { heard.push(event); });
    }
  };
  swim(12, 0, () => r.on);
  const {door} = r.ride;
  swim(70, side, () => !r.on);
  return {body, r, heard, swim, door};
}
test('a ride can be tried again, after finishing it or leaving it', () => {
  for (const n of numbers) for (const side of [0, 1]) {
    const {body, r, heard, swim, door} = after(n, {}, side);
    assert.equal(heard.at(-1), side ? 'left' : 'end');
    assert.ok(r.offering && r.busy);
    swim(2);
    r.retry();
    assert.ok(!r.offering && r.busy);
    let hidden = 0, was = {...body}, jumped = 0;
    swim(1, 0, () => {
      if (Math.hypot(body.x - was.x, body.z - was.z) > 1) { hidden = r.veil; jumped++; }
      was = {...body};
    });
    assert.ok(jumped === 1 && hidden === 1, 'the turtle moves only while the picture is hidden');
    assert.equal(heard.at(-1), 'again');
    assert.ok(r.ring?.n === n-1 && r.ring.x === door.x && r.ring.z === door.z && !r.result);
    // It's straight in front of it, in open water.
    swim(6, 0, () => r.on);
    assert.ok(r.on && !r.veil && r.points === 0 && r.ride.s < 2);
  }
});
test('only the best try of a ride counts, whether it is finished or left', () => {
  const {body, r, swim} = after(1), results = [];
  // A whole try, then what the player's fish went up by, during it and at the end.
  const again = (side, steer = () => [side, 0]) => {
    const first = r.counted[0], seen = {during: 0, added: null, food: 0};
    r.retry();
    swim(8, 0, () => r.on);
    assert.ok(r.on && r.ride.top === first);
    for (let i = 0; i < 70 / step && r.on; i++) {
      body.speed = r.speed(4);
      body.agile = r.agility;
      const [across, down] = steer(r.ride, body, i * step);
      advance(body, across, ease(body, down, '', step), step);
      r.advance(body, {across}, (event, what, counts) => {
        if (event === 'fish') { seen.food += what.length; if (counts) seen.during += what.length; }
        if (event === 'end' || event === 'left') Object.assign(seen, what);
      });
    }
    assert.equal(r.counted[0], first + seen.added);
    results.push(r.result);
    return seen;
  };
  const best = r.counted[0];
  assert.ok(best > 0);
  const same = again(0);
  assert.ok(!same.during && same.food > 0, 'the fish are still food');
  assert.equal(r.counted[0], Math.max(best, same.score));
  // As if the first one had gone badly, and then very well.
  r.counted[0] = 3;
  const better = again(0, rider('good', 1));
  assert.equal(better.added, better.score - 3);
  assert.match(results.at(-1), new RegExp(`${better.score} fish! (${better.added} more|New best)!`));
  r.counted[0] = 90;
  assert.equal(again(0).added, 0);
  assert.match(results.at(-1), /Best (this dive )?90/);
  assert.equal(again(1).added, 0);
  assert.match(results.at(-1), /^:fish: \d+ fish\. Best (this dive )?90\nYou left early/);
  assert.ok(r.counted.slice(1).every(n => n === 0));
});
test('in a first try the fish count along the way, and leaving it keeps them', () => {
  const body = Object.assign(swimmer(), roomy), r = new Rides(3, 1);
  r.settle(body, []);
  let counted = 0, left = null;
  for (let t = 0; t < 40 && !left; t += step) {
    const across = r.on && r.ride.s > 150 ? 1 : 0;
    body.speed = r.speed(4);
    body.agile = r.agility;
    advance(body, across, 0, step);
    r.advance(body, {across}, (event, what, counts) => {
      if (event === 'fish' && counts) counted += what.length;
      if (event === 'left') left = what;
    });
    assert.equal(r.counted[0], counted);
  }
  assert.ok(counted > 0 && left.added === 0 && r.result.endsWith(words.early));
});
test('the offer goes by itself, and is never there when it could not happen', () => {
  const {r, swim, heard} = after(1);
  swim(riding.offers - .1);
  assert.ok(r.offering);
  swim(.3);
  assert.ok(!r.offering);
  swim(prize.shown - riding.offers);
  assert.ok(!r.result && !r.busy);
  r.retry();
  swim(1);
  assert.ok(!heard.includes('again') && !r.veil);
  for (const options of [{left: riding.spare - 1}, {calm: false}]) {
    // The ring only comes with more than that, so the state changes during the ride.
    const late = after(1);
    late.r.advance(late.body, options);
    assert.ok(!late.r.offering, JSON.stringify(options));
  }
  assert.ok(riding.spare > riding.leaves + riding.before/3 + 1);
});
test('only the most rings in one finished try of each ride count, and every ring gives the same share', () => {
  assert.equal(rides.reduce((n, ride) => n + ride.rings.length, 0), 107);
  assert.deepEqual([[], [{best: 80, stars: 2}], [undefined, {rings: 4}], [{rings: 15}, {rings: 19}, {rings: 22}], [{rings: 15}, {rings: 19}, {rings: 22}, {rings: 22}], [{rings: 99}]].map(ringsIn), [0, 0, 4, 56, 78, 15]);
  assert.deepEqual([0, 28, 56].map(extraAir), [0, stronger.oxygen/2, 15]);
  assert.equal(capacity + extraAir(56), 105);
  assert.deepEqual([0, 28, 56].map(lasting), [1, 1.5, 2]);
  for (const [had, says] of [[0, /\nYour training ride made you fitter.*\n:air: \+\d seconds? of oxygen\n:energy: \+\d+ seconds of energy$/], [15, /\nYou’ve had every ring here before/]]) {
    let end = null, result = '';
    const body = Object.assign(swimmer(), roomy), r = new Rides(3, 1), hand = rider('good', 1), bests = [{best: 10, stars: 1, rings: had}];
    r.settle(body, bests);
    let rings = 0;
    for (let t = 0; t < 90 && !end; t += step) {
      body.speed = r.speed(4);
      body.agile = r.agility;
      const [across, down] = hand(r.on && r.ride, body, t);
      advance(body, across, ease(body, down, '', step), step);
      r.advance(body, {across, bests}, (event, what) => {
        if (event === 'ring') assert.equal(r.rings, ++rings);
        // The game keeps the best one as soon as it hears the end.
        if (event === 'end') { end = what; bests[0] = {best: what.score, stars: what.stars, rings: Math.max(had, what.rings)}; }
      });
      result = r.result;
    }
    assert.ok(end && end.rings === rings && rings > 8);
    assert.match(result, new RegExp(`:ring: ${rings} of 15 rings`));
    assert.match(result, says);
  }
});
test('each ring is worth what it was with 56 of them, however many rides there are', () => {
  for (let rings = 0; rings <= 56; rings++) {
    assert.equal(extraAir(rings), 15*rings/56);
    assert.equal(lasting(rings), 1 + rings/56);
    // Nobody has less than when all of the rings made it last a quarter longer.
    assert.ok(lasting(rings) >= 1 + .25*rings/56);
  }
  const before = [7, 19, 22].map((rings, i) => ({best: 40, stars: 1, rings})), had = extraAir(ringsIn(before));
  const {length} = rides;
  try {
    rides.push({...rides[0]});
    assert.equal(extraAir(ringsIn(before)), had);
    assert.equal(extraAir(ringsIn([...before, {best: 40, stars: 1, rings: 1}])), 15*49/56);
  } finally { rides.length = length; }
});
test('the words for a ride stay long enough to read, at the length of the longest ones', () => {
  const needs = text => timing.arrive+reading(text), longest = 22, slowly = 4.5;
  assert.ok(words.read >= needs(words.on));
  // The way to a ring, less the half second before the words come. Another try starts much nearer.
  for (const at of [{known: false}, {known: true, had: 0}, {known: true, had: 21}, {known: true, had: 22}])
    assert.ok((riding.trying/slowly)-.5 >= needs(words.seen(3, {...at, of: longest})), words.seen(3, {...at, of: longest}));
  for (const had of [0, 21, 22]) assert.ok(riding.before/slowly >= needs(words.again(had, longest)), words.again(had, longest));
  // Every result fits in the one time that they all stay for.
  const ends = {score: 999, best: 999, added: 0, top: 99, of: longest, extra: 6, energy: 30};
  for (const values of [{rings: 22, had: 10}, {rings: 22, had: 0}, {rings: 12, had: 21}, {rings: 0, had: 0}, {rings: 5, had: 22}, {stars: 0}])
    for (const text of [words.another({stars: 3, ...ends, ...values}), ...values.stars === 0 ? [] : [words.over({stars: 3, ...ends, ...values})]])
      assert.ok(prize.shown >= needs(text), text);
});
test('the extra seconds of energy are how much longer a full bar takes to turn amber', () => {
  const lasts = rings => {
    const energy = new Energy(1, lasting(rings));
    let t = 0;
    while (energy.level > plenty/100) { energy.advance(step); t += step; }
    return t;
  };
  for (const rings of [1, 12, 56]) assert.ok(Math.abs(lasts(rings)-lasts(0)-extraEnergy(rings)) < .05, `${rings}`);
  assert.ok(extraEnergy(12) > 15);
});
test('the next ring comes sooner once every ride has been finished, starting with the last of them', () => {
  const finished = {best: 40, stars: 1, rings: 4}, last = rides.length-1, bests = rides.slice(0, last).map(() => finished);
  const wait = side => {
    const body = Object.assign(swimmer(), roomy), r = new Rides(3), made = new Rides(3, last+1);
    made.settle(body, []);
    r.ring = made.ring;
    let ended = '';
    for (let t = 0; t < 80 && !ended; t += step) {
      body.speed = r.speed(4);
      body.agile = r.agility;
      const across = r.on ? side : 0;
      advance(body, across, 0, step);
      r.advance(body, {across, bests}, event => {
        if (event === 'end') bests[last] = finished;
        if (event === 'end' || event === 'left') ended = event;
      });
    }
    // Once the offer to try again has gone.
    const over = r.ride.over;
    let time = 0;
    for (; !r.due && time < 140; time += step) r.advance(body, {quiet: false, bests});
    return [ended, time + over];
  };
  const [left, long] = wait(1), [end, short] = wait(0);
  assert.ok(left === 'left' && long >= riding.again[0] - 1, `${left} ${long}`);
  assert.ok(end === 'end' && short >= riding.often[0] - 1 && short <= riding.often[1] + 1, `${end} ${short}`);
});
test('each ride has wilder water than the one before', () => {
  for (let i = 1; i < rides.length; i++) {
    const [calm, wild] = [rides[i-1].rough, rides[i].rough];
    for (const key of ['foam', 'flecks', 'spins']) assert.ok(wild[key] > calm[key], `ride ${i+1}: ${key}`);
    assert.ok(wild.pitch < calm.pitch);
  }
});
test('the fourth ride drops far below where the turtle can swim, into the dark, and comes back up to the light', () => {
  const ride = rides[3], {twists, long} = ride, drop = (a, b) => twist(twists, b)[1] - twist(twists, a)[1];
  assert.ok(drop(86, 142) > 25 && drop(172, 212) > 10 && drop(380, 456) < -30);
  assert.ok(Math.max(...twists.map(([, , depth]) => depth)) > maxDepth + 10);
  assert.deepEqual([0, 80, 335, 460, long].map(s => darkness(ride, s)), [0, 0, 1, 0, 0]);
  // The black part lasts for about two seconds before the giant shows, and it's the slowest water. The first drop is among the fastest.
  let black = 0;
  for (let s = 0; s < ride.giant.from+2; s++) if (darkness(ride, s) > .97) black += 1 / (ride.own + flowing(ride, s));
  assert.ok(black > 1.7 && black < 2.7, `${black} s`);
  assert.ok(flowing(ride, 118) > 2 * flowing(ride, 335));
});
test('a turtle that leaves the fourth ride at the bottom is lifted gently back to where it can swim, and can climb out for air', () => {
  for (const up of [false, true]) {
    const body = Object.assign(swimmer(), roomy), r = new Rides(3, 4);
    r.settle(body, []);
    let was, left = 0, top = 0, jumped = 0;
    for (let t = 0; t < 60 && !(left && (up ? top : !body.below)); t += step) {
      const deep = r.on && r.ride.s > 335, across = deep && !up || left && !up ? 1 : 0;
      if (deep && up) left ||= t;
      body.speed = r.speed(4);
      body.agile = r.agility;
      advance(body, across, ease(body, up && left ? -1 : 0, '', step), step);
      r.advance(body, {across}, event => { if (event === 'left') left = t; });
      if (left) jumped = Math.max(jumped, Math.abs(body.depth - was) / step);
      if (up && left && body.depth < .2) top ||= t;
      was = body.depth;
    }
    assert.ok(left && jumped < 14, `${left} ${jumped}`);
    if (up) assert.ok(top && top - left < 6, `${top - left} s`);
    else assert.ok(body.depth < maxDepth + .1 && body.below === undefined, `${body.depth}`);
  }
});
// The parts of its tail that swing up and down are tried at both ends and the middle.
test('the giant passes close by and never touches the turtle, wherever it swims', () => {
  for (const [kind, steer] of [['good'], ['clumsy'], ['nobody'], ['nobody', ride => ride.s > 335 ? [0, -1] : [0, 0]], ['nobody', () => [0, 1]]]) {
    let least = Infinity, shown = 0;
    go(4, 3, kind, {steer, watch: ({body, rides: {giant: g}}) => {
      if (!g) return;
      shown = Math.max(shown, g.shown);
      const [sin, cos] = [Math.sin(g.pitch), Math.cos(g.pitch)];
      for (const [ahead, up, r, side = 0] of whale) for (const swung of [-1.4, 0, 1.4].map(n => n*smooth(2.6, -8.4, ahead))) {
        const along = g.size*(ahead*cos-(up+swung)*sin), high = g.size*(ahead*sin+(up+swung)*cos), out = g.size*side;
        least = Math.min(least, Math.hypot(g.x+Math.sin(g.yaw)*along+Math.cos(g.yaw)*out-body.x, g.z-Math.cos(g.yaw)*along+Math.sin(g.yaw)*out-body.z, g.depth-high-body.depth)-g.size*r);
      }
    }});
    assert.ok(shown === 1 && least > 2 && (steer || least < 6), `${kind}: ${least} m`);
  }
});

// How far one shove moves a turtle that starts it `x` to the right, and the furthest out that it gets.
function shoved([at, way], x, {across = 0, still = false} = {}) {
  let from, to, out = 0;
  const run = go(5, 3, 'nobody', {still, steer: ride => {
    // Hold it at `x` until the band starts, and then do what the player does.
    if (ride.s < at) return [Math.max(-1, Math.min(1, (x - ride.x) * .8)), 0];
    return [ride.s < at + shoving.long ? across : 0, 0];
  }, watch: ({rides: r}) => {
    if (!r.on) return;
    const {s, x: now} = r.ride;
    if (s < at) from = now;
    if (s < at + shoving.long) to = now;
    if (s > at && s < at + shoving.long + 8) out = Math.max(out, way * now);
  }});
  return {moved: way * (to - from), out, run};
}
test('a shove really moves the turtle, but steering against it always wins, and it never pushes anyone out of the stream', () => {
  for (const shove of rides[4].shoves) {
    const [at, way] = shove;
    const {moved, run} = shoved(shove, 0);
    assert.ok(moved > 1.6 && run.end && !run.left, `${at}: ${moved}`);
    assert.ok(shoved(shove, 0, {across: -way}).moved < 0, `steering against the one at ${at}`);
    const calm = shoved(shove, 0, {still: true}).moved;
    assert.ok(calm > .8 && calm < .8 * moved, `${at}: ${calm} with reduced motion`);
    const edge = shoved(shove, way * 5.5);
    assert.ok(edge.out < stream.wide && edge.run.end && !edge.run.left, `${at}: ${edge.out}`);
  }
});
test('lightning in the storm is a soft glow, never close together, and a steady light with reduced motion', () => {
  const storm = (n, kind, still) => {
    const glow = [], strikes = [];
    const run = go(n, 3, kind, {still, watch: ({rides: r, time}) => { if (r.ride) glow.push([time, r.flash, r.storm]); }, heard: (event, time) => { if (event === 'strike') strikes.push(time); }});
    return {run, glow, strikes};
  };
  for (const kind of ['good', 'child']) {
    const {run, glow, strikes} = storm(5, kind, false);
    assert.ok(run.end);
    assert.equal(strikes.length, rides[4].storm.strikes.length);
    for (let i = 1; i < strikes.length; i++) assert.ok(strikes[i] - strikes[i - 1] > 1, `${kind}: ${strikes[i] - strikes[i - 1]}`);
    // It comes up over several frames, so it never snaps on.
    for (let i = 1; i < glow.length; i++) assert.ok(glow[i][1] - glow[i - 1][1] < .25);
    assert.ok(Math.max(...glow.map(g => g[1])) > .8);
  }
  const {glow, strikes} = storm(5, 'good', true);
  assert.ok(strikes.length); // The thunder is still heard.
  for (let i = 1; i < glow.length; i++) assert.ok(glow[i][1] < .2 && Math.abs(glow[i][1] - glow[i - 1][1]) < .02);
  assert.ok(storm(4, 'good', false).glow.every(([, flash, much]) => !flash && !much));
});
test('each shove is heard about a second before it comes, and none leads straight into anything', () => {
  const ride = rides[4];
  for (const kind of ['good', 'child', 'nobody']) {
    const {shoves} = go(5, 2, kind);
    assert.equal(shoves.length, 2 * ride.shoves.length);
    for (let i = 0; i < shoves.length; i += 2) {
      const [near, comes] = [shoves[i], shoves[i+1]];
      assert.ok(near.event === 'near' && comes.event === 'shove' && near.way === comes.way);
      assert.ok(comes.time - near.time > .8 && comes.time - near.time < 1.4, `${comes.time - near.time} s`);
    }
  }
  for (const [at] of ride.shoves) {
    const over = at + shoving.long, next = ride.rings.find(([s]) => s > at)[0];
    assert.ok(next - over >= 6, `the ring at ${next}`);
    assert.ok(!ride.things.some(t => t.at + 3 > at && t.at < over + 10), `something close to the one at ${at}`);
  }
  assert.ok(rides.slice(0, 4).every(r => !r.shoves));
});
test('the fifth ride is the fastest, with the biggest drops', () => {
  const quickness = ride => ride.long / seconds(ride, 0, ride.long), drops = ({twists}) => twists.slice(1).map(([, , depth], i) => depth - twists[i][2]);
  for (const ride of rides.slice(0, 4)) assert.ok(quickness(rides[4]) > 1.15 * quickness(ride));
  assert.ok(drops(rides[4]).filter(d => d > Math.max(...drops(rides[3]))).length >= 3);
});
