import { hz, overtones } from './instruments.js';
import { lasts, windup } from '../rides/race.js';

// An original piece for a race, for low strings, violins, horns and deep drums, in
// D minor. That has the same notes as Golden trail's F major, so the two fit
// together. A bar lasts exactly one second, so there's one for each number of the
// countdown and one for each second of the race. Its beat is eight quick notes to
// a bar, leaning on the first, fourth and seventh. Every value that sets how it
// sounds is here.
export const bar = 1; // Seconds. At two beats to a bar that's 120 beats a minute.
export const metre = 8; // Sixteenth notes in a bar.
const leans = [0, 3, 6];
const lookahead = .25;
const slip = .1; // Rejoin the race's clock at the next bar if it's this far out.
const loud = 1; // All of it, next to Golden trail.
const usual = {deep: .76, tom: .5, tap: .26, tick: .1, low: .15, bass: .085, run: .075, shiver: .085, violins: .075, horn: .12, crash: .13, swell: .2};

// Bass first, then the notes for the strings. No chord has a B or a C sharp in
// it, because golden fish ring on C.
export const chords = {
  Dm: [38, 62, 65, 69, 74],
  Bb: [34, 62, 65, 70, 74],
  C:  [36, 60, 64, 67, 72],
  Gm: [43, 62, 67, 70, 74],
  F:  [41, 60, 65, 69, 72],
  Am: [45, 60, 64, 69, 72]
};
// One row for each second of the race: a chord, the tune in sixteenth notes, and
// how much is playing, from 0 to 3. Numbers are MIDI pitches, a dash holds the last
// note and a dot rests.
export const score = [
  // The horns bring in the tune over the low strings and drums.
  ['Dm', '62 - - 69 - - 65 -', 1],
  ['Dm', '69 - - - - - . .', 1],
  ['Bb', '65 - - 70 - - 69 -', 1],
  ['C',  '67 - - - - - 64 -', 1],
  ['Dm', '62 - - 69 - - 74 -', 1],
  ['Gm', '70 - - 69 - - 67 -', 1],
  ['Bb', '65 - - 62 - - 65 -', 1],
  ['Am', '64 - - - - - . .', 1],
  // The violins take it higher.
  ['F',  '72 - - 69 - - 72 -', 2],
  ['C',  '76 - - 74 - - 72 -', 2],
  ['Dm', '74 - - 77 - - 76 -', 2],
  ['Bb', '74 - - - - - 70 -', 2],
  ['Gm', '70 - - 74 - - 79 -', 2],
  ['Dm', '77 - - - 74 - 69 -', 2],
  ['Bb', '70 - - - 74 - 77 -', 2],
  ['C',  '76 - - - - - . .', 2],
  // It drops to shivering strings and one deep drum, then climbs.
  ['Dm', '. . . . . . . .', 0],
  ['Dm', '. . 57 - 62 - 65 -', 0],
  ['Bb', '62 - - - - - - -', 0],
  ['Gm', '. . 62 - 67 - 70 -', 0],
  ['Am', '69 - - - - - - -', 0],
  ['C',  '67 - 72 - 76 - 79 -', 0],
  // Everyone together, to the end.
  ['Dm', '62 - - 69 - - 65 -', 3],
  ['Dm', '69 - 74 - 72 - 69 -', 3],
  ['Bb', '65 - - 70 - - 74 -', 3],
  ['F',  '72 - - 77 - - 76 -', 3],
  ['Gm', '74 - - 70 - - 74 -', 3],
  ['Dm', '77 - - - 74 - 77 -', 3],
  ['Bb', '77 - - 74 - - 77 -', 3],
  ['C',  '79 - - - 76 - 79 -', 3]
];
// Drums in sixteenth notes, for each amount of playing: X is the deep drum, o is a
// smaller one and a dot rests. Every fourth bar runs into the next one.
const beats = [
  ['X . . . . . . .', 'X . . . . . o .'],
  ['X . . X . . X .', 'X . . X . o X o'],
  ['X . o X . o X .', 'X . o X o o X o'],
  ['X o . X o . X o', 'X o o X o o X X']
];
const ready = ['X . . . . . . .', 'X . . . o . . .', 'X . o . X o X X'];

