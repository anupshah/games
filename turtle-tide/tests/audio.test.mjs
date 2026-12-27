import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { sounds } from '../sound/audio.js';
import { Context } from './audio-context.mjs';

// Lifecycle/automation checks only. These cannot judge the sound of a mix.
const settle = () => new Promise(done => setTimeout(done));
async function setup() {
  globalThis.fetch = () => Promise.resolve({ok: true, arrayBuffer: () => Promise.resolve()});
  globalThis.window = {AudioContext: Context};
  const game = {watch() {}, sound: true, phase: 'playing'};
  const audio = sounds(game);
  audio.unlock();
  await settle();
  return {audio, game, context: Context.instances.at(-1)};
}

test('one context and reusable buffers, one ocean graph across repeated updates; depth controls only gains', async () => {
  const {audio, context} = await setup();
  audio.update(0, 0, .016, false);
  const count = context.nodes.length;
  const contexts = Context.instances.length;
  for (let i = 0; i < 300; i++) audio.update(30, 0, .016, false);
  assert.equal(context.nodes.length, count);
  const targets = context.nodes.flatMap(n => n.gain.events.filter(e => e[0] === 'target'));
  assert.ok(targets.some(e => Math.abs(e[1] - .3285) < 1e-9));
  assert.ok(targets.some(e => Math.abs(e[1] - .12) < 1e-9));
  audio.unlock();
  assert.equal(context.buffers, 3); // The water, a ship's engine and the zap.
  assert.equal(context.decoded, 22);
  assert.equal(Context.instances.length, contexts);
  audio.mute();
  context.advance(.1);
  assert.equal(context.active, 2); // The reused master and ocean levels only.
});

test('every fast ride ring has a full bell and a run of bright chimes, rising through all 22 rings', async () => {
  const {audio, context} = await setup();
  const ring = row => {
    const before = context.nodes.length;
    audio.ring(row);
    const nodes = context.nodes.slice(before), tones = nodes.filter(n => n.source);
    const pitch = n => n.frequency.events[0][1];
    const run = tones.filter(n => n.started > context.currentTime);
    assert.ok(new Set(run.map(n => n.started)).size >= 5);
    assert.ok(run.every(n => pitch(n) > 450 && n.started < context.currentTime + .5));
    assert.ok(tones.some(n => n.started === context.currentTime && pitch(n) > 450 && n.ends > n.started + 1));
    assert.ok(nodes.some(n => n.gain.events.some(([event, level]) => event === 'linear' && level >= .3)));
    context.advance(2);
    assert.ok(nodes.every(n => !n.connected));
    return pitch(tones[0]);
  };
  const first = ring(1);
  let previous = first;
  for (let row = 2; row <= 22; row++) {
    const next = ring(row);
    assert.ok(next > previous);
    previous = next;
  }
  assert.equal(ring(1), first);
});

test('rapid catches are capped and every transient disconnects, including future notes', async () => {
  const {audio, context} = await setup();
  for (let i = 0; i < 80; i++) audio.fish();
  const notes = context.nodes.filter(n => n.source && n.ends > .04);
  assert.equal(notes.length, 4);
  audio.urgent(6);
  audio.mute();
  context.advance(.1);
  assert.equal(context.active, 2);
});

test('a group of fish is a quick, quieter run with one chime for each, and it stops with the game', async () => {
  const {audio, context} = await setup();
  const chimes = () => context.nodes.filter(n => n.source);
  for (const count of [3, 5, 8]) {
    const before = chimes().length;
    audio.fish(count, .075);
    const run = chimes().slice(before);
    assert.equal(run.length, count);
    run.forEach((n, i) => assert.ok(Math.abs(n.started - context.currentTime - i * .075) < 1e-9));
    context.advance(12);
  }
  const before = chimes().length;
  audio.fish();
  assert.equal(chimes().length, before + 1);
  audio.fish(8, .075);
  audio.rainbow();
  context.advance(.1);
  audio.mute();
  context.advance(.1);
  assert.equal(context.active, 2);
});

