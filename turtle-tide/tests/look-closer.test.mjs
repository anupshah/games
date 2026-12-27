import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { homesNear } from '../life/curious-fish.js';
import { Closer, closeup, showable, viewOf } from '../screen/look-closer.js';
import { inSight } from '../screen/nearby.js';
import { pillarsNear } from '../life/reef-fish.js';
import { bottom, cameraRise, cameraTrail, deepest, roomFor, swimmer } from '../turtle/swim.js';

const dt = 1/60, screens = [390/844, 844/390, 320/568];
const homes = new Map();
for (const p of [{x: 0, z: -20}, {x: 45, z: -30}, {x: -63, z: -30}, {x: -34, z: 66}, {x: -39, z: -177}, {x: -17, z: -160}, {x: 200, z: -20}, {x: 100, z: -400}]) {
  for (const h of homesNear(p)) homes.set(`${h.kind}${h.x}`, h);
}
// The turtle at some places round an animal, with the camera behind it as main.js puts it.
function* places(h, [least, most]) {
  for (let i = 0; i < 8; i++) {
    const a = i*Math.PI/4+.3, far = least+(most-least)*((i*.618+h.seed)%1), turtle = swimmer();
    Object.assign(turtle, {x: h.x+far*Math.sin(a), z: h.z-far*Math.cos(a)});
    turtle.depth = Math.min(2.5, deepest(turtle));
    if (!roomFor(turtle, 1.3) || turtle.depth < 1) continue;
    turtle.heading = turtle.yaw = Math.atan2(h.x-turtle.x, turtle.z-h.z)+(i%3-1);
    const trail = cameraTrail(turtle, 2.8), x = turtle.x-Math.sin(turtle.yaw)*trail, z = turtle.z+Math.cos(turtle.yaw)*trail;
    yield {turtle, eye: {x, z, depth: turtle.depth-cameraRise(z, -turtle.depth, .43*trail, x)}};
  }
}
const pictureOf = ({turtle, eye}) => ({x: eye.x, y: -eye.depth, z: eye.z, yaw: turtle.yaw, pitch: -.2, roll: .1, tight: .6});
const apart = (a, b) => Math.hypot(a.x-b.x, a.y-b.y, a.z-b.z);
// Every picture from the start of a look to its end.
function whole(closer, home, each = () => {}) {
  const pictures = [];
  for (let i = 0; i < 1200 && closer.on; i++) {
    closer.advance(dt, null);
    if (closer.on) pictures.push({...closer.picture(home), veil: closer.veil});
    each(i*dt);
  }
  return pictures;
}

test('every animal on the reefs can be looked at from near and far, on every screen, without the camera going into anything', () => {
  let looks = 0, faded = 0;
  for (const h of homes.values()) for (const aspect of screens) for (const place of places(h, [8, 33])) {
    const closer = new Closer(), home = pictureOf(place);
    assert.ok(closer.begin({...h}, {eye: place.eye, yaw: place.turtle.yaw}, place.turtle, aspect), h.kind);
    looks++;
    const view = viewOf(place.eye, place.turtle, h, aspect);
    if (!view.way) { faded++; continue; }
    assert.ok(inSight(view.eye, {...h, crest: h.depth-(h.fixed ? .4 : 0)}), h.kind);
    const rocks = pillarsNear(h).concat(pillarsNear(place.turtle)).flatMap(p => p.rocks);
    for (const p of whole(closer, home)) {
      if (apart(p, home) < .6) continue; // The camera starts as near to the coral as it always is.
      assert.ok(p.y <= -.5, `${h.kind} at ${p.y}`);
      assert.ok(-p.y < bottom(p.x, p.z), `${h.kind} in the coral`);
      assert.ok(!rocks.some(r => -p.y > r.top && Math.hypot(r.x-p.x, r.z-p.z) < r.radius), `${h.kind} in a rock`);
    }
  }
  assert.ok(looks > 1000 && faded < .02*looks, `${faded} of ${looks}`);
});