// `tune` can be another piece for the same players, as in ride-music.js. One that has a `round` goes back to that row after its last, and
// goes on until it's ended. `louder` can have its own levels for some of the players.
// One with `parts` follows how far along a ride the turtle is, and not the clock. Each part is where it starts, in metres, its first row and
// the row it goes back to if the turtle hasn't reached the next part by its end.
export function createRaceMusic(context, output, impulse, tune = {bar, windup, lasts, score}) {
  return players(context, output, impulse, tune);
}
function players(context, output, impulse, {bar, windup, lasts, score, round, louder, parts}) {
  const sixteenth = bar / metre, levels = {...usual, ...louder};
  const wave = parts => overtones(context, parts);
  const bowed = wave([1, .62, .5, .34, .27, .19, .14, .1, .07, .05]);
  const mellow = wave([1, .75, .5, .3, .17, .09, .04]), bright = wave([.2, .45, .7, .8, .75, .62, .5, .38, .28, .2, .13, .08]);
  const sources = new Set();
  const out = context.createGain(), room = context.createConvolver(), wet = context.createGain(), soft = context.createBiquadFilter();
  out.gain.value = 0;
  wet.gain.value = .3;
  soft.type = 'lowpass';
  soft.frequency.value = 4600;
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

  let running = false, origin = 0, at = 0, volume = 1, closed = 0;
  const row = second => second < score.length ? second : round + (second - score.length) % (score.length - round);
  let part = -1, place = 0; // Which of the `parts` it's in, and its row.
  // The row for the next bar. A part never goes back to the one before it.
  function follow(along) {
    const last = part;
    while (parts[part + 1]?.[0] <= along) part++;
    if (part !== last) place = parts[part][1];
    else if (++place >= (parts[part + 1]?.[1] ?? score.length)) place = parts[part][2];
  }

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

  function thud(when, level, parts) {
    for (const [from, to, share, length] of parts) {
      note(centre, from, when, length, null, 0, (gain, source) => {
        source.frequency.setValueAtTime(from, when);
        source.frequency.exponentialRampToValueAtTime(to, when + .09);
        struck(level * share, when, length)(gain);
      });
    }
    hiss(centre, when, .08, 900, 300, .7, struck(level * .45, when, .08, .002));
  }
  // The lowest part of the deep drum needs headphones or a big speaker. The others
  // can be heard on a phone.
  const deep = (when, strength) => thud(when, levels.deep * strength, [[92, 41, .62, .8], [184, 88, .34, .34], [330, 190, .12, .14]]);
  const tom = (when, strength) => thud(when, levels.tom * strength, [[165, 96, .5, .26], [300, 180, .2, .13]]);
  const tap = (when, strength, side) => hiss(side ? right : left, when, .06, 1900, 1400, 1.4, struck(levels.tap * strength, when, .06, .002));
  const tick = (when, strength) => hiss(right, when, .035, 3000, 2600, 3, struck(levels.tick * strength, when, .035, .001));
  const crash = (when, strength) => hiss(centre, when, 1.4, 3600, 1500, .4, struck(levels.crash * strength, when, 1.4, .006));
  // A hiss that grows and climbs, then stops on the next downbeat.
  const rush = (when, length, from, to, level) => hiss(centre, when, length, from, to, .6, gain => {
    gain.setValueAtTime(.0002, when);
    gain.exponentialRampToValueAtTime(level, when + length - .03);
    gain.linearRampToValueAtTime(0, when + length);
  });
  // One short stroke of the bow.
  function bow(place, pitch, when, level, length = .17) {
    for (const detune of [-7, 6]) note(place, hz(pitch), when, length, bowed, detune, struck(level, when, length, .008));
  }
  // A held note from a whole row of players, who aren't quite in tune or in time.
  function strings(place, pitch, when, length, level, rise = .05) {
    const top = Math.min(rise, length * .6);
    [-9, 1, 8].forEach((detune, i) => note(place, hz(pitch), when, length + .12, bowed, detune, gain => {
      gain.setValueAtTime(0, when);
      gain.linearRampToValueAtTime(level, when + top + .012 * i);
      gain.linearRampToValueAtTime(level * .8, when + length);
      gain.linearRampToValueAtTime(0, when + length + .12);
    }));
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
    const mark = ready[second].split(' ')[i], build = .55 + .15 * second + .02 * i;
    if (mark !== '.') (mark === 'X' ? deep : tom)(when, build);
    if (second === windup - 1) tap(when, .4 + .08 * i, i % 2);
    if (i) return;
    // One more note joins for each number, and they all grow until the start.
    const rest = windup - second;
    grow([38, 45, 50][second], when, rest, levels.low * 1.1, [centre, left, right][second]);
    grow([50, 57, 62][second], when, rest, levels.low * .6, [centre, right, left][second]);
    if (!second) rush(when, windup, 500, 3200, levels.swell);
  }
  function race(second, i, when) {
    const [name, line, full] = score[second], chord = chords[name], tune = line.split(' ');
    if (typeof full === 'string') return hushed(full, chord, tune, i, when);
    const begins = !second || score[second - 1][2] !== full, ends = score[second + 1]?.[2] !== full;
    const mark = beats[full][Number(ends || (second - (parts ? parts[part][1] : 0)) % 4 === 3)].split(' ')[i], lean = leans.includes(i);
    if (mark !== '.') (mark === 'X' ? deep : tom)(when, i ? .82 : 1);
    if (begins && !i && full) crash(when, full === 3 ? 1.2 : .9);
    // The last five seconds tick.
    if (second >= lasts - 5 && i % 2 === 0) tick(when, i % 4 ? 1 : 1.6);
    if (!i) strings(centre, chord[0], when, bar - .1, levels.bass * (full ? 1 : 1.25), .03);
    if (full) {
      tap(when, lean ? 1 : .5, i % 2);
      // The low strings repeat the bass note, and leap away from it on each lean.
      const low = chord[0] + 12 + (i === 3 ? 7 : i === 6 ? 12 : 0);
      bow(i % 2 ? right : left, low, when, levels.low * (lean ? 1 : .55));
      if (lean) bow(centre, chord[0], when, levels.low * .8, .24);
    } else {
      // How far through the quiet part this is, so it all grows towards the end.
      let from = second, to = second + 1;
      while (score[from - 1]?.[2] === 0) from--;
      while (score[to]?.[2] === 0) to++;
      const grown = (second - from + i / metre) / (to - from);
      for (const [n, place] of [[1 + i % 2, left], [3 + i % 2, right]]) bow(place, chord[n], when, levels.shiver * (.45 + 1.1 * grown), .14);
      if (ends) {
        tom(when, .35 + .09 * i);
        tap(when, .4 + .12 * i, i % 2);
        if (!i) rush(when, bar, 700, 3400, levels.swell * .8);
      }
    }
    // The violas run up and down the chord, and higher from the second part on.
    if (full) bow(i % 2 ? left : right, chord[1 + [0, 2, 3, 1, 2, 3, 2, 3][i]] + (full > 1 ? 12 : 0), when, levels.run * (lean ? 1.3 : .85), .14);
    const pitch = Number(tune[i]);
    if (!pitch) return;
    let count = 1;
    while (tune[i + count] === '-') count++;
    const length = count * sixteenth;
    if (full === 2) {
      // The violins have the tune, with the horns an octave below.
      strings(left, pitch, when, length, levels.violins * 1.25);
      strings(right, pitch + 12, when, length, levels.violins * .6);
      horn(pitch - 12, when, length, .8);
      return;
    }
    if (!full) return strings(centre, pitch, when, length, levels.violins * 1.5, .12);
    horn(pitch, when, length, .9);
    if (full === 1) return strings(left, pitch - 12, when, length, levels.violins * 1.2);
    horn(pitch - 12, when, length, .7);
    strings(left, pitch + 12, when, length, levels.violins);
    strings(right, pitch, when, length, levels.violins);
  }
  // The parts with hardly anyone in them. `still` is a slow heartbeat under one thin, high note. In `call` a whale sings over that, from
  // each note to the next without a break. In `awe` all the strings swell as it passes, with a roll of drums under the last of it.
  function hushed(kind, chord, tune, i, when) {
    if (kind !== 'awe') {
      if (!i || i === 2) deep(when, i ? .26 : .4);
      if (!i) strings(right, chord[4] + 12, when, bar - .1, levels.violins * .16, .3);
      if (kind === 'still' || i) return;
      const notes = tune.map(Number).flatMap((pitch, k) => pitch ? [[k, hz(pitch)]] : []);
      for (const [timbre, share, octave, detune] of [[mellow, 1, 1, -6], [mellow, .7, 1, 7], [bright, .3, 1, 0], [mellow, .4, .5, 0]]) {
        note(centre, notes[0][1] * octave, when, bar + .3, timbre, detune, (gain, source) => {
          source.frequency.setValueAtTime(notes[0][1] * octave, when);
          for (const [k, pitch] of notes.slice(1)) source.frequency.exponentialRampToValueAtTime(pitch * octave, when + k * sixteenth);
          gain.setValueAtTime(0, when);
          gain.linearRampToValueAtTime(levels.horn * share, when + .16);
          gain.linearRampToValueAtTime(levels.horn * share * .8, when + bar - .1);
          gain.linearRampToValueAtTime(0, when + bar + .3);
        });
      }
      return;
    }
    const last = score[place + 1]?.[2] !== kind;
    if (last) {
      tom(when, .4 + .09 * i);
      if (!i) rush(when, bar, 600, 3600, levels.swell);
    }
    if (!i) {
      deep(when, .8);
      strings(centre, chord[0] + 12, when, bar, levels.bass * 1.3, .1);
      for (const [n, pan] of [[1, left], [2, right], [3, left]]) strings(pan, chord[n], when, bar, levels.violins * .7, .2);
    }
    const pitch = Number(tune[i]);
    if (!pitch) return;
    strings(right, pitch, when, bar / 2, levels.violins * 1.2, .1);
    horn(pitch - 12, when, bar / 2, .7);
  }
  // One last chord, in F, so Golden trail can begin from it.
  function finish(when) {
    deep(when, 1.2);
    crash(when, 1.2);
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
    get after() { return (round === undefined ? origin + windup + lasts : closed) + bar; },
    // Call on every frame of a race. `since` is how many seconds ago the rainbow
    // fish was caught. After a break it comes back in at the start of a bar. `joined`
    // is called for each quick note, for a part that plays along: its chord, its
    // place in the bar, when it is and how long it lasts. `along` is for a piece with `parts`.
    play(since, wanted = 1, joined, along = 0) {
      const now = context.currentTime, clock = now - since;
      if (!running) {
        running = true;
        volume = wanted;
        part = -1;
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
        const when = origin + at * sixteenth;
        if (when >= now + lookahead || second > windup + lasts) return;
        at++;
        if (parts && !i) follow(along);
        // Skip what a slow frame has already missed.
        if (when < now - .02) continue;
        // It goes on past the last chord, so whatever plays along isn't left without a beat as the
        // race ends. It keeps the chord before, because its own part is about to take over.
        joined?.(second < windup ? 'Dm' : score[parts ? place : row(Math.min(second - windup, lasts - 1))][0], i, when, sixteenth);
        if (second < windup) countIn(second, i, when);
        else if (second < windup + lasts) race(parts ? place : row(second - windup), i, when);
        else if (!i) finish(when);
      }
    },
    // The race is over, so let the last chord ring. A piece without a set length plays it now, on the next quick note.
    end() {
      if (running && round !== undefined) finish(closed = origin + at * sixteenth);
      running = false;
    },
    // Stop early. `speed` is how gently, in seconds.
    stop(speed = .012) {
      running = false;
      level(0, speed);
      for (const source of sources) source.stop(context.currentTime + speed * 5);
    }
  };
}
