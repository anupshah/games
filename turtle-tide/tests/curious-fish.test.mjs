import assert from 'node:assert/strict';
import test from 'node:test';
import { bowing, curious, CuriousFish, fanning, homesNear, kinds, peeping, puffing, spinning, startBy } from '../life/curious-fish.js';
import { bottom, clearOfRock, deepest, sandDepth, startDepth, swimmer } from '../turtle/swim.js';

const views = {opening: {x: 0, z: -20}, headland: {x: 45, z: -30}, terrace: {x: -63, z: -30}, garden: {x: -34, z: 66}, trader: {x: -39, z: -177},
  warship: {x: 52, z: -322}, jars: {x: -194, z: -106}, mount: {x: -60, z: -460}, channel: {x: 15, z: -110}, bank: {x: 84, z: -165}, far: {x: 460, z: -20}, deep: {x: 300, z: -700}, forest: {x: 230, z: -108}};
const turtle = (x, z, depth = 3, heading = 0, speed = 0) => ({x, z, depth, heading, yaw: heading, speed, turn: 0});
const gap = (a, b) => Math.hypot(a.x-b.x, a.z-b.z, a.depth-b.depth);
const homes = kind => [...new Set(Object.values(views).flatMap(homesNear))].filter(h => !kind || h.kind === kind);
const movers = Object.keys(kinds).filter(k => homes(k).some(h => !h.fixed));
// Let some time pass, a frame at a time.
function run(life, body, seconds, each = () => {}, {rate = 60, still = false} = {}) {
  for (let i = 0; i < seconds*rate; i++) {
    if (body.speed) {
      body.x += Math.sin(body.heading)*body.speed/rate;
      body.z -= Math.cos(body.heading)*body.speed/rate;
    }
    life.advance(body, 1/rate, still, (f, size) => each(f, size, i/rate));
  }
}
// A life with only one fish near, and the turtle far enough away for it to be calm.
function alone(kind, away = 20, n = 0) {
  const home = homes(kind)[n], body = turtle(home.x, home.z+away, home.depth), life = new CuriousFish();
  life.advance(body, 0);
  return {home, body, life, fish: life.fish.find(f => f.home === home)};
}

test('none of them could be taken for a gold fish', () => {
  for (const [name, {colours}] of Object.entries(kinds)) for (const [r, g, b] of colours) {
    const most = Math.max(r, g, b), least = Math.min(r, g, b), full = (most-least)/most;
    const hue = most === least ? 0 : most === r ? ((g-b)/(most-least)*60+360)%360 : most === g ? 120+(b-r)/(most-least)*60 : 240+(r-g)/(most-least)*60;
    assert.ok(full < .25 || most < .45 || hue < 12 || hue > 75, `${name} has a hue of ${hue.toFixed(0)}`);
  }
});

test('every place has some, always the same ones, and different places have different kinds', t => {
  const casts = {};
  for (const [name, at] of Object.entries(views)) {
    const near = homesNear(at).filter(h => Math.hypot(h.x-at.x, h.z-at.z) < 55);
    casts[name] = [...new Set(near.map(h => h.kind))].sort();
    assert.ok(near.length, `none at the ${name}`);
    assert.deepEqual(homesNear(at), homesNear(at));
  }
  t.diagnostic(JSON.stringify(casts));
  for (const kind of Object.keys(kinds)) assert.ok(homes(kind).length > 2, kind);
});

test('each has a home in open water, over the coral and near enough to the top to be seen', () => {
  for (const h of homes()) {
    const down = (h.rock ? sandDepth(-h.z) : bottom(h.x, h.z))-h.depth;
    assert.ok(h.depth > 1 && h.depth < (h.nest ? 15.5 : 11.5), // The garibaldi's rock is down on the floor of the kelp forest.
       `${h.kind} at ${h.depth}`);
    if (!h.fixed) assert.ok(down > .5, `${h.kind} has ${down} under it`);
  }
});

