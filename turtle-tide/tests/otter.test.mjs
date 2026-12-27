import assert from 'node:assert/strict';
import test from 'node:test';
import { at, forest, inKelp, ways } from '../sea/kelp.js';
import { living, Otter, playing } from '../life/otter.js';
import { apart, count, doing, joints, moved, parts, pose, towards, worldly } from '../life/otter-pose.js';
import { advance, bottom, from, swimmer } from '../turtle/swim.js';
import { offering, subjects, What } from '../screen/what.js';

const step = 1/60;
const turtle = (x, z, depth = 4, heading = 0) => ({...swimmer(), x: at.x+x, z: at.z+z, depth, heading, yaw: heading});
const angle = a => Math.atan2(Math.sin(a), Math.cos(a));
const limit = n => Math.max(-1, Math.min(1, n));
// Steers it towards a point in the forest's own axes.
const aim = (body, [x, z]) => limit(2*angle(Math.atan2(at.x+x-body.x, body.z-at.z-z)-body.heading));
// Swims out from the middle and back again, so it's always in the forest.
function lap(body, state) {
  const out = Math.hypot(body.x-at.x, body.z-at.z);
  if (out > 20) state.back = true;
  if (out < 8) state.back = false;
  return [state.back ? aim(body, [0, 0]) : 0, 0];
}
// Swims beside the otter. `steer` says how the turtle turns and dives, and `each` checks every frame.
function swim({body = turtle(-14, 4, 4, 1.4), seconds = 60, steer = lap, still = false, free = () => true, each = () => {}, otter = new Otter()}) {
  const states = [], memory = {};
  for (let t = 0; t < seconds; t += step) {
    const [turn, down] = steer(body, memory, otter, t);
    for (let i = 0; i < 2; i++) advance(body, turn, down, step/2);
    const was = otter.state, before = {x: otter.x, z: otter.z, depth: otter.depth};
    const seen = otter.advance(body, step, t, still, free(body, t));
    if (otter.state !== was) states.push(otter.state);
    each({otter, body, t, was, seen, moved: Math.hypot(otter.x-before.x, otter.z-before.z, otter.depth-before.depth), place: from(body, otter)});
  }
  return {otter, body, states};
}
const long = states => states.filter((s, i) => s !== states[i-1]);

test('it comes to say hello, faces the turtle where the player can see it, and then plays every game', () => {
  const hello = [], {states} = swim({seconds: 75, each: ({otter, place, t}) => { if (otter.state === 'face' && t < 9) hello.push({...place, waves: otter.paws.wave}); }});
  assert.deepEqual(long(states).slice(0, 4), ['notice', 'come', 'face', 'spin']);
  for (const game of playing.games) assert.ok(states.includes(game), `${game}: ${states}`);
  assert.ok(Math.max(...hello.map(h => h.waves)) > .9);
  const settled = hello.slice(90);
  assert.ok(settled.length > 60 && settled.every(h => h.ahead > 1.8 && Math.abs(h.side) < 1.8), JSON.stringify(settled.at(-1)));
});

test('it never touches the turtle, jumps, leaves the water or goes into the rock, however the turtle swims', () => {
  const wild = (body, m, o, t) => {
    const out = Math.hypot(body.x-at.x, body.z-at.z);
    return [out > 22 ? aim(body, [0, 0]) : Math.sin(t*.6) > .2 ? 1 : Math.sin(t*.37) < -.5 ? -1 : 0, body.depth > 12 ? -.5 : Math.sin(t*.5) > .6 ? 1 : Math.sin(t*.5) < -.6 ? -1 : 0];
  };
  const chase = (body, m, otter) => [limit(2*angle(Math.atan2(otter.x-body.x, body.z-otter.z)-body.heading)), limit(otter.depth-body.depth)];
  for (const [steer, still] of [[lap, false], [wild, false], [wild, true], [chase, false]]) {
    swim({seconds: 150, steer, still, free: b => b.depth > 1, each: ({otter, place, moved, t}) => {
      assert.ok(place.away > living.never-.12, `${place.away} m away at ${t}, ${otter.state}`);
      assert.ok(moved < .2, `it jumped ${moved} m at ${t}, ${otter.state}`);
      assert.ok(otter.depth > .25 && otter.depth < bottom(otter.x, otter.z));
      for (const n of [otter.x, otter.z, otter.depth, otter.yaw, otter.pitch, otter.roll, ...otter.look]) assert.ok(Number.isFinite(n));
    }});
  }
});

