import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { Air, capacity } from '../turtle/air.js';
import { order } from '../screen/animal-facts.js';
import { sounds } from '../sound/audio.js';
import { guiding } from '../turtle/catching.js';
import { Encounters, pacing } from '../life/encounters.js';
import { carrying, Current, river, way } from '../rides/current.js';
import { Danger } from '../life/danger.js';
import { asking, drifting, Effort } from '../turtle/effort.js';
import { Energy, fastest, slowest, starting } from '../turtle/energy.js';
import { Face } from '../life/face.js';
import { Faraway } from '../life/faraway.js';
import { Challenges } from '../dive/challenges.js';
import { Shoal } from '../life/fish.js';
import { GameState } from '../state.js';
import { Guide } from '../dive/guide.js';
import { Harmless } from '../life/harmless.js';
import { befriending } from '../dive/hints.js';
import { parse, saving } from '../dive/saved-dive.js';
import { crowding, JellyWall, words as crowdWords } from '../life/jelly-wall.js';
import { Leap } from '../life/leap.js';
import { Litter, littering, words as litterWords } from '../people/litter.js';
import { randomSource } from '../sea/outcrops.js';
import { coming, danger, lasts, pace, Race, windup, words } from '../rides/race.js';
import { Meeting } from '../people/meeting.js';
import { Paddlers } from '../people/paddlers.js';
import { Parade } from '../life/parade.js';
import { Pod } from '../life/pod.js';
import { reading, timing } from '../screen/reading.js';
import { reefTop } from '../sea/reef-places.js';
import { titles } from '../dive/lesson.js';
import { ReefShark } from '../life/reef-shark.js';
import { advance, from, plunge, step, swimmer } from '../turtle/swim.js';
import { extraAir, prize, rides, Rides, riding, starsFor } from '../rides/rides.js';
import { hull, Trawler, words as netWords } from '../people/trawler.js';
import { Seek } from '../dive/seek.js';
import { offering, What } from '../screen/what.js';
import { Turtles } from '../life/turtles.js';