test('the pufferfish puffs up every time the turtle comes close, and slowly goes back', () => {
  for (const still of [false, true]) {
    const {home, body, life, fish} = alone('puffer');
    for (let visit = 0; visit < 5; visit++) {
      body.z = home.z+20;
      let last = 0, big = 0;
      // Frightened again while it's half shrunk, it only grows.
      if (visit) {
        const half = fish.size;
        body.z = home.z+5;
        run(life, body, .3, f => { if (f === fish) assert.ok(f.size > half-.05, `it shrank from ${half} to ${f.size}`); }, {still});
        body.z = home.z+20;
      }
      run(life, body, 14, () => {}, {still});
      assert.equal(fish.size, 0, `visit ${visit}`);
      assert.equal(fish.afraid, false);
      body.z = home.z+5;
      let grown;
      run(life, body, 4, (f, size, time) => {
        if (f !== fish) return;
        assert.ok(Math.abs(f.size-last) < .13, `it jumped from ${last} to ${f.size}`);
        last = f.size;
        big = Math.max(big, f.size);
        if (f.size > .95) grown ??= time;
      }, {still});
      assert.ok(grown > .3 && grown < 1.3, `it took ${grown} s`);
      assert.ok(big < 1.2 && fish.size > .97);
      // It looks at the turtle.
      const look = Math.atan2(body.x-fish.x, fish.z-body.z);
      assert.ok(Math.cos(look-fish.yaw) > .9);
      body.z = home.z+20;
      const from = fish.size;
      run(life, body, 2, () => {}, {still});
      assert.ok(fish.size < from && fish.size > .3, `${fish.size} two seconds after the turtle left`);
      if (visit%2) run(life, body, 1.5, () => {}, {still}); // Sometimes the turtle is back before it has finished.
    }
  }
});

test('the lionfish spreads its fins for the turtle and folds them when it has gone', () => {
  const {home, body, life, fish} = alone('lionfish');
  run(life, body, 5);
  assert.ok(fish.effort < .55);
  body.z = home.z+fanning.near-1.5;
  run(life, body, 2);
  assert.ok(fish.effort > .9);
  assert.ok(Math.cos(Math.atan2(body.x-fish.x, fish.z-body.z)-fish.yaw) > .8);
  body.z = home.z+20;
  run(life, body, 4);
  assert.ok(fish.effort < .55);
});

test('the boxfish spins round for the turtle, and only looks with reduced motion', () => {
  for (const still of [false, true]) {
    const {home, body, life, fish} = alone('boxfish');
    run(life, body, 3, () => {}, {still});
    body.z = home.z+spinning.near-1.5;
    let round = 0, was = fish.yaw;
    run(life, body, spinning.lasts+.5, f => {
      if (f !== fish) return;
      round += Math.abs(f.yaw-was);
      assert.ok(Math.abs(f.yaw-was) < .3);
      was = f.yaw;
    }, {still});
    assert.ok(still ? round < 3.8 : round > spinning.turns*6, `it turned ${round}`);
  }
});

test('the seahorse holds on to its plant, and turns to look and bows', () => {
  const {home, body, life, fish} = alone('seahorse');
  body.z = home.z+bowing.near-2;
  let low = 0;
  run(life, body, 6, f => { if (f === fish) low = Math.max(low, f.aim[1]); });
  assert.ok(low > bowing.droop+.4);
  assert.deepEqual([fish.x, fish.z, fish.depth, fish.yaw], [home.x, home.z, home.depth, home.yaw]);
  // Side-on, with its face a little towards the turtle.
  const front = Math.cos(Math.atan2(body.x-fish.x, fish.z-body.z)-fish.yaw-fish.look);
  assert.ok(front > .1 && front < .5, `${front}`);
});

test('a moray eel with a box stays out with the turtle close by, and comes out for the camera with the turtle right beside it', () => {
  const {home, body, life, fish} = alone('moray');
  const wait = (away, looks) => {
    Object.assign(body, {x: home.x, z: home.z+away});
    for (let i = 0; i < 240; i++) life.advance(body, 1/60, false, () => {}, i/60, fish, looks);
    return fish.there;
  };
  assert.ok(wait(peeping.shy-.5, false));
  assert.ok(!wait(peeping.touches-.4, false));
  assert.ok(wait(peeping.touches-.4, true));
});

