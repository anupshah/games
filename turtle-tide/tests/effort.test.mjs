import assert from 'node:assert/strict';
import test from 'node:test';
import { asking, drifting, Effort, lookingBack, perking, strokes } from '../turtle/effort.js';
import { Energy, plenty, resting, short, starting } from '../turtle/energy.js';
import { gliding, motion, strokeSeconds } from '../turtle/motion.js';
import { step, swimmer } from '../turtle/swim.js';

function run(effort, seconds, energy, options, each = () => {}) {
  for (let i = 0; i < Math.round(seconds/step); i++) {
    effort.advance(energy, step, options);
    each(effort, i*step);
  }
  return effort;
}
const settled = (energy, options) => run(new Effort(), 40, energy, options);
const seconds = ({stroke}) => stroke.sweep+stroke.glide;
const open = {clear: true};

test('a dive starts with the approved stroke, and energy sets the pace from there', () => {
  const fresh = new Effort();
  assert.ok(Math.abs(seconds(fresh)-strokeSeconds) < 1e-9);
  assert.ok(Math.abs(fresh.stroke.sweep/strokeSeconds-gliding) < 1e-9);
  assert.ok(Math.abs(fresh.level-settled(starting).level) < 1e-5);
  const levels = [resting,.25,.3,starting,.6,.8,1].map(energy => settled(energy));
  for (let i = 1; i < levels.length; i++) {
    assert.ok(levels[i].level > levels[i-1].level && seconds(levels[i]) < seconds(levels[i-1]));
    assert.ok(levels[i].stroke.glide < levels[i-1].stroke.glide);
  }
  assert.ok(Math.abs(levels[0].level) < 1e-5 && Math.abs(levels.at(-1).level-1) < 1e-4);
  // The recorded sweep lasts 1.1 seconds, so each one ends before the next.
  assert.ok(seconds(levels.at(-1)) > 1.6);
});

test('it looks rested in green, a little tired in amber and clearly tired in red', () => {
  assert.ok(settled(starting).tired < .001 && settled(plenty/100).tired < .25);
  assert.ok(settled(1).tired < .001);
  assert.ok(settled(.33).tired > .2 && settled(.33).tired < .5);
  assert.ok(settled(short/100).tired > .85);
  assert.ok(settled(resting).tired > .99);
});

test('the music drifts off key from amber, clears soon after a fish, and is in tune for a warning', () => {
  assert.ok(settled(starting).drift === 0 && settled(plenty/100).drift < 1e-9);
  assert.ok(settled(.3).drift > .2 && settled(.3).drift < .5);
  assert.ok(settled(short/100).drift > .7 && settled(resting).drift > .99);
  const effort = settled(.21);
  let last = effort.drift;
  effort.cheer();
  run(effort, 1.2, .26, {}, ({drift}) => { assert.ok(drift <= last && last-drift < .03); last = drift; });
  assert.ok(effort.drift < .06);
  // It comes back slowly if that was the only one.
  run(effort, 1.4+1, .26);
  assert.ok(effort.drift < .4);
  run(effort, 10, .23);
  assert.ok(effort.drift > .9);
  run(effort, 1.5, .23, {brisk: true, urgent: true});
  assert.ok(effort.drift < .03);
  // A climb alone doesn't change the music.
  assert.ok(settled(.21, {brisk: true}).drift > .99);
});

test('hovering around a boundary of the bar never makes it flicker', () => {
  for (const edge of [plenty/100,short/100]) {
    const effort = settled(edge), before = [effort.tired,seconds(effort)];
    for (let i = 0; i < 1200; i++) {
      effort.advance(edge+(i%2 ? .01 : -.01),step);
      assert.ok(Math.abs(effort.tired-before[0]) < .06 && Math.abs(seconds(effort)-before[1]) < .05);
    }
  }
});

test('a fish changes the effort gently, and perks up a tired turtle at once', () => {
  const effort = settled(.21), slow = seconds(effort), {level} = effort;
  effort.cheer();
  run(effort, .4, .26);
  assert.ok(effort.perk > .85);
  assert.ok(seconds(effort) < slow-.9);
  assert.ok(effort.level-level < .02);
  run(effort, perking.last+4, .26);
  assert.ok(effort.perk < .02);
  assert.ok(seconds(effort) > slow-.5);
  // A rested turtle has nothing to perk up from.
  const rested = settled(.6);
  rested.cheer();
  run(rested, .5, .65);
  assert.ok(rested.perk < .01);
});

