import { createElectricity } from './electricity.js';
import { hz, overtones } from './instruments.js';
import { smooth } from './sand.js';

// An original theme for a dangerous animal nearby: two low notes, one then another just
// above it that sounds off key against it. They take turns in one steady pulse, slow and
// quiet at first. As the animal gets nearer it quickens and gets heavier, and more
// joins in underneath. The pair never climbs. It's for low strings and drums. A
// jellyfish has the same music further back, with the electricity from electricity.js over it.
//
// The pair is G and A flat. A flat isn't in Golden trail's key, so it never sounds
// settled. Nothing here is a B or a C sharp, because golden fish ring on C. Every value
// that sets how it sounds is here. Where there are two, they're for far and near.
// Nearness runs from 0 to 1, as in danger.js.
export const loud = .85; // All of it, next to Golden trail.
export const attack = 1.5; // How many times louder it gets as a great white goes for the turtle.
export const pair = [43, 44];
// Seconds from each note to the next, whichever of the two it is. `slow` is how many times
// longer that is at the very start, when a shark is still on its way.
const hunting = {beat: [1.24, .162], slow: 1.6};
export const themes = {
  shark: {...hunting, creep: 0},
  creeping: {...hunting, creep: 2}, // Only on the listening page. It rises this many semitones from far to near.
  jellyfish: {...hunting, slow: 1, creep: 0, back: .5, electric: true}, // `back` is how loud its music is next to a shark's.
  electricity: {...hunting, slow: 1, creep: 0, back: 0, electric: true} // Only on the listening page. It has no music.
};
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
// How loud each part of a shark's is by the time it warns. The low strings are there from the start too, and the drum joins in once it has
// warned. From about half way in, all of them are the same as everyone else's.
const ahead = {bows: .75, low: .5, drum: .25}, joins = [0, .3];
// How the two notes are played. They ring for the same time and weigh nearly the same,
// or the rhythm would sound uneven. Each drum is its pitch as it's struck and once it
// settles, its level and its length.
const playing = {
  softer: .9, length: gap => gap * .85 + .19,
  drums: [[[165, 98, .5, .34], [330, 200, .26, .2]], [[110, 49, .54, .34], [220, 104, .3, .2]]]
};
const early = {level: .4, under: .45}; // How loud a shark's first pairs are next to the ones as it warns, and what's left of the music by then.
const slowing = 1.4; // Each gap can be at most this many times the one before, so the pulse winds down as a shark leaves.
const lookahead = .25;
const crowded = .6; // The first note in a race waits until this much of the usual gap has gone since the last one before it.
const opening = .08; // The first note waits for anything from before a pause to end.
const rise = .25; // It comes in gently, because the danger can still be very near after a pause or a breath.

// In a race it keeps the race's beat, so it can't quicken, but it still gets heavier. The
// two notes take turns on every second quick note, starting with the low one on the first
// of each bar. The low one is a note of the race's chord.
export const race = {
  every: 2, // Quick notes from each note to the next.
  chords: {Dm: [38, 39], Bb: [38, 39], Gm: [38, 39], C: [43, 44], F: [45, 46], Am: [45, 46]}
};

