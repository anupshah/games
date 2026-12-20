import test from 'node:test';
import assert from 'node:assert/strict';
import { createSlide, nextTree, separateDeer, slideImpact, mushroomFlight } from '../slide.js';

test('the slide eases in and recovers without being extended by repeated input', () => {
  const slide = createSlide();
  slide.start();
  slide.advance(.15, 8);
  assert.equal(slide.blend, 1);
  slide.start();
  slide.advance(.85, 7);
  assert.ok(slide.blend > 0 && slide.blend < 1);
  slide.advance(.1, 6.9);
  assert.equal(slide.active, false);
  slide.start();
  slide.reset();
  assert.equal(slide.active, false);
});

test('sliding at the hint keeps the rabbit down through the whole trunk', () => {
  for (const speed of [9,13.5]) {
    const slide = createSlide();
    slide.start();
    for (let step=1; step<=40; step++) {
      const seconds = 1.4-step*.05;
      slide.advance(.05, seconds);
      if (Math.abs(seconds*speed)<=1.5) assert.equal(slide.blend, 1);
    }
    assert.equal(slide.active, false);
  }
});

test('tree approaches stay clear of deer and follow the same open bend', () => {
  const first = nextTree(0);
  assert.ok(first/9 >= 20);
  for (const speed of [9,10,11,12,13.5]) {
    const at = nextTree(first,speed);
    assert.equal((at-first)%96,0);
    assert.ok((at-first)/speed>=30 && (at-first)/speed<=50);
    for (const offset of [-110,-14,82]) {
      const deer = separateDeer(at+offset,at);
      assert.ok(Math.abs(deer-at)>=80);
      assert.equal((deer-at-offset)%96,0);
    }
  }
});

test('the camera eases down and the slide has a single contact and push-off', () => {
  for (const approach of [1.4, 8]) {
    const slide = createSlide();
    slide.start();
    let contacts = 0, springs = 0;
    assert.equal(slide.cameraBlend, 0);
    for (let frame=1; frame<=120; frame++) {
      const grounded = slide.grounded;
      slide.advance(1/60, approach-frame/60);
      if (!grounded && slide.grounded) contacts++;
      if (grounded && !slide.grounded) springs++;
      if (frame===6) assert.ok(slide.cameraBlend>0 && slide.cameraBlend<1);
      if (frame===30) assert.equal(slide.cameraBlend,1);
    }
    assert.equal(contacts,1);
    assert.equal(springs,1);
    assert.equal(slide.active,false);
    assert.equal(slide.cameraBlend,0);
  }
});

test('rocks flip a runner and knock a sliding rabbit back', () => {
  assert.equal(slideImpact('rock',false),'flip');
  assert.equal(slideImpact('rock',true),'recoil');
});

test('only a sliding mushroom hit lets the run continue', () => {
  for (const kind of ['hedgehog','mushroom','bees','tree','deer']) {
    assert.equal(slideImpact(kind,false),'hit');
    assert.equal(slideImpact(kind,true),kind==='mushroom' ? 'kick'
      : kind==='hedgehog' ? 'flip' : 'hit');
  }
});

test('a kicked mushroom leaves the trail and settles upright after a bounce', () => {
  for (const lane of [-2.6,0,2.6]) {
    const side = Math.sign(lane) || 1;
    const start = mushroomFlight(lane,side,0);
    assert.equal(start.x,lane);
    assert.equal(start.y,0);
    assert.ok(mushroomFlight(lane,side,.31).y>1);
    assert.ok(mushroomFlight(lane,side,.73).y>0);
    const end = mushroomFlight(lane,side,1);
    assert.ok(side*end.x>4.5);
    assert.equal(end.y,0);
    assert.equal(Math.abs(end.angle),2*Math.PI);
  }
});
