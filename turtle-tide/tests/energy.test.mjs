import assert from 'node:assert/strict';
import test from 'node:test';
import { Air, capacity } from '../turtle/air.js';
import { channels, nearestChannel, onBank, placeOf } from '../sea/areas.js';
import { banks, buildBank } from '../sea/banks.js';
import { curve, Energy, fade, fastest, pace, resting, reward, settling, slowest, snack, starting } from '../turtle/energy.js';
import { Shoal } from '../life/fish.js';
import { center, outcrops } from '../sea/outcrops.js';
import { drag } from '../turtle/steering.js';
import {
  advance, cameraReach, cameraTrail, clamp, depthLimit, maxDepth, sandDepth, speed, step, swimmer, turnRate
} from '../turtle/swim.js';

const extremes = [slowest, fastest];
function rest(energy, seconds) {
  for (let i = 0; i < Math.round(seconds/step); i++) energy.advance(step);
}
function drained() {
  const energy = new Energy();
  rest(energy, 600);
  return energy;
}
function at(body, pace) {
  body.speed = pace;
  return body;
}

test('the values keep a turtle without energy at the original calm pace', () => {
  assert.ok(0 < resting && resting < starting && starting < 1);
  assert.equal(slowest, speed);
  assert.equal(pace(0), slowest);
  assert.equal(pace(resting), slowest);
  assert.equal(pace(1), fastest);
  assert.equal(pace(9), fastest);
  assert.ok(curve > 0);
  for (let level = resting; level < 1; level += .01) assert.ok(pace(level+.01) > pace(level));
});

test('each fish adds energy once, up to a full bar', () => {
  const energy = new Energy();
  assert.equal(energy.level, starting);
  energy.feed();
  assert.ok(Math.abs(energy.level-starting-reward) < 1e-12);
  for (let i = 0; i < 50; i++) energy.feed();
  assert.equal(energy.level, 1);

  const fed = new Energy(), shoal = new Shoal(), body = swimmer();
  let fish = 0;
  for (let i = 0; i < 4/step; i++) {
    advance(body, 0, 0, step);
    shoal.advance(body, i*step, () => { fish++; fed.feed(); });
  }
  assert.ok(fish > 1);
  assert.ok(Math.abs(fed.level-starting-fish*reward) < 1e-9);
  // The same place again has nothing left to give.
  Object.assign(body, swimmer());
  for (let i = 0; i < 4/step; i++) {
    advance(body, 0, 0, step);
    shoal.advance(body, i*step, () => fish++);
  }
  assert.equal(shoal.collected.size, fish);
  assert.ok(Math.abs(fed.level-starting-(shoal.collected.size)*reward) < 1e-9);
});

test('energy fades gently, more slowly as it falls, and always leaves some', () => {
  const energy = new Energy();
  energy.level = 1;
  rest(energy, fade);
  assert.ok(Math.abs(energy.level-resting-(1-resting)/Math.E) < 1e-9);
  let last = 1, drop = 1;
  energy.level = 1;
  for (let i = 0; i < 20; i++) {
    rest(energy, 10);
    assert.ok(last-energy.level > 0 && last-energy.level < drop);
    drop = last-energy.level;
    last = energy.level;
  }
  const empty = drained();
  assert.ok(empty.level >= resting && empty.speed >= slowest && empty.speed < slowest+.001);
});

test('speed stays in range and never jumps, even with a mouthful of fish', () => {
  const energy = drained();
  let previous = energy.speed;
  for (let i = 0; i < 60/step; i++) {
    if (i === 0) for (let k = 0; k < 20; k++) energy.feed();
    const now = energy.advance(step);
    assert.ok(now >= slowest && now <= fastest);
    assert.ok(Math.abs(now-previous) <= (fastest-slowest)/settling*step+1e-12);
    if (i === Math.round(3*settling/step)) assert.ok(now > slowest+.85*(fastest-slowest));
    previous = now;
  }
});

test('the same dive gives the same energy whenever it is replayed', () => {
  const run = () => {
    const energy = new Energy();
    for (let i = 0; i < 20/step; i++) {
      if (i%240 === 0) energy.feed();
      energy.advance(step);
    }
    return [energy.level, energy.speed];
  };
  assert.deepEqual(run(), run());
});