const between = ([far, close], near) => far * (close / far) ** near;
// `coming` is how close a shark is to being warned about, from 0 to 1, as in danger.js. It only
// matters before the warning and just after it.
const start = (near, coming) => (1 - coming) * (1 - smooth(0, .15, near));
export const strength = (part, near, coming = near ? 1 : 0, kind = 'shark') => {
  const grown = smooth(...parts[part], near);
  if (kind !== 'shark') return parts[part][0] ? grown : near && faint + (1 - faint) * grown;
  if (part === 'drum') return Math.max(grown, ahead.drum * smooth(...joins, near));
  if (!ahead[part]) return grown;
  return (near || coming) && (ahead[part] + (1 - ahead[part]) * grown) * (1 - (1 - early.level) * start(near, coming));
};
export const beat = (kind, near, coming = 1) => between(themes[kind].beat, near) * themes[kind].slow ** start(near, coming);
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
  let raised = 1, running = false, last = 0, reached = 0, written = 0, electricity;
  // `turn` is which note of the pair is next, and `phase` is how far it is from the last one to there, from 0 to 1.
  let turn = 0, phase = 1, spent = Infinity; // `spent` is the last gap.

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

  function drum(parts, when, level) {
    for (const [from, to, share, length] of parts) {
      note(centre, from, when, length, 'sine', 0, (gain, source) => {
        source.frequency.setValueAtTime(from, when);
        source.frequency.exponentialRampToValueAtTime(to, when + .09);
        struck(level * share, when, length, .006)(gain);
      });
    }
  }
  // One note of a pair. `off` is the second one.
  function bow(kind, notes, off, near, when, gap, coming) {
    const {softer, length: ring, drums} = playing;
    const pitch = notes[Number(off)], length = ring(gap), attack = .06 - .042 * near;
    const level = part => levels[part] * strength(part, near, coming, kind) * back(kind) * (off ? 1 : softer);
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
    if (beat > .0005) drum(drums[Number(off)], when, beat);
    // Both notes held together, so they grind against each other.
    // It comes with each note, at half the level, so neither of them lingers.
    const growl = level('growl') * .5;
    if (growl > .0005) notes.forEach((held, n) => note(n ? right : left, hz(held), when, .9, rasp, 0, swell(growl, when, .9)));
  }
  const back = kind => themes[kind]?.back ?? 1;
  const sparks = () => electricity ??= createElectricity(context, out, room);
  function spark(kind, near, from, to) {
    if (themes[kind].electric) sparks().play(near, from, to);
    else electricity?.stop(context.currentTime + .05);
  }

  function open(when) {
    running = true;
    raised = 1;
    out.gain.cancelScheduledValues(context.currentTime);
    out.gain.setTargetAtTime(loud, when, rise);
  }
  return {
    // Call on every frame of a countdown. A jellyfish's sparks are made a little at a time.
    prepare() { sparks().prepare(); },
    // Call on every frame with a danger near or a shark coming, outside a race.
    // `biting` is how far a great white has got into going for the turtle, from 0 to 1.
    play(kind, near, coming = 1, biting = 0) {
      if (themes[kind].electric) coming = 1; // Only a shark is heard on its way.
      const now = context.currentTime, until = now + lookahead;
      if (!running) {
        turn = 0;
        phase = 1;
        spent = Infinity;
        last = -Infinity;
        reached = now + opening;
        open(reached - .02);
      }
      const louder = 1 + (attack - 1) * biting;
      if (Math.abs(louder - raised) > .02) {
        raised = louder;
        out.gain.setTargetAtTime(loud * louder, now, .1);
      }
      // After a slow frame it carries on from now.
      if (reached < now) reached = now + .02;
      // The time to the next note is used up at whatever the pace is on each frame. So it
      // quickens smoothly, and a small shake in how near the danger is evens out.
      while (reached < until) {
        const gap = Math.min(beat(kind, near, coming), spent * slowing);
        const when = reached + (1 - phase) * gap;
        if (when >= until) {
          phase += (until - reached) / gap;
          reached = until;
          break;
        }
        bow(kind, pitches(kind, near), turn === 1, near, when, gap, coming);
        spent = when - last;
        last = reached = when;
        phase = 0;
        turn = 1 - turn;
      }
      spark(kind, near, Math.max(written, now + .02), until);
      written = until;
    },
    // One quick note of a race's bar, on the race's own clock.
    join(kind, near, name, i, when, step) {
      if (!running) {
        // Leave out what's too soon to follow a pause.
        if (when < context.currentTime + opening) return;
        last = -Infinity;
        phase = 1;
        spent = Infinity;
        open(when - .02);
      }
      const gap = race.every * step, off = i / race.every % 2 === 1;
      // A shark that arrives during the race starts on the low note. One that was already
      // here goes straight on, but not on top of its last note.
      const ready = last === -Infinity ? !off : when > last + crowded * Math.min(spent, gap);
      if (i % race.every === 0 && ready) {
        bow(kind === 'shark' ? 'race' : kind, race.chords[name], off, near, when, gap);
        // So it goes straight on, and winds down from this pace, if the race ends first.
        last = when;
        spent = gap;
        turn = off ? 0 : 1;
        phase = 0;
      }
      phase = Math.min(1, phase + step / Math.min(beat(kind, near), spent * slowing));
      spark(kind, near, when, when + step);
      reached = written = when + step;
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
