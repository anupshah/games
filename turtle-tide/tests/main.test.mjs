import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { capacity } from '../air.js';
import { guiding } from '../catching.js';
import { Encounters, pacing } from '../encounters.js';
import { Effort } from '../effort.js';
import { Energy, fastest, slowest, starting } from '../energy.js';
import { Shoal } from '../fish.js';
import { GameState } from '../state.js';
import { Guide } from '../guide.js';
import { coming, lasts, Pearl } from '../pearl.js';
import { advance, plunge, step, swimmer } from '../swim.js';

// Run the real game loop with the drawing and sound replaced, a clock the
// tests can move and frames they ask for.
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
  './arrow.js': 'export const arrow = () => (...args) => globalThis.pointed?.(...args);',
  './effects.js': 'export const effects = () => new Proxy({}, {get: () => () => {}});',
  './glow.js': 'export const glow = () => () => {};',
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

let games = 0;
async function load(search = '', saved = {}) {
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
  const store = (values = {}) => {
    const data = new Map(Object.entries(values));
    return {getItem: k => data.get(k) ?? null, setItem: (k,v) => data.set(k,String(v)), removeItem: k => data.delete(k)};
  };
  const refuse = () => { throw Error('blocked'); }, blocked = {getItem: refuse, setItem: refuse};
  let wall = 1_000_000, now = 0;
  Date.now = () => wall;
  const listen = (name, run) => (events[name] ??= []).push(run);
  Object.assign(globalThis, {
    document: {body: element(), querySelector: name => get(name.replace(/^#/, '')), getElementById: get,
      createElement: element, addEventListener() {}, hidden: false},
    matchMedia: () => ({get matches() { return !!globalThis.reduced; }}), location: {search}, innerWidth: 390, innerHeight: 844,
    devicePixelRatio: 1, localStorage: saved ? store(saved) : blocked, sessionStorage: store(),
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

// Put one animal straight ahead of the turtle, well within view.
function company(t, kind, ahead = 12) {
  const seen = {clocks: [], groups: [], place: true, live: null};
  const {advance} = Encounters.prototype;
  Encounters.prototype.advance = function(body, ...rest) {
    seen.live = this;
    seen.clocks.push(this.clock);
    if (seen.place && !this.current && this.clock > 2 && body.depth > 1) {
      const yaw = body.heading, sin = Math.sin(yaw), cos = Math.cos(yaw), {depth} = body;
      seen.place = false;
      this.current = {kind, side: 1, yaw, sin, cos, seen: false, path: {top: Infinity, length: Infinity, at: () => depth},
        x: body.x+sin*ahead, z: body.z-cos*ahead, members: [{travel: 0, along: 0, across: 0, lower: 0, phase: 0,
          pace: 1, age: 0, seen: 0, visible: false, distance: Infinity, closing: true, offsets: null, touching: false}]};
    }
    return advance.call(this, body, ...rest);
  };
  t.after(() => { Encounters.prototype.advance = advance; });
  return seen;
}
// Note each arrow and each cue the player is shown.
function lesson(t) {
  const seen = {ways: [], clear: [], cues: []};
  const {advance} = Guide.prototype;
  Guide.prototype.advance = function(body, shoal, learning, clear, dt) {
    advance.call(this, body, shoal, learning, clear, dt);
    seen.ways.push(this.way);
    seen.clear.push(clear);
  };
  t.after(() => { Guide.prototype.advance = advance; });
  return seen;
}
const practised = () => Number(localStorage.getItem('turtleTidePractice'));

test('the last fish ends the lesson once, across dives, and it stays learnt after a reload', async t => {
  const seen = lesson(t), game = await load('', {turtleTidePractice: String(guiding.enough-3)});
  game.get('cue').append = beat => seen.cues.push(beat.dataset.cue);
  begin(game);
  while (practised() < guiding.enough-1 && game.phase() === 'playing') game.frame();
  game.get('pause').onclick();
  game.get('finish').onclick();
  assert.ok(!seen.cues.includes('You’ve got it!'));
  begin(game);
  while (practised() < guiding.enough && game.phase() === 'playing') game.frame();
  seen.ways.length = 0;
  game.run(guiding.praise+4);
  assert.equal(seen.cues.filter(cue => cue === 'You’ve got it!').length, 1);
  assert.ok(seen.ways.every(way => !way) && practised() === guiding.enough);
  const again = await load('', {turtleTidePractice: String(guiding.enough)});
  begin(again);
  seen.ways.length = 0;
  again.run(10);
  assert.ok(seen.ways.every(way => !way));
  // The address for trying it again starts from nothing.
  await load('?guide', {turtleTidePractice: String(guiding.enough), turtleTideBest: '30'});
  assert.equal(practised(), 0);
});

test('the lesson works for the visit when storage is blocked', async t => {
  const seen = lesson(t), game = await load('', null);
  game.get('cue').append = beat => seen.cues.push(beat.dataset.cue);
  for (let dive = 0; dive < 8; dive++) {
    begin(game);
    game.run(9);
    game.get('pause').onclick();
    game.get('finish').onclick();
  }
  assert.equal(seen.cues.filter(cue => cue === 'You’ve got it!').length, 1);
});

test('the arrow waits for the first dive and hides for low oxygen, a breath and an animal', async t => {
  const seen = lesson(t), near = company(t, 'shark', 30), game = await load();
  near.place = false;
  begin(game);
  assert.ok(!seen.ways.some(Boolean));
  game.run(.5);
  assert.ok(seen.clear.every(clear => !clear));
  for (let i = 0; i < 400 && !seen.ways.at(-1); i++) game.frame();
  near.place = true;
  game.run(.1);
  assert.ok(near.live.current && !seen.ways.at(-1));
  near.live.current = null;
  while (game.phase() === 'playing' && game.air() > 10) game.frame();
  game.frame();
  const from = seen.ways.length;
  game.run(1);
  assert.ok(seen.ways.slice(from).every(way => !way) && seen.clear.slice(from).every(clear => !clear));
  game.press('ArrowDown');
  while (game.phase() === 'playing' && game.air() <= 10) game.frame();
  const breath = seen.clear.length;
  game.run(.3);
  assert.ok(seen.clear.slice(breath-3).every(clear => !clear));
});

test('the words come with the arrow in an ordinary first dive, and never with a warning, a breath or a cue', async t => {
  const {update} = GameState.prototype, seen = [];
  let game;
  GameState.prototype.update = function(changes) {
    update.call(this, changes);
    if (changes.hint !== undefined && this.phase === 'playing') seen.push([changes.hint, this.warning, this.breathing, game.get('cue').current]);
  };
  t.after(() => { GameState.prototype.update = update; });
  game = await load('?seed=5');
  begin(game);
  game.run(1);
  assert.ok(seen.length && seen.every(([hint]) => !hint));
  game.run(11);
  const said = new Set(seen.map(([hint]) => hint));
  assert.ok(said.has('Follow the arrow to a fish!'), [...said].join());
  game.press('ArrowRight');
  while (game.phase() === 'playing' && game.air() > 5) game.frame();
  assert.ok(seen.some(([, warning]) => warning));
  assert.ok(seen.every(([hint, warning, breathing]) => !hint || !warning && !breathing));
  // A pause keeps the line, and a new dive starts without one.
  game.get('pause').onclick();
  game.get('finish').onclick();
  begin(game);
  assert.equal(game.get('hint').textContent, '');
});

test('a dive can start with any amount of energy, for trying a tired turtle', async t => {
  const seen = watch(t), game = await load('?energy=22');
  begin(game);
  game.run(.1);
  assert.ok(Math.abs(seen.energy.level-.22) < .01);
  assert.equal(game.energy(), 22);
});

test('the first dive is the same however the keys are eased', async t => {
  for (const key of [null, 'ArrowUp', 'ArrowRight']) {
    const depths = [], collect = Shoal.prototype.advance;
    Shoal.prototype.advance = function(body, ...rest) {
      depths.push(body.depth);
      return collect.call(this, body, ...rest);
    };
    t.after(() => { Shoal.prototype.advance = collect; });
    const game = await load();
    game.get('play').onclick();
    if (key) game.press(key);
    begin(game);
    game.run(1.5);
    const body = swimmer(), vertical = Number(key === 'ArrowUp');
    body.depth = 0;
    for (const depth of depths) {
      const entry = body.done ? undefined : plunge(body, vertical);
      body.done = entry === undefined;
      if (body.done) break;
      advance(body, 0, entry, step);
      assert.ok(Math.abs(depth-body.depth) < 1e-9);
    }
    assert.ok(body.done);
    Shoal.prototype.advance = collect;
  }
});

const recorded = () => JSON.parse(localStorage.getItem('turtleTideDives') ?? '[]').length;

for (const [kind, heading] of [['jellyfish', 'Oops, a jellyfish!'], ['dolphin', 'Oops, a dolphin!'],
  ['shark', 'Oops, a shark!'], ['whale', 'Oops, a whale!']]) {
  test(`touching a ${kind} ends the dive once, with its own words, and a replay starts afresh`, async t => {
    const seen = company(t, kind), game = await load();
    begin(game);
    game.run(4);
    assert.equal(game.phase(), 'playing');
    for (let i = 0; i < 900 && game.phase() === 'playing'; i++) game.frame();
    assert.equal(game.phase(), 'met');
    assert.equal(game.get('h1').textContent, heading);
    assert.match(game.get('info').textContent, /Next time/);
    const kept = recorded(), steps = seen.clocks.length;
    assert.equal(kept, game.get('score').value ? 1 : 0);
    game.run(5);
    assert.equal(game.phase(), 'met');
    assert.equal(recorded(), kept);
    assert.equal(seen.clocks.length, steps);
    const old = seen.live;
    begin(game);
    game.run(1);
    assert.equal(game.phase(), 'playing');
    assert.notEqual(seen.live, old);
    assert.ok(seen.live.clock < 1.1 && !seen.live.current);
  });
}

test('animals wait for the countdown, a pause holds them still, and Finish still works beside one', async t => {
  const seen = company(t, 'shark'), game = await load();
  game.get('play').onclick();
  game.run(2.5);
  assert.equal(seen.clocks.length, 0);
  begin(game);
  for (let i = 0; i < 100 && !seen.live?.current; i++) game.frame();
  game.run(.5);
  game.get('pause').onclick();
  const {live} = seen, [m] = live.current.members, {travel} = m, {clock} = live;
  game.run(20);
  assert.deepEqual([m.travel, live.clock], [travel, clock]);
  begin(game);
  game.run(.1);
  assert.equal(seen.live, live);
  assert.ok(m.travel > travel && m.travel < travel+.5);
  game.get('pause').onclick();
  game.get('finish').onclick();
  assert.equal(game.phase(), 'finished');
  const kept = recorded();
  game.run(10);
  assert.equal(game.phase(), 'finished');
  assert.equal(recorded(), kept);
});

test('a session break stops an animal as well, and the next dive is quiet again', async t => {
  const seen = company(t, 'whale'), game = await load();
  begin(game);
  for (let i = 0; i < 100 && !seen.live?.current; i++) game.frame();
  game.skip(600_000);
  game.frame();
  assert.equal(game.phase(), 'break');
  const steps = seen.clocks.length;
  game.run(10);
  assert.equal(game.phase(), 'break');
  assert.equal(seen.clocks.length, steps);
  game.skip(60_000);
  game.frame();
  begin(game);
  game.run(pacing.quiet-2);
  assert.equal(seen.live.current, null);
});

test('older study views have no animals, and the approach view never ends', async t => {
  const seen = company(t, 'shark'), game = await load('?study&at=9');
  game.run(5);
  assert.equal(seen.clocks.length, 0);
  const view = await load('?approach=shark&at=9');
  view.run(12);
  assert.ok(seen.clocks.length > 1200 && !seen.place);
  assert.equal(view.phase(), 'study');
});

// Follow the effort in every step, with a way to make the turtle tired at once.
function moods(t) {
  const seen = {live: null, tired: false, looks: [], each: null};
  const {advance} = Effort.prototype;
  Effort.prototype.advance = function(energy, dt, options) {
    advance.call(this, seen.tired ? .2 : energy, dt, options);
    seen.live = this;
    seen.looks.push(this.look);
    seen.each?.(this, options);
  };
  t.after(() => { Effort.prototype.advance = advance; });
  return seen;
}
const lookBack = (game, seen) => {
  game.run(.1);
  for (let i = 0; i < 1200 && !(seen.live.look > .9); i++) game.frame();
  assert.ok(seen.live.look > .9 && game.phase() === 'playing');
};

test('a dive without fish ends up tired and looks back, but never during the warning', async t => {
  const seen = moods(t), feed = Energy.prototype.feed, game = await load('?seed=5&energy=30', {turtleTidePractice: String(guiding.enough)});
  t.after(() => { Energy.prototype.feed = feed; });
  Energy.prototype.feed = () => {};
  const {cheer} = Effort.prototype;
  t.after(() => { Effort.prototype.cheer = cheer; });
  Effort.prototype.cheer = () => {};
  begin(game);
  assert.equal(seen.live, null);
  game.press('ArrowRight');
  let warned = 0, looked = false;
  while (game.phase() === 'playing') {
    game.frame();
    if (!seen.live) continue;
    looked ||= seen.live.look > .9;
    if (game.air() > 9) continue;
    warned++;
    assert.equal(seen.live.look, 0);
    if (game.air() < 8) assert.ok(seen.live.tired < .05);
  }
  assert.ok(looked && warned > 100 && game.phase() === 'over');
  const old = seen.live;
  begin(game);
  game.run(.1);
  assert.ok(seen.live !== old && seen.live.tired < .01);
});

test('a pause holds a look back, and Keep swimming carries on with it', async t => {
  const seen = moods(t), game = await load('?seed=5', {turtleTidePractice: String(guiding.enough)});
  begin(game);
  seen.tired = true;
  game.press('ArrowRight');
  lookBack(game, seen);
  const {live} = seen, {look} = live;
  game.get('pause').onclick();
  game.run(10);
  assert.ok(seen.live === live && live.look === look);
  begin(game);
  game.run(.1);
  assert.ok(seen.live === live && live.look > .9);
  game.run(6);
  assert.equal(live.look, 0);
});

test('an animal ends a look back, and the arrow waits for it without stopping it', async t => {
  const seen = moods(t), near = company(t, 'shark', 26), arrows = [];
  near.place = false;
  globalThis.pointed = way => arrows.push([way, seen.live?.look ?? 0]);
  t.after(() => { delete globalThis.pointed; });
  const game = await load('?seed=5');
  begin(game);
  seen.tired = true;
  lookBack(game, seen);
  near.place = true;
  game.run(.45);
  assert.ok(near.live.current && seen.live.look === 0);
  game.run(1);
  assert.equal(seen.live.look, 0);
  near.live.current = null;
  for (let i = 0; i < 600 && game.phase() === 'playing' && game.air() > 12; i++) game.frame();
  assert.ok(arrows.some(([way]) => way) && arrows.some(([,look]) => look));
  assert.ok(arrows.every(([way,look]) => !way || !look));
});

test('a tired turtle looks back in the middle of the lesson, and the arrow and its words wait', async t => {
  const seen = moods(t), {advance} = Guide.prototype, drawn = [];
  Guide.prototype.advance = function() {
    this.way = 'down';
    this.words = 'Follow';
    this.clear = true;
  };
  globalThis.pointed = way => drawn.push([way, seen.live?.look ?? 0]);
  t.after(() => { Guide.prototype.advance = advance; delete globalThis.pointed; });
  const game = await load('?seed=5');
  begin(game);
  seen.tired = true;
  lookBack(game, seen);
  game.run(.3);
  assert.equal(game.get('hint').textContent, '');
  assert.ok(drawn.filter(([, look]) => look).every(([way]) => !way));
  game.run(5);
  assert.equal(game.get('hint').textContent, 'Follow');
});

test('with reduced motion a tired turtle keeps its pose and never looks back', async t => {
  const seen = moods(t), game = await load('?seed=5');
  globalThis.reduced = true;
  t.after(() => { delete globalThis.reduced; });
  begin(game);
  seen.tired = true;
  game.press('ArrowRight');
  game.run(40);
  assert.ok(seen.looks.every(look => !look));
  assert.ok(seen.live.tired > .9);
});

test('the turtle swims, catches and tires exactly the same whatever its effort', async t => {
  const swims = [];
  for (const real of [true, false]) {
    const {advance, cheer} = Effort.prototype, collect = Shoal.prototype.advance, trace = [];
    if (!real) Effort.prototype.advance = Effort.prototype.cheer = () => {};
    Shoal.prototype.advance = function(body, ...rest) {
      trace.push([body.x,body.z,body.depth,body.speed,this.collected.size]);
      return collect.call(this, body, ...rest);
    };
    try {
      const game = await load('?seed=5');
      begin(game);
      game.run(30);
      game.press('ArrowRight');
      while (game.phase() === 'playing') game.frame();
    } finally {
      Object.assign(Effort.prototype, {advance, cheer});
      Shoal.prototype.advance = collect;
    }
    swims.push(trace);
  }
  assert.ok(swims[0].length > (capacity-10)*120 && swims[0].at(-1)[4] >= 3);
  assert.deepEqual(swims[0], swims[1]);
});

test('the tired study view looks back again and again, at a fixed energy', async t => {
  const seen = moods(t), game = await load('?tired');
  game.run(30);
  assert.equal(game.phase(), 'study');
  assert.ok(seen.live.tired > .9);
  const starts = seen.looks.filter((look, i) => look && !seen.looks[i-1]).length;
  assert.ok(starts >= 3, String(starts));
  await load('?tired=100');
  assert.ok(seen.live.tired < .01 && seen.live.level > .99);
});

// Put each pearl right in front of the turtle, so it swims into it.
function treats(t, {place = true} = {}) {
  const seen = {live: null, place, body: null, lefts: [], alone: true};
  const {advance} = Pearl.prototype;
  Pearl.prototype.advance = function(body, time, options, ...rest) {
    seen.live = this;
    seen.body = body;
    advance.call(this, body, time, options, ...rest);
    if (seen.place && this.floating) {
      seen.place = false;
      Object.assign(this.floating, {x: body.x+4*Math.sin(body.heading), z: body.z-4*Math.cos(body.heading), depth: body.depth});
    }
    seen.lefts.push(this.left);
  };
  t.after(() => { Pearl.prototype.advance = advance; });
  return seen;
}
const enjoy = (game, seen) => {
  begin(game);
  for (let i = 0; i < 1600 && !seen.live?.left; i++) game.frame();
  assert.ok(seen.live.left > lasts-.2 && game.phase() === 'playing');
};

test('a pearl fills the energy bar, holds it there, and lets it fade when the time is up', async t => {
  const seen = treats(t), game = await load('?pearl&seed=5');
  enjoy(game, seen);
  assert.equal(game.get('energy').dataset.pearl, 'on');
  while (seen.live.left > .1) {
    assert.equal(game.energy(), 100);
    assert.ok(seen.body.speed <= fastest);
    game.frame();
  }
  game.run(.3);
  assert.equal(game.get('energy').dataset.pearl, '');
  assert.ok(game.energy() >= 99);
  game.run(4);
  assert.ok(game.energy() > 85 && game.energy() < 100);
});

test('a whole group counts for the score, the best and the lesson, and once in the top 10', async t => {
  const seen = treats(t), game = await load('?pearl=8&seed=5');
  enjoy(game, seen);
  const score = () => game.get('score').value;
  // Stop the ordinary fish from adding to it.
  const collect = Shoal.prototype.advance;
  Shoal.prototype.advance = () => {};
  t.after(() => { Shoal.prototype.advance = collect; });
  const before = score();
  for (let i = 0; i < 200 && !seen.live.shoals.length; i++) game.frame();
  const [group] = seen.live.shoals;
  Object.assign(group, {x: seen.body.x+4*Math.sin(seen.body.heading), z: seen.body.z-4*Math.cos(seen.body.heading), depth: seen.body.depth});
  game.run(1.2);
  assert.equal(score(), before+8);
  assert.equal(Number(localStorage.getItem('turtleTideBest')), before+8);
  assert.equal(practised(), Math.min(guiding.enough, before+8));
  game.get('pause').onclick();
  game.get('finish').onclick();
  assert.deepEqual(JSON.parse(localStorage.getItem('turtleTideDives')), [score()]);
});

test('a pause holds the time, and Finish and a replay leave nothing over', async t => {
  const seen = treats(t), game = await load('?pearl&seed=5');
  enjoy(game, seen);
  game.run(4);
  game.get('pause').onclick();
  const {live} = seen, {left} = live;
  game.run(30);
  assert.equal(live.left, left);
  begin(game);
  game.run(1);
  assert.ok(seen.live === live && Math.abs(live.left-left+1) < .1);
  game.get('pause').onclick();
  game.get('finish').onclick();
  assert.equal(game.phase(), 'finished');
  game.run(3);
  begin(game);
  game.run(.2);
  assert.ok(seen.live !== live && !seen.live.busy);
  assert.equal(game.get('energy').dataset.pearl, '');
  assert.ok(game.energy() <= starting*100+10);
});

test('low oxygen comes at its usual time during a pearl, and running out still ends the dive', async t => {
  const seen = treats(t), game = await load('?pearl&seed=5');
  enjoy(game, seen);
  // A pearl never comes this late, so make the time last.
  const live = seen.live;
  while (game.air() > 10) {
    live.left = lasts;
    game.frame();
  }
  live.left = lasts;
  game.run(1);
  assert.match(game.get('notice').textContent, /Swim up/);
  assert.ok(live.left < lasts-.8);
  const known = new Set(live.shoals);
  for (let i = 0; i < 400 && game.phase() === 'playing'; i++) {
    live.left = lasts;
    game.frame();
    assert.ok(live.shoals.every(s => known.has(s)));
  }
  assert.equal(game.phase(), 'over');
  begin(game);
  game.run(.2);
  assert.ok(!seen.live.busy && game.get('energy').dataset.pearl === '');
});

test('a session break ends a pearl, and the next dive starts without one', async t => {
  const seen = treats(t), game = await load('?pearl&seed=5');
  enjoy(game, seen);
  game.skip(600_000);
  game.frame();
  assert.equal(game.phase(), 'break');
  const {live} = seen, {left} = live;
  game.run(3);
  assert.equal(live.left, left);
  game.skip(60_000);
  game.frame();
  begin(game);
  game.run(.2);
  assert.ok(seen.live !== live && !seen.live.busy);
});

test('no animal starts while a pearl is about, and an ordinary dive waits for its first one', async t => {
  const seen = treats(t, {place: false}), near = company(t, 'shark'), game = await load('?seed=5');
  near.place = false;
  begin(game);
  let met = false;
  while (game.phase() === 'playing') {
    game.frame();
    if (!seen.live) continue;
    assert.ok(!(seen.live.busy && near.live?.current));
    if (seen.live.floating && !met) {
      met = true;
      assert.ok(near.live.clock >= coming.first[0]-.1);
    }
  }
});

test('study views have no pearls', async t => {
  const seen = treats(t), game = await load('?study&at=9&pearl');
  game.run(20);
  assert.equal(seen.live, null);
});
