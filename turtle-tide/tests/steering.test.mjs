import assert from 'node:assert/strict';
import test from 'node:test';
import { randomSource } from '../outcrops.js';
import { advance, step, swimmer, verticalRate } from '../swim.js';
import { drag, dragging, Finger, reach, Tilt, tilting } from '../steering.js';
import { angles, page, rolled } from './phone.mjs';

const close = (a, b, by = 1e-9) => assert.ok(Math.abs(a-b) <= by, `${a} is not ${b}`);
const near = (a, b, by) => a.forEach((v,i) => close(v, b[i], by));

test('dragging up dives, down rises, and sideways turns that way', () => {
  const full = 55;
  near(drag(0, -full, full), [0, 1]);
  near(drag(0, full, full), [0, -1]);
  near(drag(full, 0, full), [1, 0]);
  near(drag(-full, 0, full), [-1, 0]);
  near(drag(-full, -full, full), [-1, 1]);
  near(drag(dragging.still, -dragging.still, full), [0, 0]);
  near(drag(0, -30, full), [0, .5]);
  // The direction as the turtle swims it.
  for (const [dy, way] of [[-full, 1], [full, -1]]) {
    const body = swimmer(110, 80, 15);
    advance(body, 0, drag(0, dy, full)[1], step);
    close(body.depth-15, way*verticalRate(15, way)*step);
  }
});

test('a sideways drag along the arc of a thumb neither dives nor rises', () => {
  for (const full of [reach(390, 844), reach(844, 390), reach(820, 1180)]) for (const far of [.6, 1, 1.5]) {
    for (const slant of [-19, -10, 10, 19]) {
      const a = slant*Math.PI/180, x = far*full*Math.cos(a), y = far*full*Math.sin(a), [across, down] = drag(x, y, full);
      if (far <= 1) near([down], [0]);
      assert.ok(across > .5);
      // And the same for a drag that's mostly up or down.
      if (far <= 1) near([drag(y, x, full)[0]], [0]);
    }
  }
});

test('the same drag is enough on a phone either way round, and a tablet needs little more', () => {
  close(reach(390, 844), reach(844, 390));
  assert.ok(reach(390, 844) > 50 && reach(390, 844) < 60);
  assert.equal(reach(820, 1180), dragging.full);
});

test('going back the other way never takes long, however far the finger went', () => {
  const full = 55, finger = new Finger();
  for (const far of [55, 88, 160, 300]) {
    finger.press(1, 100, 400);
    for (let x = 0; x <= far; x += 5) finger.move(1, 100+x, 400, full);
    near(finger.axes, [1, 0]);
    let back = 0;
    while (finger.axes[0] > -1) finger.move(1, 100+far-++back, 400, full);
    assert.ok(back <= full*(1+dragging.leash)+1, `${back} px back after ${far}`);
    finger.lift(1);
  }
});

test('the newest finger steers, and a thumb resting on the screen never blocks it', () => {
  const finger = new Finger(), full = 55;
  finger.press(1, 20, 600);
  finger.move(1, 22, 601, full);
  assert.equal(finger.dragging, false);
  finger.press(2, 300, 500);
  finger.move(2, 300+full, 500, full);
  assert.equal(finger.dragging, true);
  near(finger.axes, [1, 0]);
  // The resting thumb moving a little changes nothing.
  finger.move(1, 20, 640, full);
  near(finger.axes, [1, 0]);
  finger.lift(1);
  near(finger.axes, [1, 0]);
  finger.lift(2);
  assert.equal(finger.dragging, false);
  near(finger.axes, [0, 0]);
  // A finger that hasn't been pressed is a mouse going past.
  finger.move(3, 500, 500, full);
  assert.equal(finger.dragging, false);
});

test('a finger back in the middle still steers straight until it is lifted', () => {
  const finger = new Finger();
  finger.press(1, 0, 0);
  finger.move(1, 40, 0, 55);
  finger.move(1, 0, 0, 55);
  near(finger.axes, [0, 0]);
  assert.equal(finger.dragging, true);
});