test('it never changes how the turtle swims', () => {
  const alone = turtle(-14, 4, 4, 1.4), {body} = swim({seconds: 40, steer: (b, m, o, t) => [Math.sin(t), Math.sin(t*.7)]});
  for (let t = 0; t < 40; t += step) for (let i = 0; i < 2; i++) advance(alone, Math.sin(t), Math.sin(t*.7), step/2);
  for (const k of ['x', 'z', 'depth', 'heading', 'speed']) assert.equal(body[k], alone[k], k);
});

test('it copies what the turtle does: a roll the way it turns, and a somersault for a dive or a climb', () => {
  const tried = (turn, down) => {
    let first = null, base = null;
    swim({seconds: 80, steer: (b, m, otter) => otter.state === 'copy' && !first ? [turn, down] : lap(b, m), each: ({otter, was}) => {
      if (otter.state === 'copy' && was !== 'copy') base = null;
      if (otter.state === 'copy' && otter.copied === 1 && !first) {
        base ??= [otter.roll, otter.pitch];
        if (Math.hypot(otter.roll-base[0], otter.pitch-base[1]) > 3) first = [otter.roll-base[0], otter.pitch-base[1]];
      }
    }});
    return first;
  };
  const right = tried(1, 0), left = tried(-1, 0), dive = tried(0, 1);
  assert.ok(Math.abs(right[0]) > 2.5 && Math.abs(left[0]) > 2.5 && Math.sign(right[0]) !== Math.sign(left[0]), `${right}, ${left}`);
  assert.ok(Math.abs(dive[1]) > 2 && Math.abs(dive[1]) > Math.abs(dive[0]), `${dive}`);
});

test('its shell flies to the turtle, tells whoever draws it once, rides there for a while and goes', () => {
  let times = 0, rode = 0, held = false;
  swim({seconds: 90, each: ({otter, body}) => {
    held ||= otter.state === 'offer' && !otter.gift && otter.shell > .9;
    if (otter.given) {
      times++;
      assert.ok(Math.hypot(otter.given.x-body.x, otter.given.z-body.z, otter.given.depth-body.depth) < 1);
      otter.given = null;
    }
    if (otter.gift?.on) {
      rode += step;
      assert.ok(Math.hypot(otter.gift.x-body.x, otter.gift.z-body.z) < .6);
    }
  }});
  assert.ok(held);
  assert.equal(times, 1);
  assert.ok(Math.abs(rode-playing.offer.stays) < .1, `${rode} s`);
});

test('it goes ahead in a race and lets a turtle that follows it catch up', () => {
  let most = 0, won = false, before = null;
  swim({seconds: 120, steer: (b, m, otter) => otter.state === 'race' ? [limit(2*angle(Math.atan2(otter.x-b.x, b.z-otter.z)-b.heading)), 0] : lap(b, m), each: ({otter, place}) => {
    if (otter.state === 'race') most = Math.max(most, place.away);
    won ||= before === 'race' && otter.state === 'joy';
    before = otter.state;
  }});
  assert.ok(most > 4.5 && most < playing.race.lost, `${most} m`);
  assert.ok(won);
});

test('it leaves the turtle alone while it breathes or is short of oxygen, and carries on afterwards', () => {
  const near = [];
  const {states} = swim({seconds: 40, free: (b, t) => t < 12 || t > 18, each: ({otter, place, t}) => {
    if (t > 14.5 && t < 18) { assert.equal(otter.state, 'wait'); near.push(place); }
  }});
  assert.ok(near.every(p => p.away > 4 && Math.abs(p.side) > 1.4), JSON.stringify(near[0]));
  assert.ok(states.lastIndexOf('come') > states.indexOf('wait'));
  assert.ok(!swim({seconds: 40, free: () => false}).states.includes('notice'));
  assert.ok(swim({seconds: 40, free: (b, t) => t < 10}).states.includes('up'), 'it goes home in the end');
});

