const muteKey = 'meadowHopMuted';

export function createAudio(button) {
  const label = button.querySelector('span');
  let muted = false;
  let context, output, buzzGain, resumePending;
  try {
    muted = localStorage.getItem(muteKey) === 'true';
  } catch {
    // Sound still works if storage is unavailable.
  }

  function updateButton() {
    label.textContent = muted ? 'Sound off' : 'Sound on';
    button.setAttribute('aria-pressed', String(muted));
  }

  function unlock() {
    if (muted) return;
    if (!context) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      context = new Audio();
      output = context.createGain();
      output.gain.value = .4;
      output.connect(context.destination);
    }
    if (context.state !== 'running' && !resumePending) {
      resumePending = context.resume().catch(() => {}).finally(() => { resumePending = null; });
    }
  }

  button.hidden = !(window.AudioContext || window.webkitAudioContext);
  updateButton();
  button.onclick = () => {
    muted = !muted;
    updateButton();
    try {
      localStorage.setItem(muteKey, String(muted));
    } catch {
      // Keep the setting for the current page.
    }
    if (output) {
      const now = context.currentTime;
      output.gain.cancelScheduledValues(now);
      output.gain.setTargetAtTime(muted ? 0 : .4, now, .015);
    }
    unlock();
  };

  function tone(from, to, duration, volume, delay = 0, bends = []) {
    if (muted || context?.state !== 'running' || document.hidden) return;
    const now = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.frequency.setValueAtTime(from, now);
    for (const [offset, hz] of bends) {
      oscillator.frequency.exponentialRampToValueAtTime(hz, now + offset);
    }
    oscillator.frequency.exponentialRampToValueAtTime(to, now + duration);
    envelope.gain.setValueAtTime(0, now);
    envelope.gain.linearRampToValueAtTime(volume, now + .014);
    envelope.gain.exponentialRampToValueAtTime(.0001, now + duration);
    oscillator.connect(envelope).connect(output);
    oscillator.start(now);
    oscillator.stop(now + duration);
    oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); };
  }

  function bees(proximity) {
    if (muted || document.hidden) proximity = 0;
    if (!buzzGain) {
      if (!proximity || context?.state !== 'running') return;
      const carrier = context.createOscillator();
      carrier.type = 'triangle';
      carrier.frequency.value = 120;
      const flutter = context.createOscillator();
      flutter.frequency.value = 24;
      const depth = context.createGain();
      depth.gain.value = 9;
      flutter.connect(depth).connect(carrier.frequency);
      buzzGain = context.createGain();
      buzzGain.gain.value = 0;
      carrier.connect(buzzGain).connect(output);
      carrier.start();
      flutter.start();
    }
    const now = context.currentTime;
    buzzGain.gain.cancelScheduledValues(now);
    buzzGain.gain.setTargetAtTime(proximity * .042, now, .05);
  }

  return {
    unlock,
    bees,
    countdown() {
      const beep = () => tone(740, 710, .095, .12);
      if (!resumePending) {
        beep();
        return;
      }
      // Let a newly unlocked context catch the first beat without playing it late.
      const deadline = performance.now() + 250;
      resumePending.then(() => {
        if (performance.now() < deadline) beep();
      });
    },
    go() {
      tone(784, 880, .15, .13);
      tone(1047, 1175, .22, .12, .08);
    },
    hop: () => tone(220, 480, .18, .13),
    carrot() {
      tone(660, 660, .18, .11);
      tone(990, 990, .24, .085, .065);
    },
    collision: () => tone(132, 48, .24, .27),
    twinkle() {
      [1319, 1760, 1568, 2093].forEach((hz, i) => {
        tone(hz, hz*.995, .38, .052-i*.006, i*.115);
        tone(hz*2.01, hz*2, .13, .012, i*.115);
      });
    },
    boing() {
      tone(174, 392, .44, .19, 0, [[.045, 130], [.14, 560], [.21, 315], [.29, 455]]);
    },
    breakTime() {
      [523.25, 659.25, 783.99, 659.25, 880, 1046.5].forEach((note, index) => {
        tone(note, note, index === 5 ? .55 : .28, .12, index * .16);
      });
    }
  };
}
