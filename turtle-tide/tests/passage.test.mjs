import test from 'node:test';
import assert from 'node:assert/strict';
import { channels, channelsNear, nearestChannel } from '../sea/areas.js';
import { center, outcrops } from '../sea/outcrops.js';
import {
  advance, cameraReach, cameraTrail, guideOffset, maxDepth,
  speed, step, swimmer, turnRate
} from '../turtle/swim.js';

const pieces = [];
const shelf = outcrops(true,p => pieces.push(p));
const reef = outcrops(false,p => pieces.push(p));
const rocks = [...shelf,...reef];
const pillar = reef.find(p => Math.abs(p.z+133.71)<.01);

function swim(body, seconds, x = 0, y = 0) {
  for (let i=0; i<Math.round(seconds/step); i++) advance(body,x,y,step);
}

test('both quarter turns allow 51 m straight swims and an exact return to the original approach', () => {
  for (const side of [-1,1]) {
    // Shallow enough to pass over the wide reefs on both sides.
    const body = swimmer(16*speed,0,1.65);
    const origin = {...body};
    swim(body,1.5,side);
    const {x,z,heading} = body;
    assert.ok(Math.abs(heading-origin.heading-side*Math.PI/2)<1e-9);
    swim(body,15);
    assert.equal(body.heading,heading);
    assert.ok(Math.abs(Math.hypot(body.x-x,body.z-z)-51)<1e-8);
    assert.ok(body.x*side>53);
    swim(body,3,side);
    swim(body,15);
    swim(body,1.5,side);
    assert.ok(Math.hypot(body.x-origin.x,body.z-origin.z)<1e-8);
    assert.equal(body.depth,1.65);
    swim(body,.25,1);
    swim(body,18);
    assert.equal(nearestChannel(-body.z).origin,0);
    assert.ok(Math.hypot(body.x-pillar.x,body.z-pillar.z)<22);
  }
});

test('the shelf is open sideways and behind the start, and the hands-free swim reaches blue', () => {
  for (const side of [-1,1]) {
    const body = swimmer();
    swim(body,1.5,side);
    swim(body,30);
    assert.ok(body.x*side>105);
    swim(body,1.5,side);
    swim(body,30);
    assert.ok(body.z>100);
    assert.equal(body.depth,1.65);
  }
  const body = swimmer();
  swim(body,20);
  assert.equal(body.x,0);
  swim(body,36);
  assert.ok(body.z < -160);
  assert.equal(body.depth,1.65);
});

test('circle the same pillar clockwise and anticlockwise, including where the reef returns', () => {
  const again = channelsNear(1500,1500).find(({origin,kind}) => origin && kind===0).origin;
  for (const lap of [0,again]) {
    for (const side of [-1,1]) {
      const body = swimmer(33*speed+lap,0,6);
      const entry = side<0 ? .3 : .25;
      swim(body,entry,side);
      swim(body,6.1-entry);
      assert.ok((body.x-pillar.x)*side > 5);
      const bearing = () => Math.atan2(body.x-pillar.x,pillar.z-body.z-lap);
      let loop = 0;
      for (let i=0; i<10/step; i++) {
        const before = bearing();
        advance(body,-side,0,step);
        const delta = bearing()-before;
        loop += Math.atan2(Math.sin(delta),Math.cos(delta));
        assert.equal(nearestChannel(-body.z).origin,lap);
        const r = Math.hypot(body.x-pillar.x,body.z+lap-pillar.z);
        assert.ok(r>pillar.radius+1.2 && r<6.1);
        assert.equal(body.depth,6);
      }
      assert.ok(-side*loop>2*Math.PI);
    }
  }
});

test('the camera and turtle clear full-height bounds on head-on, glancing and reversing passes', () => {
  // Include the full boom and all shorter lengths used during look-up.
  for (const rock of rocks) {
    for (let i=0; i<16; i++) {
      const angle = i*Math.PI/8;
      const d = -rock.z-(rock.radius+5)*Math.cos(angle);
      const x = rock.x-(rock.radius+5)*Math.sin(angle);
      const body = swimmer(d,x-center(d),maxDepth,angle);
      for (let j=0; j<6/step; j++) {
        const {yaw,depth} = body;
        const side = (i%3)-1;
        advance(body,j<150 ? 0 : j<360 ? side : -side,j<240 ? 0 : -1,step);
        assert.ok(Math.abs(body.yaw-yaw)<turnRate*step+1e-9);
        if (j>=240 && depth) assert.ok(body.depth<depth);
        if (j%6) continue;
        const trail = cameraTrail(body,cameraReach);
        assert.ok(trail>1 && trail<=cameraReach);
        for (const r of rocks) {
          const dx = r.x-body.x, dz = r.z-body.z;
          if (Math.abs(dx)>11 || Math.abs(dz)>11) continue;
          assert.ok(Math.hypot(dx,dz)-r.radius>1.2);
          const sx = -Math.sin(body.yaw), sz = Math.cos(body.yaw);
          const t = Math.max(0,Math.min(trail,dx*sx+dz*sz));
          assert.ok(Math.hypot(dx-t*sx,dz-t*sz)-r.radius>.17);
        }
      }
      assert.equal(body.depth,0);
    }
  }
});

test('the footprints include all seeded rocks, ledges and exposed fan tips at every depth', () => {
  assert.equal(pieces.filter(p=>p.kind==='branch').length,4140);
  for (const {kind,x,z,w,h,l} of pieces) {
    const radius = kind==='rock' ? 1.03*Math.max(w,l) : Math.max(w,h,l);
    assert.ok(rocks.some(r => Math.hypot(x-r.x,z-r.z)+radius <= r.radius+1e-9));
  }
});

test('both guiding streams fit their passable openings with maximum scatter and drift', () => {
  const spread = 1.45+1.54+.36;
  const next = nearestChannel(0,1).origin;
  for (const [start,side] of [[0,1],[next,channels[1].side]]) for (let d=start; d<=start+216; d+=.1) {
    for (const right of [false,true]) {
      for (const dx of [-spread,0,spread]) {
        const x = guideOffset(d,dx,right);
        assert.equal(swimmer(d,x).x,center(d)+x);
        if (d-start>=128 && d-start<=140) assert.ok(right ? x*side>11 : x*side<0);
      }
    }
  }
});
