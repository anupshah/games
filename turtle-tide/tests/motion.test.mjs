import test from 'node:test';
import assert from 'node:assert/strict';
import { advance, bodyHeight, step, swimmer, swell } from '../turtle/swim.js';
import { motion, strokeSeconds } from '../turtle/motion.js';

const pose = (body, phase) => motion(body,phase,0,phase*strokeSeconds);

test('reach, power, feather and glide share a continuous stroke with trailing tips', () => {
  const body = swimmer(54,0,6);
  const reach = pose(body,.17), power = pose(body,.41), recovery = pose(body,.60);
  assert.ok(reach.sweep > 0 && reach.elevation > 0 && reach.flex < 0);
  assert.ok(power.sweep < 0 && power.elevation < 0 && power.flex > 0);
  assert.ok(recovery.twist > 0 && recovery.sweep > power.sweep);
  assert.ok(recovery.bob > reach.bob && recovery.flex < 0);
  for (const phase of [.8,.9,1]) {
    const glide = pose(body,phase);
    for (const key in glide) assert.ok(Math.abs(glide[key]-pose(body,0)[key]) < 1e-9,key);
  }
  for (const phase of [0,.145,.2,.32,.41,.48,.56,.70,.76,.77,1]) {
    const a = pose(body,phase-.0001), b = pose(body,phase+.0001);
    for (const key in a) assert.ok(Math.abs(a[key]-b[key]) < .002,key);
  }
});

test('the blade feathers through a rounded turn without snapping back', () => {
  const body = swimmer(54,0,6);
  const bottom = pose(body,.41), back = pose(body,.48);
  assert.ok(back.sweep < bottom.sweep && back.elevation > bottom.elevation);
  assert.ok(bottom.twist < 0 && back.twist > 0);
  // Bound peak angular speed in radians per second, including the recovery.
  let previous = pose(body,0);
  for (let t=step; t<=strokeSeconds; t+=step) {
    const current = pose(body,t/strokeSeconds);
    for (const key of ['sweep','elevation','twist']) {
      assert.ok(Math.abs(current[key]-previous[key])/step < 1.6,key);
    }
    previous = current;
  }
});

test('steering leads the bank in either direction during power and glide, then releases', () => {
  for (const phase of [.3,.85]) for (const side of [-1,1]) {
    const body = swimmer(54,0,6,0);
    advance(body,side,0,step);
    const p = pose(Object.freeze({...body}),phase);
    assert.equal(p.yaw,-body.heading);
    assert.notEqual(p.yaw,-body.yaw);
    assert.ok(p.steer*side > 0 && p.roll*side < 0);
    assert.ok(-side*p.headYaw > -side*p.roll);
    assert.equal(p.sweep,pose(swimmer(54,0,6),phase).sweep);
    const heading = body.heading;
    for (let i=0; i<60; i++) advance(body,0,0,step);
    assert.equal(body.heading,heading);
    assert.ok(Math.abs(pose(body,phase).roll) < .001);
  }
});

test('diagonal dive, ascent and the first submerged stroke blend through breathing', () => {
  const body = swimmer(54,0,6);
  const cruise = pose(body,.17);
  for (let i=0; i<120; i++) advance(body,1,1,step);
  const dive = pose(body,.17);
  assert.ok(dive.headPitch < 0 && dive.pitch < 0 && dive.elevation < cruise.elevation);
  for (let i=0; i<120; i++) advance(body,-1,-1,step);
  const rise = pose(body,.17);
  assert.ok(rise.headPitch > cruise.headPitch && rise.pitch > 0 && rise.sweep > cruise.sweep);
  for (let i=0; i<240; i++) advance(body,0,-1,step);
  assert.equal(body.depth,0);
  const nose = {x:body.x, y:.4, z:body.z};
  for (let i=0; i<480; i++) {
    const time = i*step;
    advance(body,0,i<240 ? -1 : 1,step);
    const p = pose(body,time/strokeSeconds);
    if (i<240) {
      assert.ok(p.headPitch > .3 && Math.abs(p.flex) < .02);
      const y = bodyHeight(body.depth,time,nose,p.bob);
      assert.ok(Math.abs(y+nose.y-swell(nose.x,nose.z,time)-.062) < 1e-9);
    }
    if (i===432) assert.ok(p.sweep < -.3 && p.elevation < -.4);
  }
});

test('it leans into a diver\'s hand, waves on their side, and is unchanged when there is nobody', () => {
  const body = swimmer(54,0,6), mood = {tired:0,perk:0,look:0,side:1}, at = (time, friend) => motion(body,time/strokeSeconds,0,time,mood,friend);
  const alone = {nuzzle:0,toward:0,side:1,wave:0,flipper:1,gaze:0};
  assert.deepEqual(at(3,alone), at(3));
  for (const side of [-1,1]) {
    const nuzzling = {...alone,nuzzle:1,toward:.2*side,side}, waving = {...alone,side:-side,wave:1,flipper:side,gaze:.7*side};
    const heads = [], waves = [];
    for (let time = 0; time < 4; time += .05) {
      const a = at(time,nuzzling), b = at(time,waving), rest = at(time);
      heads.push(side*(rest.headYaw-a.headYaw));
      waves.push(b.waved);
      // It turns towards the hand, rubs its cheek on it, and its flippers hardly move.
      assert.ok(heads.at(-1) > .2 && heads.at(-1) < 1.2);
      assert.ok(Math.abs(a.elevation-.035) < .3*Math.abs(rest.elevation-.035)+.02);
      assert.ok(side*(rest.headYaw-b.headYaw) > .5);
    }
    assert.ok(Math.max(...heads)-Math.min(...heads) > .4);
    assert.ok(Math.max(...waves) > .95 && Math.min(...waves) < -.95);
  }
});
