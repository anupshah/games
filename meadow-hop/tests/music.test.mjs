import test from 'node:test';
import assert from 'node:assert/strict';
import { createMusic } from '../music.js';

test('gold slows down, resolves once, and hands back to the normal tune', () => {
  const starts = [];
  const node = () => ({
    connect() { return this; },
    pan: {}, playbackRate: {},
    gain: { setValueAtTime() {}, setTargetAtTime() {} },
    start(when) { starts.push(when); },
    stop() {}
  });
  const context = {
    currentTime: 0, sampleRate: 44100,
    createBuffer: (_, length) => ({ getChannelData: () => new Float32Array(length) }),
    createGain: node, createStereoPanner: node, createConvolver: node, createBufferSource: node
  };
  const music = createMusic(context, node());
  const beats = [];
  for (let frame = 0; frame < 31*60; frame++) {
    const seconds = Math.max(0, Math.ceil(30-frame/60));
    context.currentTime = frame/60;
    starts.length = 0;
    music.schedule(.5, seconds);
    if (starts.length) beats.push(Math.min(...starts));
  }
  const ending = beats.filter(t => t >= 25 && t < 30);
  const gaps = ending.slice(1).map((time,i) => time-ending[i]);
  assert.ok(gaps.length > 20);
  assert.ok(gaps.at(-1) > gaps[0]*1.25);
  assert.ok(ending.at(-1) < 29.2, 'the final chord has space to ring out');
  assert.ok(beats.some(t => t >= 30 && t < 30.2));
});