test('mouthfuls of a ball of fish are quieter, never pile up, and stop with the game', async () => {
  const {audio, game, context} = await setup();
  for (let i = 0; i < 40; i++) {
    audio.mouthful();
    context.advance(.075);
  }
  const live = context.nodes.filter(n => n.source && n.connected && !n.loop);
  assert.ok(live.length <= 6);
  // The count has drums in the race's music, so its sounds are only for when that's off.
  const count = () => context.nodes.filter(n => n.source).length, before = count();
  game.music = true;
  audio.ready(3);
  assert.equal(count(), before);
  game.music = false;
  audio.ready(3);
  assert.equal(count(), before + 1);
  audio.mute();
  context.advance(.1);
  assert.equal(context.active, 2);
});

test('the sparkle is short, high and quieter than a fish, needs music, and stops with the game', async () => {
  const {audio, game, context} = await setup();
  const notes = () => context.nodes.filter(n => n.source && n.frequency.events.length);
  audio.sparkle();
  assert.equal(notes().length, 0);
  game.music = true;
  audio.sparkle();
  const bells = notes(), pitch = n => n.frequency.events[0][1];
  assert.ok(bells.length > 10);
  // Within range of any phone, and on notes that fit every chord.
  assert.ok(bells.every(n => pitch(n) > 2000 && pitch(n) < 20000));
  const main = bells.filter((n, i) => i % 2 === 0).map(n => Math.round(69+12*Math.log2(pitch(n)/440)));
  assert.ok(main.every(note => [0,5,7].includes(note % 12)));
  assert.ok(Math.max(...bells.map(n => n.ends))-context.currentTime < 1.3);
  audio.mute();
  context.advance(.1);
  assert.equal(context.active, 2);
});

test('an interrupted breath fades out', async () => {
  const {audio, context} = await setup();
  audio.breath();
  const [source] = context.nodes.filter(n => n.source);
  context.advance(.4);
  audio.endBreath();
  assert.ok(source.ends <= .43 + 1e-9);
  context.advance(.1);
  assert.equal(context.active, 2);
});

test('the urgent sound plays once, joins at the right moment and stops at the surface', async () => {
  const {audio, context} = await setup();
  const beats = () => context.nodes.filter(n => n.source);
  for (let i = 0; i < 100; i++) audio.urgent(10 - i / 120);
  assert.equal(beats().length, 1);
  assert.ok(beats()[0].offset < .01);
  audio.calm();
  context.advance(.1);
  assert.equal(context.active, 2);
  audio.urgent(9);
  assert.ok(Math.abs(beats()[1].offset - 1.001) < 1e-9);
  audio.mute();
  context.advance(.1);
  audio.unlock();
  audio.urgent(8.8);
  assert.ok(Math.abs(beats()[2].offset - 1.201) < 1e-9);
});

test('mute, resume and replay discard old layers without accumulating nodes or stale cues', async () => {
  const {audio, game, context} = await setup();
  for (let dive = 0; dive < 12; dive++) {
    audio.unlock();
    audio.update(15, 0, .1, true);
    audio.update(15, 1.2, .1, true);
    audio.nose();
    audio.dive();
    audio.stream(.5, -1);
    audio.fish();
    audio.breath();
    audio.urgent(3);
    game.phase = 'paused';
    audio.mute();
    const created = context.nodes.length;
    audio.update(20, 2, 40, true);
    audio.stream(.5, 1);
    audio.fish();
    assert.equal(context.nodes.length, created);
    context.advance(1);
    assert.equal(context.active, 2);
    game.phase = 'playing';
  }
  game.sound = false;
  audio.unlock();
  const created = context.nodes.length;
  for (const name of ['fish', 'urgent', 'count', 'plunge', 'dive', 'nose', 'breath']) audio[name]();
  audio.stream(1, 0);
  audio.update(15, 5, 40, true);
  assert.equal(context.nodes.length, created);
});

