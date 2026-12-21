import test from 'node:test';
import assert from 'node:assert/strict';
import { banks, bankOrigin, bankRange, buildBank } from '../banks.js';
import { center } from '../outcrops.js';
import { advance, cameraReach, cameraTrail, maxDepth, reefPeriod, speed, step, swimmer } from '../swim.js';

const reefs = banks.map(bank => ({bank, rocks:buildBank(bank)}));

function swim(body, seconds, turn = 0) {
  for (let i=0; i<Math.round(seconds/step); i++) advance(body,turn,0,step);
}

test('wide swims reach coral after open water at both depths', () => {
  for (const start of [33,46]) for (const angle of [-90,-45,45,90]) for (const depth of [6,maxDepth]) {
    const body = swimmer(start*speed,0,depth,angle*Math.PI/180);
    let closest = Infinity, quiet = 0;
    for (let i=0; i<90; i++) {
      swim(body,.5);
      let gap = Infinity;
      for (const {bank,rocks} of reefs) {
        const origin = bankOrigin(bank,body);
        for (const rock of rocks) {
          const dx = origin.x+rock.x-body.x, dz = origin.z+rock.z-body.z;
          gap = Math.min(gap,Math.hypot(dx,dz)-rock.radius);
        }
      }
      if (gap>30) quiet++;
      closest = Math.min(closest,gap);
      assert.equal(body.depth,depth);
    }
    assert.ok(quiet>=10 && closest<12 && closest>1.2);
  }
});

test('a wide turnaround restores the same reef after crossing the reuse boundary', () => {
  const body = swimmer(46*speed,0,6,Math.PI/2);
  const rose = banks.find(bank => bank.x===84);
  swim(body,20);
  const {x,z} = body;
  const first = bankOrigin(rose,body);
  assert.ok(Math.hypot(x-first.x,z-first.z)<14);
  swim(body,40);
  assert.equal(bankOrigin(rose,body).x,first.x+reefPeriod);
  // A quarter turn followed by three quarters the other way
  // reverses direction on the same line, two turn radii farther out.
  swim(body,1.5,1);
  swim(body,4.5,-1);
  swim(body,(body.x-x)/speed);
  assert.ok(Math.hypot(body.x-x,body.z-z)<speed*step);
  assert.deepEqual(bankOrigin(rose,body),first);
  assert.equal(body.depth,6);
});

test('every offshore colony fits its footprint and disappears before reuse', () => {
  for (const {bank,rocks} of reefs) {
    const pieces = [];
    assert.deepEqual(buildBank(bank,p=>pieces.push(p)),rocks);
    assert.ok(pieces.some(p=>p.kind==='branch' && p.y < -20));
    for (const {kind,x,z,w,h,l} of pieces) {
      const r = kind==='rock' ? 1.03*Math.max(w,l) : Math.max(w,h,l);
      assert.ok(rocks.some(rock => Math.hypot(x-rock.x,z-rock.z)+r <= rock.radius+1e-9));
      assert.ok(Math.hypot(x,z)+r < 24);
    }
    const next = {x:bank.x-reefPeriod,z:bank.z-reefPeriod};
    assert.deepEqual(bankOrigin(bank,next),next);
    assert.deepEqual(bankOrigin(bank,bank),{x:bank.x,z:bank.z});
    assert.ok(bankRange < reefPeriod/2 && bankRange-24 > 50+cameraReach);
  }
});

test('turns, camera retraction and full ascent stay clear on both sides of reused reefs', () => {
  let shortest = cameraReach;
  for (const {bank,rocks} of reefs) for (const side of [-1,1]) {
    const ox = bank.x+side*reefPeriod, oz = bank.z-reefPeriod;
    for (let i=0; i<16; i++) {
      const angle = i*Math.PI/8;
      const d = -oz-11*Math.cos(angle), x = ox-11*Math.sin(angle);
      const body = swimmer(d,x-center(d),maxDepth,angle);
      swim(body,1);
      for (let j=0; j<436; j++) {
        advance(body,j<210 ? side : -side,-1,step);
        const trail = cameraTrail(body,cameraReach);
        shortest = Math.min(shortest,trail);
        const sx = -Math.sin(body.yaw), sz = Math.cos(body.yaw);
        for (const rock of rocks) {
          const dx = ox+rock.x-body.x, dz = oz+rock.z-body.z;
          assert.ok(Math.hypot(dx,dz)-rock.radius>1.2);
          const t = Math.max(0,Math.min(trail,dx*sx+dz*sz));
          assert.ok(Math.hypot(dx-t*sx,dz-t*sz)-rock.radius>.17);
        }
      }
      assert.equal(body.depth,0);
    }
  }
  assert.ok(shortest>1 && shortest<cameraReach);
});
