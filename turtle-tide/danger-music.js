// An original theme for a dangerous animal nearby. It starts as a faint pulse, then
// adds parts and quickens as the animal gets nearer. A shark's is for low strings,
// drums and horns, with seven quick steps to a bar, so it always sounds a little off
// balance. A jellyfish's is a few thin, glassy notes, five steps to a bar, with no
// bass or drums.
//
// Both use the notes D, F, A flat and C. They're close to Golden trail's, but never
// settle. Nothing here is a B or a C sharp, because golden fish ring on C. Every value
// that sets how it sounds is here. Nearness runs from 0 to 1, as in danger.js.
export const loud = .85; // All of it, next to Golden trail.
export const steps = {shark: [.3, .15], jellyfish: [.42, .2]}; // Seconds for one step, from far to near.
// What's left of the music underneath once the danger is `by` near.
export const under = {shark: .12, jellyfish: .4, race: .68, by: .5};
// When each part starts to be heard, and when it's at its full level.
export const parts = {
  pulse: [0, .25], figure: [.18, .5], drum: [.4, .8], call: [.45, .8], shiver: [.55, .95],
  glass: [0, .3], answer: [.25, .6], spark: [.4, .9], hum: [.5, .95]
};
const levels = {pulse: .86, figure: .7, drum: 1.1, call: .44, shiver: .08, glass: .24, answer: .18, spark: .08, hum: .08};
const lookahead = .25;
const opening = .08; // The first note waits for anything from before a pause to end.
const rise = .25; // It comes in gently, because the danger can still be very near after a pause or a breath.

// Each figure is one or two bars of steps. A number picks a note from the list, and a
// dot rests. The first note in the list is the pulse, which is there from the start.
export const shark = {
  notes: [38, 41, 44, 48],
  figure: '0 . . 0 . 2 . 0 . 1 0 . . 3'.split(' '),
  drums: 'X . . o . o . X . . o . o o'.split(' '),
  call: [[53, 7, 4], [56, 11, 3]] // A note, the step it starts on and how many it lasts.
};
export const jellyfish = {
  notes: [74, 80, 77, 84],
  figure: '0 . . 1 . 0 . 2 . 3'.split(' '),
  sparks: '. 92 . . 96 . 98 . 89 .'.split(' '),
  hum: [62, 68]
};
// In a race it keeps the race's beat and follows its chords, so it can't quicken. It
// plays more notes instead.
export const race = {
  figure: '0 . 0 0 . 0 1 2'.split(' '),
  drums: '. . o . . o . o'.split(' '),
  chords: {
    Dm: {notes: [38, 41, 44], call: [53, 56]},
    Bb: {notes: [34, 38, 41], call: [53, 58]},
    C: {notes: [36, 40, 43], call: [52, 55]},
    Gm: {notes: [31, 34, 38], call: [55, 58]},
    F: {notes: [41, 45, 48], call: [53, 57]},
    Am: {notes: [33, 36, 40], call: [52, 57]}
  }
};

const hz = note => 440 * 2 ** ((note - 69) / 12);
const smooth = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const strength = (part, near) => smooth(...parts[part], near);
// How long a step lasts. It quickens most as the animal gets close.
export const pace = (kind, near) => steps[kind][0] * (steps[kind][1] / steps[kind][0]) ** near;
// How loud the other music should be.
export const beneath = (kind, near) => near ? 1 - (1 - under[kind]) * smooth(0, under.by, near) : 1;

