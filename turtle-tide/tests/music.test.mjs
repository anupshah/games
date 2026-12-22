import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { sounds } from '../audio.js';
import { createMusic } from '../music.js';
import { preferences } from '../preferences.js';
import * as current from '../tune.js';
import * as littleFins from '../themes/little-fins.js';
import * as bigBlue from '../themes/big-blue.js';
import { Context } from './audio-context.mjs';

const themes = [current, littleFins, bigBlue];
// The files can be swapped to change the game's tune, so find this one by name.
const tune = themes.find(theme => theme.name === 'Golden trail');
const settle = () => new Promise(done => setTimeout(done));
const bars = theme => theme.sections.flatMap(section => section.bars);
const metre = theme => bars(theme)[0][1].split(' ').length;

function player(theme = tune) {
  const context = new Context(), music = createMusic(context, context.destination, theme);
  const fixed = context.nodes.length;
  const started = () => context.nodes.filter(n => n.source && n.started !== undefined);
  // Plays in frames and returns the notes added, by start time.
  function run(seconds, ...how) {
    const before = started().length;
    for (let i = 0; i < Math.round(seconds * 50); i++) {
      music.play(...how);
      context.advance(.02);
    }
    return started().slice(before);
  }
  return {context, music, fixed, run, started};
}
const pitches = notes => notes.map(n => Math.round(69 + 12 * Math.log2(n.frequency.value / 440)));

for (const theme of themes) test(`${theme.name}: every bar is full, in range and fits its chord and the fish`, () => {
  assert.ok(theme.sections[0].entrance);
  for (const [chord, ...lines] of bars(theme)) {
    const notes = theme.chords[chord];
    assert.equal(notes?.length, 5, chord);
    // Golden fish ring on C. A B or D flat underneath would clash with it.
    for (const note of notes) assert.ok(![1, 11].includes(note % 12), chord);
    for (const line of lines) {
      const steps = line.split(' ');
      assert.equal(steps.length, metre(theme), line);
      steps.forEach((step, i) => {
        assert.match(step, /^(\d+|-|\.)$/);
        if (step === '-') assert.notEqual(steps[i - 1] ?? '.', '.', line);
        const note = Number(step);
        if (!note) return;
        assert.ok(note >= 57 && note <= 89, line);
        // A long note a semitone above a chord note sounds like a mistake.
        const long = steps.slice(i + 1, i + 4).join('') === '---';
        if (long) for (const other of notes.slice(1)) assert.notEqual((note - other + 120) % 12, 1, `${chord} ${line}`);
      });
    }
  }
  for (const {pulse} of theme.sections) if (pulse) assert.equal(pulse.split(' ').length, metre(theme));
});

test('the three tunes differ in their opening rhythm, tempo and shape', () => {
  const opening = theme => theme.sections[0].bars.slice(0, 4).map(bar => bar[1]);
  const rhythm = theme => opening(theme).join(' ').replace(/\d+/g, 'x');
  const contour = theme => {
    const notes = opening(theme).join(' ').match(/\d+/g).map(Number);
    return notes.slice(1).map((note, i) => note - notes[i]).join();
  };
  for (const detail of [rhythm, contour, theme => theme.tempo]) assert.equal(new Set(themes.map(detail)).size, 3);
});

test('notes follow the audio clock without drifting, and never queue far ahead', () => {
  const {context, music, run, started} = player();
  const length = bars(tune).length * metre(tune) * 30 / tune.tempo;
  for (let t = 0; t < length * 2 + 1; t += .05) {
    music.play();
    for (const n of started()) assert.ok(n.started <= Math.max(context.currentTime + .26, 1.2 + 1e-9) + .4);
    context.advance(.05);
  }
  const at = started().map(n => n.started), first = at.filter(t => t < 1.2 + length - 1e-6);
  const second = at.filter(t => t >= 1.2 + length - 1e-6).slice(0, first.length);
  assert.equal(first.length, second.length);
  first.forEach((t, i) => assert.ok(Math.abs(second[i] - t - length) < 1e-6));
  // A long stall carries on from now, without a burst of missed notes.
  context.advance(5);
  assert.ok(run(.02).length < 14);
});

test('pausing clears every note and resuming picks up at the next bar', () => {
  const {context, music, fixed, run} = player();
  const bar = metre(tune) * 30 / tune.tempo;
  run(1.2 + bar * 2.5);
  for (let i = 0; i < 20; i++) {
    music.stop();
    music.stop();
    assert.ok(context.nodes.filter(n => n.source && !n.ended).every(n => n.ends < context.currentTime + .075));
    context.advance(.3);
    assert.equal(context.active, fixed);
    const created = context.nodes.length;
    context.advance(30);
    assert.equal(context.nodes.length, created);
    const resumed = run(.3);
    assert.ok(resumed[0].started > context.currentTime - .3);
    // Chord notes only ever start a bar.
    const chord = tune.chords[bars(tune)[3 + i][0]];
    assert.deepEqual(pitches(resumed).slice(0, 4), chord.slice(1));
    assert.equal(resumed.filter(n => n.started < resumed[0].started - 1e-9).length, 0);
  }
});

