import assert from 'node:assert/strict';
import test from 'node:test';
import { farOut, Homeward, homing } from '../dive/homeward.js';
import { fastest, slowest } from '../turtle/energy.js';
import { randomSource } from '../sea/outcrops.js';
import { hollowsOf, mount, reefsNear } from '../sea/reef-places.js';
import { advance, deepest, rocksAround, step, swimmer, turnRate } from '../turtle/swim.js';

// Someone who watches the compass three times a second and turns towards the beach on it. They let
// go when it's within `lets` degrees of the top, and start again once it's `off` away.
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
    if (rocksAround(body, 1.3).length || !farOut(body)) continue;
    assert.ok(follow(body).home, `${body.x} ${body.z}`);
  }
});

test('it always points straight at the beach, wherever the turtle is', () => {
  const home = new Homeward();
  for (const x of [-700, 0, 35]) for (const z of [15, -10, -28, -90, -900]) for (const [yaw, angle] of [[0, 180], [90, 90], [180, 0], [270, -90], [540, 0], [-270, 90]]) {
    home.advance({x, z, yaw: yaw*Math.PI/180}, true);
    const off = Math.abs(home.angle-angle)%360;
    assert.ok(Math.min(off, 360-off) < 1e-6, `${x} ${z} ${yaw} ${home.angle}`);
  }
});

test('it’s shown in the shallows too, and waits a moment after anything urgent', () => {
  const body = place(0, 0, 0, 4, 2), home = new Homeward();
  const at = (z, seconds = 2, quiet = true) => {
    body.z = z;
    for (let t = 0; t < seconds; t += step) home.advance(body, quiet);
    return home.shown;
  };
  assert.ok(at(10) && at(0) && at(-homing.home) && at(-200));
  assert.ok(!at(-200, step, false));
  assert.ok(!at(-200, homing.calm-.1) && at(-200, .2));
});
