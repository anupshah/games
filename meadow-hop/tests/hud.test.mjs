import test from 'node:test';
import assert from 'node:assert/strict';
import { bindHud } from '../hud.js';
import { GameState } from '../state.js';

function setup(t, recovering = false) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const elements = new Map();
  function querySelector(selector) {
    if (!elements.has(selector)) {
      elements.set(selector, Object.assign(new EventTarget(), {
        querySelector, classList: { toggle() {} }, setAttribute() {},
        focus() { document.activeElement = this; }
      }));
    }
    return elements.get(selector);
  }
  globalThis.document = { querySelector };
  t.after(() => { delete globalThis.document; });
  const state = new GameState();
  bindHud(state, { update() {} });
  state.update({ phase: 'playing', score: 3 });
  state.update({ phase: 'over', recovering });
  return { state, play: querySelector('#play'), newRun: querySelector('#new-run'), querySelector };
}

test('results appear immediately but replay needs a fresh press after one second', t => {
  const { play, newRun, querySelector } = setup(t);
  assert.match(querySelector('p').textContent, /3 carrots/);
  assert.equal(document.activeElement, querySelector('h2'));
  t.mock.timers.tick(999);
  assert.ok(play.disabled && newRun.disabled);
  t.mock.timers.tick(1);
  assert.ok(!play.disabled && !newRun.disabled);
  assert.equal(document.activeElement, play);
  for (const key of [' ', 'Enter']) {
    for (const repeat of [true, false]) {
      const event = Object.assign(new Event('keydown', { cancelable: true }), { key, repeat });
      play.dispatchEvent(event);
      assert.equal(event.defaultPrevented, repeat);
    }
  }
});

test('replay does not steal focus from another control', t => {
  const { querySelector } = setup(t);
  querySelector('#menu').focus();
  t.mock.timers.tick(1000);
  assert.equal(document.activeElement, querySelector('#menu'));
});

test('deer recovery gates both replay actions until the animation finishes', t => {
  const {state, play, newRun} = setup(t,true);
  t.mock.timers.tick(5000);
  assert.ok(play.disabled && newRun.disabled);
  state.update({recovering:false});
  assert.ok(!play.disabled && !newRun.disabled);
  assert.equal(document.activeElement,play);
});

test('gold tip gives way to a countdown that hides during pause and on expiry', t => {
  const {state, querySelector} = setup(t);
  state.update({phase:'playing', windup:3});
  assert.equal(querySelector('#boost').hidden, false);
  assert.equal(querySelector('#boost-tip').hidden, false);
  assert.equal(querySelector('#boost-time').textContent, '3');
  state.update({windup:0, boost:30});
  assert.equal(querySelector('#boost-tip').hidden, true);
  assert.equal(querySelector('#boost-time').textContent, 'Gold · 30s');
  state.update({phase:'paused'});
  assert.equal(querySelector('#boost').hidden, true);
  state.update({phase:'playing'});
  assert.equal(querySelector('#boost').hidden, false);
  state.update({boost:0});
  assert.equal(querySelector('#boost').hidden, true);
});
