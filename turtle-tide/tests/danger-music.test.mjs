import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { sounds } from '../audio.js';
import { beneath, jellyfish, loud, pace, parts, race, shark, steps, strength, under } from '../danger-music.js';
import { createMusic } from '../music.js';
import { lasts, windup } from '../race.js';
import { chords } from '../race-music.js';
import { Context } from './audio-context.mjs';

const FRAME = .02;
// Runs the real music, and tells the danger theme's notes from the rest by asking for
// the same dive without a danger.
function dive(seconds, how = () => ({}), {music: from, context = new Context()} = {}) {
  const music = from ?? createMusic(context, context.destination);
  const begun = context.currentTime, before = context.nodes.length;
  let most = 0;
  for (let i = 0; i < Math.round(seconds / FRAME); i++) {
    const {near = 0, kind = near ? 'shark' : '', since = -1, hush = false, volume = 1, drift = 0} = how(i * FRAME);
    music.play(volume, hush, 5, .5, since, drift, {near, kind});
    context.advance(FRAME);
    most = Math.max(most, context.nodes.filter(n => n.source && n.connected).length);
  }
  const notes = context.nodes.slice(before).filter(n => n.source && n.started !== undefined);
  return {context, music, begun, notes, most};
}
const key = n => `${n.started.toFixed(4)}/${n.frequency.value}/${n.detune.value}`;
function extra(seconds, how) {
  const danger = dive(seconds, how), plain = dive(seconds, t => ({...how(t), near: 0, kind: ''}));
  const left = new Map();
  for (const n of plain.notes) left.set(key(n), (left.get(key(n)) ?? 0) + 1);
  const added = danger.notes.filter(n => {
    const count = left.get(key(n)) ?? 0;
    left.set(key(n), count - 1);
    return count < 1;
  });
  return {...danger, plain, added, missing: [...left.values()].filter(count => count > 0).length};
}
const times = notes => [...new Set(notes.map(n => n.started.toFixed(4)))].map(Number).sort((a, b) => a - b);

test('both themes are full, clear of the fish, and nothing like each other', () => {
  const all = [...shark.notes, ...shark.call.map(([pitch]) => pitch), ...jellyfish.notes, ...jellyfish.hum,
    ...jellyfish.sparks.map(Number).filter(Boolean), ...Object.values(race.chords).flatMap(c => [...c.notes, ...c.call])];
  // Golden fish ring on C. A B or D flat underneath would clash with it.
  for (const note of all) assert.ok(note > 0 && ![1, 11].includes(note % 12), `${note}`);
  assert.equal(shark.figure.length % 7, 0);
  assert.equal(shark.drums.length, shark.figure.length);
  assert.equal(jellyfish.figure.length % 5, 0);
  assert.equal(jellyfish.sparks.length, jellyfish.figure.length);
  for (const {figure, notes} of [shark, jellyfish, ...Object.values(race.chords).map(({notes}) => ({...race, notes}))]) {
    assert.equal(figure[0], '0');
    for (const pick of figure) assert.ok(pick === '.' || notes[pick], pick);
  }
  for (const [, from, count] of shark.call) assert.ok(from + count <= shark.figure.length);
  assert.ok(Math.max(...shark.notes) < 60 && Math.min(...jellyfish.notes, ...jellyfish.hum) >= 60);
  // Every chord in the race has notes for a danger, which all belong to it or to D, F and A flat.
  for (const [name, notes] of Object.entries(chords)) {
    assert.ok(race.chords[name], name);
    if (name !== 'Dm') for (const note of race.chords[name].notes) assert.ok(notes.some(other => (other - note) % 12 === 0), name);
  }
});

test('the themes never rock between two notes a semitone apart, as the film score does', () => {
  const figures = [shark, jellyfish, ...Object.values(race.chords).map(({notes}) => ({...race, notes}))];
  for (const {figure, notes} of figures) {
    const tune = [...figure, ...figure].filter(pick => pick !== '.').map(pick => notes[pick]);
    tune.slice(1).forEach((note, i) => assert.notEqual(Math.abs(note - tune[i]), 1));
    assert.ok(new Set(tune).size >= 3);
  }
});