test('each new dive opens on a new section, unless the last one had barely started', () => {
  const {context, music, run} = player();
  const bar = metre(tune) * 30 / tune.tempo, openings = [];
  let count = 0;
  for (const section of tune.sections) {
    if (section.entrance) openings.push(count);
    count += section.bars.length;
  }
  const chordAt = b => tune.chords[bars(tune)[b][0]].slice(1);
  const dive = seconds => {
    for (let i = 0; i < 100; i++) music.newDive();
    context.advance(3);
    const begun = context.currentTime, notes = run(seconds);
    assert.ok(Math.abs(notes[0].started - begun - 1.2) < 1e-6);
    return pitches(notes).slice(0, 4);
  };
  assert.deepEqual(dive(1.5), chordAt(0));
  assert.deepEqual(dive(1.2 + bar * 4), chordAt(0));
  assert.deepEqual(dive(1.2 + bar * 9), chordAt(openings[1]));
  // Nine bars reached into the third section, so the next is the fourth.
  assert.deepEqual(dive(1.2 + bar * 3), chordAt(openings[3]));
  assert.deepEqual(dive(1.2 + bar * 3), chordAt(openings[0]));
  music.restart();
  context.advance(1);
  assert.deepEqual(pitches(run(1.5)).slice(0, 4), chordAt(0));
});

test('low air leaves only the held chords, and a breath brings back the start of a section', () => {
  const {run} = player();
  const bar = metre(tune) * 30 / tune.tempo;
  run(1.2 + bar * 2.5);
  const low = run(bar * 4, .5, true);
  assert.equal(low.length % 4, 0);
  assert.ok(low.length >= 12);
  const after = run(bar * 3).filter(n => n.started);
  const second = tune.sections[1].bars[0], from = after.findIndex(n => n.frequency.value < 100);
  // The bass comes back with the tune.
  assert.equal(pitches([after[from]])[0], tune.chords[second[0]][0]);
});

for (const music of [false, true]) for (const sound of [false, true]) {
  test(`music ${music ? 'on' : 'off'} and sound ${sound ? 'on' : 'off'} play only what was asked for`, async () => {
    const fetched = [];
    globalThis.fetch = url => { fetched.push(url); return Promise.resolve({ok: true, arrayBuffer: () => Promise.resolve()}); };
    globalThis.window = {AudioContext: Context};
    const contexts = Context.instances.length;
    const game = {phase: 'playing', music, sound, warning: '', breathing: false}, audio = sounds(game);
    audio.unlock();
    await settle();
    assert.equal(Context.instances.length - contexts, Number(music || sound));
    assert.equal(fetched.length, sound ? 19 : 0);
    if (!music && !sound) return audio.mute();
    const context = Context.instances.at(-1);
    const play = seconds => {
      const before = context.nodes.length;
      for (let i = 0; i < seconds * 50; i++) {
        audio.update(6, 0, .02, false);
        context.advance(.02);
      }
      return context.nodes.slice(before).filter(n => n.source);
    };
    const notes = play(4);
    assert.equal(notes.some(n => n.loop), sound);
    assert.equal(notes.some(n => n.frequency.value > 200), music);
    // Changing one setting leaves the other playing.
    for (const key of ['music', 'sound']) {
      game[key] = !game[key];
      audio.unlock();
      await settle();
      const heard = play(4);
      if (game.music) assert.ok(heard.some(n => n.frequency.value > 200));
      else assert.ok(!heard.some(n => n.frequency.value > 200));
      game[key] = !game[key];
      audio.unlock();
      play(1);
    }
    game.phase = 'paused';
    audio.mute();
    context.advance(.3);
    assert.equal(play(3).length, 0);
    assert.equal(context.nodes.filter(n => n.source && n.connected).length, 0);
  });
}

test('music waits through the countdown and stays silent once the window loses focus', async () => {
  globalThis.window = {AudioContext: Context};
  const game = {phase: 'ready', music: true, sound: false, warning: '', breathing: false}, audio = sounds(game);
  audio.unlock();
  const context = Context.instances.at(-1);
  const play = seconds => {
    const before = context.nodes.length;
    for (let i = 0; i < seconds * 50; i++) {
      audio.update(1.6, 0, .02, false);
      context.advance(.02);
    }
    return context.nodes.length - before;
  };
  assert.ok(play(2) > 0);
  game.phase = 'countdown';
  assert.equal(play(3), 0);
  game.phase = 'playing';
  assert.ok(play(2) > 0);
  game.phase = 'ready';
  audio.mute();
  assert.equal(play(3), 0);
  audio.unlock();
  assert.ok(play(2) > 0);
});

function store(entries = {}) {
  const data = new Map(Object.entries(entries));
  return {data, getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value)};
}
test('music starts on, or off for a player who had already muted the game', () => {
  assert.deepEqual(preferences(() => store()).values, {best: 0, sound: true, music: true});
  const muted = store({turtleTideSound: 'false', turtleTideBest: '12'}), first = preferences(() => muted);
  assert.deepEqual(first.values, {best: 12, sound: false, music: false});
  // Turning Sound back on must not bring Music with it on the next visit.
  first.save('turtleTideSound', true);
  assert.deepEqual(preferences(() => muted).values, {best: 12, sound: true, music: false});
});

test('all four settings survive a reload', () => {
  for (const sound of [true, false]) for (const music of [true, false]) {
    const storage = store(), {save} = preferences(() => storage);
    save('turtleTideSound', sound);
    save('turtleTideMusic', music);
    assert.deepEqual(preferences(() => storage).values, {best: 0, sound, music});
  }
});

test('blocked or full storage leaves both settings usable', () => {
  const blocked = preferences(() => { throw Error('denied'); });
  assert.deepEqual(blocked.values, {best: 0, sound: true, music: true});
  blocked.save('turtleTideMusic', false);
  const full = {...store({turtleTideSound: 'false'}), setItem() { throw Error('full'); }};
  assert.deepEqual(preferences(() => full).values, {best: 0, sound: false, music: false});
});

test('the game never loads the comparison page', () => {
  for (const file of ['main.js', 'audio.js', 'music.js', 'tune.js', 'hud.js', '../turtle-tide.html']) {
    assert.doesNotMatch(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'), /(from|import\(|src=|href=)\s*['"][^'"]*themes\//, file);
  }
});
