import test from 'node:test';
import assert from 'node:assert/strict';
import { RunEnergy } from '../state.js';

test('energy drains with play time and carrots restore eight up to full', () => {
  const run = new RunEnergy();
  assert.equal(run.level,50);
  run.advance(6);
  assert.equal(run.level,38);
  run.carrot();
  assert.equal(run.level,46);
  for (let i=0; i<7; i++) run.carrot();
  assert.equal(run.level,100);
});

test('exhaustion caps slowdown and recovery is gradual', () => {
  const run = new RunEnergy();
  for (let i=0; i<1200; i++) run.advance(.05);
  assert.equal(run.level,0);
  assert.ok(run.slowdown > .19 && run.slowdown <= .2);
  run.carrot();
  run.advance(.05);
  assert.ok(run.slowdown > .18);
  run.advance(2);
  assert.ok(run.slowdown < .19);
});

test('mushroom effect expires and the slide prompt takes priority', () => {
  const run = new RunEnergy();
  run.advance(11);
  run.mushroom();
  assert.equal(run.level,23);
  run.advance(.1);
  assert.equal(run.cue(true),'Slide!');
  assert.match(run.cue(false),/carrots/);
  run.advance(3);
  assert.equal(run.sickness,0);
  assert.equal(run.cue(false),'');
  run.advance(20);
  run.mushroom();
  assert.equal(run.level,0);
});

test('a four-second breather needs a clear path and re-arms only after recovery', () => {
  const run = new RunEnergy();
  run.advance(19);
  run.tryRest(true);
  assert.equal(run.restLeft,0);
  run.advance(1);
  run.tryRest(false);
  assert.equal(run.restLeft,0);
  run.tryRest(true);
  run.rest(1);
  assert.equal(run.restAge,1);
  assert.equal(run.restLeft,3);
  assert.match(run.cue(false), /Collect carrots for more energy/);
  run.rest(2);
  run.rest(.75);
  assert.equal(run.restLeft,.25);
  assert.equal(run.level,10);
  run.rest(.25);
  run.rest(.1);
  assert.equal(run.level,15);
  assert.equal(run.cue(false),'');
  run.advance(4);
  run.tryRest(true);
  assert.equal(run.restLeft,0);
  for (let i=0; i<3; i++) run.carrot();
  run.advance(.1);
  run.advance(11);
  run.tryRest(true);
  assert.equal(run.restLeft,4);
});

test('an interrupted breather can retry at zero without collecting carrots', () => {
  const run = new RunEnergy();
  run.advance(20);
  run.tryRest(true);
  assert.equal(run.rest(.05),true);
  assert.equal(run.rest(.05,true),false);
  assert.equal(run.cue(false),'');
  assert.equal(run.level,10);
  run.advance(6);
  assert.equal(run.level,0);
  run.tryRest(true);
  for (let i=0; i<80; i++) assert.equal(run.rest(.05),true);
  assert.equal(run.level,5);
  assert.equal(run.rest(.05),false);
  run.tryRest(true);
  assert.equal(run.restLeft,0);
});