// Hold a phone and tilt it, with readings 60 times a second.
function phone(hold = 50, screen = 0) {
  const tilt = new Tilt(), at = {hold, right: 0, away: 0, screen};
  return {
    tilt, at,
    hold(seconds, changes = {}, shake = () => [0, 0]) {
      Object.assign(at, changes);
      for (let i = 0; i < Math.round(seconds*60); i++) {
        const [r, a] = shake(i/60);
        tilt.read(...angles({...at, right: at.right+r, away: at.away+a}), at.screen);
        tilt.advance(1/60);
      }
      return tilt.axes;
    }
  };
}

test('the right side down turns right, away dives and towards rises, in every position', () => {
  // Nearly flat, in the lap, upright, and held overhead while lying down.
  for (const hold of [10, 35, 60, 88, 130]) for (const screen of [0, 90, 180, 270, -90]) {
    const p = phone(hold, screen), where = `held at ${hold} on a page turned by ${screen}`;
    near(p.hold(.5), [0, 0]);
    for (const [way, changes] of [[[1, 0], {right: 25}], [[-1, 0], {right: -25}], [[0, 1], {right: 0, away: 25}],
      [[0, -1], {away: -25}], [[0, 0], {away: 0}]]) {
      const axes = p.hold(.6, changes);
      assert.ok(axes.every((v,i) => Math.abs(v-way[i]) < .02), `${axes} for ${way}, ${where}`);
    }
  }
});

test('it steers from however it was held, and level can be set again', () => {
  const p = phone(40);
  p.hold(.5, {right: 6, away: -5});
  near(p.tilt.axes, [0, 0]);
  assert.ok(p.hold(.6, {away: 7})[1] > .5);
  // Set it there, and the same angle is straight on.
  p.tilt.level();
  near(p.tilt.axes, [0, 0]);
  near(p.hold(.5), [0, 0], 1e-6);
  assert.ok(p.hold(.6, {away: -5})[1] < -.5);
});

test('nothing steers until there is a level, which comes within a second even in shaky hands', () => {
  const p = phone(50), tilt = p.tilt;
  near(tilt.axes, [0, 0]);
  tilt.advance(1);
  near(tilt.axes, [0, 0]);
  p.hold(tilting.wait+.1, {}, t => [12*Math.sin(t*9), 12*Math.cos(t*7)]);
  assert.ok(p.hold(.6, {right: 40})[0] > .9);
});

test('small shakes and a slightly crooked tilt do nothing by themselves', () => {
  const p = phone(50), shake = t => [1.5*Math.sin(t*2*Math.PI*1.3)+.5*Math.sin(t*2*Math.PI*9), 1.5*Math.cos(t*2*Math.PI*1.1)+.5*Math.cos(t*2*Math.PI*8)];
  p.hold(.5);
  for (let i = 0; i < 60; i++) near(p.hold(.1, {}, shake), [0, 0]);
  for (const [changes, other] of [[{right: 16, away: 4}, 1], [{right: 16, away: -4}, 1], [{right: 4, away: 16}, 0], [{right: -4, away: -16}, 0]]) {
    const axes = p.hold(.6, changes);
    assert.ok(Math.abs(axes[other]) < .05 && Math.abs(axes[1-other]) > .85, String(axes));
  }
});

test('it answers a quick tilt within a fifth of a second', () => {
  const p = phone(50);
  p.hold(.5);
  assert.ok(p.hold(.2, {away: 22})[1] > .9);
  assert.ok(p.hold(.2, {away: -22})[1] < -.9);
});