test('it gets out of the way of a climb for air', () => {
  // From every state it could be in, straight up and climbing forwards. The turtle's own way up is about two metres wide.
  for (let start = 5; start < 62; start += 3) {
    let worst = Infinity, since = 0;
    const body = turtle(-14, 4, 8, 1.4);
    swim({body, seconds: start+5, steer: (b, m, o, t) => t < start ? lap(b, m) : [0, -1], free: b => b.depth > .7, each: ({otter, place, t}) => {
      if (t < start+.4 || body.depth < .7) return;
      since += step;
      if (place.down < -.5) worst = Math.min(worst, Math.hypot(place.side, Math.max(0, Math.abs(place.ahead)-2)));
    }});
    assert.ok(since > .1);
    assert.ok(worst > 1, `${worst} m from the way up, starting at ${start} s`);
  }
});

test('it waves goodbye when the turtle leaves, finishes a game first, and goes home', () => {
  let waved = 0, far = 0, lost = null;
  const {otter, states} = swim({body: turtle(-6, 0, 4, Math.PI/2), seconds: 60, steer: () => [0, 0], each: ({otter, seen}) => {
    if (!seen) lost ??= otter.state;
    if (otter.state === 'bye') waved = Math.max(waved, otter.paws.wave);
    far = Math.max(far, Math.hypot(otter.x-at.x, otter.z-at.z));
  }});
  assert.ok(waved > .9 && states.includes('bye'), `${states}`);
  assert.ok(far < forest.wide+playing.edge+14, `${far} m`);
  assert.ok(!playing.games.includes(lost) && lost !== 'bye', `it vanished in ${lost}`);
  // It isn't worked out while the turtle is far away, so bring the turtle back to the edge of where it is.
  const [x, z] = living.bed, near = turtle(x, z+forest.wide+6);
  for (let t = 0; t < 40; t += step) otter.advance(near, step, t);
  assert.ok(Math.hypot(otter.x-at.x-x, otter.z-at.z-z) < 14, 'it went home');
});

test('a turtle that follows it everywhere still finds it, and it always comes back to the forest', () => {
  const otter = new Otter(), body = turtle(0, 20, 1);
  let outside = 0;
  for (let t = 0; t < 200; t += step) {
    const turn = limit(2*angle(Math.atan2(otter.x-body.x, body.z-otter.z)-body.heading));
    for (let i = 0; i < 2; i++) advance(body, turn, limit(otter.depth-body.depth), step/2);
    assert.ok(otter.advance(body, step, t));
    outside = inKelp(otter.x, otter.z) ? 0 : outside+step;
    assert.ok(outside < 25, `it was outside for ${outside} s, ${otter.state}`);
  }
});

test('at home it rests on its back, dives for an urchin and cracks it open on its chest', () => {
  for (const still of [false, true]) {
    const otter = new Otter(), far = turtle(0, 30), seen = new Set();
    let back = true, hits = 0, rubs = 0, chest = 0;
    for (let t = 0; t < 150; t += step) {
      otter.advance(far, step, t, still);
      seen.add(otter.state);
      if (otter.state === 'eat') {
        hits = Math.max(hits, Math.min(otter.paws.bang, otter.stone, otter.urchin));
        // Its chest is towards the sky, apart from when it rolls over.
        chest = Math.max(chest, worldly(otter, [0, .2, 0], 1).depth-worldly(otter, [0, -.2, 0], 1).depth);
      }
      if (otter.state === 'rest') rubs = Math.max(rubs, otter.paws.rub);
    }
    for (const state of ['rest', 'down', 'feed', 'up', 'eat']) assert.ok(seen.has(state), `${state}, still ${still}`);
    assert.ok(hits > .9 && rubs > .9 && chest > .35, `${hits}, ${rubs}, ${chest}`);
  }
});