test('several fish in a row keep it perky without a dip', () => {
  const effort = settled(.21);
  for (let i = 0; i < 8; i++) {
    effort.cheer();
    run(effort, .6, .26+.05*i, open, ({perk}, t) => assert.ok(i === 0 && t < .5 || perk > .85));
  }
});

test('an effort that does not come from energy can take over, and then goes back', () => {
  const held = run(new Effort(), 20, .3, {wanted: 1});
  assert.ok(held.level > .99 && seconds(held) < 1.85);
  assert.ok(held.tired > .5); // Tiredness still comes from energy.
  assert.ok(Math.abs(run(held, 40, .3).level-settled(.3).level) < 1e-4);
});

test('a climb, a breath or a warning always looks as strong as a normal swim', () => {
  const effort = settled(resting);
  run(effort, 1, resting, {brisk: true});
  assert.ok(effort.tired < .05 && seconds(effort) < strokeSeconds+.05);
  assert.ok(seconds(run(new Effort(), 30, 1, {brisk: true})) < strokeSeconds);
});

test('a tired turtle looks back now and then, for a few seconds, with a few bubbles', () => {
  const effort = new Effort(), looks = [];
  let bubbles = 0, start;
  run(effort, 300, .22, open, (e, t) => {
    if (e.puff) bubbles++;
    if (e.look && start === undefined) start = t;
    if (!e.look && start !== undefined) {
      looks.push([start,t-start,bubbles]);
      start = undefined;
      bubbles = 0;
    }
  });
  assert.ok(looks.length >= 16 && looks.length <= 23, String(looks.length));
  assert.ok(looks[0][0] < 4);
  for (const [,length,count] of looks) {
    assert.ok(Math.abs(length-2*lookingBack.turn-lookingBack.hold) < .05);
    assert.equal(count, lookingBack.bubbles);
  }
  for (let i = 1; i < looks.length; i++) assert.ok(looks[i][0]-looks[i-1][0] > lookingBack.every[0]);
});

test('it asks for fish on its first look back, for long enough to read, and then goes quiet', () => {
  const chatty = {clear: true, chatty: true}, watch = (effort, energy, options) => {
    const looks = [];
    // Leave out a look that has already started.
    while (effort.look) effort.advance(energy, step, options);
    let last = 0;
    run(effort, 50, energy, options, e => {
      if (e.look && !last) looks.push(0);
      last = e.look;
      if (e.asks) looks[looks.length-1] += step;
    });
    return looks;
  };
  // The shortest wait between looks, and the longest.
  for (const wait of lookingBack.every) {
    const fresh = () => new Effort([wait,wait]), red = watch(fresh(), .2, chatty);
    assert.ok(red.length > 2);
    red.forEach((time, i) => assert.ok(Math.abs(time-(i === 0 ? asking.hold : 0)) < .05, String(time)));
    // It asks as soon as it's tired enough to look back at all.
    assert.deepEqual(watch(fresh(), .3, chatty).map(Boolean).slice(0,2), [true,false]);
    assert.deepEqual(watch(fresh(), lookingBack.below, chatty), []);
    assert.ok(watch(fresh(), .2, open).every(time => !time));
    // Without turning round, for reduced motion.
    let asked = 0;
    run(fresh(), 50, .2, {...chatty, still: true}, e => {
      assert.ok(!e.look && !e.puff);
      if (e.asks) asked += step;
    });
    assert.ok(Math.abs(asked-asking.hold) < .05);
  }
});

test('words that were cut short are said again on the next look', () => {
  const chatty = {clear: true, chatty: true}, effort = new Effort();
  const wait = () => { while (!effort.asks) effort.advance(.2, step, chatty); };
  wait();
  run(effort, 1, .2, chatty);
  effort.advance(.2, step, {chatty: true});
  assert.ok(!effort.asks);
  let waited = 0;
  while (!effort.asks) { effort.advance(.2, step, chatty); waited += step; }
  assert.ok(waited < lookingBack.every[1]+2);
  run(effort, asking.read+.1, .2, chatty);
  effort.advance(.2, step, {chatty: true});
  assert.ok(!effort.asks);
  run(effort, asking.again, .2, chatty, e => assert.ok(!e.asks));
});