test('the camera leaves and comes back to just where it was, with no jump, and looks for about four seconds', () => {
  const h = [...homes.values()].find(h => h.kind === 'seahorse');
  for (const place of places(h, [8, 30])) {
    const closer = new Closer(), home = pictureOf(place);
    closer.begin({...h}, {eye: place.eye, yaw: place.turtle.yaw}, place.turtle, screens[0]);
    const pictures = [home, ...whole(closer, home), home];
    for (let i = 1; i < pictures.length; i++) {
      const [a, b] = [pictures[i-1], pictures[i]];
      assert.ok(apart(a, b) < .75 && Math.abs(a.yaw-b.yaw) < .12 && Math.abs(a.pitch-b.pitch) < .06 && Math.abs(Math.log(a.tight/b.tight)) < .1, `${i}: ${apart(a, b)}`);
    }
    const [middle] = pictures.slice(pictures.length >> 1), still = pictures.filter(p => apart(p, middle) < .02).length*dt;
    assert.ok(still > closeup.stays && still < closeup.stays+1.2, `${still}`);
    // It fills a good part of the picture, in the middle of it.
    const far = apart(middle, {x: h.x, y: .7-h.depth, z: h.z}), share = .75/far/(middle.tight*screens[0]);
    assert.ok(share > .6 && share < 1, `${share}`);
  }
});

test('the camera looks at the animal for most of the way back, so the way to it is plain', () => {
  const h = [...homes.values()].find(h => h.kind === 'puffer'), [place] = places(h, [20, 30]);
  const closer = new Closer(), home = pictureOf(place);
  closer.begin({...h}, {eye: place.eye, yaw: place.turtle.yaw}, place.turtle, 1);
  const pictures = whole(closer, home), back = pictures.slice(-Math.round(1/dt)), half = back.find(p => apart(p, home) < 8);
  const bearing = Math.atan2(h.x-half.x, half.z-h.z);
  assert.ok(Math.abs(Math.sin((half.yaw-bearing)/2)) < .1);
});

test('firm steering brings the camera back early, and light steering or a hand that was steering already does not', () => {
  const h = [...homes.values()].find(h => h.kind === 'seahorse'), [place] = places(h, [8, 14]);
  const look = (before, during) => {
    const closer = new Closer();
    closer.begin({...h}, {eye: place.eye, yaw: 0}, place.turtle, 1, {steering: before});
    whole(closer, pictureOf(place), time => { if (time > .5 && closer.on) closer.steer(...during(time), dt); if (closer.leaving) look.left ??= time; });
    const {left} = look;
    look.left = undefined;
    return left;
  };
  assert.ok(look([0, 0], () => [1, 0]) < .8);
  assert.ok(look([0, 0], () => [0, -.9]) < .8);
  assert.ok(look([0, 0], () => [.35, -.3]) > closeup.stays);
  assert.ok(look([.9, .2], () => [.95, .1]) > closeup.stays);
  assert.ok(look([.9, 0], time => [time < 1.5 ? 0 : .9, 0]) < 1.8); // Letting go and steering again is new.
  assert.ok(look([.9, 0], () => [-.8, 0]) < .8);
});

test('with reduced motion the picture fades out and in, and the camera never glides', () => {
  const h = [...homes.values()].find(h => h.kind === 'moray'), [place] = places(h, [8, 20]);
  const closer = new Closer(), home = pictureOf(place);
  closer.begin({...h}, {eye: place.eye, yaw: 0}, place.turtle, 1, {still: true});
  const pictures = whole(closer, home), moves = pictures.slice(1).map((p, i) => [apart(p, pictures[i]), p.veil]).filter(([far]) => far > .01);
  assert.equal(moves.length, 2);
  for (const [, veil] of moves) assert.ok(veil > .85, `${veil}`);
  assert.equal(closer.veil, 0);
});

test('the view follows an animal that swims off, and stays where it was once the animal hides', () => {
  const at = {kind: 'puffer', x: 80, z: -420, depth: 6}, turtle = {x: 80, z: -410, depth: 5}, eye = {x: 80, z: -407, depth: 4};
  const closer = new Closer(), home = {x: 80, y: -4, z: -407, yaw: 0, pitch: 0, roll: 0, tight: .6};
  closer.begin({...at}, {eye}, turtle, 1);
  let picture, x = 80;
  for (let i = 0; i < 5/dt; i++) {
    if (i*dt < 4) x += .5*dt;
    closer.advance(dt, i*dt < 4 ? {x, z: at.z, depth: at.depth} : null);
    picture = closer.picture(home);
  }
  const off = Math.atan2(x-picture.x, picture.z-at.z)-picture.yaw;
  assert.ok(Math.abs(off) < .05, `${off}`);
  assert.equal(closer.subject.x, x);
});

