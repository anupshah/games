import assert from 'node:assert/strict';
import test from 'node:test';
import { breeds, inView } from '../encounters.js';
import { Faraway, horizon } from '../faraway.js';
import { advance, from, roomFor, sandDepth, step, swimmer } from '../swim.js';

const steps = seconds=>Math.round(seconds/step);
const turtle = ()=>Object.assign(swimmer(),{x:80,z:-420,depth:9,heading:0,yaw:0,speed:5});
// Swim straight on until one shows well.
function meet(far,body) {
  for (let i=0; i<steps(60) && !far.members.some(m=>m.clear>.6); i++) { far.advance(body,step); advance(body,0,0,step); }
  assert.ok(far.members.length);
}
const chase = (body,m)=>{
  const {side,ahead} = from(body,m), a = Math.atan2(side,ahead);
  return [Math.abs(a)>.05 ? Math.sign(a) : 0,Math.abs(m.depth-body.depth)>.5 ? Math.sign(m.depth-body.depth) : 0];
};

test('a turtle can never catch up with one: it has gone long before', t => {
  for (const [only,name] of [['humpbacks','humpbacks'],['shark','shark']]) for (const speed of [5,11]) {
    let least = Infinity, shown = 0;
    for (let seed=1; seed<=12; seed++) {
      const far = new Faraway(seed,only), body = Object.assign(turtle(),{speed});
      for (let i=0; i<steps(50); i++) {
        far.advance(body,step);
        const near = far.members.toSorted((a,b)=>from(body,a).away-from(body,b).away)[0];
        advance(body,...near ? chase(body,near) : [0,0],step);
        for (const m of far.members) {
          if (m.clear<.02) continue;
          least = Math.min(least,from(body,m).away);
          shown += step;
        }
      }
    }
    t.diagnostic(`${name} at ${speed} m/s: shown for ${shown.toFixed(0)} s, never nearer than ${least.toFixed(1)} m`);
    assert.ok(shown>40 && least>=horizon.keep[name][0]);
  }
});

test('they fade in and out, start in view, and have deep open water to swim in', () => {
  let came = 0;
  for (let seed=1; seed<=30; seed++) {
    const far = new Faraway(seed), body = turtle();
    let last = new Map(), was = false;
    for (let i=0; i<steps(110); i++) {
      far.advance(body,step);
      advance(body,0,0,step);
      const now = new Map(far.members.map(m=>[m,m.clear]));
      for (const m of new Set([...last.keys(),...now.keys()])) assert.ok(Math.abs((now.get(m) ?? 0)-(last.get(m) ?? 0))<.03);
      last = now;
      if (far.members.length && !was) {
        came++;
        assert.ok(i*step>=horizon.first-.1);
        assert.ok(far.members.every(m=>sandDepth(-m.z)>=30) && inView(body,far.members[0].x,far.members[0].depth,far.members[0].z,70));
      }
      if (i%30===0) assert.ok(far.members.every(m=>m.clear<.03 || roomFor(m,2,m.depth+1.5)));
      was = far.members.length>0;
    }
  }
  assert.ok(came>=30);
});

test('a family has a calf half the size of the others, and the first to come are whales', () => {
  for (let seed=1; seed<=10; seed++) {
    const far = new Faraway(seed), body = turtle();
    for (let i=0; i<steps(90) && !far.members.length; i++) { far.advance(body,step); advance(body,0,0,step); }
    assert.equal(far.kind,'humpbacks');
    assert.deepEqual(far.members.map(m=>m.scale<.5),[false,true,false]);
  }
});

test('a distant shark goes at once when a dangerous animal is about, or the harmless one, and none comes then', () => {
  for (const state of [{danger:true},{sharks:false}]) {
    const far = new Faraway(4,'shark'), body = turtle();
    meet(far,body);
    assert.ok(breeds.includes(far.kind) && far.members[0].clear>.6);
    let time = 0;
    for (; far.members.length && time<9; time+=step) far.advance(body,step,state);
    assert.ok(time<=(state.danger ? horizon.hurry : horizon.fades)+.1);
    for (let i=0; i<steps(30); i++) far.advance(body,step,{...state,danger:true});
    assert.equal(far.members.length,0);
  }
  // Whales are nothing to be confused by, so they stay.
  const far = new Faraway(4,'humpbacks'), body = turtle();
  meet(far,body);
  for (let i=0; i<steps(3); i++) far.advance(body,step,{danger:true});
  assert.ok(far.members.some(m=>m.clear>.6));
});

test('the song is louder the nearer they are, comes from their side, and fades once they have gone', () => {
  const loud = [];
  for (const gap of [44,58]) {
    const far = new Faraway(2,'humpbacks'), body = turtle();
    meet(far,body);
    // Keep them this far off to the right.
    for (let i=0; i<steps(8); i++) {
      const [g] = far.members;
      if (g) Object.assign(body,{x:g.x-gap,z:g.z+12,heading:0,yaw:0});
      far.advance(body,step);
    }
    assert.ok(far.singing.side>.8);
    loud.push(far.singing.loud);
  }
  assert.ok(loud[0]>loud[1]+.05 && loud[1]>.2, loud.join(' '));
  const far = new Faraway(2,'humpbacks'), body = turtle();
  meet(far,body);
  const before = far.singing.loud;
  Object.assign(body,{x:3000});
  let quieter = before;
  for (let i=0; i<steps(20); i++) {
    far.advance(body,step,{quiet:false});
    assert.ok(far.singing.loud<=quieter+1e-9);
    quieter = far.singing.loud;
  }
  assert.ok(quieter<.05);
});
