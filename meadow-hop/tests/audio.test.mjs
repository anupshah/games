import test from 'node:test';
import assert from 'node:assert/strict';
import { createAudio } from '../audio.js';
import { GameState } from '../state.js';

function setup(t, entries = {}) {
  const data = new Map(Object.entries(entries));
  class AudioContext {
    state = 'running';
    createGain() {
      return {
        connect() {},
        gain: { cancelScheduledValues() {}, setTargetAtTime() {} }
      };
    }
  }
  globalThis.window = { AudioContext };
  globalThis.localStorage = {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key)
  };
  t.after(() => {
    delete globalThis.window;
    delete globalThis.localStorage;
  });

  function load() {
    const button = () => ({
      classList: { toggle(name, value) { this[name] = value; } },
      setAttribute(name, value) { this[name] = value; }
    });
    const musicButton = button(), sfxButton = button();
    const music = {}, sfx = {};
    const state = new GameState();
    createAudio(state, musicButton, sfxButton, music, sfx);
    return { state, musicButton, sfxButton, music, sfx };
  }
  return { load, data };
}

function assertSettings(controls, music, sfx) {
  assert.equal(controls.state.musicEnabled, music);
  assert.equal(controls.state.sfxEnabled, sfx);
  for (const [button, checkbox, enabled] of [
    [controls.musicButton, controls.music, music],
    [controls.sfxButton, controls.sfx, sfx]
  ]) {
    assert.equal(checkbox.checked, enabled);
    assert.equal(button['aria-pressed'], String(enabled));
    assert.equal(button.classList['is-muted'], !enabled);
  }
}

test('both audio settings stay in sync across the HUD, menu and reload', t => {
  const { load } = setup(t);
  const controls = load();
  assertSettings(controls, true, true);
  controls.musicButton.onclick();
  assertSettings(controls, false, true);
  controls.sfx.checked = false;
  controls.sfx.onchange();
  assertSettings(controls, false, false);
  controls.music.checked = true;
  controls.music.onchange();
  assertSettings(controls, true, false);
  assertSettings(load(), true, false);
  controls.sfxButton.onclick();
  assertSettings(controls, true, true);
  controls.state.update({ musicEnabled: false, sfxEnabled: false });
  assertSettings(controls, false, false);
  assertSettings(load(), false, false);
});

test('legacy master mute keeps both channels silent until explicitly enabled', t => {
  const { load, data } = setup(t, { meadowHopMuted: 'true', meadowHopMusic: 'true' });
  const controls = load();
  assertSettings(controls, false, false);
  assert.equal(data.has('meadowHopMuted'), false);
  controls.sfxButton.onclick();
  assertSettings(load(), false, true);
});
