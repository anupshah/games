import assert from 'node:assert/strict';
import test from 'node:test';
import { Danger, warning } from '../life/danger.js';
import { animals, Encounters, spheres } from '../life/encounters.js';
import { cruising, ReefShark, reefShark } from '../life/reef-shark.js';
import { reefsNear } from '../sea/reef-places.js';
import { advance, deepest, from, roomFor, step, swimmer } from '../turtle/swim.js';

const steps = seconds=>Math.round(seconds/step);
const reefs = [{x:45,z:4,heading:0},{x:-63,z:4,heading:0},{x:-34,z:100,heading:0}];
const turtle = (reef,speed=4)=>Object.assign(swimmer(),{...reef,yaw:reef.heading,depth:1.65,speed});
// Bring one in front of a turtle, then let `drive` steer.
function swim(reef,seconds,drive,visit,shark = new ReefShark(3,true)) {
  const body = turtle(reef);
  for (let i=0; i<steps(seconds); i++) {
    shark.advance(body,step);
    advance(body,...drive(body,shark.shark),step);
    if (shark.shark) visit(shark.shark,body);
  }
  return shark;
}

test('a reef shark is soon in front of a turtle over a wide reef, and never in coral or rock', () => {
  for (const reef of reefs) {
    let first, i = 0;
    swim(reef,45,()=>[0,0],(m,body)=>{
      first ??= from(body,m).away;
      if (i++%6) return;
      assert.ok(m.depth<=deepest(m)+.01 && m.depth>=1, `${m.depth} m deep`);
      assert.ok(roomFor(m,.8));
    });
    assert.ok(first>=cruising.starts[0]-.5 && first<=cruising.starts[1]+.5);
  }
});

test('it keeps out of the way of a turtle that chases it', t => {
  let least = Infinity, quickest = 0;
  for (const reef of reefs) {
    let last;
    swim(reef,60,(body,m)=>{
      const p = m && from(body,m);
      return [p ? Math.sign(Math.atan2(p.side,p.ahead)) : 0,p ? Math.sign(m.depth-body.depth)*(Math.abs(m.depth-body.depth)>.4) : 0];
    },(m,body)=>{
      least = Math.min(least,Math.hypot(from(body,m).away,m.depth-body.depth));
      if (last?.m===m) quickest = Math.max(quickest,Math.hypot(m.x-last.x,m.z-last.z)/step);
      last = {m,x:m.x,z:m.z};
    });
  }
  t.diagnostic(`nearest ${least.toFixed(2)} m, fastest ${quickest.toFixed(1)} m/s`);
  assert.ok(least>1);
  assert.ok(quickest<=cruising.quick+.1);
});

test('it is never a danger: no kind of animal that can end a dive, and nothing to warn about', () => {
  assert.equal(animals.reefshark,undefined);
  const threat = new Danger(), body = turtle(reefs[0]);
  for (let i=0; i<steps(3); i++) threat.advance(body,null,{});
  assert.deepEqual([threat.near,threat.target,threat.words],[0,null,'']);
  // Its spheres are for a nudge, and fit inside a shark that's under two metres long.
  let long = 0;
  spheres('reefshark',{x:0,z:0,depth:5,yaw:0,pitch:0},(x,depth,z,radius)=>{ long = Math.max(long,Math.abs(z)+radius); },reefShark);
  assert.ok(long<.95);
});

test('it goes quickly when a dangerous shark is wanted, and one never comes while it is about', () => {
  const body = turtle(reefs[0]), shark = new ReefShark(3,true);
  for (let i=0; i<steps(12); i++) shark.advance(body,step);
  assert.ok(shark.shark.clear===1);
  const encounters = new Encounters(1);
  encounters.friend = true;
  assert.equal(encounters.enter('shark',body,{level:90,breathing:false},[],2),false);
  let time = 0;
  for (; shark.shark && time<5; time+=step) shark.advance(body,step,true);
  assert.ok(time<=cruising.hurry+.1);
  for (let i=0; i<steps(20); i++) shark.advance(body,step,true);
  assert.equal(shark.shark,null);
});

test('an ordinary dive has a wait before the first one, and each stays a while and fades', () => {
  const [reef] = reefs, shark = new ReefShark(2), body = turtle(reef,0);
  const near = reefsNear(body,40)[0];
  assert.ok(near);
  let came, last = 0, stayed = 0;
  for (let t=0; t<cruising.first+90; t+=step) {
    shark.advance(body,step);
    const clear = shark.shark?.clear ?? 0;
    assert.ok(Math.abs(clear-last)<=step/cruising.fades+1e-9);
    if (clear) came ??= t;
    stayed += clear>0 ? step : 0;
    last = clear;
  }
  assert.ok(came===undefined || came>=cruising.first);
  if (came!==undefined) assert.ok(stayed>=10);
  assert.ok(warning.close>0);
});
