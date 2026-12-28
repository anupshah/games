import * as tune from './tune.js';
import { createInstruments } from './instruments.js';
import { near, smooth } from '../sea/sand.js';
import { createRaceMusic } from './race-music.js';
import { piece } from './ride-music.js';
import { beneath, createDangerMusic } from './danger-music.js';

const lookahead = .25;
const safe = {near: 0, kind: ''};
const splash = 1.2; // A dive opens with a splash. The music waits for it to clear.
// Seconds for the music to follow most of a change in depth. A full dive takes
// about seven, and a small bob should pass unnoticed.
const settling = 1.8;
const quicken = 1.5; // The most the tempo changes from one bar to the next, in beats a minute.
// How far off key the music goes for a tired turtle, in hundredths of a semitone.
// Each part leans away by `lean`, and sways by `sway` either side of that once
// every `every` seconds. The tune goes flat and the chords slightly sharp, because
// music that's all out by the same amount still sounds in tune.
const offKey = {tune: {lean: -38, sway: 16, every: 6.9}, chords: {lean: 6, sway: 8, every: 11}};

// How much of each layer to play at a depth in metres. Together they keep the
// same loudness.
export function blend(depth) {
  const sink = smooth(5, 11, depth) * Math.PI / 2, dark = smooth(16, 23, depth) * Math.PI / 2;
  return {shallows: Math.cos(sink), blue: Math.sin(sink) * Math.cos(dark), deep: Math.sin(dark)};
}

