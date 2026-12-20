import test from 'node:test';
import assert from 'node:assert/strict';
import { outcrops } from '../outcrops.js';
import {
  advance, cameraReach, center, edge, guideOffset, heading, maxDepth,
  reefPeriod, speed, step, swimmer
} from '../swim.js';

function swim(body, seconds, x = 0, y = 0) {
  const start = body.distance;
  for (let i=0; i<Math.round(seconds/step); i++) {
    const {offset, yaw} = body;
    advance(body,x,y,step);
    assert.ok(Math.abs(body.offset-offset) <= 3.31*step);
    assert.ok(Math.abs(body.yaw-yaw) < .008);
    assert.ok(Math.abs(body.yaw-heading(body.distance,6)) < .14);
  }
  assert.ok(Math.abs(body.distance-start-speed*seconds) < 1e-8);
}

test('the same approach reaches either gap, with full steering inside each and release into blue', () => {
  for (const lap of [0,reefPeriod]) {
    for (const depth of [0,1.65,maxDepth]) {
      for (const [side,limit] of [[-1,-edge],[0,0],[1,15.5]]) {
        const body = swimmer(lap+33*speed,0,depth);
        swim(body,6,side);
        assert.equal(body.offset,limit);
        if (side) {
          swim(body,.75,-side);
          assert.ok(Math.abs(body.offset-(limit-side*3.3*.75)) < 1e-8);
        }
        const offset = body.offset;
        swim(body,18);
        assert.equal(body.offset,offset);
        assert.equal(body.depth,depth);
      }
    }
  }
});

test('a choice can change before the pillar and the two gaps reconnect behind it', () => {
  const right = swimmer(33*speed);
  swim(right,.5,-1);
  swim(right,5.5,1);
  assert.ok(right.offset > 11);
  const left = swimmer(33*speed);
  swim(left,2,1);
  swim(left,4,-1);
  assert.equal(left.offset,-edge);
  swim(right,10,-1);
  swim(left,10,1);
  assert.equal(right.offset,-edge);
  assert.equal(left.offset,15.5);
  swim(left,14);
  assert.equal(left.offset,15.5);
  swim(left,29);
  assert.equal(left.offset,edge);
});

test('late head-on approaches slide to the nearer side even against held input', () => {
  for (const side of [-1,1]) {
    for (const input of [0,-side]) {
      const body = swimmer(122.9,5.6+side*.15,6);
      swim(body,3.5,input);
      assert.ok(side < 0 ? body.offset < .4 : body.offset > 10.8);
      assert.equal(body.depth,6);
      const offset = body.offset;
      swim(body,6);
      assert.equal(body.offset,offset);
    }
  }
});

test('air remains reachable from both edges and beside the pillar during a reversal', () => {
  for (const d of [115,122,128,134,140,148]) {
    for (const offset of [-edge,0,5.5,5.7,15.5]) {
      for (const side of [-1,0,1]) {
        const body = swimmer(d,offset,maxDepth-.5);
        swim(body,1.1,side,1);
        assert.equal(body.depth,maxDepth);
        swim(body,3.5,-side,-1);
        assert.equal(body.depth,0);
        swim(body,.5,-side,-1);
        assert.ok(body.pitch > .26);
      }
    }
  }
});

test('both guidance streams stay inside their passable openings', () => {
  // Maximum seed scatter, sway and drift in reef.js.
  const spread = 1.45+1.54+.36;
  for (let d=100; d<=165; d+=.05) {
    for (const right of [false,true]) {
      for (const dx of [-spread,0,spread]) {
        const x = guideOffset(d,dx,right);
        assert.equal(swimmer(d,x).offset,x);
        if (d>=128 && d<=140) assert.ok(right ? x>11 : x<0);
      }
    }
  }
});

function pieces(opening,wide) {
  const result = [];
  outcrops(opening,wide,piece => result.push(piece));
  return result;
}

test('the split translates intact outcrops, preserving every seeded fan and the opening shelf', () => {
  const shelf = pieces(true,true);
  assert.deepEqual(shelf,pieces(true,false));
  const original = pieces(false,false);
  const wide = pieces(false,true);
  assert.equal(wide.length,original.length);
  assert.equal([...shelf,...wide].filter(p => p.kind==='branch').length,4140);
  for (const [i,piece] of original.entries()) {
    assert.deepEqual({...wide[i],x:piece.x},piece);
  }
});

test('the swept turtle and camera clear the full footprint of rock, coral and branches', () => {
  // Project every instance onto the horizontal plane, so the check holds at
  // every depth. The cliff radius is at most .94 * (.94 + .09 + .064).
  for (const {x,z,w,h,l,kind} of pieces(false,true)) {
    const radius = kind==='rock' ? 1.03*Math.max(w,l) : Math.max(w,h,l);
    // At each station, project the obstacle onto the nearest legal offset.
    // Include the whole sightline, from the shell to the longest portrait boom.
    for (let d=-z-radius-1.2; d<=-z+radius+cameraReach+1.2; d+=.1) {
      const yaw = heading(d,6);
      for (let i=0; i<=12; i++) {
        const back = cameraReach*i/12;
        const dz = d+z-back*Math.cos(yaw);
        if (Math.abs(dz)>radius+1.2) continue;
        const target = x-center(d)+back*Math.sin(yaw);
        // The returning approach is wider than the first until 94 m.
        const dx = target-swimmer(d+reefPeriod,target).offset;
        const gap = Math.hypot(dx,dz)-radius;
        // Animated reach < .94 m. Pad the boom for yaw lag, steering
        // and sample spacing, including the look-up transition.
        assert.ok(gap > (i===0 ? 1.1 : .14*back+.4),kind+' at '+d);
      }
    }
  }
});
