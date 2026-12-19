const muteKey = 'meadowHopMuted';
const musicKey = 'meadowHopMusic';
const sfxKey = 'meadowHopSfx';
const melody = [
  72, 76, 79, 76, 74, 77, 81, 77,
  76, 79, 84, 79, 74, 77, 79, 71
];

export function createAudio(mute, musicToggle, sfxToggle) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  let muted = false;
  let musicEnabled = false;
  let sfxEnabled = true;
  let context, output, effects, musicOutput, buzzGain, resumePending;
  let musicPlaying = false;
  let step = 0;
  let nextNote = 0;
  try {
    muted = localStorage.getItem(muteKey) === 'true';
    musicEnabled = localStorage.getItem(musicKey) === 'true';
    sfxEnabled = localStorage.getItem(sfxKey) !== 'false';
  } catch {
    // Sound still works if storage is unavailable.
  }

  function unlock() {
    if (!Audio || muted || (!sfxEnabled && !musicEnabled)) return;
    if (!context) {
      context = new Audio();
      output = context.createGain();
      output.gain.value = .4;
      output.connect(context.destination);
      effects = context.createGain();
      effects.gain.value = sfxEnabled ? 1 : 0;
      effects.connect(output);
      musicOutput = context.createGain();
      musicOutput.gain.value = 0;
      musicOutput.connect(output);
    }
    if (context.state !== 'running' && !resumePending) {
      resumePending = context.resume().catch(() => {}).finally(() => { resumePending = null; });
    }
  }

  function save(key, value) {
    try {
      localStorage.setItem(key, String(value));
    } catch {
      // Keep the setting for the current page.
    }
  }

  function setVolume(bus, volume) {
    if (!bus) return;
    const now = context.currentTime;
    bus.gain.cancelScheduledValues(now);
    bus.gain.setTargetAtTime(volume, now, .015);
  }

  function updateMute() {
    const label = muted ? 'Sound off' : 'Sound on';
    mute.querySelector('span').textContent = label;
    mute.setAttribute('aria-label', label);
    mute.title = muted ? 'Unmute game audio' : 'Mute game audio';
    mute.classList.toggle('is-muted', muted);
  }

  mute.hidden = !Audio;
  updateMute();
  mute.onclick = () => {
    muted = !muted;
    updateMute();
    save(muteKey, muted);
    setVolume(output, muted ? 0 : .4);
    if (muted) {
      bees(0);
      music(false);
    }
    unlock();
  };
  musicToggle.disabled = sfxToggle.disabled = !Audio;
  musicToggle.checked = musicEnabled;
  sfxToggle.checked = sfxEnabled;
  sfxToggle.onchange = () => {
    sfxEnabled = sfxToggle.checked;
    save(sfxKey, sfxEnabled);
    setVolume(effects, sfxEnabled ? 1 : 0);
    if (!sfxEnabled) bees(0);
    unlock();
  };
  musicToggle.onchange = () => {
    musicEnabled = musicToggle.checked;
    save(musicKey, musicEnabled);
    if (!musicEnabled) music(false);
    unlock();
  };

  function playTone(bus, from, to, duration, volume, delay = 0, bends = []) {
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
    oscillator.connect(envelope).connect(bus);
    oscillator.start(now);
    oscillator.stop(now + duration);
    oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); };
  }

  function tone(...notes) {
    if (muted || !sfxEnabled || context?.state !== 'running' || document.hidden) return;
    playTone(effects, ...notes);
  }

  function music(active) {
    const playing = active && musicEnabled && !muted && !document.hidden && context?.state === 'running';
    if (playing !== musicPlaying) {
      musicPlaying = playing;
      setVolume(musicOutput, playing ? .24 : 0);
      if (playing) nextNote = context.currentTime;
    }
    if (!playing || context.currentTime < nextNote) return;
    const note = 440 * 2 ** ((melody[step] - 69) / 12);
    playTone(musicOutput, note, note, .22, .13);
    if (step % 4 === 0) playTone(musicOutput, note / 4, note / 4, .48, .12);
    step = (step + 1) % melody.length;
    nextNote = context.currentTime + .27;
  }

  function bees(proximity) {
    if (muted || !sfxEnabled || document.hidden) proximity = 0;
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
      carrier.connect(buzzGain).connect(effects);
      carrier.start();
      flutter.start();
    }
    const now = context.currentTime;
    buzzGain.gain.cancelScheduledValues(now);
    buzzGain.gain.setTargetAtTime(proximity * .042, now, .05);
  }

  return {
    unlock,
    music,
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