test('whales require submerged open water and stroke cues use the mesh power phase', async () => {
  const {audio, context} = await setup();
  audio.update(2, 0, 50, false);
  const created = context.nodes.length;
  audio.update(2, .14, 1, false);
  assert.equal(context.nodes.length, created);
  audio.update(2, .15, 1, false);
  assert.ok(context.nodes.length > created);
  context.advance(1);
  const baseline = context.active;
  audio.update(12, .16, 1, true);
  assert.ok(context.active > baseline);
  audio.mute();
  context.advance(.1);
  assert.equal(context.active, 2);
});

test('audio unavailable, constructor denied and resume refused leave gameplay usable', async () => {
  globalThis.window = {};
  const game = {watch() {}, sound: true, phase: 'playing'};
  const audio = sounds(game);
  audio.unlock();
  audio.update(1, 0, 1, false);
  audio.fish();
  audio.mute();
  window.AudioContext = class { constructor() { throw Error('unavailable'); } };
  audio.unlock();
  window.AudioContext = class extends Context { resume() { return Promise.reject(Error('denied')); } };
  audio.unlock();
  await Promise.resolve();
  audio.mute();
});


test('welcome surf starts without gameplay sounds and shares its ocean with countdown and play', async () => {
  const {audio, game, context} = await setup();
  game.phase = 'ready';
  audio.update(1.65, 0, 40, false);
  const created = context.nodes.length;
  for (const name of ['fish', 'urgent', 'breath', 'plunge', 'dive', 'nose', 'count']) audio[name]();
  audio.stream(1, 0);
  assert.equal(context.nodes.length, created);
  assert.ok(context.active > 1);
  game.phase = 'countdown';
  audio.update(1.65, 0, 1, false);
  assert.equal(context.nodes.length, created);
  game.phase = 'playing';
  audio.update(1.65, 0, 0, false);
  assert.equal(context.nodes.length, created);
  game.phase = 'paused';
  audio.mute();
  context.advance(.1);
  assert.equal(context.active, 2);
});

test('countdown plays one sound on each second, then the plunge once play starts', async () => {
  const {audio, game, context} = await setup();
  game.phase = 'countdown';
  for (const remaining of [3, 2, 1]) {
    const previous = context.nodes.length;
    audio.count(remaining);
    const sources = context.nodes.slice(previous).filter(n => n.source);
    assert.deepEqual(sources.map(n => n.started), [context.currentTime]);
    context.advance(1);
  }
  const before = context.nodes.length;
  audio.plunge();
  assert.equal(context.nodes.length, before);
  game.phase = 'playing';
  audio.plunge();
  assert.equal(context.nodes.slice(before).filter(n => n.source).length, 1);
  audio.mute();
  context.advance(.1);
  assert.equal(context.active, 2);
});

test('saved mute prevents creating welcome audio until the player enables sound', () => {
  globalThis.window = {AudioContext: Context};
  const game = {watch() {}, sound: false, phase: 'ready'};
  const audio = sounds(game), contexts = Context.instances.length;
  audio.unlock();
  audio.update(0, 0, 1, false);
  assert.equal(Context.instances.length, contexts);
  game.sound = true;
  audio.unlock();
  assert.equal(Context.instances.length, contexts + 1);
  audio.update(0, 0, 1, false);
  audio.mute();
  Context.instances.at(-1).advance(.1);
  assert.equal(Context.instances.at(-1).active, 2);
});

test('a passing stream uses one loop, follows the turtle and stops when left behind', async () => {
  const {audio, context} = await setup();
  const created = context.nodes.length;
  for (let i = 0; i < 100; i++) audio.stream(i / 100 || .01, i / 100 - .5);
  const [source] = context.nodes.slice(created).filter(n => n.source);
  assert.equal(context.nodes.length, created + 3);
  assert.equal(source.loop, true);
  assert.equal(source.loopEnd - source.loopStart, 4);
  assert.equal(source.ends, undefined);
  audio.stream(0, 0);
  context.advance(1);
  assert.equal(context.active, 2);
});

