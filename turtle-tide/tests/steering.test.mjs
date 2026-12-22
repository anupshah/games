import assert from 'node:assert/strict';
import test from 'node:test';
import { advance, step, swimmer, verticalRate } from '../swim.js';
import { drag, dragging, Finger, reach, Tilt, tilting } from '../steering.js';
import { angles } from './phone.mjs';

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

test('turning the phone round swims straight on, then takes the new way of holding it as level', () => {
  for (const to of [90, 270]) {
    const p = phone(55);
    p.hold(.5);
    p.hold(.6, {away: 20});
    assert.ok(p.tilt.axes[1] > .9);
    // The page turns part of the way through, while the phone is still moving.
    const crooked = to === 90 ? 40 : -40;
    for (let i = 0; i < 20; i++) near(p.hold(1/60, {screen: to, away: 0, right: crooked*(1-i/20)}), [0, 0]);
    near(p.hold(.5, {right: 0}), [0, 0]);
    assert.ok(p.hold(.6, {right: 25})[0] > .98);
    assert.ok(p.hold(.6, {right: 0, away: -25})[1] < -.98);
  }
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
