import * as tune from './tune.js';

const hz = note => 440 * 2 ** ((note - 69) / 12);
const lookahead = .25;
const splash = 1.2; // A dive opens with a splash. The music waits for it to clear.

export function createMusic(context, output, theme = tune) {
  const eighth = 30 / theme.tempo;
  const score = theme.sections.flatMap(section => section.bars.map(([chord, lead, answer], i) => ({
    section, chord: theme.chords[chord], entrance: section.entrance && !i, closing: i % 4 === 3,
    lines: [[section.lead, lead.split(' ')], [section.answer, answer?.split(' ') ?? []]],
    pulse: section.pulse?.split(' ') ?? []
  })));
  const metre = score[0].lines[0][1].length, end = score.length * metre;
  const sources = new Set();
  let running = false, quiet = 1, thin = false;
  let step = 0, opened = 0, heard = 0, next = 0, wait = splash;

  const out = context.createGain(), room = context.createConvolver(), wet = context.createGain();
  out.gain.value = 0;
  wet.gain.value = .34;
  out.connect(output);
  room.connect(wet).connect(out);
  const impulse = context.createBuffer(2, Math.ceil(context.sampleRate * 1.8), context.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const samples = impulse.getChannelData(channel);
    let low = 0;
    for (let i = 0; i < samples.length; i++) {
      const t = i / context.sampleRate;
      low += .25 * (Math.random() * 2 - 1 - low);
      samples[i] = low * Math.min(1, t * 60) * Math.exp(-3.4 * t);
    }
  }
  room.buffer = impulse;
  function place(side) {
    const pan = context.createStereoPanner();
    pan.pan.value = side;
    pan.connect(out);
    pan.connect(room);
    return pan;
  }
  const left = place(-.35), centre = place(0), right = place(.4);
  const wave = (...levels) => context.createPeriodicWave(new Float32Array(levels.length + 1), new Float32Array([0, ...levels]));
  const hum = wave(1, .2, .11, .03), warm = wave(1, .38, .16, .07, .03);

  function sound(seat, pitch, when, length, shape) {
    const source = context.createOscillator(), gain = context.createGain();
    source.frequency.value = pitch;
    shape(gain.gain, source);
    source.connect(gain).connect(seat);
    sources.add(source);
    source.onended = () => {
      sources.delete(source);
      source.disconnect();
      gain.disconnect();
    };
    source.start(when);
    source.stop(when + length);
    return source;
  }
  function strike(seat, note, when, level, partials) {
    for (const [ratio, amount, length] of partials) sound(seat, hz(note) * ratio, when, length, gain => {
      gain.setValueAtTime(0, when);
      gain.linearRampToValueAtTime(level * amount, when + .006);
      gain.exponentialRampToValueAtTime(level * amount * .001, when + length);
    });
  }
  function swell(seat, note, when, level, attack, length, release, timbre, detune = 0) {
    return sound(seat, hz(note), when, length + release, (gain, source) => {
      source.setPeriodicWave(timbre);
      source.detune.value = detune;
      gain.setValueAtTime(0, when);
      gain.linearRampToValueAtTime(level, when + attack);
      gain.setValueAtTime(level, when + length);
      gain.linearRampToValueAtTime(0, when + length + release);
    });
  }
  const instruments = {
    bell(seat, note, when, level) {
      strike(seat, note, when, level, [[1, .37, 2.6], [2.003, .085, 1.5], [4.1, .04, .35]]);
    },
    wood(seat, note, when, level) {
      strike(seat, note, when, level, [[1, .42, .75], [3.98, .08, .12]]);
    },
    voice(seat, note, when, level, length) {
      const hold = Math.max(.12, length - .06);
      const source = swell(seat, note, when, level * .21, Math.min(.11, hold / 2), hold, .22, hum);
      // Long notes start plain, then waver.
      if (length > .7) sound(source.detune, 4.6, when, length + .16, gain => {
        gain.setValueAtTime(0, when + .3);
        gain.linearRampToValueAtTime(9, when + .9);
      });
    }
  };

  function level(value, speed, when = context.currentTime) {
    out.gain.cancelScheduledValues(context.currentTime);
    out.gain.setTargetAtTime(value * theme.volume, when, speed);
  }
  function enter() {
    let bar = Math.ceil(step / metre) % score.length;
    while (!score[bar].entrance) bar = (bar + 1) % score.length;
    step = opened = bar * metre;
    heard = 0;
  }
  function write(when) {
    const bar = score[Math.floor(step / metre)], i = step % metre, long = metre * eighth;
    if (!i) bar.chord.slice(1).forEach((note, n) =>
      swell(n % 2 ? left : right, note, when, thin ? .055 : .03, long * .45, long * .8, long * .55, warm, n % 2 ? 4 : -4));
    // While air is low only the held chords are left.
    if (thin) return;
    if (!i) swell(centre, bar.chord[0], when, .1, .09, .25, long * .8, warm);
    const pluck = Number(bar.pulse[i]);
    // The pulse rests at the end of each phrase, so the ocean can be heard.
    if (pluck && !(bar.closing && i >= metre / 2)) instruments.wood(left, bar.chord[pluck], when, .24);
    bar.lines.forEach(([instrument, line], answer) => {
      const note = Number(line[i]);
      if (!note) return;
      let count = 1;
      while (line[i + count] === '-') count++;
      instruments[instrument](answer ? right : centre, note, when, answer ? .5 : 1, count * eighth);
    });
  }
  return {
    // Call on every frame while music should be heard. `volume` drops it behind
    // a breath or a warning, and `hush` also stops the tune.
    play(volume = 1, hush = false) {
      const now = context.currentTime;
      if (!running) {
        running = true;
        next = now + wait;
        wait = .08;
        quiet = volume;
        // Stay closed until the notes from before a quick pause have ended.
        level(volume, .005, next - .005);
      } else if (volume !== quiet) {
        level(volume, volume < quiet ? .3 : .7);
        quiet = volume;
      }
      if (next < now) next = now + .02;
      while (next < now + lookahead) {
        if (hush) thin = true;
        else if (thin && step % metre === 0) {
          // A breath brings the tune back at the start of a section.
          thin = false;
          enter();
        }
        write(next);
        step = (step + 1) % end;
        heard++;
        next += eighth;
      }
    },
    // The next play() picks up at the following bar.
    stop() {
      if (!running) return;
      running = false;
      level(0, .012);
      for (const source of sources) source.stop(context.currentTime + .07);
      step = Math.ceil(step / metre) * metre % end;
    },
    // A new dive starts a new section, unless this one had barely begun.
    newDive() {
      this.stop();
      if (heard > metre) enter();
      else step = opened;
      heard = 0;
      thin = false;
      wait = splash;
    },
    restart() {
      this.stop();
      step = opened = heard = 0;
      thin = false;
      wait = splash;
    }
  };
}