test('fizz plays once on each rise to the surface', async () => {
  const {audio, context} = await setup();
  const rises = depth => {
    const before = context.nodes.filter(n => n.source).length;
    audio.update(depth, 0, .016, false);
    return context.nodes.filter(n => n.source).length - before;
  };
  rises(1);
  assert.equal(rises(1), 0);
  assert.equal(rises(5), 0);
  assert.equal(rises(1.2), 1);
  assert.equal(rises(.9), 0);
  rises(5);
  assert.equal(rises(1), 1);
});

test('animal sounds follow their side, stop for the low air warning and stay silent during it', async () => {
  const {audio, game, context} = await setup();
  const playing = () => context.nodes.filter(n => n.source && !n.ended && n.connected).length;
  audio.meet('shark', 0, 30);
  audio.meet('jellyfish', 0, 30);
  assert.equal(playing(), 0);
  for (const kind of ['whale', 'dolphin']) {
    audio.meet(kind, -1, 30);
    assert.ok(playing());
    assert.ok(context.nodes.some(n => n.pan.value === -.7));
    context.advance(8);
    assert.equal(context.active, 2);
    audio.blow(kind, 1, 10);
    assert.equal(playing(), 1);
    assert.ok(context.nodes.some(n => n.pan.value === .7));
    game.warning = 'low';
    audio.urgent(10);
    context.advance(.05);
    assert.equal(playing(), 1); // The warning alone.
    audio.meet(kind, 0, 10);
    audio.blow(kind, 0, 10);
    assert.equal(playing(), 1);
    game.warning = '';
    audio.calm();
    context.advance(1);
  }
  audio.meet('whale', 0, 20);
  audio.mute();
  context.advance(.1);
  assert.equal(playing(), 0);
  game.sound = false;
  audio.unlock();
  audio.meet('whale', 0, 20);
  assert.equal(playing(), 0);
});

test('a pod clicks and whistles more as it comes near, and is quiet for a warning, a danger and a pause', async () => {
  const {audio, game, context} = await setup();
  const playing = () => context.nodes.filter(n => n.source && !n.ended && n.connected).length;
  const listen = (near, side, seconds, danger) => {
    const before = context.nodes.filter(n => n.source).length;
    let most = 0;
    for (let t = 0; t < seconds; t += .05) {
      audio.pod(near, side, .05, danger);
      most = Math.max(most, playing());
      context.advance(.05);
    }
    return {made: context.nodes.filter(n => n.source).length - before, most};
  };
  const far = listen(.1, -1, 30), close = listen(1, -1, 30);
  assert.ok(far.made > 5 && close.made > 2 * far.made, `${far.made} then ${close.made}`);
  assert.ok(close.most <= 5 + 2 * 3, `${close.most} at once`);
  const sides = context.nodes.map(n => n.pan?.value).filter(Boolean);
  assert.ok(sides.reduce((a, b) => a + b, 0) / sides.length < -.4);
  for (const hush of [() => { game.warning = 'low'; }, () => { game.warning = ''; }]) {
    hush();
    const danger = !game.warning;
    audio.pod(1, 0, .05, danger);
    context.advance(.1);
    assert.equal(listen(1, 0, 5, danger).made, 0);
    assert.equal(playing(), 0);
    listen(1, 0, 3, false);
  }
  audio.splash('dolphin', 1, 8);
  assert.ok(playing());
  audio.mute();
  context.advance(.1);
  assert.equal(playing(), 0);
});

test('children playing are one sound of their own, and are quiet for a warning, a danger and a pause', async () => {
  const {audio, game, context} = await setup();
  const playing = () => context.nodes.filter(n => n.source && !n.ended && n.connected).length;
  const listen = (near, danger) => {
    for (let t = 0; t < 2; t += .05) {
      audio.paddlers(near, .5, .05, danger);
      audio.wade('step', .5, near ? 4 : 40);
      context.advance(.05);
    }
  };
  const {buffers} = context;
  audio.paddlers(0, 0, .05);
  assert.equal(playing(), 0);
  listen(1);
  assert.ok(playing() >= 1 && playing() <= 1 + 3 * 2, `${playing()}`);
  assert.equal(context.buffers, buffers); // Nothing is made while playing.
  audio.wade('drop', 0, 9);
  game.warning = 'up';
  audio.urgent(7);
  context.advance(1);
  for (let t = 0; t < 3; t += .05) {
    audio.paddlers(1, 0, .05);
    audio.wade('step', 0, 3);
  }
  assert.equal(context.nodes.filter(n => n.source && !n.ended && n.connected && n.started >= context.currentTime).length, 0);
  game.warning = '';
  audio.calm();
  audio.paddlers(1, 0, .05);
  audio.paddlers(1, 0, .05, true);
  context.advance(1);
  assert.equal(playing(), 0);
  audio.paddlers(1, 0, .05);
  assert.equal(playing(), 1);
  audio.mute();
  context.advance(.1);
  assert.equal(playing(), 0);
});

