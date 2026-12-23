import assert from 'node:assert/strict';
import test from 'node:test';
import { farOut, Homeward, homing } from '../homeward.js';
import { fastest, slowest } from '../energy.js';
import { randomSource } from '../outcrops.js';
import { hollowsOf, mount, reefsNear } from '../reef-places.js';
import { advance, deepest, rocksAround, step, swimmer, turnRate } from '../swim.js';

// Someone who watches the compass three times a second and turns towards the picture. They let
// go when it's within `lets` degrees of the middle, and start again once it's `off` away.
function follow(body, {off = 12, lets = 5} = {}) {
  const compass = new Homeward(), straight = farOut(body)/body.speed+Math.PI/turnRate;
  let time = 0, turn = 0, look = 0;
  while (farOut(body) > 0 && time < 2*straight+30) {
    compass.advance(body, true);
    if (compass.shown && (look -= step) <= 0) {
      look = .3;
      turn = Math.abs(compass.angle) > (turn ? lets : off) ? Math.sign(compass.angle) : 0;
    }
    advance(body, compass.shown ? turn : 0, 0, step);
    time += step;
  }
  return {home: farOut(body) === 0, time, straight};
}
function place(x, z, heading, speed, depth) {
  const body = Object.assign(swimmer(), {x, z, heading, yaw: heading, speed});
  body.depth = Math.min(depth, deepest(body));
  return body;
}

test('following it from anywhere leads back to the shallows, almost as fast as a straight line', () => {
  const random = randomSource(41);
  for (let n = 0; n < 90; n++) {
    const body = place((random()-.5)*1400, -90-random()*900, random()*2*Math.PI, slowest+random()*(fastest-slowest), random()*28);
    if (rocksAround(body, 1.3).length) continue;
    const tag = `${body.x} ${body.z} ${body.heading}`, far = farOut(body), {home, time, straight} = follow(body, n%3 ? {} : {off: 30, lets: 14});
    assert.ok(home, 'never got back from '+tag);
    assert.ok(time < (far > 200 ? 1.3 : 1.6)*straight+6, `${time} instead of ${straight} from ${tag}`);
  }
});

test('it leads out from between the ridges of a deep reef, and from beside the pillars', () => {
  let tried = 0;
  for (const reef of reefsNear({x: 0, z: -600}, 450).filter(p => p.k === mount)) for (const [i, h] of hollowsOf(reef).entries()) {
    if (i%5) continue;
    tried++;
    assert.ok(follow(place(h.x, h.z, i, slowest, 28)).home, `${h.x} ${h.z}`);
  }
  assert.ok(tried > 15);
  // The turtle swims just next to the rocks, where there's hardly room to turn.
  const beside = rocksAround({x: 0, z: -250}, 160).filter((_, i) => i%6 === 0);
  for (const [i, rock] of beside.entries()) {
    const a = i*2.4, r = rock.radius+1.4, body = place(rock.x+r*Math.sin(a), rock.z+r*Math.cos(a), a*3, 4, 9);
    if (rocksAround(body, 1.3).length || farOut(body) < homing.away) continue;
    assert.ok(follow(body).home, `${body.x} ${body.z}`);
  }
});

test('the picture stays on one side while the shallows are behind, and never jumps between small turns', () => {
  const body = place(140, -400, 0, 0, 5), compass = new Homeward(), seen = [];
  const face = degrees => {
    body.heading = body.yaw = degrees*Math.PI/180;
    for (let i = 0; i < 5; i++) compass.advance(body, true);
    seen.push(compass.angle);
    return compass.angle;
  };
  compass.advance(body, true);
  // Wobbling about while facing straight out to sea.
  const side = Math.sign(face(3*Math.sign(compass.angle)));
  for (const wobble of [5, -8, 20, -25, 12, -30, 0]) assert.equal(Math.sign(face(wobble)), side, String(wobble));
  // A real turn past it changes sides once, to the shorter way round.
  assert.equal(Math.sign(face(side*(180-Math.abs(compass.angle)-homing.over-30))), -side);
  // Turning towards the picture brings it to the middle.
  let last = Math.abs(compass.angle);
  while (last > 10) {
    const now = Math.abs(face(body.yaw*180/Math.PI+Math.sign(compass.angle)*8));
    assert.ok(now < last);
    last = now;
  }
});

test('it isn’t shown in the shallows, starts over deep water and waits a moment after anything urgent', () => {
  const body = place(0, 0, 0, 4, 2), compass = new Homeward();
  const at = (z, seconds = 2, quiet = true) => {
    body.z = z;
    for (let t = 0; t < seconds; t += step) compass.advance(body, quiet);
    return compass.shown;
  };
  assert.ok(!at(100) && !at(0) && !at(-homing.away+1));
  assert.ok(at(-homing.away-1));
  // Going back it stays until the sand is in view, so it doesn't flicker at the edge.
  assert.ok(at(-homing.home-1) && !at(-homing.home+1) && !at(-homing.home-10));
  assert.ok(at(-200));
  assert.ok(!at(-200, step, false));
  assert.ok(!at(-200, homing.calm-.1) && at(-200, .2));
});
