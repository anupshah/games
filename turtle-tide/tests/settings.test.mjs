import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { Air } from '../turtle/air.js';
import { Encounters } from '../life/encounters.js';
import { GameState } from '../state.js';
import { Context } from './audio-context.mjs';

// Run the real game loop with the real audio and music, and only the drawing
// replaced. These check when things play, not what they sound like.
const stubs = {
  three: `
    class Any { layers = {enable() {}}; rotation = {}; position = {set() {}}; updateProjectionMatrix() {}
      setPixelRatio() {} setSize() {} render() {} compile() {} }
    export { Any as WebGLRenderer, Any as PerspectiveCamera, Any as Scene };`,
  './sea/water.js': 'export const water = () => ({solid: null, uniforms: {night: {value: 0}}, update() {}, prepare() {}, above() {}});',
  './sea/reef.js': 'export const reef = () => () => {};',
  './turtle/turtle.js': `export const turtle = () => {
    const position = {x: 0, y: 0, z: 0, set(x,y,z) { Object.assign(position,{x,y,z}); }};
    return {body: {position}, nose: {x: 0, y: .2, z: 0}, stroke: 0, shell: 'olive', wear() {}, pose: () => 0, mouth: () => ({x: 0, y: 0, z: 0})};
  };`,
  './screen/tank.js': 'export const tank = () => ({draw() {}, prepare() {}});',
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
  './screen/what-panel.js': 'export const whatPanel = () => ({open: false, show() {}, choose() {}, hide() {}});'
};
// Note what the game asks of the music, and pass it on.
const tune = new URL('../sound/music.js', import.meta.url).href;
const listening = `
  import {createMusic as real} from '${tune}?real';
  export const createMusic = (...args) => new Proxy(real(...args), {get: (music, name) => (...rest) => {
    if (name !== 'play') globalThis.asked.push(name);
    return music[name](...rest);
  }});`;
const script = code => ({url: 'data:text/javascript,' + encodeURIComponent(code), shortCircuit: true});
registerHooks({
  resolve(name, context, next) {
    if (name === './music.js' && context.parentURL?.endsWith('/audio.js')) return script(listening);
    const code = stubs[name];
    if (code && (name === 'three' || context.parentURL?.includes('/main.js'))) return script(code);
    return next(name, context);
  }
});

// Like a phone's browser, stay silent until a tap or key press resumes it.
let gesture = false;
class Browser extends Context {
  state = 'suspended';
  resume() {
    if (gesture) this.state = 'running';
    return Promise.resolve();
  }
  node(source) {
    const node = super.node(source), {connect} = node;
    node.connect = target => {
      node.to ??= target;
      return connect(target);
    };
    return node;
  }
}

// Meetings and running dry happen when a test asks for them.
let touched, dry = false;
const {get: level} = Object.getOwnPropertyDescriptor(Air.prototype, 'level');
Object.defineProperty(Air.prototype, 'level', {get() { return dry ? 0 : level.call(this); }});
Encounters.prototype.advance = function() {
  const reason = touched;
  touched = undefined;
  return reason;
};

let states = [];
const {update} = GameState.prototype;
GameState.prototype.update = function(changes) {
  if (!states.includes(this)) states.push(this);
  return update.call(this, changes);
};

