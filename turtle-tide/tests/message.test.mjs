import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { words as warnings } from '../life/danger.js';
import { asking } from '../turtle/effort.js';
import { words } from '../rides/race.js';
import { reading, stage, timing } from '../screen/reading.js';

test('a message stays for a second for every three words, and never less than the shortest time', () => {
  assert.equal(timing.rate, 3);
  assert.equal(reading('one two three four five six seven eight nine'), 3);
  assert.equal(reading('Catch the rainbow fish for\na boost of fish and speed!'), 11/3);
  assert.equal(reading('Oh!'), timing.least);
  assert.equal(reading('  Look - six  words are in here!  '), 2);
  // The turtle's own words use the same rule, and stay up for longer than that.
  assert.equal(asking.read, reading(asking.words));
  assert.ok(asking.hold > asking.read);
});

test('it is by the turtle until it has been read, then in its usual place, with no jump on the way', () => {
  for (const text of [words.seen, words.race, ...Object.values(warnings), 'Hi!']) for (const still of [false, true]) {
    let last = stage(text, 0, still);
    assert.deepEqual([last.home, last.alpha], [0, 0]);
    for (let age = 0; age < 8; age += 1/60) {
      const now = stage(text, age, still);
      assert.ok(now.home >= last.home && Math.abs(now.alpha-last.alpha) < .2);
      if (age <= reading(text)+timing.arrive) assert.equal(now.home, 0);
      if (age > timing.arrive && age < reading(text)) assert.ok(now.alpha === 1 && now.size === 1);
      if (still) {
        assert.equal(now.size, 1);
        // It changes places only while it can't be seen.
        if (now.home !== last.home) assert.ok(now.alpha < .15 && last.alpha < .15);
      } else assert.ok(now.home-last.home < .06);
      last = now;
    }
    assert.deepEqual(last, {home: 1, alpha: 1, size: 1});
  }
});

// A camera 3 m behind the turtle and a little above it, and just enough of a page.
registerHooks({resolve: (name, context, next) => name !== 'three' ? next(name, context) : {shortCircuit: true, url: 'data:text/javascript,'+encodeURIComponent(`
  export class Vector3 { set(x,y,z) { return Object.assign(this,{x,y,z}); } applyMatrix4(move) { return this.set(...move(this)); } }`)}});
const {message} = await import('../screen/message.js');
const {screen} = await import('../screen/screen.js');
const sizes = [[390, 844, 370, 80], [844, 390, 280, 60], [1920, 1080, 540, 58]];
function page(width, height, wide, tall) {
  const camera = {matrixWorldInverse: ({x, y, z}) => [x, y-.6, z-3], projectionMatrix: {elements: [0, 0, 0, 0, 0, 1.6]}};
  const element = {style: {}, dataset: {}, offsetLeft: (width-wide)/2, offsetTop: 62, offsetWidth: wide, offsetHeight: tall};
  globalThis.document = {querySelector: () => ({getBoundingClientRect: () => ({bottom: 54})})};
  Object.assign(globalThis, {innerWidth: width, innerHeight: height});
  const draw = message(camera, element), body = {x: 0, z: 0, yaw: 0};
  // Where it is on the screen after one frame at this age.
  return {element, project: screen(camera), at(text, age, {mouth = {x: 0, y: 0, z: -.9}, keep = [], still = false, dt = 1/60, up} = {}) {
    draw(text, age, mouth, body, keep, still, dt, up);
    const [, x = 0, y = 0, scale = 1] = (/translate\((.+)px,(.+)px\) scale\((.+)\)/.exec(element.style.transform) ?? []).map(Number);
    return {left: element.offsetLeft+x, top: element.offsetTop+y, right: element.offsetLeft+x+wide*scale, bottom: element.offsetTop+y+tall*scale,
      scale, alpha: Number(element.style.opacity)};
  }};
}
const covers = (box, p, size = 0) => Math.hypot(p.x-Math.max(box.left, Math.min(box.right, p.x)), p.y-Math.max(box.top, Math.min(box.bottom, p.y))) < size;
const text = words.race;