test('the closer the danger, the quicker, fuller and louder it is, without a step', () => {
  for (const kind of ['shark', 'jellyfish']) {
    assert.ok(Math.abs(pace(kind, 0) - steps[kind][0]) < 1e-9 && Math.abs(pace(kind, 1) - steps[kind][1]) < 1e-9);
    for (let near = .01; near <= 1; near += .01) {
      assert.ok(pace(kind, near) < pace(kind, near - .01));
      assert.ok(beneath(kind, near) <= beneath(kind, near - .01) + 1e-9);
      assert.ok(beneath(kind, near - .01) - beneath(kind, near) < .04);
      for (const part of Object.keys(parts)) {
        const change = strength(part, near) - strength(part, near - .01);
        assert.ok(change >= 0 && change < .08, part);
      }
    }
    const count = near => extra(8, () => ({near, kind})).added.length;
    const [far, half, close] = [.1, .5, .95].map(count);
    assert.ok(far > 0 && half > far * 1.5 && close > half * 1.5, `${far} ${half} ${close}`);
  }
  assert.equal(beneath('shark', 0), 1);
  assert.ok(Math.abs(beneath('race', 1) - under.race) < 1e-9);
});

test('far away a shark is only its low pulse, and a jellyfish never has bass or drums', () => {
  const far = extra(8, () => ({near: .1})).added;
  assert.deepEqual([...new Set(far.map(n => Math.round(69 + 12 * Math.log2(n.frequency.value / 440))))].sort(), [38, 50]);
  for (const near of [.1, .5, .95]) {
    for (const n of extra(8, () => ({near, kind: 'jellyfish'})).added) assert.ok(n.frequency.value > 250);
  }
});

test('Golden trail carries on underneath, note for note, and is back to full once the danger has gone', () => {
  const near = t => t < 4 ? 0 : t < 10 ? (t - 4) / 6.5 : t < 14 ? .9 * Math.exp((10 - t) / .7) : 0;
  const {context, added, missing, begun, plain} = extra(20, t => ({near: near(t)}));
  assert.equal(missing, 0);
  assert.ok(added.length > 50 && added.every(n => n.started > begun + 4 && n.started < begun + 14.4));
  const front = context.nodes.find(n => n.gain.value === 1 && n.gain.events.length);
  const levels = front.gain.events.map(([, value]) => value);
  assert.ok(Math.min(...levels) < under.shark + .01 && levels.at(-1) === 1);
  levels.slice(1).forEach((value, i) => assert.ok(Math.abs(value - levels[i]) < .1));
  // A dive that never meets one makes nothing for it.
  assert.ok(plain.context.nodes.every(n => n.gain.value !== 1 || !n.gain.events.length));
  assert.equal(plain.notes.length + added.length, context.nodes.filter(n => n.source && n.ends !== undefined).length);
});

test('in a race it keeps the race\'s beat, and the race\'s own notes stay the same', () => {
  const {added, missing, begun} = extra(windup + lasts, t => ({since: t, near: t < 12 ? 0 : t < 17 ? (t - 12) / 5.2 : t < 20 ? Math.exp((17 - t) / .7) : 0}));
  assert.equal(missing, 0);
  assert.ok(added.length > 60);
  for (const n of added) {
    const beat = (n.started - begun - FRAME) * 8;
    assert.ok(Math.abs(beat - Math.round(beat)) < 1e-6);
  }
  const first = times(added)[0] - begun, last = times(added).at(-1) - begun;
  assert.ok(first > 12 && first < 13.5 && last > 17 && last < 20.4, `${first} ${last}`);
});

test('a danger that stays near as a race begins or ends never leaves a gap or doubles up', () => {
  for (const edges of [[4, 9], [-1, 2]]) {
    const {added} = extra(12, t => ({near: .8, since: t >= edges[0] && t < edges[1] ? t - edges[0] + (edges[0] < 0 ? windup + lasts - 3 : 0) : -1}));
    const at = times(added);
    at.slice(1).forEach((t, i) => assert.ok(t - at[i] < .75, `${at[i]} to ${t}`));
    // Two clocks at once would crowd the pulse. Three oscillators make one stroke.
    for (const t of at) assert.ok(added.filter(n => Math.abs(n.started - t) < .02).length <= 14);
  }
});

