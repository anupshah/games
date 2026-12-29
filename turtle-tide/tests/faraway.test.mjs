import assert from 'node:assert/strict';
import test from 'node:test';
import { breeds, inView } from '../life/encounters.js';
import { slowest } from '../turtle/energy.js';
import { Faraway, horizon } from '../life/faraway.js';
import { approaching } from '../life/pilot.js';
import { nudge, parts } from '../turtle/nudge.js';
import { randomSource } from '../sea/outcrops.js';
import { advance, from, roomFor, sandDepth, step, swimmer } from '../turtle/swim.js';
import { clearing } from '../life/whale.js';

const steps = seconds=>Math.round(seconds/step);
const turtle = ()=>Object.assign(swimmer(),{x:-220,z:-580,depth:9,heading:2,yaw:2,speed:5});
// Swim straight on until one shows well.
function meet(far,body) {
  for (let i=0; i<steps(60) && !far.members.some(m=>m.clear>.6); i++) { far.advance(body,step); advance(body,0,0,step); }
  assert.ok(far.members.length);
}
const chase = (body,m)=>{
  const {side,ahead} = from(body,m), a = Math.atan2(side,ahead);
  return [Math.abs(a)>.05 ? Math.sign(a) : 0,Math.abs(m.depth-body.depth)>.5 ? Math.sign(m.depth-body.depth) : 0];
};

test('a turtle can never catch up with a distant shark: it has gone long before', t => {
  for (const speed of [5,11]) {
    let least = Infinity, shown = 0;
    for (let seed=1; seed<=12; seed++) {
      const far = new Faraway(seed,'shark'), body = Object.assign(turtle(),{speed});
      for (let i=0; i<steps(50); i++) {
        far.advance(body,step);
        const [near] = far.members;
        advance(body,...near ? chase(body,near) : [0,0],step);
        for (const m of far.members) {
          if (m.clear<.02) continue;
          least = Math.min(least,from(body,m).away);
          shown += step;
        }
      }
    }
    t.diagnostic(`at ${speed} m/s: shown for ${shown.toFixed(0)} s, never nearer than ${least.toFixed(1)} m`);
    assert.ok(shown>40 && least>=horizon.keep[0]);
  }
});

// How far off a whale looks, from how big it's drawn, and how much of it can be seen through the haze.
const looks = (body,m)=>({away:from(body,m).away,seen:m.clear*Math.exp(-clearing*(.034*from(body,m).away+.00144*from(body,m).away**2))});
const styles = {
  behind:(m,body)=>({x:m.x-Math.sin(m.yaw)*14,z:m.z+Math.cos(m.yaw)*14,depth:m.depth}),
  side:(m,body)=>({x:m.x+Math.cos(m.yaw)*7,z:m.z+Math.sin(m.yaw)*7,depth:m.depth}),
  face:(m,body)=>({x:m.x+Math.cos(m.yaw)*3.6+Math.sin(m.yaw)*8,z:m.z+Math.sin(m.yaw)*3.6-Math.cos(m.yaw)*8,depth:m.depth+.5})
};

test('a turtle with hardly any energy catches up with the mother, swims along her side and gets to her face', t => {
  const waits = [];
  for (let seed=1; seed<=16; seed++) {
    const far = new Faraway(seed,'humpbacks'), body = Object.assign(turtle(),{speed:slowest}), done = {};
    let time = 0;
    for (; time<150 && !done.face; time+=step) {
      far.advance(body,step);
      const [m] = far.members, stage = Object.keys(styles).find(name=>!done[name]);
      if (!m) { assert.ok(time<30); advance(body,0,0,step); continue; }
      const goal = styles[stage](m);
      advance(body,...chase(body,goal),step);
      nudge(body,far.members.flatMap(m=>parts('whale',m)),false,step);
      if (from(body,goal).away<(stage==='face' ? 2.2 : 4)) done[stage] = time;
    }
    assert.ok(done.face, `seed ${seed}: ${JSON.stringify(done)}`);
    waits.push(done.face);
  }
  waits.sort((a,b)=>a-b);
  t.diagnostic(`at her face after ${waits[8].toFixed(0)} s, at most ${waits.at(-1).toFixed(0)} s`);
});

test('no whale ever goes while a player could see it, however the turtle swims', t => {
  let seen = 0, gone = 0;
  for (let seed=1; seed<=30; seed++) {
    const far = new Faraway(seed,'humpbacks'), body = Object.assign(turtle(),{speed:seed%2 ? slowest : 11}), next = randomSource(seed*31+7);
    let way = 0, until = 0, last = new Map();
    for (let i=0; i<steps(120); i++) {
      const [m] = far.members, time = i*step;
      // Some chase, some turn at random, and some do each in turn.
      const chasing = m && (seed%3===0 || seed%3===1 && time%40<25);
      if (time>until) [way,until] = [Math.floor(next()*3)-1,time+3*next()];
      advance(body,...chasing ? chase(body,m) : [way,0],step);
      far.advance(body,step,{danger:time%30>25});
      const now = new Map(far.members.map(m=>[m,looks(body,m).seen]));
      for (const [m,was] of last) {
        if (now.has(m)) { assert.ok(Math.abs(now.get(m)-was)<.02, `seed ${seed} jumped from ${was} to ${now.get(m)}`); continue; }
        gone++;
        const {ahead,side} = from(body,m);
        assert.ok(was<.01 || Math.abs(side)>1.9*(ahead+3), `seed ${seed} went ${ahead.toFixed(0)} m ahead, ${side.toFixed(0)} m to the side`);
      }
      seen += [...now.values()].filter(n=>n>.1).length*step;
      last = now;
    }
  }
  t.diagnostic(`${seen.toFixed(0)} s of whales in view, and ${gone} went`);
  assert.ok(seen>300 && gone>20);
});