test('a slow turtle can still catch the opening fish and recover', () => {
  const energy = drained(), shoal = new Shoal(), body = swimmer();
  shoal.locate(body);
  const trail = shoal.nearby.filter(f => f.id.startsWith('shelf/'));
  let time = 0;
  for (const target of trail) while (-body.z < -target.z) {
    body.speed = energy.advance(step);
    advance(body, clamp((target.x-body.x)*.55-body.heading*2,-1,1), clamp((target.depth-body.depth)*1.4,-1,1), step);
    shoal.advance(body, time += step, () => energy.feed());
  }
  assert.ok(shoal.collected.size >= 14);
  assert.ok(energy.level > .7 && body.speed > slowest+.5*(fastest-slowest));
});

test('the opening trail can be followed at full speed', () => {
  const shoal = new Shoal(), body = at(swimmer(), fastest);
  shoal.locate(body);
  let time = 0;
  for (const target of shoal.nearby.filter(f => f.id.startsWith('shelf/'))) while (-body.z < -target.z) {
    advance(body, clamp((target.x-body.x)*.55-body.heading*2,-1,1), clamp((target.depth-body.depth)*1.4,-1,1), step);
    shoal.advance(body, time += step, () => {});
  }
  assert.ok(shoal.collected.size >= 13, String(shoal.collected.size));
});

// Seconds of air left on reaching the surface from 30 m, or 0. Reaction time
// passes at depth after the warning appears.
function escape({warning = 10, reaction = 0, vertical = -1, turn = 0, energy, start = [110,80]}) {
  const air = new Air(), body = swimmer(...start, maxDepth);
  for (let i = 0; i < Math.round((capacity-warning)/step); i++) air.advance(-maxDepth);
  assert.equal(air.warning, warning === 10 ? 'up' : 'urgent');
  for (let i = 0; body.depth && air.level; i++) {
    body.speed = energy.advance(step);
    const time = i*step, going = time >= reaction;
    advance(body, going ? turn && (time-reaction < 1.75 ? turn : -turn) : 0, going ? vertical : 0, step);
    air.advance(body.depth ? -body.depth : .062);
  }
  return air.level;
}

test('from 30 m at the lowest energy the 10 second warning always leaves time to reach air', () => {
  const places = [[110,80],[133.71,1],[61.2,0]];
  for (const start of places) for (const turn of [-1,0,1]) {
    const energy = () => drained();
    assert.ok(escape({energy: energy(), turn, start}) > 6.3);
    assert.ok(escape({energy: energy(), turn, start, reaction: 3}) > 3.3);
    assert.ok(escape({energy: energy(), turn, start, warning: 6, reaction: 2}) > .3);
    // Half a drag to rise, after two and a half seconds.
    const [, half] = drag(3, 30, 55);
    assert.equal(half, -.5);
    assert.ok(escape({energy: energy(), turn, start, vertical: half, reaction: 2.5}) > .1);
  }
});

test('energy makes no difference to how fast the turtle climbs or dives', () => {
  for (const vertical of [-1,-.5,1]) {
    const depths = extremes.map(pace => {
      const body = at(swimmer(150,60,vertical > 0 ? 2 : maxDepth), pace), seen = [];
      for (let i = 0; i < 4/step; i++) {
        advance(body, 1, vertical, step);
        seen.push(body.depth);
      }
      return seen;
    });
    assert.deepEqual(depths[0], depths[1]);
  }
});

test('the turning circle grows with speed while the turn rate stays the same', () => {
  for (const pace of extremes) {
    const body = at(swimmer(60,100,6), pace), {x, z, heading} = body;
    let width = 0;
    for (let i = 0; i < 6/step; i++) {
      advance(body, 1, 0, step);
      width = Math.max(width, Math.hypot(body.x-x, body.z-z));
    }
    assert.ok(Math.abs(body.heading-heading-2*Math.PI) < 1e-9);
    assert.ok(Math.hypot(body.x-x, body.z-z) < 1e-8);
    assert.ok(Math.abs(width-2*pace/turnRate) < .01);
  }
});