test('with reduced motion it says hello and gives the shell, with no rolls, spins or races', () => {
  let turned = 0;
  const {states} = swim({seconds: 90, still: true, each: ({otter}) => { if (otter.plays) turned = Math.max(turned, Math.abs(otter.roll)); }});
  assert.ok(states.includes('offer') && states.includes('face'));
  for (const game of ['spin', 'race', 'copy']) assert.ok(!states.includes(game), game);
  assert.ok(turned < 2*Math.PI-.3, `${turned}`);
});

test('its box comes in an ordinary visit, before one about the kelp round it', () => {
  // The first path, from outside the forest, as fast as the turtle swims by itself.
  for (const way of ways) for (const back of [false, true]) {
    const points = back ? [...way].reverse() : way, [x, z] = points[0], next = points[3], body = turtle(x, z, 4, Math.atan2(next[0]-x, z-next[1]));
    const what = new What({}), kinds = [];
    let i = 0;
    swim({body, seconds: 45, steer: b => {
      while (i < points.length-1 && Math.hypot(at.x+points[i][0]-b.x, at.z+points[i][1]-b.z) < 4) i++;
      return [aim(b, points[i]), 0];
    }, each: ({otter, seen, place}) => {
      const about = [{kind: 'kelp', m: {}, x: body.x+5*Math.sin(body.yaw), z: body.z-5*Math.cos(body.yaw), depth: body.depth}];
      if (seen) about.push({kind: 'otter', m: otter, x: otter.x, z: otter.z, depth: otter.depth});
      const was = what.subject?.kind;
      what.advance(body, step, {find: () => about, easy: a => a.kind === 'kelp' || place.ahead > 1 && Math.abs(place.side) < place.ahead*.6 && place.away < 14, quiet: true});
      if (what.subject && what.subject.kind !== was) kinds.push(what.subject.kind);
    }});
    assert.ok(kinds.includes('otter'), `${kinds}`);
  }
  assert.ok(subjects.otter.holds > playing.sees && offering.rare < offering.apart);
});

test('its body bends without coming apart, and its paws reach what they are for', () => {
  const m = {beat: 2, effort: 1, curl: .6, sway: .3, look: [.5, -.4], tilt: .1, blink: .5, mouth: 1, feet: 1, urchin: 1, stone: 1, shell: 1};
  for (const name of ['none', ...doing]) {
    const bones = pose({...m, paws: {[name]: 1}}, new Float32Array(count*12));
    assert.equal(bones.length, count*12);
    assert.ok(bones.every(Number.isFinite), name);
    const bone = i => [...bones.slice(i*12, i*12+12)], gap = (a, b, p) => Math.hypot(...moved(bone(a), p).map((n, k) => n-moved(bone(b), p)[k]));
    for (const [i, side] of [[0, 1], [1, -1]]) {
      const [x, y, z] = joints.shoulder;
      assert.ok(gap(parts.arms[i], 1, [side*x, y, z]) < 1e-3, `${name}: shoulder`);
      assert.ok(gap(parts.arms[i], parts.arms[i]+1, [side*x, y-joints.upper, z]) < 1e-3, `${name}: elbow`);
    }
    assert.ok(gap(parts.head, 0, joints.neck) < 1e-3, `${name}: neck`);
  }
});

test('the shell stays where it is in the world while the otter turns, and its head can find the turtle', () => {
  const m = {x: 3, z: -5, depth: 4, yaw: .8, pitch: 1.2, roll: 2.9, curl: 0}, g = {x: 4, z: -7, depth: 3, yaw: .2, turn: .4, size: 1};
  const [x, y, z] = moved(apart(m, g, living.long), [0, 0, 0]), back = worldly(m, [x, y, z], living.long);
  for (const k of ['x', 'z', 'depth']) assert.ok(Math.abs(back[k]-g[k]) < 1e-6, k);
  const flat = {x: 0, z: 0, depth: 4, yaw: 0, pitch: 0, roll: 0, curl: 0};
  assert.ok(towards(flat, {x: 6, z: -6, depth: 4}, living.long)[0] > .5 && towards(flat, {x: -6, z: -6, depth: 4}, living.long)[0] < -.5);
});
