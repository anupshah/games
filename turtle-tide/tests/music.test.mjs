import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { sounds } from '../sound/audio.js';
import { blend, createMusic } from '../sound/music.js';
import { preferences } from '../dive/preferences.js';
import { lasts, windup } from '../rides/race.js';
import { darkness, flowing, rides } from '../rides/rides.js';
import { bar as second, chords, metre as beats, score } from '../sound/race-music.js';
import { twist } from '../rides/way.js';
import { piece, round, swept } from '../sound/ride-music.js';
import * as current from '../sound/tune.js';
import * as firstVersion from '../themes/golden-trail-first.js';
import * as littleFins from '../themes/little-fins.js';
import * as bigBlue from '../themes/big-blue.js';
import { Context } from './audio-context.mjs';

// The files can be swapped to change the game's tune, so find each one by name.
const all = [current, firstVersion, littleFins, bigBlue];
const themes = ['Golden trail', 'Little fins', 'Big blue'].map(name => all.find(theme => theme.name === name));
const [tune] = themes;
const settle = () => new Promise(done => setTimeout(done));
const bars = theme => theme.sections.flatMap(section => section.bars);
const metre = theme => bars(theme)[0][1].split(' ').length;

function player(theme = tune) {
  const context = new Context(), music = createMusic(context, context.destination, theme);
  const fixed = context.nodes.length, idle = context.active;
  const started = () => context.nodes.slice(fixed).filter(n => n.source && n.started !== undefined);
  // Plays in frames and returns the notes added, by start time.
  function run(seconds, ...how) {
    const before = started().length;
    for (let i = 0; i < Math.round(seconds * 50); i++) {
      music.play(...how);
      context.advance(.02);
    }
    return started().slice(before);
  }
  return {context, music, fixed, idle, run, started};
}
const pitches = notes => notes.map(n => Math.round(69 + 12 * Math.log2(n.frequency.value / 440)));