test('children playing are muffled under water, more from far off, and clear while the turtle breathes', async () => {
  const {audio, game, context} = await setup();
  const pitch = near => {
    audio.paddlers(near, 0, .05);
    return context.nodes.filter(n => n.type === 'lowpass').at(-1).frequency.events.at(-1)[1];
  };
  const far = pitch(.1), close = pitch(1);
  game.breathing = true;
  const out = pitch(1);
  assert.ok(far > 700 && close > far && close < 2500 && out > 5000, `${far} ${close} ${out}`);
  const [source] = context.nodes.filter(n => n.source && n.loopEnd && !n.ended).slice(-1);
  assert.equal(Math.round(source.loopEnd - source.loopStart), 20);
});

test('a ship’s engine has plenty of sound that a phone’s small speaker can play', async () => {
  const {audio, context} = await setup();
  audio.engine(1, 0, .05);
  const {buffer} = context.nodes.filter(n => n.source && n.connected).at(-1), samples = buffer.getChannelData(0);
  const power = list => Math.sqrt(list.reduce((sum, v) => sum + v*v, 0) / list.length);
  let low = 0;
  const heard = samples.map(v => v - (low += (1 - Math.exp(-2*Math.PI*450/buffer.sampleRate)) * (v - low)));
  assert.ok(power(heard) > .5*power(samples));
});

test('a ship’s engine is one sound that gets louder and clearer as it comes, and stops for the low oxygen warning', async () => {
  const {audio, game, context} = await setup();
  const playing = () => context.nodes.filter(n => n.source && !n.ended && n.connected).length;
  const last = param => param.events.filter(e => e[0] === 'target').at(-1)[1];
  const {buffers, nodes: {length: before}} = context;
  audio.engine(0, 0, .05);
  assert.equal(playing(), 0);
  audio.engine(.2, -1, .05);
  const made = context.nodes.slice(before), low = made.find(n => n.frequency.events.length), pan = made.find(n => n.pan.events.length);
  const loud = made.find(n => n.gain.events.some(e => e[0] === 'target'));
  const far = [last(loud.gain), last(low.frequency)];
  assert.ok(last(pan.pan) < 0);
  for (let i = 0; i < 100; i++) audio.engine(1, 0, .05);
  assert.equal(playing(), 1);
  assert.equal(context.buffers, buffers); // Nothing is made while playing.
  assert.ok(last(loud.gain) > 3*far[0] && last(low.frequency) > 3*far[1]);
  game.breathing = true;
  const usual = last(loud.gain);
  audio.engine(1, 0, .05);
  assert.ok(last(loud.gain) < usual);
  game.breathing = false;
  game.warning = 'up';
  audio.engine(1, 0, .05);
  context.advance(1);
  assert.equal(playing(), 0);
  game.warning = '';
  audio.engine(1, 0, .05);
  assert.equal(playing(), 1);
  audio.mute();
  context.advance(1);
  assert.equal(playing(), 0);
});

