import { lasts, windup } from './race.js';

// An original piece for a race: fast drums, low strings and brass, in D minor.
// That has the same notes as Golden trail's F major, so the two fit together. A
// bar lasts exactly one second, so there's one for each number of the countdown
// and one for each second of the race. Every value that sets how it sounds is here.
export const bar = 1; // Seconds. At three beats to a bar that's 180 beats a minute.
export const metre = 6; // Eighth notes in a bar.
const eighth = bar / metre;
const lookahead = .25;
const slip = .1; // Rejoin the race's clock at the next bar if it's this far out.
const loud = .95; // All of it, next to Golden trail.
const levels = {drum: .85, tap: .26, tick: .1, low: .17, high: .055, horn: .15, swell: .2};

// Bass first, then the notes for the strings. No chord has a B or a C sharp in
// it, because golden fish ring on C.
export const chords = {
  Dm: [38, 62, 65, 69, 74],
  Bb: [34, 62, 65, 70, 74],
  C:  [36, 60, 64, 67, 72],
  Gm: [43, 62, 67, 70, 74],
  F:  [41, 60, 65, 69, 72]
};
// One row for each second of the race: a chord, the horns in eighth notes, and
// how much is playing, from 1 to 3. Numbers are MIDI pitches, a dash holds the
// last note and a dot rests.
export const score = [
  ['Dm', '62 - - - 57 62', 1],
  ['Dm', '65 - - - - -', 1],
  ['Bb', '65 - 62 - 58 -', 1],
  ['C',  '64 - - - - .', 1],
  ['Dm', '62 - - - 65 69', 2],
  ['Dm', '74 - - - - -', 2],
  ['Gm', '70 - 69 - 67 -', 2],
  ['C',  '67 - - 72 - -', 2],
  ['F',  '69 - - - - .', 2],
  ['C',  '. . 67 69 72 -', 2],
  ['Gm', '70 - - - 67 -', 2],
  ['Dm', '69 - - - - .', 2],
  ['Bb', '70 - - 74 - -', 3],
  ['C',  '72 - - 76 - -', 3],
  ['Dm', '77 - - - 76 -', 3],
  ['Bb', '74 - - - - -', 3],
  ['Gm', '74 - 70 - 74 -', 3],
  ['F',  '72 - - 77 - -', 3],
  ['C',  '76 - 74 - 72 -', 3],
  ['C',  '76 - - 79 - -', 3]
];
// Drums in eighth notes: X is loud, o is softer and a dot rests. Every fourth
// bar runs into the next one.
const beats = ['X . o X . .', 'X . o X o .', 'X . o X . .', 'X o o X o o'];
const ready = ['X . . . . .', 'X . . o . .', 'X . o o X X'];

const hz = note => 440 * 2 ** ((note - 69) / 12);

