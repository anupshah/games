import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { Air } from '../air.js';
import { Encounters } from '../encounters.js';
import { Race } from '../race.js';
import { Shoal } from '../fish.js';
import { maxDepth } from '../swim.js';
import { angles } from './phone.mjs';

// Run the real game loop with made-up fingers and a made-up tilt sensor, and only
// the drawing and sound replaced. Nothing here meets a fish, an animal or a race.
const stubs = {
  three: `
    class Any { layers = {enable() {}}; rotation = {}; position = {set() {}}; updateProjectionMatrix() {}
      setPixelRatio() {} setSize() {} render() {} compile() {} }
    export { Any as WebGLRenderer, Any as PerspectiveCamera, Any as Scene };`,
  './water.js': 'export const water = () => ({solid: null, update() {}});',
  './reef.js': 'export const reef = () => () => {};',
  './turtle.js': `export const turtle = () => {
    const position = {x: 0, y: 0, z: 0, set(x,y,z) { Object.assign(position,{x,y,z}); }};
    return {body: {position}, nose: {x: 0, y: .2, z: 0}, stroke: 0, mouth() {}, pose: () => 0};
  };`,
  './arrow.js': 'export const arrow = () => () => {};',
  './speech.js': 'export const speech = () => () => {};',
  './message.js': 'export const message = () => () => {};',
  './effects.js': 'export const effects = () => new Proxy({}, {get: () => () => {}});',
  './rainbow.js': 'export const rainbowFish = () => () => [];',
  './streaks.js': 'export const streaks = () => () => {};',
  './sign.js': 'export const sign = () => (...args) => globalThis.signed?.(...args);',
  './creatures.js': 'export const creatures = () => ({draw() {}, prepare() {}});',
  './wildlife.js': 'export const wildlife = () => ({draw() {}, reset() {}, spot() {}, busy: false});',
  './audio.js': 'export const sounds = () => new Proxy({}, {get: () => () => {}});'
};
registerHooks({
  resolve(name, context, next) {
    const code = stubs[name];
    if (code && (name === 'three' || context.parentURL?.includes('/main.js'))) {
      return {url: 'data:text/javascript,' + encodeURIComponent(code), shortCircuit: true};
    }
    return next(name, context);
  }
});
Encounters.prototype.advance = () => {};
Race.prototype.advance = () => {};
let body, air;
Shoal.prototype.advance = function(swimmer) { body = swimmer; };
const {advance} = Air.prototype;
Air.prototype.advance = function(clearance) {
  air = this;
  return advance.call(this, clearance);
};

