import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { Air } from '../turtle/air.js';
import { Encounters } from '../life/encounters.js';
import { Race } from '../rides/race.js';
import { Rides } from '../rides/rides.js';
import { Shoal } from '../life/fish.js';
import { reach } from '../turtle/steering.js';
import { maxDepth } from '../turtle/swim.js';
import { angles, page, rolled } from './phone.mjs';
import { rider } from './rider.mjs';

// Run the real game loop with made-up fingers and a made-up tilt sensor, and only
// the drawing and sound replaced. Nothing here meets a fish, an animal or a race.
const stubs = {
  three: `
    class Any { layers = {enable() {}}; rotation = {}; position = {set() {}}; updateProjectionMatrix() {}
      setPixelRatio() {} setSize() {} render() {} compile() {} }
    export { Any as WebGLRenderer, Any as PerspectiveCamera, Any as Scene };`,
  './sea/water.js': 'export const water = () => ({solid: null, uniforms: {night: {value: 0}}, update() {}, prepare() {}, above() {}});',
  './sea/reef.js': 'export const reef = () => () => {};',
  './turtle/turtle.js': `export const turtle = () => {
    const position = {x: 0, y: 0, z: 0, set(x,y,z) { Object.assign(position,{x,y,z}); }};
    return {body: {position}, nose: {x: 0, y: .2, z: 0}, stroke: 0, shell: 'olive', wear() {}, mouth() {}, pose: () => 0};
  };`,
  './screen/tank.js': 'export const tank = () => ({draw: () => globalThis.mapped?.(), prepare() {}});',
  './screen/compass.js': 'export const compass = () => () => {};',
  './screen/arrow.js': 'export const arrow = () => () => {};',
  './screen/speech.js': 'export const speech = () => () => {};',
  './screen/message.js': 'export const message = () => () => {};',
  './screen/lesson-view.js': 'export const lessonView = () => ({draw() {}});',
  './sea/effects.js': 'export const effects = () => new Proxy({}, {get: () => () => {}});',
  './life/after-dark-bodies.js': 'export const darkBodies = () => () => {};',
  './sea/glow.js': 'export const glow = () => () => {};',
  './rides/rainbow.js': 'export const rainbowFish = () => () => [];',
  './sea/streaks.js': 'export const streaks = () => () => {};',
  './screen/sign.js': 'export const sign = () => (...args) => globalThis.signed?.(...args);',
  './life/creatures.js': 'export const creatures = () => ({draw() {}, show() {}, crowd() {}, prepare() {}});',
  './people/submarine-body.js': 'export const submarineBody = () => () => {};',
  './people/litter-bodies.js': 'export const litterBodies = () => ({draw() {}});',
  './people/trawler-bodies.js': 'export const trawlerBodies = () => ({draw() {}});',
  './rides/ride-bodies.js': 'export const rideBodies = () => ({draw() {}});',
  './rides/current-bodies.js': 'export const currentBodies = () => ({draw() {}});',
  './life/turtle-bodies.js': 'export const turtleBodies = () => members => globalThis.flocked?.(members);',
  './turtle/zap-body.js': 'export const zapBody = () => () => {};',
  './people/paddler-bodies.js': 'export const paddlerBodies = () => ({draw() {}});',
  './life/wildlife.js': 'export const raysNear = () => []; export const reefDen = () => null; export const wildlife = () => ({draw() {}, near() {}, reset() {}, spot() {}, busy: false});',
  './screen/book-icon.js': 'export const peeking = {stays: 6}; export const bookIcon = () => ({finding: false, ready: true, tell() {}, hush() {}, find(picture, called, then) { then(); }, drop() {}, bounce() {}, fly() {}});',
  './screen/portraits.js': 'export const portraits = () => ({draw() {}});',
  './screen/ghost-label.js': 'export const ghostLabel = () => () => false;',
  './screen/what-box.js': 'export const whatBox = () => ({sees: () => false, draw() {}});',
  './screen/what-panel.js': 'export const whatPanel = () => ({open: false, show() {}, choose() {}, hide() {}});',
  './sound/audio.js': 'export const sounds = () => new Proxy({}, {get: () => () => {}});'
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
// `coarse` is a phone or tablet, and `touch` is anything with a touchscreen.
// `lock` is what happens when the page asks the screen not to turn: it's 'granted',
// 'refused', or missing altogether. `wake` is the same for keeping the screen on.
async function load({saved = {}, secure = true, sensor = true, answer, silent = false, coarse = true, touch = coarse, search = '', lock = 'refused', wake = 'granted'} = {}) {
  const elements = new Map(), frames = [], events = {}, data = new Map(Object.entries({turtleTideLearnt: '4', ...saved}));
  const phone = {hold: 50, right: 0, away: 0, screen: 0, asked: 0, locks: 0, tries: 0, fixed: '', lights: []};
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
  const wakeLock = {request: async () => {
    phone.tries++;
    if (wake === 'refused') throw new DOMException('low battery', 'NotAllowedError');
    phone.locks++;
    let release;
    const light = {
      addEventListener(name, run) { release = run; },
      release: async () => {
        if (!phone.lights.includes(light)) return;
        phone.lights.splice(phone.lights.indexOf(light), 1);
        phone.locks--;
        release?.();
      }
    };
    phone.lights.push(light);
    return light;
  }};
  Object.defineProperty(globalThis, 'navigator', {configurable: true, value: wake ? {wakeLock} : {}});
  const orientation = {get angle() { return phone.screen; }, get type() { return phone.screen ? 'landscape-primary' : 'portrait-primary'; }};
  if (lock) Object.assign(orientation, {
    async lock(type) {
      phone.lockTries = (phone.lockTries ?? 0)+1;
      if (lock === 'refused') throw new DOMException('not in full screen', 'NotAllowedError');
      phone.fixed = type;
    },
    unlock() {
      if (document.hidden) throw new DOMException('hidden', 'SecurityError');
      phone.fixed = '';
    }
  });
  Object.assign(globalThis, {
    document: {body: element(), querySelector: name => get(name.replace(/^#/, '')), getElementById: get,
      createElement: element, addEventListener: (name, run) => (events[name] ??= []).push(run), hidden: false},
    matchMedia: query => ({matches: query.includes('any-pointer: coarse') ? touch : query.includes('coarse') && coarse}), location: {search}, innerWidth: 390, innerHeight: 844,
    devicePixelRatio: 1, localStorage: store(data), sessionStorage: store(session), isSecureContext: secure,
    screen: {orientation},
    requestAnimationFrame: run => frames.push(run),
    addEventListener: (name, run) => (events[name] ??= []).push(run),
    dispatchEvent: event => events[event.type]?.forEach(run => run(event)),
    removeEventListener: (name, run) => { events[name] = events[name].filter(r => r !== run); }
  });
  globalThis.window = globalThis;
  await import('../main.js?controls' + ++games);
  const send = event => events.deviceorientation?.forEach(run => run(event));
  const frame = (ms = 50) => {
    now += ms;
    wall += ms;
    if (sensor && !silent) {
      const [beta, gamma] = phone.round === undefined ? angles(phone) : rolled(phone.hold, phone.round);
      send({beta, gamma});
    }
    frames.shift()(now);
  };
  frame(0);
  const key = (type, name) => events[type].forEach(run => run({key: name, code: name, target: element(), preventDefault() {}}));
  const pointer = (type, id, x = 0, y = 0) => get('canvas').on['pointer'+type]({pointerId: id, clientX: x, clientY: y, button: 0});
  const game = {
    session, emit: (name, event) => events[name].forEach(run => run(event)), wait: ms => { wall += ms; },
    get, frame, phone, send, settle, pointer,
    press: name => key('keydown', name), release: name => key('keyup', name),
    // Looking at another app, and coming back.
    async see(shown) {
      document.hidden = !shown;
      if (!shown) for (const light of [...phone.lights]) light.release();
      events.visibilitychange.forEach(run => run());
      await settle();
    },
    offered: () => get('tilt').hidden ? 'Drag' : 'Drag or Tilt',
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
      Object.assign(body, {x: 80, z: -420, depth: 10});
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

test('dragging and tilting both work, with nothing to choose, whatever was saved before', async () => {
  for (const saved of [{}, {turtleTideTilt: 'true'}, {turtleTideTilt: 'false'}]) {
    const game = await load({saved});
    assert.deepEqual([game.get('steering').hidden, game.offered(), game.listening()], [false, 'Drag or Tilt', true]);
    assert.match(game.get('way').textContent, /^Push or tilt forward to dive/);
    await game.begin();
    assert.ok(game.moved(1, {right: 20})[0] > .8);
    assert.ok(game.moved(1, {right: 0, away: 20})[1] > 1.5);
    game.moved(.5, {away: 0});
    game.pointer('down', 1, 200, 500);
    game.pointer('move', 1, 200, 430);
    assert.ok(game.moved(1)[1] > 2);
    assert.equal(game.saved('turtleTideTilt'), saved.turtleTideTilt);
  }
});

test('tilting can be turned off, and then only dragging steers and only dragging is explained', async () => {
  const game = await load({saved: {turtleTideTilting: 'false'}});
  game.run(.1);
  // The switch is there because the phone can tilt, and nothing goes on listening to it.
  assert.deepEqual([game.get('tilting').hidden, game.get('tilting').attributes['aria-checked'], game.offered(), game.listening()], [false, 'false', 'Drag', false]);
  assert.match(game.get('way').textContent, /^Slide sideways to turn.\nPush forward to dive/);
  await game.begin();
  still(game.moved(1, {right: 25, away: 20}));
  game.pointer('down', 1, 200, 500);
  game.pointer('move', 1, 200, 430);
  assert.ok(game.moved(1)[1] > 2);
  game.pointer('up', 1);
  still(game.moved(1, {right: -25, away: -20}));
  game.drain(9.9);
  game.run(.1);
  assert.deepEqual(game.warning(), ['Swim up for air', 'Drag down']);
});

test('tilting turned off and on from the pause screen works at once, starts level, and is remembered', async () => {
  const game = await load();
  game.run(.1);
  assert.equal(game.get('tilting').attributes['aria-checked'], 'true');
  await game.begin();
  assert.ok(game.moved(1, {right: 20})[0] > .8);
  await game.tap('pause');
  await game.tap('tilting');
  assert.deepEqual([game.saved('turtleTideTilting'), game.offered(), game.get('tilting').attributes['aria-checked']], ['false', 'Drag', 'false']);
  await game.tap('play');
  while (game.phase() === 'countdown') game.frame();
  still(game.moved(1));
  still(game.moved(1, {right: -20, away: 20}));
  // A drag before it's turned on again doesn't leave tilting at rest.
  game.pointer('down', 1, 200, 500);
  game.pointer('move', 1, 260, 500);
  assert.ok(game.moved(1)[0] > .8);
  game.pointer('up', 1);
  game.run(.1);
  await game.tap('pause');
  Object.assign(game.phone, {hold: 70, right: 6, away: 0});
  await game.tap('tilting');
  assert.deepEqual([game.saved('turtleTideTilting'), game.offered(), game.listening()], ['true', 'Drag or Tilt', true]);
  game.run(.5);
  await game.tap('play');
  while (game.phase() === 'countdown') game.frame();
  game.run(1);
  still(game.moved(1));
  // Less than it takes to wake tilting after a drag.
  const small = game.moved(1, {right: 12})[0];
  assert.ok(small > .1, `turned ${small}`);
});

test('an iPhone isn’t asked about tilting while it’s off, and is asked by the tap that turns it on', async () => {
  for (const answer of ['granted', 'denied']) {
    const game = await load({answer, saved: {turtleTideTilting: 'false'}});
    assert.deepEqual([game.get('tilting').hidden, game.offered()], [false, 'Drag']);
    await game.begin();
    still(game.moved(1, {right: 25}));
    assert.equal(game.phone.asked, 0);
    await game.tap('pause');
    game.get('tilting').onclick();
    assert.equal(game.phone.asked, 1);
    await game.settle();
    assert.deepEqual([game.listening(), game.offered(), game.get('tilting').hidden], answer === 'granted' ? [true, 'Drag or Tilt', false] : [false, 'Drag', true]);
    Object.assign(game.phone, {right: 0});
    await game.tap('play');
    while (game.phase() === 'countdown') game.frame();
    game.run(1);
    if (answer === 'granted') assert.ok(game.moved(1, {right: 20})[0] > .8);
    else still(game.moved(1, {right: 20}));
    // Off and on again doesn't ask twice.
    await game.tap('pause');
    await game.tap('tilting');
    await game.tap('tilting');
    assert.equal(game.phone.asked, 1);
  }
});

test('the switch for tilting shows only where the device can tilt', async () => {
  for (const [device, shown] of [[{}, true], [{sensor: false}, false], [{secure: false}, false], [{coarse: false}, false], [{silent: true}, false]]) for (const tilting of ['true', 'false']) {
    const game = await load({...device, saved: {turtleTideTilting: tilting}});
    game.run(3);
    assert.equal(!game.get('tilting').hidden, shown, JSON.stringify([device, tilting]));
  }
});

test('however the phone is held as a dive starts, or carries on after a pause, is level', async () => {
  const game = await load();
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
  const game = await load();
  await game.begin();
  game.phone.right = 20;
  game.pointer('down', 1, 40, 600);
  assert.ok(game.moved(1)[0] > .8);
  // Even a thumb that slips a little and lifts leaves tilting as it was.
  game.pointer('move', 1, 48, 600);
  game.pointer('up', 1);
  assert.ok(game.moved(1)[0] > .8);
  game.pointer('down', 2, 300, 600);
  game.pointer('move', 2, 230, 600);
  assert.ok(game.moved(1)[0] < -.8);
  // Keys win over both.
  game.press('ArrowRight');
  assert.ok(game.moved(1)[0] > .8);
});

test('a resting thumb that slips and stays down never stops a tilt', async () => {
  const game = await load();
  await game.begin();
  game.pointer('down', 1, 40, 600);
  game.pointer('move', 1, 47, 600);
  assert.ok(game.moved(1, {away: 20})[1] > 1.5);
  assert.ok(game.moved(1, {away: -20})[1] < -1);
});

test('after a drag it swims straight however the phone is held, until a clear tilt', async () => {
  const game = await load();
  await game.begin();
  game.pointer('down', 1, 200, 500);
  game.pointer('move', 1, 260, 500);
  game.moved(1, {right: 18, away: -14});
  game.pointer('up', 1);
  still(game.moved(1));
  // Hands that move about a little don't steer.
  for (const [right, away] of [[13, -14], [21, -9], [18, -18], [14, -12]]) still(game.moved(.4, {right, away}));
  game.moved(1, {right: 18, away: -14});
  assert.ok(game.moved(1, {right: 38})[0] > .7);
  // Then even a small tilt counts, as if nobody had dragged.
  game.moved(.6, {right: 18});
  Object.assign(body, {x: 80, z: -420}); // Back in open water, or a reef turns it.
  assert.ok(game.moved(1, {right: 26})[0] > .2);
});

test('someone who drags isn’t steered by the phone in the next dive either', async () => {
  const game = await load();
  await game.begin();
  game.pointer('down', 1, 200, 500);
  game.pointer('move', 1, 260, 500);
  game.run(.2);
  await game.tap('pause'); // With the finger still down.
  await game.tap('play');
  game.run(1);
  still(game.moved(.5, {right: 6}));
  still(game.moved(.5, {right: 0, away: -6}));
  // Putting the phone down and picking it up again isn't a tilt to steer.
  game.pointer('up', 1);
  await game.tap('pause');
  game.moved(1, {right: 30, away: 25});
  await game.tap('play');
  game.run(1.5);
  still(game.moved(.5, {right: 36, away: 25}));
  still(game.moved(.5, {right: 30, away: 19}));
  // A clear tilt while swimming still steers.
  assert.ok(game.moved(1, {right: 50, away: 25})[0] > .7);
});

test('lifting a finger never gets in the way of rising when oxygen is low', async () => {
  const game = await load();
  await game.begin();
  body.depth = 25;
  game.drain(9.9);
  game.pointer('down', 1, 200, 400);
  game.pointer('move', 1, 200, 470);
  // They tilt towards them as well, then let go.
  assert.ok(game.moved(.5, {away: -12})[1] < -2);
  game.pointer('up', 1);
  assert.ok(game.moved(.5)[1] < -2);
  // Leaning away while dragging doesn't dive once the finger lifts.
  const other = await load();
  await other.begin();
  body.depth = 25;
  other.drain(9.9);
  other.pointer('down', 1, 200, 400);
  other.pointer('move', 1, 200, 470);
  other.moved(.5, {away: 15});
  other.pointer('up', 1);
  still(other.moved(.5));
  // A small tilt towards them is then enough to rise.
  assert.ok(other.moved(1, {away: 7})[1] < -1);
});

test('a laptop with a touchscreen isn’t steered by its own tilt while the keys are in use', async () => {
  const game = await load({coarse: false, touch: true});
  await game.begin();
  still(game.moved(1, {right: 20}));
  game.press('ArrowLeft');
  game.moved(.5);
  game.release('ArrowLeft');
  still(game.moved(1, {right: 0}));
  // Without a touchscreen, nothing listens at all.
  const computer = await load({coarse: false});
  assert.deepEqual([computer.listening(), computer.offered()], [false, 'Drag']);
});

test('turning the phone round in a dive keeps its level, and it steers as before', async () => {
  const game = await load();
  await game.begin();
  const turning = page();
  let time = 0, now = 0;
  for (const [round, screen] of [[90, 270], [0, 0], [-90, 90]]) {
    const from = now;
    for (let i = 1; i <= 14; i++) {
      now = from+(round-from)*Math.min(1, i/14);
      Object.assign(game.phone, {round: now, screen: turning(now, time += .05)});
      game.frame();
    }
    for (let i = 0; i < 14; i++) {
      game.phone.screen = turning(now, time += .05);
      game.frame();
    }
    assert.equal(game.phone.screen, screen);
    Object.assign(game.phone, {round: undefined, right: 0, away: 0});
    body.depth = 10;
    still(game.moved(.5));
    assert.ok(game.moved(1, {right: 20})[0] > .8);
    game.moved(.5, {right: 0});
    assert.ok(game.moved(.5, {away: -20})[1] < -1);
    assert.ok(game.moved(1, {away: 20})[1] > 1.5);
    game.moved(.5, {away: 0});
  }
});

test('an iPhone is asked once, straight from the tap on Swim, and yes turns tilting on', async () => {
  const game = await load({answer: 'granted'});
  game.run(3);
  assert.deepEqual([game.phone.asked, game.listening(), game.offered()], [0, false, 'Drag or Tilt']);
  game.get('play').onclick();
  assert.equal(game.phone.asked, 1); // Before anything else could use up the tap.
  game.get('play').onclick(); // A second tap while it's asking.
  assert.deepEqual([game.phone.asked, game.phase()], [1, 'ready']);
  await game.settle();
  assert.equal(game.phase(), 'countdown');
  while (game.phase() === 'countdown') game.frame();
  game.run(1.5);
  assert.ok(game.moved(1, {right: 20})[0] > .8);
  await game.tap('pause');
  await game.tap('play');
  assert.equal(game.phone.asked, 1);
});

for (const answer of ['denied', 'throw']) {
  test(`after an iPhone says no, only Drag is shown, with no more questions (${answer})`, async () => {
    const game = await load({answer});
    await game.begin();
    assert.deepEqual([game.offered(), game.listening()], ['Drag', false]);
    still(game.moved(.5, {right: 25}));
    game.pointer('down', 1, 200, 500);
    game.pointer('move', 1, 260, 500);
    assert.ok(game.moved(1)[0] > .8);
    game.pointer('up', 1);
    still(game.moved(.5));
    await game.tap('pause');
    assert.match(game.get('way').textContent, /^Slide sideways to turn.\nPush forward to dive, pull back to rise.$/);
    await game.tap('play');
    await game.tap('pause');
    await game.tap('finish');
    await game.begin();
    assert.equal(game.phone.asked, 1);
  });
}

test('without a sensor, or on a page that isn’t secure, only Drag is shown and it works', async () => {
  // A laptop with a touchscreen has the event, and sends one with nothing in it.
  for (const how of [{sensor: false}, {silent: true}, {secure: false}, {silent: true, answer: 'granted'}]) {
    const game = await load(how);
    game.send({beta: null, gamma: null});
    await game.begin();
    game.run(1);
    assert.equal(game.offered(), 'Drag', JSON.stringify(how));
    game.pointer('down', 1, 200, 500);
    game.pointer('move', 1, 200, 430);
    assert.ok(game.moved(1)[1] > 2);
    game.pointer('up', 1);
    still(game.moved(.5));
  }
});

for (const sensor of [false, true]) test(`the screen stays on from the countdown until a pause or the end, ${sensor ? 'with' : 'without'} a sensor`, async () => {
  const game = await load({sensor});
  await game.settle();
  assert.equal(game.phone.locks, 0);
  await game.tap('play');
  assert.deepEqual([game.phase(), game.phone.locks], ['countdown', 1]);
  // Leaving in the countdown goes back to the start.
  await game.tap('pause');
  assert.deepEqual([game.phase(), game.phone.locks], ['ready', 0]);
  await game.begin();
  await game.settle();
  assert.deepEqual([game.phone.locks, game.phone.tries], [1, 2]);
  await game.tap('pause');
  assert.equal(game.phone.locks, 0);
  await game.tap('play');
  assert.equal(game.phone.locks, 1);
  // The browser lets go when the page is hidden, and the game pauses.
  await game.see(false);
  assert.deepEqual([game.phase(), game.phone.locks], ['paused', 0]);
  await game.see(true);
  assert.equal(game.phone.locks, 0);
  await game.tap('play');
  assert.equal(game.phone.locks, 1);
  // Let go by the phone in the middle of a dive, then looked at again.
  await game.phone.lights[0].release();
  assert.equal(game.phone.locks, 0);
  await game.see(true);
  assert.deepEqual([game.phase(), game.phone.locks], ['playing', 1]);
  game.drain(.01);
  game.run(1);
  await game.settle();
  assert.deepEqual([game.phase(), game.phone.locks], ['over', 0]);
});

test('a quick pause while the phone is still answering never leaves the screen on', async () => {
  const game = await load();
  game.get('play').onclick();
  game.get('pause').onclick();
  await game.settle();
  assert.deepEqual([game.phase(), game.phone.locks], ['ready', 0]);
  game.get('play').onclick();
  game.get('pause').onclick();
  game.get('play').onclick();
  await game.settle();
  assert.deepEqual([game.phase(), game.phone.locks], ['countdown', 1]);
});

test('the screen can only be stopped from turning in a dive, where tilting works', async () => {
  const dragging = await load({lock: 'granted', sensor: false});
  await dragging.begin();
  assert.equal(dragging.phone.fixed, '');
  const game = await load({lock: 'granted'});
  assert.equal(game.phone.fixed, '');
  await game.begin();
  assert.equal(game.phone.fixed, 'portrait-primary');
  await game.tap('pause');
  assert.equal(game.phone.fixed, '');
  game.phone.screen = 90;
  await game.tap('play');
  assert.equal(game.phone.fixed, 'landscape-primary');
  // A hidden page isn't allowed to let go, so that waits until it's back.
  await game.see(false);
  assert.deepEqual([game.phase(), game.phone.fixed], ['paused', 'landscape-primary']);
  await game.see(true);
  assert.equal(game.phone.fixed, '');
});

test('a phone that refuses to stay on or stay put plays just the same', async () => {
  const wrong = [], note = error => wrong.push(error);
  process.on('unhandledRejection', note);
  for (const [lock, wake] of [['refused', 'refused'], ['', '']]) {
    const game = await load({lock, wake});
    await game.begin();
    await game.settle();
    assert.equal(game.phone.lockTries, lock ? 1 : undefined, 'It only asks once in each dive.');
    assert.ok(game.moved(1, {right: 20})[0] > .8);
    await game.tap('pause');
    await game.tap('play');
    assert.equal(game.phase(), 'playing');
  }
  await settle();
  process.off('unhandledRejection', note);
  assert.deepEqual(wrong, []);
});

test('the low oxygen warning shows the way to drag or tilt, and is only words for the keys', async () => {
  const game = await load({coarse: false});
  await game.begin();
  game.press('ArrowRight');
  game.run(.1);
  game.drain(9.9);
  game.run(.1);
  assert.deepEqual(game.warning(), ['Swim up for air', '']);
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

  const phone = await load();
  await phone.begin();
  phone.drain(9.9);
  phone.run(.1);
  assert.deepEqual(phone.warning(), ['↑ Swim up for air', 'Tilt towards you']);
  // After a drag it shows how to drag, and so does a phone that can't feel tilting.
  phone.pointer('down', 1, 200, 500);
  phone.pointer('move', 1, 260, 500);
  phone.run(.1);
  phone.pointer('up', 1);
  phone.run(.1);
  assert.deepEqual(phone.warning(), ['Swim up for air', 'Drag down']);
  const fresh = await load({sensor: false});
  await fresh.begin();
  fresh.drain(9.9);
  fresh.run(.1);
  assert.deepEqual(fresh.warning(), ['Swim up for air', 'Drag down']);
});

test('from the deepest water, a drag or tilt reaches air as soon as a key does, even half way', async t => {
  // Seconds of oxygen left at the surface, starting a second after the warning.
  async function left(rise, first = () => {}) {
    const game = await load();
    await game.begin();
    first(game);
    body.depth = maxDepth;
    game.drain(9.9);
    game.run(1);
    rise(game);
    while (!air.breathing && air.level) game.frame();
    return air.level;
  }
  const pull = y => game => {
    game.pointer('down', 1, 200, 400);
    game.pointer('move', 1, 200, 400+y);
  };
  const key = await left(game => game.press('ArrowDown'));
  const others = {
    drag: await left(pull(60)), 'half a drag': await left(pull(32)),
    tilt: await left(game => { game.phone.away = -20; }), 'half a tilt': await left(game => { game.phone.away = -10.5; }),
    'half a tilt after dragging': await left(game => { game.phone.away = -10.5; }, game => {
      pull(-20)(game);
      game.run(.2);
      game.pointer('up', 1);
      game.run(.2);
    })
  };
  t.diagnostic(`left with a key ${key.toFixed(2)} s, ` + Object.entries(others).map(([name, s]) => `${name} ${s.toFixed(2)} s`).join(', '));
  assert.ok(key > 5);
  for (const [name, s] of Object.entries(others)) assert.ok(s > key-.25, `${name} left ${s} s`);
});

test('a dive waits when the phone takes the picture away, and the map is drawn again afterwards', async t => {
  let maps = 0;
  globalThis.mapped = () => maps++;
  t.after(() => { delete globalThis.mapped; });
  const game = await load();
  await game.begin();
  assert.equal(game.phase(), 'playing');
  game.get('canvas').on.webglcontextlost();
  game.run(.2);
  assert.equal(game.phase(), 'paused');
  assert.equal(maps, 1);
  game.get('canvas').on.webglcontextrestored();
  game.run(.2);
  assert.equal(game.phase(), 'paused');
  assert.equal(maps, 2);
  // In a dive there's no map to draw.
  await game.begin();
  assert.equal(game.phase(), 'playing');
  game.get('canvas').on.webglcontextrestored();
  assert.equal(maps, 2);
});

test('a dive never starts by itself when the iPhone’s question closes on a hidden page', async () => {
  const game = await load({answer: 'granted'});
  game.get('play').onclick();
  document.hidden = true;
  await game.settle();
  assert.equal(game.phase(), 'ready');
  document.hidden = false;
  await game.tap('play');
  assert.equal(game.phase(), 'countdown');
  assert.equal(game.phone.asked, 1);
});

test('an iPhone is asked to stay on during the tap on Swim, before the question about tilting', async () => {
  const game = await load({answer: 'granted'});
  game.get('play').onclick();
  assert.deepEqual([game.phase(), game.phone.tries], ['ready', 1]);
  await game.settle();
  assert.deepEqual([game.phase(), game.phone.locks], ['countdown', 1]);
  // If it lets go during the dive, the next touch asks again.
  await game.phone.lights[0].release();
  assert.equal(game.phone.locks, 0);
  game.emit('pointerup', {target: game.get('canvas')});
  await game.settle();
  assert.equal(game.phone.locks, 1);
});

test('a page brought back by the back button uses the session as it is now', async () => {
  const game = await load();
  await game.begin();
  await game.tap('pause');
  // Another copy of the game has used up the time since.
  const move = used => localStorage.setItem('turtleTideSession', JSON.stringify({used, at: Date.now(), running: true}));
  move(601_000);
  game.emit('pageshow', {persisted: false});
  assert.equal(game.phase(), 'paused');
  game.emit('pageshow', {persisted: true});
  assert.equal(game.phase(), 'break');
  // And then it took its break and started again.
  move(5000);
  game.emit('pageshow', {persisted: true});
  assert.equal(game.phase(), 'ready');
  await game.tap('play');
  assert.equal(game.phase(), 'countdown');
});

test('each fast ride can be finished with keys, by dragging and by tilting, by a good player and a child', async t => {
  let seen;
  const {advance} = Rides.prototype;
  Rides.prototype.advance = function(turtle, options, on) {
    seen.rides = this;
    return advance.call(this, turtle, options, (event, what, row) => {
      if (event === 'end' || event === 'left') seen[event] = what;
      return on(event, what, row);
    });
  };
  t.after(() => { Rides.prototype.advance = advance; });
  const got = {};
  for (const n of [1, 2, 3, 4, 5]) for (const how of ['keys', 'drag', 'tilt']) for (const kind of ['good', 'child']) {
    seen = {};
    const game = await load({search: `?try=course${n}&seed=3`, saved: {turtleTideCoached: '1'}}), hand = rider(kind, 3, how !== 'keys'), far = reach(390, 844);
    await game.tap('play');
    while (game.phase() === 'countdown') game.frame();
    if (how === 'drag') game.pointer('down', 1, 200, 500);
    let held = [];
    for (let time = 0; time < 90 && !seen.end && !seen.left; time += .05) {
      const {ring, ride} = seen.rides ?? {}, [across, down] = ring ? [0, Math.max(-1, Math.min(1, ring.depth-body.depth))] : hand(ride, body, time);
      if (how === 'keys') {
        const keys = [across > .3 ? 'ArrowRight' : across < -.3 && 'ArrowLeft', down > .3 ? 'ArrowUp' : down < -.3 && 'ArrowDown'].filter(Boolean);
        for (const key of held) if (!keys.includes(key)) game.release(key);
        for (const key of keys) if (!held.includes(key)) game.press(key);
        held = keys;
      } else if (how === 'drag') game.pointer('move', 1, 200+across*far, 500-down*far);
      else Object.assign(game.phone, {right: across*20, away: down*18});
      game.frame();
    }
    assert.equal(game.phase(), 'playing');
    assert.ok(seen.end && !seen.left, `ride ${n} with ${how} by a ${kind}`);
    got[`${n} ${how} ${kind}`] = `${seen.end.stars} stars, ${seen.end.score}`;
    assert.ok(seen.end.stars >= (kind === 'good' ? 2 : 1), `ride ${n} with ${how}: ${got[`${n} ${how} ${kind}`]}`);
  }
  t.diagnostic(JSON.stringify(got));
});