export function createMusic(context, output, theme = tune) {
  const score = theme.sections.flatMap(section => section.bars.map(([chord, lead, answer], i) => ({
    chord: theme.chords[chord], entrance: section.entrance && !i, opens: !i, waiting: i % 4 === 2, closing: i % 4 === 3,
    lines: [[section.lead, lead.split(' ')], [section.answer, answer?.split(' ') ?? []]],
    pulse: section.pulse?.split(' ') ?? []
  })));
  const metre = score[0].lines[0][1].length, end = score.length * metre;
  const sources = new Map(); // Each note that's playing or due, with the control that bends it.
  let running = false, quiet = 1, thin = false;
  let step = 0, opened = 0, heard = 0, next = 0, wait = splash;
  // The tempo only changes at the start of a bar, so every note in the bar can
  // be given its exact length.
  const {lively = theme.tempo} = theme;
  let tempo, eighth, long;
  function pace(effort) {
    const wanted = theme.tempo + (lively - theme.tempo) * effort;
    tempo = tempo === undefined ? wanted : tempo + Math.max(-quicken, Math.min(quicken, wanted - tempo));
    eighth = 30 / tempo;
    long = metre * eighth;
  }

  const out = context.createGain(), room = context.createConvolver(), wet = context.createGain();
  out.gain.value = 0;
  wet.gain.value = .34;
  // The tune and the race both go through this, so they can drop back for a danger.
  const front = context.createGain();
  front.gain.value = 1;
  out.connect(front).connect(output);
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
  function createLayer(play, share) {
    const bus = context.createGain();
    bus.gain.value = share;
    bus.connect(out);
    bus.connect(room);
    const seat = side => {
      const pan = context.createStereoPanner();
      pan.pan.value = side;
      pan.connect(bus);
      return pan;
    };
    return {play, bus, share, due: true, left: seat(-.35), centre: seat(0), right: seat(.4)};
  }

  // One control for each part bends every note in it, including the ones already
  // playing, so the pitch drifts without a step. Notes are only joined to it while
  // the turtle is tired, because that alone changes the sound very slightly.
  function createBend({lean, sway, every}) {
    const amount = context.createGain(), still = context.createConstantSource();
    const slow = context.createOscillator(), depth = context.createGain();
    amount.gain.value = 0;
    still.offset.value = lean;
    slow.frequency.value = 1 / every;
    depth.gain.value = sway;
    still.connect(amount);
    slow.connect(depth).connect(amount);
    still.start();
    slow.start();
    return amount;
  }
  const bends = {tune: createBend(offKey.tune), chords: createBend(offKey.chords)};
  const bent = new Set();
  let part = bends.chords, sour = 0;
  function stray(value) {
    if (value < .01) value = 0;
    if (value === sour || Math.abs(value - sour) < .005 && value > 0 && value < 1) return;
    if (!sour) for (const [source, bend] of sources) join(source, bend);
    sour = value;
    for (const {gain} of Object.values(bends)) {
      gain.cancelScheduledValues(context.currentTime);
      gain.setTargetAtTime(value, context.currentTime, .15);
    }
  }

  function join(source, bend) {
    bend.connect(source.detune);
    bent.add(source);
  }

  function sound(seat, pitch, when, length, shape) {
    const source = context.createOscillator(), gain = context.createGain(), bend = part;
    source.frequency.value = pitch;
    if (sour) join(source, bend);
    shape(gain.gain, source);
    source.connect(gain).connect(seat);
    sources.set(source, bend);
    source.onended = () => {
      sources.delete(source);
      // Or finished notes would pile up on the control.
      if (bent.delete(source)) bend.disconnect(source.detune);
      source.disconnect();
      gain.disconnect();
    };
    source.start(when);
    source.stop(when + length);
    return source;
  }
  const {chord, bass, bell, wood, harp, voice, oboe, glass, strings, drone, choir} = createInstruments(context, sound);
  const leads = {bell, wood, voice};

  function held(layer, bar, i, when) {
    bar.chord.slice(1).forEach((note, n) =>
      chord(n % 2 ? layer.left : layer.right, note, when, thin ? .055 : .03, long, n % 2 ? 4 : -4));
  }
  // The note starting on this eighth, with its length, for the tune and its answer.
  function sung(bar, i, play) {
    bar.lines.forEach(([instrument, line], answer) => {
      const note = Number(line[i]);
      if (!note) return;
      let count = 1;
      while (line[i + count] === '-') count++;
      part = bends.tune;
      play(note, count, answer, instrument);
      part = bends.chords;
    });
  }
  // The pulse rests at the end of each phrase, so the ocean can be heard.
  const plucks = (bar, i) => bar.closing && i >= metre / 2 ? 0 : Number(bar.pulse[i]) || 0;

  // The same at every depth.
  function plain(layer, bar, i, when) {
    if (!i) held(layer, bar, i, when);
    if (thin) return;
    if (!i) bass(layer.centre, bar.chord[0], when, .1, long);
    const pluck = plucks(bar, i);
    if (pluck) wood(layer.left, bar.chord[pluck], when, .24);
    sung(bar, i, (note, count, answer, instrument) =>
      leads[instrument](answer ? layer.right : layer.centre, note, when, answer ? .5 : 1, count * eighth));
  }
  // Bright water: the tune on bells and flute over a rippling harp.
  function shallows(layer, bar, i, when) {
    if (!i) {
      bar.chord.slice(1).forEach((note, n) => chord(n % 2 ? layer.left : layer.right, note, when, .02, long, n % 2 ? 4 : -4));
      bass(layer.centre, bar.chord[0], when, .1, long);
      // Each section opens with a chord spread upwards.
      if (bar.opens) bar.chord.slice(1).forEach((note, n) => harp(layer.left, note + 12, when + n * .07, .15));
    }
    const pluck = plucks(bar, i);
    if (pluck) {
      harp(layer.left, bar.chord[pluck], when, .24);
      harp(layer.right, bar.chord[pluck % 4 + 1] + 12, when + eighth / 2, .11);
    }
    sung(bar, i, (note, count, answer, instrument) =>
      leads[instrument](answer ? layer.right : layer.centre, note, when, answer ? .5 : 1, count * eighth));
  }
  // Open water: strings take turns to swell under an oboe.
  function blue(layer, bar, i, when) {
    if (!i) {
      bar.chord.slice(1).forEach((note, n) => {
        const late = [0, .2, .1, .3][n] * long;
        strings(n % 2 ? layer.right : layer.left, note, when + late, .085, long * 1.3 - late, .35 + n * .08);
      });
      drone(layer.centre, bar.chord[0], when, .1, long);
    }
    const pluck = plucks(bar, i);
    if (pluck && i % 2 === 0) wood(layer.left, bar.chord[pluck], when, .18);
    sung(bar, i, (note, count, answer) =>
      (answer ? voice : oboe)(answer ? layer.right : layer.centre, note, when, answer ? .5 : 1, count * eighth));
  }
  // Deep water: low strings and a wordless choir, with pieces of the tune on
  // glass. Nothing here is struck or repeated, so nothing sounds like a heartbeat.
  function deep(layer, bar, i, when) {
    if (!i) {
      drone(layer.centre, bar.chord[0], when, .1, long);
      drone(layer.centre, bar.chord[1], when, .05, long);
      bar.chord.slice(2).forEach((note, n) => choir([layer.left, layer.right, layer.centre][n], note, when, .06, long));
    }
    sung(bar, i, (note, count, answer) => {
      if (answer || (!bar.waiting && count > 1)) glass(answer ? layer.right : layer.centre, note, when, answer ? .5 : 1, count * eighth);
    });
  }
  const layers = theme.deepens
    ? {shallows: createLayer(shallows, 1), blue: createLayer(blue, 0), deep: createLayer(deep, 0), low: createLayer(held, 0)}
    : {plain: createLayer(plain, 1)};
  if (theme.deepens) {
    // Two or three soft repeats, about half a bar apart, for the deep only. The
    // gap stays at the middle tempo, because changing it would bend their pitch.
    const echo = context.createDelay(2), again = context.createGain(), send = context.createGain();
    echo.delayTime.value = metre * 30 / (theme.tempo + lively);
    again.gain.value = .42;
    send.gain.value = .4;
    layers.deep.bus.connect(send).connect(echo).connect(again).connect(echo);
    echo.connect(room);
    echo.connect(out);
  }

  let depth, followed;
  function follow(target) {
    if (!theme.deepens) return;
    const now = context.currentTime;
    depth = depth === undefined ? target : near(depth, target, now - followed, settling);
    followed = now;
    // The warning has only held chords under it, at every depth.
    const shares = thin ? {low: 1} : blend(depth), ahead = thin ? shares : blend(target);
    for (const [name, layer] of Object.entries(layers)) {
      const share = shares[name] ?? 0;
      // The volume trails the turtle, so its long notes can start before they're needed.
      layer.due = Math.max(share, ahead[name] ?? 0) > .02;
      if (Math.abs(share - layer.share) < .004 && !(share === 0 && layer.share)) continue;
      layer.share = share;
      layer.bus.gain.cancelScheduledValues(now);
      layer.bus.gain.setTargetAtTime(share, now, thin ? .25 : .1);
    }
  }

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
  function renew() {
    heard = 0;
    thin = false;
    depth = tempo = undefined;
    wait = splash;
  }
  function write(when) {
    const bar = score[Math.floor(step / metre)], i = step % metre;
    for (const layer of Object.values(layers)) {
      // Skip layers that can't be heard, to save work on a phone.
      if (!layer.due || (layer.play === held && i)) continue;
      layer.play(layer, bar, i, when);
    }
  }
  // A race has music of its own, which is made the first time it's needed. The
  // tune fades under its first drum, then starts a new section a bar after the
  // last chord. Each fast ride has its own too, for the same players: `ride` is which one, or 0 in a race.
  // A ride's is made while its ring is in view, so it doesn't hold up the frame in which the ride starts.
  let chase, racing = false;
  const chases = [], made = ride => chases[ride] ??= createRaceMusic(context, front, impulse, ride ? piece(ride) : undefined);
  function race(since, volume, joined, ride, along) {
    if (!racing) {
      racing = true;
      running = true;
      level(0, .1);
      chase = made(ride);
    }
    chase.play(since, volume, joined, along);
  }
  function rejoin(volume, hush) {
    racing = thin = false;
    const now = context.currentTime;
    if (hush) chase.stop(.1);
    else chase.end();
    enter();
    next = hush ? now + .02 : Math.max(now + .1, Math.min(now + 2, chase.after));
    quiet = volume;
    level(volume, .02, next - .02);
  }
  // The danger theme plays over the tune, on a clock of its own, or joins a race on
  // the race's. `near`, `kind` and `coming` are the ones in danger.js.
  let threat, share = 1;
  function approach({near, kind, coming, biting}, since) {
    // A race has no slow start, because there isn't time for one.
    if (since >= 0) coming = 0;
    if (!near && coming) kind = 'shark';
    const wanted = near || coming ? beneath(since >= 0 ? 'race' : kind, near, coming) : 1;
    if (wanted !== share && (Math.abs(wanted - share) > .01 || wanted === 1)) {
      share = wanted;
      front.gain.setTargetAtTime(share, context.currentTime, .15);
    }
    if (!near && !coming) return threat?.stop(.1);
    threat ??= createDangerMusic(context, output, impulse); // It's already there, unless the music was off for the countdown.
    if (since < 0) return threat.play(kind, near, coming, biting);
    return (...beat) => threat.join(kind, near, ...beat);
  }
  return {
    // Call on every frame while music should be heard. `volume` drops it behind
    // a breath or a warning, and `hush` also stops the tune. `metres` is the depth.
    // `effort` runs from 0 to 1 and sets the tempo. `since` is how many seconds ago
    // a race's rainbow fish was caught, or -1 when there isn't a race. `drift` runs from 0, in tune, to 1, the most off key.
    // `danger` is how near a dangerous animal is, and its kind. In a fast ride `since` is how long ago that began, and `ride` is which one it is, or is about to be. `along` is how many metres of it the turtle has done.
    play(volume = 1, hush = false, metres = 0, effort = 0, since = -1, drift = 0, danger = safe, ride = 0, along = 0) {
      const now = context.currentTime;
      stray(hush ? 0 : drift);
      const joined = approach(hush ? safe : danger, since);
      if (since >= 0 && !hush) return race(since, volume, joined, ride, along);
      if (ride) made(ride);
      if (racing) rejoin(volume, hush);
      if (hush) thin = true;
      follow(metres);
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
        if (thin && !hush && step % metre === 0) {
          // A breath brings the tune back at the start of a section.
          thin = false;
          enter();
          follow(metres);
        }
        if (step % metre === 0) pace(effort);
        write(next);
        step = (step + 1) % end;
        heard++;
        next += eighth;
      }
    },
    // The next play() picks up at the following bar.
    stop() {
      if (!running) return;
      running = racing = false;
      chase?.stop();
      threat?.stop();
      level(0, .012);
      for (const source of sources.keys()) source.stop(context.currentTime + .07);
      step = Math.ceil(step / metre) * metre % end;
    },
    // A new dive starts a new section, unless this one had barely begun. The countdown calls this on every frame, and
    // what a dangerous animal's music needs is made then, so it doesn't hold up a frame when the first one comes.
    newDive() {
      this.stop();
      if (threat) threat.prepare();
      else threat = createDangerMusic(context, output, impulse);
      if (heard > metre) enter();
      else step = opened;
      renew();
    },
    restart() {
      this.stop();
      step = opened = 0;
      renew();
    }
  };
}