test('the great current is one sound that grows as it comes near, drops back for low oxygen and a breath, and stops when paused', async () => {
  const {audio, game, context} = await setup();
  const playing = () => context.nodes.filter(n => n.source && !n.ended && n.connected).length;
  const last = param => param.events.filter(e => e[0] === 'target').at(-1)[1];
  const {buffers, nodes: {length: before}} = context;
  audio.current(0, 0, 0);
  assert.equal(playing(), 0);
  audio.current(.2, 1, 0);
  const made = context.nodes.slice(before), pan = made.find(n => n.pan.events.length), loud = made.find(n => n.gain.events.some(e => e[0] === 'target'));
  const far = last(loud.gain), sources = playing();
  assert.ok(last(pan.pan) > 0 && sources > 0);
  for (let i = 0; i < 100; i++) audio.current(1, 0, 1);
  assert.equal(playing(), sources);
  assert.equal(context.buffers, buffers);
  const usual = last(loud.gain);
  assert.ok(usual > 3*far);
  // It has a band above what a phone's small speaker can't play.
  assert.ok(made.some(n => n.type === 'bandpass' && n.frequency.value > 700));
  for (const [key, value] of [['breathing', true], ['warning', 'up']]) {
    const {[key]: was} = game;
    game[key] = value;
    audio.current(1, 0, 1);
    assert.ok(last(loud.gain) < .6*usual, key);
    game[key] = was;
  }
  audio.rush('in', true);
  audio.rush('out', true);
  audio.mute();
  context.advance(3);
  assert.equal(playing(), 0);
  game.phase = 'paused';
  audio.current(1, 0, 1);
  audio.rush('in', true);
  assert.equal(playing(), 0);
});

test('a nudge is a short, soft sound of its own, made in code, on the side they touched', async () => {
  const {audio, game, context} = await setup();
  const playing = () => context.nodes.filter(n => n.source && !n.ended && n.connected).length;
  const before = context.nodes.length, {decoded} = context;
  audio.nudge(1);
  const made = context.nodes.slice(before);
  assert.ok(playing() && made.some(n => n.pan.value > .3));
  assert.equal(context.decoded, decoded);
  context.advance(1.5);
  assert.equal(playing(), 0);
  audio.nudge(-1);
  assert.ok(context.nodes.some(n => n.pan.value < -.3));
  // Low oxygen stops it, and keeps it quiet.
  game.warning = 'low';
  audio.urgent(10);
  context.advance(.05);
  const alarm = playing();
  audio.nudge(0);
  assert.equal(playing(), alarm);
  game.warning = '';
  audio.calm();
  context.advance(2);
  game.sound = false;
  audio.mute();
  context.advance(.2);
  audio.nudge(0);
  assert.equal(playing(), 0);
});

test('a whale nearby holds back the distant call', async () => {
  const {audio, context} = await setup();
  context.advance(1);
  audio.meet('whale', 0, 20);
  context.advance(8);
  audio.update(15, 0, .1, true);
  const sources = () => context.nodes.filter(n => n.source).length, before = sources();
  for (let i = 0; i < 280; i++) audio.update(15, 0, .1, true);
  assert.equal(sources(), before);
  for (let i = 0; i < 40; i++) audio.update(15, 0, .1, true);
  assert.ok(sources() > before);
});

test('divers breathe on their own side and fade with distance, and stop for the low air warning', async () => {
  const {audio, game, context} = await setup();
  const heard = run => {
    const before = context.nodes.length;
    run();
    const made = context.nodes.slice(before);
    return {made, loud: Math.max(0, ...made.map(n => n.gain?.value ?? 0)), sides: made.map(n => n.pan?.value)};
  };
  const near = heard(() => audio.scuba('in', -.6, 2)), far = heard(() => audio.scuba('out', .4, 12));
  assert.ok(near.made.length && far.made.length);
  assert.ok(near.sides.some(n => Math.abs(n+.42) < 1e-9) && far.sides.some(n => Math.abs(n-.28) < 1e-9));
  assert.ok(near.loud > 3*far.loud);
  context.advance(8);
  assert.ok(heard(() => audio.crackle(.8, 0)).made.length);
  context.advance(8);
  const rest = context.active;
  audio.scuba('out', 0, 2);
  audio.crackle();
  assert.ok(context.active > rest);
  audio.urgent(6);
  context.advance(.2);
  game.warning = true;
  assert.equal(heard(() => audio.scuba('in', 0, 2)).made.length, 0);
  assert.equal(heard(() => audio.crackle()).made.length, 0);
  game.warning = false;
  game.breathing = true;
  assert.equal(heard(() => audio.scuba('in', 0, 2)).made.length, 0);
  audio.mute();
  context.advance(.1);
  assert.equal(context.active, 2);
});

