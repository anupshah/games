const controlKeys = new Set(['ArrowLeft', 'ArrowRight', 'Space', 'ArrowUp', 'ArrowDown']);
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function createControls({
  canvas, keyboard = window, trackEdge, isPlaying, canStart, onJump, onSlide, onStart, isBlocked = () => false
}) {
  const keys = new Set();
  let target = 0;
  let gesture = null;

  keyboard.addEventListener('keydown', event => {
    const { code } = event;
    if (!controlKeys.has(code) || isBlocked()) return;
    if (code === 'Space' && event.target?.closest?.('button')) return;
    event.preventDefault();
    if (event.repeat) return;
    if (!isPlaying()) {
      if (code === 'Space' && canStart()) onStart();
      return;
    }
    if (code === 'Space' || code === 'ArrowUp') onJump();
    else if (code === 'ArrowDown') onSlide();
    else keys.add(code);
  });
  keyboard.addEventListener('keyup', event => keys.delete(event.code));

  canvas.addEventListener('pointerdown', event => {
    if (!isPlaying() || gesture || !event.isPrimary || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, tap: true, mode: null };
  });

  function readGesture(event) {
    if (gesture?.id !== event.pointerId || gesture.mode === 'vertical') return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 8) gesture.tap = false;
    if (gesture.mode === 'drag' || (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy))) {
      gesture.mode = 'drag';
      const dragRange = clamp(canvas.clientWidth * .6, 200, 360);
      target = clamp(target + dx * 2 * trackEdge / dragRange, -trackEdge, trackEdge);
      gesture.x = event.clientX;
    } else if (Math.abs(dy) >= 24 && Math.abs(dy) >= Math.abs(dx)) {
      gesture.mode = 'vertical';
      if (dy < 0) onJump();
      else onSlide();
    }
  }

  function cancelGesture(event) {
    if (gesture?.id === event.pointerId) gesture = null;
  }

  canvas.addEventListener('pointermove', readGesture);
  canvas.addEventListener('pointerup', event => {
    if (gesture?.id !== event.pointerId) return;
    readGesture(event);
    const tap = gesture?.tap;
    cancelGesture(event);
    if (tap) onJump();
  });
  canvas.addEventListener('pointercancel', cancelGesture);
  canvas.addEventListener('lostpointercapture', cancelGesture);

  return {
    move(dt) {
      const right = keys.has('ArrowRight');
      const left = keys.has('ArrowLeft');
      target = clamp(target + (right - left) * dt * 7, -trackEdge, trackEdge);
      return target;
    },
    clear(x) {
      keys.clear();
      target = x;
      const id = gesture?.id;
      gesture = null;
      if (id !== undefined && canvas.hasPointerCapture?.(id)) canvas.releasePointerCapture(id);
    }
  };
}
