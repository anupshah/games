import test from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../state.js';

test('phase watchers see the whole transition, once per change', () => {
  const state = new GameState();
  const seen = [];
  state.watch('phase', phase => seen.push([phase, state.cue]));
  state.update({ phase: 'countdown', cue: '3' });
  state.update({ phase: 'playing', cue: 'Go!' });
  state.update({ phase: 'playing', cue: '' });
  assert.deepEqual(seen, [['ready', ''], ['countdown', '3'], ['playing', 'Go!']]);
});

test('score resets and clock ticks notify independently', () => {
  const state = new GameState();
  const scores = [];
  state.watch('score', score => scores.push(score));
  state.update({ score: 4 });
  state.update({ seconds: 599 });
  state.update({ score: 0, phase: 'countdown' });
  assert.deepEqual(scores, [0, 4, 0]);
});
