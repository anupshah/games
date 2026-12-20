import test from 'node:test';
import assert from 'node:assert/strict';
import { createControls } from '../controls.js';

function setup() {
  const canvas = new EventTarget();
  canvas.clientWidth = 500;
  canvas.setPointerCapture = () => {};
  const keyboard = new EventTarget();
  let slides = 0, jumps = 0, starts = 0, playing = true;
  const controls = createControls({
    canvas, keyboard, trackEdge: 3.4, isPlaying: () => playing,
    canStart: () => !playing, onSlide: () => slides++, onJump: () => jumps++, onStart: () => starts++
  });
  const send = (target, type, props) => target.dispatchEvent(Object.assign(new Event(type), props));
  return {
    controls, slides: () => slides, jumps: () => jumps, starts: () => starts, stop: () => { playing = false; },
    key: (code, type = 'keydown', repeat = false) => send(keyboard, type, { code, repeat }),
    pointer: (type, clientX, clientY) => send(canvas, 'pointer' + type,
      { clientX, clientY, pointerId: 1, isPrimary: true, button: 0 })
  };
}

test('movement follows held keys, stops on release and clamps at the trail edge', () => {
  const { controls, key } = setup();
  key('ArrowLeft');
  assert.equal(controls.move(1), -3.4);
  key('ArrowLeft', 'keyup');
  assert.equal(controls.move(.1), -3.4);
  key('ArrowRight');
  assert.equal(controls.move(1), 3.4);
  controls.clear(.5);
  assert.equal(controls.move(1), .5);
});

test('jump once per key press, Space starts outside play', () => {
  const { key, jumps, starts, stop } = setup();
  key('Space');
  key('Space', 'keydown', true);
  key('ArrowUp');
  assert.equal(jumps(), 2);
  stop();
  key('Space');
  assert.equal(starts(), 1);
  assert.equal(jumps(), 2);
});

test('tap and upward swipe jump, drag, down and cancellation do not', () => {
  const { pointer, jumps, controls } = setup();
  for (const [x, y] of [[1, 1], [0, -40], [0, 40], [150, 0]]) {
    pointer('down', 0, 0);
    pointer('move', x, y);
    pointer('up', x, y);
  }
  assert.equal(controls.move(0), 3.4);
  pointer('down', 0, 0);
  pointer('cancel', 0, 0);
  pointer('up', 0, 0);
  assert.equal(jumps(), 2);
});

test('Space on a focused button retains native activation', () => {
  const keyboard = new EventTarget();
  keyboard.closest = selector => selector === 'button';
  const unexpected = () => assert.fail('Button activation was intercepted');
  createControls({ canvas: new EventTarget(), keyboard, trackEdge: 3.4,
    isPlaying: () => true, onJump: unexpected, onStart: unexpected });
  const space = Object.assign(new Event('keydown', { cancelable: true }), { code: 'Space' });
  keyboard.dispatchEvent(space);
  assert.equal(space.defaultPrevented, false);
});

test('slide once per press or downward swipe, only in play', () => {
  const { key, slides, pointer, stop, jumps } = setup();
  key('ArrowDown');
  key('ArrowDown', 'keydown', true);
  assert.equal(slides(), 1);
  pointer('down', 0, 0);
  pointer('move', 2, 32);
  pointer('up', 2, 48);
  stop();
  key('ArrowDown');
  assert.equal(slides(), 2);
  assert.equal(jumps(), 0);
});
