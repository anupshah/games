import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { capacity } from '../air.js';
import { Energy, fastest, slowest, starting } from '../energy.js';
import { Shoal } from '../fish.js';
import { step } from '../swim.js';

// Run the real game loop with the drawing and sound replaced, a clock the
// tests can move and frames they ask for.
const stubs = {
  three: `
    class Any { layers = {enable() {}}; rotation = {}; position = {set() {}}; updateProjectionMatrix() {}
      setPixelRatio() {} setSize() {} render() {} }
    export { Any as WebGLRenderer, Any as PerspectiveCamera, Any as Scene };`,
  './water.js': 'export const water = () => ({solid: null, update() {}});',
  './reef.js': 'export const reef = () => () => {};',
  './turtle.js': `export const turtle = () => {
    const position = {x: 0, y: 0, z: 0, set(x,y,z) { Object.assign(position,{x,y,z}); }};
    return {body: {position}, nose: {x: 0, y: .2, z: 0}, stroke: 0, pose: () => 0};
  };`,
  './effects.js': 'export const effects = () => new Proxy({}, {get: () => () => {}});',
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

let games = 0;
async function load(search = '') {
  const elements = new Map(), frames = [], events = {};
  const element = () => {
    const attributes = {};
    return {
      style: {setProperty() {}}, dataset: {}, classList: {add() {}}, firstChild: {}, attributes,
      setAttribute(name, value) { attributes[name] = String(value); },
      addEventListener() {}, append() {}, replaceChildren() {}, remove() {}, querySelector() {},
      animate: () => ({cancel() {}}), focus() {}, closest() {}
    };
  };
  const get = key => elements.get(key) ?? elements.set(key, element()).get(key);
  const store = () => {
    const data = new Map();
    return {getItem: k => data.get(k) ?? null, setItem: (k,v) => data.set(k,String(v)), removeItem: k => data.delete(k)};
  };
  let wall = 1_000_000, now = 0;
  Date.now = () => wall;
  const listen = (name, run) => (events[name] ??= []).push(run);
  Object.assign(globalThis, {
    document: {body: element(), querySelector: name => get(name.replace(/^#/, '')), getElementById: get,
      createElement: element, addEventListener() {}, hidden: false},
    matchMedia: () => ({matches: false}), location: {search}, innerWidth: 390, innerHeight: 844,
    devicePixelRatio: 1, localStorage: store(), sessionStorage: store(),
    requestAnimationFrame: run => frames.push(run), addEventListener: listen
  });
  globalThis.window = globalThis;
  await import('../main.js?' + ++games);
  const press = key => events.keydown.forEach(run => run({key, code: key, target: element(), preventDefault() {}}));
  const frame = (ms = 50) => { now += ms; wall += ms; frames.shift()(now); };
  frame(0);
  return {
    get, press, frame, skip: ms => { wall += ms; },
    phase: () => get('main').dataset.phase,
    energy: () => Number(get('energy').attributes['aria-valuenow']),
    air: () => parseInt(get('air').value),
    run(seconds) { for (let i = 0; i < Math.round(seconds*20); i++) frame(); }
  };
}

// Follow what the loop does to the live turtle and its energy.
function watch(t) {
  const seen = {energy: null, body: null, speeds: []};
  const {advance} = Energy.prototype, collect = Shoal.prototype.advance;
  Energy.prototype.advance = function(dt) {
    seen.energy = this;
    assert.equal(dt, step);
    return advance.call(this, dt);
  };
  Shoal.prototype.advance = function(body, ...rest) {
    seen.body = body;
    seen.speeds.push(body.speed);
    return collect.call(this, body, ...rest);
  };
  t.after(() => {
    Energy.prototype.advance = advance;
    Shoal.prototype.advance = collect;
  });
  return seen;
}
const begin = game => {
  game.get('play').onclick();
  while (game.phase() === 'countdown') game.frame();
};

test('energy waits for the countdown, then fish raise it and the turtle speeds up', async t => {
  const seen = watch(t), game = await load();
  game.get('play').onclick();
  game.run(2.5);
  assert.equal(game.phase(), 'countdown');
  assert.equal(seen.energy, null);
  assert.equal(game.energy(), starting*100);
  begin(game);
  game.run(5);
  assert.ok(game.get('score').value > 1);
  assert.ok(game.energy() > starting*100);
  assert.ok(seen.speeds.at(-1) > seen.speeds[0] && seen.body.speed === seen.energy.speed);
  assert.ok(seen.speeds.every(s => s >= slowest && s <= fastest));
});

test('pause holds energy and speed, and Keep swimming carries on from them', async t => {
  const seen = watch(t), game = await load();
  begin(game);
  game.run(5);
  game.get('pause').onclick();
  const {level, speed} = seen.energy, shown = game.energy(), live = seen.energy;
  game.run(20);
  assert.equal(game.phase(), 'paused');
  assert.deepEqual([seen.energy.level, seen.energy.speed, game.energy()], [level, speed, shown]);
  begin(game);
  game.run(.1);
  assert.equal(seen.energy, live);
  assert.ok(Math.abs(seen.energy.level-level) < .06 && Math.abs(seen.energy.speed-speed) < .1);
});

test('running out of oxygen, not energy, ends a dive, and a replay starts afresh', async t => {
  const seen = watch(t), game = await load();
  begin(game);
  game.press('ArrowRight');
  game.run(1);
  seen.energy.level = 0;
  game.run(capacity-20);
  assert.equal(game.phase(), 'playing');
  assert.ok(game.air() < 25);
  while (game.phase() === 'playing') game.frame();
  assert.equal(game.phase(), 'over');
  assert.equal(game.air(), 0);
  const old = seen.energy;
  game.get('play').onclick();
  assert.equal(game.energy(), starting*100);
  assert.equal(game.air(), capacity);
  begin(game);
  game.run(.1);
  assert.notEqual(seen.energy, old);
  assert.ok(Math.abs(seen.energy.level-starting) < .01);
});

test('finishing, or a session break, also gives the next dive fresh energy', async t => {
  const seen = watch(t), game = await load();
  begin(game);
  game.run(6);
  assert.ok(game.energy() > starting*100+5);
  game.get('pause').onclick();
  game.get('finish').onclick();
  assert.equal(game.phase(), 'finished');
  begin(game);
  game.run(6);
  assert.ok(game.energy() > starting*100+5);
  const {level} = seen.energy;
  game.skip(600_000);
  game.frame();
  assert.equal(game.phase(), 'break');
  game.run(1);
  assert.equal(seen.energy.level, level);
  game.skip(60_000);
  game.frame();
  assert.equal(game.phase(), 'rested');
  game.get('play').onclick();
  assert.equal(game.energy(), starting*100);
  begin(game);
  assert.equal(game.phase(), 'playing');
});

test('study views swim at a fixed speed and show no energy', async t => {
  const seen = watch(t), game = await load('?study&at=9');
  game.run(4);
  assert.equal(seen.energy, null);
  assert.ok(seen.speeds.length > 400 && seen.speeds.every(s => s === 3.4));
  assert.ok(Math.abs(seen.body.z+9*3.4+seen.speeds.length*step*3.4) < 1e-6);
  assert.ok(game.get('energy').hidden);
});