test('sounds that fail to load stay silent and leave the rest working', async () => {
  const {audio, context} = await setup();
  globalThis.fetch = () => Promise.reject(Error('offline'));
  const game = {watch() {}, sound: true, phase: 'playing'}, silent = sounds(game);
  silent.unlock();
  await settle();
  for (const name of ['fish', 'plunge', 'dive', 'nose']) silent[name]();
  silent.stream(1, 0);
  silent.update(5, 0, .1, false);
  silent.mute();
  const later = Context.instances.at(-1);
  assert.equal(later.decoded, undefined);
  globalThis.fetch = () => Promise.resolve({ok: true, arrayBuffer: () => Promise.resolve()});
  silent.unlock();
  silent.unlock();
  await settle();
  silent.unlock();
  assert.equal(later.decoded, 22);
  assert.notEqual(Context.instances.at(-1), context);
  audio.mute();
});

test('every sound the game asks for is in the sounds folder', () => {
  const source = readFileSync(new URL('../sound/audio.js', import.meta.url), 'utf8');
  const names = [...source.match(/const names = \[([^\]]+)\]/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
  assert.equal(names.length, 22);
  for (const name of names) assert.ok(existsSync(new URL(`../sounds/${name}.m4a`, import.meta.url)), name);
});

test('eating a pale jellyfish is two short, pure notes that rise, made in code, and quiet with the sound off', async () => {
  const {audio, game, context} = await setup();
  const playing = () => context.nodes.filter(n => n.source && !n.ended && n.connected).length;
  const before = context.nodes.length, {decoded} = context;
  audio.slurp();
  const notes = context.nodes.slice(before).filter(n => n.type === 'sine');
  assert.equal(notes.length, 2);
  for (const {frequency: {events}} of notes) {
    const heard = events.map(([, value]) => value);
    assert.ok(Math.max(...heard) < 900 && heard.at(-1) > heard[0], `${heard}`);
  }
  assert.equal(context.decoded, decoded);
  context.advance(.6);
  assert.equal(playing(), 0);
  // Eating several at once stays soft.
  for (let i = 0; i < 20; i++) audio.slurp();
  context.advance(.05);
  assert.ok(playing() <= 9, `${playing()}`);
  context.advance(1);
  game.sound = false;
  audio.mute();
  context.advance(.2);
  audio.slurp();
  assert.equal(playing(), 0);
});

test('the whale hits lower and longer than a dolphin and leaves no sound behind', async () => {
  const {audio, game, context} = await setup();
  function splash(kind) {
    const before = context.nodes.length;
    audio.splash(kind, 0, 15);
    return context.nodes.slice(before);
  }
  const dolphin = splash('dolphin'), whale = splash('whale');
  const length = nodes => Math.max(...nodes.filter(n => n.source).map(n => n.ends));
  assert.ok(length(whale) > 3 && length(dolphin) < 1);
  assert.ok(whale.some(n => n.frequency.events.some(([event, hz]) => event === 'exponential' && hz < 100)));
  assert.ok(whale.some(n => n.source && n.started > .7));
  context.advance(4);
  assert.ok(whale.every(n => !n.connected));
  game.warning = true;
  assert.equal(splash('whale').length, 0);
});

test('music dips for the whale impact and comes back, unless the splash is muted', async () => {
  const {audio, game, context} = await setup();
  game.music = true;
  audio.unlock();
  const play = landing => audio.update(2, 0, .016, false, 0, -1, 0, undefined, 0, landing);
  play(false);
  play(true);
  const dipped = node => node.gain.events.filter(([event, value]) => event === 'target' && value === .38);
  const output = context.nodes.find(node => dipped(node).length);
  assert.ok(output);
  play(false);
  assert.equal(output.gain.events.at(-1)[1], 1);
  game.sound = false;
  play(true);
  assert.equal(dipped(output).length, 1);
});
