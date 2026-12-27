import assert from 'node:assert/strict';
import test from 'node:test';
import { banks } from '../sea/banks.js';
import { onBank, placeOf } from '../sea/areas.js';
import { reach } from '../turtle/catching.js';
import { ReefFish, apart, fishes, flee, living, patterns, roundTheBank, shy, wriggle } from '../life/reef-fish.js';
import { center } from '../sea/outcrops.js';
import { deepest, sandDepth, swimmer } from '../turtle/swim.js';

const views = {
  headland: {x: 45, z: -4, heading: 0, depth: 2},
  terrace: {x: -45, z: -10, heading: 0, depth: 2},
  start: {x: center(0), z: 0, heading: 0, depth: 1.7},
  channel: {x: center(102), z: -102, heading: 0, depth: 5},
  bank: {x: 84, z: -151.5, heading: 0, depth: 4.2},
  mount: {x: -66+center(459), z: -459, heading: 0, depth: 6}
};
const still = view => ({...view, yaw: view.heading, speed: 0});
function gather(life, swim, time, economy = false) {
  const seen = [];
  life.advance(swim, time, 0, economy, (f, size) => seen.push({...f, size}));
  return seen;
}
// Let a dive run from one time to another, at so many frames a second.
function run(life, swim, from, to, rate = 60, each = () => {}) {
  for (let i = 0; i < (to-from)*rate; i++) {
    const time = from+i/rate;
    life.advance(typeof swim === 'function' ? swim(time) : swim, time, 1/rate, false, f => each(f, time));
  }
}

test('no small fish could be taken for a gold one', () => {
  for (const [name, {main, other, long, shape, pattern}] of Object.entries(fishes)) {
    assert.ok(long[1] < .6, `${name} is as long as a gold fish`);
    assert.ok(patterns.includes(pattern) && shape, name);
    for (const [r, g, b] of [main, other]) {
      const most = Math.max(r, g, b), least = Math.min(r, g, b), full = (most-least)/most;
      const hue = most === least ? 0 : most === r ? ((g-b)/(most-least)*60+360)%360 : most === g ? 120+(b-r)/(most-least)*60 : 240+(r-g)/(most-least)*60;
      assert.ok(full < .25 || hue < 12 || hue > 75, `${name} has a hue of ${hue.toFixed(0)}`);
    }
  }
});

test('every kind of reef has plenty of fish of many kinds, within what can be drawn', () => {
  for (const [name, view] of Object.entries(views)) {
    const high = gather(new ReefFish(), still(view), 20), low = gather(new ReefFish(), still(view), 20, true);
    assert.ok(high.length > 350, `${name} has ${high.length}`);
    assert.ok(new Set(high.map(f => f.kind)).size >= 8, name);
    assert.ok(high.length <= living.most.high && low.length <= living.most.low, name);
    assert.ok(low.length < high.length*.75 && low.length > 120, `${name} has ${low.length} at low quality`);
    const shapes = Object.groupBy(high, f => fishes[f.kind].shape);
    for (const all of Object.values(shapes)) assert.ok(all.length < living.shape, `${all.length} of one shape at the ${name}`);
  }
});

test('all the ways of life can be seen on a wide reef', () => {
  const life = new ReefFish();
  gather(life, still(views.headland), 20);
  const ways = new Set(life.groups.map(h => h.way));
  for (const way of ['cloud', 'school', 'graze', 'dart', 'chase', 'stay']) assert.ok(ways.has(way), way);
});

test('the same fish are in the same places whenever the turtle comes back', () => {
  const life = new ReefFish(), first = gather(life, still(views.headland), 30);
  gather(life, still({x: 0, z: -900, heading: 0, depth: 5}), 31);
  assert.equal(gather(life, still({x: 0, z: 1200, heading: 0, depth: 3}), 31).length, 0);
  life.reset();
  const again = gather(life, still(views.headland), 30);
  const spots = all => all.map(f => [f.kind, f.x, f.z, f.depth].join()).sort();
  assert.deepEqual(spots(again), spots(first));
});