test('a whale far off is small, pale and further than anything near, and gets bigger and clearer as it comes', () => {
  const far = new Faraway(5,'humpbacks'), body = turtle();
  for (let i=0; i<steps(20) && !(far.members[0]?.clear>.9); i++) far.advance(body,step);
  const [m] = far.members, heading = Math.atan2(m.x-body.x,body.z-m.z);
  let was = {size:0,seen:0};
  for (let away=90; away>12; away-=.5) {
    const at = {...body,x:m.x-Math.sin(heading)*away,z:m.z+Math.cos(heading)*away,depth:m.depth};
    far.advance(at,1e-6);
    const [p] = far.pictured(at), {seen} = looks(at,p), d = from(at,p).away, size = p.scale/d;
    // As it would really look from there.
    assert.ok(Math.abs(size-1/from(at,m).away)<1e-4 && size>was.size && seen>=was.seen-1e-9);
    assert.ok(d<=horizon.drawn+.01 && (away<horizon.drawn || d>horizon.drawn-.1));
    if (away===60) assert.ok(seen<.15);
    if (away===20) assert.ok(seen>.6);
    was = {size,seen};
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
      if (![...last.keys(),...now.keys()].some(m=>m.quick)) for (const m of new Set([...last.keys(),...now.keys()])) assert.ok(Math.abs((now.get(m) ?? 0)-(last.get(m) ?? 0))<.03);
      last = now;
      if (far.members.length && !was) {
        came++;
        assert.ok(i*step>=horizon.first-.1);
        assert.ok(far.members.every(m=>sandDepth(-m.z)>=30) && inView(body,far.members[0].x,far.members[0].depth,far.members[0].z,80));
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

test('a far-off shark that the turtle chases swims off into the haze, and never fades in clear view', () => {
  for (let seed = 1; seed <= 12; seed++) {
    const f = new Faraway(seed, 'shark'), body = swimmer(620, 20, 9, 0);
    let was = 0, near = Infinity, seen = 0;
    body.speed = seed % 2 ? 3.6 : 4.4;
    for (let i = 0; i < 40 / step; i++) {
      const m = f.members[0], a = m ? Math.atan2(m.x-body.x, body.z-m.z)-body.heading : 0;
      advance(body, Math.max(-1, Math.min(1, 2*Math.atan2(Math.sin(a), Math.cos(a)))), 0, step);
      f.advance(body, step);
      if (m && !f.members[0]) break;
      if (!m) continue;
      const away = Math.hypot(m.x-body.x, m.z-body.z, m.depth-body.depth);
      near = Math.min(near, away);
      assert.ok(m.clear >= was-1e-9 || away > horizon.leave.shark[0]-1, `${seed}: fading at ${away} m`);
      was = m.clear;
      if (m.clear > .5) seen += step;
    }
    assert.ok(near > 36 && seen > 6, `${seed}: ${near} m, ${seen} s`);
  }
});

// Puts a turtle beside a family that has just arrived, and swims it for up to `seconds`. `steers` returns what the player does.
function nearing(seed,seconds,steers,each=()=>{}) {
  const far = new Faraway(seed,'humpbacks'), body = turtle();
  far.wait = 0;
  let held = 0, time = 0;
  for (; time<seconds; time+=step) {
    far.advance(body,step);
    if (time && !far.members.length) break;
    const [across,down] = steers(far,body,time);
    body.speed = far.pace(body,5,{across,vertical:down,air:60});
    advance(body,...far.friend.steer(body,across,down) ?? [across,down],step);
    if (far.nearing) held += step;
    each(far,body,time);
  }
  return {far,held,time};
}

test('a turtle is on its way to a family from the moment they come until its visit, and not once it has met them or left them with “Swim on”', () => {
  for (const seed of [1,2,3]) for (const leaves of [false,true]) {
    let began, after = 0;
    nearing(seed,110,(far,body)=>far.members[0] && !began ? chase(body,far.members[0]) : [0,0],(far,body,time)=>{
      if (began===undefined && far.friend.touring) began = time;
      if (began===undefined) return void assert.ok(far.nearing,`seed ${seed}, ${time} s`);
      if (leaves && time>began+5) far.swimOn();
      if (far.friend.touring) return;
      assert.ok(!far.nearing);
      after += step;
    });
    assert.ok(began<approaching.holds && after>5,`seed ${seed}: ${began} ${after}`);
  }
});

test('a player who ignores a family, or who never quite gets to it, isn’t held up for long', () => {
  for (const seed of [1,2,3]) {
    // Straight away from them, and round and round.
    const away = nearing(seed,60,(far,body,time)=>[time<2.5 ? -Math.sign(from(body,far.members[0] ?? body).side) || 1 : 0,0]);
    const round = nearing(seed,120,(far,body,time)=>[time%16<8 ? .5 : -.5,0]);
    assert.ok(away.held<12,`away ${away.held}`);
    assert.ok(round.held<approaching.holds+step*2,`round ${round.held}`);
  }
});
