import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { sounds } from '../audio.js';
import { attack, beat, beneath, loud, pair, parts, pitches, race, strength, themes, under } from '../danger-music.js';
import { createElectricity, lasting, layers, mains, most as limit, strength as charged } from '../electricity.js';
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
  let most = 0; // Notes at once. The electricity has a limit and a test of its own.
  for (let i = 0; i < Math.round(seconds / FRAME); i++) {
    const {near = 0, kind = near ? 'shark' : '', since = -1, hush = false, volume = 1, drift = 0, coming, biting} = how(i * FRAME);
    music.play(volume, hush, 5, .5, since, drift, {near, kind, coming, biting});
    context.advance(FRAME);
    most = Math.max(most, context.nodes.filter(n => n.source && !n.buffer && n.connected).length);
  }
  const notes = context.nodes.slice(before).filter(n => n.source && n.started !== undefined);
  return {context, music, begun, notes, most};
}
const key = n => `${n.started.toFixed(4)}/${n.frequency.value}/${n.detune.value}`;
function extra(seconds, how) {
  const danger = dive(seconds, how), plain = dive(seconds, t => ({...how(t), near: 0, kind: '', coming: 0}));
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

const midi = n => Math.round(1000 * (69 + 12 * Math.log2(n.frequency.value / 440))) / 1000;
// The low notes in order, leaving out the drums, the octaves, the growl and whatever dips a level.
const low = (notes, range = [37, 47]) => {
  const at = new Map();
  for (const n of notes) {
    if (!n.frequency.value || n.ends - n.started > .89 && n.ends - n.started < .91 || n.frequency.events.length || n.gain.events.length) continue;
    const pitch = midi(n);
    if (pitch >= range[0] && pitch <= range[1]) at.set(`${n.started.toFixed(4)}/${pitch}`, {at: n.started, pitch});
  }
  return [...at.values()].sort((a, b) => a.at - b.at || a.pitch - b.pitch);
};
// The first note of each pair, by when it starts.
const firsts = notes => low(notes).filter(n => n.pitch === pair[0]).map(n => n.at);

test('each pair is a low note and its neighbour above, clear of the golden fish', () => {
  for (const [first, second] of [pair, ...Object.values(race.chords)]) {
    assert.equal(second - first, 1);
    assert.ok(first >= 38 && second <= 46);
    // Golden fish ring on C. A B or D flat underneath would clash with it. The film's pair is described
    // in different ways, and starting only on D, G or A keeps clear of all of them.
    for (const note of [first, second]) assert.ok(![1, 11].includes(note % 12), `${note}`);
    assert.ok([2, 7, 9].includes(first % 12), `${first}`);
  }
  // In a race the first note of every pair belongs to the chord.
  for (const [name, notes] of Object.entries(chords)) {
    assert.ok(race.chords[name], name);
    assert.ok(notes.some(note => (note - race.chords[name][0]) % 12 === 0), name);
  }
});

test('the game\'s pairs never climb, and the one to compare rises by two semitones at most', () => {
  for (const kind of ['shark', 'jellyfish']) for (let near = 0; near <= 1; near += .1) assert.deepEqual(pitches(kind, near), pair);
  for (const near of [.05, .3, .6, 1]) {
    const heard = pitches('creeping', near);
    assert.ok(heard[0] >= pitches('creeping', near - .05)[0] && heard[0] - pair[0] <= 2);
    assert.ok(Math.abs(heard[1] - heard[0] - 1) < 1e-9);
  }
  // Every note a shark's strings play is one of the pair, or an octave from it.
  for (const near of [.1, .5, .95]) {
    const strings = extra(8, () => ({near})).added.filter(n => n.frequency.value > 40 && !n.frequency.events.length);
    assert.ok(strings.length && strings.every(n => pair.some(note => (midi(n) - note) % 12 === 0) && midi(n) <= pair[1] + 12));
  }
  for (const file of ['main.js', 'danger.js', 'encounters.js']) {
    assert.doesNotMatch(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'), /creeping|'electricity'/);
  }
});

const gapsOf = at => at.slice(1).map((t, i) => t - at[i]);
// The pulse on its own: when each of the two notes starts, and which it is.
const pulse = (seconds, how) => low(extra(seconds, how).added, pair);

test('the two notes take turns in one even pulse, quicker the nearer the danger is', () => {
  for (const kind of ['shark', 'jellyfish']) {
    for (let near = .05; near <= 1; near += .05) assert.ok(beat(kind, near) < beat(kind, near - .05));
    for (const near of [.05, .15, .5, .95]) {
      const heard = pulse(near < .3 ? 10 : 5, () => ({near, kind})), gaps = gapsOf(heard.map(n => n.at));
      assert.ok(gaps.length > 6);
      for (const gap of gaps) assert.ok(Math.abs(gap - beat(kind, near)) < .001, `${kind} ${near}: ${gap}`);
      heard.forEach((n, i) => assert.equal(n.pitch, pair[i % 2]));
    }
  }
  // Two thumps of the low oxygen heartbeat are a fifth of a second apart, so the first notes are nothing like it.
  assert.ok(beat('shark', 0, 0) > 1.8 && beat('shark', .15) > .8);
});

test('both notes ring for the same time, and weigh nearly the same', () => {
  for (const near of [.1, .5, .95]) {
    const strings = extra(6, () => ({near})).added.filter(n => n.frequency.value > 60 && !n.frequency.events.length && Math.abs(n.ends - n.started - .9) > .001); // Without the growl.
    const [first, second] = pair.map(note => strings.filter(n => Math.abs(midi(n) - note) < .01).map(n => n.ends - n.started));
    assert.ok(first.length && second.length);
    for (const length of [...first, ...second]) assert.ok(Math.abs(length - first[0]) < .001);
  }
});

test('a small shake in how near it is never makes the pulse wobble', () => {
  const gaps = gapsOf(pulse(8, t => ({near: .5 + .05 * Math.sin(t * 97)})).map(n => n.at));
  assert.ok(gaps.length > 12 && Math.max(...gaps) < Math.min(...gaps) * 1.05, `${gaps}`);
});

test('as a shark swims past, no gap is much longer or shorter than the one before', () => {
  const how = t => t < 4 ? {coming: t / 4} : t < 10 ? {near: .95 * (t - 4) / 6, coming: 1}
    : {near: .95 * Math.exp((10 - t) / .7), coming: Math.exp((10 - t) / .7)};
  const heard = pulse(13, how), gaps = gapsOf(heard.map(n => n.at));
  assert.ok(gaps.length > 20 && gaps[0] > 1.6 && Math.min(...gaps) < .2, `${gaps}`);
  gapsOf(gaps).forEach((_, i) => assert.ok(gaps[i + 1] / gaps[i] > .7 && gaps[i + 1] / gaps[i] < 1.41, `${gaps[i]} to ${gaps[i + 1]}`));
  // It only ever quickens until the shark gets there.
  const coming = gaps.slice(0, gaps.indexOf(Math.min(...gaps)));
  coming.slice(1).forEach((gap, i) => assert.ok(gap < coming[i]));
});

test('a shark on its way starts slowly and quietly before the warning, then builds up', () => {
  // As at a middling speed: four seconds before it warns, then five and a half until it gets there.
  const how = t => ({near: Math.max(0, Math.min(1, (t - 4) / 5.5)), kind: t < 4 ? '' : 'shark', coming: Math.min(1, t / 4)});
  const {added, context} = extra(9.5, how), at = firsts(added), gaps = at.slice(1).map((t, i) => t - at[i]);
  assert.ok(at[0] < .2 && gaps[0] > 2.8 && gaps[1] > 1.5 && gaps[1] < gaps[0] && Math.min(...gaps) < .45, `${gaps}`);
  assert.ok(at.filter(t => t < 4).length >= 2);
  // It gets louder at every pair, never all at once.
  for (let t = .1; t < 9.5; t += .1) {
    const [was, now] = [how(t), how(t + .1)].map(({near, coming}) => strength('bows', near, coming));
    assert.ok(now >= was && now - was < .06, `${t.toFixed(1)}: ${was} to ${now}`);
  }
  assert.ok(strength('bows', 0, .05) < strength('bows', 1) / 3);
  const front = context.nodes.find(n => n.gain.value === 1 && n.gain.events.length).gain.events.map(([, value]) => value);
  front.slice(1).forEach((value, i) => assert.ok(value <= front[i] && front[i] - value < .15));
  // It isn't in a race, and one that turns away before the warning leaves the tune as it was.
  assert.equal(extra(6, t => ({coming: 1, since: t})).added.length, 0);
  const gone = extra(12, t => ({coming: t < 3 ? t / 4 : Math.max(0, .75 - (t - 3))}));
  assert.ok(gone.missing === 0 && gone.added.every(n => n.started < gone.begun + 4.1));
});

test('a shark on its way is louder from further off, and no louder once it\'s close', () => {
  const usual = (part, near) => strength(part, near, 1, 'jellyfish'); // The levels that everything but a shark has.
  for (const [near, coming] of [[0, 1], [.06, 1], [.2, 1], [.3, 1]]) for (const part of ['bows', 'low']) {
    assert.ok(strength(part, near, coming) > usual(part, near) + .1, `${part} at ${near}`);
  }
  for (let near = .5; near <= 1; near += .01) for (const part of Object.keys(parts)) {
    const more = strength(part, near) - usual(part, near);
    assert.ok(more >= 0 && more < .06, `${part} at ${near}`);
    if (near > .6) assert.ok(more < .001);
  }
  // Nothing drops back as it comes closer.
  for (const part of Object.keys(parts)) for (let i = 1; i <= 200; i++) {
    const at = n => strength(part, Math.max(0, n / 100 - 1), Math.min(1, n / 100));
    assert.ok(at(i) >= at(i - 1) && at(i) - at(i - 1) < (i === 1 ? .35 : .08), `${part} ${i}`);
  }
  // A race and a jellyfish have what they had.
  assert.equal(strength('bows', .001, 1, 'race').toFixed(2), '0.45');
  assert.equal(strength('low', .1, 1, 'jellyfish'), 0);
});

test('what a dangerous animal\'s music needs is made in the countdown, and nothing is left for when one comes', () => {
  const context = new Context(), music = createMusic(context, context.destination), made = {waves: 0, rooms: 0};
  for (const [name, count] of [['createPeriodicWave', 'waves'], ['createConvolver', 'rooms']]) {
    const create = context[name];
    context[name] = (...args) => { made[count]++; return create.apply(context, args); };
  }
  const before = context.nodes.length;
  for (let i = 0; i < 150; i++) {
    music.newDive();
    context.advance(FRAME);
  }
  assert.ok(made.waves === 2 && made.rooms === 1);
  assert.equal(context.nodes.slice(before).filter(n => n.source).length, 0, 'nothing is heard');
  const ready = {...made, buffers: context.buffers};
  dive(4, t => ({coming: t / 4}), {music, context});
  dive(4, () => ({near: .9}), {music, context});
  dive(4, () => ({near: .9, kind: 'jellyfish'}), {music, context});
  assert.ok(context.nodes.some(n => n.source && n.buffer), 'the electricity is heard');
  assert.deepEqual({...made, buffers: context.buffers}, ready);
  // Another dive uses the same ones.
  music.newDive();
  assert.deepEqual({...made, buffers: context.buffers}, ready);
});

test('a danger that rushes in cuts the gap short', () => {
  const at = firsts(extra(6, t => ({near: t < 1 ? .05 : .95})).added);
  assert.ok(at.length > 8 && at[1] < 1.6, `${at}`);
  at.slice(2).forEach((t, i) => assert.ok(t - at[i + 1] < .55));
});

test('the closer the danger, the fuller and louder it is, without a step', () => {
  for (const kind of ['shark', 'jellyfish']) {
    for (let near = .02; near <= 1; near += .01) {
      assert.ok(beneath(kind, near) <= beneath(kind, near - .01) + 1e-9);
      assert.ok(beneath(kind, near - .01) - beneath(kind, near) < .08);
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
  assert.ok(Math.abs(beneath('race', 1) - under.race.left) < 1e-9);
});

test('a jellyfish has the shark\'s music further back, and only it has electricity', () => {
  const steady = kind => extra(8, () => ({near: .95, kind})).added;
  const shark = steady('shark'), jellyfish = steady('jellyfish'), alone = steady('electricity');
  const electric = notes => notes.filter(n => n.buffer), strings = notes => notes.filter(n => !n.buffer);
  // The same notes at the same times.
  assert.deepEqual(strings(jellyfish).map(key), strings(shark).map(key));
  assert.ok(themes.jellyfish.back < .7 && strings(shark).length > 50);
  assert.equal(electric(shark).length, 0);
  assert.ok(electric(jellyfish).length > 50);
  // On the listening page it can be heard with no notes at all.
  assert.ok(electric(alone).length > 50 && !strings(alone).length);
});

// Every snap and arc in some seconds of electricity, without any music.
function electricity(near, seconds) {
  const context = new Context(), made = createElectricity(context, context.destination, context.createConvolver());
  let together = 0;
  for (let t = 0; t < seconds; t += FRAME) {
    made.play(near, t, t + FRAME);
    context.advance(FRAME);
    together = Math.max(together, context.nodes.filter(n => n.source && n.started <= context.currentTime && !n.ended).length);
  }
  const all = context.nodes.filter(n => n.source);
  return {context, made, together, loops: all.filter(n => n.ends === undefined), at: all.filter(n => n.ends !== undefined).map(n => n.started).sort((a, b) => a - b)};
}

test('the closer the jellyfish, the more electricity there is, without a step', () => {
  for (const layer of Object.keys(layers)) for (let near = .02; near <= 1; near += .01) {
    const change = charged(layer, near) - charged(layer, near - .01);
    assert.ok(change >= 0 && change < .05, layer);
  }
  assert.ok(charged('fizz', .02) > 0 && charged('snap', .02) > 0 && !charged('buzz', .1) && !charged('arc', .25));
  const [far, half, close] = [.1, .5, .95].map(near => electricity(near, 40).at.length);
  assert.ok(far >= 20 && half > far * 1.5 && close > half * 1.5, `${far} ${half} ${close}`);
});

test('the snaps come in bunches with pauses, on no beat, and follow no notes', () => {
  for (const near of [.1, .5, .95]) {
    const {at, context} = electricity(near, 80), gaps = at.slice(1).map((t, i) => t - at[i]);
    const mean = gaps.reduce((sum, gap) => sum + gap) / gaps.length;
    const spread = Math.sqrt(gaps.reduce((sum, gap) => sum + (gap - mean) ** 2, 0) / gaps.length);
    // Even timing would be 0, and purely random timing 1.
    assert.ok(spread / mean > 1.15, `${near}: ${spread / mean}`);
    assert.ok(Math.max(...gaps) > .5);
    // Nothing slides or has a pitch. It's all noise, made once.
    assert.ok(context.nodes.every(n => !n.source || n.buffer && !n.detune.events.length));
    assert.equal(context.buffers, 4);
  }
  assert.equal(mains, 100);
});

test('the electricity never has too many sounds at once, and all of it stops', () => {
  const {context, made, together, loops} = electricity(1, 30);
  assert.ok(together <= limit + loops.length + 1 && // One more for the clear buzz.
     loops.length === 3, `${together}`);
  made.stop(context.currentTime + .05);
  context.advance(.1);
  assert.equal(context.nodes.filter(n => n.source && n.connected).length, 0);
  made.play(1, context.currentTime, context.currentTime + FRAME);
  assert.equal(context.nodes.filter(n => n.source && n.connected && n.ends === undefined).length, 3);
  // A shark that takes over from a jellyfish doesn't keep its electricity.
  const run = dive(6, t => ({near: .8, kind: t < 4 ? 'jellyfish' : 'shark'}));
  assert.ok(run.context.nodes.some(n => n.buffer && n.source));
  assert.equal(run.context.nodes.filter(n => n.buffer && n.source && n.connected).length, 0);
});

// The clear buzzes are the only sounds this long that aren't loops.
const buzzes = nodes => nodes.filter(n => n.source && n.ends - n.started > lasting[0] - .001);
// Only the clear buzzes in some minutes of electricity, each with the changes to its level.
// Everything else is dropped as it ends, or this would take far too long.
function buzzing(near, seconds) {
  const context = new Context(), made = createElectricity(context, context.destination, context.createConvolver()), all = new Set();
  const create = context.createBufferSource;
  context.createBufferSource = () => {
    const node = create.call(context), connect = node.connect;
    node.connect = target => {
      node.level = target.gain.events;
      return connect(target);
    };
    return node;
  };
  for (let i = 0; i < seconds / FRAME; i++) {
    made.play(near, i * FRAME, (i + 1) * FRAME);
    for (const n of buzzes(context.nodes)) all.add(n);
    context.advance(FRAME);
    if (i % 25 === 0) context.nodes = context.nodes.filter(n => n.source && !n.ended);
  }
  return [...all];
}

test('a clear buzz comes now and then, more often near than far, and never evenly', () => {
  const usual = [.05, .5, .95].map(near => {
    const all = buzzing(near, 240), gaps = gapsOf(all.map(n => n.started));
    all.forEach((n, i) => {
      assert.ok(n.ends - n.started <= lasting[1] + .001);
      assert.ok(!i || n.started > all[i - 1].ends + .3, 'there\'s always a pause between two');
    });
    assert.ok(Math.max(...gaps) > 1.8 * Math.min(...gaps));
    assert.ok(all[0].started < 6, 'the first comes while the jellyfish is still arriving');
    return gaps.reduce((sum, gap) => sum + gap) / gaps.length;
  });
  assert.ok(usual[0] > 5 && usual[0] < 10 && usual[1] < usual[0] && usual[2] > 1.8 && usual[2] < 3.4, `${usual}`);
});

test('a clear buzz starts and ends softly, and some of them stutter', () => {
  const all = buzzing(.95, 240);
  let stutters = 0;
  for (const {started, ends, level} of all) {
    assert.deepEqual(level[0], ['set', 0, started]);
    assert.ok(level[1][2] - started > .02, 'no bang');
    assert.ok(level.at(-1)[1] === 0 && level.at(-1)[2] <= ends);
    level.slice(1).forEach(([, value, at], i) => {
      const [, before, from] = level[i];
      assert.ok(value <= 1 && at >= from - 1e-9, 'in order');
      // Every change takes time, so nothing clicks. The quickest is one just before the end.
      if (value !== before) assert.ok(at - from > .0049, `${at - from}`);
    });
    if (level.slice(1, -1).some(([, value]) => value === 0)) stutters++;
  }
  assert.ok(stutters > all.length * .15 && stutters < all.length * .8, `${stutters} of ${all.length}`);
});

test('stopping partway through a clear buzz stops it, and it doesn\'t come straight back', () => {
  for (let run = 0; run < 10; run++) {
    const context = new Context(), made = createElectricity(context, context.destination, context.createConvolver());
    const play = () => {
      made.play(.95, context.currentTime, context.currentTime + FRAME);
      context.advance(FRAME);
    };
    while (!buzzes(context.nodes).some(n => n.started < context.currentTime - .1 && !n.ended)) play();
    const now = context.currentTime;
    made.stop(now + .05);
    context.advance(.06);
    assert.equal(context.nodes.filter(n => n.source && n.connected).length, 0);
    // A shark's music asks for this on every frame, and only the first does anything.
    const asked = () => context.nodes.reduce((sum, n) => sum + (n.gain?.events?.length ?? 0), 0), before = asked();
    made.stop(now + .2);
    assert.equal(asked(), before);
    const old = new Set(context.nodes);
    while (context.currentTime < now + .25) play();
    assert.ok(!buzzes(context.nodes.filter(n => !old.has(n))).length);
  }
});

test('Golden trail carries on underneath, note for note, and is back to full once the danger has gone', () => {
  const near = t => t < 4 ? 0 : t < 10 ? (t - 4) / 6.5 : t < 14 ? .9 * Math.exp((10 - t) / .7) : 0;
  const {context, added, missing, begun, plain} = extra(20, t => ({near: near(t)}));
  assert.equal(missing, 0);
  assert.ok(added.length > 50 && added.every(n => n.started > begun + 4 && n.started < begun + 14.4));
  const front = context.nodes.find(n => n.gain.value === 1 && n.gain.events.length);
  const levels = front.gain.events.map(([, value]) => value);
  assert.ok(Math.min(...levels) < under.shark.left + .01 && levels.at(-1) === 1);
  levels.slice(1).forEach((value, i) => assert.ok(Math.abs(value - levels[i]) < .15));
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
  // The low note on the first and fifth quick notes of each bar, and the high one on the third and seventh.
  const strings = low(added), places = strings.map(n => Math.round((n.at - begun - FRAME) * 8) % 8);
  assert.equal(places[0] % 4, 0, 'it starts on the low note');
  places.forEach((place, i) => assert.equal(place, (places[0] + i * 2) % 8));
  const first = times(added)[0] - begun, last = times(added).at(-1) - begun;
  assert.ok(first > 12 && first < 13.5 && last > 17 && last < 20.4, `${first} ${last}`);
});

test('in a race the two notes take turns with an even gap, from bar to bar and through every chord', () => {
  const lows = new Set(Object.values(race.chords).map(([first]) => first));
  for (const kind of ['shark', 'jellyfish']) for (const near of [.05, .4, .95]) {
    const {added} = extra(windup + lasts - .3, t => ({since: t, near, kind})), heard = low(added);
    assert.ok(heard.length > (windup + lasts - 1) * 4);
    for (const gap of gapsOf(heard.map(n => n.at))) assert.ok(Math.abs(gap - .25) < 1e-6, `${kind} ${near}: ${gap}`);
    heard.forEach(({pitch}, i) => {
      assert.equal(lows.has(pitch), i % 2 === 0);
      if (i % 2) assert.equal(pitch - heard[i - 1].pitch, 1);
    });
    // Both ring for the same time, so neither lingers. Only this tuning is never used by the race itself.
    const pitched = added.filter(n => n.detune.value === -6 && heard.some(({at, pitch}) => at === n.started && Math.abs(midi(n) - pitch) < .01));
    const rings = new Set(pitched.map(n => (n.ends - n.started).toFixed(4)));
    assert.equal(rings.size, 1, `${[...rings]}`);
  }
});

test('a danger that stays near as a race begins or ends never crowds its notes or leaves an odd gap', () => {
  for (const near of [.1, .3, .6, .95]) for (let shift = 0; shift < 1; shift += .14) {
    const usual = beat('shark', near), starts = 3 + shift, ends = 2 + shift;
    const into = extra(starts + 2, t => ({near, since: t >= starts ? t - starts : -1}));
    const out = extra(ends + 5, t => ({near, since: t < ends ? t + windup + lasts - ends : -1}));
    // Going in, no gap is longer than the longer of the two rhythms, with a little room for finding the beat.
    const before = gapsOf(low(into.added).map(n => n.at));
    for (const gap of before) assert.ok(gap > .59 * Math.min(usual, .25) && gap < Math.max(usual, .41) + .001, `into ${near} ${shift}: ${gap}`);
    assert.ok(Math.abs(before.at(-1) - .25) < 1e-6);
    // Coming out, it winds down or speeds up from the race's pace to its own, and keeps taking turns.
    const heard = low(out.added), after = gapsOf(heard.map(n => n.at));
    after.slice(1).forEach((gap, i) => assert.ok(gap < after[i] * 1.41 && gap > .6 * after[i], `out ${near} ${shift}: ${after[i]} then ${gap}`));
    assert.ok(Math.abs(after.at(-1) - usual) < .001);
    heard.forEach(({pitch}, i) => assert.equal([38, 43, 45].includes(pitch), i % 2 === 0));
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

test('the danger music gets louder as a great white goes for the turtle, and settles again', () => {
  const {context} = dive(4, t => ({near: .8, biting: t > 1 && t < 2.5 ? 1 : 0}));
  const levels = context.nodes.flatMap(n => n.gain?.events ?? []).filter(([kind, value]) => kind === 'target' && [loud, loud * attack].includes(value));
  assert.deepEqual(levels.map(([, value]) => value), [loud, loud * attack, loud]);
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
    // The electricity plans bunches of snaps ahead, and its own limit is tested above.
    assert.ok(late.filter(n => !n.buffer).length < 60 && late.every(n => n.started >= now));
    assert.ok(run.most < 90, `${kind} ${run.most}`);
    const calm = dive(8, () => ({}), run);
    assert.ok(calm.context.nodes.filter(n => n.source && n.connected).length < 60);
  }
  const {most} = dive(windup + lasts, t => ({since: t, near: 1}));
  assert.ok(most < 160, `${most}`);
});

test('the game passes on what its warnings say, and never loads the listening page', () => {
  const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
  assert.match(read('main.js'), /audio\.update\([^;]*,\s*threat,[^;]*\)/);
  for (const file of ['danger-music.js', 'electricity.js', 'race-music.js', 'music.js']) assert.doesNotMatch(read(file), /themes\//);
});
