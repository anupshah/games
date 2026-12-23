import { createElectricity } from './electricity.js';
import { hz, overtones } from './instruments.js';
import { smooth } from './sand.js';

// An original theme for a dangerous animal nearby: two low notes, one then another just
// above it that sounds off key against it. At first there's near silence between the
// pairs. As the animal gets nearer they come faster, with less and less space, and more
// joins in underneath. The pair never climbs. It's for low strings and drums. A
// jellyfish has the same music further back, with the electricity from electricity.js over it.
//
// The pair is G and A flat. A flat isn't in Golden trail's key, so it never sounds
// settled. Nothing here is a B or a C sharp, because golden fish ring on C. Every value
// that sets how it sounds is here. Where there are two, they're for far and near.
// Nearness runs from 0 to 1, as in danger.js.
export const loud = .85; // All of it, next to Golden trail.
export const pair = [43, 44];
// Seconds from the first note of a pair to the second, and from there to the next pair.
// `slow` is how many times longer they are at the very start, when a shark is still on its way.
const hunting = {apart: [.56, .16], rest: [1.75, .15], slow: [1.7, 1.55]};
export const themes = {
  shark: {...hunting, creep: 0},
  creeping: {...hunting, creep: 2}, // Only on the listening page. It rises this many semitones from far to near.
  jellyfish: {...hunting, slow: [1, 1], creep: 0, back: .5, electric: true}, // `back` is how loud its music is next to a shark's.
  electricity: {...hunting, slow: [1, 1], creep: 0, back: 0, electric: true} // Only on the listening page. It has no music.
};
// Every third pair is followed by a longer rest, and the one before it by a shorter
// one, so the pairs never settle into an even beat.
export const limp = [1, .8, 1.5];
// What's left of the music underneath, once the danger is `by` near.
export const under = {
  shark: {left: .05, by: .2}, creeping: {left: .05, by: .2}, jellyfish: {left: .08, by: .2},
  electricity: {left: 0, by: .05}, race: {left: .68, by: .5}
};
// When each part starts to be heard, and when it's at its full level.
export const parts = {
  bows: [0, .5], low: [.12, .6], rough: [.35, .9], drum: [.35, .85], growl: [.5, .95]
};
export const levels = {bows: .5, low: .5, rough: .2, drum: .8, growl: .1};
const faint = .45; // How loud a part is when it starts to be heard, for the ones that are there from the start.
const softer = .8; // The first note of a pair, next to the second.
const early = {level: .6, under: .6}; // How loud a shark's first pairs are next to the ones as it warns, and what's left of the music by then.
const lookahead = .25;
const opening = .08; // The first note waits for anything from before a pause to end.
const rise = .25; // It comes in gently, because the danger can still be very near after a pause or a breath.

// In a race it keeps the race's beat, so it can't quicken. It plays more pairs instead,
// on the beats the race leans on. Each pair starts on a note of the race's chord.
export const race = {
  pairs: {0: [0, 0], 6: [.2, .45], 3: [.4, .65]}, // The quick note each starts on, and when it's heard, as for `parts`.
  chords: {Dm: [38, 39], Bb: [38, 39], Gm: [38, 39], C: [43, 44], F: [45, 46], Am: [45, 46]}
};

const between = ([far, close], near) => far * (close / far) ** near;
// `coming` is how close a shark is to being warned about, from 0 to 1, as in danger.js. It only
// matters before the warning and just after it.
const start = (near, coming) => (1 - coming) * (1 - smooth(0, .15, near));
const slower = (kind, part, near, coming) => themes[kind].slow[part] ** start(near, coming);
export const strength = (part, near, coming = near ? 1 : 0) => {
  const grown = smooth(...parts[part], near);
  return parts[part][0] ? grown : (near || coming) && (faint + (1 - faint) * grown) * (1 - (1 - early.level) * start(near, coming));
};
export const apart = (kind, near, coming = 1) => between(themes[kind].apart, near) * slower(kind, 0, near, coming);
// The rest after pair number `n`.
export const rest = (kind, near, n = 0, coming = 1) => between(themes[kind].rest, near) * limp[n % limp.length] * slower(kind, 1, near, coming);
export const pitches = (kind, near) => pair.map(note => note + themes[kind].creep * near);
// How loud the other music should be.
export const beneath = (kind, near, coming = 0) =>
  Math.min(1 - (1 - early.under) * coming, near ? 1 - (1 - under[kind].left) * smooth(0, under[kind].by, near) : 1);