test('it is offered for small animals, and not for big ones, ones that only dash past or things with no place', () => {
  for (const kind of ['seahorse', 'moray', 'puffer', 'octopus', 'clown', 'garibaldi', 'stingray', 'urchin']) assert.ok(showable({kind}), kind);
  for (const kind of ['humpback', 'whaleshark', 'wreck', 'ship', 'white', 'silver', 'gold', 'sand', 'coral']) assert.ok(!showable({kind}), kind);
  assert.ok(!showable({kind: 'puffer', quick: true}) && !showable({kind: 'flyingfish', quick: true}) && showable({kind: 'octopus', quick: true}) && !showable(null));
  const h = [...homes.values()].find(h => h.kind === 'seahorse'), [{turtle, eye}] = places(h, [12, 30]), closer = new Closer();
  let find = () => h;
  const now = {kind: 'seahorse', at: h}, seek = values => { closer.seek({now, done: false, shown: true, age: 5, ...values}, find, turtle, eye, 1, 2); return closer.sought; };
  assert.equal(seek({age: 1}), null);
  assert.equal(seek({}).kind, 'seahorse');
  assert.equal(seek({shown: false}), null);
  assert.equal(seek({done: true}), null);
  assert.equal(seek({now: {kind: 'gold', at: null}}), null);
  assert.equal(seek({now: {kind: 'humpback', at: h}}), null);
  // It has a home, but the animal isn't there, or the turtle has gone too far.
  find = () => null;
  assert.equal(seek({}), null);
  find = () => ({...h, x: turtle.x+closeup.far+1, z: turtle.z});
  assert.equal(seek({}), null);
});

test('after the turtle has swum past, it is offered while the animal is near enough and there is a clear way back to it', () => {
  const h = [...homes.values()].find(h => h.kind === 'seahorse');
  let behind = 0;
  for (const {turtle, eye} of places(h, [8, 28])) {
    turtle.yaw = turtle.heading += Math.PI; // The animal is behind the turtle now.
    const closer = new Closer(), a = {kind: 'seahorse', gone: true, ...h}, ask = (find, animal = a) => closer.offer(animal, find, turtle, eye, 1, dt);
    assert.ok(ask(() => h) && closer.offered);
    assert.ok(closer.begin({...a}, {eye, yaw: turtle.yaw}, turtle, 1));
    behind++;
    assert.ok(!ask(() => null, {...a}) && !closer.offered); // It isn't there any more.
    assert.ok(!ask(() => ({...h, x: turtle.x+closeup.far+1, z: turtle.z}), {...a}));
    assert.ok(!ask(() => h, null) && !ask(() => h, {...a, kind: 'dolphin'}) && ask(() => h, {...a, gone: false}) && !ask(() => null, {...a, gone: false}));
  }
  assert.ok(behind > 3);
});

test('the four seconds only start once an animal that hides is out, and the camera never waits for ever', () => {
  const h = [...homes.values()].find(h => h.kind === 'moray'), [place] = places(h, [8, 20]), home = pictureOf(place);
  const look = comes => {
    const closer = new Closer(), m = {there: false};
    closer.begin({...h, m}, {eye: place.eye, yaw: 0}, place.turtle, 1);
    return whole(closer, home, time => { m.there = time > comes; }).length*dt;
  };
  const usual = look(0);
  assert.ok(Math.abs(look(6)-usual-6) < 3 && look(6) > 6+closeup.stays);
  assert.ok(Math.abs(look(99)-usual-closeup.waits) < .1);
});

test('the page has both buttons, with words for a screen reader', () => {
  const page = readFileSync(new URL('../../turtle-tide.html', import.meta.url), 'utf8');
  for (const id of ['show', 'seek']) assert.match(page, new RegExp(`<button id="${id}" class="show" hidden><svg[^>]*aria-hidden="true"`));
  assert.match(page, /<div id="looking" role="status">/);
  assert.doesNotMatch(page, /<div id="challenge"[^>]*aria-hidden/);
});