test('it starts just above the head, clear of it and inside the screen, whichever way the turtle points', () => {
  for (const [width, height, wide, tall] of sizes) for (let y = -.45; y <= .45; y += .05) {
    const {at, project} = page(width, height, wide, tall), mouth = {x: 0, y, z: -.9}, head = project(mouth.x, mouth.y, mouth.z);
    const box = at(text, 1, {mouth});
    assert.ok(!covers(box, head, .24*head.scale), `over the head at ${y} on ${width}`);
    assert.ok(box.left >= 9.9 && box.right <= width-9.9 && box.top >= 63.9 && box.bottom <= height-9.9);
    assert.ok(box.scale >= 1 && box.scale <= timing.bigger);
    if (Math.abs(y) < .01) {
      assert.ok(Math.abs((box.left+box.right)/2-width/2) < 1);
      assert.ok(head.y-box.bottom < .36*head.scale, 'too far above the head');
    }
  }
});

test('then it shrinks up to its usual place without a jump, and is left there', () => {
  for (const size of sizes) {
    const {at, element} = page(...size);
    let last = at(text, 1);
    for (let age = 1; age < reading(text)+1.5; age += 1/60) {
      const now = at(text, age);
      assert.ok(now.top <= last.top+.2 && now.scale <= last.scale+.001);
      assert.ok(last.top-now.top < size[1]*.06, 'it jumps');
      // A pause stops its clock, so it's still in the same place afterwards.
      assert.deepEqual(at(text, age), now);
      last = now;
    }
    assert.equal(element.style.transform, '');
    assert.equal(last.alpha, 1);
    // Something new to say starts by the turtle again.
    assert.ok(at('Watch out! A shark!', .3).top > last.top+40);
  }
});

test('it moves aside for an animal or a fish, and never slides over the head to do it', () => {
  for (const size of sizes) for (const side of [-1, 0, 1]) {
    const {at, project} = page(...size), box = at(text, .5), head = project(0, 0, -.9);
    // Something right behind where the words are.
    const x = box.left+(box.right-box.left)*(.5+.3*side), y = (box.top+box.bottom)/2, scale = 1.6*size[1]/2/20;
    const keep = [{x: (x-size[0]/2)/scale, y: (size[1]/2-y)/scale+.6, z: -17, radius: .6}];
    assert.ok(covers(box, project(keep[0].x, keep[0].y, keep[0].z), 1));
    let now, last = box;
    for (let i = 0; i < 90; i++) {
      now = at(text, .6, {keep});
      assert.ok(Math.abs(now.left-last.left) < 8 && !covers(now, head, .24*head.scale));
      last = now;
    }
    assert.ok(!covers(now, project(keep[0].x, keep[0].y, keep[0].z), .6*scale));
    // One that's there from the start is never covered at all.
    assert.ok(!covers(page(...size).at(text, .1, {keep}), project(keep[0].x, keep[0].y, keep[0].z), .6*scale));
  }
});

test('with reduced motion it fades from one place to the other', () => {
  for (const size of sizes) {
    const {at} = page(...size), places = new Set();
    for (let age = .01; age < reading(text)+1.5; age += 1/60) {
      const {top, alpha} = at(text, age, {still: true});
      if (alpha > .02) places.add(Math.round(top));
    }
    assert.equal(places.size, 2);
  }
});

test('one that must leave the way ahead clear appears in its usual place and stays there', () => {
  for (const size of sizes) for (const still of [false, true]) for (const up of ['left', 'right']) {
    const {at, element} = page(...size);
    let last = 0;
    for (let age = 0; age < reading(text)+1.5; age += 1/60) {
      const {top, left, alpha} = at(text, age, {still, up});
      assert.deepEqual([top, left, element.dataset.up], [element.offsetTop, element.offsetLeft, up]);
      assert.ok(alpha >= last && alpha-last < .2);
      last = alpha;
    }
    assert.equal(last, 1);
    // The next one starts by the turtle as usual.
    assert.ok(at('Watch out! A shark!', .3).top > element.offsetTop+40);
    assert.equal(element.dataset.up, '');
  }
});