export function createDangerMusic(context, output, impulse) {
  const wave = levels => context.createPeriodicWave(new Float32Array(levels.length + 1), new Float32Array([0, ...levels]));
  const bowed = wave([1, .7, .55, .4, .3, .2, .14, .1, .06]), brass = wave([.5, .8, .75, .55, .38, .24, .14, .08]);
  const glassy = wave([1, .05, .16, 0, .04]);
  const out = context.createGain(), room = context.createConvolver(), wet = context.createGain();
  out.gain.value = 0;
  wet.gain.value = .3;
  room.buffer = impulse;
  room.connect(wet).connect(out);
  out.connect(output);
  const seat = side => {
    const pan = context.createStereoPanner();
    pan.pan.value = side;
    pan.connect(out);
    pan.connect(room);
    return pan;
  };
  const left = seat(-.35), centre = seat(0), right = seat(.35);
  const sources = new Set();
  let running = false, at = 0, next = 0;

  function note(place, pitch, when, length, timbre, detune, envelope) {
    const source = context.createOscillator(), gain = context.createGain();
    source.frequency.value = pitch;
    source.detune.value = detune;
    if (timbre) source.setPeriodicWave(timbre);
    envelope(gain.gain, source);
    source.connect(gain).connect(place);
    sources.add(source);
    source.onended = () => {
      sources.delete(source);
      source.disconnect();
      gain.disconnect();
    };
    source.start(when);
    source.stop(when + length);
  }
  const struck = (level, when, length, attack) => gain => {
    gain.setValueAtTime(0, when);
    gain.linearRampToValueAtTime(level, when + attack);
    gain.exponentialRampToValueAtTime(level * .001, when + length);
  };
  const swell = (level, when, length, rise, fall) => gain => {
    gain.setValueAtTime(0, when);
    gain.linearRampToValueAtTime(level, when + rise);
    gain.setValueAtTime(level, when + Math.max(rise, length - fall));
    gain.linearRampToValueAtTime(0, when + length);
  };

  // A short, soft-edged stroke. The octave above can be heard on a phone.
  function bow(pitch, when, length, level) {
    for (const [place, up, share, detune] of [[left, 0, .5, -6], [right, 0, .5, 6], [centre, 12, .45, 0]]) {
      note(place, hz(pitch + up), when, length, bowed, detune, struck(level * share, when, length, .018));
    }
  }
  function drum(big, when, level) {
    for (const [from, to, share, length] of big ? [[104, 52, .6, .5], [208, 104, .32, .26]] : [[176, 104, .4, .24], [340, 200, .16, .12]]) {
      note(centre, from, when, length, null, 0, (gain, source) => {
        source.frequency.setValueAtTime(from, when);
        source.frequency.exponentialRampToValueAtTime(to, when + .09);
        struck(level * share, when, length, .005)(gain);
      });
    }
  }
  function horn(pitch, when, length, level) {
    for (const detune of [-7, 6]) note(detune < 0 ? left : right, hz(pitch), when, length + .1, brass, detune,
      swell(level * .5, when, length + .1, Math.min(.12, length / 2), .1));
  }
  function glass(place, pitch, when, length, level) {
    // Two notes a little apart, which waver against each other.
    for (const detune of [-8, 8]) note(place, hz(pitch), when, length, glassy, detune, swell(level * .5, when, length, length * .3, length * .55));
  }

  // One step of a shark's theme. In a race `chord` has the notes to use.
  function hunt(i, near, when, step, chord) {
    const {figure, drums} = chord ? race : shark, {notes} = chord ?? shark, picked = figure[i % figure.length];
    if (picked !== '.') {
      const main = picked === '0', level = main
        ? levels.pulse * strength('pulse', near) * (.6 + .4 * near)
        : levels.figure * strength('figure', near);
      // In a race only the first of the repeated notes is there from the start.
      const share = chord && main && i % figure.length ? strength('figure', near) : 1;
      if (level * share > .0005) bow(notes[picked], when, Math.max(.2, step * 1.7), level * share);
    }
    const hit = drums[i % drums.length], beat = levels.drum * strength('drum', near);
    if (hit !== '.' && beat > .0005) drum(hit === 'X', when, beat);
    const shiver = levels.shiver * strength('shiver', near);
    if (shiver > .0005 && !chord) for (const [n, place] of [[i % 2, left], [1 - i % 2, right]]) {
      note(place, hz([68, 72][n]), when, step * 1.3, bowed, 0, struck(shiver, when, step * 1.3, .02));
    }
    const cry = levels.call * strength('call', near);
    if (cry < .0005) return;
    // In a race it's heard in every other bar.
    const calls = chord ? [[chord.call[0], 8, 4], [chord.call[1], 12, 4]] : shark.call;
    for (const [pitch, from, count] of calls) if (i % (chord ? 16 : figure.length) === from) horn(pitch, when, count * step, cry);
  }

  // One step of a jellyfish's.
  function drift(i, near, when, step) {
    const {notes, figure, sparks, hum} = jellyfish, k = i % figure.length, place = [left, right, centre][i % 3];
    const picked = figure[k], part = picked === '0' ? 'glass' : 'answer';
    const level = picked === '.' ? 0 : levels[part] * strength(part, near);
    if (level > .0005) glass(place, notes[picked], when, step * 3.4 + .5, level);
    // Tiny prickles, like the light that runs along its tentacles.
    const spark = levels.spark * strength('spark', near);
    if (sparks[k] !== '.' && spark > .0005) note(place, hz(Number(sparks[k])), when, .16, null, 0, struck(spark, when, .16, .004));
    const low = levels.hum * strength('hum', near), length = figure.length * step * 1.3;
    if (!k && low > .0005) for (const pitch of hum) note(centre, hz(pitch), when, length, glassy, 0, swell(low, when, length, length * .45, length * .5));
  }

  const play = (kind, ...rest) => (kind === 'shark' ? hunt : drift)(...rest);
  function open(when) {
    if (running) return;
    running = true;
    out.gain.cancelScheduledValues(context.currentTime);
    out.gain.setTargetAtTime(loud, when, rise);
  }
  return {
    // Call on every frame with a danger near, outside a race.
    play(kind, near) {
      const now = context.currentTime;
      if (!running) {
        at = 0;
        next = now + opening;
        open(next - .02);
      }
      // After a slow frame it carries on from now.
      if (next < now) next = now + .02;
      while (next < now + lookahead) {
        const step = pace(kind, near);
        play(kind, at, near, next, step);
        at++;
        next += step;
      }
    },
    // One quick note of a race's bar, on the race's own clock.
    join(kind, near, name, i, when, step) {
      if (!running) {
        // Leave out what's too soon to follow a pause.
        if (when < context.currentTime + opening) return;
        open(when - .02);
      }
      play(kind, i, near, when, step, race.chords[name]);
      // So it goes straight on if the race ends first.
      at = 0;
      next = when + step;
    },
    // `speed` is how gently, in seconds.
    stop(speed = .012) {
      if (!running) return;
      running = false;
      const now = context.currentTime;
      out.gain.cancelScheduledValues(now);
      out.gain.setTargetAtTime(0, now, speed);
      for (const source of sources) source.stop(now + speed * 5);
    }
  };
}