for (const theme of all) test(`${theme.name}: every bar is full, in range and fits its chord and the fish`, () => {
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
  const {context, music, fixed, idle, run} = player();
  const bar = metre(tune) * 30 / tune.tempo;
  run(1.2 + bar * 2.5);
  for (let i = 0; i < 20; i++) {
    music.stop();
    music.stop();
    assert.ok(context.nodes.slice(fixed).filter(n => n.source && !n.ended).every(n => n.ends < context.currentTime + .075));
    context.advance(.3);
    assert.equal(context.active, idle);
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

test('the three depths keep the same loudness and change smoothly', () => {
  let last = blend(0);
  for (let depth = 0; depth <= 30; depth += .1) {
    const now = blend(depth);
    assert.ok(Math.abs(now.shallows ** 2 + now.blue ** 2 + now.deep ** 2 - 1) < 1e-9);
    for (const name in now) assert.ok(Math.abs(now[name] - last[name]) < .05, `${name} ${depth}`);
    last = now;
  }
  assert.equal(blend(3).shallows, 1);
  assert.equal(blend(13).blue, 1);
  assert.equal(blend(30).deep, 1);
});

// Every share the music has asked a layer's volume to move to since `from`.
const shares = (context, from = 0) => context.nodes.flatMap(n => n.gain.events.slice(1))
  .filter(e => e[0] === 'target' && e[2] >= from);

test('every depth plays the opening of the tune, and changes the instruments', () => {
  const opening = [72, 77, 84, 81], counts = [];
  for (const depth of [2, 13, 28]) {
    const {run} = player(), notes = run(1.2 + 2 * metre(tune) * 30 / tune.tempo - .3, 1, false, depth);
    const heard = pitches(notes.filter(n => n.frequency.value > 20));
    for (const note of opening) assert.ok(heard.includes(note), `${note} at ${depth}`);
    counts.push(notes.length);
  }
  assert.equal(new Set(counts).size, 3);
});

test('a small bob barely changes the mix, and a full dive builds over a few seconds', () => {
  const {context, music} = player();
  const swim = (seconds, depth) => {
    const from = context.currentTime;
    for (let i = 0; i < seconds * 50; i++) {
      music.play(1, false, depth(i / 50));
      context.advance(.02);
    }
    return shares(context, from).filter(e => e[3] === .1);
  };
  swim(10, () => 8);
  const {shallows} = blend(8), moves = swim(12, t => 8 + Math.sin(t * 2.1)).map(e => e[1]);
  for (const share of moves) assert.ok(Math.abs(20 * Math.log10(share / shallows)) < 2.5, String(share));
  swim(20, () => 2);
  const start = context.currentTime, down = swim(16, t => Math.min(30, 2 + 4 * t));
  const arrived = down.find(e => e[1] > .95 && e[2] > start + 4);
  assert.ok(arrived[2] - start > 5.5 && arrived[2] - start < 9, String(arrived[2] - start));
});

test('low air at any depth leaves only held chords, and closes every other layer', () => {
  for (const depth of [2, 8, 13, 20, 28]) {
    const {context, run} = player(), bar = metre(tune) * 30 / tune.tempo;
    run(1.2 + bar * 2.5, 1, false, depth);
    const from = context.currentTime, low = run(bar * 4, .5, true, depth);
    assert.equal(low.length % 4, 0);
    assert.ok(low.length >= 12);
    assert.ok(shares(context, from).some(e => e[1] === 0));
    const chords = tune.sections[0].bars.map(([chord]) => tune.chords[chord].slice(1).join());
    for (let i = 0; i < low.length; i += 4) assert.ok(chords.includes(pitches(low.slice(i, i + 4)).join()));
  }
});

test('a pause at any depth clears every note, and few enough play at once for a phone', () => {
  for (const depth of [2, 8, 13, 19.5, 28]) {
    const {context, music, fixed, idle, run} = player();
    let most = 0;
    for (let i = 0; i < 44; i++) {
      run(2, 1, false, depth);
      most = Math.max(most, context.nodes.filter(n => n.source && n.connected && n.started <= context.currentTime).length);
    }
    assert.ok(most <= 64, `${most} at ${depth}`);
    music.stop();
    context.advance(.1);
    assert.equal(context.active, idle);
  }
});

test('the tempo follows effort from 84 to 92, a little at a time, and each bar keeps its own', () => {
  const {context, music} = player(), size = metre(tune);
  const play = (seconds, effort) => {
    for (let i = 0; i < seconds * 50; i++) {
      music.play(1, false, 2, effort);
      context.advance(.02);
    }
  };
  play(12, 0);
  play(30, 1);
  play(30, 0);
  // Bass notes start every bar near the surface.
  const starts = [...new Set(context.nodes.filter(n => n.source && n.frequency.value > 60 && n.frequency.value < 132).map(n => n.started))];
  const tempos = starts.slice(1).map((t, i) => size * 30 / (t - starts[i]));
  assert.ok(Math.abs(tempos[0] - tune.tempo) < 1e-6);
  assert.ok(Math.abs(Math.max(...tempos) - tune.lively) < 1e-6);
  assert.ok(Math.abs(tempos.at(-1) - tune.tempo) < 1e-6);
  tempos.slice(1).forEach((tempo, i) => assert.ok(Math.abs(tempo - tempos[i]) < 1.5 + 1e-6, `${tempos[i]} ${tempo}`));
  const rise = tempos.findIndex(tempo => tempo > tune.lively - 1e-6) - tempos.findLastIndex((tempo, i) => i < 12 && tempo < tune.tempo + 1e-6);
  assert.ok(rise >= 5 && rise <= 8, String(rise));
});

test('a changing tempo plays the same notes in the same order, with none doubled or lost', () => {
  const play = effort => {
    const {context, music, started} = player();
    for (let i = 0; i < 200 * 50; i++) {
      music.play(1, false, 13, effort(i / 50));
      context.advance(.02);
    }
    return started().slice(0, 1500);
  };
  const steady = play(() => 0), varied = play(t => .5 + .5 * Math.sin(t * .7));
  assert.deepEqual(pitches(varied), pitches(steady));
  assert.ok(varied.every((n, i) => n.ends - n.started <= (steady[i].ends - steady[i].started) + 1e-9));
  assert.ok(varied.at(-1).started < steady.at(-1).started);
});

test('the race music fills every second of the race, in key and clear of the fish', () => {
  assert.equal(second, 1);
  assert.equal(score.length, lasts);
  const scale = [2, 4, 5, 7, 9, 10, 0]; // D minor.
  for (const notes of Object.values(chords)) for (const note of notes) assert.ok(scale.includes(note % 12));
  score.forEach(([chord, line, full], i) => {
    const steps = line.split(' ');
    assert.ok(chords[chord] && steps.length === beats);
    assert.ok([0, 1, 2, 3].includes(full));
    steps.forEach((step, k) => {
      assert.match(step, /^(\d+|-|\.)$/);
      if (step === '-') assert.notEqual(steps[k - 1] ?? '.', '.');
      if (Number(step)) assert.ok(scale.includes(step % 12) && step >= 57 && step <= 79, line);
      // A long note a semitone above a chord note sounds like a mistake.
      if (Number(step) && steps.slice(k + 1, k + 4).join('') === '---') {
        for (const note of chords[chord]) assert.notEqual((step - note + 120) % 12, 1, `${chord} ${line}`);
      }
    });
    // Each downbeat of the tune belongs to its chord.
    if (Number(steps[0])) assert.ok(chords[chord].some(note => (note - steps[0]) % 12 === 0), `${chord} ${line}`);
  });
  // It's written right through. A bar can come back, but no two in a row do.
  const pairs = score.slice(1).map((row, i) => score[i] + '/' + row);
  assert.equal(new Set(pairs).size, pairs.length);
  // It ends with everyone playing.
  assert.ok(score.slice(-8).every(([, , full]) => full === 3));
});

// Play a race from its catch, in frames, with the tune before and after it.
function raced({before = 12, from = 0, to = windup + lasts, hush = () => false, after = 6} = {}) {
  const p = player();
  p.run(before, 1, false, 5, .5);
  const caught = p.context.currentTime - from, tune = p.started().length;
  for (let since = from; since < to; since = p.context.currentTime - caught) {
    p.music.play(1, hush(since), 5, 1, since);
    p.context.advance(.02);
  }
  const over = p.context.currentTime, race = p.started().slice(tune);
  const rest = p.run(after, 1, false, 5, 1);
  return {...p, caught, over, race, rest};
}

test('the race music keeps to the clock, with one bar for each second and a last chord as it ends', () => {
  const {caught, race, over} = raced();
  const starts = race.map(n => n.started - caught - .02);
  // Every note is on the beat's quick notes, apart from the end of the tune's last beat.
  const on = starts.filter(t => Math.abs(t * beats - Math.round(t * beats)) < 1e-6);
  assert.ok(on.length > starts.length * .97, `${on.length} of ${starts.length}`);
  for (let i = 0; i < windup + lasts; i++) assert.ok(on.some(t => Math.abs(t - i) < 1e-6), `nothing at ${i} s`);
  assert.ok(Math.max(...race.map(n => n.started)) <= over + .27);
});

test('the tune makes way for a race within half a second, and starts a new section after its last chord', () => {
  const {context, caught, over, rest} = raced();
  const tuneOut = context.nodes[0].gain.events;
  const close = tuneOut.find(([kind, value, when]) => kind === 'target' && !value && when >= caught);
  assert.ok(close && close[2] - caught < .05 && close[3] <= .1);
  assert.ok(tuneOut.every(([, , when]) => when === undefined || !(when > caught + .05 && when < over - .05)));
  const open = tuneOut.at(-1), begins = Math.min(...rest.filter(n => n.started > over + .5).map(n => n.started));
  assert.ok(open[1] > 0 && open[2] <= begins && begins - over > .5 && begins - over < 1.2, `${begins - over}`);
});

test('the music of the fast rides is in key, clear of the fish, and goes round until the ride ends', () => {
  const scale = [2, 4, 5, 7, 9, 10, 0];
  assert.notDeepEqual(piece(1).score, score);
  assert.ok(piece(1).bar > piece(2).bar && piece(2).bar > piece(3).bar && piece(3).bar > piece(4).bar && piece(1).bar < second);
  for (const [chord, line, full] of [...piece(1).score, ...piece(4).score]) {
    const steps = line.split(' ');
    assert.ok(chords[chord] && steps.length === beats && [0, 1, 2, 3, 'still', 'call', 'awe'].includes(full), line);
    steps.forEach((step, k) => {
      assert.match(step, /^(\d+|-|\.)$/);
      if (step === '-') assert.notEqual(steps[k - 1] ?? '.', '.');
      if (Number(step)) assert.ok(scale.includes(step % 12) && step >= 57 && step <= 81, line);
    });
    if (Number(steps[0])) assert.ok(chords[chord].some(note => (note - steps[0]) % 12 === 0), `${chord} ${line}`);
  }
  for (const n of rides.map((_, i) => i + 1)) {
    const p = player(), {bar} = piece(n);
    p.run(5, 1, false, 5, .5);
    const from = p.context.currentTime, before = p.started().length;
    // Longer than any ride, and longer than the piece.
    while (p.context.currentTime < from + 60) {
      p.music.play(1, false, 5, 1, p.context.currentTime - from, 0, undefined, n);
      p.context.advance(.02);
    }
    const over = p.context.currentTime, ride = p.started().slice(before);
    for (let i = 0; (i + 1) * bar < 60; i++) assert.ok(ride.some(note => Math.abs(note.started - from - .02 - i * bar) < 1e-6), `ride ${n}: nothing at bar ${i}`);
    assert.ok(Math.max(...ride.map(note => note.started)) <= over + .27);
    const rest = p.run(6, 1, false, 5, 1);
    assert.ok(rest.length);
    p.music.stop?.();
  }
});

test('the fourth ride’s music goes by how far along it the turtle is: nearly nothing in the black, then everyone for the climb', () => {
  const ride = rides[3], {parts, score: rows} = piece(4), kinds = parts.map(([, first]) => rows[first][2]);
  assert.deepEqual(kinds, [2, 0, 1, 1, 'still', 'call', 'awe', 3]);
  parts.forEach(([from, first, back], i) => {
    const next = parts[i+1] ?? [ride.long, rows.length];
    assert.ok(from < next[0] && first <= back && back < next[1], `part ${i}`);
  });
  const starts = kind => parts[kinds.indexOf(kind)][0];
  assert.ok(darkness(ride, starts('still') + 8) > .97 && starts('call') >= ride.giant.from && starts('awe') < ride.giant.at && starts(3) > ride.giant.at);
  // How many notes a second there are in each stretch, for a turtle that goes this much slower than usual.
  const played = slow => {
    const p = player(), from = p.context.currentTime, before = p.started().length, when = [];
    for (let s = 0; s < ride.long; s += .02 * (ride.own + flowing(ride, s)) / slow) {
      p.music.play(1, false, 5, 1, p.context.currentTime - from, 0, undefined, 4, s);
      when.push([s, p.context.currentTime]);
      p.context.advance(.02);
    }
    const notes = p.started().slice(before), at = s => when.find(w => w[0] >= s)[1];
    return (a, b) => notes.filter(n => n.started >= at(a) && n.started < at(b)).length / (at(b) - at(a));
  };
  for (const slow of [1, 2.5]) {
    const rate = played(slow), black = rate(325, 334), climb = rate(395, 440);
    assert.ok(rate(100, 145) > 3 * black && climb > 6 * black, `${slow}: ${black}, ${rate(100, 145)}, ${climb}`);
  }
  // After a pause it carries on from the part it was in.
  const p = player(), before = p.started().length;
  for (let i = 0; i < 100; i++) { p.music.play(1, false, 5, 1, 27 + i * .02, 0, undefined, 4, 326); p.context.advance(.02); }
  assert.ok(p.started().length - before < 60);
});

test('the storm’s music holds back at the top of each climb, and everyone plays for each drop', () => {
  const ride = rides[4], {parts, score: rows} = piece(5), full = parts.map(([, first]) => rows[first][2]), level = s => twist(ride.twists, s)[1];
  parts.forEach(([from, first, back], i) => {
    const next = parts[i+1] ?? [ride.long, rows.length];
    assert.ok(from < next[0] && first <= back && back < next[1], `part ${i}`);
    if (full[i] === 3) assert.ok(level(from + 30) > level(from) + 5, `the drop at ${from}`);
  });
  assert.equal(full.filter(n => n === 3).length, 5);
  assert.equal(full.at(-1), 3);
});

test('the great current has the race’s own piece, note for note, which goes on for as long as the ride does', () => {
  const played = (seconds, ride) => {
    const p = player();
    p.run(5, 1, false, 5, .5);
    const from = p.context.currentTime, before = p.started().length;
    // A race has its countdown first, and the current hasn't.
    const ahead = ride ? 0 : windup;
    while (p.context.currentTime < from + seconds + ahead) { p.music.play(1, false, 5, 1, p.context.currentTime - from, 0, undefined, ride); p.context.advance(.02); }
    return p.started().slice(before).map(n => [Math.round((n.started - from - .02 - ahead) * 1000), n.frequency?.value]).filter(([at]) => at >= 0 && at < seconds * 1000);
  };
  // The last five seconds of a race also tick, so they aren't compared.
  const race = played(24, 0), ride = played(24, swept), long = played(75, swept);
  const tunes = notes => notes.filter(([, pitch]) => pitch > 0).map(String).sort();
  assert.ok(ride.length > 1000);
  assert.deepEqual(tunes(ride), tunes(race));
  for (let bar = 0; bar < 75; bar++) assert.ok(long.some(([at]) => Math.abs(at - bar * 1000) < 2), `${bar}`);
  // After the last row it goes back to the violins.
  assert.equal(piece(swept).round, round);
  const from = (at, notes) => tunes(notes.filter(([t]) => t >= at * 1000 && t < (at + 7) * 1000).map(([t, pitch]) => [t - at * 1000, pitch]));
  assert.deepEqual(from(score.length, long), from(round, long));
});

test('a pause clears a ride’s music, and it comes back in', () => {
  const p = player();
  p.run(5, 1, false, 5, .5);
  const from = p.context.currentTime;
  for (let i = 0; i < 400; i++) { p.music.play(1, false, 5, 1, p.context.currentTime - from, 0, undefined, 2); p.context.advance(.02); }
  p.run(2, 1, true, 0, 1);
  assert.ok(p.context.active <= p.idle + 30);
  const before = p.started().length;
  for (let i = 0; i < 100; i++) { p.music.play(1, false, 5, 1, 8 + i * .02, 0, undefined, 2); p.context.advance(.02); }
  assert.ok(p.started().length > before + 20);
});

test('a slow frame never piles up missed notes, and the music finds its place again', () => {
  const {context, music, started} = player();
  music.play(1, false, 5, 1, 0);
  context.advance(.02);
  for (let i = 1; i < 200; i++) {
    music.play(1, false, 5, 1, i * .02);
    context.advance(.02);
  }
  const before = started().length, now = context.currentTime + 2.5;
  context.advance(2.5);
  music.play(1, false, 5, 1, 6.5);
  const late = started().slice(before);
  assert.ok(late.length < 60 && late.every(n => n.started >= now - .03));
});

test('a pause in a race stops its music, which comes back in at the start of a bar', () => {
  for (const pause of [1.3, 6.37, 19.9]) {
    const {context, music, started} = player();
    for (let t = 0; t < pause; t += .02) {
      music.play(1, false, 5, 1, t);
      context.advance(.02);
    }
    music.stop();
    context.advance(.1);
    assert.ok(started().every(n => n.ended || n.ends <= context.currentTime + .01), 'something still sounds');
    context.advance(7);
    const from = started().length, back = context.currentTime;
    for (let t = 0; t < 1.5; t += .02) {
      music.play(1, false, 5, 1, pause + t);
      context.advance(.02);
    }
    const first = Math.min(...started().slice(from).map(n => n.started)) - back + pause;
    assert.ok(first - pause < 1.05 && Math.abs(first - Math.round(first)) < .03, `${first}`);
  }
});

test('low oxygen stops the race music for the held chords, and a breath brings it back', () => {
  const {context, race, caught} = raced({hush: since => since > 9 && since < 14});
  const starts = race.map(n => n.started - caught);
  // Drums stop at once. They're the only notes this low.
  const low = race.filter(n => n.frequency.value === 92).map(n => n.started - caught);
  assert.ok(!low.some(t => t > 9.3 && t < 14) && low.some(t => t > 14 && t < 15.2) && low.some(t => t < 9));
  assert.ok(starts.some(t => t > 9 && t < 14));
  // Nothing already playing goes on under the warning.
  for (const n of race) if (n.frequency.value === 92 && n.started - caught < 9.3) assert.ok(n.ends - caught < 9.9);
  assert.ok(context.active < 200);
});

test('a dive without a race never makes its music, and its notes end with the race', () => {
  const quiet = player();
  quiet.run(30, 1, false, 5, .5);
  assert.equal(quiet.context.buffers, 1);
  const {context: used} = raced({after: 30});
  assert.equal(used.buffers, 2);
  // Only the two slow waves and the tune's own notes are left.
  assert.ok(used.nodes.filter(n => n.source && n.connected).length < 40);
});

test('a note never outlasts the bar it was given, and the echo never changes', () => {
  const {context, music} = player();
  const echo = context.nodes.filter(n => n.delayTime.value);
  assert.equal(echo.length, 1);
  const gap = echo[0].delayTime.value;
  for (let i = 0; i < 90 * 50; i++) {
    music.play(1, false, 28, i % 500 / 500);
    context.advance(.02);
  }
  assert.equal(echo[0].delayTime.value, gap);
  assert.equal(echo[0].delayTime.events.length, 0);
  assert.ok(Math.abs(gap - metre(tune) * 15 / 88) < 1e-9);
});

test('tiredness bends the tune and the chords apart, never by much, and leaves the notes alone', () => {
  const plain = player(), tired = player();
  plain.run(20, 1, false, 13, .1);
  tired.run(20, 1, false, 13, .1, -1, 1);
  assert.deepEqual(pitches(tired.started()), pitches(plain.started()));
  assert.deepEqual(tired.started().map(n => n.started), plain.started().map(n => n.started));
  // Every note that's still going is joined to one of the two bends.
  const bends = tired.context.nodes.slice(0, tired.fixed).filter(n => n.targets);
  assert.equal(bends.length, 2);
  const live = tired.started().filter(n => !n.ended).map(n => n.detune);
  assert.ok(live.length && live.every(detune => bends.filter(b => b.targets.has(detune)).length === 1));
  // The tune is about half a semitone flat of the chords, which is plainly wrong,
  // and it's always flat of them but never by a whole one.
  const [lead, back] = tired.context.nodes.slice(0, tired.fixed)
    .filter(n => n.offset && typeof n.offset === 'object').map(n => n.offset.value);
  const [near, far] = tired.context.nodes.slice(0, tired.fixed).filter(n => n.gain.value >= 6 && n.gain.value < 60).map(n => n.gain.value);
  assert.ok(back-lead >= 40 && back-lead-near-far > 15 && back-lead+near+far < 80);
  // Notes that have finished are let go, or they'd pile up over a session.
  assert.equal(bends.reduce((sum, b) => sum+b.targets.size, 0), live.length);
  // It never jumps: every change is eased, and an ordinary swim changes nothing.
  assert.ok(bends.every(b => b.gain.value === 0 && b.gain.events.length && b.gain.events.every(([kind]) => ['target', 'cancel'].includes(kind))));
  // An ordinary swim never even joins them, so its music is exactly as it was.
  assert.ok(plain.context.nodes.slice(0, plain.fixed).every(n => !n.targets));
  // Notes already playing when it tires bend too.
  plain.run(.02, 1, false, 13, .1, -1, .1);
  assert.ok(plain.started().filter(n => !n.ended).every(n => plain.context.nodes.some(b => b.targets?.has(n.detune))));
  const [tune, chords] = bends.map(b => b.gain);
  const last = () => [tune, chords].map(gain => gain.events.at(-1)[1]);
  assert.deepEqual(last(), [1, 1]);
  tired.run(.1, .5, true, 13, .1, -1, 1);
  assert.deepEqual(last(), [0, 0]);
});

test('a pause keeps the tempo, and a new dive starts at its own', () => {
  const {context, music, started} = player();
  const gapAfter = effort => {
    const from = started().length;
    for (let i = 0; i < 200; i++) {
      music.play(1, false, 2, effort);
      context.advance(.02);
    }
    const bass = [...new Set(started().slice(from).filter(n => n.frequency.value > 60 && n.frequency.value < 132).map(n => n.started))];
    return metre(tune) * 30 / (bass[1] - bass[0]);
  };
  for (let i = 0; i < 20 * 50; i++) {
    music.play(1, false, 2, 1);
    context.advance(.02);
  }
  music.stop();
  context.advance(20);
  assert.ok(Math.abs(gapAfter(1) - tune.lively) < 1e-6);
  music.newDive();
  context.advance(3);
  assert.ok(Math.abs(gapAfter(.25) - tune.tempo - 2) < 1e-6);
});

test('the other tunes sound the same at every depth', () => {
  for (const theme of [all.find(t => t.name.includes('first')), ...themes.slice(1)]) {
    const [shallow, deep] = [2, 28].map(depth => player(theme).run(20, 1, false, depth).map(n => [n.started, n.frequency.value]));
    assert.deepEqual(deep, shallow);
  }
});

for (const music of [false, true]) for (const sound of [false, true]) {
  test(`music ${music ? 'on' : 'off'} and sound ${sound ? 'on' : 'off'} play only what was asked for`, async () => {
    const fetched = [];
    globalThis.fetch = url => { fetched.push(url); return Promise.resolve({ok: true, arrayBuffer: () => Promise.resolve()}); };
    globalThis.window = {AudioContext: Context};
    const contexts = Context.instances.length;
    const game = {watch() {}, phase: 'playing', music, sound, warning: '', breathing: false}, audio = sounds(game);
    audio.unlock();
    await settle();
    assert.equal(Context.instances.length - contexts, Number(music || sound));
    assert.equal(fetched.length, sound ? 22 : 0);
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
    // Only the two slow waves that bend the pitch are left. They make no sound.
    const left = context.nodes.filter(n => n.source && n.connected);
    assert.ok(left.length === 2 && left.every(n => n.frequency.value < .2));
  });
}

test('music waits through the countdown and stays silent once the window loses focus', async () => {
  globalThis.window = {AudioContext: Context};
  const game = {watch() {}, phase: 'ready', music: true, sound: false, warning: '', breathing: false}, audio = sounds(game);
  audio.unlock();
  const context = Context.instances.at(-1);
  const play = seconds => {
    const before = context.nodes.length;
    for (let i = 0; i < seconds * 50; i++) {
      audio.update(1.6, 0, .02, false);
      context.advance(.02);
    }
    return context.nodes.slice(before).filter(n => n.source).length; // Only what can be heard.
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
  assert.deepEqual(preferences(() => store()).values, {best: 0, practice: 0, jellyfish: 0, shark: 0, friends: 0, faces: 0, hellos: 0, giants: 0, walls: 0, bags: 0, snares: 0, nets: 0, learnt: 0, welcomed: 0, joined: 0, coached: 0, mapped: 0, sound: true, music: true, tilting: true, shell: 'olive', night: '', prizes: 0, paraded: 0, lastRide: 0});
  const muted = store({turtleTideSound: 'false', turtleTideBest: '12'}), first = preferences(() => muted);
  assert.deepEqual(first.values, {best: 12, practice: 0, jellyfish: 0, shark: 0, friends: 0, faces: 0, hellos: 0, giants: 0, walls: 0, bags: 0, snares: 0, nets: 0, learnt: 4, welcomed: 1, joined: 0, coached: 0, mapped: 0, sound: false, music: false, tilting: true, shell: 'olive', night: '', prizes: 0, paraded: 0, lastRide: 0});
  // Turning Sound back on must not bring Music with it on the next visit.
  first.save('turtleTideSound', true);
  assert.deepEqual(preferences(() => muted).values, {best: 12, practice: 0, jellyfish: 0, shark: 0, friends: 0, faces: 0, hellos: 0, giants: 0, walls: 0, bags: 0, snares: 0, nets: 0, learnt: 4, welcomed: 1, joined: 0, coached: 0, mapped: 0, sound: true, music: false, tilting: true, shell: 'olive', night: '', prizes: 0, paraded: 0, lastRide: 0});
});

test('both settings, on or off, survive a reload', () => {
  for (const sound of [true, false]) for (const music of [true, false]) {
    const storage = store(), {save} = preferences(() => storage);
    save('turtleTideSound', sound);
    save('turtleTideMusic', music);
    assert.deepEqual(preferences(() => storage).values, {best: 0, practice: 0, jellyfish: 0, shark: 0, friends: 0, faces: 0, hellos: 0, giants: 0, walls: 0, bags: 0, snares: 0, nets: 0, learnt: 0, welcomed: 0, joined: 0, coached: 0, mapped: 0, sound, music, tilting: true, shell: 'olive', night: '', prizes: 0, paraded: 0, lastRide: 0});
  }
});

test('blocked or full storage leaves both settings usable', () => {
  const blocked = preferences(() => { throw Error('denied'); });
  assert.deepEqual(blocked.values, {best: 0, practice: 0, jellyfish: 0, shark: 0, friends: 0, faces: 0, hellos: 0, giants: 0, walls: 0, bags: 0, snares: 0, nets: 0, learnt: 0, welcomed: 0, joined: 0, coached: 0, mapped: 0, sound: true, music: true, tilting: true, shell: 'olive', night: '', prizes: 0, paraded: 0, lastRide: 0});
  blocked.save('turtleTideMusic', false);
  const full = {...store({turtleTideSound: 'false'}), setItem() { throw Error('full'); }};
  assert.deepEqual(preferences(() => full).values, {best: 0, practice: 0, jellyfish: 0, shark: 0, friends: 0, faces: 0, hellos: 0, giants: 0, walls: 0, bags: 0, snares: 0, nets: 0, learnt: 0, welcomed: 0, joined: 0, coached: 0, mapped: 0, sound: false, music: false, tilting: true, shell: 'olive', night: '', prizes: 0, paraded: 0, lastRide: 0});
});

test('the game never loads the comparison page', () => {
  for (const file of ['main.js', 'sound/audio.js', 'sound/music.js', 'sound/instruments.js', 'sound/tune.js', 'screen/hud.js', '../turtle-tide.html']) {
    assert.doesNotMatch(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'), /(from|import\(|src=|href=)\s*['"][^'"]*themes\//, file);
  }
});