const settle = () => new Promise(done => setTimeout(done));
let games = 0;
// `sensor` is false for a device without one, and `answer` is what the player says
// when an iPhone asks. `silent` has the sensor but never a reading.
async function load({saved = {}, secure = true, sensor = true, answer, silent = false, coarse = true} = {}) {
  const elements = new Map(), frames = [], events = {}, data = new Map(Object.entries(saved));
  const phone = {hold: 50, right: 0, away: 0, screen: 0, asked: 0, locks: 0, listeners: 0};
  const element = () => {
    const attributes = {}, on = {};
    return {
      style: {setProperty() {}}, dataset: {}, classList: {add() {}}, firstChild: {}, attributes, on, children: [],
      setAttribute(name, value) { attributes[name] = String(value); },
      set textContent(text) { this.text = text; this.children = []; }, get textContent() { return this.text; },
      addEventListener(name, run) { on[name] = run; }, append(...added) { this.children.push(...added); },
      replaceChildren() {}, remove() {}, querySelector() {}, setPointerCapture() {},
      animate: () => ({cancel() {}}), focus() {}, closest() {}
    };
  };
  const get = key => elements.get(key) ?? elements.set(key, element()).get(key);
  const session = new Map(), store = map => ({getItem: k => map.get(k) ?? null, setItem: (k,v) => map.set(k,String(v)), removeItem: k => map.delete(k)});
  let wall = 1_000_000, now = 0;
  Date.now = () => wall;
  delete globalThis.DeviceOrientationEvent;
  if (sensor && secure) {
    globalThis.DeviceOrientationEvent = class {};
    if (answer) DeviceOrientationEvent.requestPermission = () => {
      phone.asked++;
      return answer === 'throw' ? Promise.reject(Error('no tap')) : Promise.resolve(answer);
    };
  }
  Object.defineProperty(globalThis, 'navigator', {configurable: true, value: {wakeLock: {request: async () => {
    phone.locks++;
    return {release: async () => { phone.locks--; }};
  }}}});
  Object.assign(globalThis, {
    document: {body: element(), querySelector: name => get(name.replace(/^#/, '')), getElementById: get,
      createElement: element, addEventListener() {}, hidden: false},
    matchMedia: query => ({matches: query.includes('coarse') && coarse}), location: {search: ''}, innerWidth: 390, innerHeight: 844,
    devicePixelRatio: 1, localStorage: store(data), sessionStorage: store(session), isSecureContext: secure,
    screen: {orientation: {get angle() { return phone.screen; }}},
    requestAnimationFrame: run => frames.push(run),
    addEventListener: (name, run) => (events[name] ??= []).push(run),
    removeEventListener: (name, run) => { events[name] = events[name].filter(r => r !== run); }
  });
  globalThis.window = globalThis;
  await import('../main.js?controls' + ++games);
  const send = event => events.deviceorientation?.forEach(run => run(event));
  const frame = (ms = 50) => {
    now += ms;
    wall += ms;
    if (sensor && !silent) {
      const [beta, gamma] = angles(phone);
      send({beta, gamma});
    }
    frames.shift()(now);
  };
  frame(0);
  const key = (type, name) => events[type].forEach(run => run({key: name, code: name, target: element(), preventDefault() {}}));
  const pointer = (type, id, x = 0, y = 0) => get('canvas').on['pointer'+type]({pointerId: id, clientX: x, clientY: y, button: 0});
  const game = {
    get, frame, phone, send, settle, pointer,
    press: name => key('keydown', name), release: name => key('keyup', name),
    listening: () => !!events.deviceorientation?.length,
    saved: name => data.get(name),
    phase: () => get('main').dataset.phase,
    run(seconds) { for (let i = 0; i < Math.round(seconds*20); i++) frame(); },
    async tap(id) { get(id).onclick(); await settle(); },
    async begin() {
      await game.tap('play');
      while (game.phase() === 'countdown') frame();
      game.run(1.5);
      // Open water, with plenty of room every way.
      Object.assign(body, {x: 80, z: -110, depth: 10});
    },
    // How far it dives and turns over this long.
    moved(seconds, changes = {}) {
      Object.assign(phone, changes);
      const {depth, heading} = body;
      game.run(seconds);
      return [body.heading-heading, body.depth-depth];
    },
    // The low oxygen warning's own words, and the smaller line that says how.
    warning: () => [get('notice').textContent, (get('notice').children[0]?.innerHTML ?? '').replace(/<svg.*<\/svg> /, '')],
    drain(left) { while (air.level > left) advance.call(air, -5); }
  };
  return game;
}
const still = ([turn, dive]) => assert.ok(Math.abs(turn) < 1e-6 && Math.abs(dive) < 1e-3, `turned ${turn} and dived ${dive}`);

test('dragging up dives and down rises, and the keys still do the same as ever', async () => {
  const game = await load();
  await game.begin();
  game.pointer('down', 1, 200, 500);
  game.pointer('move', 1, 200, 430);
  assert.ok(game.moved(1)[1] > 2);
  game.pointer('move', 1, 200, 570);
  assert.ok(game.moved(.5)[1] < -1);
  game.pointer('up', 1);
  still(game.moved(.5));
  game.press('ArrowUp');
  assert.ok(game.moved(1)[1] > 2);
  game.release('ArrowUp');
  game.press('ArrowDown');
  assert.ok(game.moved(.5)[1] < -1);
  game.release('ArrowDown');
  game.press('ArrowRight');
  assert.ok(game.moved(.5)[0] > .4);
});

test('tilting is off until the button turns it on, and the choice is saved', async () => {
  let game = await load();
  assert.deepEqual([game.get('tilt').hidden, game.get('tilting').textContent, game.listening()], [false, 'off', false]);
  await game.begin();
  still(game.moved(.5, {right: 25}));
  game.phone.right = 0;
  await game.tap('pause');
  await game.tap('tilt');
  assert.equal(game.get('tilting').textContent, 'on');
  assert.equal(game.get('tilt').attributes['aria-pressed'], 'true');
  assert.match(game.get('way').textContent, /^Tilt to steer.*carry on/s);
  assert.equal(game.saved('turtleTideTilt'), 'true');
  await game.tap('play');
  game.run(.5);
  assert.ok(game.moved(1, {right: 20})[0] > .8);
  assert.ok(game.moved(1, {right: 0, away: 20})[1] > 1.5);
  // It's on from the start next time, with no more taps.
  game = await load({saved: {turtleTideTilt: 'true'}});
  assert.equal(game.get('tilting').textContent, 'on');
  await game.begin();
  assert.ok(game.moved(1, {right: -20})[0] < -.8);
  await game.tap('pause');
  await game.tap('tilt');
  assert.deepEqual([game.get('tilting').textContent, game.saved('turtleTideTilt'), game.listening()], ['off', 'false', false]);
  assert.match(game.get('way').textContent, /^Drag to steer. Up dives, down rises.$/);
  await game.tap('play');
  still(game.moved(.5));
});

test('however the phone is held as a dive starts, or carries on after a pause, is level', async () => {
  const game = await load({saved: {turtleTideTilt: 'true'}});
  Object.assign(game.phone, {hold: 20, right: -8});
  await game.begin();
  still(game.moved(1));
  await game.tap('pause');
  Object.assign(game.phone, {hold: 75, right: 5});
  game.run(1);
  await game.tap('play');
  game.run(.5);
  still(game.moved(1));
  assert.ok(game.moved(1, {away: 20})[1] > 1.5);
});

test('a finger wins over tilting once it moves, and a resting thumb doesn’t', async () => {
  const game = await load({saved: {turtleTideTilt: 'true'}});
  await game.begin();
  game.phone.right = 20;
  game.pointer('down', 1, 40, 600);
  assert.ok(game.moved(1)[0] > .8);
  game.pointer('down', 2, 300, 600);
  game.pointer('move', 2, 230, 600);
  assert.ok(game.moved(1)[0] < -.8);
  // Straight on while the finger is back in the middle.
  game.pointer('up', 2);
  game.pointer('move', 1, 100, 600);
  game.pointer('move', 1, 40, 600);
  still(game.moved(.5));
  game.pointer('up', 1);
  assert.ok(game.moved(1)[0] > .8);
  // Keys win over both.
  game.press('ArrowLeft');
  assert.ok(game.moved(1)[0] < -.8);
});

test('turning the phone on its side in a dive swims straight on and then steers as before', async () => {
  const game = await load({saved: {turtleTideTilt: 'true'}});
  await game.begin();
  for (const screen of [90, 270, 0]) {
    Object.assign(game.phone, {screen, right: 0, away: 0});
    still(game.moved(.5));
    assert.ok(game.moved(1, {right: 20})[0] > .8);
    game.moved(.5, {right: 0});
    assert.ok(game.moved(.5, {away: -20})[1] < -1);
    assert.ok(game.moved(1, {away: 20})[1] > 1.5);
  }
});

test('an iPhone is asked once, straight from the tap, and yes turns it on', async () => {
  const game = await load({answer: 'granted'});
  assert.equal(game.phone.asked, 0);
  game.get('tilt').onclick();
  assert.equal(game.phone.asked, 1); // Before anything else could use up the tap.
  await game.settle();
  assert.equal(game.get('tilting').textContent, 'on');
  await game.begin();
  assert.equal(game.phone.asked, 1);
  assert.ok(game.moved(1, {right: 20})[0] > .8);
});

for (const answer of ['denied', 'throw']) {
  test(`dragging carries on with no more questions after an iPhone says no (${answer})`, async () => {
    const game = await load({answer});
    await game.tap('tilt');
    assert.equal(game.get('tilting').textContent, 'off');
    assert.match(game.get('untilted').textContent, /isn’t allowed/);
    assert.equal(game.get('untilted').hidden, false);
    await game.begin();
    game.pointer('down', 1, 200, 500);
    game.pointer('move', 1, 260, 500);
    assert.ok(game.moved(1)[0] > .8);
    assert.equal(game.phone.asked, 1);
    await game.tap('pause');
    assert.ok(game.get('untilted').hidden, 'It was said once, and not again.');
  });
}

test('a saved choice asks an iPhone again on Swim, and the dive starts whatever the answer', async () => {
  for (const answer of ['granted', 'denied']) {
    const game = await load({answer, saved: {turtleTideTilt: 'true'}});
    game.run(1);
    assert.deepEqual([game.phone.asked, game.listening()], [0, false]);
    game.get('play').onclick();
    game.get('play').onclick(); // A second tap while it's asking.
    assert.deepEqual([game.phone.asked, game.phase()], [1, 'ready']);
    await game.settle();
    assert.equal(game.phase(), 'countdown');
    assert.equal(game.saved('turtleTideTilt') ?? 'true', String(answer === 'granted'));
    while (game.phase() === 'countdown') game.frame();
    game.run(1);
    assert.equal(game.moved(1, {right: 20})[0] > .8, answer === 'granted');
  }
});

test('without a sensor there is no button, or it explains itself after a tap', async () => {
  let game = await load({sensor: false, saved: {turtleTideTilt: 'true'}});
  assert.deepEqual([game.get('tilt').hidden, game.get('tilting').textContent, game.get('untilted').hidden], [true, 'off', true]);
  // A laptop with a touchscreen has the event, and sends one with nothing in it.
  game = await load({silent: true});
  await game.tap('tilt');
  game.send({beta: null, gamma: null});
  game.run(1);
  assert.equal(game.get('tilting').textContent, 'on');
  game.run(1.5);
  assert.deepEqual([game.get('tilting').textContent, game.listening()], ['off', false]);
  assert.match(game.get('untilted').textContent, /can’t feel tilting/);
});

test('on a page that isn’t secure the button says why, and dragging works', async () => {
  const game = await load({secure: false});
  assert.equal(game.get('tilt').hidden, false);
  await game.tap('tilt');
  assert.equal(game.get('tilting').textContent, 'off');
  assert.match(game.get('untilted').textContent, /starts with https/);
  await game.begin();
  game.pointer('down', 1, 200, 500);
  game.pointer('move', 1, 200, 430);
  assert.ok(game.moved(1)[1] > 2);
});

test('the screen stays on only while tilting in a dive', async () => {
  const game = await load({saved: {turtleTideTilt: 'true'}});
  await game.settle();
  assert.equal(game.phone.locks, 0);
  await game.begin();
  await game.settle();
  assert.equal(game.phone.locks, 1);
  await game.tap('pause');
  assert.equal(game.phone.locks, 0);
  await game.tap('tilt');
  await game.tap('play');
  assert.equal(game.phone.locks, 0);
});

test('the low oxygen warning shows the way to drag or tilt, and is unchanged for the keys', async () => {
  const game = await load({coarse: false});
  await game.begin();
  game.press('ArrowRight');
  game.run(.1);
  game.drain(9.9);
  game.run(.1);
  assert.deepEqual(game.warning(), ['↑ Swim up for air', '']);
  // It follows a change of mind.
  game.release('ArrowRight');
  game.pointer('down', 1, 200, 500);
  game.pointer('move', 1, 260, 500);
  game.run(.1);
  assert.deepEqual(game.warning(), ['Swim up for air', 'Drag down']);
  game.drain(5.9);
  game.run(.1);
  assert.deepEqual(game.warning(), ['Go up now!', 'Drag down']);
  // A breath has its own words, however it's steered.
  game.pointer('move', 1, 200, 600);
  while (game.get('notice').textContent !== 'Taking a breath') game.frame();
  assert.deepEqual(game.warning(), ['Taking a breath', '']);
  game.press('ArrowRight');
  game.run(.1);
  assert.deepEqual(game.warning(), ['Taking a breath', '']);

  const phone = await load({saved: {turtleTideTilt: 'true'}});
  await phone.begin();
  phone.drain(9.9);
  phone.run(.1);
  assert.deepEqual(phone.warning(), ['↑ Swim up for air', 'Tilt towards you']);
  // A phone player who hasn't steered yet is shown how to drag.
  const fresh = await load();
  await fresh.begin();
  fresh.drain(9.9);
  fresh.run(.1);
  assert.deepEqual(fresh.warning(), ['Swim up for air', 'Drag down']);
});

test('from the deepest water, a drag or tilt reaches air as soon as a key does, even half way', async t => {
  // Seconds of oxygen left at the surface, starting a second after the warning.
  async function left(rise, saved = {}) {
    const game = await load({saved});
    await game.begin();
    body.depth = maxDepth;
    game.drain(9.9);
    game.run(1);
    rise(game);
    while (!air.breathing && air.level) game.frame();
    return air.level;
  }
  const saved = {turtleTideTilt: 'true'}, pull = y => game => {
    game.pointer('down', 1, 200, 400);
    game.pointer('move', 1, 200, 400+y);
  };
  const key = await left(game => game.press('ArrowDown'));
  const others = {
    drag: await left(pull(60)), 'half a drag': await left(pull(32)),
    tilt: await left(game => { game.phone.away = -20; }, saved), 'half a tilt': await left(game => { game.phone.away = -10.5; }, saved)
  };
  t.diagnostic(`left with a key ${key.toFixed(2)} s, ` + Object.entries(others).map(([name, s]) => `${name} ${s.toFixed(2)} s`).join(', '));
  assert.ok(key > 5);
  for (const [name, s] of Object.entries(others)) assert.ok(s > key-.25, `${name} left ${s} s`);
});