test('in a long tired spell it asks again about once a minute, with quiet looks back in between', () => {
  const chatty = {clear: true, chatty: true};
  for (const options of [chatty,{...chatty, still: true}]) {
    const effort = new Effort(), starts = [];
    let asks = false, look = 0, quiet = 0;
    run(effort, 600, .2, options, (e, t) => {
      if (e.look && !look) quiet++;
      if (e.asks && !asks) {
        if (starts.length && !options.still) assert.ok(quiet >= 3, String(quiet)); // Two quiet ones, and this one.
        starts.push(t);
        quiet = 0;
      }
      ({asks, look} = e);
    });
    assert.ok(starts.length >= 9, String(starts.length));
    for (let i = 1; i < starts.length; i++) {
      const gap = starts[i]-starts[i-1];
      assert.ok(gap > 44 && gap < 65, String(gap));
    }
  }
});

test('a fish stops the words, and it only asks again once it is tired and has been quiet for a while', () => {
  const chatty = {clear: true, chatty: true}, effort = new Effort();
  while (!effort.asks) effort.advance(.2, step, chatty);
  run(effort, asking.read+.1, .2, chatty);
  effort.cheer();
  effort.advance(.25, step, chatty);
  assert.ok(!effort.asks);
  run(effort, 90, lookingBack.below, chatty, e => assert.ok(!e.asks));
  let waited = 0;
  while (!effort.asks) { effort.advance(.3, step, chatty); waited += step; }
  assert.ok(waited < lookingBack.every[1]+4);
  // One fish soon after the words doesn't bring them back early.
  run(effort, asking.read+.1, .2, chatty);
  effort.cheer();
  run(effort, asking.again, .22, chatty, e => assert.ok(!e.asks));
});

test('only the first fish after the music has gone clearly off key brings it back', () => {
  const effort = settled(.21);
  assert.equal(effort.cheer(), true);
  assert.equal(effort.cheer(), false);
  run(effort, perking.last+.2, .24);
  assert.equal(effort.cheer(), false);
  run(effort, 12, .21);
  assert.ok(effort.drift > drifting.plain);
  assert.equal(effort.cheer(), true);
  // The start of a dive, and amber near green, are close enough to in tune.
  assert.equal(new Effort().cheer(), false);
  assert.equal(settled(.32).cheer(), false);
});

test('it never looks back unless it is tired and nothing else is happening', () => {
  for (const [energy,options] of [[.34,open],[.6,open],[.2,{}],[.2,{clear: true, brisk: true}]]) {
    run(new Effort(), 60, energy, options, e => assert.ok(!e.look && !e.puff));
  }
});

test('something urgent, or a fish, ends a look back quickly and smoothly', () => {
  for (const [options,fish] of [[{}],[{clear: true, brisk: true}],[open,true]]) {
    const effort = settled(.2);
    while (effort.look < 1) effort.advance(.2, step, open);
    if (fish) effort.cheer();
    let last = 1;
    run(effort, lookingBack.hurry+step*2, .24, options, ({look}) => {
      assert.ok(look <= last && last-look < .06);
      last = look;
    });
    assert.equal(effort.look, 0);
    // It waits a little before the next one.
    run(effort, lookingBack.calm-.1, .2, open, ({look}) => assert.equal(look, 0));
  }
});

test('it looks back from early in amber, about every quarter of a minute', () => {
  const {below, every} = lookingBack;
  assert.deepEqual([below, every], [.33, [9, 14]]);
  assert.ok(below < plenty/100 && below > short/100);
  run(new Effort(), 60, below+.001, {clear: true}, e => assert.equal(e.look, 0));
  const effort = new Effort();
  run(effort, lookingBack.first+lookingBack.turn+.1, below-.001, {clear: true});
  assert.equal(effort.look, 1);
});