// Follow a movement, given as how far the phone leans back and how far it's rolled
// round at each moment. The page turns by itself, as on a phone.
function follow(tilt, seconds, move, {wait, shake = () => 0} = {}) {
  const seen = [], screen = page(wait);
  for (let i = 0; i < seconds*60; i++) {
    const time = i/60, [hold, round] = move(time), angle = screen(round, time);
    tilt.read(...rolled(hold+shake(time), round+2*shake(time+1)), angle);
    tilt.advance(1/60);
    seen.push({time, round, angle, axes: tilt.axes});
  }
  // No sudden changes from when the page turns. A quick tilt changes about this fast too.
  for (let i = Math.max(1, seen.findIndex(s => s.angle)); i < seen.length; i++) for (const n of [0, 1]) {
    const change = Math.abs(seen[i].axes[n]-seen[i-1].axes[n]);
    assert.ok(change < .35, `jumped by ${change} at ${seen[i].time} s`);
  }
  return seen;
}
const between = (time, from, to, a, b) => a+(b-a)*Math.min(1, Math.max(0, (time-from)/(to-from)));

test('turning the phone on its side keeps the level it had, even while it is still moving', () => {
  for (const side of [1, -1]) for (const hold of [35, 50, 70, 88]) for (const long of [.4, .8, 1.5]) for (const wait of [.05, .2, .5]) {
    const tilt = new Tilt(), seen = follow(tilt, 1+long+2, time => [hold, side*between(time, 1, 1+long, 0, 90)], {wait});
    assert.equal(seen.at(-1).angle, side > 0 ? 270 : 90);
    // Straight on soon after it's in place, then all the way each way from there.
    const placed = Math.max(1+long, seen.find(s => s.angle).time);
    for (const s of seen) if (s.time > placed+.45) near(s.axes, [0, 0], 1e-9);
    const at = side > 0 ? 270 : 90;
    for (const [changes, way] of [[{right: 20.5}, [1, 0]], [{right: -20.5}, [-1, 0]], [{away: 20.5}, [0, 1]], [{away: -20.5}, [0, -1]], [{}, [0, 0]]]) {
      for (let i = 0; i < 40; i++) {
        tilt.read(...angles({hold, screen: at, ...changes}), at);
        tilt.advance(1/60);
      }
      near(tilt.axes, way, .01);
    }
  }
});

test('leaning the phone back differently once it is on its side is level too, after swimming level', () => {
  for (const [from, to] of [[50, 38], [85, 55], [40, 50]]) for (const later of [0, .4]) {
    const seen = follow(new Tilt(), 5, time => [between(time, 1+later, 1.8+later, from, to), between(time, 1, 1.6, 0, 85)]);
    for (const s of seen) if (s.time > 3.3) near(s.axes, [0, 0], .01);
  }
  // Tipping it too far on the way isn't where it ends up.
  const tipped = follow(new Tilt(), 6, time => [50-22*Math.exp(-((time-1.8)**2)/.15), 90*(1-Math.exp(-4*Math.max(0, time-1))*Math.cos(3*Math.max(0, time-1)))]);
  near(tipped.at(-1).axes, [0, 0], 1e-3);
  // Climbing for air as soon as it's round isn't either.
  const up = follow(new Tilt(), 6, time => [between(time, 1.6, 1.8, 50, 71), between(time, 1, 1.6, 0, 90)]);
  for (const s of up) if (s.time > 2.4) near(s.axes, [0, -1], .01);
  // With little air left, even a small tilt to climb carries on.
  const tilt = new Tilt();
  tilt.short = true;
  const gasp = follow(tilt, 6, time => [between(time, 1.6, 1.8, 50, 61), between(time, 1, 1.6, 0, 90)]);
  for (const s of gasp) if (s.time > 2.4) assert.ok(s.axes[1] < -.4);
  // Nor is diving a long time afterwards.
  const seen = follow(new Tilt(), 8, time => [between(time, 5, 5.2, 50, 30), between(time, 1, 1.6, 0, 90)]);
  near(seen.at(-1).axes, [0, 1], .01);
});