test('the moray eel leans out, slips back in when the turtle is very close, and looks out again', () => {
  const {home, body, life, fish} = alone('moray');
  run(life, body, 3);
  assert.ok(fish.effort > .7);
  body.z = home.z+peeping.shy-.5;
  let last = fish.effort;
  run(life, body, 2, f => {
    if (f !== fish) return;
    assert.ok(Math.abs(f.effort-last) < .06);
    last = f.effort;
  });
  assert.ok(fish.effort < .35);
  body.z = home.z+7;
  run(life, body, 4);
  assert.ok(fish.effort > .7);
});

test('plants and rocks that somebody lives in are below the turtle, which never swims through them', () => {
  for (const h of homes().filter(h => h.fixed && !h.rock)) assert.ok(deepest({x: h.x, z: h.z}) < h.depth-kinds[h.kind].tall, `${h.kind} at ${h.x}, ${h.z}`);
});

test('they move aside for the turtle, and never touch it', () => {
  for (const kind of movers) for (const n of homes(kind).keys()) {
    if (n > 7) break;
    const home = homes(kind)[n];
    if (home.rock) continue; // The turtle goes round the pillar.
    for (const [heading, speed] of [[0, 3.4], [2, 3.8], [4, 5.7]]) {
      const body = turtle(home.x-Math.sin(heading)*14, home.z+Math.cos(heading)*14, home.depth, heading, speed), life = new CuriousFish();
      let least = 9, was;
      run(life, body, 26/speed, f => {
        if (f.home !== home) return;
        least = Math.min(least, gap(f, body));
        if (was) assert.ok(gap(f, was) < 7/60+.01, `${kind} moved ${gap(f, was)} in one frame`);
        was = {...f};
      });
      assert.ok(least > 1.25, `${kind} ${n} came within ${least.toFixed(2)} m at ${speed} m/s`);
    }
  }
});

test('they stay out of the coral and near their own spot', () => {
  for (const kind of movers) for (const home of homes(kind).slice(0, 8)) {
    const body = turtle(home.x, home.z+24, 3), life = new CuriousFish();
    run(life, body, 40, f => {
      if (f.home !== home) return;
      assert.ok(Math.hypot(f.x-home.x, f.z-home.z) < home.wide*2.2, kind);
      if (!home.rock) assert.ok(f.depth < bottom(f.x, f.z)-.3, `${kind} at ${f.depth} over ${bottom(f.x, f.z)}`);
      assert.ok(f.depth > .75);
    }, {rate: 30});
  }
});

test('they come into sight only in the haze', () => {
  for (const kind of Object.keys(kinds)) {
    const home = homes(kind)[0], body = turtle(home.x, home.z+70, home.depth, 0, 3.8), life = new CuriousFish(), last = new Map();
    run(life, body, 34, (f, size, time) => {
      const had = last.get(f) ?? 0;
      assert.ok(!time || Math.abs(size-had) < .1 && (size === 1 || gap(f, body) > curious.sight[0]-.01), `${kind} went from ${had} to ${size}`);
      last.set(f, size);
    });
    assert.equal(last.get([...last.keys()].find(f => f.home === home)) > 0, true);
  }
});

test('they move the same at 30 and 60 frames a second', () => {
  for (const kind of movers) {
    const [a, b] = [30, 60].map(rate => {
      const {body, life, fish} = alone(kind, 6);
      run(life, body, 3, () => {}, {rate});
      return fish;
    });
    assert.ok(gap(a, b) < .1 && Math.abs(a.effort-b.effort) < .06, `${kind}: ${gap(a, b)} ${a.effort} ${b.effort}`);
  }
});

test('the link for each kind starts in open water with one just ahead', () => {
  for (const kind of Object.keys(kinds)) {
    const start = startBy(kind), body = {...swimmer(), ...start};
    assert.ok(clearOfRock(start, 2) && deepest(start) > startDepth, kind);
    const life = new CuriousFish();
    life.advance({...body, speed: 0}, 0);
    const seen = life.fish.filter(f => f.kind === kind && gap(f, body) < 15 && Math.cos(Math.atan2(f.x-body.x, body.z-f.z)-body.heading) > .9);
    assert.ok(seen.length, kind);
  }
  assert.equal(startBy('whale'), undefined);
});
