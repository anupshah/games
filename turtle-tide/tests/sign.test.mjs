import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { words } from '../life/danger.js';
import { parts } from '../turtle/nudge.js';

// A camera 3 m behind the turtle and a little above it, and just enough of a page.
registerHooks({resolve: (name, context, next) => name !== 'three' ? next(name, context) : {shortCircuit: true, url: 'data:text/javascript,'+encodeURIComponent(`
  export class Vector3 { set(x,y,z) { return Object.assign(this,{x,y,z}); } applyMatrix4(move) { return this.set(...move(this)); } }`)}});
const {sign} = await import('../screen/sign.js');
const {message} = await import('../screen/message.js');
const {screen} = await import('../screen/screen.js');
const sizes = [[390, 844], [844, 390], [1920, 1080]], wide = 56, dt = 1/60;
const mouth = {x: 0, y: -10, z: -.9};
const box = (left, top, width, height) => ({getBoundingClientRect: () => ({left, top, right: left+width, bottom: top+height, width, height})});

function page(width, height, {words = '', race, notch = 0} = {}) {
  const camera = {matrixWorldInverse: ({x, y, z}) => [x, y+9.4, z-3], projectionMatrix: {elements: [0, 0, 0, 0, 0, 1.6]}};
  const pointer = {style: {}}, element = {style: {}, dataset: {}, clientWidth: wide, querySelector: () => pointer};
  const hint = words ? box(width/2-150, 110, 300, 80) : box(0, 0, 0, 0);
  Object.assign(hint, {dataset: {from: words && 'danger'}, textContent: words});
  const others = {notice: box(0, 0, 0, 0), race: race ? box(width/2-60, 60, 120, 40) : box(0, 0, 0, 0)};
  globalThis.document = {getElementById: id => ({danger: element, hint, ...others})[id], querySelector: () => box(10+notch, 10, width-20-2*notch, 44)};
  Object.assign(globalThis, {innerWidth: width, innerHeight: height});
  const draw = sign(camera), project = screen(camera);
  const danger = {target: null, kind: 'shark', near: .3};
  // Draw it for a while with a danger there, and return where it is.
  const show = (m, seconds, {kind = 'shark', urgent = false, still = false, visit = () => {}} = {}) => {
    Object.assign(danger, {target: m, kind});
    for (let i = 0; i < Math.max(1, Math.round(seconds/dt)); i++) {
      draw(danger, m ? parts(kind, m) : [], mouth, urgent, still, dt);
      visit(at());
    }
    return at();
  };
  const at = () => {
    const [x, y] = (element.style.translate ?? '0 0').split(' ').map(parseFloat);
    return {x: x+wide/2, y: y+wide/2, size: Number(element.style.scale), alpha: element.style.visibility === 'hidden' ? 0 : Number(element.style.opacity),
      turn: parseFloat(pointer.style.rotate), calm: element.dataset.calm};
  };
  return {show, project, hint, camera};
}
const animal = (x, z, depth = 10) => ({x, z, depth, yaw: 1.3, pitch: 0, beat: .1});
// Where the pointer points, a sign's width away.
const tip = ({x, y, turn}) => ({x: x+Math.sin(turn)*wide, y: y-Math.cos(turn)*wide});

test('it sits beside an animal in view, points at it, and covers neither it nor the turtle', () => {
  for (const [width, height] of sizes) for (const kind of ['shark', 'jellyfish']) for (const x of [-.25, 0, .25]) for (const away of [30, 18, 9]) for (const depth of [9, 10.5]) {
    const {show, project} = page(width, height), m = animal(x*away*width/height*1.2, -away, depth), now = show(m, 2, {kind});
    const middle = project(m.x, -m.depth, m.z), head = project(mouth.x, mouth.y, mouth.z), tag = `${kind} ${width} ${x} ${away} ${depth}`;
    assert.ok(now.x >= wide/2+9 && now.x <= width-wide/2-9 && now.y >= 54+wide/2 && now.y <= height-wide/2-9, tag);
    const before = Math.hypot(now.x-middle.x, now.y-middle.y), {x: tx, y: ty} = tip(now);
    assert.ok(Math.hypot(tx-middle.x, ty-middle.y) < before, `${tag} points away`);
    assert.ok(before > wide*.45, `${tag} covers the middle of it`);
    assert.ok(Math.hypot(now.x-head.x, now.y-head.y) > wide/2, `${tag} covers the head`);
    // Never so far off that it's unclear what it's about.
    assert.ok(before < 4.2*middle.scale+2*wide, `${tag} is ${before.toFixed(0)} pixels away`);
    assert.equal(now.alpha, 1);
  }
});

test('for an animal out of view it goes to that side of the screen and points outwards', () => {
  for (const [width, height] of sizes) for (const [x, z] of [[-30, -6], [30, -6], [-12, 2], [12, 2]]) {
    const {show} = page(width, height), now = show(animal(x, z), 2), side = Math.sign(x);
    assert.ok(Math.abs(now.x-(side < 0 ? 10+wide/2 : width-10-wide/2)) < 2, `${width} ${x}: at ${now.x}`);
    assert.ok(Math.sin(now.turn)*side > .5);
    assert.ok(now.y > 54 && now.y < height);
  }
});

