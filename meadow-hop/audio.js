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

  function canPlay() {
    return state.sfxEnabled && context?.state === 'running' && !document.hidden;
  }

  function tone(...notes) {
    if (canPlay()) playTone(effects, ...notes);
  }

  // Reuse a second of noise, starting each strike at a different point.
  let noise;
  function burst(at, hz, endHz, q, level, duration, attack = .002) {
    if (!noise) {
      noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random()*2-1;
    }
    const source = context.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = q;
    filter.frequency.setValueAtTime(hz, at);
    filter.frequency.exponentialRampToValueAtTime(endHz, at + duration);
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(level, at + attack);
    gain.gain.exponentialRampToValueAtTime(level * .002, at + duration);
    source.connect(filter).connect(gain).connect(effects);
    source.start(at, Math.random());
    source.stop(at + duration);
  }

  function impact(tree) {
    if (!canPlay()) return;
    const at = context.currentTime;
    // Contact slap, padded body and a low, broad ground resonance.
    burst(at, 1450, 590, .8, .51, .083);
    burst(at + .003, 340, 155, 1, 1.75, .26, .009);
    burst(at + .006, tree ? 95 : 135, 76, .85, 2.7, tree ? .61 : .37, .012);
    if (tree) {
      burst(at + .015, 3200, 820, .7, .29, .73, .055);
      burst(at + .16, 210, 115, 1, 1.15, .34);
      burst(at + .29, 540, 290, 2, .51, .19);
    }
  }

  function mushroom() {
    if (!canPlay()) return;
    const rate = 24000;
    const source = context.createBufferSource();
    source.buffer = context.createBuffer(1, .72*rate, rate);
    const samples = source.buffer.getChannelData(0);

    // Each throat closure excites a few short, overlapping resonances.
    // The bandwidth controls how quickly each one dies away.
    function ring(t, hz, bandwidth, level) {
      const decay = Math.exp(-Math.PI*bandwidth/rate);
      const step = 2*Math.PI*hz/rate;
      const feedback = 2*decay*Math.cos(step);
      let last = 0, value = level*Math.sin(step);
      const start = Math.round(t*rate);
      const end = Math.min(samples.length, start + 2*rate/bandwidth);
      for (let i = start; i < end; i++) {
        samples[i] += value;
        const next = feedback*value - decay*decay*last;
        last = value;
        value = next;
      }
    }

    // The lips part in a wet pop.
    for (const t of [.012, .019, .044]) {
      ring(t, 350+7900*t, 120, .24);
      ring(t, 1420+8900*t, 196, -.16);
    }

    // The mouth pinches shut while the upper resonance sweeps up.
    for (let t = .035; t < .34;) {
      const age = t - .035;
      const pinch = Math.max(0, (age-.13)/.175);
      const open = Math.min(1, age/.09);
      // Lift the voice as the mouth opens, then settle into the catch.
      const lift = Math.sin(Math.PI*Math.min(1, age/.16))**2;
      const pressure = Math.min(1, age/.078, (.34-t)/.022);
      const force = pressure*(.63+.74*Math.random())*(1-.4*pinch);
      const skip = age > .145 && Math.random() < .26;
      ring(t, 295+221*open+54*lift-185*age+130*pinch**3, 89, .178*force);
      ring(t, 1140+590*open+590*pinch*pinch, 137, -.20*force);
      ring(t, 2800+450*pinch, 198, .094*force);
      ring(t, 5140, 380, -.061*force);
      ring(t, 8300, 570, .045*force);
      const pitch = 187 + 69*open + 27*lift + 10*Math.sin(39*age) - 177*age - 50*pinch;
      t += (skip ? 2 : .92+.16*Math.random())/pitch;
    }

    // The throat closes in uneven, increasingly spaced clicks.
    for (const t of [.304, .312, .325, .343, .372]) {
      const force = .57 - t;
      ring(t, 580+360*Math.random(), 96, .74*force);
      ring(t, 1820+460*Math.random(), 242, -.57*force);
    }

    // Let the breath fade through the last throat clicks.
    for (let t = .345; t < .59; t += .014+.018*Math.random()) {
      const force = (.63-t)*(.46+.58*Math.random());
      ring(t, 650+540*Math.random(), 145, .5*force);
      for (let dt = 0; dt < .032; dt += .0003+.0005*Math.random()) {
        const air = force*(1-dt/.032)*(Math.random()-.5);
        ring(t+dt, 960, 260, .39*air);
        ring(t+dt, 2920, 460, .37*air);
        ring(t+dt, 7900, 900, .26*air);
      }
    }
    const at = context.currentTime;
    source.playbackRate.value = 2**(1/12);
    source.connect(effects);
    source.start(at);
    burst(at, 1230, 680, 1.5, .32, .3, .062);
    burst(at + .035, 530, 380, 2, .44, .19, .028);
    burst(at + .23, 2140, 1080, 2, .33, .26, .092);
  }

  // Sweep filtered noise for air, then add short gritty transients for the trail.
  function friction(gravel) {
    if (!canPlay()) return;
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
    if (playing) score.schedule(speedFraction, state.boost > 0);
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
      if (!canPlay()) return;
      const at = context.currentTime;
      burst(at, 320, 175, 4, 1.2, .72, .35);
      for (let i = 0; i < 15; i++) {
        const t = i/15;
        burst(at + .68*Math.sqrt(t), 630 + Math.random()*260, 390, 9, .5 + t, .125);
      }
    },
    crack() {
      if (!canPlay()) return;
      const at = context.currentTime;
      burst(at, 740, 280, 2, 1.65, .26);
      for (let i = 0; i < 17; i++) {
        const t = i/17;
        burst(at + .61*t*t, 1200 + Math.random()*2500, 520, 1.6, .71 - .5*t, .081);
      }
      // The crown sweeps through the air for 1.05 seconds before landing.
      burst(at, 4100, 750, .8, .32, 1.23, .98);
    },
    thud: () => impact(true),
    carrot() {
      tone(660, 660, .18, .11);
      tone(990, 990, .24, .085, .065);
    },
    collision: () => impact(false),
    twinkle() {
      [1568, 1175, 880, 587].forEach((hz, i) => {
        tone(hz, hz*.96, .38, .052-i*.006, i*.115);
        tone(hz*2.01, hz*2, .13, .012, i*.115);
      });
    },
    mushroom,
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