test('the turtle stays above the sand and eases up the shelf at full speed', () => {
  for (const pace of extremes) for (const input of [0,1]) {
    const body = at(swimmer(60,90,maxDepth,Math.PI), pace);
    for (let i = 0; i < 25/step; i++) {
      const {depth, pitch} = body;
      advance(body, 0, input, step);
      // Never faster than the turtle climbs by itself.
      assert.ok(depth >= body.depth && depth-body.depth < 9*step);
      assert.ok(Math.abs(body.pitch-pitch) < 8*step);
      assert.ok(body.depth <= depthLimit(-body.z) && sandDepth(-body.z-1)-body.depth > .75);
    }
  }
});

test('the turtle and camera stay clear of every reef at both speeds and while speed changes', () => {
  const sites = [[...outcrops(true),...outcrops(false)],
    outcrops(false, undefined, channels[1]).map(r => ({...r, z: r.z-nearestChannel(0, 1).origin})),
    ...banks.map((bank, k) => {
      let place;
      for (let j = -2; !place; j--) place = placeOf(k, 1, j);
      return buildBank(bank).map(r => {
        const [x, z] = onBank(place, r.x, r.z);
        return {x, z, radius: r.radius};
      });
    })];
  for (const rocks of sites) for (const pace of [slowest,fastest,0]) for (const [n, rock] of rocks.entries()) {
    // Four ways in, and the four between them for the next rock.
    for (let i = n%2; i < 8; i += 2) {
      const angle = i*Math.PI/4+.2, out = rock.radius+7;
      const x = rock.x-out*Math.sin(angle), z = rock.z+out*Math.cos(angle);
      const body = swimmer(-z, x-center(-z), maxDepth, angle);
      const energy = new Energy();
      for (let j = 0; j < 6/step; j++) {
        // Two trails of fish, one of them while turning beside the rock.
        if (j < 180 && j%12 === 0 || j > 400 && j%20 === 0) energy.feed();
        body.speed = pace || energy.advance(step);
        const {yaw, depth, x, z} = body, side = i%3-1;
        advance(body, j < 120 ? 0 : j < 360 ? side : -side, j < 240 ? 0 : -1, step);
        assert.ok(Math.hypot(body.x-x, body.z-z) <= body.speed*step+1e-9);
        assert.ok(Math.abs(body.yaw-yaw) < turnRate*step+1e-9);
        if (j >= 240 && depth) assert.ok(body.depth < depth);
        if (j%6) continue;
        const trail = cameraTrail(body, cameraReach);
        assert.ok(trail > 1 && trail <= cameraReach);
        for (const r of rocks) {
          const dx = r.x-body.x, dz = r.z-body.z;
          if (Math.abs(dx) > 11 || Math.abs(dz) > 11) continue;
          assert.ok(Math.hypot(dx,dz)-r.radius > 1.2);
          const sx = -Math.sin(body.yaw), sz = Math.cos(body.yaw);
          const t = clamp(dx*sx+dz*sz, 0, trail);
          assert.ok(Math.hypot(dx-t*sx,dz-t*sz)-r.radius > .17);
        }
      }
      assert.equal(body.depth, 0);
    }
  }
});

test('a pale jellyfish gives less energy than a fish, and never fills it past full', () => {
  const energy = new Energy(), fish = new Energy();
  energy.feed(snack);
  fish.feed();
  assert.ok(energy.level > starting && energy.level < fish.level);
  for (let i = 0; i < 100; i++) energy.feed(snack);
  assert.ok(energy.level <= 1);
});

test('rings make the energy last longer, and change neither the top speed nor the rest', () => {
  const times = [1, 1.125, 1.25].map(lasts => {
    const energy = new Energy(1, lasts);
    assert.equal(energy.speed, fastest);
    let time = 0;
    for (; energy.level > .35; time += step) energy.advance(step);
    rest(energy, 900);
    assert.ok(Math.abs(energy.level - resting) < 1e-3);
    return time;
  });
  assert.ok(Math.abs(times[1]/times[0] - 1.125) < .01 && Math.abs(times[2]/times[0] - 1.25) < .01, times.join());
});