export function createDangerMusic(context, output, impulse) {
  const wave = levels => overtones(context, levels);
  // These are strong between the third and tenth overtones, which a phone's speaker can play.
  const bowed = wave([1, .85, .8, .65, .5, .4, .3, .24, .18, .13, .09, .06]);
  const rasp = wave([.5, .6, .8, .9, 1, .9, .85, .7, .65, .5, .45, .35, .3, .22, .18, .12]);
  const out = context.createGain(), room = context.createConvolver(), wet = context.createGain();
  out.gain.value = 0;
  wet.gain.value = .22;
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
  let running = false, paired = false, first = 0, second = 0, count = 0, written = 0, electricity;

  function begin(source, when, length, offset, ...rest) {
    sources.add(source);
    source.onended = () => {
      sources.delete(source);
      for (const node of [source, ...rest]) node.disconnect();
    };
    source.start(when, offset);
    source.stop(when + length);
  }
  // `flutter` makes the note rougher by dipping its level that many times a second.
  function note(place, pitch, when, length, timbre, detune, envelope, flutter) {
    const source = context.createOscillator(), gain = context.createGain();
    source.frequency.value = pitch;
    source.detune.value = detune;
    if (typeof timbre === 'string') source.type = timbre;
    else source.setPeriodicWave(timbre);
    envelope(gain.gain, source);
    if (!flutter) source.connect(gain).connect(place);
    else {
      const dips = context.createOscillator(), depth = context.createGain(), rough = context.createGain();
      dips.frequency.value = flutter;
      depth.gain.value = .4;
      rough.gain.value = .6;
      dips.connect(depth).connect(rough.gain);
      source.connect(gain).connect(rough).connect(place);
      begin(dips, when, length, 0, depth, rough);
    }
    begin(source, when, length, 0, gain);
  }
  const struck = (level, when, length, attack) => gain => {
    gain.setValueAtTime(0, when);
    gain.linearRampToValueAtTime(level, when + attack);
    gain.exponentialRampToValueAtTime(level * .001, when + length);
  };
  // Holds on for most of its length, then lets go.
  const pressed = (level, when, length, attack) => gain => {
    gain.setValueAtTime(0, when);
    gain.linearRampToValueAtTime(level, when + attack);
    gain.exponentialRampToValueAtTime(level * .45, when + length * .7);
    gain.linearRampToValueAtTime(0, when + length);
  };
  const swell = (level, when, length) => gain => {
    gain.setValueAtTime(0, when);
    gain.linearRampToValueAtTime(level, when + length * .4);
    gain.linearRampToValueAtTime(0, when + length);
  };

  function drum(big, when, level) {
    for (const [from, to, share, length] of big ? [[110, 49, .6, .5], [220, 104, .36, .28]] : [[165, 98, .4, .24], [330, 200, .16, .12]]) {
      note(centre, from, when, length, 'sine', 0, (gain, source) => {
        source.frequency.setValueAtTime(from, when);
        source.frequency.exponentialRampToValueAtTime(to, when + .09);
        struck(level * share, when, length, .006)(gain);
      });
    }
  }
  // One note of a pair. `off` is the second one, which is longer and heavier.
  function bow(notes, off, near, when, gap, share, coming) {
    const pitch = notes[Number(off)], length = gap * (off ? 1.8 : 1.15) + .12, attack = .06 - .042 * near;
    const level = part => levels[part] * strength(part, near, coming) * share * (off ? 1 : softer);
    const play = (part, timbre, players, flutter) => {
      const loudness = level(part);
      if (loudness > .0005) for (const [place, up, amount, detune] of players) {
        note(place, hz(pitch + up), when, length, timbre, detune, pressed(loudness * amount, when, length, attack), flutter);
      }
    };
    play('bows', bowed, [[left, 0, .5, -6], [right, 0, .5, 6], [centre, 12, .3, 0]]);
    play('low', bowed, [[left, -12, .5, 5], [right, -12, .5, -5]]);
    play('rough', rasp, [[left, 0, .5, -16], [right, 0, .5, 14]], 31);
    const beat = level('drum');
    if (beat > .0005) drum(off, when, beat);
    // Both notes held together, so they grind against each other.
    const growl = level('growl');
    if (off && growl > .0005) notes.forEach((held, n) => note(n ? right : left, hz(held), when, .9, rasp, 0, swell(growl, when, .9)));
  }
  const back = kind => themes[kind].back ?? 1;
  function spark(kind, near, from, to) {
    if (themes[kind].electric) (electricity ??= createElectricity(context, out, room)).play(near, from, to);
    else electricity?.stop(context.currentTime + .05);
  }

  function open(when) {
    running = true;
    out.gain.cancelScheduledValues(context.currentTime);
    out.gain.setTargetAtTime(loud, when, rise);
  }
  return {
    // Call on every frame with a danger near or a shark coming, outside a race.
    play(kind, near, coming = 1) {
      if (themes[kind].electric) coming = 1; // Only a shark is heard on its way.
      const now = context.currentTime, until = now + lookahead;
      if (!running) {
        count = 0;
        second = -Infinity;
        first = now + opening;
        open(first - .02);
      }
      // Worked out again on each frame, so a danger that comes closer cuts the rest short.
      const due = () => Math.max(first, second + (count ? rest(kind, near, count - 1, coming) : 0));
      for (let when = due(); when < until; when = due()) {
        // After a slow frame it carries on from now.
        if (when < now) when = now + .02;
        const gap = apart(kind, near, coming), notes = pitches(kind, near);
        bow(notes, false, near, when, gap, back(kind), coming);
        bow(notes, true, near, when + gap, gap, back(kind), coming);
        second = when + gap;
        count++;
      }
      spark(kind, near, Math.max(written, now + .02), until);
      written = until;
    },
    // One quick note of a race's bar, on the race's own clock.
    join(kind, near, name, i, when, step) {
      if (!running) {
        // Leave out what's too soon to follow a pause.
        if (when < context.currentTime + opening) return;
        paired = false;
        second = -Infinity;
        open(when - .02);
      }
      const off = !(i in race.pairs), heard = race.pairs[off ? i - 1 : i];
      const share = heard ? smooth(...heard, near) : 0;
      // Leave out a pair that would run into one from just before the race.
      if (off ? heard && paired : paired = share > .01 && when > second + .1) {
        bow(race.chords[name], off, near, when, step * 1.3, share * back(kind));
        // So it goes straight on if the race ends first.
        second = when + (off ? 0 : step);
        count = 1;
      }
      spark(kind, near, when, when + step);
      first = written = when + step;
    },
    // `speed` is how gently, in seconds.
    stop(speed = .012) {
      if (!running) return;
      running = false;
      const now = context.currentTime;
      out.gain.cancelScheduledValues(now);
      out.gain.setTargetAtTime(0, now, speed);
      for (const source of sources) source.stop(now + speed * 5);
      electricity?.stop(now + speed * 5);
    }
  };
}