const settle = () => new Promise(done => setTimeout(done));
let games = 0;
async function load({search = '', saved = {}} = {}) {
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
  let wall = 1_000_000, now = 0;
  Date.now = () => wall;
  const listen = (name, run) => (events[name] ??= []).push(run);
  Context.instances.length = 0;
  states = [];
  touched = undefined;
  dry = false;
  globalThis.asked = [];
  Object.assign(globalThis, {
    document: {body: element(), querySelector: name => get(name.replace(/^#/, '')), getElementById: get,
      createElement: element, addEventListener: listen, hidden: false},
    matchMedia: () => ({matches: false}), location: {search}, innerWidth: 390, innerHeight: 844,
    devicePixelRatio: 1, localStorage: store({turtleTideLearnt: '4', ...saved}), sessionStorage: store(), AudioContext: Browser,
    fetch: () => Promise.resolve({ok: true, arrayBuffer: () => Promise.resolve()}),
    requestAnimationFrame: run => frames.push(run), addEventListener: listen
  });
  globalThis.window = globalThis;
  await import('../main.js?' + ++games);

  const context = () => Context.instances[0];
  const emit = (name, event) => events[name]?.forEach(run => run(event));
  const act = run => {
    gesture = true;
    try { run(); } finally { gesture = false; }
  };
  const target = button => ({closest: name => name.includes('.audio') && button ? {} : null});
  const frame = (ms = 50) => {
    now += ms;
    wall += ms;
    context()?.advance(ms/1000);
    frames.shift()(now);
  };
  frame(0);
  await settle();

  // The effects and the music each have one volume between them and the speaker.
  const masters = () => context()?.nodes.filter(n => n.to === context().destination) ?? [];
  const opened = node => node?.gain.events.filter(e => e[0] === 'target' || e[0] === 'linear').at(-1)?.[1] > 0;
  const effects = () => masters().find(n => n.gain.value !== .42);
  // The tune goes through the control that drops it back for a danger.
  const front = () => context()?.nodes.find(n => n.to === masters().find(m => m.gain.value === .42));
  const tuneOut = () => front() && context().nodes.find(n => n.to === front());
  const waves = () => context()?.nodes.filter(n => n.source && n.loop && !n.buffer?.duration && n.ends === undefined) ?? [];

  const game = {
    get, frame, settle, context, emit, act, contexts: () => Context.instances.length,
    skip: ms => { wall += ms; },
    phase: () => get('main').dataset.phase,
    state: () => states.at(-1),
    saved: key => localStorage.getItem(key),
    run(seconds) { for (let i = 0; i < Math.round(seconds*20); i++) frame(); },
    // A click on a button. Its pointer goes down on the window first.
    tap(id) {
      act(() => {
        emit('pointerdown', {target: target(['cog', 'music', 'sound'].includes(id))});
        get(id).onclick();
      });
    },
    touch() { act(() => emit('pointerdown', {target: target(false)})); },
    press(key) { act(() => emit('keydown', {key, code: key, target: target(false), preventDefault() {}})); },
    blur() { emit('blur'); },
    hide() {
      document.hidden = true;
      emit('visibilitychange');
      document.hidden = false;
    },
    // What can be heard after a moment.
    hear() {
      frame();
      frame();
      const running = context()?.state === 'running';
      return [
        running && opened(effects()) && waves().length === 3 ? 'ocean' : '',
        running && opened(tuneOut()) ? 'music' : ''
      ].filter(Boolean).join(' ');
    },
    // Recordings started since `from`, which is what counts as an effect.
    recordings(from = 0) { return context()?.nodes.slice(from).filter(n => n.source && n.buffer?.duration) ?? []; },
    begin() {
      game.tap('play');
      while (game.phase() === 'countdown') frame();
    }
  };
  return game;
}

// Where a player can be, and how to get there from the start screen.
const phases = {
  ready: {audible: true, reach: game => game.touch()},
  countdown: {audible: true, reach: game => game.tap('play')},
  playing: {audible: true, reach: game => game.begin()},
  paused: {reach: game => { game.begin(); game.tap('pause'); }},
  finished: {reach: game => { game.begin(); game.tap('pause'); game.tap('finish'); }},
  over: {reach: game => { game.begin(); dry = true; game.run(.2); dry = false; }},
  met: {reach: game => { game.begin(); touched = 'shark'; game.run(.2); }},
  break: {reach: game => { game.begin(); game.skip(600_000); game.frame(); }},
  rested: {reach: game => { game.begin(); game.skip(600_000); game.frame(); game.skip(60_000); game.frame(); }}
};
// The ocean carries on through the countdown, and the tune waits for the dive.
const expected = (phase, sound, music) => !phases[phase].audible ? '' :
  [sound && 'ocean', music && phase !== 'countdown' && 'music'].filter(Boolean).join(' ');

for (const phase in phases) {
  test(`${phase}: Music and Sound each start and stop what should play there`, async () => {
    const game = await load();
    phases[phase].reach(game);
    assert.equal(game.phase() ?? 'ready', phase);
    assert.equal(game.hear(), expected(phase, true, true));
    for (const [button, sound, music] of [['sound', false, true], ['music', false, false], ['sound', true, false],
      ['music', true, true], ['music', true, false], ['sound', false, false], ['music', false, true], ['sound', true, true]]) {
      game.tap(button);
      assert.equal(game.hear(), expected(phase, sound, music), `after ${button}: sound ${sound}, music ${music}`);
      assert.equal(game.get('sound').attributes['aria-checked'], String(sound));
      assert.equal(game.get('music').attributes['aria-checked'], String(music));
      assert.equal(game.saved('turtleTideSound') ?? 'true', String(sound));
      assert.equal(game.saved('turtleTideMusic'), String(music));
    }
  });
}

test('nothing sounds until the first tap or key press', async () => {
  for (const first of [game => game.touch(), game => game.press('Shift'), game => game.press('Enter'), game => game.tap('play')]) {
    const game = await load();
    game.run(1);
    assert.equal(game.context().state, 'suspended');
    assert.equal(game.hear(), '');
    first(game);
    assert.equal(game.context().state, 'running');
    assert.match(game.hear(), /ocean/);
  }
});

test('on a phone, where sound only starts as the finger lifts, a tap on the start screen is enough', async () => {
  const game = await load();
  game.emit('pointerdown', {target: {closest: () => null}});
  assert.equal(game.hear(), '');
  game.act(() => game.emit('pointerup', {target: {closest: () => null}}));
  assert.equal(game.hear(), 'ocean music');
});

test('the 3 is heard when the audio takes a moment to start, and only the number on the screen after a long one', async () => {
  for (const seconds of [.05, 1.5]) {
    const game = await load();
    const context = game.context(), from = context.nodes.length;
    let start;
    context.resume = () => new Promise(done => { start = () => { context.state = 'running'; done(); }; });
    game.tap('play');
    game.run(seconds);
    assert.equal(game.recordings(from).length, 0);
    start();
    await game.settle();
    assert.equal(game.recordings(from).length, 1);
  }
});

test('sound that a phone call stops in a dive comes back by itself, or at the next touch', async () => {
  const game = await load();
  game.begin();
  assert.equal(game.hear(), 'ocean music');
  const context = game.context();
  context.state = 'interrupted';
  context.onstatechange();
  assert.equal(game.hear(), '');
  game.act(() => game.emit('pointerup', {target: {closest: () => null}}));
  assert.equal(game.phase(), 'playing');
  assert.equal(game.hear(), 'ocean music');
  context.state = 'suspended';
  game.act(() => context.onstatechange());
  assert.equal(game.hear(), 'ocean music');
  // A touch on the pause screen is still quiet.
  game.tap('pause');
  context.state = 'interrupted';
  game.act(() => { game.emit('pointerup', {target: {closest: () => null}}); context.onstatechange(); });
  assert.equal(context.state, 'interrupted');
});

test('the audio is turned off a few seconds into a pause, and carries on afterwards', async t => {
  const game = await load();
  game.begin();
  await game.settle();
  t.mock.timers.enable({apis: ['setTimeout']});
  game.tap('pause');
  t.mock.timers.tick(3000);
  assert.equal(game.context().state, 'running');
  game.tap('play');
  t.mock.timers.tick(10_000);
  assert.equal(game.context().state, 'running');
  game.tap('pause');
  t.mock.timers.tick(6000);
  assert.equal(game.context().state, 'suspended');
  game.tap('play');
  assert.equal(game.hear(), 'ocean music');
});

test('a first tap on an audio button is enough to start the other one', async () => {
  for (const [button, heard] of [['music', 'ocean'], ['sound', 'music']]) {
    const game = await load();
    game.tap(button);
    assert.equal(game.hear(), heard);
    game.tap(button);
    assert.equal(game.hear(), 'ocean music');
  }
});

test('the Settings button opens the panel, and keys pressed while it’s open leave the dive alone', async () => {
  const game = await load();
  let shown = 0;
  game.get('settings').showModal = () => { game.get('settings').open = true; shown++; };
  for (const [reach, phase] of [[() => {}, 'ready'], [() => { game.begin(); game.tap('pause'); }, 'paused']]) {
    reach();
    game.tap('cog');
    for (const key of ['Escape', 'Enter', ' ', 'KeyP', 'ArrowUp']) game.press(key);
    game.run(.2);
    assert.equal(game.phase() ?? 'ready', phase);
    game.get('settings').open = false;
  }
  assert.equal(shown, 2);
  game.press('Escape');
  assert.notEqual(game.phase(), 'paused');
});

test('a first tap in the settings panel is left to the switch', async () => {
  const game = await load();
  game.act(() => game.emit('pointerdown', {target: {closest: name => name.includes('#settings') ? {} : null}}));
  assert.equal(game.hear(), '');
});

test('with both off there is no audio at all until one is turned on', async () => {
  const game = await load({saved: {turtleTideSound: 'false', turtleTideMusic: 'false'}});
  game.touch();
  game.begin();
  game.tap('pause');
  assert.equal(game.contexts(), 0);
  game.tap('play');
  game.run(4);
  game.tap('music');
  assert.equal(game.hear(), 'music');
});

test('a player who muted Sound before music existed starts with Music off', async () => {
  const game = await load({saved: {turtleTideSound: 'false'}});
  assert.deepEqual([game.get('sound').attributes['aria-checked'], game.get('music').attributes['aria-checked']], ['false', 'false']);
  assert.equal(game.saved('turtleTideMusic'), 'false');
  game.touch();
  assert.equal(game.hear(), '');
  assert.equal(game.contexts(), 0);
  game.tap('sound');
  assert.equal(game.hear(), 'ocean');
  assert.equal(game.saved('turtleTideMusic'), 'false');
});

test('study views have no sound', async () => {
  const game = await load({search: '?study&at=9'});
  game.touch();
  game.tap('play');
  game.press('Enter');
  game.run(3);
  assert.equal(game.contexts(), 0);
});

test('the countdown counts and plunges only with Sound on', async () => {
  const game = await load();
  game.touch();
  await game.settle();
  let from = game.context().nodes.length;
  game.begin();
  assert.equal(game.recordings(from).length, 4);
  game.tap('pause');
  game.tap('finish');
  game.tap('sound');
  from = game.context().nodes.length;
  game.begin();
  assert.equal(game.recordings(from).length, 0);
});

test('Keep swimming brings everything back, and a finished dive can be followed by another', async () => {
  const game = await load();
  game.begin();
  game.tap('pause');
  assert.equal(game.hear(), '');
  game.tap('play');
  assert.equal(game.hear(), 'ocean music');
  game.press('Escape');
  assert.equal(game.hear(), '');
  game.press('Escape');
  assert.equal(game.hear(), 'ocean music');
  game.tap('pause');
  game.tap('finish');
  game.tap('play');
  assert.equal(game.hear(), 'ocean');
});

test('a cancelled countdown is silent until the next tap or key press', async () => {
  for (const cancel of [game => game.tap('pause'), game => game.press('Escape'), game => game.blur()]) {
    const game = await load();
    game.tap('play');
    cancel(game);
    assert.equal(game.phase(), 'ready');
    assert.equal(game.hear(), '');
    game.touch();
    assert.equal(game.hear(), 'ocean music');
  }
});

test('losing focus stops everything, on the start screen and in a dive', async () => {
  for (const leave of [game => game.blur(), game => game.hide()]) {
    const game = await load();
    game.touch();
    assert.equal(game.hear(), 'ocean music');
    leave(game);
    assert.equal(game.hear(), '');
    game.run(5);
    assert.equal(game.hear(), '');
    game.touch();
    assert.equal(game.hear(), 'ocean music');
    game.begin();
    leave(game);
    assert.equal(game.phase(), 'paused');
    assert.equal(game.hear(), '');
  }
});

test('each dive starts a new section, and only a break starts the tune again', async () => {
  const game = await load();
  game.begin();
  assert.ok(asked.includes('newDive') && !asked.includes('restart'));
  game.tap('pause');
  asked.length = 0;
  game.tap('play');
  game.run(1);
  assert.deepEqual(asked, []);
  game.tap('pause');
  game.tap('finish');
  asked.length = 0;
  game.begin();
  assert.ok(asked.includes('newDive') && !asked.includes('restart'));
  game.skip(600_000);
  game.frame();
  game.skip(60_000);
  game.frame();
  asked.length = 0;
  game.tap('play');
  game.frame();
  assert.deepEqual([asked[0], asked.includes('newDive')], ['restart', true]);
});

test('a setting changed only in the state is saved, shown on its button and heard', async () => {
  const game = await load();
  game.begin();
  for (const [sound, music] of [[false, true], [false, false], [true, false], [true, true]]) {
    gesture = true;
    game.state().update({sound, music});
    gesture = false;
    assert.equal(game.hear(), expected('playing', sound, music));
    assert.deepEqual([game.get('sound').attributes['aria-checked'], game.get('music').attributes['aria-checked']],
      [String(sound), String(music)]);
    assert.deepEqual([game.saved('turtleTideSound'), game.saved('turtleTideMusic')], [String(sound), String(music)]);
  }
  game.tap('pause');
  game.state().update({sound: false});
  game.state().update({sound: true});
  assert.equal(game.hear(), '');
});

test('opening the game saves nothing over the settings it loaded', async () => {
  const game = await load({saved: {turtleTideMusic: 'false'}});
  assert.equal(game.saved('turtleTideSound'), null);
  assert.equal(game.saved('turtleTideMusic'), 'false');
});