test('they stay in the water, out of the sand and the coral', () => {
  for (const [name, view] of Object.entries(views)) {
    const life = new ReefFish();
    let all = 0, deep = 0;
    run(life, still(view), 20, 26, 30, f => {
      all++;
      assert.ok(Number.isFinite(f.x+f.z+f.depth+f.yaw+f.pitch+f.beat));
      assert.ok(f.depth >= .5 && f.depth <= sandDepth(-f.z)-.1, `${f.kind} at ${f.depth} over ${sandDepth(-f.z)} by the ${name}`);
    });
    // Hiding fish go down beside the coral, and the rest stay above it.
    for (const h of life.groups) for (const f of h.fish) if (!['dart', 'graze'].includes(h.way) && f.depth > h.floor(f.x, f.z)) deep++;
    assert.ok(all > 0 && deep === 0, `${deep} inside the ${name}`);
    for (const h of life.groups) for (const f of h.fish) for (const r of h.rocks) {
      assert.ok(Math.hypot(f.x-r.x, f.z-r.z) > r.radius*.9 || f.depth < r.top+.05, `${f.kind} in a rock by the ${name}`);
    }
  }
});

test('nobody can catch one, at any speed', () => {
  for (const speed of [3.4, 5.5, 11]) for (const [name, view] of Object.entries(views)) {
    const life = new ReefFish(), sin = Math.sin(view.heading), cos = Math.cos(view.heading);
    let nearest = Infinity, swim;
    run(life, time => {
      const far = (time-20)*speed, x = view.x+sin*far, z = view.z-cos*far;
      return swim = {x, z, heading: view.heading, yaw: view.heading, speed, depth: Math.min(view.depth, deepest({x, z}))};
    }, 20, 24, 30, f => { nearest = Math.min(nearest, Math.hypot(f.x-swim.x, f.z-swim.z, f.depth-swim.depth)); });
    assert.ok(nearest > reach, `${nearest.toFixed(2)} m at ${speed} m/s by the ${name}`);
  }
});

test('they part around the turtle and gather again behind it', () => {
  const life = new ReefFish(), start = {x: 45, z: 0, heading: 0, yaw: 0, depth: 2, speed: 4};
  gather(life, start, 20);
  const moved = new Set(), at = time => ({...start, z: -4*(time-20), depth: Math.min(2, deepest({x: 45, z: -4*(time-20)}))});
  run(life, at, 20, 27, 30, (f, time) => { if (flee(f, at(time), 4, 0, 1).fear > .5) moved.add(f); });
  assert.ok(moved.size > 15, `${moved.size} were frightened`);
  // With the turtle gone on, they go home.
  run(life, {...start, z: -40}, 27, 34, 30);
  assert.ok([...moved].filter(f => f.z > -22).length > 5);
  for (const h of life.groups) if (['cloud', 'stay'].includes(h.way) && h.z > -22) for (const f of h.fish) {
    assert.ok(Math.hypot(f.x-h.x, f.z-h.z) < h.span+1.5, `${f.kind} is ${Math.hypot(f.x-h.x, f.z-h.z).toFixed(1)} m from home`);
  }
});

test('tails beat quickly, but never too quickly to see at 30 frames a second', () => {
  assert.ok(wriggle.dash <= 8);
  for (const rate of [30, 60]) {
    const life = new ReefFish(), last = new Map(), rates = [];
    run(life, time => ({...still(views.headland), z: -4-5*(time-20), speed: 5}), 20, 24, rate, (f, now) => {
      const beats = last.get(f) ?? last.set(f, []).get(f);
      // One that was out of sight for a moment starts again.
      if (now-beats.now > 1.5/rate) beats.length = 0;
      beats.now = now;
      if (!beats.length) beats.since = now;
      beats.push(f.beat);
      if (beats.length < 2) return;
      const step = beats.at(-1)-beats.at(-2);
      // Less than a third of a beat between frames, so it can't seem to run backwards.
      assert.ok(step >= 0 && step < 2*Math.PI/3, `${step} between frames at ${rate}`);
      // The ones further away only move on every second frame, so go by the time and not the number of frames.
      if (beats.length === 5) rates.push((beats.pop()-beats[0])/(now-beats.since)/2/Math.PI), beats.length = 0;
    });
    rates.sort((a, b) => a-b);
    assert.ok(rates[rates.length>>1] > 2.4 && rates[rates.length>>1] < 5, `${rates[rates.length>>1]}`);
    // One that has just come nearer catches up with a frame that it missed, so a few seem to beat faster for a moment.
    assert.ok(rates.at(-1) > 6.5 && rates[Math.floor(rates.length*.999)] <= 8.01);
  }
});

