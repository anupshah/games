import assert from 'node:assert/strict';
import test from 'node:test';
import { reach } from '../turtle/catching.js';
import { ahead, Companions, escort, joining } from '../life/companions.js';
import { reefTop } from '../sea/reef-places.js';
import { advance, bottom, deepest, from, lens, roomFor, swimmer } from '../turtle/swim.js';
import { wriggle } from '../life/reef-fish.js';

const open = {x: 0, z: -470, heading: 0, yaw: 0, depth: 5};
const calm = {clear: true, calm: true, gold: []};
// Swim for a while from open water. `steer` gives the turn from -1 to 1, and `each`
// hears about the group at every frame.
function swim(seed, seconds, {soon = true, rate = 60, speed = 3.6, steer = () => 0, say = () => calm, start = open, each = () => {}} = {}) {
  const life = new Companions(seed, soon), body = Object.assign(swimmer(), start, {speed});
  for (let i = 0; i < seconds*rate; i++) {
    const time = i/rate, fish = [];
    for (let k = 0; k < 120/rate; k++) advance(body, steer(time, life), 0, 1/120);
    life.advance(body, 1/rate, say(time, life), (f, size) => fish.push({f, size}));
    each(life.group, body, time, fish);
  }
  return life;
}

test('some swim along and some are ahead, with a wait in between', () => {
  const ways = new Set(), first = [];
  for (let seed = 1; seed <= 24; seed++) {
    let begun;
    swim(seed, 36, {soon: false, each: (g, body, time) => { if (g) { begun ??= time; ways.add(g.way); } }});
    if (begun !== undefined) first.push(begun);
  }
  assert.deepEqual([...ways].sort(), ['ahead', 'beside']);
  assert.ok(first.length > 18 && Math.min(...first) >= joining.first[0]-.1, `${first.length} ${Math.min(...first)}`);
});

test('the ones beside stay in view, clear of the face and out of reach, then leave', () => {
  let groups = 0;
  for (let seed = 1; seed <= 12; seed++) {
    let was, ages = [];
    swim(seed, 16, {each: (g, body, time, fish) => {
      if (g?.way !== 'beside') { if (was) ages.push(was.age); was = null; return; }
      if (!was) groups++;
      was = g;
      for (const {f} of fish) {
        assert.ok(Math.hypot(f.x-body.x, f.z-body.z, f.depth-body.depth) > reach, `seed ${seed}`);
        const p = from(body, f);
        // Nothing in front of its nose.
        assert.ok(!(p.ahead > .5 && p.ahead < 3 && Math.abs(p.side) < .7) || g.left, `seed ${seed}`);
      }
      if (g.age > 3 && !g.left) for (const {f} of fish) {
        const p = from(body, f), side = Math.abs(p.side), {view, back} = lens(390/844), high = p.ahead+back;
        // On an upright phone too.
        assert.ok(side/high < Math.tan(view*Math.PI/360)*390/844+.02, `${side.toFixed(2)} m out at ${high.toFixed(2)} m`);
      }
    }});
    for (const age of ages) assert.ok(age > 4 && age < escort.stays[1]+3.5, `${age}`);
  }
  assert.ok(groups >= 12);
});

test('they follow a gentle turn and leave at a sharp one', () => {
  for (const [turn, stays] of [[.4, true], [1, false]]) {
    let left = 0;
    swim(3, 9, {steer: (time, life) => time > 6 && life.group ? turn : 0, each: (g, body, time) => { if (time > 6 && time < 8.4 && g?.left) left++; }});
    assert.equal(left === 0, stays, `${left} at a turn of ${turn}`);
  }
});

test('a school ahead is slower than the turtle, then bursts to the sides', () => {
  let burst = 0;
  for (let seed = 1; seed <= 16; seed++) {
    let start;
    swim(seed, 34, {each: (g, body, time, fish) => {
      if (g?.way !== 'ahead') { start = null; return; }
      const middle = fish.reduce((sum, {f}) => sum+from(body, f).ahead, 0)/fish.length;
      if (!start) { start = middle; assert.ok(middle > ahead.away[0]-3, `${middle}`); }
      for (const {f} of fish) {
        assert.ok(Math.hypot(f.x-body.x, f.z-body.z, f.depth-body.depth) > reach);
        if (!f.off) continue;
        burst++;
        // Away from the turtle, on the side it was already on.
        const [vx,, vz] = f.off;
        assert.ok(vx*Math.sin(g.heading)-vz*Math.cos(g.heading) > 0, 'one swam back at the player');
      }
    }});
  }
  assert.ok(burst > 500);
});

test('they go at once when something matters, and none come', () => {
  const life = swim(2, 6);
  assert.ok(life.group && !life.group.left);
  let last;
  swim(2, 12, {say: time => ({...calm, clear: time < 6}), each: (g, body, time) => { if (g) last = time; }});
  assert.ok(last < 6+2.4, `${last}`);
  swim(2, 40, {say: () => ({...calm, clear: false}), each: g => assert.equal(g, null)});
  swim(2, 40, {say: () => ({...calm, calm: false}), each: g => assert.equal(g, null)});
});

test('a pause leaves them where they are', () => {
  const life = swim(2, 6), body = Object.assign(swimmer(), open), {fish} = life.group, places = fish.map(f => [f.x, f.z]);
  // The game draws once more after it's paused, when no time has passed.
  life.advance(Object.assign(body, {x: open.x, z: open.z-3.6*6}), 0, {...calm, clear: false});
  assert.equal(life.group.left, 0);
  assert.deepEqual(fish.map(f => [f.x, f.z]), places);
});

test('they swim round the pillars and banks, even as they leave', () => {
  let seen = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const start = {x: seed%2 ? 0 : -60+seed*3, z: -90-seed*21, heading: seed, yaw: seed, depth: 3+seed%6};
    start.depth = Math.min(start.depth, deepest(start));
    swim(seed, 30, {start, rate: 30, steer: time => .3*Math.sin(time/3), each: (g, body, time, fish) => {
      for (const {f, size} of fish) if (size > .2) {
        seen++;
        assert.ok(roomFor(f, -.25), `seed ${seed} at ${time.toFixed(1)}: one is inside a rock`);
      }
    }});
  }
  assert.ok(seen > 5000);
});

test('they stay in the water, clear of the coral and the sand', () => {
  let seen = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const start = {x: -120+seed*8, z: -60-seed*23, heading: seed, yaw: seed, depth: 3+seed%5};
    swim(seed, 25, {start, each: (g, body, time, fish) => {
      for (const {f} of fish) {
        seen++;
        assert.ok(f.depth >= .5 && f.depth <= Math.max(.6, bottom(f.x, f.z)), `${f.depth}`);
        assert.ok(f.depth < reefTop(f.x, f.z)+.1);
      }
    }});
  }
  assert.ok(seen > 5000);
});

test('their tails beat smoothly at 30 and 60 frames a second, whatever they are doing', () => {
  for (const rate of [30, 60]) {
    const last = new Map(), rates = [];
    swim(5, 30, {rate, each: (g, body, time, fish) => {
      for (const {f} of fish) {
        if (last.has(f)) rates.push((f.beat-last.get(f))*rate/2/Math.PI);
        last.set(f, f.beat);
      }
    }});
    rates.sort((a, b) => a-b);
    assert.ok(rates[0] > 1.5 && rates.at(-1) <= 8.01, `${rates[0]} to ${rates.at(-1)}`);
    assert.ok(Math.abs(rates[rates.length>>1]-wriggle.hurry) < 1, `${rates[rates.length>>1]}`);
  }
});