test('it stays clear of a notch at either side', () => {
  for (const x of [-30, 30]) {
    const now = page(844, 390, {notch: 50}).show(animal(x, -6), 2);
    assert.ok(Math.abs(now.x-(x < 0 ? 60+wide/2 : 784-wide/2)) < 2, `at ${now.x}`);
  }
});

test('it starts by the turtle and moves to the animal, or fades in there with reduced motion or low oxygen', () => {
  for (const [width, height] of sizes) {
    const m = animal(-6, -18), {show, project} = page(width, height), head = project(mouth.x, mouth.y, mouth.z), path = [];
    const end = show(m, 2, {visit: p => path.push(p)});
    assert.ok(Math.abs(path[0].x-head.x) < width*.05 && path[0].y < head.y);
    assert.ok(path[0].size > end.size);
    for (const [i, p] of path.entries()) if (i) assert.ok(Math.hypot(p.x-path[i-1].x, p.y-path[i-1].y) < width*.09, 'it jumps');
    const there = path.findIndex(p => Math.hypot(p.x-end.x, p.y-end.y) < 8);
    assert.ok(there*dt < 1, `${there*dt}`);
    for (const options of [{still: true}, {urgent: true}]) {
      const path = [], end = page(width, height).show(m, 1, {...options, visit: p => path.push(p)});
      assert.ok(path.every(p => Math.hypot(p.x-end.x, p.y-end.y) < 1 && p.size <= 1.4));
      assert.ok(path[0].alpha < .2);
    }
  }
});

test('it keeps clear of the words and the race clock, and is smaller and still during low oxygen', () => {
  for (const [width, height] of sizes) for (const depth of [6, 8, 10]) {
    const {show, hint} = page(width, height, {words: 'Watch out! A shark!\nSwim around it', race: true}), now = show(animal(1, -22, depth), 2);
    const b = hint.getBoundingClientRect(), inside = now.x+wide/2 > b.left && now.x-wide/2 < b.right && now.y+wide/2 > b.top && now.y-wide/2 < b.bottom;
    assert.ok(!inside, `${width} ${depth}`);
    assert.equal(now.calm, '');
  }
  const usual = page(390, 844).show(animal(0, -15), 2), low = page(390, 844).show(animal(0, -15), 2, {urgent: true});
  assert.ok(low.size < usual.size && low.size < 1 && low.calm === true);
});

// The words as message.js shows them: by the turtle first, small and growing, then up to their usual place.
test('it never crosses the words about the animal, and starts by the turtle whenever its way is clear', t => {
  let started = 0, runs = 0;
  for (const [width, height, w, h] of [[390, 844, 300, 106], [844, 390, 250, 84]]) for (const kind of ['jellyfish', 'shark']) {
    for (const x of [-9, -3, 0, .7, 4, 30]) for (const away of [30, 20, 10]) for (const depth of [3, 6, 9, 11]) for (const speed of [0, 3.4]) {
      const {show, project, hint, camera} = page(width, height, {words: words[kind]}), m = animal(x, -away, depth);
      const left = width < height ? (width-w)/2 : 10, top = 62;
      Object.assign(hint, {style: {}, offsetLeft: left, offsetTop: top, offsetWidth: w, offsetHeight: h, getBoundingClientRect() {
        const [dx, dy, size] = hint.style.transform?.match(/-?[\d.]+/g)?.map(Number) ?? [0, 0, 1];
        return {left: left+dx, top: top+dy, right: left+dx+w*size, bottom: top+dy+h*size, width: w*size, height: h*size};
      }});
      const write = message(camera, hint), body = {x: 0, z: 0, yaw: 0, depth: 10}, head = project(mouth.x, mouth.y, mouth.z);
      for (let i = 0; i < 180; i++) {
        m.z = Math.min(-4, -away+speed*i*dt);
        write(words[kind], i*dt, mouth, body, parts(kind, m).map(p => ({x: p.x, y: -p.depth, z: p.z, radius: p.radius+.3})), false, dt);
        const now = show(m, dt, {kind}), b = hint.getBoundingClientRect(), half = wide/2*now.size;
        const over = Math.min(now.x+half-b.left, b.right-now.x+half, now.y+half-b.top, b.bottom-now.y+half);
        const tag = `${kind} ${width} ${x} ${away} ${depth} ${speed} frame ${i}`;
        assert.ok(over < .6, `${tag}: ${over}`);
        if (i) continue;
        runs++;
        if (now.size < 1.45) continue;
        started++;
        assert.ok(Math.abs(now.x-head.x) < width*.35 && now.y < head.y, tag);
      }
    }
  }
  t.diagnostic(`${started} of ${runs} started by the turtle`);
  assert.ok(started > 40 && started < runs);
});

test('it fades out when the danger has gone, and is then hidden', () => {
  const {show} = page(390, 844);
  assert.equal(show(null, .1).alpha, 0);
  show(animal(0, -15), 1);
  const going = show(null, .05).alpha;
  assert.ok(going > 0 && going < 1);
  assert.equal(show(null, .5).alpha, 0);
});