test('a look back lets an arrow have its turn first, but not for ever', () => {
  const {first, patience} = lookingBack, arrow = {clear: true, pointing: true};
  const patient = new Effort();
  run(patient, first+patience-.1, .2, arrow, e => assert.equal(e.look, 0));
  run(patient, .3, .2, arrow);
  assert.ok(patient.look);
  const free = new Effort();
  run(free, first+1, .2, arrow, e => assert.equal(e.look, 0));
  run(free, .1, .2, {clear: true});
  assert.ok(free.look);
});

test('it looks over the side it is turning to', () => {
  for (const turn of [-1,1]) {
    const effort = settled(.2);
    while (!effort.look) effort.advance(.2, step, {clear: true, turn});
    assert.equal(effort.side, turn);
  }
});

test('the pose moves without jumps through every change', () => {
  const effort = new Effort(), energy = new Energy(), body = swimmer(75,0,8,0);
  let phase = 0, last, most = 0;
  for (let t = 0; t < 200; t += step) {
    energy.advance(step);
    if (Math.abs(t-120) < step/2 || Math.abs(t-121) < step/2) { energy.feed(); effort.cheer(); }
    effort.advance(energy.level, step, {clear: true, brisk: t > 160 && t < 163});
    const {sweep,glide} = effort.stroke;
    phase += step*(phase%1 < gliding ? gliding/sweep : (1-gliding)/glide);
    const pose = motion(body,phase,0,t,effort);
    for (const key in pose) if (last) most = Math.max(most,Math.abs(pose[key]-last[key])/step);
    last = pose;
  }
  // Radians or metres a second. The quickest is the head turning back early.
  assert.ok(most < 13, String(most));
});

test('at the surface a tired turtle floats and breathes exactly as before', () => {
  const effort = settled(resting);
  effort.cheer();
  run(effort, .3, resting);
  for (const depth of [0,.3,.7,1]) for (const phase of [.1,.3,.5,.9]) {
    const body = {...swimmer(75,0,8,0), depth}, plain = motion(body,phase,0,3);
    const tired = motion(body,phase,0,3,effort);
    for (const key in plain) assert.ok(Math.abs(plain[key]-tired[key]) < 1e-12, key);
  }
});

test('tired strokes are smaller, and perky ones bigger', () => {
  const body = swimmer(75,0,8,0), size = mood => {
    const at = phase => motion(body,phase,0,0,mood).elevation;
    return at(.145)-at(.41);
  };
  const mood = {tired: 0, perk: 0, look: 0, side: 1}, normal = size(mood);
  assert.ok(size({...mood, tired: 1}) < normal*.75);
  assert.ok(size({...mood, tired: 1, perk: 1}) > normal*1.1);
});

test('a race makes strokes wider and one a second, and changes nothing outside it', () => {
  const body = swimmer(75,0,8,0), mood = {tired: 0, perk: 0, look: 0, side: 1};
  const size = (key,rush) => {
    const all = Array.from({length: 50},(_,i) => motion(body,i/50,0,0,{...mood, rush})[key]);
    return Math.max(...all)-Math.min(...all);
  };
  for (const key of ['sweep','elevation']) assert.ok(size(key,1) > size(key,0)*1.3);
  for (let i=0; i<50; i++) assert.deepEqual(motion(body,i/50,0,0,{...mood, rush: 0}),motion(body,i/50,0,0,mood));
  const effort = new Effort(), rate = () => 60/(effort.stroke.sweep+effort.stroke.glide);
  for (let i=0; i<2400; i++) effort.advance(1,step);
  const usual = rate();
  effort.advance(1,step,{rush: 1});
  assert.ok(Math.abs(rate()-60) < .01);
  effort.advance(1,step,{rush: 0});
  assert.ok(Math.abs(rate()-usual) < .01 && usual < 34);
});

test('only the head and shell turn to look back, and the strokes carry on', () => {
  const body = swimmer(75,0,8,.4), mood = {tired: 1, perk: 0, look: 0, side: 1};
  for (const phase of [.1,.3,.5]) {
    const a = motion(body,phase,0,0,mood), b = motion(body,phase,0,0,{...mood, look: 1});
    for (const key of ['sweep','elevation','twist','bob','pitch','roll']) assert.equal(a[key],b[key]);
    assert.ok(b.yaw < a.yaw && b.headYaw < a.headYaw-2);
  }
});