// Run the real game loop with the drawing and sound replaced, a clock the
// tests can move and frames they ask for. The sounds and effects have only the
// names of the real ones, so calling any other is an error. effects.js can't be loaded here.
const soundNames = Object.keys(sounds(new GameState()));
const effectNames = readFileSync(new URL('../sea/effects.js', import.meta.url), 'utf8').match(/return \{([\w,]+)\};\s*\}\s*$/)[1].split(',');
const only = (names, listener) => `Object.fromEntries(${JSON.stringify(names)}.map(name => [name, (...args) => globalThis.${listener}?.(name, ...args)]))`;
const stubs = {
  three: `
    class Any { layers = {enable() {}}; rotation = {x: 0, y: 0, z: 0}; position = {x: 0, y: -2, z: 0, set() {}}; updateProjectionMatrix() {}
      setPixelRatio() {} setSize(...size) { globalThis.sized?.(...size); } render() {} compile() {} }
    export { Any as WebGLRenderer, Any as PerspectiveCamera, Any as Scene };`,
  './sea/water.js': 'export const water = () => ({solid: null, uniforms: {night: {value: 0}}, update() {}, prepare() {}});',
  './sea/reef.js': 'export const reef = () => () => {};',
  './turtle/turtle.js': `export const turtle = () => {
    const position = {x: 0, y: 0, z: 0, set(x,y,z) { Object.assign(position,{x,y,z}); }};
    return {body: {position}, nose: {x: 0, y: .2, z: 0}, stroke: 0, mouth() {}, pose: () => 0, shell: 'olive', wear(name) { globalThis.wore = this.shell = name; }};
  };`,
  './screen/tank.js': 'export const tank = () => ({draw() { globalThis.mapped?.(); }, prepare() {}, above() {}});',
  './screen/compass.js': 'export const compass = () => (...args) => globalThis.homed?.(...args);',
  './screen/arrow.js': 'export const arrow = () => (...args) => globalThis.pointed?.(...args);',
  './screen/speech.js': 'export const speech = () => (...args) => globalThis.spoke?.(...args);',
  './screen/message.js': 'export const message = () => (...args) => globalThis.written?.(...args);',
  './screen/lesson-view.js': 'export const lessonView = (camera, hand, skip) => { globalThis.skipped = skip; return {draw(...args) { globalThis.lessoned?.(...args); }}; };',
  './screen/welcome.js': 'export const welcome = () => ({open: false, show(then) { this.open = true; const go = () => { this.open = false; then(); }; globalThis.greeted ? globalThis.greeted(go) : go(); }, hide() { this.open = false; }});',
  './screen/ride-card.js': 'export const rideCard = () => ({open: false, show(then) { this.open = true; globalThis.trained(() => { this.open = false; then(); }); }, hide() { this.open = false; }});',
  './sea/glow.js': 'export const glow = () => () => {};',
  './sea/effects.js': `export const effects = () => ${only(effectNames, 'showed')};`,
  './rides/rainbow.js': 'export const rainbowFish = () => () => [];',
  './sea/streaks.js': 'export const streaks = () => () => {};',
  './screen/sign.js': 'export const sign = () => (...args) => globalThis.signed?.(...args);',
  './life/creatures.js': 'export const creatures = () => ({draw() {}, show(name, members) { globalThis.drawn?.(name, members); }, crowd(...args) { globalThis.crowded?.(...args); }, prepare() {}});',
  './people/submarine-body.js': "export const submarineBody = () => members => { globalThis.drawn?.('submarine', members); };",
  './life/after-dark-bodies.js': 'export const darkBodies = () => () => {};',
  './life/wildlife.js': 'export const raysNear = () => []; export const reefDen = () => null; export const wildlife = () => ({draw(...args) { globalThis.lived?.(...args); }, near(swim, add) { globalThis.beside?.(swim, add); }, reset() {}, spot() {}, busy: false});',
  './people/litter-bodies.js': 'export const litterBodies = () => ({draw(...args) { globalThis.littered?.(...args); }});',
  './people/trawler-bodies.js': 'export const trawlerBodies = () => ({draw(...args) { globalThis.sailed?.(...args); }});',
  './rides/ride-bodies.js': 'export const rideBodies = () => ({draw(...args) { globalThis.rode?.(...args); }});',
  './rides/current-bodies.js': 'export const currentBodies = () => ({draw(...args) { globalThis.flowed?.(...args); }});',
  './life/turtle-bodies.js': 'export const turtleBodies = (scene, solid, player, size, ghost) => members => ghost || globalThis.flocked?.(members);',
  './turtle/zap-body.js': 'export const zapBody = () => (...args) => globalThis.jolted?.(...args);',
  './people/paddler-bodies.js': 'export const paddlerBodies = () => ({draw() {}});',
  './screen/portraits.js': 'export const portraits = () => ({draw() {}});',
  './screen/ghost-label.js': 'export const ghostLabel = () => turtle => !!turtle;', // As if it were read at once.
  './screen/what-box.js': 'export const whatBox = (camera, open) => { globalThis.asked = open; return {sees: () => true, draw(...args) { globalThis.boxed?.(...args); }}; };',
  './screen/challenge-card.js': 'export const challengeCard = () => ({draw(...args) { globalThis.carded?.(...args); }});',
  './screen/book-icon.js': `export const peeking = {stays: 6}; export const bookIcon = open => { document.getElementById('book').addEventListener('click', open); return globalThis.booked = {counts: [], finds: [], drops: 0, finding: false, ready: true, tell(n) { this.counts.push(n); }, hush(on) { this.hushed = on; }, bounce() { this.bounces = (this.bounces ?? 0)+1; }, fly() {}, peek() { return false; },
    find(picture, called, then, says, offer, show, asks) { this.button = show && {asks: asks ?? 'Show me', press: show}; this.finding = true; this.offer = offer; this.asking = !!offer && !!globalThis.slowly; this.finds.push(called || says); this.arrive = () => { this.finding = this.asking = false; then(); }; if (!globalThis.slowly) this.arrive(); }, drop() { if (this.finding) this.drops++; this.finding = this.asking = false; }}; };`,
  './screen/what-panel.js': `export const whatPanel = (portraits, known, places, wardrobe) => {
    globalThis.wardrobe = wardrobe;
    globalThis.met = known;
    return {open: false, show(kind, {then, look}) { Object.assign(this, {open: true, then}); globalThis.shown = kind; globalThis.peeked = look; globalThis.shut = () => { this.open = false; then(); }; }, choose({then} = {}) { Object.assign(this, {open: true, then}); globalThis.shown = 'book'; globalThis.shut = () => { this.open = false; then?.(); }; }, hide() { if (this.open) globalThis.shut = null; this.open = false; }};
  };`,
  './sound/audio.js': `export const sounds = () => ${only(soundNames, 'heard')};`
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

// The tests below replace methods of these to watch them or to hold something still. Each test starts
// with the real ones, even when one before it replaced the same method twice.
const real = [Air, Current, Danger, Effort, Encounters, Energy, Faraway, Guide, Harmless, JellyWall, Leap, Litter, Meeting, Parade, Pod, Race, ReefShark, Rides, Shoal, Trawler, Turtles]
  .map(({prototype}) => [prototype, Object.getOwnPropertyDescriptors(prototype)]);
test.beforeEach(() => real.forEach(([prototype, own]) => Object.defineProperties(prototype, own)));

// Someone who has had the first lesson, and has read that they can swim with friendly animals and what fast rides are for. A test about a new player passes its own.
const played = {turtleTideLearnt: '4', turtleTideJoined: '1', turtleTideCoached: '1', turtleTideMapped: '1'};
let games = 0;
async function load(search = '', saved = {}, since = 0) {
  const elements = new Map(), frames = [], events = {};
  const element = () => {
    const attributes = {};
    return {
      style: {setProperty() {}}, dataset: {}, classList: {add() {}}, firstChild: {}, attributes,
      setAttribute(name, value) { attributes[name] = String(value); },
      toggleAttribute(name, on) { if (on) attributes[name] = ''; else delete attributes[name]; },
      addEventListener(name, run) { (this.on ??= {})[name] = run; if (name === 'click') this.opens = run; }, setPointerCapture() {}, blur() {}, append() {}, replaceChildren() {}, remove() {}, querySelector() {},
      animate: () => ({cancel() {}}), focus() {}, closest() {}
    };
  };
  const get = key => elements.get(key) ?? elements.set(key, element()).get(key);
  const store = (values = {}) => {
    const data = new Map(Object.entries(values));
    return {getItem: k => data.get(k) ?? null, setItem: (k,v) => data.set(k,String(v)), removeItem: k => data.delete(k)};
  };
  const refuse = () => { throw Error('blocked'); }, blocked = {getItem: refuse, setItem: refuse};
  let wall = 1_000_000+since, now = 0;
  Date.now = () => wall;
  const listen = (name, run) => (events[name] ??= []).push(run);
  Object.assign(globalThis, {
    document: {body: element(), querySelector: name => get(name.replace(/^#/, '')), getElementById: get,
      createElement: element, addEventListener() {}, hidden: false},
    matchMedia: () => ({get matches() { return !!globalThis.reduced; }}), location: {search}, innerWidth: 390, innerHeight: 844,
    devicePixelRatio: 1, localStorage: saved?.getItem ? saved : saved ? store({...played, ...saved}) : blocked, sessionStorage: store(),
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
    emit: (name, event = {}) => events[name].forEach(run => run(event)),
    turn(width, height) {
      Object.assign(globalThis, {innerWidth: width, innerHeight: height});
      events.resize.forEach(run => run());
    },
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

test('finishing gives the next dive fresh energy, and a session break carries on with the same energy', async t => {
  const seen = watch(t), game = await load('',{turtleTidePractice:'20'}); // A player who has learnt to swim.
  begin(game);
  game.run(6);
  assert.ok(game.energy() > starting*100+5);
  game.get('pause').onclick();
  game.get('finish').onclick();
  assert.equal(game.phase(), 'finished');
  assert.ok(!game.get('aim').hidden && game.get('aim').innerHTML, 'there is something to come back for');
  begin(game);
  assert.ok(game.get('aim').hidden);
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
  assert.equal(game.energy(), Math.round(level*100));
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
      this.current = {kind, side: 1, yaw, sin, cos, seen: false, notice: 0, path: {top: Infinity, length: Infinity, at: () => depth},
        x: body.x+sin*ahead, z: body.z-cos*ahead, members: [{travel: 0, along: 0, across: 0, lower: 0, phase: 0,
          pace: 1, age: 0, seen: 0, visible: false, distance: Infinity, closing: true, offsets: null}]};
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
    globalThis.skipped();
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

test('a jellyfish zaps the turtle for a second before the end screen, and nothing else can happen meanwhile', async t => {
  const seen = company(t, 'jellyfish'), game = await load(), heard = [], bright = [];
  let holding = false, was;
  globalThis.heard = name => heard.push(name);
  globalThis.jolted = zap => { holding = zap.holding; bright.push(zap.bright); };
  t.after(() => { delete globalThis.heard; delete globalThis.jolted; });
  begin(game);
  for (let i = 0; i < 900 && !holding; i++) game.frame();
  assert.ok(holding && game.phase() === 'playing' && heard.includes('zap'));
  was = [game.get('air').value, game.get('score').value, game.energy()];
  let shown = 0;
  game.press('ArrowRight');
  while (game.phase() === 'playing' && shown < 3) { game.frame(); shown += .05; }
  assert.equal(game.phase(), 'met');
  assert.ok(shown > .9 && shown < 1.2, `${shown} s`);
  assert.deepEqual([game.get('air').value, game.get('score').value, game.energy()], was);
  // It gets brighter once and fades once, so it never flashes.
  game.run(1);
  const turns = bright.slice(1).map((n, i) => Math.sign(n - bright[i])).filter(Boolean).filter((n, i, all) => n !== all[i-1]);
  assert.deepEqual(turns, [1, -1]);
  assert.equal(heard.filter(name => name === 'zap').length, 1);
});

for (const [kind, heading] of [['jellyfish', 'Oops, a jellyfish!'], ['shark', 'Oops, a shark!']]) {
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

for (const kind of ['dolphin', 'whale']) {
  test(`a ${kind} nudges the turtle aside with a soft sound and no warning, and the dive carries on`, async t => {
    const seen = company(t, kind), sounds = [];
    const {advance} = Shoal.prototype, bodies = [];
    let body;
    Shoal.prototype.advance = function(turtle, ...rest) { body = turtle; return advance.call(this, turtle, ...rest); };
    globalThis.heard = (name, side) => { if (name === 'nudge') sounds.push(side); };
    t.after(() => { Shoal.prototype.advance = advance; delete globalThis.heard; });
    // In a visit the turtle goes round a whale, so there's none here.
    const {pace} = Face.prototype;
    Face.prototype.pace = (body, speed) => speed;
    t.after(() => { Face.prototype.pace = pace; });
    const game = await load('?seed=5', {turtleTidePractice: String(guiding.enough)});
    begin(game);
    let nearest = Infinity;
    for (let i = 0; i < 400; i++) {
      game.frame();
      assert.equal(game.phase(), 'playing');
      assert.doesNotMatch(hint(game), /Watch out|sting/);
      const m = seen.live?.current?.members[0];
      if (m) nearest = Math.min(nearest, m.distance);
      bodies.push(body?.heading);
    }
    assert.ok(nearest < 2, `${nearest}`);
    assert.ok(sounds.length >= 1 && sounds.length <= 4, `${sounds.length} sounds`);
    assert.ok(sounds.every(side => Math.abs(side) <= 1));
    assert.ok(Math.abs(bodies.at(-1)-bodies[60]) > .05, 'it never turned aside');
  });
}

test('a pod comes to play, holds everything else back, and goes at once when the air runs low', async t => {
  const seen = company(t, 'shark'), {told} = racing(t), pods = [], wakes = new Set(), {advance} = Pod.prototype;
  let live;
  seen.place = false;
  globalThis.showed = (name, group) => { if (name === 'wake' && group?.kind === 'dolphin') wakes.add(group.members); };
  t.after(() => { delete globalThis.showed; });
  Pod.prototype.advance = function(body, ...rest) { live = this; return advance.call(this, body, ...rest); };
  t.after(() => { Pod.prototype.advance = advance; });
  const game = await load('?try=dolphins&seed=3', {turtleTidePractice: String(guiding.enough)});
  begin(game);
  while (game.air() > 12 && game.phase() === 'playing') {
    game.frame();
    if (!live) continue;
    if (live.state !== pods.at(-1)) pods.push(live.state);
    if (live.busy) assert.ok(!seen.live.current && seen.live.hold);
    // No race starts beside them, and a rainbow fish keeps clear of them.
    if (live.state && live.age > .1) assert.ok(!told.alone && live.members.every(m => told.animals.includes(m)) && wakes.has(live.members));
  }
  assert.deepEqual(pods.filter(Boolean).slice(0, 3), ['coming', 'playing', 'leaving']);
  // Bring them back, then run out of breath in the middle of it.
  live = undefined;
  const again = await load('?try=dolphins&seed=3', {turtleTidePractice: String(guiding.enough)});
  const {advance: breathe} = Air.prototype;
  let low = false;
  Air.prototype.advance = function(...rest) { while (low && this.level > 9) breathe.call(this, -1); return breathe.apply(this, rest); };
  t.after(() => { Air.prototype.advance = breathe; });
  begin(again);
  again.run(1);
  assert.ok(!live.state);
  while (live?.state !== 'playing' || live.age < 5) again.frame();
  const {members} = live, {clock} = seen.live;
  again.get('pause').onclick();
  again.run(5);
  assert.ok(live.state === 'playing' && live.members === members && live.age < 5.2 && seen.live.clock === clock);
  begin(again);
  low = true;
  again.frame();
  again.frame();
  assert.equal(live.state, 'leaving');
  assert.equal(again.phase(), 'playing');
});

test('a first shark and a first jellyfish are explained in words, and by the sign alone once each is learnt', async t => {
  for (const [kind, key, said] of [['shark', 'turtleTideSharks', 'Watch out! A shark!\nSwim around it'], ['jellyfish', 'turtleTideJellyfish', 'Jellyfish sting!\nSwim around it']]) {
    for (const learnt of [0, 2, 3]) {
      const seen = company(t, kind, 30), signs = [];
      globalThis.signed = threat => signs.push(!!threat.target);
      t.after(() => { delete globalThis.signed; });
      const game = await load('?seed=5', {turtleTidePractice: String(guiding.enough), [key]: String(learnt)}), words = new Set();
      begin(game);
      for (let i = 0; i < 400 && game.phase() === 'playing'; i++) {
        game.frame();
        if (game.get('hint').dataset.from === 'danger') words.add(hint(game));
      }
      assert.equal(game.phase(), 'met');
      assert.ok(seen.live && signs.filter(Boolean).length > 40, `${kind} ${learnt}: ${signs.filter(Boolean).length}`);
      assert.deepEqual([...words].filter(Boolean), learnt < 3 ? [said] : []);
      assert.equal(localStorage.getItem(key), String(Math.min(3, learnt+1)));
    }
  }
});

test('the links for trying an animal bring it into view soon after a dive starts', async t => {
  const {advance} = Encounters.prototype;
  let live;
  Encounters.prototype.advance = function(...args) { live = this; return advance.apply(this, args); };
  t.after(() => { Encounters.prototype.advance = advance; });
  for (const [name, kind, breed] of [['white', 'shark', 'white'], ['tiger', 'shark', 'tiger'], ['jellyfish', 'jellyfish'], ['whale', 'whale'], ['dolphin', 'dolphin']]) {
    for (const seed of [1, 2, 3]) {
      const game = await load(`?try=${name}&guide=1&seed=${seed}`);
      begin(game);
      let time = 0;
      while (time < 40 && !live?.current?.seen && game.phase() === 'playing') { game.frame(); time += .05; }
      assert.ok(live.current?.seen && time < 30, `${name}, seed ${seed}: ${time.toFixed(0)} s`);
      assert.equal(live.current.kind, kind);
      if (breed) assert.equal(live.current.breed, breed);
      live = null;
    }
  }
});

test('the links for the harmless animals and the ones far off bring them soon, with no warning', async t => {
  const seen = {}, threats = [];
  for (const [name, type] of [['tip', ReefShark], ['far', Faraway], ['gentle', Harmless]]) {
    const {advance} = type.prototype;
    type.prototype.advance = function(...args) { seen[name] = this; return advance.apply(this, args); };
    t.after(() => { type.prototype.advance = advance; });
  }
  const {advance} = Danger.prototype;
  Danger.prototype.advance = function(...args) { advance.apply(this, args); threats.push(this.near); };
  t.after(() => { Danger.prototype.advance = advance; });
  for (const [name, found] of [['reefshark', () => seen.tip?.shark?.clear > .9], ['humpbacks', () => seen.far?.kind === 'humpbacks' && seen.far.members[0].clear > .5],
    ['nurse', () => seen.gentle?.nurse.shark?.clear > .9], ['whaleshark', () => seen.gentle?.whale.shark?.clear > .9], ['sunfish', () => seen.gentle?.sunfish.fish?.clear > .9],
    ['farshark', () => seen.far?.kind && seen.far.kind !== 'humpbacks' && seen.far.members[0].clear > .5]]) for (const seed of [1, 2, 3]) {
    const game = await load(`?try=${name}&guide=1&seed=${seed}`);
    begin(game);
    threats.length = 0;
    let time = 0;
    while (time < 40 && !found()) { game.frame(); time += .05; }
    assert.ok(time < 36, `${name}, seed ${seed}: ${time.toFixed(0)} s`);
    assert.ok(threats.every(near => !near));
    assert.equal(game.phase(), 'playing');
  }
});

test('a far-off shark is never about with another animal, and there is only one group of whales', async t => {
  let near, far, body, families = 0, sharks = 0, others = 0, turns = 0, last;
  for (const [type, keep] of [[Encounters, (e, b) => { near = e; body = b; }], [Faraway, f => { far = f; }]]) {
    const {advance} = type.prototype;
    type.prototype.advance = function(...args) { const touched = advance.apply(this, args); keep(this, args[0]); return touched; };
    t.after(() => { type.prototype.advance = advance; });
  }
  // There's no reef here for the harmless shark, so check that it's told to wait.
  const cruise = ReefShark.prototype.advance;
  ReefShark.prototype.advance = function(body, dt, danger) {
    if (far?.kind && far.kind !== 'humpbacks' && !this.shark) assert.ok(danger);
    return cruise.call(this, body, dt, danger);
  };
  t.after(() => { ReefShark.prototype.advance = cruise; });
  // In a real dive the two are seldom wanted at once, so here the usual animals are due all the time.
  const {gap, missed, quiet} = pacing;
  Object.assign(pacing, {gap: [1, 1], missed: 1, quiet: 5});
  t.after(() => Object.assign(pacing, {gap, missed, quiet}));
  for (const link of ['?guide=1&seed=2', '?guide=1&seed=5', '?try=whale&guide=1&seed=3', '?try=humpbacks&guide=1&seed=4', ...[1, 2, 3, 4, 5, 6, 7, 8].map(seed => `?try=farshark&guide=1&seed=${seed}`)]) {
    const game = await load(link);
    begin(game);
    game.run(1);
    Object.assign(body, {x: -220, z: -580, depth: 8, heading: 2, yaw: 2});
    for (let time = 0; time < 240 && game.phase() === 'playing'; time += .05) {
      game.frame();
      const group = near.current;
      if (far.kind === 'humpbacks') families++;
      if (/whale|humpbacks/.test(link)) assert.ok((!group || group.kind === 'whale') && ['', 'humpbacks'].includes(far.kind));
      assert.ok(!group || far.kind !== 'humpbacks' || group.kind !== 'whale');
      const distant = !!far.kind && far.kind !== 'humpbacks', now = distant ? 'shark' : group ? 'other' : last;
      if (distant) sharks++;
      if (group && !far.kind) others++;
      assert.ok(!distant || !group, `${link}: a far-off ${far.kind} with a ${group?.kind}`);
      if (last && now !== last) turns++;
      last = now;
    }
  }
  t.diagnostic(`${families} frames with a family of whales, ${sharks} with a far-off shark and ${others} with something nearer, which took turns ${turns} times`);
  assert.ok(families > 1000 && sharks > 1000 && others > 1000 && turns > 8);
});

// A player who steers round what's dangerous and goes up for air. Being touched ends nothing here, so that every dive goes on.
async function swims(t, seconds, saved, visit = () => {}) {
  const seen = {};
  for (const [name, type] of [['near', Encounters], ['rides', Rides], ['air', Air], ['wall', JellyWall]]) {
    const {advance} = type.prototype;
    type.prototype.advance = function(...args) {
      seen[name] = this;
      if (name === 'near') seen.body = args[0];
      const out = advance.apply(this, args);
      return name === 'near' || name === 'wall' ? undefined : out;
    };
    t.after(() => { type.prototype.advance = advance; });
  }
  const game = await load('', saved);
  begin(game);
  let up = false, held = '';
  const hold = key => {
    if (key === held) return;
    if (held) game.emit('keyup', {key: held});
    if (key) game.press(key);
    held = key;
  };
  for (let time = 0; time < seconds && game.phase() === 'playing'; time += .05) {
    game.frame();
    if (!seen.air) continue;
    if (seen.air.level < 25) up = true; else if (seen.air.level > 85) up = false;
    hold(up ? 'ArrowDown' : seen.body.depth < 3 ? 'ArrowUp' : '');
    if (visit(seen, time, game) === false) break;
  }
  return {seen, game};
}

test('a great white is in view early in a first dive and in a later one, and a ring soon after it', async t => {
  const {random: usual} = Math;
  t.after(() => { Math.random = usual; });
  for (const saved of [{turtleTideLearnt: '99'}, {turtleTideDives: '[12]', turtleTidePractice: '9', turtleTideLearnt: '99'}]) {
    const whites = [], rings = [];
    for (let seed = 1; seed <= 6; seed++) {
      Math.random = randomSource(seed*9973);
      let white, ring, out = false;
      await swims(t, 150, {...saved}, (seen, time) => {
        // Out to sea, where there's room for a ring.
        if (!out && time > 15) { out = true; Object.assign(seen.body, {x: -220, z: -580, heading: 2, yaw: 2}); }
        if (!white && seen.near.current?.breed === 'white' && seen.near.current.members.some(m => m.visible)) white = time;
        if (seen.rides.seen) ring ??= time;
        return !(white && ring);
      });
      whites.push(white ?? Infinity);
      rings.push(ring ?? Infinity);
    }
    t.diagnostic(`great white ${whites.map(n => n.toFixed(0))} and ring ${rings.map(n => n.toFixed(0))}`);
    assert.ok(whites.filter(n => n >= 10 && n <= 60).length >= 5, `${whites}`);
    assert.ok(rings.filter(n => n <= 120).length >= 5, `${rings}`);
  }
});

test('ships, whales and whale sharks come one at a time, and dolphins and other turtles finish before a whale can be met', async t => {
  const live = {};
  for (const [name, type] of [['far', Faraway], ['ship', Trawler], ['gentle', Harmless], ['pod', Pod], ['mates', Turtles], ['leap', Leap]]) {
    const {advance} = type.prototype;
    type.prototype.advance = function(...args) { live[name] = this; return advance.apply(this, args); };
    t.after(() => { type.prototype.advance = advance; });
  }
  const {random: usual} = Math, count = {whales: 0, ship: 0, shark: 0, friends: 0, met: 0};
  t.after(() => { Math.random = usual; });
  for (const seed of [6, 11]) {
    Math.random = randomSource(seed*9973);
    for (const name in live) delete live[name];
    let out = false;
    await swims(t, 420, {turtleTideDives: '[12]', turtleTidePractice: '9', turtleTideLearnt: '99'}, ({near, body}, time) => {
      if (!out && time > 12) { out = true; Object.assign(body, {x: -220, z: -580, heading: 2, yaw: 2}); }
      if (!live.far || !live.ship || !live.leap) return;
      const shark = live.gentle.whale.shark, friends = live.pod.busy || live.mates.busy, met = live.far.friend.with || live.gentle.gazing;
      const big = {whales: live.far.kind === 'humpbacks' || near.current?.kind === 'whale', ship: live.ship.busy, shark: !!shark && !shark.leaving, leap: !!live.leap.members.length};
      assert.ok(Object.values(big).filter(Boolean).length < 2, JSON.stringify(big));
      assert.ok(!friends || !met && !live.far.friend.words, 'a whale got in the way of friends');
      for (const [name, on] of Object.entries({...big, friends, met})) if (on && name in count) count[name]++;
    });
  }
  t.diagnostic(JSON.stringify(count));
  assert.ok(count.whales && count.friends && count.met);
});

test('a dive that goes on after the break doesn’t start its waits again', async t => {
  const treat = racing(t), {seen, game} = await swims(t, 20, {}), then = seen.near.wait, lasted = seen.near.clock;
  assert.ok(then < pacing.quiet || seen.near.current);
  seen.near.white = true;
  seen.near.wait = 7;
  seen.rides.wait = 9;
  seen.rides.seen = treat.live.seen = true;
  const {live} = treat;
  game.skip(600_000);
  game.frame();
  assert.equal(game.phase(), 'break');
  game.skip(60_000);
  game.frame();
  begin(game);
  game.run(1);
  assert.equal(game.phase(), 'playing');
  assert.ok(Math.abs(seen.near.clock-lasted-1) < .3 && Math.abs(seen.near.wait-6) < .3 && Math.abs(seen.rides.wait-8) < .3, `${seen.near.wait} ${seen.rides.wait}`);
  assert.ok(seen.near.white && seen.rides.seen && treat.live === live && live.seen);
});

test('a rainbow fish comes well within the first three minutes', async t => {
  const {random: usual} = Math, treat = racing(t), came = [];
  t.after(() => { Math.random = usual; });
  for (let seed = 1; seed <= 5; seed++) {
    Math.random = randomSource(seed*9973);
    let first = Infinity, out = false;
    treat.live = null;
    await swims(t, 180, {turtleTideLearnt: '99'}, (seen, time) => {
      if (!out && time > 15) { out = true; Object.assign(seen.body, {x: -220, z: -580, heading: 2, yaw: 2}); }
      if (treat.live?.seen) first = time;
      return first === Infinity;
    });
    came.push(first);
  }
  t.diagnostic(`${came.map(n => n.toFixed(0))}`);
  assert.ok(came.every(n => n < 170), `${came}`);
});

test('a great white that goes for the turtle brings up the words to swerve, and then lets the dive go on', async t => {
  const {advance} = Encounters.prototype, shown = new Set();
  let live;
  Encounters.prototype.advance = function(...args) { live = this; return advance.apply(this, args); };
  t.after(() => { Encounters.prototype.advance = advance; });
  // The words come however many sharks the player has read about.
  const game = await load('?try=white&seed=4', {turtleTideSharks: '3'});
  begin(game);
  let turned = false;
  for (let i = 0; i < 900 && live?.current?.members[0].hunt !== 'done' && game.phase() === 'playing'; i++) {
    const away = live?.current?.members[0].distance ?? 99;
    if (live?.hunter && away < 6 && !turned) { turned = true; game.press('ArrowRight'); }
    game.frame();
    if (live?.hunter && !game.get('notice').textContent) shown.add(hint(game));
  }
  assert.ok(turned && [...shown].some(text => /Watch out!\s+Swerve away!/.test(text)), [...shown].join('/'));
  game.run(2);
  assert.equal(game.phase(), 'playing');
  assert.doesNotMatch(hint(game), /Swerve/);
});

test('the link for trying a reef starts a real dive that soon passes over it', async t => {
  const {advance} = Encounters.prototype;
  let body;
  Encounters.prototype.advance = function(...args) { body = args[0]; return advance.apply(this, args); };
  t.after(() => { Encounters.prototype.advance = advance; });
  const game = await load('?try=reef&guide=1&seed=1');
  begin(game);
  let time = 0;
  while (time < 12 && !(body && reefTop(body.x, body.z) < 5)) { game.frame(); time += .05; }
  assert.ok(time < 10, `${time.toFixed(0)} s`);
});

test('low oxygen clears a danger\'s words at once, but its sign stays', async t => {
  const seen = company(t, 'shark', 30), signs = [], {advance} = Air.prototype;
  globalThis.signed = (threat, parts, mouth, urgent) => signs.push([!!threat.target, urgent, threat.near]);
  t.after(() => { delete globalThis.signed; Air.prototype.advance = advance; });
  const game = await load('?seed=5', {turtleTidePractice: String(guiding.enough)});
  begin(game);
  for (let i = 0; i < 400 && game.get('hint').dataset.from !== 'danger'; i++) game.frame();
  game.run(.5);
  assert.match(hint(game), /Watch out! A shark!/);
  assert.deepEqual(signs.at(-1).slice(0, 2), [true, false]);
  Air.prototype.advance = function(clearance) {
    while (!this.warning) advance.call(this, -1);
    advance.call(this, clearance);
  };
  game.frame();
  assert.match(game.get('notice').textContent, /Swim up/);
  assert.equal(hint(game), '');
  assert.deepEqual(signs.at(-1).slice(0, 2), [true, true]);
  assert.ok(signs.at(-1)[2] > 0 && seen.live.current);
});

test('the box about an animal pauses the dive, and closing the panel counts down and carries on with the same one', async t => {
  const seen = watch(t), m = {}, boxes = [], notes = [];
  globalThis.boxed = subject => boxes.push(subject?.kind);
  globalThis.heard = name => notes.push(name);
  t.after(() => { for (const name of ['boxed', 'heard', 'beside', 'asked', 'met', 'shown', 'shut']) delete globalThis[name]; });
  // People and their litter have boxes of their own.
  const {advance} = Paddlers.prototype;
  Paddlers.prototype.advance = () => {};
  t.after(() => { Paddlers.prototype.advance = advance; });
  const game = await load('', {turtleTideCatches: 9, turtleTidePractice: '99'});
  globalThis.beside = (swim, add) => add('nurse', m, {x: swim.x+2*Math.cos(swim.heading)+8*Math.sin(swim.heading), z: swim.z-8*Math.cos(swim.heading), depth: swim.depth});
  begin(game);
  for (let i = 0; i < 600 && boxes.at(-1) !== 'nurse'; i++) game.frame();
  assert.equal(boxes.at(-1), 'nurse');
  assert.ok(met.nurse === 0 && met.turtle === 0);
  const score = game.get('score').value, air = game.air();
  notes.length = 0;
  asked();
  assert.equal(game.phase(), 'paused');
  assert.equal(shown, 'nurse');
  assert.ok(notes.includes('mute'));
  assert.ok(game.get('main').hidden && game.get('aside').hidden);
  assert.equal(JSON.parse(localStorage.getItem('turtleTideAnimals')).nurse, 3);
  const {energy, body} = seen, {level} = energy, {x, z} = body;
  game.run(60);
  game.press('Enter'); // The panel has its own buttons, and the page behind it does nothing.
  assert.equal(game.phase(), 'paused');
  assert.deepEqual([energy.level, body.x, body.z, game.air()], [level, x, z, air]);
  shut();
  assert.equal(game.phase(), 'countdown');
  game.run(2.5);
  assert.deepEqual([game.phase(), energy.level, game.air()], ['countdown', level, air]);
  assert.ok(Math.hypot(body.x-x, body.z-z) < .7); // The water goes on moving it while it waits.
  game.run(1);
  assert.equal(game.phase(), 'playing');
  assert.equal(seen.energy, energy);
  assert.equal(seen.body, body);
  assert.ok(Math.hypot(body.x-x, body.z-z) < 5 && game.get('score').value >= score);
});
test('a link shows every animal in the list, for checking the words, and saves none of them', async () => {
  await load('?try=animals');
  assert.equal(Object.keys(met).length, order.length);
  assert.equal(localStorage.getItem('turtleTideAnimals'), null);
});
test('Pause during that countdown shows the pause screen, and Resume goes on with the same dive', async t => {
  const seen = watch(t), m = {};
  t.after(() => { for (const name of ['beside', 'asked', 'met', 'shown', 'shut', 'boxed']) delete globalThis[name]; });
  const game = await load('?try=what');
  let kind;
  globalThis.boxed = subject => { kind = subject?.kind; };
  globalThis.beside = (swim, add) => add('nurse', m, {x: swim.x+8*Math.sin(swim.heading), z: swim.z-8*Math.cos(swim.heading), depth: swim.depth});
  begin(game);
  for (let i = 0; i < 200 && kind !== 'nurse'; i++) game.frame();
  game.press('Enter');
  assert.equal(shown, 'nurse');
  assert.equal(localStorage.getItem('turtleTideAnimals'), null); // Trying it changes nothing that's kept.
  const {energy, body} = seen;
  shut();
  game.run(1);
  game.get('pause').onclick();
  assert.equal(game.phase(), 'paused');
  assert.equal(game.get('main').hidden, false);
  begin(game);
  game.run(.2);
  assert.ok(seen.energy === energy && seen.body === body);
  // The countdown for a new dive still goes back to the start screen.
  game.get('pause').onclick();
  game.get('finish').onclick();
  game.get('play').onclick();
  game.run(.5);
  game.get('pause').onclick();
  assert.equal(game.phase(), 'ready');
});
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

test('a session break stops a dangerous animal as well, and the dive is quiet again afterwards', async t => {
  const seen = company(t, 'shark'), game = await load();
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

test('a gentle animal is still there after the break if the page stayed open, with enough oxygen to reach the top', async t => {
  const seen = company(t, 'whale'), dive = diving(t), game = await load();
  begin(game);
  for (let i = 0; i < 100 && !seen.live?.current; i++) game.frame();
  const {current: group} = seen.live, [{travel}] = group.members, {x} = dive.body;
  while (dive.air.level > saving.air-5) dive.air.drain();
  game.skip(600_000);
  game.frame();
  assert.equal(game.phase(), 'break');
  game.skip(60_000);
  game.frame();
  begin(game);
  game.run(.2);
  assert.ok(seen.live.current === group && Math.abs(group.members[0].travel-travel) < 3 && Math.abs(dive.body.x-x) < 2);
  assert.ok(dive.air.level > saving.air-.4);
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

// What the loop last told a race about everything else.
function racing(t) {
  const seen = {told: {}}, {advance} = Race.prototype;
  Race.prototype.advance = function(body, time, options, ...rest) {
    Object.assign(seen.told, options);
    seen.live = this;
    return advance.call(this, body, time, options, ...rest);
  };
  t.after(() => { Race.prototype.advance = advance; });
  return seen;
}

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

const says = game => game.get('speech').textContent;
// A dive with no fish, races or animals of its own, because any of them can end a
// look back. The random waits are the same every time.
function quiet(t) {
  const {random} = Math, {advance} = Encounters.prototype, collect = Shoal.prototype.advance, enjoy = Race.prototype.advance;
  Math.random = randomSource(7919);
  Shoal.prototype.advance = Race.prototype.advance = () => {};
  Encounters.prototype.advance = function(...args) {
    this.hold = true;
    return advance.call(this, ...args);
  };
  t.after(() => {
    Math.random = random;
    Shoal.prototype.advance = collect;
    Race.prototype.advance = enjoy;
    Encounters.prototype.advance = advance;
  });
}
const untilAsks = (game, seen) => {
  seen.tired = true;
  for (let i = 0; i < 1000 && !says(game); i++) game.frame();
  assert.equal(says(game), asking.words);
};

test('a tired turtle asks for fish on its first look back, in every dive', async t => {
  quiet(t);
  const seen = moods(t), arrows = [], {advance} = Guide.prototype;
  let spoke = 0, game;
  // There's always an arrow, so it has to wait for the words.
  Guide.prototype.advance = function() {
    this.way = 'down';
    this.words = 'Follow';
    this.clear = true;
  };
  globalThis.spoke = () => spoke++;
  globalThis.pointed = way => arrows.push([way, game && says(game)]);
  t.after(() => { Guide.prototype.advance = advance; delete globalThis.spoke; delete globalThis.pointed; });
  // A browser that had used up the old limit of three dives.
  game = await load('?seed=5', {turtleTideAsked: '3'});
  assert.equal(says(game), '');
  for (let dive = 1; dive <= 5; dive++) {
    begin(game);
    assert.equal(says(game), '');
    seen.tired = true;
    game.run(.1);
    let looks = 0, was = 0, heard = 0;
    const spoke = new Set();
    while (game.phase() === 'playing' && game.air() > 14) {
      game.frame();
      const {look} = seen.live;
      if (look && !was) looks++;
      was = look;
      if (!says(game)) continue;
      heard += Number(looks === 1);
      spoke.add(looks);
      assert.equal(says(game), asking.words);
      assert.equal(look, 1);
      assert.equal(game.get('hint').textContent, '');
    }
    assert.ok(looks > 1 && looks > spoke.size);
    assert.equal(Math.min(...spoke), 1);
    assert.ok(Math.abs(heard/20-asking.hold) < .2, String(heard/20));
    seen.tired = false;
    game.get('pause').onclick();
    game.get('finish').onclick();
  }
  assert.ok(spoke);
  assert.ok(arrows.some(([way]) => way) && arrows.some(([,words]) => words));
  assert.ok(arrows.every(([way, words]) => !way || !words));
});

test('an animal or a race stops its words at once, and it asks again on the next look', async t => {
  quiet(t);
  const seen = moods(t), near = company(t, 'shark', 26);
  near.place = false;
  const game = await load('?seed=5');
  begin(game);
  untilAsks(game, seen);
  game.run(.5);
  assert.ok(says(game));
  near.place = true;
  game.run(.1);
  assert.ok(near.live.current);
  assert.equal(says(game), '');
  near.live.current = null;
  untilAsks(game, seen);
  const {busy} = Object.getOwnPropertyDescriptors(Race.prototype);
  t.after(() => { Object.defineProperty(Race.prototype, 'busy', busy); });
  Object.defineProperty(Race.prototype, 'busy', {configurable: true, get: () => true});
  game.run(.05);
  assert.equal(says(game), '');
});

test('low oxygen stops its words at once, and it says nothing more until a breath', async t => {
  quiet(t);
  const seen = moods(t), {advance} = Air.prototype;
  t.after(() => { Air.prototype.advance = advance; });
  const game = await load('?seed=5');
  begin(game);
  untilAsks(game, seen);
  game.run(.5);
  assert.ok(says(game));
  // Use up the air until the warning comes, while it's still speaking.
  Air.prototype.advance = function(clearance) {
    while (!this.warning) advance.call(this, -1);
    advance.call(this, clearance);
  };
  game.frame();
  assert.ok(game.get('aside').dataset.warning);
  assert.equal(says(game), '');
  while (game.phase() === 'playing') {
    game.frame();
    assert.equal(says(game), '');
  }
  assert.equal(game.phase(), 'over');
});

test('only the fish that brings the tune back sparkles, along with its usual sound', async t => {
  quiet(t);
  const seen = moods(t), sounds = [];
  globalThis.heard = name => { if (['fish','sparkle'].includes(name)) sounds.push([name, seen.live?.drift]); };
  t.after(() => { delete globalThis.heard; });
  const game = await load('?seed=5');
  let fish = 0, id = 0;
  Shoal.prototype.advance = function(body, time, caught) {
    if (fish) caught({id: 'test'+id++}, 0, 0, 0);
    fish = 0;
  };
  const catchOne = () => {
    fish = 1;
    const from = sounds.length;
    game.frame();
    return sounds.slice(from).map(([name]) => name);
  };
  begin(game);
  game.run(3);
  assert.deepEqual(catchOne(), ['fish']);
  seen.tired = true;
  game.run(12);
  assert.ok(seen.live.drift > drifting.plain);
  assert.deepEqual(catchOne(), ['fish','sparkle']);
  game.run(.1);
  assert.deepEqual(catchOne(), ['fish']);
  game.run(1.5);
  assert.deepEqual(catchOne(), ['fish']);
  game.run(12);
  assert.deepEqual(catchOne(), ['fish','sparkle']);
});

test('with reduced motion it asks for fish without turning round', async t => {
  quiet(t);
  const seen = moods(t), game = await load('?seed=5');
  globalThis.reduced = true;
  t.after(() => { delete globalThis.reduced; });
  begin(game);
  seen.tired = true;
  const heard = [];
  let was = '';
  while (game.phase() === 'playing' && game.air() > 14) {
    game.frame();
    if (says(game) && !was) heard.push(0);
    was = says(game);
    if (was) heard[heard.length-1]++;
  }
  // The last one can be cut short by the end of the air.
  assert.ok(Math.abs(heard[0]/20-asking.hold) < .2, String(heard));
  assert.ok(seen.looks.every(look => !look));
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

// Put each rainbow fish right in front of the turtle, so it swims into it.
function treats(t, {place = true} = {}) {
  const seen = {live: null, place, body: null, alone: true};
  const {advance} = Race.prototype;
  Race.prototype.advance = function(body, time, options, ...rest) {
    seen.live = this;
    seen.body = body;
    advance.call(this, body, time, options, ...rest);
    if (seen.place && this.floating) {
      seen.place = false;
      const x = body.x+4*Math.sin(body.heading), z = body.z-4*Math.cos(body.heading);
      Object.assign(this.floating, {x, z, depth: body.depth, home: {x, z}});
    }
  };
  t.after(() => { Race.prototype.advance = advance; });
  return seen;
}
// Swim into a rainbow fish, and on until the race has started.
const enjoy = (game, seen, until = () => seen.live?.left) => {
  begin(game);
  for (let i = 0; i < 1600 && !until(); i++) game.frame();
  assert.ok(until() && game.phase() === 'playing');
};
const hint = game => game.get('hint').textContent;

test('a rainbow fish is explained, then 3, 2, 1, Go, a countdown and a clean return to normal', async t => {
  const seen = treats(t, {place: false}), game = await load('?rainbow&seed=5'), cues = [];
  Object.defineProperty(game.get('cue'), 'append', {value: beat => cues.push(beat.dataset.cue)});
  enjoy(game, seen, () => seen.live?.floating);
  game.run(2);
  assert.match(hint(game), /rainbow fish/);
  assert.equal(game.get('hint').dataset.from, 'treat');
  cues.length = 0;
  Object.assign(seen.live.floating, {home: {x: seen.body.x, z: seen.body.z-3}, depth: seen.body.depth});
  for (let i = 0; i < 40 && !seen.live.on; i++) game.frame();
  assert.equal(game.get('aside').dataset.racing, 'ready');
  assert.equal(game.get('race').hidden, true);
  while (seen.live.windup) {
    assert.ok(seen.body.speed <= fastest);
    game.frame();
  }
  assert.deepEqual(cues, ['3', '2', '1', 'Go!']);
  assert.equal(game.get('aside').dataset.racing, 'on');
  assert.equal(game.get('race').hidden, false);
  let last = lasts, top = 0;
  while (seen.live.left > .06) {
    const shown = Number(game.get('left').value);
    assert.ok(shown === last || shown === last-1);
    assert.equal(shown, Math.ceil(seen.live.left));
    assert.equal(game.energy(), 100);
    top = Math.max(top, seen.body.speed);
    last = shown;
    game.frame();
  }
  assert.ok(last === 1 && top === pace.speed);
  game.run(.2);
  assert.equal(game.get('race').hidden, true);
  assert.equal(game.get('aside').dataset.racing, '');
  assert.ok(seen.body.speed <= fastest && seen.body.agile === 1);
  assert.match(hint(game), new RegExp(`What a race!\n\\+${seen.live.caught} fish`));
  game.run(5);
  assert.doesNotMatch(hint(game), /race/);
  assert.ok(game.energy() > 80 && game.energy() < 100);
});

test('each fish of a race counts once for the score, the best and the lesson, and once in the top 10', async t => {
  const seen = treats(t), game = await load('?rainbow&seed=5');
  enjoy(game, seen);
  const score = () => game.get('score').value;
  // Stop the ordinary fish from adding to it.
  const collect = Shoal.prototype.advance;
  Shoal.prototype.advance = () => {};
  t.after(() => { Shoal.prototype.advance = collect; });
  const before = score()-seen.live.caught;
  game.run(lasts-.5);
  assert.ok(seen.live.caught >= 3);
  assert.equal(score(), before+seen.live.caught);
  assert.equal(Number(localStorage.getItem('turtleTideBest')), score());
  assert.equal(practised(), Math.min(guiding.enough, score()));
  game.get('pause').onclick();
  game.get('finish').onclick();
  assert.deepEqual(JSON.parse(localStorage.getItem('turtleTideDives')), [score()]);
});

for (const stage of ['ready', 'race']) test(`a pause holds the ${stage === 'ready' ? '3, 2, 1' : 'race'}, and Finish and a replay leave nothing over`, async t => {
  const seen = treats(t), game = await load('?rainbow&seed=5');
  enjoy(game, seen, () => stage === 'ready' ? seen.live?.windup : seen.live?.left);
  game.run(stage === 'ready' ? 1.2 : 4);
  assert.equal(/^Go!/.test(game.get('news').textContent), stage === 'race');
  game.get('pause').onclick();
  assert.equal(game.get('news').textContent, '', 'it would be read out again after the pause');
  const {live} = seen, {since} = live, {x, z} = seen.body;
  game.run(30);
  assert.equal(live.since, since);
  assert.deepEqual([seen.body.x, seen.body.z], [x, z]);
  begin(game);
  game.run(1);
  assert.ok(seen.live === live && Math.abs(live.since-since-1) < .1);
  game.get('pause').onclick();
  game.get('finish').onclick();
  assert.equal(game.phase(), 'finished');
  game.run(3);
  begin(game);
  game.run(.2);
  assert.ok(seen.live !== live && !seen.live.busy);
  assert.equal(game.get('aside').dataset.racing, '');
  assert.equal(game.get('race').hidden, true);
  assert.ok(seen.body.speed <= fastest && seen.body.agile === 1);
  assert.ok(game.energy() <= starting*100+10);
});

test('low oxygen warns at its usual time in a race and clears its words, and running out still ends the dive', async t => {
  const seen = treats(t), game = await load('?rainbow&seed=5');
  enjoy(game, seen);
  // A race never comes this late, so make it last.
  const live = seen.live;
  while (game.air() > 10) {
    live.left = lasts-5;
    game.frame();
  }
  game.run(1);
  assert.match(game.get('notice').textContent, /Swim up/);
  assert.equal(hint(game), '');
  assert.ok(live.left < lasts-5.8);
  const known = new Set(live.shoals);
  for (let i = 0; i < 400 && game.phase() === 'playing'; i++) {
    live.left = lasts-5;
    game.frame();
    assert.ok(live.shoals.every(s => known.has(s)));
  }
  assert.equal(game.phase(), 'over');
  begin(game);
  game.run(.2);
  assert.ok(!seen.live.busy && game.get('aside').dataset.racing === '');
});

test('a breath in the middle of a race refills the air, and the race carries on', async t => {
  const seen = treats(t), game = await load('?rainbow&seed=5');
  enjoy(game, seen);
  game.run(2);
  const {live} = seen, {left} = live, air = game.air();
  assert.ok(air < capacity-5);
  game.press('ArrowDown');
  let time = 0;
  while (game.air() < capacity && time < 8) {
    game.frame();
    time += .05;
  }
  assert.ok(game.air() === capacity && seen.body.depth < 1);
  assert.ok(live.on && Math.abs(left-live.left-time) < .1);
  assert.ok(seen.body.speed > fastest);
});

test('a session break ends a race, and the dive carries on without one', async t => {
  const seen = treats(t), game = await load('?rainbow&seed=5');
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

test('no animal starts by itself while a rainbow fish is about, and an ordinary dive waits for its first one', async t => {
  const seen = treats(t, {place: false}), near = company(t, 'shark'), game = await load('?seed=5');
  near.place = false;
  begin(game);
  let met = false;
  while (game.phase() === 'playing') {
    game.frame();
    if (!seen.live) continue;
    assert.ok(!seen.live.busy || !near.live?.current || near.live.current.racing);
    if (seen.live.floating && !met) {
      met = true;
      assert.ok(near.live.clock >= coming.first[0]-.1);
    }
  }
});

test('an animal in a race is announced from first sight until it has gone past', async t => {
  const seen = treats(t, {place: false}), {enter} = Encounters.prototype;
  let group;
  Encounters.prototype.enter = function(...args) {
    const came = enter.apply(this, args);
    if (came) group = this.current;
    return came;
  };
  t.after(() => { Encounters.prototype.enter = enter; });
  const game = await load(`?rainbow=${danger.kind}&seed=5`);
  begin(game);
  // Let the first fish come well into the dive. No animal may come in the opening water.
  game.run(5);
  seen.place = true;
  while (!seen.live.left && game.phase() === 'playing') game.frame();
  let warned = 0, sighted = 0, unsaid = 0;
  while (game.phase() === 'playing' && seen.live.on) {
    game.frame();
    const said = /Watch out! A shark!/.test(hint(game));
    if (said) {
      warned += .05;
      assert.equal(game.get('hint').dataset.from, 'danger');
      assert.ok(group);
    }
    const m = group?.members[0];
    const ahead = m && (m.x-seen.body.x)*Math.sin(seen.body.heading)-(m.z-seen.body.z)*Math.cos(seen.body.heading);
    if (m?.visible && ahead > 1) {
      sighted += .05;
      unsaid = said ? 0 : unsaid+.05;
      assert.ok(unsaid < .11, 'in view without a warning');
    }
  }
  assert.ok(group?.racing && warned > 2 && sighted > 2, `${warned} ${sighted}`);
});

test('the words for a race stay by the turtle through 3, 2, 1, hold still in a pause, and give way at once to low oxygen', async t => {
  const seen = treats(t), written = [], {advance} = Air.prototype;
  globalThis.written = (text, age) => written.push([text, age]);
  t.after(() => { delete globalThis.written; Air.prototype.advance = advance; });
  const game = await load('?rainbow&seed=5');
  // The rainbow fish is so close here that its own words are still new.
  enjoy(game, seen, () => seen.live?.windup && hint(game) === words.race);
  game.run(1);
  assert.match(words.race, /big schools of fish for more points/);
  const [text, age] = written.at(-1);
  assert.ok(text === words.race && Math.abs(age-1) < .1);
  // They have been read by the time the race starts, or just before.
  assert.ok(Math.abs(reading(words.race)+timing.arrive-windup) < .3);
  game.get('pause').onclick();
  game.run(20);
  begin(game);
  assert.ok(written.at(-1)[1]-age < .15, 'the words went on moving in a pause');
  while (seen.live.windup) game.frame();
  game.run(words.read-.2);
  assert.equal(hint(game), words.race);
  assert.ok(written.at(-1)[1] > reading(words.race)+timing.leave);
  game.run(.4);
  assert.notEqual(hint(game), words.race);
  seen.live.windup = 1;
  game.run(.2);
  assert.equal(hint(game), words.race);
  Air.prototype.advance = function(clearance) {
    while (!this.warning) advance.call(this, -1);
    advance.call(this, clearance);
  };
  game.frame();
  assert.match(game.get('notice').textContent, /Swim up/);
  assert.equal(hint(game), '');
  assert.equal(written.at(-1)[0], '');
});

test('study views have no races', async t => {
  const seen = treats(t), game = await load('?study&at=9&rainbow');
  game.run(20);
  assert.equal(seen.live, null);
});

// What the compass was last told.
function compassed(t) {
  const seen = {shown: false, angle: 0, count: 0};
  globalThis.homed = ({shown, angle, calls}) => Object.assign(seen, {shown, angle, calls, count: seen.count+Number(shown)});
  t.after(() => { delete globalThis.homed; });
  return seen;
}
const places = () => JSON.parse(localStorage.getItem('turtleTidePlaces'));

test('the compass is there from the shallows on, and hides for low oxygen and the breath but not for swimming along the surface', async t => {
  // This player swims straight on until the oxygen is low, so nothing that touches the turtle ends the dive.
  const {advance} = Encounters.prototype;
  Encounters.prototype.advance = function(...args) { advance.apply(this, args); };
  t.after(() => { Encounters.prototype.advance = advance; });
  const seen = compassed(t), game = await load('?seed=5');
  begin(game);
  assert.equal(seen.count, 0);
  game.run(20);
  assert.ok(seen.shown && Math.abs(seen.angle) > 90);
  while (game.phase() === 'playing' && !game.get('aside').dataset.warning) game.frame();
  assert.equal(game.phase(), 'playing');
  assert.ok(!seen.shown);
  game.press('ArrowDown');
  while (game.get('notice').textContent !== 'Taking a breath') {
    game.frame();
    assert.ok(!seen.shown);
  }
  game.run(3);
  assert.ok(seen.shown);
});

test('the words about the map come after “You’ve got it!” with the compass showing, and tapping it opens the map', async t => {
  for (const taps of [true, false]) {
    const seen = compassed(t), game = await load('?try=explore&seed=2'), told = [];
    let cheered = false, called = 0;
    game.get('cue').append = beat => { cheered ||= /got it/.test(beat.dataset.cue); };
    begin(game);
    for (let i = 0; i < 700; i++) {
      game.frame();
      const text = game.get('hint').textContent;
      if (text && text !== told.at(-1)) told.push(text);
      if (!/Tap the map/.test(text)) { if (called) break; continue; }
      assert.ok(cheered && seen.shown && seen.calls);
      if (++called === 20 && taps) {
        game.get('compass').on.click({detail: 0});
        assert.equal(game.phase(), 'paused');
        break;
      }
    }
    assert.ok(called > 10, `${called} ${told}`);
    assert.match(told.at(-2), /Go deeper/);
    if (taps) {
      begin(game);
      game.run(3);
    }
    assert.ok(!seen.calls && !/Tap the map/.test(game.get('hint').textContent));
  }
});

test('the compass hides for a dangerous animal, and not for a friendly one', async t => {
  for (const [kind, hides] of [['shark', true], ['dolphin', false]]) {
    const seen = compassed(t), near = company(t, kind, 26), game = await load('?try=map');
    near.place = false;
    begin(game);
    game.run(6);
    assert.ok(seen.shown);
    near.place = true;
    game.run(1.5);
    assert.ok(near.live.current);
    assert.equal(seen.shown, !hides, kind);
  }
});

test('the compass hides while a humpback looks at the turtle, and comes back', async t => {
  const pace = Faraway.prototype.pace;
  let looking = false;
  t.mock.method(Faraway.prototype, 'pace', function(...args) {
    const speed = pace.apply(this, args);
    if (looking && this.members[0]) this.members[0].face = {turn: 0, blink: 0, gape: 0};
    else if (this.members[0]) this.members[0].face = undefined;
    return speed;
  });
  const seen = compassed(t), game = await load('?try=humpbacks&seed=1');
  begin(game);
  game.run(6);
  assert.ok(seen.shown);
  looking = true;
  game.run(1);
  assert.ok(!seen.shown);
  looking = false;
  game.run(2);
  assert.ok(seen.shown);
});

test('the compass hides for the whole race', async t => {
  const compass = compassed(t), seen = treats(t), game = await load('?try=map&rainbow&seed=5');
  enjoy(game, seen, () => seen.live?.on);
  game.frame();
  while (seen.live.on && game.phase() === 'playing') {
    assert.ok(!compass.shown);
    game.frame();
  }
});

test('places found are saved when the dive stops, and are still on the map after a reload', async t => {
  const game = await load('?seed=5');
  begin(game);
  game.run(8);
  assert.equal(places(), null, 'nothing is written in the middle of a dive');
  game.get('pause').onclick();
  assert.ok(places().includes('start') && places().includes('shelf/0/0'));
  assert.match(game.get('map').attributes['aria-label'], /You’ve found \d places/);
  const again = await load('', {turtleTidePlaces: '["deep/0/1","start"]'});
  begin(again);
  again.run(2);
  again.get('pause').onclick();
  assert.ok(places().includes('deep/0/1'));
});

test('damaged, blocked or full storage still gives a map', async () => {
  for (const saved of [null, {turtleTidePlaces: '{'}, {turtleTidePlaces: '[1,null,"bank/99/0/0","channel/99999999"]'}]) {
    const game = await load('', saved);
    begin(game);
    game.run(3);
    game.get('pause').onclick();
    assert.equal(game.phase(), 'paused');
    assert.match(game.get('map').attributes['aria-label'], /You’ve found [1-4] places?\./);
  }
});

test('the map is drawn again when a phone is turned round, once the canvas has its new size', async t => {
  const game = await load('?seed=5'), order = [];
  begin(game);
  game.run(3);
  globalThis.sized = (width, height) => order.push(width+','+height);
  globalThis.mapped = () => order.push('map');
  t.after(() => { delete globalThis.sized; delete globalThis.mapped; });
  game.get('pause').onclick();
  game.turn(844, 390);
  game.turn(390, 844);
  assert.deepEqual(order, ['map', '844,390', 'map', '390,844', 'map']);
});

test('trying the map starts far out with places found, and changes nothing that’s saved', async () => {
  const saved = {turtleTideBest: '7', turtleTideDives: '[7]', turtleTidePractice: '3', turtleTidePlaces: '["start"]', turtleTideMusic: 'true'};
  for (const which of ['map', 'places']) {
    const game = await load('?try='+which+'&seed=5', saved);
    begin(game);
    game.run(20);
    game.get('music').onclick();
    game.get('pause').onclick();
    assert.match(game.get('map').attributes['aria-label'], /shallows are [45]\d\d metres away.*found \d+ places/);
    game.get('finish').onclick();
    for (const [key, value] of Object.entries(saved)) assert.equal(localStorage.getItem(key), value, key);
  }
});

// A meeting with the divers, followed as the real game plays it.
function friends(t) {
  const seen = {live: null, body: null, air: null, group: null, race: null};
  for (const [type, run] of [[Meeting, (m, [body, now]) => { seen.live = m; seen.body = body; seen.now = now; }], [Air, a => { seen.air = a; }],
    [Encounters, e => { seen.group = e.current; }], [Race, r => { seen.race = r; }]]) {
    const {advance} = type.prototype;
    type.prototype.advance = function(...args) { const out = advance.apply(this, args); run(this, args); return out; };
    t.after(() => { type.prototype.advance = advance; });
  }
  return seen;
}

test('the link for trying the divers brings a whole meeting, with its question, and nothing else comes', async t => {
  const seen = friends(t), said = new Set();
  let up = '';
  let guests;
  globalThis.written = (...args) => { up = args[7]; };
  globalThis.lived = (...args) => { guests = args[3].friends; };
  t.after(() => { delete globalThis.written; delete globalThis.lived; });
  for (const seed of [3, 4, 5]) {
    const game = await load(`?try=hello&seed=${seed}`), states = [];
    begin(game);
    let time = 0;
    for (; time < 60 && seen.live?.state !== 'leaving'; time += .05) {
      const {live, body} = seen;
      if (live && states.at(-1) !== live.state) states.push(live.state);
      if (live?.state === 'greeting') {
        // Steer by hand: the keys here can't be let go.
        const r = from(body, live.hand);
        body.heading += Math.max(-.05, Math.min(.05, Math.atan2(r.side, r.ahead)));
        body.depth += Math.max(-.05, Math.min(.05, r.down));
      }
      if (live?.on && live.age > .2) {
        if (hint(game)) said.add(hint(game));
        assert.ok(!seen.group && !seen.race.busy && !seen.air.warning);
        assert.ok(live.state === 'greeting' || !/weird|friendly/.test(hint(game)) || live.age < 1.5);
      }
      game.frame();
      if (seen.live) assert.equal(guests, seen.live.people); // So the reef's own divers and fish leave them room.
      // The question is never by the turtle, where it would hide the divers. On a phone held
      // sideways it goes on the same side as the hand.
      if (/weird|friendly/.test(hint(game))) assert.equal(up, live.side < 0 ? 'left' : 'right');
      else assert.equal(up, '');
    }
    assert.deepEqual(states.filter(Boolean), ['coming', 'greeting', 'nuzzling', 'together', 'goodbye'], `seed ${seed}`);
    seen.live = null;
  }
  assert.ok([...said].some(s => /weird/.test(s)));
});

test('low oxygen ends a meeting in one frame and clears its question', async t => {
  const seen = friends(t), game = await load('?try=hello&seed=3');
  begin(game);
  for (let i = 0; i < 1200 && !(seen.live?.state === 'greeting' && hint(game)); i++) game.frame();
  assert.match(hint(game), /weird/);
  while (!seen.air.warning) seen.air.advance(-1);
  game.frame();
  assert.deepEqual([seen.live.state, seen.live.on, hint(game)], ['leaving', false, '']);
  assert.match(game.get('notice').textContent, /Swim up/);
});

test('a pause holds a meeting still, a replay starts without one, and a new player learns to fish first', async t => {
  const seen = friends(t), game = await load('?try=hello&seed=3');
  begin(game);
  for (let i = 0; i < 1200 && seen.live?.state !== 'greeting'; i++) game.frame();
  game.run(.5);
  const {live} = seen, {age} = live, at = live.people.map(p => [p.x, p.z]);
  game.get('pause').onclick();
  game.run(10);
  assert.deepEqual([live.age, live.people.map(p => [p.x, p.z])], [age, at]);
  begin(game);
  game.run(.2);
  assert.ok(seen.live === live && live.age > age && live.age < age+.5);
  game.get('pause').onclick();
  game.get('finish').onclick();
  begin(game);
  game.run(.2);
  assert.ok(seen.live !== live && seen.live.state === '');
  const fresh = await load('?seed=3');
  begin(fresh);
  while (fresh.phase() === 'playing' && fresh.get('score').value < guiding.enough) { fresh.frame(); assert.equal(seen.now.quiet && seen.live.state === 'coming', false); }
});

// A family of humpbacks, with the turtle brought beside the mother's face by hand.
function whales(t) {
  const seen = {live: null, body: null, up: '', posed: null, looks: 0};
  const {pace} = Faraway.prototype;
  Faraway.prototype.pace = function(...args) { seen.live = this; seen.body = args[0]; return pace.apply(this, args); };
  globalThis.written = (...args) => { seen.up = args[7]; };
  t.after(() => { Faraway.prototype.pace = pace; delete globalThis.written; });
  seen.beside = side => {
    const [m] = seen.live.members, {body} = seen;
    const sin = Math.sin(m.yaw), cos = Math.cos(m.yaw);
    Object.assign(body, {x: m.x+sin+side*2.6*cos, z: m.z-cos+side*2.6*sin, depth: m.depth+.4, heading: m.yaw, yaw: m.yaw});
  };
  // Well behind her, and a little to the side, going her way.
  seen.behind = () => {
    const [m] = seen.live.members, sin = Math.sin(m.yaw), cos = Math.cos(m.yaw);
    Object.assign(seen.body, {x: m.x-19*sin+4*cos, z: m.z+19*cos+4*sin, depth: m.depth, heading: m.yaw, yaw: m.yaw});
  };
  return seen;
}
const calls = game => /to the whale/.test(hint(game));

test('words lead to a humpback in the corner away from it, stop once it has something to watch, and come until there have been three whole looks', async t => {
  const seen = whales(t), saved = {};
  for (let dive = 1; dive <= 4; dive++) {
    const game = await load('?try=humpbacks&seed=1&alongside=1', saved);
    begin(game);
    let said = 0;
    for (let i = 0; i < 100 && !seen.live?.members[0]?.clear; i++) game.frame();
    for (let i = 0; i < 100; i++) {
      seen.behind();
      game.frame();
      if (!calls(game)) continue;
      said++;
      assert.equal(seen.up, seen.live.friend.corner);
    }
    assert.equal(said > 10, dive < 4, `dive ${dive}`);
    let waved = 0;
    for (let i = 0; i < 900 && waved < .9; i++) {
      game.frame();
      waved = Math.max(waved, seen.live.friend.wave);
      if (seen.live.members.some(m => m.face)) assert.ok(!calls(game));
    }
    assert.ok(waved >= .9);
    // A link for trying something saves nothing, so the count is given to the next dive here.
    assert.equal(localStorage.getItem('turtleTideFaces'), saved.turtleTideFaces ?? null);
    saved.turtleTideFaces = String(Math.min(3, dive));
  }
});

test('low oxygen clears the words about a whale in one frame, and a look cut short doesn’t count', async t => {
  const seen = whales(t), air = friends(t), game = await load('?try=humpbacks&seed=1&alongside=1');
  begin(game);
  for (let i = 0; i < 200 && !calls(game); i++) {
    if (seen.live?.members[0]?.clear) seen.behind();
    game.frame();
  }
  assert.ok(calls(game));
  while (!air.air.warning) air.air.advance(-1);
  game.frame();
  assert.equal(hint(game), '');
  assert.match(game.get('notice').textContent, /Swim up/);
  const again = await load('?try=humpbacks&seed=1&alongside=1');
  begin(again);
  for (let i = 0; i < 700 && !(seen.live?.friend.wave > .9); i++) again.frame();
  const [mother] = seen.live.members, place = () => { const {x, z, depth} = seen.body; return [x, z, depth]; };
  assert.ok(seen.live.friend.wave > .9 && mother.face && !again.get('onward').hidden);
  // A pause in the middle holds the wave and the turtle still, and the visit goes on afterwards.
  again.get('pause').onclick();
  const {wave} = seen.live.friend, face = {...mother.face}, stood = place();
  again.run(5);
  assert.deepEqual([seen.live.friend.wave, mother.face, place()], [wave, face, stood]);
  begin(again);
  again.frame();
  assert.ok(seen.live.friend.touring && mother.face);
  while (!air.air.warning) air.air.advance(-1);
  again.frame();
  assert.ok(!seen.live.friend.touring && again.get('onward').hidden && seen.body.speed > 3);
  again.run(2);
  assert.ok(!mother.face && seen.live.friend.wave < .01);
  assert.equal(localStorage.getItem('turtleTideFaces'), null);
});

test('nothing else comes in the whole of a visit to the whales, which uses up no oxygen or energy, and a race ends it', async t => {
  const seen = whales(t), race = racing(t), air = friends(t), {advance} = Pod.prototype;
  let pods;
  Pod.prototype.advance = function(body, options, ...rest) { pods = options; return advance.call(this, body, options, ...rest); };
  t.after(() => { Pod.prototype.advance = advance; });
  const game = await load('?rainbow&try=humpbacks&seed=1&alongside=1');
  begin(game);
  for (let i = 0; i < 60 && !seen.live?.friend.touring; i++) game.frame();
  const {level} = air.air, met = new Set();
  assert.ok(!game.get('onward').hidden && level > 80);
  let frames = 0;
  while (seen.live.friend.touring && frames++ < 1500) {
    assert.ok(!race.told.alone && pods.other && !race.live.busy && !air.group && !calls(game));
    const {whale} = seen.live.friend;
    if (whale.face) met.add(whale.role);
    assert.ok(Math.abs(air.air.level-level) < .1);
    game.frame();
  }
  assert.ok(met.size === 3 && game.get('onward').hidden && game.phase() === 'playing', `${[...met]}`);
  const again = await load('?try=humpbacks&seed=1&alongside=1');
  begin(again);
  for (let i = 0; i < 400 && !seen.live?.members[0]?.face; i++) again.frame();
  assert.ok(seen.live.friend.touring && seen.body.speed < 3);
  const {busy} = Object.getOwnPropertyDescriptors(Race.prototype);
  t.after(() => { Object.defineProperty(Race.prototype, 'busy', busy); });
  Object.defineProperty(Race.prototype, 'busy', {configurable: true, get: () => true});
  again.run(1);
  assert.ok(!seen.live.friend.touring && !seen.live.members[0].face && seen.body.speed > 3);
});

for (const due of ['race', 'rides', 'challenge']) test(`with whales in the distance no ${{race: 'rainbow fish', rides: 'ring', challenge: 'challenge'}[due]} can start on the way to them or during the visit, and one can afterwards`, async t => {
  const seen = whales(t), all = {}, told = {};
  for (const [name, type] of [['race', Race], ['rides', Rides], ['challenge', Challenges]]) {
    const {advance} = type.prototype;
    type.prototype.advance = function(...args) {
      all[name] = this;
      const {alone, quiet} = args[name === 'rides' ? 1 : 2];
      told[name] = alone ?? quiet;
      return advance.apply(this, args);
    };
    t.after(() => { type.prototype.advance = advance; });
  }
  // Only the one that's asked about can come.
  const wait = seconds => { for (const [name, a] of Object.entries(all)) a.wait = name === due ? seconds : 60; };
  const game = await load('?try=humpbacks&seed=3', {...seasoned});
  begin(game);
  for (let i = 0; i < 1200 && seen.live?.kind !== 'humpbacks'; i++) {
    game.frame();
    wait(60);
  }
  wait(0);
  let far = 0, visited = false;
  for (let i = 0; i < 1000 && !(visited && !seen.live.friend.touring); i++) {
    const {body} = seen, [m] = seen.live.members;
    if (!seen.live.friend.touring) Object.assign(body, {heading: Math.atan2(m.x-body.x, body.z-m.z), depth: Math.max(2, body.depth+Math.sign(m.depth-body.depth)*.05)});
    if (seen.live.near > 25) far++;
    if (seen.live.friend.touring && seen.live.friend.whale.face) { visited = true; game.press('Enter'); }
    game.frame();
    assert.ok(!told[due] && !all.race.floating && !all.rides.ring && !all.challenge.now, `${seen.live.near} m from the whales`);
  }
  assert.ok(visited && far > 60, `${visited} ${far}`);
  for (let i = 0; i < 600 && !told[due]; i++) game.frame();
  assert.ok(told[due]);
});

test('steering does nothing in a visit to the whales, and “Swim on”, Enter and Space each give it back for good', async t => {
  const path = async held => {
    const seen = whales(t), game = await load('?try=humpbacks&seed=1&alongside=1');
    begin(game);
    for (let i = 0; i < 60 && !seen.live?.friend.touring; i++) game.frame();
    assert.ok(seen.live.friend.touring);
    if (held) game.press(held);
    game.run(8);
    return {seen, game, at: [seen.body.x, seen.body.z, seen.body.depth, seen.body.heading]};
  };
  const {at} = await path();
  for (const [key, ends] of [['ArrowRight', game => game.get('onward').onclick()], ['ArrowUp', game => game.press('Enter')], ['ArrowLeft', game => game.press(' ')]]) {
    const {seen, game, at: now} = await path(key);
    assert.deepEqual(now, at, key);
    ends(game);
    game.frame();
    assert.ok(!seen.live.friend.touring && game.get('onward').hidden && game.phase() === 'playing');
    const {heading, depth} = seen.body;
    game.run(3);
    if (key === 'ArrowUp') assert.ok(seen.body.depth !== depth);
    else assert.ok((seen.body.heading-heading)*(key === 'ArrowRight' ? 1 : -1) > .5, key);
    // Back among them.
    seen.beside(1);
    game.run(4);
    assert.ok(!seen.live.friend.touring && !seen.live.friend.with && !calls(game));
  }
});

test('in a visit to a whale shark the compass hides, nothing else comes and no oxygen is used, and low oxygen or “Swim on” gives the turtle its speed back', async t => {
  const others = friends(t), homed = compassed(t), seen = {}, {pace} = Harmless.prototype;
  Harmless.prototype.pace = function(...args) { seen.gentle = this; return seen.speed = pace.apply(this, args); };
  t.after(() => { Harmless.prototype.pace = pace; });
  for (const presses of [false, true]) {
    delete seen.gentle;
    const game = await load('?try=whaleshark&seed=1&rainbow');
    begin(game);
    assert.ok(game.get('onward').hidden);
    let looked = 0, air, asked = false;
    for (let i = 0; i < 900 && looked < 80; i++) {
      game.frame();
      asked ||= game.get('hint').textContent.includes('whale shark');
      if (!seen.gentle?.gazing) continue;
      looked++;
      air ??= others.air.level;
      assert.ok(looked < 3 || !homed.shown && !game.get('onward').hidden);
      assert.ok(!others.group && !others.race.busy && others.air.level >= air);
    }
    assert.ok(asked && looked === 80, `${asked} ${looked}`);
    assert.match(game.get('news').textContent, /visiting the whale shark/);
    if (presses) game.press('Enter');
    else while (!others.air.warning) others.air.advance(-1);
    game.run(presses ? 2 : .1);
    assert.ok(seen.speed > 3 && !seen.gentle.gazing && game.get('onward').hidden);
  }
});

test('a visit to the submarine or a whale shark says what it is, and a whole one is counted', async t => {
  const seen = {}, {pace} = Harmless.prototype;
  Harmless.prototype.pace = function(...args) { seen.gentle = this; Object.assign(seen, args[2]); return pace.apply(this, args); };
  t.after(() => { Harmless.prototype.pace = pace; });
  for (const [link, name, key, count] of [['submarine', 'submarine', 'submarine', 'hellos'], ['whaleshark', 'whale shark', 'whale', 'giants']]) {
    delete seen.gentle;
    const game = await load(`?try=${link}&seed=1&rainbow`);
    begin(game);
    let asked = false, i = 0;
    const visit = () => { for (i = 0; i < 1600 && !seen.gentle?.gazing; i++) { game.frame(); asked ||= game.get('hint').textContent.includes(name); } };
    visit();
    game.frame();
    assert.ok(asked && !seen[count] && seen.gentle[key].gazing && !game.get('onward').hidden);
    assert.match(game.get('news').textContent, RegExp(`visiting the ${name}`));
    for (i = 0; i < 1000 && seen.gentle.gazing; i++) game.frame();
    game.frame(); // The next step is told the new count.
    assert.ok(game.get('onward').hidden);
    assert.equal(seen[count], 1);
  }
});

test('no challenge can start on the way to a whale shark, and one can once it has been left behind', async t => {
  const told = {}, {advance} = Challenges.prototype, {pace} = Harmless.prototype;
  Challenges.prototype.advance = function(...args) { this.wait = 0; told.alone = args[2].alone; return advance.apply(this, args); };
  Harmless.prototype.pace = function(body, speed, conditions) { Object.assign(told, {gentle: this, body}); return pace.call(this, body, speed, {...conditions, ready: false}); };
  t.after(() => { Challenges.prototype.advance = advance; Harmless.prototype.pace = pace; });
  const game = await load('?try=whaleshark&seed=1', {...seasoned});
  begin(game);
  // Keep it this far ahead, and then as far behind.
  const keep = (ahead, seconds) => {
    let could = 0;
    for (let i = 0; i < seconds*20; i++) {
      const m = told.gentle?.whale.shark;
      if (m) Object.assign(told.body, {x: m.x-ahead*Math.sin(m.yaw), z: m.z+ahead*Math.cos(m.yaw), heading: m.yaw, yaw: m.yaw, depth: 3});
      game.frame();
      if (m && i > 5*20 && told.alone) could++;
    }
    return could;
  };
  assert.equal(keep(30, 12), 0);
  assert.ok(keep(-30, 9));
});

test('each harmless animal is drawn, moves the turtle aside, holds everything else back and goes for a danger', async t => {
  const seen = {}, drawn = {};
  for (const [name, type] of [['near', Encounters], ['gentle', Harmless], ['far', Faraway]]) {
    const {advance} = type.prototype;
    type.prototype.advance = function(...args) {
      Object.assign(seen, {[name]: this, [name+'Told']: args.at(-1)});
      if (name === 'gentle') [seen.body, seen.waits] = [args[0], seen.waits || !args[1].quiet];
      return advance.apply(this, args);
    };
    t.after(() => { type.prototype.advance = advance; });
  }
  globalThis.drawn = (name, [m]) => { drawn[name] = m; };
  t.after(() => { delete globalThis.drawn; });
  for (const [name, key] of [['nurse', 'nurse'], ['whaleshark', 'whale'], ['sunfish', 'sunfish'], ['submarine', 'submarine']]) {
    delete seen.gentle;
    const game = await load(`?try=${name}&seed=1`);
    begin(game);
    for (let i = 0; i < 400 && !(seen.gentle?.[key].members[0]?.clear > .9); i++) game.frame();
    const [m] = seen.gentle[key].members;
    assert.equal(drawn[name], m);
    if (name === 'whaleshark') assert.equal(drawn.trevally, seen.gentle.whale.fish[0]);
    // Put the turtle right against its side.
    const beside = () => Object.assign(seen.body, {x: m.x+1.2*Math.cos(m.yaw), z: m.z+1.2*Math.sin(m.yaw), depth: m.depth, heading: m.yaw, yaw: m.yaw});
    beside();
    game.frame();
    const gap = () => Math.min(...seen.gentle.touching().flat().map(p => Math.hypot(p.x-seen.body.x, p.z-seen.body.z, p.depth-seen.body.depth)-p.radius));
    game.run(.5);
    assert.ok(gap() > .4, `${name}: ${gap().toFixed(2)} m`);
    for (let i = 0; i < 20; i++) { game.frame(); assert.ok(seen.near.hold, `${name} holds the rest back`); }
    assert.equal(!!seen.farTold.sharks, name === 'sunfish' || name === 'submarine');
    seen.near.white = true;
    game.frame();
    assert.equal(seen.near.friend, name === 'nurse' || name === 'whaleshark');
    seen.waits = false;
    // A shark comes, from water with room for one.
    seen.near.current = seen.near.plan('shark', {...swimmer(), x: -220, z: -580, heading: 2, yaw: 2, depth: 6}, 1);
    assert.ok(seen.near.current, name);
    game.frame();
    assert.ok(m.leaving && seen.waits, `${name} goes`);
  }
});

// Follow the wall of jellyfish. `seen.at` is told about the turtle before each step.
function crowds(t) {
  const seen = {heard: [], showed: []}, {advance} = JellyWall.prototype, {advance: meet} = Encounters.prototype;
  JellyWall.prototype.advance = function(body, given, on) {
    Object.assign(seen, {wall: this, body, given});
    seen.at?.(body, this);
    return advance.call(this, body, given, on);
  };
  Encounters.prototype.advance = function(...args) { seen.near = this; return meet.apply(this, args); };
  globalThis.heard = name => seen.heard.push(name);
  globalThis.showed = name => seen.showed.push(name);
  globalThis.crowded = wall => { seen.drawn = wall; };
  t.after(() => { delete globalThis.heard; delete globalThis.showed; delete globalThis.crowded; });
  // Go on until there's a wall, and its first ones have been seen.
  seen.find = game => {
    for (let i = 0; i < 400 && !seen.wall?.words; i++) game.frame();
    assert.ok(seen.wall.busy && seen.wall.words);
  };
  // Put the turtle against one that stings, which has been in view.
  seen.sting = () => {
    const m = seen.wall.stinging.find(m => m.scale);
    m.seen = 4;
    seen.at = body => { m.seen = 4; Object.assign(body, {x: m.x, z: m.z+.6, depth: m.depth+.2}); };
  };
  return seen;
}
const stored = key => Number(localStorage.getItem(key) ?? 0);

test('the link for a wall of jellyfish brings one with its words, no warning yet and nothing else', async t => {
  const seen = crowds(t);
  for (const seed of [1, 2, 3]) {
    const game = await load(`?try=wall&seed=${seed}`), signs = [];
    globalThis.signed = (...args) => signs.push(args);
    t.after(() => { delete globalThis.signed; });
    begin(game);
    seen.find(game);
    game.run(.2);
    assert.equal(hint(game), crowdWords);
    assert.equal(game.get('hint').dataset.from, 'wall');
    assert.equal(seen.drawn, seen.wall);
    assert.ok(seen.near.hold && !seen.near.current);
    assert.deepEqual(seen.wall.group.members, []);
    game.run(timing.arrive+reading(crowdWords));
    assert.ok(seen.wall.taught);
    delete seen.wall;
  }
});

test('eating a pale jellyfish gives a little energy and its own sound, but no fish', async t => {
  const seen = crowds(t), game = await load('?try=wall&seed=2&energy=30');
  begin(game);
  seen.find(game);
  const energy = game.energy(), score = game.get('score').value, m = seen.wall.tasty[0];
  seen.wall.stinging = seen.wall.stinging.filter(s => Math.hypot(s.x-m.x, s.z-m.z) > 14);
  seen.at = body => Object.assign(body, {x: m.x, z: m.z+.5, depth: m.depth});
  seen.heard.length = 0;
  game.frame();
  seen.at = null;
  game.run(.5);
  assert.equal(seen.heard.filter(name => name === 'slurp').length, 1);
  assert.ok(!seen.heard.includes('fish'));
  assert.equal(seen.showed.filter(name => name === 'swallowed').length, 1);
  assert.ok(game.energy() > energy && game.energy() <= energy+3, `${energy} to ${game.energy()}`);
  assert.equal(game.get('score').value, score);
  assert.equal(game.phase(), 'playing');
});

test('one in a wall that stings ends the dive once with its own words, and a replay starts afresh', async t => {
  const seen = crowds(t), game = await load('?try=wall&seed=2');
  begin(game);
  seen.find(game);
  seen.sting();
  game.run(1.3);
  assert.equal(game.phase(), 'met');
  assert.equal(game.get('h1').textContent, 'Oops, a jellyfish!');
  assert.match(game.get('info').textContent, /pale/);
  const {wall} = seen, {age} = wall, count = wall.stinging.length;
  game.run(5);
  // The rest drift on while the turtle swims away, then hold still.
  assert.ok(wall.age > age+1 && wall.age < age+2.5 && wall.stinging.length === count);
  seen.at = null;
  begin(game);
  game.run(.2);
  assert.equal(game.phase(), 'playing');
  assert.ok(seen.wall !== wall && !seen.wall.busy && hint(game) !== crowdWords);
});

test('a pause, the end of a dive and a break all work in the middle of a wall', async t => {
  const seen = crowds(t), game = await load('?try=wall&seed=2');
  begin(game);
  seen.find(game);
  game.run(2);
  game.get('pause').onclick();
  const {wall} = seen, {age} = wall, [m] = wall.stinging, {x} = m;
  game.run(20);
  assert.deepEqual([wall.age, m.x], [age, x]);
  begin(game);
  game.run(.1);
  assert.ok(seen.wall === wall && wall.age > age && wall.age < age+.5);
  game.get('pause').onclick();
  game.get('finish').onclick();
  assert.equal(game.phase(), 'finished');
  begin(game);
  delete seen.wall;
  seen.find(game);
  game.skip(600_000);
  game.frame();
  assert.equal(game.phase(), 'break');
  const last = seen.wall, at = last.age;
  game.run(10);
  assert.equal(last.age, at);
  game.skip(60_000);
  game.frame();
  begin(game);
  game.run(.1);
  assert.ok(seen.wall !== last && !seen.wall.busy);
});

test('its words are counted once for each wall, over any number of dives, and stop after the first few', async t => {
  const seen = crowds(t), saved = {turtleTidePractice: '99', turtleTideDives: '[5]', turtleTideBest: '5'};
  const place = (body, wall) => {
    if (!wall.busy && !seen.tried) seen.tried = wall.begin(Object.assign(body, {x: -220, z: -580, heading: 2, yaw: 2, depth: 6}));
  };
  const visit = async count => {
    Object.assign(seen, {tried: false, at: null, wall: null});
    const game = await load('?seed=4', {...saved, turtleTideWalls: String(count)});
    begin(game);
    game.run(1);
    seen.at = place;
    let said = 0;
    for (let i = 0; i < 260; i++) { game.frame(); said += hint(game) === crowdWords; }
    assert.ok(seen.tried);
    return {said, count: stored('turtleTideWalls')};
  };
  for (let count = 0; count < crowding.lessons; count++) {
    const after = await visit(count);
    assert.ok(after.said*.05 > timing.arrive+reading(crowdWords), `${after.said*.05} s`);
    assert.equal(after.count, count+1);
  }
  assert.deepEqual(await visit(crowding.lessons), {said: 0, count: crowding.lessons});
});

test('a low oxygen warning clears the words about a wall', async t => {
  const seen = crowds(t), game = await load('?try=wall&seed=2');
  begin(game);
  seen.find(game);
  game.run(.2);
  assert.equal(hint(game), crowdWords);
  const {advance} = Air.prototype;
  let air;
  Air.prototype.advance = function(...args) { air = this; return advance.apply(this, args); };
  game.frame();
  while (!air.warning) air.advance(-1);
  game.run(1);
  assert.ok(seen.given.urgent);
  assert.equal(hint(game), '');
  assert.ok(seen.wall.busy);
});

test('it works in the same way with reduced motion', async t => {
  const seen = crowds(t);
  globalThis.reduced = true;
  t.after(() => { delete globalThis.reduced; });
  const game = await load('?try=wall&seed=2');
  begin(game);
  seen.find(game);
  game.run(.3);
  assert.equal(hint(game), crowdWords);
  seen.sting();
  game.run(1.3);
  assert.equal(game.phase(), 'met');
});

// Everything about the dive, as the real game has it.
function diving(t) {
  const seen = {};
  for (const [type, run] of [[Shoal, (s, [body, time]) => Object.assign(seen, {shoal: s, body, time})], [Air, a => { seen.air = a; }],
    [Energy, e => { seen.energy = e; }], [Encounters, e => { seen.group = e; }]]) {
    const {advance} = type.prototype;
    type.prototype.advance = function(...args) { run(this, args); return advance.apply(this, args); };
  }
  seen.now = () => ({x: seen.body.x, z: seen.body.z, depth: seen.body.depth, heading: seen.body.heading, air: seen.air.level, energy: seen.energy.level,
    score: seen.shoal.collected.size, lasted: seen.group.clock});
  return seen;
}
const kept = () => parse(localStorage.getItem(saving.key));
const listed = () => JSON.parse(localStorage.getItem('turtleTideDives') ?? '[]');
const heading = game => game.get('h1').textContent;
const day = 86_400_000;

test('a dive closed on one day opens on another in the same place, with the same score, oxygen and energy', async t => {
  const seen = diving(t), game = await load();
  begin(game);
  game.run(9);
  game.get('pause').onclick();
  const then = seen.now();
  assert.ok(then.score > 2 && then.lasted > 8);
  const again = await load('', localStorage, day);
  assert.equal(again.phase(), 'ready');
  assert.equal(heading(again), 'Welcome back!');
  assert.deepEqual(listed(), [], 'it hasn’t ended, so it isn’t in the list');
  again.run(2);
  again.get('play').onclick();
  const steps = [];
  globalThis.heard = name => steps.push(name);
  t.after(() => { delete globalThis.heard; });
  assert.equal(again.phase(), 'countdown');
  while (again.phase() === 'countdown') again.frame();
  assert.ok(!steps.includes('plunge'), 'it carries on under the water');
  again.run(.2);
  const now = seen.now();
  for (const name of ['score', 'energy', 'air']) assert.ok(Math.abs(now[name]-then[name]) < .2, name);
  assert.ok(Math.hypot(now.x-then.x, now.z-then.z, now.depth-then.depth) < 1);
  again.run(8);
  again.get('pause').onclick();
  again.get('finish').onclick();
  assert.deepEqual([listed(), kept()], [[seen.shoal.collected.size], null]);
  assert.match(again.get('result').textContent, /New best!/);
  const after = await load('', localStorage, 2*day);
  assert.equal(heading(after), 'Turtle Tide');
});

test('a sudden close loses a few seconds at most, and never a fish or a place on the map', async t => {
  const seen = diving(t), game = await load();
  begin(game);
  game.run(8.3);
  const then = seen.now();
  assert.equal(kept().score, then.score);
  assert.ok(then.lasted-kept().lasted <= saving.every+.1);
  assert.ok(places().includes('start'));
  const again = await load('', localStorage, 30_000);
  assert.equal(heading(again), 'Welcome back!');
  assert.deepEqual(listed(), []);
  // The seconds away weren't spent playing.
  begin(again);
  assert.match(again.get('clock').textContent, /^9:5\d$/);
});

test('New dive asks first, a double tap doesn’t answer it, and the old fish still count', async t => {
  const seen = diving(t), game = await load();
  begin(game);
  game.run(9);
  game.get('pause').onclick();
  const {score} = seen.now(), again = await load('', localStorage, day), button = again.get('finish');
  button.onclick();
  assert.match(again.get('welcome').innerHTML, /New dive\?/);
  button.onclick();
  assert.ok(again.phase() === 'ready' && kept());
  again.press('Escape');
  assert.equal(again.get('welcome').innerHTML, 'Carry on with your dive?');
  button.onclick();
  again.run(1);
  button.onclick();
  assert.equal(again.phase(), 'countdown');
  assert.deepEqual([listed(), kept()], [[score], null]);
  // Going back from the countdown finds the plain start screen.
  again.get('pause').onclick();
  assert.equal(heading(again), 'Turtle Tide');
  begin(again);
  again.run(1);
  assert.ok(seen.now().score < score && seen.body.z > -10);
  assert.notEqual(kept().score, score);
});

test('a countdown that’s stopped still offers the same dive', async t => {
  const seen = diving(t), game = await load();
  begin(game);
  game.run(7);
  game.get('pause').onclick();
  const then = seen.now(), again = await load('', localStorage, day);
  again.press('ArrowUp');
  again.run(1);
  again.get('pause').onclick();
  assert.equal(heading(again), 'Welcome back!');
  begin(again);
  again.run(.2);
  assert.equal(seen.now().score, then.score);
});

test('after the break the same dive carries on, quietly, and it counts once when it ends', async t => {
  const seen = diving(t), game = await load();
  begin(game);
  game.run(9);
  const then = seen.now(), {group} = seen;
  game.skip(600_000);
  game.frame();
  assert.equal(game.phase(), 'break');
  assert.deepEqual(listed(), []);
  game.get('play').onclick();
  assert.equal(game.phase(), 'break');
  game.skip(60_000);
  game.frame();
  assert.equal(game.phase(), 'rested');
  assert.equal(game.get('play').firstChild.textContent, 'Carry on ');
  begin(game);
  game.run(.2);
  assert.equal(seen.group, group);
  assert.equal(seen.now().score, then.score);
  assert.ok(Math.abs(seen.body.heading-then.heading) < .01);
  assert.ok(Math.hypot(seen.body.x-then.x, seen.body.z-then.z) < 1);
  assert.ok(Math.abs(seen.now().lasted-then.lasted) < .3);
  assert.match(game.get('clock').textContent, /^(10:00|9:59)$/);
  for (let i = 0; i < 20*20 && game.phase() === 'playing'; i++) {
    game.frame();
    assert.equal(seen.group.current, null);
  }
  game.get('pause').onclick();
  game.get('finish').onclick();
  assert.deepEqual(listed(), [seen.shoal.collected.size]);
});

test('closing the page doesn’t skip the break, and the dive is still there after it', async t => {
  const seen = diving(t), game = await load();
  begin(game);
  game.run(6);
  game.skip(600_000);
  game.frame();
  const {score} = seen.now(), again = await load('', localStorage, 606_000+3000+20_000);
  assert.equal(again.phase(), 'break');
  again.get('play').onclick();
  assert.equal(again.phase(), 'break');
  again.skip(60_000);
  again.frame();
  assert.equal(again.phase(), 'rested');
  begin(again);
  again.run(.2);
  assert.equal(seen.now().score, score);
});

test('a dive that another page carries on with can’t be carried on with here, or counted twice', async t => {
  const first = await load();
  begin(first);
  first.run(9);
  first.get('pause').onclick();
  const second = await load('', localStorage, 20_000);
  begin(second);
  second.run(3);
  const theirs = kept();
  // Both pages share this storage. The first one's buttons still work on its own page.
  second.get('pause').onclick();
  first.get('finish').onclick();
  assert.equal(first.phase(), 'ready');
  assert.deepEqual(listed(), []);
  assert.equal(kept().id, theirs.id);
  second.get('finish').onclick();
  assert.equal(listed().length, 1);
  // It has ended by now, so the first tap in the other page shows that.
  first.get('play').onclick();
  assert.ok(first.phase() === 'ready' && heading(first) === 'Turtle Tide');
  first.get('play').onclick();
  assert.equal(first.phase(), 'countdown');
});

test('links for trying something never save a dive, bring one back or end one', async t => {
  diving(t);
  const game = await load();
  begin(game);
  game.run(7);
  game.get('pause').onclick();
  const saved = localStorage.getItem(saving.key), session = localStorage.getItem('turtleTideSession');
  for (const search of ['?try=reef', '?seed=5', '?tired', '?at=60', '?rainbow']) {
    const other = await load(search, localStorage, day);
    if (search !== '?tired' && search !== '?at=60') {
      assert.equal(heading(other), 'Turtle Tide', search);
      begin(other);
      other.run(6);
      other.get('pause').onclick();
      other.get('finish').onclick();
    } else other.run(3);
    assert.equal(localStorage.getItem(saving.key), saved, search);
    assert.equal(localStorage.getItem('turtleTideSession'), session, search);
  }
  assert.equal(heading(await load('', localStorage, day)), 'Welcome back!');
});

test('a damaged or old save, and blocked or full storage, all start and play normally', async t => {
  const full = {getItem: () => null, setItem() { throw Error('full'); }, removeItem() {}};
  for (const saved of [{[saving.key]: '{'}, {[saving.key]: '{"version":0}'}, {turtleTideSession: 'x'}, null, full]) {
    const seen = diving(t), game = await load('', saved);
    assert.equal(heading(game), 'Turtle Tide');
    begin(game);
    game.run(8);
    game.get('pause').onclick();
    begin(game);
    game.run(1);
    const {score} = seen.now();
    game.skip(600_000);
    game.frame();
    assert.equal(game.phase(), 'break');
    game.skip(60_000);
    game.frame();
    begin(game);
    game.run(.2);
    assert.equal(seen.now().score, score, 'the break keeps the dive for this visit');
    game.get('pause').onclick();
    game.get('finish').onclick();
    assert.equal(game.phase(), 'finished');
  }
});

test('oxygen that was nearly gone comes back with enough to reach the top', async t => {
  const seen = diving(t), game = await load();
  begin(game);
  game.run(3);
  game.get('pause').onclick();
  localStorage.setItem(saving.key, JSON.stringify({...kept(), air: 4}));
  const again = await load('', localStorage, day);
  begin(again);
  again.run(.2);
  assert.ok(seen.air.level > saving.air-.4 && !seen.air.warning);
});

// Watch the small challenges for as long as `seconds`, with the turtle steered by `drive`.
async function challenged(t, search, saved, seconds, drive) {
  const seen = {asked: [], done: 0, shown: 0, now: null};
  let subject = null, last = null, finished = false;
  t.after(() => { for (const name of ['carded', 'boxed', 'beside']) delete globalThis[name]; });
  globalThis.boxed = s => { subject = s; };
  const game = await load(search, saved);
  globalThis.carded = challenge => {
    seen.now = challenge;
    if (challenge.now && challenge.now !== last) seen.asked.push(challenge.now.kind);
    if (challenge.done && !finished) seen.done++;
    [last, finished] = [challenge.now, challenge.done];
    if (!challenge.shown) return;
    seen.shown++;
    assert.ok(!subject && !game.get('hint').textContent && !game.get('notice').textContent && game.get('aside').dataset.racing !== 'on');
    assert.ok(game.air() > 32 && !game.get('aside').dataset.warning);
    assert.ok(Number(localStorage.getItem('turtleTidePractice')) >= guiding.enough || search.includes('try=challenge'));
  };
  begin(game);
  for (let i = 0; i < seconds*20 && game.phase() === 'playing'; i++) {
    drive?.(game, i/20, seen);
    game.frame();
  }
  return {game, seen};
}
const practisedAlready = {turtleTidePractice: String(guiding.enough)};

test('a small challenge comes in an ordinary dive, and never with a box, a message, a race or little oxygen', async t => {
  let asked = 0, dives = 0, shown = 0;
  // It goes down again after each breath, and up for the next one in good time.
  const breathe = (game, time) => {
    const up = game.air() < 45;
    if (up !== breathe.up) {
      game.emit('keyup', {key: up ? 'ArrowUp' : 'ArrowDown'});
      if (up) game.press('ArrowDown');
    }
    breathe.up = up;
    if (!up) time%8 < .5 ? game.press('ArrowUp') : game.emit('keyup', {key: 'ArrowUp'});
  };
  for (let seed = 1; seed <= 8; seed++) {
    breathe.up = false;
    const {seen} = await challenged(t, `?seed=${seed}`, practisedAlready, 240, breathe);
    asked += seen.asked.length;
    shown += seen.shown/20;
    dives++;
  }
  t.diagnostic(`${asked} challenges in ${dives} dives of up to 4 minutes, on the screen for ${Math.round(shown)} s in all`);
  assert.ok(asked >= .75*dives && asked <= 4*dives, `${asked}`); // Usually a little more than one a dive.
});

test('a player who is still learning is never asked', async t => {
  const {seen} = await challenged(t, '?seed=2', {turtleTidePractice: '0'}, 60);
  assert.ok(practised() >= guiding.enough || !seen.asked.length);
});

test('doing a challenge gives three fish, and trying one saves nothing', async t => {
  const m = {}, far = {x: 0, z: 0};
  globalThis.beside = (swim, add) => add('stingray', m, {...far, depth: swim.depth});
  const {game, seen} = await challenged(t, '?try=challenge&seed=3', {}, 0);
  globalThis.beside = (swim, add) => {
    if (seen.now?.now && !seen.now.done) far.near = Math.max(4, (far.near ?? 14)-.3);
    Object.assign(far, {x: swim.x+(far.near ?? 14)*Math.sin(swim.heading), z: swim.z-(far.near ?? 14)*Math.cos(swim.heading)});
    add('stingray', m, {...far, depth: swim.depth});
  };
  let before = 0;
  for (let i = 0; i < 400 && !seen.done; i++) {
    before = Number(game.get('score').value) || 0;
    game.frame();
  }
  assert.equal(seen.asked[0], 'stingray');
  assert.equal(seen.done, 1);
  assert.ok(game.get('score').value >= before+3);
  assert.equal(localStorage.getItem('turtleTideBest'), null);
});

test('a challenge goes at once when a dangerous animal comes, and none starts while it is there', async t => {
  const m = {}, near = company(t, 'shark', 40);
  near.place = false;
  const {game, seen} = await challenged(t, '?try=challenge&seed=3', {}, 0);
  globalThis.beside = (swim, add) => add('stingray', m, {x: swim.x+13*Math.sin(swim.heading), z: swim.z-13*Math.cos(swim.heading), depth: swim.depth});
  for (let i = 0; i < 100 && !seen.now?.now; i++) game.frame();
  assert.ok(seen.now.now);
  near.place = true;
  game.run(.15);
  assert.ok(near.live.current && !seen.now.now && !seen.now.shown);
  for (let i = 0; i < 200 && near.live.current && game.phase() === 'playing'; i++) {
    game.frame();
    assert.ok(!near.live.current || !seen.now.now);
  }
});

test('trying a race starts it by itself, goes where it says without steering, and saves nothing', async () => {
  for (const [name, least] of [['wreckrace', 7], ['deeprace', 14], ['dolphinrace', 0]]) {
    const game = await load(`?try=${name}&seed=4`);
    game.get('play').onclick();
    let deepest = 0, began = Infinity;
    for (let t = 0; t < 42; t += .05) {
      game.frame();
      if (game.get('race').hidden === false) began = Math.min(began, t);
      deepest = Math.max(deepest, parseFloat(game.get('depth').value ?? game.get('depth').textContent) || 0);
    }
    assert.ok(began < 14, `${name}: ${began}`);
    assert.ok(deepest >= least, `${name}: ${deepest}`);
    assert.ok(Number(game.get('score').value) > 10, name);
    assert.equal(localStorage.getItem('turtleTideBest'), null);
    assert.equal(localStorage.getItem('turtleTideDive'), null);
  }
});

test('the book on the game screen pauses the dive, and closing it counts down and carries on', async () => {
  const game = await load();
  game.get('play').onclick();
  game.run(1);
  // Nothing during the countdown.
  globalThis.shown = null;
  game.get('book').opens();
  assert.equal(globalThis.shown, null);
  assert.equal(game.phase(), 'countdown');
  game.run(8);
  const air = game.air();
  game.get('book').opens();
  assert.equal(game.phase(), 'paused');
  assert.equal(globalThis.shown, 'book');
  assert.equal(game.get('main').hidden, true); // The pause screen isn't behind it.
  game.run(5);
  assert.equal(game.air(), air);
  globalThis.shut();
  assert.equal(game.phase(), 'countdown');
  game.run(3.3);
  assert.equal(game.phase(), 'playing');
  assert.ok(Math.abs(game.air()-air) <= 1);
});

test('the book opened in the first dive under the waves doesn’t leave the turtle at the surface', async t => {
  const depths = [];
  for (const reads of [false, true]) {
    const seen = watch(t), game = await load('?seed=3');
    game.get('play').onclick();
    game.run(3.5);
    if (reads) {
      game.get('book').opens();
      assert.equal(game.phase(), 'paused');
      globalThis.shut();
      game.run(3.1);
    }
    game.run(5);
    depths.push(seen.body.depth);
  }
  assert.ok(depths[0] > 1 && Math.abs(depths[1]-depths[0]) < .3, depths.join());
});

test('closing the book as a race counts down shows and sounds each number once more at most', async t => {
  const counts = [];
  globalThis.heard = (name, number) => { if (name==='ready') counts.push(number); };
  t.after(() => { delete globalThis.heard; });
  const game = await load('?try=deeprace&seed=3');
  game.get('play').onclick();
  while (!counts.length) game.frame();
  game.run(.3);
  game.get('book').opens();
  globalThis.shut();
  while (game.phase()==='countdown') game.frame();
  counts.length = 0;
  game.run(3);
  assert.deepEqual(counts, [...new Set(counts)]);
  assert.ok(counts.length);
});

test('the book closes by itself when another page has carried on with the dive', async () => {
  const first = await load();
  begin(first);
  first.run(9);
  first.get('book').opens();
  first.emit('blur');
  const second = await load('', localStorage, 20_000);
  begin(second);
  second.run(1);
  second.get('pause').onclick();
  assert.ok(globalThis.shut);
  first.emit('focus');
  assert.equal(first.phase(), 'ready');
  assert.equal(globalThis.shut, null);
});

test('a pause ends a challenge, and it isn’t on the screen afterwards', async t => {
  globalThis.beside = (swim, add) => add('stingray', far, {x: swim.x+13*Math.sin(swim.heading), z: swim.z-13*Math.cos(swim.heading), depth: swim.depth});
  const far = {}, {game, seen} = await challenged(t, '?try=challenge&seed=3', {}, 0);
  for (let i = 0; i < 100 && !seen.now?.now; i++) game.frame();
  assert.ok(seen.now.now);
  game.get('pause').onclick();
  game.get('play').onclick();
  game.frame();
  assert.equal(game.phase(), 'playing');
  assert.ok(!seen.now.now && !seen.now.shown);
});

test('a whale that lands near the turtle rolls it over and fills the water with bubbles, and with reduced motion it does neither', async t => {
  const {advance: move} = Leap.prototype;
  t.after(() => { Leap.prototype.advance = move; delete globalThis.showed; delete globalThis.reduced; });
  for (const reduced of [false, true]) {
    const shown = [], leans = [], seen = {};
    Leap.prototype.advance = function(body, ...rest) {
      Object.assign(seen, {body, leap: this});
      return move.call(this, body, ...rest);
    };
    const game = await load('?try=leap&seed=3');
    Object.assign(globalThis, {reduced, showed: (name, ...args) => shown.push([name, ...args])});
    begin(game);
    for (let i = 0; i < 1200 && !(seen.leap?.leaps && !seen.leap.busy); i++) { game.frame(); leans.push(Math.abs(seen.body?.lean ?? 0)); }
    assert.equal(seen.leap.leaps, 1);
    assert.equal(Math.max(...leans) > 3, !reduced);
    assert.equal(Math.max(...leans) === 0, reduced);
    // Only the whale's own landing makes the big splash, and not the wave that comes after it.
    assert.equal(shown.filter(([name, m, kind]) => name === 'splash' && kind === 'whale').length, reduced ? 0 : 1);
    assert.equal(shown.some(([name]) => name === 'froth'), !reduced);
    assert.equal(game.phase(), 'playing');
  }
});

test('nothing dangerous starts while a whale leaps', async t => {
  const {advance: move} = Encounters.prototype, holds = [];
  let leaps = false;
  Object.defineProperty(Leap.prototype, 'busy', {get: () => leaps, configurable: true});
  Leap.prototype.advance = () => {};
  Encounters.prototype.advance = function(...args) {
    holds.push(this.hold);
    return move.apply(this, args);
  };
  t.after(() => { Encounters.prototype.advance = move; });
  const game = await load('?seed=3');
  begin(game);
  // It has its turn every so often, and gets none of them during a leap.
  game.run(20);
  assert.ok(holds.includes(false));
  leaps = true;
  holds.length = 0;
  game.run(20);
  assert.ok(holds.length > 2000 && !holds.includes(false));
});

// Watch the lesson that the game draws. Its last frame is `now`.
function taught(t) {
  const seen = {now: null, steps: [], helped: 0};
  globalThis.lessoned = lesson => {
    seen.now = lesson;
    if (lesson?.on && seen.steps.at(-1) !== lesson.step) seen.steps.push(lesson.step);
    if (lesson?.help) seen.helped++;
  };
  t.after(() => { delete globalThis.lessoned; });
  return seen;
}
const nobodyYet = {turtleTideLearnt: undefined, turtleTideJoined: undefined, turtleTideCoached: undefined, turtleTideMapped: undefined}, learnt = () => localStorage.getItem('turtleTideLearnt');

test('a new player gets the lesson by themselves, once, and it holds back the guide', async t => {
  const seen = taught(t), guided = lesson(t), game = await load('', nobodyYet);
  assert.equal(learnt(), '0');
  begin(game);
  game.run(8);
  assert.ok(seen.now.on && seen.now.help && guided.ways.every(way => !way));
  game.press('ArrowRight');
  while (seen.now.on && game.phase() === 'playing') game.frame();
  assert.equal(game.phase(), 'playing');
  assert.deepEqual([learnt(), game.air() > 20], ['4', true]);
  game.get('pause').onclick();
  game.get('finish').onclick();
  seen.steps.length = 0;
  begin(game);
  game.run(6);
  assert.ok(!seen.now && !seen.steps.length);
  const again = await load('', Object.fromEntries(['turtleTideLearnt', 'turtleTideDives'].map(key => [key, localStorage.getItem(key) ?? undefined])));
  begin(again);
  again.run(1);
  assert.ok(!seen.now);
});

test('someone who played before there was a lesson doesn’t get one', async t => {
  const seen = taught(t);
  for (const saved of [{turtleTideBest: '3'}, {turtleTidePractice: '1'}, {turtleTideDives: '[2]'}, {turtleTideAnimals: '{"turtle":0,"gold":1}'}, {turtleTidePlaces: '["reef/1"]'}]) {
    const game = await load('', {...nobodyYet, ...saved});
    begin(game);
    game.run(5);
    assert.ok(!seen.now && learnt() === '4', JSON.stringify(saved));
  }
  // Only opening the page before, or turning the music off, isn't playing.
  const game = await load('', {...nobodyYet, turtleTideMusic: 'false'});
  begin(game);
  game.run(5);
  assert.ok(seen.now.on);
});

test('someone who touches nothing gets the lesson again in their next dive', async t => {
  const seen = taught(t), game = await load('', nobodyYet);
  begin(game);
  while (seen.now.on && game.phase() === 'playing') game.frame();
  assert.equal(learnt(), '0');
  game.get('pause').onclick();
  game.get('finish').onclick();
  begin(game);
  game.run(1);
  assert.equal(seen.now.step, 'turn');
});

test('skipping counts as done, and the ordinary dive carries on', async t => {
  const seen = taught(t), guided = lesson(t), game = await load('', nobodyYet);
  begin(game);
  game.run(6);
  assert.ok(seen.now.help);
  globalThis.skipped();
  assert.equal(learnt(), '4');
  game.run(4);
  assert.ok(!seen.now.on && !seen.now.help && game.phase() === 'playing' && guided.clear.some(Boolean));
});

test('leaving partway carries on from there another day, with full oxygen and no welcome', async t => {
  const seen = taught(t), game = await load('', nobodyYet), keep = {};
  begin(game);
  game.press('ArrowRight');
  while (seen.now.step === 'turn') game.frame();
  assert.equal(learnt(), '1');
  game.run(4);
  game.emit('pagehide');
  for (const key of ['turtleTideLearnt', 'turtleTideDive']) keep[key] = localStorage.getItem(key);
  seen.steps.length = 0;
  const later = await load('', keep, 3_600_000), welcomes = greeting(t);
  assert.deepEqual([later.phase(), later.air()], ['ready', capacity]);
  begin(later);
  later.run(3);
  assert.deepEqual([seen.steps, welcomes.length], [['dive'], 0]);
  // A pause leaves it where it was.
  later.get('pause').onclick();
  begin(later);
  later.run(1);
  assert.ok(seen.now.step === 'dive' && seen.now.help);
});

// Holds the welcome open. Each one that shows is a function that closes it.
function greeting(t) {
  const shown = [];
  globalThis.greeted = go => shown.push(go);
  t.after(() => { delete globalThis.greeted; });
  return shown;
}

test('a new player has the welcome once, before the countdown, and then hears how to swim within three seconds', async t => {
  const seen = taught(t), welcomes = greeting(t), game = await load('', nobodyYet), saved = () => localStorage.getItem('turtleTideWelcomed');
  game.get('play').onclick();
  game.run(3);
  assert.deepEqual([welcomes.length, game.phase(), saved()], [1, 'ready', null]);
  welcomes[0]();
  assert.deepEqual([game.phase(), saved()], ['countdown', '1']);
  while (game.phase() === 'countdown') game.frame();
  game.run(3);
  assert.ok(seen.now.help && seen.now.title === titles.first);
  while (seen.now.on && game.phase() === 'playing') game.frame();
  // Leaving in the countdown, or another day, doesn't bring it back.
  game.get('pause').onclick();
  game.get('finish').onclick();
  begin(game);
  const again = await load('', {turtleTideLearnt: '0', turtleTideWelcomed: '1'});
  begin(again);
  again.run(3);
  assert.ok(welcomes.length === 1 && seen.now.help);
});

test('a new player who never closed the welcome gets it again, and nobody who has played sees it', async t => {
  const welcomes = greeting(t), game = await load('', nobodyYet);
  game.press('ArrowUp');
  assert.equal(welcomes.length, 1);
  await load('', {turtleTideLearnt: localStorage.getItem('turtleTideLearnt')});
  globalThis.document.getElementById('play').onclick();
  assert.equal(welcomes.length, 2);
  for (const saved of [{}, {...nobodyYet, turtleTideBest: '3'}, {turtleTideLearnt: '0', turtleTidePractice: '1'}]) {
    const old = await load('', saved);
    begin(old);
    assert.equal(old.phase(), 'playing');
  }
  assert.equal(welcomes.length, 2);
});

test('a link for trying something goes straight to it, even for someone who has never played', async t => {
  const welcomes = greeting(t);
  for (const link of ['?try=ship', '?rainbow']) {
    const game = await load(link, nobodyYet);
    begin(game);
    assert.deepEqual([welcomes.length, game.phase()], [0, 'playing'], link);
  }
});

test('How to play shows on the pause screen, except while the player is still learning to swim', async t => {
  for (const [saved, hidden] of [[{turtleTidePractice: '20'}, false], [{turtleTideLearnt: '0'}, true]]) {
    const game = await load('', saved);
    begin(game);
    game.run(2);
    game.get('pause').onclick();
    assert.equal(game.phase(), 'paused');
    assert.deepEqual([game.get('help-button').hidden, game.get('how-to').hidden], [hidden, hidden]);
    assert.equal(game.get('controls').hidden, !hidden); // A learner keeps the words and "Show me how".
  }
});

test('Show me how has the welcome and then how to swim again in the same dive, with nothing else about', async t => {
  const seen = taught(t), welcomes = greeting(t), near = company(t, 'shark', 30), game = await load('', {turtleTideDives: '[9]', turtleTidePractice: '20'});
  begin(game);
  game.run(6);
  assert.ok(!seen.now && near.live.current);
  const score = Number(game.get('score').value);
  near.place = false;
  game.get('pause').onclick();
  assert.ok(!game.get('again').hidden);
  game.get('again').onclick();
  assert.ok(game.phase() === 'paused' && welcomes.length === 1);
  welcomes[0]();
  assert.equal(game.phase(), 'countdown');
  while (game.phase() === 'countdown') game.frame();
  game.run(2);
  assert.ok(seen.now.help && seen.now.step === 'turn' && !near.live.current && near.live.hold);
  assert.ok(Number(game.get('score').value) >= score && game.air() > 85);
  while (seen.now.on && game.phase() === 'playing') game.frame();
  assert.equal(game.phase(), 'playing');
  assert.deepEqual([seen.steps.slice(0, 2), learnt()], [['turn', 'dive'], '4']);
});

test('the links for the lesson show it and the welcome to anyone, all in the same way, and save nothing', async t => {
  const seen = taught(t), welcomes = greeting(t);
  for (const way of ['learn1','learn2','learn3']) {
    const saved = [], old = {turtleTideDives: '[30]', turtleTidePractice: '20', turtleTideLearnt: '4'};
    const game = await load('?try='+way+'&seed=3', {getItem: key => old[key] ?? null, setItem: (...pair) => saved.push(pair), removeItem() {}});
    game.get('play').onclick();
    assert.equal(game.phase(), 'ready');
    welcomes.pop()();
    while (game.phase() === 'countdown') game.frame();
    game.run(3);
    assert.ok(seen.now.on && seen.now.help && seen.now.step === 'turn', way);
    while (seen.now.on && game.phase()==='playing') game.frame();
    assert.equal(game.phase(), 'playing');
    game.get('pause').onclick();
    game.get('finish').onclick();
    assert.deepEqual(saved, [], way);
  }
});

// A game past its first dive, with a way to put a bag on the turtle's flipper.
async function caught(t, search = '') {
  const seen = {litter: null, air: null, wanted: false, held: [], options: null};
  const {advance} = Litter.prototype, move = Encounters.prototype.advance;
  Litter.prototype.advance = function(turtle, options, on) {
    Object.assign(seen, {litter: this, air: options.air, options});
    if (seen.wanted && !this.snag && options.open) {
      seen.wanted = false;
      const piece = this.drop('cup', turtle, {depth: turtle.depth});
      Object.assign(piece, {kind: 'bag', depth: turtle.depth, falls: undefined, east: 0, south: 0});
    }
    return advance.call(this, turtle, options, on);
  };
  Encounters.prototype.advance = function(...args) {
    seen.held.push(this.hold);
    return move.apply(this, args);
  };
  const game = await load(search, {turtleTideDives: '[5]', turtleTidePractice: '99', turtleTideBags: '1'});
  begin(game);
  game.run(4);
  seen.catch = () => {
    seen.wanted = true;
    for (let i = 0; i < 2000 && !seen.litter.snag; i++) game.frame();
    assert.ok(seen.litter.snag, 'no bag');
  };
  return {game, seen};
}
const snagShows = game => game.get('snag').hidden === false;

test('a bag shows its words, holds everything else back, waits through a pause and comes off at the surface', async t => {
  const {game, seen} = await caught(t);
  seen.catch();
  game.run(.1);
  assert.ok(snagShows(game));
  const before = seen.air.level;
  game.run(3);
  assert.ok(Math.abs(before-seen.air.level-9) < .2, `${before-seen.air.level}`);
  assert.equal(seen.held.at(-1), true);
  assert.equal(seen.litter.drop('cup', {x: 0, z: -400}), null, 'nothing more comes');
  game.get('pause').onclick();
  const paused = seen.air.level;
  game.run(5);
  assert.equal(seen.air.level, paused);
  game.get('play').onclick();
  while (game.phase() === 'countdown') game.frame();
  game.run(.2);
  assert.ok(seen.litter.snag && snagShows(game));
  game.press('ArrowDown');
  for (let i = 0; i < 200 && seen.litter.snag; i++) game.frame();
  game.emit('keyup', {key: 'ArrowDown'});
  assert.equal(seen.litter.snag, null);
  game.run(1.5);
  assert.ok(!snagShows(game));
  assert.equal(game.air(), capacity);
});

test('a dive closed while a bag is on comes back without it, and a new dive has none', async t => {
  const {game, seen} = await caught(t);
  seen.catch();
  game.run(2);
  game.emit('pagehide');
  const again = await load('', localStorage, 60_000);
  again.get('play').onclick();
  while (again.phase() === 'countdown') again.frame();
  again.run(1);
  assert.equal(seen.litter.snag, null);
  assert.ok(!snagShows(again));
  assert.ok(again.air() >= saving.air-2);
});

test('running out of oxygen with a bag on ends the dive as usual, and the next one starts clear', async t => {
  const {game, seen} = await caught(t);
  seen.catch();
  game.run(50);
  assert.equal(game.phase(), 'over');
  game.get('play').onclick();
  while (game.phase() === 'countdown') game.frame();
  game.run(1);
  assert.equal(game.phase(), 'playing');
  assert.equal(seen.litter.snag, null);
  assert.ok(!snagShows(game));
  assert.ok(game.air() > 85);
});

test('a player’s first dive has no litter', async t => {
  let litter;
  const {advance} = Litter.prototype;
  Litter.prototype.advance = function(...args) { litter = this; return advance.apply(this, args); };
  const game = await load('', {});
  begin(game);
  game.run(120);
  assert.equal(litter.pieces.length, 0);
});

// The links as someone opens them on a phone: "Swim!", and nothing else.
async function tried(t, name, seed, saved) {
  const seen = {litter: null};
  const {advance} = Litter.prototype;
  Litter.prototype.advance = function(...args) { seen.litter = this; return advance.apply(this, args); };
  t.after(() => { Litter.prototype.advance = advance; });
  const game = await load(`?try=${name}&seed=${seed}`, saved);
  begin(game);
  const until = (seconds, done) => {
    let ran = 0;
    while (!done() && ran < seconds) { game.frame(); ran += .05; }
    assert.ok(done(), `${name} ${seed}: not within ${seconds}s`);
  };
  return {game, seen, until};
}
const players = [{}, {turtleTideDives: '[5]', turtleTidePractice: '99', turtleTideBags: '1'}];

test('the bag link brings a bag ahead that catches a turtle nobody steers, and holding up frees it', async t => {
  for (const seed of [1,2,3,4,5,7,11,23]) for (const saved of players) {
    const {game, seen, until} = await tried(t, 'bag', seed, {...saved});
    until(6, () => seen.litter?.pieces.some(p => p.kind === 'bag'));
    until(6, () => seen.litter.words === litterWords.warning);
    until(8, () => seen.litter.snag);
    game.press('ArrowDown');
    until(10, () => !seen.litter.snag);
    game.emit('keyup', {key: 'ArrowDown'});
    assert.equal(game.phase(), 'playing');
  }
});

// The same for a fishing ship or a net. `saved` is a player's, and `seen.ships` is what's about.
async function sailing(t, search, saved, realTime) {
  const seen = {ships: null, air: null};
  const {advance} = Trawler.prototype;
  Trawler.prototype.advance = function(turtle, options, on) {
    Object.assign(seen, {ships: this, turtle, air: options.air, quiet: options.quiet});
    return advance.call(this, turtle, options, on);
  };
  t.after(() => { Trawler.prototype.advance = advance; });
  const game = await load(search, saved, realTime);
  const until = (seconds, done, what = '') => {
    let ran = 0;
    while (!done() && ran < seconds) { game.frame(); ran += .05; }
    assert.ok(done(), `${search}: ${what} not within ${seconds}s`);
    return ran;
  };
  return {game, seen, until};
}

test('the net link warns a turtle nobody steers, catches it, and holding up frees it', async t => {
  for (const seed of [1,2,3,4,5,7,11,23]) for (const saved of players) {
    const {game, seen, until} = await sailing(t, `?try=net&seed=${seed}`, {...saved});
    begin(game);
    until(1, () => seen.ships?.crafts.some(c => c.net), 'no net');
    until(6, () => seen.ships.words, 'no words');
    assert.match(game.get('hint').textContent, /net/);
    until(9, () => seen.ships?.snag, 'not caught');
    game.run(.1);
    assert.ok(snagShows(game));
    assert.ok(!game.get('hint').textContent, 'one message at a time');
    game.press('ArrowDown');
    until(3, () => !seen.ships.snag, 'not free');
    until(3, () => seen.air.level > 80, 'no breath');
    game.emit('keyup', {key: 'ArrowDown'});
    assert.ok(!snagShows(game));
    assert.equal(game.phase(), 'playing');
  }
});

test('the first net asks the turtle in, and then a box says how it got out, even if the turtle stays at the top', async t => {
  let wonder;
  const {advance} = What.prototype;
  What.prototype.advance = function(...how) { wonder = this; return advance.apply(this, how); };
  t.after(() => { What.prototype.advance = advance; });
  for (const seed of [1,2,3]) for (const climbs of [true,false]) for (const dives of [false,true]) {
    const {game, seen, until} = await sailing(t, `?try=net&seed=${seed}`, {...players[1], turtleTideNets: '1'});
    begin(game);
    until(6, () => seen.ships?.words, 'no words');
    assert.equal(seen.ships.words, netWords.first);
    until(16, () => seen.ships.snag, 'not caught');
    if (climbs) game.press('ArrowDown');
    until(16, () => !seen.ships.snag, 'not free');
    if (climbs) until(5, () => seen.air.level > 80, 'no breath');
    game.emit('keyup', {key: 'ArrowDown'});
    if (dives) game.press('ArrowUp');
    until(4, () => wonder.subject, 'no box');
    assert.equal(wonder.subject.kind, 'hatch');
    const stays = until(12, () => !wonder.subject, 'still there');
    assert.ok(dives || stays > 6, `only ${stays} s`);
  }
});

test('the ship link warns a turtle nobody steers, and the ship only moves it aside', async t => {
  for (const seed of [1,2,3,4,5,7,11,23]) for (const saved of players) {
    const {game, seen, until} = await sailing(t, `?try=ship&seed=${seed}`, {...saved});
    begin(game);
    until(1, () => seen.ships?.crafts.some(c => c.hull), 'no ship');
    until(6, () => /ship/.test(game.get('hint').textContent), 'no words');
    until(6, () => seen.ships.near > .9, 'not near');
    game.run(12);
    assert.equal(game.phase(), 'playing');
    assert.equal(seen.ships.snag, null);
  }
});

test('the churning water behind a ship rolls the turtle and fills with bubbles, but only rocks it with reduced motion, and a climb still gets air', async t => {
  t.after(() => { delete globalThis.showed; delete globalThis.reduced; });
  for (const reduced of [false, true]) {
    const shown = [], leans = [], {game, seen, until} = await sailing(t, '?try=ship&seed=3', {...players[1]});
    Object.assign(globalThis, {reduced, showed: name => shown.push(name)});
    begin(game);
    until(1, () => seen.ships?.crafts.some(c => c.hull), 'no ship');
    const [c] = seen.ships.crafts, behind = hull.half+8;
    Object.assign(seen.turtle, {x: c.x-behind*Math.sin(c.yaw), z: c.z+behind*Math.cos(c.yaw), heading: c.yaw, yaw: c.yaw, depth: 2.6, turn: 0, push: 0});
    for (let i = 0; i < 80; i++) { game.frame(); leans.push(Math.abs(seen.turtle.lean)); }
    assert.equal(Math.max(...leans) > 3, !reduced);
    assert.equal(Math.max(...leans) < .4, reduced);
    assert.equal(shown.includes('froth'), !reduced);
    game.press('ArrowDown');
    until(3, () => seen.air.breathing, 'no breath');
    game.emit('keyup', {key: 'ArrowDown'});
    assert.equal(game.phase(), 'playing');
  }
});

test('a net waits through a pause, and nothing is left of it in the next dive', async t => {
  const {game, seen, until} = await sailing(t, '?try=net&seed=3', players[1]);
  begin(game);
  until(16, () => seen.ships?.snag, 'not caught');
  game.run(1);
  game.get('pause').onclick();
  const {level} = seen.air, {age, craft} = seen.ships.snag, {x, z} = craft;
  game.run(20);
  assert.deepEqual([seen.air.level, seen.ships.snag.age, craft.x, craft.z], [level, age, x, z]);
  game.get('play').onclick();
  while (game.phase() === 'countdown') game.frame();
  game.run(.5);
  assert.ok(seen.ships.snag && snagShows(game));
  const before = seen.ships;
  game.get('pause').onclick();
  game.get('finish').onclick();
  game.get('play').onclick();
  while (game.phase() === 'countdown') game.frame();
  game.run(.2);
  assert.notEqual(seen.ships, before);
  assert.equal(seen.ships.snag, null);
  assert.ok(!snagShows(game));
});

test('a dive closed while a net holds the turtle comes back without it', async t => {
  const {game, seen, until} = await sailing(t, '', {...players[1]});
  begin(game);
  game.run(4);
  // A net a little way ahead, and a turtle that's away from the beach.
  Object.assign(seen.turtle, {x: -220, z: -580, heading: 2, yaw: 2, depth: 1.6});
  const {x, z, heading} = seen.turtle;
  seen.ships.put('net', {x: x+12*Math.sin(heading), z: z-12*Math.cos(heading), yaw: heading+Math.PI});
  until(9, () => seen.ships?.snag, 'not caught');
  game.run(1);
  game.emit('pagehide');
  const again = await load('', localStorage, 60_000);
  again.get('play').onclick();
  while (again.phase() === 'countdown') again.frame();
  again.run(1);
  assert.equal(seen.ships.busy, false);
  assert.equal(seen.ships.snag, null);
  assert.ok(!snagShows(again));
  assert.ok(again.air() >= saving.air-2);
});

test('the net and ship links save nothing', async t => {
  const {game, until, seen} = await sailing(t, '?try=net&seed=5', {...players[1]});
  const before = JSON.stringify(localStorage);
  begin(game);
  until(16, () => seen.ships?.snag, 'not caught');
  game.press('ArrowDown');
  game.run(8);
  game.emit('pagehide');
  assert.equal(JSON.stringify(localStorage), before);
});

test('a bag that’s steered past is followed by another within ten seconds', async t => {
  const {game, seen, until} = await tried(t, 'bag', 3, {});
  until(6, () => seen.litter?.pieces.length);
  const first = seen.litter.pieces[0];
  first.x += 6;
  // About 4 seconds to reach it, and then no more than 10 for the next.
  until(14, () => seen.litter.pieces.some(p => p !== first));
  assert.equal(seen.litter.snag, null);
});

test('the litter link brings one kind after another, into the way of a turtle nobody steers', async t => {
  for (const seed of [1,4,23]) for (const saved of players) {
    const {game, seen, until} = await tried(t, 'litter', seed, {...saved});
    for (const kind of ['bottle', 'wrapper', 'can', 'straw']) { // One breath is enough for these.
      until(12, () => seen.litter?.pieces.some(p => p.kind === kind && !p.spent));
      until(6, () => seen.litter.words === litterWords.warning);
      const before = game.air();
      until(8, () => seen.litter.pieces.some(p => p.kind === kind && p.spent));
      assert.ok(before-game.air() >= littering.cost[kind], `${seed} ${kind}`);
    }
  }
});

test('the rings link catches a turtle nobody steers by the neck, and swimming up gets it free', async t => {
  for (const seed of [1,2,3,5,7,9]) for (const saved of players) {
    let box = null;
    globalThis.boxed = subject => { box = subject; };
    t.after(() => { delete globalThis.boxed; });
    const {game, seen, until} = await tried(t, 'rings', seed, {...saved});
    until(16, () => seen.litter?.snag);
    assert.equal(seen.litter.snag.round, 'neck');
    assert.equal(localStorage.getItem('turtleTideSnares'), null, 'a link saves nothing');
    game.run(.1);
    assert.ok(snagShows(game));
    game.press('ArrowDown');
    until(10, () => !seen.litter.snag);
    game.emit('keyup', {key: 'ArrowDown'});
    // The question comes, and nothing takes it away before there's been time to read and tap it.
    until(3, () => box?.why);
    assert.ok(!snagShows(game));
    game.run(offering.tells-1);
    assert.ok(box?.why && !seen.litter.snag && seen.litter.words === '', `${seed}: gone early`);
    assert.equal(game.phase(), 'playing');
    globalThis.asked();
    assert.equal(game.phase(), 'paused');
  }
});

test('the links for people bring some ahead who are heard, and in one of them somebody drops a piece with a warning', async t => {
  for (const seed of [1,2,3,4,5,7,11,23]) for (const saved of players) for (const name of ['people', 'dropped']) {
    const heard = [];
    globalThis.heard = (...args) => heard.push(args);
    t.after(() => { delete globalThis.heard; });
    const {game, seen, until} = await tried(t, name, seed, {...saved});
    const before = JSON.stringify(Object.keys(saved).map(key => localStorage.getItem(key)));
    until(7, () => heard.some(([what, near]) => what === 'paddlers' && near > .1));
    until(9, () => heard.some(([what, event]) => what === 'wade' && event === (name === 'people' ? 'pick' : 'drop')));
    if (name === 'dropped') until(3, () => seen.litter.words === litterWords.warning);
    game.run(6);
    assert.equal(game.phase(), 'playing');
    assert.equal(JSON.stringify(Object.keys(saved).map(key => localStorage.getItem(key))), before);
  }
});

test('a player’s first dive has no people, even by the sandbank', async t => {
  const {advance} = Paddlers.prototype;
  let there;
  Paddlers.prototype.advance = function(turtle, ...rest) {
    there = this;
    return advance.call(this, {...turtle, x: -47, z: -6}, ...rest);
  };
  t.after(() => { Paddlers.prototype.advance = advance; });
  const game = await load('', {});
  begin(game);
  game.run(30);
  assert.equal(there.people.length, 0);
});

// The same for the fast rides. `seen.events` has what happened, and `seen.options` what the game told them.
const seasoned = {turtleTideDives: '[40,30,20]', turtleTidePractice: '99', turtleTideBags: '1'};
async function riders(t, search, saved, realTime) {
  const seen = {events: []};
  const {advance} = Rides.prototype;
  Rides.prototype.advance = function(turtle, options, on) {
    Object.assign(seen, {rides: this, turtle, options});
    return advance.call(this, turtle, options, (event, ...rest) => { seen.events.push(event); return on(event, ...rest); });
  };
  t.after(() => { Rides.prototype.advance = advance; });
  const game = await load(search, saved, realTime);
  let held = '';
  const hold = key => {
    if (key === held) return;
    if (held) game.emit('keyup', {key: held});
    if (key) game.press(key);
    held = key;
  };
  // Go to the ring, and then leave the turtle to the stream.
  const until = (seconds, done, what = '') => {
    let ran = 0;
    while (!done() && ran < seconds) {
      const ring = seen.rides?.ring, down = ring ? ring.depth-seen.turtle.depth : 0;
      hold(Math.abs(down) < .3 ? '' : down > 0 ? 'ArrowUp' : 'ArrowDown');
      game.frame();
      ran += .05;
    }
    hold('');
    assert.ok(done(), `${search}: ${what} not within ${seconds}s`);
    return ran;
  };
  return {game, seen, until, hold};
}
// Put a turtle in open water in front of a ring, in an ordinary dive.
function offer(seen, n = 1) {
  Object.assign(seen.turtle, {x: -220, z: -580, heading: 2, yaw: 2, depth: 5, turn: 0});
  const made = new Rides(3, n);
  made.settle(seen.turtle, []);
  seen.rides.ring = {...made.ring, age: 0};
}

test('each link starts in front of its ring, and a ride goes from there to its stars with nobody steering', async t => {
  for (const [link, n] of [['course', 1], ['course1', 1], ['course2', 2], ['course3', 3], ['course4', 4], ['course5', 5]]) for (const saved of players) {
    const {game, seen, until} = await riders(t, `?try=${link}&seed=3`, {...saved});
    begin(game);
    until(1, () => seen.rides?.ring, 'no ring');
    assert.equal(seen.rides.ring.n, n-1);
    until(3, () => /ring/i.test(game.get('hint').textContent), 'no words');
    until(12, () => seen.rides.on, 'not on');
    assert.ok(!game.get('ride').hidden && game.get('main').dataset.phase === 'playing');
    const air = seen.options.air, energy = game.energy();
    until(75, () => !seen.rides.on, 'not over');
    game.frame(); // The ride can end in the last step of a frame, and its oxygen shows in the next one.
    assert.ok(seen.events.includes('end') && !seen.events.includes('left'));
    // It takes no oxygen or energy, and its rings have just given some.
    assert.ok(Math.abs(seen.options.air-air-extraAir(seen.options.bests[n-1].rings)) < .2, `${air} and then ${seen.options.air}`);
    assert.ok(game.energy() >= energy-1);
    until(2, () => /★[★☆]{2}\n\d+ of \d+ rings\n\d+ fish!/.test(game.get('hint').textContent), 'no stars');
    assert.ok(game.get('ride').hidden);
    game.run(prize.shown+.5);
    assert.ok(!/★/.test(game.get('hint').textContent));
    assert.equal(game.phase(), 'playing');
  }
});

test('a finished ride saves its ghost, which swims it again on the next visit, and a link for trying one saves nothing', async t => {
  const {game, seen} = await riders(t, '', {...seasoned});
  const until = (page, done, what) => {
    for (let i = 0; i < 1500 && !done(); i++) page.frame();
    assert.ok(done(), what);
  };
  begin(game);
  game.run(4);
  offer(seen);
  until(game, () => seen.rides.on, 'not on');
  assert.equal(seen.rides.ghost, null);
  until(game, () => !seen.rides.on, 'not over');
  assert.ok(localStorage.getItem('turtleTideGhost1'));

  // A later visit, with only the ghost left, so the sea is as it is at the start of a dive.
  const again = await load('', {...seasoned, turtleTideGhost1: localStorage.getItem('turtleTideGhost1')});
  begin(again);
  again.run(4);
  offer(seen);
  until(again, () => seen.rides.on, 'not on');
  again.run(1);
  assert.ok(seen.rides.ghost && seen.options.ghosts[0].points.length > 100);
  // Once the ride's own words have gone.
  until(again, () => localStorage.getItem('turtleTideGhostExplained'), 'never explained');

  const link = await load('?try=course1&seed=3', {...seasoned});
  begin(link);
  until(link, () => seen.rides.on, 'not on');
  until(link, () => !seen.rides.on, 'not over');
  assert.equal(localStorage.getItem('turtleTideGhost1'), null);
  // Its ghost is there for another try, for this visit only.
  until(link, () => !link.get('retry').hidden, 'no other try');
  link.get('retry').onclick();
  until(link, () => seen.rides.on, 'not on again');
  link.run(1);
  assert.ok(seen.rides.ghost);
  assert.equal(localStorage.getItem('turtleTideGhostExplained'), null);
});

test('a ride waits through a pause and the ocean book, and the stream builds up again', async t => {
  const {game, seen, until} = await riders(t, '?try=course2&seed=3', {...players[1]});
  begin(game);
  until(30, () => seen.rides?.ride?.s > 100, 'not on');
  for (const stop of [() => game.get('pause').onclick(), () => game.get('book').opens()]) {
    const {ride} = seen.rides, {s, age} = ride, {x, z, depth} = seen.turtle;
    globalThis.shown = '';
    stop();
    assert.equal(game.phase(), 'paused');
    game.run(15);
    assert.deepEqual([ride.s, ride.age, seen.turtle.x, seen.turtle.z, seen.turtle.depth], [s, age, x, z, depth]);
    if (globalThis.shown === 'book') globalThis.shut(); else game.get('play').onclick();
    while (game.phase() === 'countdown') game.frame();
    const from = seen.rides.ride.s;
    game.run(.3);
    assert.equal(seen.rides.ride, ride);
    assert.ok((ride.s-from)/.3 < 8, `${(ride.s-from)/.3} m/s straight away`);
    game.run(3);
    assert.ok(seen.rides.on);
  }
});

test('Show me how in the middle of a ride leaves nothing of it on the screen', async t => {
  const {game, seen, until} = await riders(t, '', {...seasoned});
  begin(game);
  game.run(4);
  offer(seen);
  until(12, () => seen.rides.on, 'not on');
  game.run(3);
  assert.ok(!game.get('ride').hidden);
  game.get('pause').onclick();
  game.get('again').onclick();
  assert.equal(game.phase(), 'countdown');
  assert.ok(game.get('ride').hidden && !game.get('hint').textContent);
  while (game.phase() === 'countdown') game.frame();
  game.run(1);
  assert.ok(!seen.rides.busy && game.get('ride').hidden);
});

test('a dive closed, stopped for a break or started again in a ride goes on without it, and keeps its fish', async t => {
  const {game, seen, until} = await riders(t, '', {...seasoned});
  begin(game);
  game.run(4);
  offer(seen);
  until(12, () => seen.rides.on, 'not on');
  game.run(10);
  assert.ok(seen.rides.on);
  const caught = Number(game.get('score').value);
  game.emit('pagehide');
  const saved = parse(localStorage.getItem(saving.key));
  assert.equal(saved.version, 3);
  assert.equal(saved.score, caught);
  const again = await load('', localStorage, 60_000);
  begin(again);
  again.run(1);
  assert.ok(!seen.rides.busy && again.get('ride').hidden);
  assert.ok(Number(again.get('score').value) >= caught);
  // The end of the player's ten minutes. A ring goes while a shark is coming, so wait for it to pass, or dive again if it bites.
  for (let i = 0; i < 1800 && !seen.options.calm; i++) {
    if (again.phase() === 'met') again.press('Enter');
    again.frame();
  }
  offer(seen);
  for (let i = 0; i < 240 && !seen.rides.on; i++) {
    const down = seen.rides.ring ? seen.rides.ring.depth-seen.turtle.depth : 0;
    again.press(down > 0 ? 'ArrowUp' : 'ArrowDown');
    again.frame();
    again.emit('keyup', {key: 'ArrowUp'});
    again.emit('keyup', {key: 'ArrowDown'});
  }
  assert.ok(seen.rides.on);
  again.skip(600_000);
  again.frame();
  assert.equal(again.phase(), 'break');
  again.skip(60_000);
  again.frame();
  begin(again);
  again.run(1);
  assert.equal(again.phase(), 'playing');
  assert.ok(!seen.rides.busy && again.get('ride').hidden);
  // Finishing a dive in the middle of a ride, and the next dive.
  offer(seen);
  again.get('pause').onclick();
  again.get('finish').onclick();
  assert.equal(again.phase(), 'finished');
  begin(again);
  again.run(1);
  assert.ok(!seen.rides.busy);
});

test('Try again takes the turtle back to the same ring with a full breath, by a tap or the Enter key, and without a turn', async t => {
  for (const how of ['tap', 'key']) for (const n of [1, 3]) {
    const {game, seen, until} = await riders(t, `?try=course${n}&seed=3`, {...players[1]});
    begin(game);
    until(16, () => seen.rides?.on, 'not on');
    assert.ok(game.get('retry').hidden);
    const {door} = seen.rides.ride;
    until(60, () => !seen.rides.on, 'not over');
    game.frame();
    assert.ok(!game.get('retry').hidden);
    const heading = seen.turtle.heading;
    how === 'tap' ? game.get('retry').onclick() : game.press('Enter');
    game.run(.1);
    assert.ok(game.get('retry').hidden && Math.abs(seen.turtle.heading-heading) < .02 && game.phase() === 'playing');
    game.run(.5);
    assert.ok(seen.events.at(-1) === 'again' && seen.rides.ring.x === door.x && seen.options.air > 89);
    // It swims through without any steering.
    game.run(5);
    assert.ok(seen.rides.on && seen.rides.ride.n === n-1 && game.phase() === 'playing');
  }
});

test('another try at a ride adds only what is better than the best one, also in a dive carried on later', async t => {
  const {game, seen, until} = await riders(t, '', {...seasoned}), score = () => Number(game.get('score').value);
  begin(game);
  game.run(4);
  offer(seen);
  until(12, () => seen.rides.on, 'not on');
  assert.ok(game.get('top').hidden);
  until(60, () => !seen.rides.on, 'not over');
  game.run(1);
  const first = seen.rides.counted[0], had = score();
  assert.ok(first > 0 && seen.rides.offering);
  assert.match(game.get('news').textContent, /Your best try counts/);
  // A best of 200 can't be beaten, and one of 1 always is.
  for (const [top, before] of [[200, had], [1, had]]) {
    seen.rides.counted[0] = top;
    game.get('retry').onclick();
    until(14, () => seen.rides.on, 'not on again');
    game.frame();
    assert.ok(!game.get('top').hidden && game.get('top').textContent === 'Best ' + top);
    until(60, () => { if (seen.rides.on) assert.equal(score(), before); return !seen.rides.on; }, 'not over again');
    game.frame();
    const added = seen.rides.counted[0] - top;
    assert.ok(top === 200 ? added === 0 : added > 0);
    assert.equal(score(), before + added);
    game.run(2);
    assert.match(game.get('hint').textContent, top === 200 ? /Best this dive 200|Best 200/ : new RegExp(`${added} more!|New best!`));
  }
  const {counted} = seen.rides;
  game.emit('pagehide');
  assert.deepEqual(parse(localStorage.getItem(saving.key)).rides, counted);
  const again = await load('', localStorage, 60_000);
  begin(again);
  again.run(1);
  assert.deepEqual(seen.rides.counted, counted);
  // One saved before this was counted.
  again.emit('pagehide');
  const older = JSON.parse(localStorage.getItem(saving.key));
  delete older.rides;
  localStorage.setItem(saving.key, JSON.stringify(older));
  const old = await load('', localStorage, 60_000);
  begin(old);
  old.run(1);
  assert.deepEqual(seen.rides.counted, rides.map(() => 0));
});

test('a jellyfish on a ride zaps the turtle and costs fish, and the ride goes on', async t => {
  const heard = [], {game, seen, until} = await riders(t, '?try=course3&seed=3', {...players[1]});
  globalThis.heard = name => heard.push(name);
  t.after(() => { delete globalThis.heard; });
  begin(game);
  until(20, () => seen.rides?.ride?.s > 120, 'not on');
  heard.length = 0;
  // Straight into the first one.
  const {ride} = seen.rides, jelly = ride.things.find(thing => thing.kind === 'jelly');
  for (let i = 0; i < 100 && !jelly.met; i++) {
    if (ride.s > jelly.at-3) Object.assign(seen.turtle, {...ride.way.point(ride.s, jelly.x, 0), depth: jelly.y+1});
    game.frame();
  }
  assert.ok(jelly.met && heard.includes('zap') && !heard.includes('bump'));
  game.run(3);
  assert.ok(seen.rides.on && game.phase() === 'playing');
});

test('swimming out of the side leaves a ride without a penalty', async t => {
  const {game, seen, until, hold} = await riders(t, '?try=course1&seed=3', {...players[1]});
  begin(game);
  until(16, () => seen.rides?.ride?.s > 40, 'not on');
  const score = Number(game.get('score').value);
  hold('ArrowRight');
  for (let i = 0; i < 200 && seen.rides.on; i++) game.frame();
  hold('');
  assert.ok(seen.events.includes('left'));
  // The offer to try it again goes by itself.
  game.run(1);
  assert.ok(seen.rides.offering && !game.get('retry').hidden);
  game.run(riding.offers);
  assert.ok(!seen.rides.offering && game.get('retry').hidden && game.get('ride').hidden && !/★/.test(game.get('hint').textContent));
  assert.ok(Number(game.get('score').value) >= score);
  assert.equal(game.phase(), 'playing');
});

test('the best score and stars are saved, and the links never change them', async t => {
  const before = JSON.stringify([{best: 70, stars: 2}, {best: 5, stars: 1}, {best: 0, stars: 0}]);
  const {game, seen, until} = await riders(t, '', {...seasoned, turtleTideFastRides: before});
  begin(game);
  game.run(4);
  assert.deepEqual(seen.options.bests, rides.map((_, i) => ({best: 0, stars: 0, ...JSON.parse(before)[i], rings: 0})));
  offer(seen, 2);
  until(12, () => seen.rides.on, 'not on');
  until(60, () => !seen.rides.on, 'not over');
  game.run(1);
  const [first, second] = JSON.parse(localStorage.getItem('turtleTideFastRides'));
  assert.deepEqual(first, {best: 70, stars: 2, rings: 0});
  assert.ok(second.best > 5 && second.stars === 1);
  assert.match(game.get('hint').textContent, /New best!/);
  const one = localStorage.getItem('turtleTideFastRides');
  const link = await riders(t, '?try=course1&seed=3', {...seasoned, turtleTideFastRides: one});
  const all = ['turtleTideFastRides', 'turtleTideBest', 'turtleTideDives', 'turtleTidePractice'].map(key => localStorage.getItem(key));
  begin(link.game);
  link.until(80, () => link.seen.events.includes('end'), 'not over');
  link.game.emit('pagehide');
  assert.deepEqual(['turtleTideFastRides', 'turtleTideBest', 'turtleTideDives', 'turtleTidePractice'].map(key => localStorage.getItem(key)), all);
  for (const odd of ['{', '[1,2]', 'null', '[{"best":-4,"stars":9}]', '{"best":3}']) {
    const odder = await riders(t, '', {...seasoned, turtleTideFastRides: odd});
    begin(odder.game);
    odder.game.run(.2);
    assert.deepEqual(odder.seen.options.bests, rides.map(() => ({best: 0, stars: 0, rings: 0})));
  }
});

test('the last ride ridden is saved, so a later dive carries on from it, and the links leave it alone', async t => {
  const finished = JSON.stringify(rides.map(() => ({best: 5, stars: 1}))), saved = {...seasoned, turtleTideFastRides: finished};
  const {game, seen, until} = await riders(t, '', saved);
  begin(game);
  game.run(4);
  assert.equal(seen.options.last, 0);
  offer(seen, 2);
  until(12, () => seen.rides.on, 'not on');
  assert.equal(localStorage.getItem('turtleTideLastRide'), '2');
  game.emit('pagehide');
  localStorage.removeItem(saving.key);
  const later = await load('', localStorage, 60_000);
  begin(later);
  later.run(.2);
  assert.equal(seen.options.last, 2);
  const link = await riders(t, '?try=course4&seed=3', {...saved, turtleTideLastRide: '2'});
  begin(link.game);
  link.until(12, () => link.seen.rides?.on, 'not on');
  assert.equal(localStorage.getItem('turtleTideLastRide'), '2');
});

test('more rings than ever give more oxygen and longer energy at once, and in later dives', async t => {
  const before = JSON.stringify([{best: 5, stars: 1, rings: 1}, {best: 5, stars: 1}, {best: 0, stars: 0}]);
  const {game, seen, until} = await riders(t, '', {...seasoned, turtleTideFastRides: before});
  const heard = [], bar = () => Number(game.get('fill').style.transform.slice(7, -1));
  globalThis.heard = name => heard.push(name);
  t.after(() => { delete globalThis.heard; });
  begin(game);
  game.run(4);
  offer(seen, 1);
  until(12, () => seen.rides.on, 'not on');
  Object.assign(seen.rides.ride, {passed: 12});
  until(60, () => !seen.rides.on, 'not over');
  const {rings} = JSON.parse(localStorage.getItem('turtleTideFastRides'))[0], full = capacity + extraAir(rings);
  assert.ok(rings >= 12 && rings <= rides[0].rings.length);
  game.frame();
  assert.match(game.get('hint').textContent, new RegExp(`${rings} of 15 rings\\n.*\\nYou beat your best by ${rings-1} rings! That made you fitter.*\\n\\+\\d seconds of oxygen\\n\\+\\d+ seconds of energy`));
  assert.ok(heard.includes('rainbow'));
  assert.equal(game.get('reserve').dataset.won, `+${Math.round(extraAir(rings) - extraAir(1))}s`);
  assert.ok(Math.abs(bar() - Math.ceil(seen.options.air*10)/10/full) < .02);
  // A dive carried on, with as much oxygen as it had. A new one starts with all of it.
  game.emit('pagehide');
  const saved = JSON.parse(localStorage.getItem(saving.key));
  localStorage.setItem(saving.key, JSON.stringify({...saved, air: full - .5}));
  const again = await load('', localStorage, 60_000);
  assert.match(again.get('loops').innerHTML, new RegExp(`training ride 1, ${rings} of 15; training ride 2, 0 of 19`));
  begin(again);
  again.run(.5);
  assert.ok(seen.options.air > capacity && seen.options.air <= full);
  localStorage.removeItem(saving.key);
  const fresh = await load('', localStorage, 120_000);
  begin(fresh);
  fresh.run(.2);
  assert.ok(Math.abs(seen.options.air - full) < .3, `${seen.options.air}`);
});

test('fewer rings than the best try change nothing, and nor does a ride that is left', async t => {
  const before = [{best: 84, stars: 3, rings: 15}, {best: 0, stars: 0, rings: 0}, {best: 0, stars: 0, rings: 0}];
  for (const leaves of [false, true]) {
    if (leaves) before[0].rings = 1;
    const {game, seen, until, hold} = await riders(t, '', {...seasoned, turtleTideFastRides: JSON.stringify(before)});
    begin(game);
    game.run(4);
    offer(seen, 1);
    until(12, () => seen.rides.on, 'not on');
    if (leaves) {
      seen.rides.ride.passed = 9;
      hold('ArrowRight');
      for (let i = 0; i < 200 && seen.rides.on; i++) game.frame();
      hold('');
      assert.ok(seen.events.includes('left'));
    } else {
      until(60, () => !seen.rides.on, 'not over');
      game.frame();
      assert.match(game.get('hint').textContent, /You’ve had every ring here before/);
    }
    assert.ok(!game.get('reserve').dataset.won);
    assert.equal(seen.options.bests[0].rings, before[0].rings);
  }
});

test('a first game has no ring in the lesson, even when one is due', async t => {
  const {game, seen} = await riders(t, '', {turtleTideLearnt: undefined, turtleTideJoined: undefined, turtleTideCoached: undefined, turtleTideMapped: undefined});
  begin(game);
  game.run(1);
  seen.rides.wait = 0;
  for (let i = 0; i < 6; i++) {
    game.run(1);
    assert.equal(seen.options.ready, false);
    assert.ok(!seen.rides.busy);
  }
});

test('the easiest ride comes in a second game with hardly any fish caught, and the guide waits for it', async t => {
  // This player swims straight on, so here nothing that touches the turtle ends the dive.
  for (const type of [Encounters, JellyWall]) {
    const {advance} = type.prototype;
    type.prototype.advance = function(...args) { advance.apply(this, args); };
    t.after(() => { type.prototype.advance = advance; });
  }
  let came = 0, pointed = 0, after = 0;
  for (let seed = 1; seed <= 8; seed++) {
    const random = randomSource(seed*9973), {random: usual} = Math;
    Math.random = random;
    t.after(() => { Math.random = usual; });
    const {game, seen, hold} = await riders(t, '', {turtleTideDives: '[2]', turtleTidePractice: '2', turtleTideLearnt: '99'});
    begin(game);
    game.run(1);
    assert.equal(seen.options.ready, true);
    const guided = () => /Follow the arrow|gold fish/.test(game.get('hint').textContent);
    let rode = false, up = false;
    // Out to sea, which is where a ring can come.
    Object.assign(seen.turtle, {x: -220, z: -580, heading: 2, yaw: 2, depth: 4});
    for (let i = 0; i < 4800 && game.phase() === 'playing' && !(rode && !seen.rides.busy); i++) {
      const {ring} = seen.rides;
      if (seen.options.air < 35) up = true; else if (seen.options.air > 85) up = false;
      hold(ring ? '' : up ? 'ArrowDown' : seen.turtle.depth < 4 ? 'ArrowUp' : '');
      game.frame();
      if (!seen.rides.busy) { if (guided()) pointed++; continue; }
      if (ring) {
        assert.equal(ring.n, 0);
        // Straight at it, as a player who wants to go would.
        Object.assign(seen.turtle, {heading: Math.atan2(ring.x-seen.turtle.x, seen.turtle.z-ring.z)});
        seen.turtle.depth += Math.max(-.2, Math.min(.2, ring.depth-seen.turtle.depth));
        if (ring.age > .6) assert.ok(!guided(), game.get('hint').textContent);
      }
      if (seen.rides.on) { rode = true; assert.ok(!guided()); }
    }
    if (rode) {
      came++;
      for (let i = 0; i < 600 && game.phase() === 'playing'; i++) { game.frame(); if (guided()) { after++; break; } }
    }
  }
  assert.ok(came >= 7, `${came} of 8`);
  t.diagnostic(`a ride in ${came} of 8 second games within 4 minutes, the guide spoke for ${Math.round(pointed/20)} s before them, and again after ${after}`);
});

test('the guide waits for a ring, and carries on once the turtle has swum past it', async t => {
  const {game, seen, hold} = await riders(t, '', {turtleTideDives: '[2]', turtleTidePractice: '2', turtleTideLearnt: '99'});
  begin(game);
  game.run(2);
  offer(seen);
  // Deep under the ring, and so past it.
  let ran = 0;
  while (seen.rides.busy && ran++ < 1200) {
    hold(seen.turtle.depth < 14 ? 'ArrowUp' : '');
    game.frame();
    if (ran > 5) assert.ok(!/arrow|gold fish/.test(game.get('hint').textContent));
  }
  assert.ok(!seen.rides.busy && !seen.events.includes('start'));
  let spoke = false, up = false;
  for (let i = 0; i < 2400 && !spoke && game.phase() === 'playing'; i++) {
    if (seen.options.air < 35) up = true; else if (seen.options.air > 85) up = false;
    hold(up || seen.turtle.depth > 5 ? 'ArrowDown' : '');
    game.frame();
    spoke = /Follow the arrow|gold fish/.test(game.get('hint').textContent);
  }
  assert.ok(spoke);
});

test('a few turtles come to swim along, nothing else comes with them, and they go at once when the air runs low', async t => {
  const names = {encounters: Encounters, pod: Pod, harmless: Harmless, leap: Leap, wall: JellyWall, litter: Litter, ships: Trawler, race: Race, rides: Rides, turtles: Turtles}, live = {};
  for (const [name, type] of Object.entries(names)) {
    const {advance} = type.prototype;
    type.prototype.advance = function(...args) { live[name] = this; return advance.apply(this, args); };
    t.after(() => { type.prototype.advance = advance; });
  }
  const {advance: breathe} = Air.prototype;
  let low = false, drawn = 0;
  Air.prototype.advance = function(...rest) { while (low && this.level > 9) breathe.call(this, -1); return breathe.apply(this, rest); };
  globalThis.flocked = members => { drawn = members.length; };
  t.after(() => { Air.prototype.advance = breathe; delete globalThis.flocked; });
  for (const seed of [3, 5]) {
    low = false;
    const game = await load(`?try=turtles&seed=${seed}`, {...seasoned}), states = [];
    begin(game);
    game.frame();
    for (let i = 0; i < 1100 && !states.includes('leaving'); i++) {
      game.frame();
      const {state, members, busy} = live.turtles;
      if (state !== states.at(-1)) states.push(state);
      assert.equal(drawn, members.length);
      if (!busy) continue;
      for (const [name, other] of Object.entries(live)) if (name !== 'turtles') assert.ok(!other.busy && !other.current && !other.state, `${name} with seed ${seed}`);
      assert.ok(live.encounters.hold);
    }
    assert.deepEqual(states.filter(Boolean), ['coming', 'together', 'leaving']);
    const again = await load(`?try=turtles&seed=${seed}`, {...seasoned});
    begin(again);
    for (let i = 0; i < 600 && !(live.turtles.state === 'together' && live.turtles.age > 3); i++) again.frame();
    assert.equal(live.turtles.state, 'together');
    low = true;
    again.frame();
    again.frame();
    assert.equal(live.turtles.state, 'leaving');
  }
});

test('a rainbow fish and a fast ride never overlap, whichever is due first, from a link or in an ordinary dive', async t => {
  let race;
  const {advance} = Race.prototype;
  Race.prototype.advance = function(...args) { race = this; return advance.apply(this, args); };
  // No shark or wall of jellyfish comes, or it would take the turn of whichever is due.
  for (const type of [Encounters, JellyWall]) type.prototype.advance = function() { this.wait = 999; };
  for (const link of ['?try=course1&seed=2', '?seed=2', '?try=deeprace&seed=2']) {
    const {game, seen, until} = await riders(t, link, {...seasoned}), both = () => race.busy && seen.rides.busy;
    begin(game);
    game.run(1);
    // Both are due all the time from here, during the ride, the offer of another try, the try itself and the race.
    const keen = (seconds, done, what) => until(seconds, () => {
      if (!race.busy) race.wait = 0;
      if (!seen.rides.busy) seen.rides.wait = 0;
      assert.ok(!both(), `${link}: both ${what}`);
      return done();
    }, what);
    if (!link.includes('race')) {
      if (!seen.rides.ring) offer(seen);
      keen(16, () => seen.rides.on, 'on the way to the ring');
      keen(60, () => seen.rides.offering, 'on the ride');
      keen(5, () => seen.rides.ride === null, 'during the offer');
      game.get('retry').onclick();
      keen(16, () => seen.rides.on, 'after Try again');
      keen(60, () => seen.rides.offering, 'on the second try');
    }
    keen(80, () => !seen.rides.busy, 'before the race');
    // A rainbow fish that's caught, with the ring due all through its race.
    seen.rides.wait = 999;
    if (!race.busy) {
      Object.assign(seen.turtle, {x: -220, z: -580, heading: 2, yaw: 2, depth: 5, turn: 0});
      const live = race, made = new Race(3, 'soon');
      for (let i = 0; i < 6000 && !made.floating; i++) made.advance(seen.turtle, 0, {air: 90, calm: true, alone: true}, () => {});
      race = live;
      race.floating = made.floating;
    }
    // The turtle waits in front of it for ten seconds, which is long enough for a ring to come, and then goes after it.
    const {x, z} = seen.turtle;
    for (let i = 0; i < 500 && !race.on; i++) {
      const f = race.floating;
      if (i < 200) Object.assign(seen.turtle, {x, z});
      Object.assign(seen.turtle, {heading: Math.atan2(f.x-seen.turtle.x, seen.turtle.z-f.z), depth: f.depth});
      seen.rides.wait = 0;
      game.frame();
      assert.ok(!both(), `${link}: both with a rainbow fish about`);
    }
    assert.ok(race.on, `${link}: no race`);
    for (let i = 0; i < 660; i++) {
      if (!seen.rides.busy) seen.rides.wait = 0;
      game.frame();
      assert.ok(!both(), `${link}: both in the race`);
    }
    // A link for trying a race starts one by itself, and that has to wait for a ride too.
    if (link.includes('race')) {
      race.wait = 999;
      until(10, () => !race.busy && !seen.rides.busy, 'still going');
      offer(seen);
      keen(16, () => seen.rides.on, 'on the way to the ring');
      keen(60, () => seen.rides.offering, 'on the ride');
    }
  }
});

test('the first fast ride waits while a card says what it is for, once, and never for someone still learning to swim', async t => {
  const cards = [];
  globalThis.trained = then => cards.push(then);
  t.after(() => { delete globalThis.trained; });
  const {game, seen, until} = await riders(t, '', {...seasoned, turtleTideCoached: '0'});
  begin(game);
  game.run(4);
  offer(seen);
  until(12, () => cards.length, 'no card');
  assert.equal(game.phase(), 'paused');
  assert.ok(seen.rides.on && game.get('main').hidden);
  const {s} = seen.rides.ride;
  game.run(20);
  assert.equal(seen.rides.ride.s, s);
  assert.notEqual(localStorage.getItem('turtleTideCoached'), '1');
  cards[0]();
  assert.equal(game.phase(), 'countdown');
  while (game.phase() === 'countdown') game.frame();
  assert.equal(localStorage.getItem('turtleTideCoached'), '1');
  until(60, () => seen.rides.offering, 'not over');
  assert.match(game.get('hint').textContent, /Your training ride made you fitter, so you can swim for longer:\n\+\d seconds? of oxygen\n\+\d+ seconds of energy/);
  game.get('retry').onclick();
  until(16, () => seen.rides.on, 'not on again');
  game.run(1);
  assert.ok(cards.length === 1 && game.phase() === 'playing');
  const learner = await riders(t, '', {turtleTideDives: '[2]', turtleTidePractice: '2', turtleTideCoached: '0'});
  begin(learner.game);
  learner.game.run(4);
  offer(learner.seen);
  learner.until(12, () => learner.seen.rides.on, 'not on');
  learner.game.run(1);
  assert.ok(cards.length === 1 && learner.game.phase() === 'playing' && localStorage.getItem('turtleTideCoached') !== '1');
});

test('nothing else comes while there is a ring or a ride', async t => {
  const names = {encounters: Encounters, pod: Pod, turtles: Turtles, harmless: Harmless, leap: Leap, wall: JellyWall, litter: Litter, ships: Trawler, race: Race};
  const live = {};
  for (const [name, type] of Object.entries(names)) {
    const {advance} = type.prototype;
    type.prototype.advance = function(...args) { live[name] = this; return advance.apply(this, args); };
    t.after(() => { type.prototype.advance = advance; });
  }
  for (const seed of [3, 4, 5]) {
    const {game, seen} = await riders(t, `?seed=${seed}`, {...seasoned});
    begin(game);
    game.run(20);
    Object.assign(live.litter, {pieces: [], snag: null}); // A ring never comes while there's litter close by.
    offer(seen, seed-2);
    // Only what was there already can still be there.
    const had = Object.keys(live).filter(name => live[name].busy || live[name].current || live[name].state);
    let rode = false;
    for (let i = 0; i < 1400 && (seen.rides.busy); i++) {
      game.frame();
      const {ring} = seen.rides;
      if (ring) seen.turtle.depth += Math.max(-.2, Math.min(.2, ring.depth-seen.turtle.depth));
      rode ||= seen.rides.on;
      for (const name of Object.keys(live)) if (!had.includes(name)) assert.ok(!live[name].busy && !live[name].current && !live[name].state, `${name} with seed ${seed}`);
      assert.ok(!game.get('hint').textContent || ['ride', 'stars'].includes(game.get('hint').dataset.from) || i < 60, game.get('hint').textContent);
    }
    assert.ok(rode && seen.events.includes('end'), `seed ${seed}`);
  }
});


// The same for the great current.
async function drifters(t, search, saved, realTime) {
  const seen = {events: []}, names = {encounters: Encounters, pod: Pod, turtles: Turtles, harmless: Harmless, leap: Leap, wall: JellyWall, litter: Litter, ships: Trawler, race: Race, rides: Rides};
  const {advance} = Current.prototype;
  Current.prototype.advance = function(turtle, options, on) {
    Object.assign(seen, {current: this, turtle, options});
    return advance.call(this, turtle, options, (event, ...rest) => { seen.events.push(event); return on(event, ...rest); });
  };
  t.after(() => { Current.prototype.advance = advance; });
  for (const [name, type] of Object.entries(names)) {
    const {advance: usual} = type.prototype;
    type.prototype.advance = function(...args) { seen[name] = this; return usual.apply(this, args); };
    t.after(() => { type.prototype.advance = usual; });
  }
  // Litter that lies near divers doesn't come to the turtle.
  const others = () => Object.keys(names).filter(name => name==='litter' ? seen.litter.snag || seen.litter.pieces.some(p => !p.lies) : seen[name].busy || seen[name].current || seen[name].state);
  const game = await load(search, saved, realTime);
  // Put the turtle in the middle of it.
  const put = (s = 200) => { const {x, z, yaw} = way.at(s); Object.assign(seen.turtle, {x, z, heading: yaw, yaw, depth: 7, turn: 0, push: 0}); };
  return {game, seen, others, put};
}

test('the link to the great current has its words, goes in with a splash, and nothing dangerous comes in it or where it lets go', async t => {
  for (const seed of [2, 6]) {
    const heard = [], drawn = [], {game, seen, others} = await drifters(t, `?try=current&seed=${seed}`, {...seasoned});
    globalThis.heard = (...args) => heard.push(args);
    globalThis.flowed = current => drawn.push(current);
    t.after(() => { delete globalThis.heard; delete globalThis.flowed; });
    begin(game);
    game.run(2);
    assert.match(game.get('hint').textContent, /great big current/);
    for (let i = 0; i < 300 && !seen.current.on; i++) game.frame();
    assert.ok(seen.current.on && drawn.at(-1) === seen.current && heard.some(([name, way_]) => name === 'rush' && way_ === 'in'));
    const energy = game.energy(), air = game.air();
    game.run(1);
    assert.match(game.get('hint').textContent, /Swim out/);
    let ran = 1;
    while (seen.current.on && ran < 90) { game.frame(); ran += .05; assert.deepEqual(others(), []); }
    assert.ok(seen.events.includes('end') && ran > 30, `${ran}`);
    // Half the oxygen, and no effort.
    assert.ok(Math.abs(air-game.air()-ran/2) < 2.5, `${air} to ${game.air()} in ${ran}`);
    assert.ok(game.energy() >= energy-1);
    for (let i = 0; i < 160; i++) { game.frame(); assert.deepEqual(others(), []); }
    assert.equal(game.phase(), 'playing');
  }
});

test('the twisty current link leads straight into the first turn and safely out towards the beach', async t => {
  const {game, seen, others} = await drifters(t, '?try=current2&seed=6', {...seasoned});
  begin(game);
  game.run(2);
  assert.match(game.get('hint').textContent, /twisty current/);
  for (let i = 0; i < 160 && !seen.current.on; i++) game.frame();
  assert.ok(seen.current.on && seen.current.route.id === 'current2');
  for (let i = 0; i < 500 && seen.current.on; i++) {
    game.frame();
    assert.deepEqual(others(), []);
  }
  assert.ok(seen.events.includes('end') && seen.turtle.z > -110);
});

test('the great current waits through a pause, and climbing in it reaches the air in a low oxygen warning', async t => {
  const {game, seen, put} = await drifters(t, '', {...seasoned});
  begin(game);
  game.run(3);
  put();
  game.run(3);
  assert.ok(seen.current.on);
  const {s} = seen.current, {x, z} = seen.turtle;
  game.get('pause').onclick();
  game.run(10);
  assert.deepEqual([seen.current.s, seen.turtle.x, seen.turtle.z], [s, x, z]);
  game.get('play').onclick();
  while (game.phase() === 'countdown') game.frame();
  const from = seen.current.s;
  game.run(.3);
  assert.ok((seen.current.s-from)/.3 < 8);
  const {advance: breathe} = Air.prototype;
  let low = true;
  Air.prototype.advance = function(...rest) { while (low && this.level > 9) breathe.call(this, -1); return breathe.apply(this, rest); };
  t.after(() => { Air.prototype.advance = breathe; });
  game.run(.2);
  assert.ok(seen.options.warned);
  game.press('ArrowDown');
  let ran = 0;
  while (!game.get('main').dataset.breathing?.includes('true') && seen.turtle.depth > .02 && ran < 5) { game.frame(); ran += .05; }
  assert.ok(ran < 3, `${ran}`);
  low = false;
  game.run(1.5);
  game.emit('keyup', {key: 'ArrowDown'});
  assert.ok(game.air() > 85 && !seen.current.on && game.phase() === 'playing');
});

test('a dive closed in the great current carries on in it, and a new dive starts without it', async t => {
  const {game, seen, put} = await drifters(t, '', {...seasoned});
  begin(game);
  game.run(3);
  put();
  game.run(4);
  assert.ok(seen.current.on);
  game.emit('pagehide');
  const again = await load('', localStorage, 60_000);
  begin(again);
  assert.ok(Math.hypot(seen.turtle.x-way.at(seen.current.s).x, seen.turtle.z-way.at(seen.current.s).z) < river.wide);
  again.run(2);
  assert.ok(seen.current.on && again.phase() === 'playing');
  again.get('pause').onclick();
  again.get('finish').onclick();
  assert.equal(again.phase(), 'finished');
  begin(again);
  again.run(1);
  assert.ok(!seen.current.on && !seen.current.busy && !again.get('hint').textContent);
  again.run(carrying.after+1);
  assert.equal(again.phase(), 'playing');
});

test('the great current never takes the turtle with a shark or a ship about, or in the lesson', async t => {
  const {game, seen, put} = await drifters(t, '', {...seasoned});
  begin(game);
  game.run(3);
  for (const [name, key] of [['ships', 'busy'], ['encounters', 'current'], ['wall', 'busy'], ['litter', 'busy']]) {
    const own = key === 'current' ? {kind: 'shark', members: [], leaving: 0} : true;
    Object.defineProperty(seen[name], key, {get: () => own, set() {}, configurable: true});
    seen[name].advance = () => 0;
    put();
    game.run(.3);
    assert.ok(!seen.current.on && !seen.options.open, name);
    delete seen[name][key];
    delete seen[name].advance;
    if (name === 'encounters') seen[name].current = null;
  }
  put();
  game.run(.3);
  assert.ok(seen.current.on);
  const learner = await drifters(t, '', {turtleTideLearnt: undefined, turtleTideJoined: undefined, turtleTideCoached: undefined, turtleTideMapped: undefined});
  begin(learner.game);
  learner.game.run(6);
  learner.put();
  learner.game.run(.5);
  assert.ok(!learner.seen.current.on);
});

test('a harmless animal near the great current never keeps the turtle out of it', async t => {
  const {game, seen, put} = await drifters(t, '', {...seasoned});
  let tip;
  ReefShark.prototype.advance = function() { tip = this; };
  begin(game);
  game.run(3);
  const whale = {kind: 'whale', members: [], leaving: 0};
  for (const [name, animal, key, own] of [['a reef shark', tip, 'members', [{x: 0, z: -900, depth: 5, yaw: 0, pitch: 0}]], ['a whale going past', seen.encounters, 'current', whale], ['a submarine', seen.harmless, 'busy', true]]) {
    Object.defineProperty(animal, key, {get: () => own, set() {}, configurable: true});
    if (animal!==tip) animal.advance = () => 0;
    put();
    game.run(.3);
    assert.ok(seen.current.on, name);
    delete animal[key];
    delete animal.advance;
    if (key==='current') animal.current = null;
    // Out of it, and long enough for it to take the turtle again.
    seen.turtle.depth = 0;
    Object.assign(seen.turtle, {x: 0, z: -40});
    game.run(carrying.rests+.5);
    assert.ok(!seen.current.on);
  }
});

test('dolphins and other turtles that are visiting go when the great current takes the turtle', async t => {
  for (const [link, name, here] of [['dolphins', 'pod', 'playing'], ['turtles', 'turtles', 'together']]) for (const seed of [1, 2]) {
    const {game, seen, put} = await drifters(t, `?try=${link}&seed=${seed}`, {...seasoned});
    begin(game);
    game.run(1);
    const visit = seen[name], {turtle} = seen;
    for (let i = 0; i < 1200 && visit.state !== here; i++) game.frame();
    assert.equal(visit.state, here);
    const {x, z} = turtle;
    put(250);
    for (const m of visit.members) Object.assign(m, {x: m.x+turtle.x-x, z: m.z+turtle.z-z, target: null});
    game.run(.3);
    assert.ok(seen.current.on && visit.state === 'leaving', `${link} with seed ${seed}`);
    game.run(25);
    assert.ok(seen.current.on && !visit.state && !visit.members.length && game.phase() === 'playing');
  }
});

test('a whale never asks for a look at its face while the great current has the turtle', async t => {
  const {pace} = Faraway.prototype;
  let whales, conditions;
  Faraway.prototype.pace = function(...args) { whales = this; conditions = args[2]; return pace.apply(this, args); };
  t.after(() => { Faraway.prototype.pace = pace; });
  const {game, seen, put} = await drifters(t, '?try=humpbacks&seed=3', {...seasoned});
  begin(game);
  for (let i = 0; i < 1200 && !whales?.members.length; i++) game.frame();
  assert.ok(whales.members.length && !conditions.race);
  put();
  game.run(.3);
  assert.ok(seen.current.on);
  // Bring a whale to just ahead of the turtle, going the same way.
  const {advance} = Faraway.prototype;
  whales.advance = function(turtle, ...rest) {
    advance.call(this, turtle, ...rest);
    const whale = this.members.find(m => m.scale >= .9), way = turtle.heading-.5;
    if (whale) Object.assign(whale, {yaw: turtle.heading, clear: 1, x: turtle.x+12*Math.sin(way), z: turtle.z-12*Math.cos(way), depth: turtle.depth+1});
  };
  for (let i = 0; i < 100; i++) {
    game.frame();
    assert.ok(seen.current.on && !whales.friend.words && !whales.view(seen.turtle, 0, false));
  }
});

test('a fast ride never stops for a humpback, and its view stays on the way ahead', async t => {
  const {pace} = Faraway.prototype;
  let whales;
  Faraway.prototype.pace = function(...args) { whales = this; return pace.apply(this, args); };
  t.after(() => { Faraway.prototype.pace = pace; });
  const {game, seen, until} = await riders(t, '?try=humpbacks&seed=3', {...seasoned});
  begin(game);
  for (let i = 0; i < 1200 && !whales?.members.length; i++) game.frame();
  assert.ok(whales.members.length);
  offer(seen);
  until(12, () => seen.rides.on, 'not on');
  // Keep a whale just beside the turtle, going the same way.
  const {advance} = Faraway.prototype;
  whales.advance = function(turtle, ...rest) {
    advance.call(this, turtle, ...rest);
    const whale = this.members.find(m => m.scale >= .9), way = turtle.heading;
    if (whale) Object.assign(whale, {yaw: way, clear: 1, distance: 3, x: turtle.x+5*Math.cos(way), z: turtle.z+5*Math.sin(way), depth: turtle.depth+1});
  };
  for (let i = 0; i < 100; i++) {
    game.frame();
    assert.ok(seen.rides.on && whales.members.length && !whales.friend.with && !whales.friend.words && !whales.view(seen.turtle, 1, false));
  }
});

test('a stinging jellyfish of a wall close by keeps the view on the way ahead beside a humpback, and one further off doesn’t', async t => {
  for (const [distance, meets] of [[10, false], [30, true]]) {
    const seen = whales(t), crowd = crowds(t), game = await load('?try=humpbacks&seed=1&alongside=1');
    begin(game);
    for (let i = 0; i < 200 && !seen.live?.members[0]?.clear; i++) game.frame();
    const {body} = seen, m = {x: body.x+distance, z: body.z, depth: body.depth, distance, yaw: 0, pitch: 0, beat: 0};
    Object.defineProperty(crowd.wall, 'stinging', {get: () => [m]});
    game.run(1.2);
    seen.beside(1);
    game.run(1.5);
    assert.equal(seen.live.friend.with, meets, `${distance} m`);
  }
});

// Keep everything out that could speak over the words about friendly animals, or send them away.
function alone(t, ...stopped) {
  const still = () => {};
  for (const type of [Encounters, Race, Rides, JellyWall, Litter, Trawler, Meeting, Harmless, Faraway, ...stopped]) t.mock.method(type.prototype, 'advance', still);
  t.mock.method(Current.prototype, 'advance', still);
}
const joined = () => localStorage.getItem('turtleTideJoined');

test('the first friendly animals to swim with the turtle say so once ever, and it’s saved once it can be read', async t => {
  for (const [type, together] of [[Pod, 'playing'], [Turtles, 'together']]) {
    t.mock.restoreAll();
    alone(t, type === Pod ? Turtles : Pod);
    const {advance} = type.prototype;
    let live;
    t.mock.method(type.prototype, 'advance', function(body, now, on) {
      if (live !== this) Object.assign(body, {x: 80, z: -420, depth: 6}); // Open water, with plenty of room every way.
      live = this;
      if (!this.state && this.wait > 3) this.wait = 3;
      return advance.call(this, body, {...now, quiet: true, turn: true}, on);
    });
    const game = await load('', {...seasoned, turtleTideJoined: '0'}), hint = () => game.get('hint').textContent;
    begin(game);
    for (let i = 0; i < 900 && hint() !== befriending.text; i++) {
      game.frame();
      if (live?.state !== together) assert.notEqual(hint(), befriending.text);
    }
    assert.equal(hint(), befriending.text);
    assert.equal(live.state, together);
    assert.notEqual(joined(), '1');
    game.run(reading(befriending.text)-.5);
    assert.notEqual(joined(), '1');
    game.run(1.2);
    assert.deepEqual([joined(), hint()], ['1', befriending.text]);
    game.run(befriending.keeps);
    assert.equal(hint(), '');
    // Never again, in this dive or after a reload.
    const later = await load('', {...seasoned, turtleTideJoined: joined()});
    begin(later);
    for (let i = 0; i < 500; i++) {
      later.frame();
      assert.notEqual(later.get('hint').textContent, befriending.text);
    }
  }
});

test('the otter brings the words as it plays, and not as it rests or comes', async t => {
  alone(t, Pod, Turtles);
  t.after(() => { delete globalThis.beside; });
  const otter = {kind: 'otter', state: 'come'};
  globalThis.beside = (swim, add) => {
    Object.assign(otter, {x: swim.x+3*Math.sin(swim.yaw), z: swim.z-3*Math.cos(swim.yaw), depth: swim.depth});
    add('otter', otter, otter);
  };
  const game = await load('', {...seasoned, turtleTideJoined: '0'});
  begin(game);
  game.run(5);
  for (const state of ['rest', 'come', 'wait', 'bye']) {
    otter.state = state;
    game.run(.5);
    assert.notEqual(game.get('hint').textContent, befriending.text, state);
  }
  otter.state = 'face';
  game.run(.2);
  assert.equal(game.get('hint').textContent, befriending.text);
});

test('the words about friendly animals wait for the lesson, a race, a fast ride and a danger, and low oxygen clears them', async t => {
  t.after(() => { delete globalThis.beside; });
  const otter = {kind: 'otter', state: 'spin'};
  globalThis.beside = (swim, add) => {
    Object.assign(otter, {x: swim.x+3*Math.sin(swim.yaw), z: swim.z-3*Math.cos(swim.yaw), depth: swim.depth});
    add('otter', otter, otter);
  };
  const says = game => game.get('hint').textContent === befriending.text;
  // The first lesson.
  alone(t, Pod, Turtles);
  const first = await load('', {turtleTideLearnt: '0', turtleTideWelcomed: '1', turtleTideJoined: '0'});
  begin(first);
  first.run(6);
  assert.ok(!says(first));
  globalThis.skipped();
  first.run(.2);
  assert.ok(says(first));
  for (const [type, name] of [[Race, 'busy'], [Rides, 'busy'], [JellyWall, 'busy'], [Danger, 'coming']]) {
    let on = true;
    const own = Object.getOwnPropertyDescriptor(type.prototype, name);
    const {advance} = type.prototype;
    if (own) Object.defineProperty(type.prototype, name, {configurable: true, get: () => on});
    else t.mock.method(type.prototype, 'advance', function(...args) { advance.apply(this, args); this[name] = Number(on); });
    const game = await load('', {...seasoned, turtleTideJoined: '0'});
    begin(game);
    game.run(5);
    assert.ok(!says(game), `${type.name} ${name}`);
    on = false;
    game.run(.3);
    assert.ok(says(game), `after ${type.name} ${name}`);
    on = true;
    game.run(.1);
    assert.ok(!says(game) && joined() !== '1', `it goes at once for ${type.name} ${name}`);
    if (own) Object.defineProperty(type.prototype, name, own);
    else type.prototype.advance.mock.restore();
  }
  const {advance: breathe} = Air.prototype;
  let low = false;
  t.mock.method(Air.prototype, 'advance', function(...rest) { while (low && this.level > 9) breathe.call(this, -1); return breathe.apply(this, rest); });
  const game = await load('', {...seasoned, turtleTideJoined: '0'});
  begin(game);
  game.run(5);
  low = true;
  game.run(.1);
  assert.ok(!says(game));
});

test('the dolphins’ link says that they can be swum with to anyone who hasn’t read it, and saves nothing', async t => {
  alone(t, Turtles);
  for (const [had, wanted] of [['0', true], ['1', false]]) {
    const game = await load('?try=dolphins&seed=3', {...seasoned, turtleTideJoined: had});
    let said = false;
    begin(game);
    for (let i = 0; i < 700; i++) {
      game.frame();
      said ||= game.get('hint').textContent === befriending.text;
    }
    assert.deepEqual([said, joined()], [wanted, had]);
  }
});

// A dive with a seahorse beside it, whose box is up. `globalThis.show` presses "Show me".
async function besideOne(t, search = '?try=what&seed=7') {
  const m = {}, seen = {...watch(t), box: null, card: null, bounds: []}, live = watch(t);
  t.after(() => { for (const name of ['boxed', 'carded', 'beside', 'asked', 'shown', 'shut', 'met', 'lived', 'reduced']) delete globalThis[name]; });
  globalThis.boxed = (subject, body, still, dt, shows, looking) => { seen.box = {subject, shows, looking}; };
  globalThis.lived = (swim, time) => { seen.time = time; };
  let at;
  globalThis.beside = (swim, add) => { at ??= {x: swim.x+15*Math.sin(swim.heading), z: swim.z-15*Math.cos(swim.heading), depth: 3}; add('seahorse', m, at); };
  const game = await load(search);
  begin(game);
  for (let i = 0; i < 200 && !seen.box?.shows; i++) game.frame();
  assert.ok(seen.box.shows && !seen.box.looking);
  return {game, seen, live};
}

test('Show me holds the dive while the camera looks at the animal, and then it goes on from the same place', async t => {
  const {game, seen, live: {energy, body, speeds}} = await besideOne(t), was = {air: game.air(), level: energy.level, x: body.x, z: body.z, steps: speeds.length}, {time} = seen;
  game.press('KeyV');
  let looked = 0;
  for (let i = 0; i < 300 && speeds.length === was.steps; i++) {
    game.frame();
    looked += !!seen.box.looking;
    if (speeds.length === was.steps) assert.deepEqual([energy.level, game.air(), game.phase()], [was.level, was.air, 'playing']);
  }
  assert.ok(looked*.05 > 4 && looked*.05 < 8, `${looked*.05}`);
  assert.ok(seen.time-time > 5); // The water and the animals went on moving.
  assert.ok(Math.hypot(body.x-was.x, body.z-was.z) < .7);
  game.run(1);
  assert.ok(speeds.length > was.steps+100 && Math.hypot(body.x-was.x, body.z-was.z) > 1);
});

test('Show me goes back to an animal that the turtle has swum past, for as long as its box is there', async t => {
  const {game, seen, live: {body, speeds}} = await besideOne(t), at = {depth: 3}, look = beside;
  let far = 20;
  globalThis.beside = (swim, add) => { look(swim, (kind, first) => { Object.assign(at, {x: body.x-far*Math.sin(body.heading), z: body.z+far*Math.cos(body.heading)}); add(kind, first, at); }); };
  game.run(1.6);
  assert.ok(seen.box.subject.gone && seen.box.shows && !seen.box.looking);
  far = 40;
  game.run(1);
  assert.ok(seen.box.subject.gone && !seen.box.shows);
  far = 20;
  game.run(1);
  assert.ok(seen.box.shows);
  const steps = speeds.length;
  game.press('KeyV');
  game.run(3);
  assert.ok(seen.box.looking && speeds.length === steps);
});

test('steering, Escape or Show me again ends the look early, and none of them pauses the dive', async t => {
  for (const leave of [game => game.press('ArrowRight'), game => game.press('Escape'), game => game.press('KeyV')]) {
    const {game, seen, live: {speeds}} = await besideOne(t), steps = speeds.length;
    game.press('KeyV');
    game.run(2);
    assert.ok(seen.box.looking && speeds.length === steps);
    leave(game);
    game.run(.3);
    assert.ok(!seen.box.looking);
    game.run(1.6);
    assert.equal(game.phase(), 'playing');
    assert.ok(speeds.length > steps);
  }
});

test('the words about the animal have their own Show me, which looks once the dive is on again', async t => {
  const {game, seen, live: {speeds}} = await besideOne(t);
  asked();
  peeked();
  shut();
  while (game.phase() === 'countdown') game.frame();
  game.run(2);
  const steps = speeds.length;
  game.run(1);
  assert.ok(seen.box.looking && speeds.length === steps);
  assert.ok(seen.box.subject.ringed); // A ring round it, with no box.
  game.run(8);
  assert.ok(!seen.box.looking && !seen.box.subject?.ringed && speeds.length > steps);
});

test('finding what was asked for from the ocean book turns the camera to it, and then the dive goes on', async t => {
  const {game, seen, live: {speeds}} = await besideOne(t);
  wardrobe.seek('seahorse');
  for (let i = 0; i < 400 && !seen.box.looking; i++) game.frame();
  assert.ok(seen.box.looking);
  const steps = speeds.length;
  // Still pressing to turn there doesn't send the camera back.
  for (let i = 0; i < 5; i++) {
    game.press('ArrowRight');
    game.run(.3);
  }
  assert.ok(seen.box.looking);
  assert.equal(speeds.length, steps);
  assert.ok(seen.box.subject.found && seen.box.shows); // With a box for the words about it, and "Go back".
  asked();
  assert.ok(shown==='seahorse' && !peeked); // The camera has just shown it, so the words have no "Show me".
  shut();
  while (game.phase() === 'countdown') game.frame();
  game.run(14);
  assert.ok(!seen.box.looking && !seen.box.subject?.found && speeds.length > steps);
});

test('opening the facts, pausing or leaving the game in the middle of a look is safe', async t => {
  const {game, seen, live: {speeds, energy}} = await besideOne(t);
  game.press('KeyV');
  game.run(2);
  const steps = speeds.length, {level} = energy;
  asked();
  assert.deepEqual([game.phase(), shown], ['paused', 'seahorse']);
  shut();
  game.run(2.9);
  assert.deepEqual([game.phase(), speeds.length, energy.level], ['countdown', steps, level]);
  game.run(.3); // The camera is already back, so nothing is left to wait for.
  assert.ok(game.phase() === 'playing' && speeds.length > steps);
  for (const stop of [other => other.get('pause').onclick(), other => other.emit('blur')]) {
    const {game: other, live} = await besideOne(t);
    other.press('KeyV');
    other.run(1.5);
    stop(other);
    assert.equal(other.phase(), 'paused');
    begin(other);
    other.run(2);
    assert.ok(other.phase() === 'playing' && live.speeds.at(-1) > 0);
    const {length} = live.speeds;
    other.run(.5);
    assert.ok(live.speeds.length > length);
    other.get('pause').onclick();
    other.get('finish').onclick();
    begin(other);
    other.run(.5);
    assert.equal(other.phase(), 'playing');
  }
});

test('looking at what a challenge asks for never counts as finding it, and the challenge goes on after the facts', async t => {
  const m = {}, at = {}, seen = {};
  t.after(() => { for (const name of ['boxed', 'carded', 'beside', 'asked', 'shown', 'shut', 'met']) delete globalThis[name]; });
  globalThis.boxed = subject => { seen.subject = subject; };
  globalThis.carded = (challenge, way, dt, idle, shows, looking) => Object.assign(seen, {challenge, shows, looking});
  globalThis.beside = (swim, add) => {
    if (seen.challenge?.now?.kind !== 'stingray' || !seen.placed) Object.assign(at, {x: swim.x+22*Math.sin(swim.heading), z: swim.z-22*Math.cos(swim.heading), depth: swim.depth+1});
    seen.placed ||= seen.challenge?.now?.kind === 'stingray';
    add('stingray', m, at);
  };
  const game = await load('?try=challenge&target=stingray&seed=3');
  begin(game);
  for (let i = 0; i < 200 && !seen.shows; i++) game.frame();
  assert.ok(seen.shows && !seen.looking && !seen.subject);
  const {now} = seen.challenge, {age} = seen.challenge;
  game.press('KeyV');
  game.run(3);
  assert.ok(seen.looking && seen.subject.kind === 'stingray');
  assert.deepEqual([seen.challenge.now, seen.challenge.done, seen.challenge.age], [now, false, age]);
  asked();
  assert.equal(shown, 'stingray');
  shut();
  game.run(3.2);
  assert.equal(game.phase(), 'playing');
  assert.equal(seen.challenge.now, now);
  assert.ok(!seen.challenge.done && !seen.looking && !seen.subject);
});

test('with reduced motion, Show me fades to the animal and back, and still holds the dive', async t => {
  const {game, live: {speeds}} = await besideOne(t), steps = speeds.length, veils = [];
  globalThis.reduced = true;
  game.press('KeyV');
  for (let i = 0; i < 200 && speeds.length === steps; i++) {
    game.frame();
    veils.push(Number(game.get('veil').style.opacity));
  }
  const peaks = veils.filter((v, i) => v > .8 && !(veils[i-1] > .8));
  assert.equal(peaks.length, 2, `${veils}`);
  assert.equal(veils.at(-1), 0);
});

test('the first finds go into the book one at a time, and one that was cut short is shown again', async t => {
  const {advance} = What.prototype, found = [];
  t.after(() => {
    What.prototype.advance = advance;
    delete globalThis.slowly;
  });
  globalThis.slowly = true;
  What.prototype.advance = () => { // Nothing but these is ever met.
    for (const kind of found.splice(0)) globalThis.met[kind] = 0;
    return false;
  };
  const game = await load('', {turtleTidePractice: '99'}), book = globalThis.booked;
  assert.deepEqual(book.counts, [1]);
  begin(game);
  for (let i = 0; i < 200 && !book.finding; i++) {
    if (i === 60) found.push('octopus', 'puffer');
    game.frame();
  }
  assert.deepEqual(book.finds, ['an octopus']);
  assert.equal(book.counts.at(-1), 1);
  game.press('Escape');
  assert.equal(game.phase(), 'paused');
  assert.equal(book.drops, 1);
  begin(game);
  for (let i = 0; i < 200 && !book.finding; i++) game.frame();
  assert.deepEqual(book.finds, ['an octopus', 'an octopus']);
  book.arrive();
  assert.equal(book.counts.at(-1), 2);
  for (let i = 0; i < 200 && !book.finding; i++) game.frame();
  assert.equal(book.finds.at(-1), 'a pufferfish');
  book.arrive();
  assert.equal(book.counts.at(-1), 3);
});

test('someone who has already played has everything counted, and is shown none of the first finds', async () => {
  const game = await load('', {turtleTidePractice: '99', turtleTideAnimals: '{"octopus":3,"humpback":1,"gold":0,"clown":1}'}), book = globalThis.booked;
  assert.deepEqual(book.counts, [5]);
  begin(game);
  game.run(15);
  assert.deepEqual(book.finds, []);
});

test('the book and “What is this?” stay quiet until a new player has learnt to swim and “You’ve got it!” has gone', async t => {
  const {advance} = What.prototype, found = [], update = GameState.prototype.update;
  let state, asks = false; // Whether a box could have come.
  t.after(() => {
    What.prototype.advance = advance;
    GameState.prototype.update = update;
  });
  GameState.prototype.update = function(values) {
    state = this;
    return update.call(this, values);
  };
  What.prototype.advance = (turtle, dt, {quiet, telling}) => {
    asks ||= quiet || telling;
    for (const kind of found.splice(0)) globalThis.met[kind] = 0;
    return false;
  };
  const game = await load('', {turtleTideLearnt: '0', turtleTideWelcomed: '1'}), book = globalThis.booked;
  const quiet = () => assert.deepEqual([book.hushed, book.finds, book.bounces, asks], [true, [], undefined, false]);
  begin(game);
  found.push('ruby', 'octopus', 'puffer', 'clown', 'tang');
  game.run(2);
  quiet();
  globalThis.skipped(); // The guide goes on after the lesson.
  game.run(1);
  assert.ok(state.practice < guiding.enough);
  quiet();
  state.update({practice: guiding.enough-1}); // The next fish is the last one.
  let praised = 0;
  for (let i = 0; i < 1200 && book.finds.length < 3 && game.phase() === 'playing'; i++) {
    game.frame();
    if (/got it/.test(state.cue)) {
      praised++;
      assert.deepEqual([book.finds, asks], [[], false]);
    }
  }
  assert.ok(praised > 20);
  assert.equal(book.hushed, false);
  assert.deepEqual(book.finds, ['a pufferfish', 'a clownfish', 'a blue tang']);
  for (let i = 0; i < 200 && !asks && game.phase() === 'playing'; i++) game.frame();
  assert.ok(asks);
});

test('the page that reaches a goal wins a shell, once the find has gone into the book, and it’s still on after a reload', async t => {
  const {advance} = What.prototype, found = [], kinds = order, saved = new Map(Object.entries({...played, turtleTidePractice: '99', turtleTideAnimals: JSON.stringify(Object.fromEntries(kinds.slice(0, 14).map(k => [k, 1])))}));
  const storage = {getItem: k => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, String(v)), removeItem: k => saved.delete(k)};
  t.after(() => { What.prototype.advance = advance; });
  What.prototype.advance = () => {
    for (const kind of found.splice(0)) globalThis.met[kind] = 0;
    return false;
  };
  const game = await load('', storage), book = globalThis.booked;
  assert.equal(globalThis.wore, 'olive');
  begin(game);
  game.run(8);
  assert.deepEqual(book.finds, []);
  found.push(kinds[14]);
  for (let i = 0; i < 400 && !book.finds.length; i++) game.frame();
  assert.deepEqual([book.finds, globalThis.wore, saved.get('turtleTideShell'), saved.get('turtleTidePrizes')], [['You found 15 things and won the Clownfish shell!'], 'clown', 'clown', '15']);
  game.run(5);
  assert.equal(book.finds.length, 1);
  globalThis.wore = '';
  await load('', storage);
  assert.equal(globalThis.wore, 'clown');
});

test('no rainbow fish comes while a new shell’s card is up or just after it, and one cut short comes back', async t => {
  const animals = Object.fromEntries(order.slice(0, 15).map(k => [k, 1]));
  const seen = treats(t, {place: false}), advance = Race.prototype.advance;
  // A rainbow fish is due all the time.
  let offered = false;
  Race.prototype.advance = function(body, time, options, ...rest) {
    if (offered && !this.busy) this.wait = 0;
    advance.call(this, body, time, options, ...rest);
  };
  t.after(() => { Race.prototype.advance = advance; globalThis.slowly = false; });
  const game = await load('', {turtleTidePractice: '99', turtleTideAnimals: JSON.stringify(animals)}), book = globalThis.booked;
  globalThis.slowly = true;
  begin(game);
  for (let i = 0; i < 400 && !book.finds.length; i++) game.frame();
  assert.equal(book.finds.length, 1);
  offered = true;
  game.run(8);
  assert.ok(book.finding && !seen.live.floating);
  book.drop(); // As a danger does.
  for (let i = 0; i < 40 && book.finds.length < 2; i++) game.frame();
  assert.deepEqual([book.finds.length, book.finds[1], !!seen.live.floating], [2, book.finds[0], false]);
  book.arrive();
  game.run(1.5);
  assert.ok(!seen.live.floating);
  for (let i = 0; i < 1200 && !seen.live.floating; i++) game.frame();
  assert.ok(seen.live.floating);
});

test('winning night dives offers one at once while the dive waits, and Settings keeps the switch', async t => {
  t.after(() => { globalThis.slowly = false; });
  const animals = Object.fromEntries(order.slice(0, 31).map(k => [k, 1]));
  const win = async more => {
    globalThis.slowly = true;
    const game = await load('', {turtleTidePractice: '99', turtleTidePrizes: '15', turtleTideAnimals: JSON.stringify(animals), ...more}), book = globalThis.booked;
    begin(game);
    for (let i = 0; i < 400 && !book.finds.length; i++) game.frame();
    return {game, book, night: () => game.get('evening').attributes['aria-checked']};
  };
  const {game, book, night} = await win({}), air = () => game.get('air').value, was = air();
  assert.ok(book.asking && book.offer && game.get('evening').hidden);
  game.run(6);
  assert.deepEqual([air(), book.drops], [was, 0]);
  book.offer.chosen();
  assert.equal(night(), 'true');
  book.arrive();
  game.run(6);
  assert.ok(air() !== was && !game.get('evening').hidden);
  // A player who pauses is asked again, and one who would rather not keeps the day.
  const other = await win({});
  other.game.get('pause').onclick();
  assert.ok(other.book.drops === 1 && !other.book.asking);
  other.game.get('play').onclick();
  for (let i = 0; i < 600 && other.book.finds.length < 2; i++) other.game.frame();
  assert.ok(other.book.asking);
  other.book.arrive();
  assert.ok(other.night() !== 'true' && !other.game.get('evening').hidden);
  // Someone who has won it before, or whose sea is dark already, isn't asked.
  assert.ok(!(await win({turtleTidePrizes: '30'})).book.finds.length);
  assert.equal((await win({turtleTideNight: 'night'})).book.offer, null);
});

test('someone who passed goals before there were shells gets the best of them at the start of the next dive', async () => {
  const animals = Object.fromEntries(order.slice(0, 41).map(k => [k, 1]));
  const game = await load('', {turtleTidePractice: '99', turtleTideAnimals: JSON.stringify(animals)}), book = globalThis.booked;
  assert.equal(globalThis.wore, 'olive');
  begin(game);
  for (let i = 0; i < 400 && !book.finds.length; i++) game.frame();
  assert.deepEqual([book.finds, globalThis.wore], [['You found 40 things and won 3 new shells and night dives!'], 'rainbow']);
});

test('a new player with enough pages gets a shell only after “You’ve got it!” and the first finds', async () => {
  const animals = Object.fromEntries(order.slice(0, 20).map(k => [k, 0]));
  const game = await load('', {turtleTidePractice: '19', turtleTideAnimals: JSON.stringify(animals)}), book = globalThis.booked;
  begin(game);
  for (let i = 0; i < 1600 && book.finds.length < 4 && game.phase() === 'playing'; i++) {
    game.frame();
    if (book.finds.length < 4) assert.equal(globalThis.wore, 'olive');
  }
  assert.deepEqual([book.finds[3], globalThis.wore], ['You found 15 things and won the Clownfish shell!', 'clown']);
});

test('the golden shell brings one parade, which waits for “You’ve got it!” and is saved once it has been seen', async () => {
  const saved = new Map(Object.entries({...played, turtleTidePractice: '19', turtleTidePrizes: '50', turtleTideShell: 'gold'}));
  const storage = {getItem: k => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, String(v)), removeItem: k => saved.delete(k)};
  let due, seen;
  Parade.prototype.advance = (body, pod, mates, now, on) => {
    due = now.due;
    if (due && seen) on('seen');
  };
  const game = await load('', storage);
  begin(game);
  game.run(1);
  assert.equal(due, false);
  for (let i = 0; i < 1200 && !due && game.phase() === 'playing'; i++) game.frame();
  assert.deepEqual([due, saved.get('turtleTidePractice'), saved.get('turtleTideParaded')], [true, '20', undefined]);
  seen = true;
  game.run(1);
  assert.deepEqual([due, saved.get('turtleTideParaded')], [false, '1']);
});

test('someone who left before they had learnt to swim is shown the first finds once they have', async () => {
  const saved = {turtleTidePractice: '19', turtleTideAnimals: '{"octopus":0,"humpback":0,"gold":0,"clown":0,"tang":0}'};
  const game = await load('', saved), book = globalThis.booked;
  begin(game);
  for (let i = 0; i < 1200 && book.finds.length < 3 && game.phase() === 'playing'; i++) game.frame();
  assert.equal(book.finds.length, 3);
});

// A finger on the compass, which goes `across` pixels sideways before it lifts, `held` milliseconds after it went down. `while_` runs before it lifts.
function touch(game, {across = 0, held = 80, while_} = {}) {
  const {on} = game.get('compass'), at = (type, x, timeStamp) => on[type]?.({pointerId: 9, clientX: x, clientY: 700, button: 0, timeStamp});
  at('pointerdown', 195, 1000);
  if (across) at('pointermove', 195+across, 1040);
  while_?.();
  at('pointerup', 195+across, 1000+held);
  on.click({detail: 1});
}

test('a tap on the compass pauses for the map, and a drag from it steers', async t => {
  const seen = watch(t), game = await load('?try=map');
  // Pausing in the countdown would go back to the start, so a tap does nothing.
  game.get('play').onclick();
  touch(game);
  assert.equal(game.phase(), 'countdown');
  while (game.phase() === 'countdown') game.frame();
  game.run(2);
  const {heading} = seen.body;
  touch(game, {across: 120, while_: () => game.run(1)});
  assert.equal(game.phase(), 'playing');
  assert.ok(seen.body.heading > heading+.3);
  // A thumb that only rests there isn't asking for the map.
  touch(game, {held: 2000});
  assert.equal(game.phase(), 'playing');
  touch(game);
  assert.deepEqual([game.phase(), game.get('map').hidden], ['paused', false]);
  game.get('play').onclick();
  assert.equal(game.phase(), 'playing');
  game.get('compass').on.click({detail: 0}); // A key press.
  assert.equal(game.phase(), 'paused');
});

test('a tap on the compass does nothing in the lesson or over “You’ve got it!”', async () => {
  let game = await load('', nobodyYet);
  begin(game);
  game.run(2);
  touch(game);
  assert.equal(game.phase(), 'playing');
  game = await load('', {turtleTidePractice: '19'});
  let cue = '';
  game.get('cue').append = beat => { cue = beat.dataset.cue; };
  begin(game);
  for (let i = 0; i < 1200 && cue !== 'You’ve got it!' && game.phase() === 'playing'; i++) game.frame();
  assert.equal(cue, 'You’ve got it!');
  touch(game);
  assert.equal(game.phase(), 'playing');
});

for (const [kind,name] of [['net','a fishing net'],['humpback','a humpback whale'],['dolphin','a dolphin'],['ridley','another turtle'],['flyingfish','the flying fish'],
  ['whaleshark','a whale shark'],['submarine','the submarine'],['moonjelly','the moon jellyfish']]) {
  test(name+' that’s asked for from the ocean book comes, whatever else is swimming about', async t => {
    t.mock.getter(Air.prototype, 'level', () => 90);
    t.mock.getter(Litter.prototype, 'busy', () => true);
    let came = false;
    const animals = nearby => nearby.length>0;
    const {advance} = Seek.prototype;
    t.mock.method(Seek.prototype, 'advance', function(body, options, ...rest) { came ||= !!this.kind && animals(options.about(this.kind)); return advance.call(this, body, options, ...rest); });
    t.after(() => delete globalThis.wardrobe);
    const game = await load('?try=book&seed=7', {...seasoned, turtleTidePractice: '20'});
    begin(game);
    game.run(3);
    wardrobe.seek(kind);
    for (let i=0; i<30 && !came; i++) game.run(2);
    assert.ok(came);
  });
}

test('what has just been found can be read about from the words that say so, when the camera can’t go to it', async t => {
  t.mock.getter(Air.prototype, 'level', () => 90);
  t.after(() => delete globalThis.wardrobe);
  const game = await load('?try=book&seed=7', {...seasoned, turtleTidePractice: '20'});
  begin(game);
  game.run(3);
  wardrobe.seek('net');
  const book = globalThis.booked;
  for (let i=0; i<60 && book.button?.asks!=='Tell me more'; i++) game.run(2);
  assert.equal(book.button?.asks, 'Tell me more');
  book.button.press();
  assert.equal(game.phase(), 'paused');
  assert.equal(globalThis.shown, 'net');
  globalThis.shut();
  assert.equal(game.phase(), 'countdown');
});

test('the rescue link leaves time to struggle, then a helping hand saves air and keeps the bag', async t => {
  const {game,seen,until} = await tried(t,'rescue',1,{});
  until(12,()=>seen.litter?.snag);
  const {litter} = seen, {piece} = litter.snag;
  until(6,()=>litter.rescue.helping);
  assert.ok(litter.snag.age>1.6);
  const before = game.air();
  until(2,()=>!litter.snag);
  assert.ok(piece.held && piece.grip);
  until(2,()=>litter.rescue.wave);
  assert.equal(game.air(),before);
  game.run(2);
  assert.ok(piece.held && !litter.rescue.helping && !litter.rescue.wave);
});

test('swimming up during the reach frees the turtle without a rescue', async t => {
  const {game,seen,until} = await tried(t,'rescue',7,{});
  until(12,()=>seen.litter?.rescue.helping);
  const {litter} = seen, {piece} = litter.snag;
  game.press('ArrowDown');
  until(1,()=>!litter.rescue.helping);
  until(4,()=>!litter.snag);
  assert.ok(piece.slipped && !piece.held && !litter.rescue.wave);
});