test('low oxygen and a breath silence it within half a second, and it comes back gently', async () => {
  globalThis.fetch = () => Promise.resolve({ok: true, arrayBuffer: () => Promise.resolve()});
  globalThis.window = {AudioContext: Context};
  const run = near => {
    const game = {watch() {}, phase: 'playing', music: true, sound: false, warning: '', breathing: false}, audio = sounds(game);
    audio.unlock();
    const context = Context.instances.at(-1);
    const play = (seconds, values) => {
      Object.assign(game, values);
      const before = context.nodes.length, begun = context.currentTime;
      for (let i = 0; i < seconds / FRAME; i++) {
        audio.update(6, 0, FRAME, false, .5, -1, 0, {near, kind: near ? 'jellyfish' : ''});
        context.advance(FRAME);
      }
      return {begun, notes: context.nodes.slice(before).filter(n => n.source && n.started !== undefined), all: context.nodes};
    };
    return {game, audio, context, play};
  };
  const danger = run(.9), plain = run(0);
  assert.ok(danger.play(4).notes.length > plain.play(4).notes.length + 20);
  const tune = new Set(plain.context.nodes.filter(n => n.source).map(key));
  const old = danger.context.nodes.filter(n => n.source && n.ends > danger.context.currentTime && !tune.has(key(n)));
  const low = danger.play(6, {warning: 'urgent'}), quiet = plain.play(6, {warning: 'urgent'});
  // Only the held chords are written, exactly as they are without a danger.
  assert.deepEqual(low.notes.map(key), quiet.notes.map(key));
  assert.ok(old.length > 5 && old.every(n => n.ends < low.begun + .6));
  const breath = danger.play(1, {warning: '', breathing: true}), air = plain.play(1, {warning: '', breathing: true});
  assert.deepEqual(breath.notes.map(key), air.notes.map(key));
  const made = danger.context.nodes.length, back = danger.play(3, {breathing: false});
  assert.ok(made < danger.context.nodes.length && back.notes.length > plain.play(3, {breathing: false}).notes.length + 10);
  const opened = danger.context.nodes.flatMap(n => n.gain.events).filter(([kind, value, when]) => kind === 'target' && value === loud && when >= back.begun);
  assert.ok(opened.length === 1 && opened[0][3] >= .2);
  // Music off, or a pause, stops it too.
  danger.game.music = false;
  danger.audio.unlock();
  danger.context.advance(.1);
  assert.equal(danger.play(2).notes.length, 0);
  danger.game.music = true;
  danger.audio.unlock();
  assert.ok(danger.play(2).notes.length > 10);
  danger.game.phase = 'paused';
  danger.audio.mute();
  danger.context.advance(.1);
  assert.equal(danger.context.nodes.filter(n => n.source && n.connected && n.ends !== undefined).length, 0);
  assert.equal(danger.play(2).notes.length, 0);
});

test('a new dive after a touch starts with the tune at full, and no danger', () => {
  const first = dive(6, () => ({near: .95}));
  for (let i = 0; i < 100; i++) {
    first.music.newDive();
    first.context.advance(FRAME);
  }
  const begun = first.context.currentTime;
  const {notes} = dive(5, () => ({}), first);
  assert.ok(notes.length && notes.every(n => n.started >= begun + 1.19));
  const front = first.context.nodes.find(n => n.gain.value === 1 && n.gain.events.length);
  assert.equal(front.gain.events.at(-1)[1], 1);
  assert.ok(front.gain.events.at(-1)[2] <= begun + FRAME);
});

test('a slow frame never piles up missed notes, and few enough play at once for a phone', () => {
  for (const kind of ['shark', 'jellyfish']) {
    const how = () => ({near: 1, kind}), run = dive(10, how);
    run.context.advance(5);
    const now = run.context.currentTime, late = dive(FRAME, how, run).notes;
    assert.ok(late.length < 60 && late.every(n => n.started >= now));
    assert.ok(run.most < 90, `${kind} ${run.most}`);
    const calm = dive(8, () => ({}), run);
    assert.ok(calm.context.nodes.filter(n => n.source && n.connected).length < 60);
  }
  const {most} = dive(windup + lasts, t => ({since: t, near: 1}));
  assert.ok(most < 160, `${most}`);
});

test('the game passes on what its warnings say, and never loads the listening page', () => {
  const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
  assert.match(read('main.js'), /audio\.update\([^;]*,\s*threat\)/);
  for (const file of ['danger-music.js', 'race-music.js', 'music.js']) assert.doesNotMatch(read(file), /themes\//);
});
