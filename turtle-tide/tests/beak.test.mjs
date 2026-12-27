import assert from 'node:assert/strict';
import test from 'node:test';
import { bill, chin, edge, floor, hinge, palate, rim, widest } from '../turtle/beak.js';

const angles = Array.from({length: 61}, (_, i) => (i/60-.5)*Math.PI);
const drop = ([x,y,z], by) => {
  // Turn a point of the jaw about its hinge, as opening the mouth does.
  const up = y-hinge.y, back = z-hinge.z, sin = Math.sin(-by), cos = Math.cos(-by);
  return [x,hinge.y+up*cos-back*sin,hinge.z+up*sin+back*cos];
};

test('a closed lower jaw fits inside the upper beak all the way round', () => {
  for (const a of angles) {
    const [x,y,z] = chin(a,0), [X,Y,Z] = bill(a,0);
    assert.ok(Math.hypot(x,z-hinge.z) < Math.hypot(X,Z-hinge.z)-.002, String(a));
    assert.ok(y > Y, String(a));
    // Never so far in that it would show above the roof of the mouth.
    assert.ok(y < palate(a,.5)[1]);
  }
});

test('the upper beak ends in a small hook, in front of a narrower, V-shaped jaw', () => {
  assert.ok(edge(0) < edge(.4)-.008 && edge(0) < edge(-.4)-.008);
  assert.ok(chin(0,0)[2] > bill(0,0)[2]);
  // Halfway to its tip, a V has lost more of its width than a round jaw has.
  const wide = (shape, share) => {
    const tip = shape(0,0)[2], at = hinge.z+(tip-hinge.z)*share;
    return Math.max(...angles.map(a => shape(a,0)).filter(([,,z]) => z <= at).map(([x]) => x));
  };
  assert.ok(wide(chin,.7)/wide(chin,0) < wide(bill,.7)/wide(bill,0));
});

test('both halves are the same on the left and the right', () => {
  for (const shape of [bill,chin,palate,floor]) for (const a of angles) for (const v of [0,.4,1]) {
    const [x,y,z] = shape(a,v), [X,Y,Z] = shape(-a,v);
    assert.ok(Math.abs(x+X)+Math.abs(y-Y)+Math.abs(z-Z) < 1e-9);
  }
});

test('the jaw drops at the front and hardly moves at the corners', () => {
  const moved = a => chin(a,0)[1]-drop(chin(a,0),widest)[1];
  assert.ok(moved(0) > .06 && moved(0) < .12, String(moved(0)));
  assert.ok(Math.abs(moved(Math.PI/2)) < .01 && Math.abs(moved(-Math.PI/2)) < .01);
});

test('the underside of the jaw ends in one place inside the throat', () => {
  const ends = angles.map(a => chin(a,1));
  for (const [x,y,z] of ends) {
    assert.ok(Math.abs(x) < 1e-6 && Math.abs(y-ends[0][1]) < .02 && z > hinge.z+.04);
    assert.ok(y > -.155); // The bottom of the head.
  }
  assert.ok(rim(1.2) > rim(0)); // The corners turn up, so it looks friendly at rest.
});