export function createRaceMusic(context, output, impulse) {
  const wave = parts => context.createPeriodicWave(new Float32Array(parts.length + 1), new Float32Array([0, ...parts]));
  const bowed = wave([1, .62, .5, .34, .27, .19, .14, .1, .07, .05]);
  const mellow = wave([1, .75, .5, .3, .17, .09, .04]), bright = wave([.2, .45, .7, .8, .75, .62, .5, .38, .28, .2, .13, .08]);
  const sources = new Set();
  const out = context.createGain(), room = context.createConvolver(), wet = context.createGain(), soft = context.createBiquadFilter();
  out.gain.value = 0;
  wet.gain.value = .3;
  soft.type = 'lowpass';
  soft.frequency.value = 3400;
  room.buffer = impulse;
  room.connect(wet).connect(out);
  soft.connect(out);
  soft.connect(room);
  out.connect(output);
  const seat = side => {
    const pan = context.createStereoPanner();
    pan.pan.value = side;
    pan.connect(soft);
    return pan;
  };
  const left = seat(-.4), centre = seat(0), right = seat(.4);
  const noise = context.createBuffer(1, Math.ceil(context.sampleRate), context.sampleRate), grains = noise.getChannelData(0);
  for (let i = 0; i < grains.length; i++) grains[i] = Math.random() * 2 - 1;

  let running = false, origin = 0, at = 0, volume = 1;

  function begin(source, when, length, ...rest) {
    sources.add(source);
    source.onended = () => {
      sources.delete(source);
      for (const node of [source, ...rest]) node.disconnect();
    };
    source.start(when);
    source.stop(when + length);
  }
  function note(place, pitch, when, length, timbre, detune, shape) {
    const source = context.createOscillator(), gain = context.createGain();
    source.frequency.value = pitch;
    source.detune.value = detune;
    if (timbre) source.setPeriodicWave(timbre);
    shape(gain.gain, source);
    source.connect(gain).connect(place);
    begin(source, when, length, gain);
  }
  function hiss(place, when, length, from, to, q, shape) {
    const source = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain();
    source.buffer = noise;
    source.loop = true;
    filter.type = 'bandpass';
    filter.Q.value = q;
    filter.frequency.setValueAtTime(from, when);
    filter.frequency.exponentialRampToValueAtTime(to, when + length);
    shape(gain.gain);
    source.connect(filter).connect(gain).connect(place);
    begin(source, when, length, filter, gain);
  }
  const struck = (level, when, length, attack = .004) => gain => {
    gain.setValueAtTime(0, when);
    gain.linearRampToValueAtTime(level, when + attack);
    gain.exponentialRampToValueAtTime(level * .001, when + length);
  };

  // A big soft drum. The higher part can be heard on a phone's speaker.
  function drum(when, strength) {
    const level = levels.drum * strength;
    for (const [from, to, share, length] of [[118, 52, .62, .55], [235, 118, .3, .24]]) {
      note(centre, from, when, length, null, 0, (gain, source) => {
        source.frequency.setValueAtTime(from, when);
        source.frequency.exponentialRampToValueAtTime(to, when + .09);
        struck(level * share, when, length)(gain);
      });
    }
    hiss(centre, when, .09, 900, 300, .7, struck(level * .5, when, .09, .002));
  }
  const tap = (when, strength, side) => hiss(side ? right : left, when, .07, 1900, 1400, 1.4, struck(levels.tap * strength, when, .07, .002));
  const tick = (when, strength) => hiss(right, when, .035, 3000, 2600, 3, struck(levels.tick * strength, when, .035, .001));
  function bow(place, pitch, when, level) {
    for (const detune of [-7, 6]) note(place, hz(pitch), when, .24, bowed, detune, struck(level, when, .24, .012));
  }
  function horn(pitch, when, length, strength) {
    for (const [timbre, share, rise, detune] of [[mellow, 1, .045, -5], [mellow, .8, .06, 6], [bright, .5, .16, 0]]) {
      const level = levels.horn * strength * share, hold = Math.max(rise + .03, length - .04);
      note(centre, hz(pitch), when, hold + .16, timbre, detune, gain => {
        gain.setValueAtTime(0, when);
        gain.linearRampToValueAtTime(level, when + rise);
        gain.linearRampToValueAtTime(level * .72, when + hold);
        gain.linearRampToValueAtTime(0, when + hold + .16);
      });
    }
  }
  // Low strings that grow for `length` seconds, then stop on the next downbeat.
  function grow(pitch, when, length, level, place) {
    for (const detune of [-8, 7]) note(place, hz(pitch), when, length + .1, bowed, detune, gain => {
      gain.setValueAtTime(level * .12, when);
      gain.linearRampToValueAtTime(level, when + length);
      gain.linearRampToValueAtTime(0, when + length + .1);
    });
  }

  function countIn(second, i, when) {
    const mark = ready[second].split(' ')[i], build = .55 + .15 * second + .03 * i;
    if (mark !== '.') drum(when, build * (mark === 'X' ? 1 : .6));
    if (second === windup - 1) tap(when, .4 + .1 * i, i % 2);
    if (i) return;
    // One more note joins for each number, and they all grow until the start.
    const rest = windup - second;
    grow([38, 45, 50][second], when, rest, levels.low * 1.1, [centre, left, right][second]);
    grow([50, 57, 62][second], when, rest, levels.low * .6, [centre, right, left][second]);
    if (!second) hiss(centre, when, windup, 500, 3200, .6, gain => {
      gain.setValueAtTime(.0002, when);
      gain.exponentialRampToValueAtTime(levels.swell, when + windup - .03);
      gain.linearRampToValueAtTime(0, when + windup);
    });
  }
  function race(second, i, when) {
    const [name, line, full] = score[second], chord = chords[name], tune = line.split(' ');
    const mark = beats[second % 4].split(' ')[i], strong = i % 3 === 0;
    if (mark !== '.') drum(when, (mark === 'X' ? 1 : .5) * (full === 3 ? 1.05 : .92));
    if (full > 1 || i % 2) tap(when, strong ? .55 : .95, i % 2);
    // The last five seconds tick.
    if (second >= lasts - 5) tick(when, strong ? 1.6 : 1);
    // Low strings gallop round the bass note, leaning on each half of the bar.
    const low = chord[0] + [0, 7, 12, 0, 12, 7][i];
    bow(i % 2 ? right : left, low + 12, when, levels.low * (strong ? 1 : .6));
    if (strong) bow(centre, chord[0], when, levels.low * .8);
    if (full > 1) {
      const run = chord[1 + [0, 1, 2, 3, 2, 1][i]] + (full === 3 ? 12 : 0);
      bow(i % 2 ? left : right, run, when, levels.high * (strong ? 1.2 : .9));
    }
    const pitch = Number(tune[i]);
    if (!pitch) return;
    let count = 1;
    while (tune[i + count] === '-') count++;
    horn(pitch, when, count * eighth, .8 + .1 * full);
    if (full === 3) horn(pitch - 12, when, count * eighth, .6);
  }
  // One last chord, in F, so Golden trail can begin from it.
  function finish(when) {
    drum(when, 1.25);
    hiss(centre, when, 1.1, 2600, 700, .5, struck(levels.swell * .7, when, 1.1));
    for (const [pitch, place] of [[29, centre], [41, centre], [53, left], [60, right]]) {
      for (const detune of [-7, 6]) note(place, hz(pitch), when, 1.3, bowed, detune, struck(levels.low * .8, when, 1.3, .015));
    }
    for (const pitch of [65, 69, 72, 77]) horn(pitch, when, .6, .5);
  }

  function level(value, speed) {
    out.gain.cancelScheduledValues(context.currentTime);
    out.gain.setTargetAtTime(value * loud, context.currentTime, speed);
  }
  return {
    // When the last chord has rung for a bar, for whatever comes next.
    get after() { return origin + windup + lasts + bar; },
    // Call on every frame of a race. `since` is how many seconds ago the rainbow
    // fish was caught. After a break it comes back in at the start of a bar.
    play(since, wanted = 1) {
      const now = context.currentTime, clock = now - since;
      if (!running) {
        running = true;
        volume = wanted;
        at = since < .1 ? 0 : Math.ceil((since + .03) / bar) * metre;
        origin = clock + (at ? 0 : .02);
        level(volume, .004);
      } else if (wanted !== volume) {
        volume = wanted;
        level(volume, .3);
      }
      for (;;) {
        const second = Math.floor(at / metre), i = at % metre;
        if (!i && Math.abs(clock - origin) > slip) origin = clock;
        const when = origin + at * eighth;
        if (when >= now + lookahead || second > windup + lasts) return;
        at++;
        // Skip what a slow frame has already missed.
        if (when < now - .02) continue;
        if (second < windup) countIn(second, i, when);
        else if (second < windup + lasts) race(second - windup, i, when);
        else if (!i) finish(when);
      }
    },
    // The race is over, so let the last chord ring.
    end() { running = false; },
    // Stop early. `speed` is how gently, in seconds.
    stop(speed = .012) {
      running = false;
      level(0, speed);
      for (const source of sources) source.stop(context.currentTime + speed * 5);
    }
  };
}