test('they move the same at 30 and 60 frames a second', () => {
  const at = rate => {
    const life = new ReefFish();
    gather(life, still(views.headland), 20);
    run(life, still(views.headland), 20, 24, rate);
    return life.groups.flatMap(h => h.fish);
  };
  const slow = at(30), fast = at(60), apart = slow.map((f, i) => Math.hypot(f.x-fast[i].x, f.z-fast[i].z, f.depth-fast[i].depth)).sort((a, b) => a-b);
  assert.ok(apart[Math.floor(apart.length*.9)] < .15, `${apart[Math.floor(apart.length*.9)]}`);
});

test('no fish jumps from one place to another', () => {
  for (const [name, view] of Object.entries(views)) {
    const life = new ReefFish(), last = new Map();
    run(life, time => ({...still(view), z: view.z-4*(time-20), speed: 4, depth: Math.min(view.depth, deepest({x: view.x, z: view.z-4*(time-20)}))}), 20, 24, 60, f => {
      const p = last.get(f);
      if (p) assert.ok(Math.hypot(f.x-p[0], f.z-p[1]) < .45, `${f.kind} moved ${Math.hypot(f.x-p[0], f.z-p[1]).toFixed(2)} m in a frame by the ${name}`);
      last.set(f, [f.x, f.z]);
    });
  }
});

test('no group comes or goes in one frame where it can be seen', () => {
  for (const economy of [false, true]) for (const [name, speed] of [['headland', 4], ['terrace', 11], ['mount', 11]]) {
    const life = new ReefFish(), view = views[name];
    let was = new Map(), most = 0;
    for (let i = 0; i < 6*60; i++) {
      const time = 20+i/60, z = view.z-speed*i/60, now = new Map(), shapes = {};
      life.advance({...still(view), z, speed, depth: Math.min(view.depth, deepest({x: view.x, z}))}, time, 1/60, economy, (f, size) => {
        now.set(f, size);
        shapes[fishes[f.kind].shape] = (shapes[fishes[f.kind].shape] ?? 0)+1;
      });
      if (i) for (const f of new Set([...was.keys(), ...now.keys()])) most = Math.max(most, Math.abs((now.get(f) ?? 0)-(was.get(f) ?? 0)));
      assert.ok(Math.max(...Object.values(shapes)) < living.shape, name);
      was = now;
    }
    assert.ok(most < .15, `one changed by ${most.toFixed(2)} of its size by the ${name}`);
  }
});

test('the way through the opening has none of them in it', () => {
  const life = new ReefFish();
  gather(life, still(views.start), 5);
  let near = 0, all = 0;
  run(life, still(views.start), 5, 15, 10, f => { all++; if (Math.abs(f.x-.6) < 2.2 && f.z < 0 && f.z > -40) near++; });
  assert.ok(near/all < .02, `${near} of ${all}`);
});

test('schools go round a bank under the surface, out of the rock and moving gently', () => {
  const places = banks.flatMap((_, k) => [[0,0],[1,-1],[-2,-3],[0,-4]].map(([i, j]) => placeOf(k, i, j)).filter(Boolean));
  let inside = 0, all = 0;
  for (const place of places) for (let n = 0; n < 26; n += 3) for (let t = 0; t < 80; t += 4) {
    const [x, depth, z] = roundTheBank(place, n, t), later = roundTheBank(place, n, t+.1);
    assert.ok(depth-place.lower > .85 && depth < 14, `${depth}`);
    assert.ok(Math.hypot(x-place.x, z-place.z) < 30);
    assert.ok(Math.hypot(x-later[0], z-later[2], depth-later[1])/.1 < 4);
    all++;
    // Measured to the middle of each crest, below its top.
    const {depths, bend} = place.bank;
    if (depths.some((d, i) => {
      const e = 2*i/(depths.length-1)-1, [cx, cz] = onBank(place, (i-(depths.length-1)/2)*4.2, bend*e*e);
      return depth-place.lower > d+.3 && Math.hypot(x-cx, z-cz) < 2.2;
    })) inside++;
  }
  assert.ok(inside/all < .02, `${inside} of ${all} inside a rock`);
});

test('a fish is pushed clear of the turtle from any side', () => {
  for (let i = 0; i < 200; i++) {
    const a = i*2.4, near = .02+i*.008, swim = {...swimmer(), x: 10, z: -90, depth: 6};
    const f = {x: 10+near*Math.sin(a), depth: 6+near*.3*Math.cos(i), z: -90+near*Math.cos(a)};
    apart(f, swim);
    assert.ok(Math.hypot(f.x-10, f.depth-6, f.z+90) > shy.keep-.01);
  }
});