test('nearly every way of turning a phone round, tipping it on the way, ends up swimming level', t => {
  const next = randomSource(11), turns = 600;
  let drifting = 0;
  for (let n = 0; n < turns; n++) {
    const from = 30+55*next(), to = from+30*(next()-.5), long = .4+1.4*next(), end = (next() < .5 ? 1 : -1)*(90-14*next()*next());
    const tip = 50*(next()-.5), slow = .15+.4*next(), shaky = .6*next(), wait = .05+.6*next();
    const seen = follow(new Tilt(), 1+long+3.5, time => {
      const way = between(time, 1, 1+long, 0, 1), smooth = way*way*(3-2*way), tipped = tip*Math.exp(-(((time-1-long*.6)/slow)**2));
      return [Math.min(100, Math.max(3, from+(to-from)*smooth+(time > 1 ? tipped : 0))), end*smooth];
    }, {wait, shake: time => shaky*Math.sin(time*9)});
    if (seen.slice(-20).some(s => s.axes.some(v => Math.abs(v) > .2))) drifting++;
  }
  t.diagnostic(`${drifting} of ${turns} were still steering 3 seconds later`);
  assert.ok(drifting <= turns/50);
});

test('shaky hands and a pause half way round still end with the same level', () => {
  const shake = t => .7*Math.sin(t*2*Math.PI*1.3)+.3*Math.sin(t*2*Math.PI*8);
  const seen = follow(new Tilt(), 5, time => [50, time < 1.8 ? between(time, 1, 1.4, 0, 66) : between(time, 1.8, 2.4, 66, 86)], {shake});
  assert.equal(seen.at(-1).angle, 270);
  for (const s of seen) if (s.time > 2.9) near(s.axes, [0, 0], .12);
});

test('a page that turns because the phone was leaned a long way to steer changes nothing', () => {
  const tilt = new Tilt();
  const seen = follow(tilt, 4, time => [50, time < 2 ? between(time, 1, 1.4, 0, 64) : between(time, 2, 2.3, 64, 0)]);
  assert.ok(seen.some(s => s.angle === 270) && seen.at(-1).angle === 0);
  for (const s of seen) {
    if (s.time > 1.4 && s.time < 2.05) close(s.axes[0], 1);
    assert.ok(s.axes[0] >= -1e-9, 'It never turned the other way.');
    if (s.time > 2.7) near(s.axes, [0, 0], 1e-9);
  }
});

test('diving, or climbing for air, carries on when the page turns', () => {
  for (const [to, way] of [[68, -1], [22, 1]]) {
    const seen = follow(new Tilt(), 6, time => [between(time, 1, 1.2, 45, to), between(time, 1.5, 2, 0, 90)]);
    for (const s of seen) if (s.time > 2.5) near(s.axes, [0, way], 1e-9);
  }
});

test('a phone left crooked is read the way the page faces after a second', () => {
  const seen = follow(new Tilt(), 4, time => [80, between(time, 1, 1.4, 0, 65)]);
  assert.ok(seen.find(s => s.time > 2)?.axes[0] > .99);
  assert.ok(seen.at(-1).axes[0] < -.9);
});

test('there and back again, and turning before level is set, steer as usual', () => {
  const tilt = new Tilt();
  follow(tilt, 6, time => [50, time < 3 ? between(time, 1, 1.5, 0, 90) : between(time, 3, 3.5, 90, 0)]);
  near(tilt.axes, [0, 0], 1e-9);
  const p = phone(50);
  p.hold(.1);
  near(p.hold(.9, {screen: 90}), [0, 0]);
  assert.ok(p.hold(.6, {right: 25})[0] > .95);
  assert.ok(p.hold(.6, {right: -25})[0] < -.95);
});

test('past upright, where the sensor flips its angles, it stays smooth', () => {
  const p = phone(88);
  p.hold(.5);
  let last = 0;
  for (let away = 0; away >= -30; away -= .5) {
    const [across, down] = p.hold(1/60, {away});
    assert.ok(down <= last+1e-9 && last-down < .12 && Math.abs(across) < 1e-9);
    last = down;
  }
  assert.ok(p.hold(.4)[1] < -.99);
});

test('turning the sensor off forgets the last reading', () => {
  const p = phone(50);
  p.hold(.5);
  p.hold(.5, {right: 25});
  p.tilt.clear();
  near(p.tilt.axes, [0, 0]);
  p.tilt.advance(.1);
  near(p.tilt.axes, [0, 0]);
});
