import { createMusic } from './music.js';

const muteKey = 'meadowHopMuted';
const musicKey = 'meadowHopMusic';
const sfxKey = 'meadowHopSfx';

export function createAudio(state, musicButton, sfxButton, musicToggle, sfxToggle) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  let context, output, effects, musicOutput, buzzGain, resumePending;
  let musicPlaying = false;
  let score;
  try {
    state.update({
      musicEnabled: localStorage.getItem(musicKey) !== 'false',
      sfxEnabled: localStorage.getItem(sfxKey) !== 'false'
    });
    // Preserve silence for players who used the old master mute button.
    if (localStorage.getItem(muteKey) === 'true') {
      state.update({ musicEnabled: false, sfxEnabled: false });
      localStorage.setItem(musicKey, 'false');
      localStorage.setItem(sfxKey, 'false');
    }
    localStorage.removeItem(muteKey);
  } catch {
    // Sound still works if storage is unavailable.
  }

  function unlock() {
    if (!Audio || (!state.sfxEnabled && !state.musicEnabled)) return;
    if (!context) {
      context = new Audio();
      output = context.createGain();
      output.gain.value = .4;
      output.connect(context.destination);
      effects = context.createGain();
      effects.gain.value = state.sfxEnabled ? 1 : 0;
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

  function bindSetting(button, checkbox, label, key, storageKey, apply) {
    function setEnabled(value) {
      state.update({ [key]: value });
      unlock();
    }
    button.hidden = checkbox.disabled = !Audio;
    let initialized = false;
    state.watch(key, enabled => {
      checkbox.checked = enabled;
      button.classList.toggle('is-muted', !enabled);
      button.setAttribute('aria-pressed', String(enabled));
      button.title = `${label} ${enabled ? 'on' : 'off'}`;
      if (initialized) save(storageKey, enabled);
      apply(enabled);
    });
    initialized = true;
    button.onclick = () => setEnabled(!state[key]);
    checkbox.onchange = () => setEnabled(checkbox.checked);
  }

  bindSetting(sfxButton, sfxToggle, 'Sound effects', 'sfxEnabled', sfxKey, enabled => {
    updateEffectsVolume();
    if (!enabled) bees(0);
  });
  bindSetting(musicButton, musicToggle, 'Music', 'musicEnabled', musicKey, enabled => {
    if (!enabled) music(false);
  });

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
    if (!state.sfxEnabled || context?.state !== 'running' || document.hidden) return;
    playTone(effects, ...notes);
  }

  // Sweep filtered noise for air, then add short gritty transients for the trail.
  function friction(gravel) {
    if (!state.sfxEnabled || context?.state !== 'running' || document.hidden) return;
    const duration = gravel ? .55 : .18;
    const buffer = context.createBuffer(1, Math.ceil(duration*context.sampleRate), context.sampleRate);
    const samples = buffer.getChannelData(0);
    let grit = 0;
    for (let i=0; i<samples.length; i++) {
      const t = i/samples.length;
      if (gravel && Math.random()<90/context.sampleRate) grit = Math.random();
      grit *= Math.exp(-190/context.sampleRate);
      const envelope = gravel ? (.25+grit)*(1-t)**2 : .37*Math.sin(Math.PI*t);
      samples[i] = (Math.random()*2-1)*envelope;
    }
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    const now = context.currentTime;
    filter.frequency.setValueAtTime(gravel ? 2200 : 450, now);
    filter.frequency.exponentialRampToValueAtTime(gravel ? 550 : 1900,now+duration);
    source.connect(filter).connect(effects);
    source.start(now);
    source.onended = () => { source.disconnect(); filter.disconnect(); };
  }

  function updateEffectsVolume() {
    setVolume(effects, state.sfxEnabled ? (musicPlaying ? .68 : 1) : 0);
  }

  function music(active, speedFraction = 0) {
    const playing = active && state.musicEnabled && !document.hidden && context?.state === 'running';
    if (playing !== musicPlaying) {
      musicPlaying = playing;
      setVolume(musicOutput, playing ? .8 : 0);
      updateEffectsVolume();
      if (playing) {
        score ??= createMusic(context, musicOutput);
        score.resume();
      }
    }
    if (playing) score.schedule(speedFraction);
  }

  function createSwarm() {
    const gain = context.createGain();
    gain.gain.value = 0;
    gain.connect(effects);

    // Keep the wingbeat audible under stronger, brighter second and third harmonics.
    const harmonics = new Float32Array([0, .42, .92, 1, .69, .48, .32, .21, .15, .09, .05]);
    const wings = context.createPeriodicWave(new Float32Array(harmonics.length), harmonics);
    const motion = context.createBuffer(1, 3 * 8000, 8000);
    const data = motion.getChannelData(0);
    let drift = 0;
    for (let i = 0; i < data.length; i++) {
      drift += .009 * (Math.random() * 2 - 1 - drift);
      data[i] = 240 * drift + 9 * Math.sin(2 * Math.PI * 7 * i / motion.sampleRate);
    }
    // Each bee samples a different part of the flight pattern. Their changing
    // pitch differences make the wings beat against one another irregularly.
    for (const [i, hz] of [277, 301, 318].entries()) {
      const bee = context.createOscillator();
      bee.setPeriodicWave(wings);
      bee.frequency.value = hz;
      const flight = context.createBufferSource();
      flight.buffer = motion;
      flight.loop = true;
      flight.playbackRate.value = .84 + i * .17;
      flight.connect(bee.frequency);
      bee.connect(gain);
      flight.start(0, i);
      bee.start();
    }
    return gain;
  }

  function bees(proximity) {
    if (!state.sfxEnabled || document.hidden) proximity = 0;
    if (!buzzGain) {
      if (!proximity || context?.state !== 'running') return;
      buzzGain = createSwarm();
    }
    const now = context.currentTime;
    buzzGain.gain.cancelScheduledValues(now);
    buzzGain.gain.setTargetAtTime(proximity * .028, now, .05);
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
    swoosh: () => friction(false),
    skid: () => friction(true),
    spring: () => tone(170, 670, .21, .095, 0, [[.04,135],[.14,530]]),
    creak() {
      for (let i=0; i<11; i++) tone(195-i*6, 110+i*5, .11, .057, i*.057);
    },
    crack() {
      for (let i=0; i<6; i++) tone(780-i*99, 80, .065, .13, i*.023);
    },
    thud() {
      tone(115, 37, .55, .38);
      tone(204, 65, .18, .14);
      tone(90, 42, .24, .14, .17);
    },
    carrot() {
      tone(660, 660, .18, .11);
      tone(990, 990, .24, .085, .065);
    },
    collision: () => tone(132, 48, .24, .27),
    twinkle() {
      [1568, 1175, 880, 587].forEach((hz, i) => {
        tone(hz, hz*.96, .38, .052-i*.006, i*.115);
        tone(hz*2.01, hz*2, .13, .012, i*.115);
      });
    },
    mushroom() {
      tone(440, 165, .18, .12);
      tone(180, 74, .39, .17, .12, [[.08,105],[.16,155],[.23,92],[.29,118]]);
    },
    boing() {
      tone(440, 110, .44, .15, 0, [[.06, 330], [.14, 294], [.22, 165]]);
    },
    breakTime() {
      [523.25, 659.25, 783.99, 659.25, 880, 1046.5].forEach((note, index) => {
        tone(note, note, index === 5 ? .55 : .28, .12, index * .16);
      });
    }
  };
}
