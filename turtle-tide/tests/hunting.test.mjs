import assert from 'node:assert/strict';
import test from 'node:test';
import { ease } from '../turtle/catching.js';
import { capacity } from '../turtle/air.js';
import { Danger, words } from '../life/danger.js';
import { slowest } from '../turtle/energy.js';
import { Encounters } from '../life/encounters.js';
import { attacking, hunting } from '../life/hunting.js';
import { randomSource } from '../sea/outcrops.js';
import { danger, pace } from '../rides/race.js';
import { advance, from, roomFor, sandDepth, step, swimmer } from '../turtle/swim.js';

const steps = seconds=>Math.round(seconds/step), full = {level:capacity,breathing:false,warning:''};
// Meets one shark in the open sea. `play` steers once a great white has gone for the turtle, and is given its distance, the side it's on and the time since.
function meet(seed,{breed='white',play=()=>[0,0],air=full,react=.8,divers,visit=()=>{},seconds=60}={}) {
  const next = randomSource(seed*7919+13);
  for (let i=0; i<5; i++) next();
  const heading = next()*6.28, e = new Encounters(seed,breed), threat = new Danger();
  if (divers) e.divers = divers;
  const body = {...swimmer(),x:1200*next()-600,z:-250-1000*next(),depth:3+14*next(),heading,yaw:heading,speed:3.4+1.6*next()};
  let since, side = 1, was;
  for (let i=0; i<steps(seconds); i++) {
    const m = e.current?.members[0];
    if (m?.hunt && since===undefined) { since = 0; side = Math.sign(from(body,m).side) || 1; }
    const [across,down] = since>react && since<react+4 ? play({away:m?.distance ?? 99,side,since:since-react}) : [0,0];
    advance(body,across,ease(body,down,false,step),step);
    const bitten = e.advance(body,air), now = e.current?.members[0];
    threat.advance(body,e.current,{shark:0,jellyfish:0});
    if (since!==undefined) since += step;
    if (now) visit(now,{body,threat,since,group:e.current});
    if (bitten) return {bitten:now,since,threat};
    if (was && !now) break;
    was = now;
  }
  return {since,threat};
}

test('a great white turns towards the turtle, opens its jaws and bites one that does nothing',t=>{
  let bitten = 0, hunts = 0;
  for (let seed=1; seed<=40; seed++) {
    let most = 0, was;
    const end = meet(seed,{visit(m,{body}) {
      if (!m.hunt) { assert.equal(m.bite ?? 0,0); return; }
      if (m.hunt==='after') most = Math.max(most,m.bite);
      // It never jumps, or turns faster than it should.
      if (was) {
        assert.ok(Math.hypot(m.x-was.x,m.z-was.z,m.depth-was.depth)<1.15*Math.hypot(hunting.speed,hunting.rises)*step);
        assert.ok(Math.abs(m.yaw-was.yaw)<=hunting.turn*step+1e-9);
      }
      was = {x:m.x,z:m.z,depth:m.depth,yaw:m.yaw};
      if (m.hunt==='after') assert.ok(m.depth>1 && sandDepth(-m.z)>20 && roomFor(m,1.5,m.depth),`${seed}`);
      assert.ok(body);
    }});
    if (end.since===undefined) continue;
    hunts++;
    if (!end.bitten) continue;
    bitten++;
    assert.ok(end.bitten.visible && attacking(end.bitten) && end.bitten.bite>.7,`${end.bitten.bite}`);
    assert.ok(end.since>2,`it bit ${end.since.toFixed(1)} s after it turned`);
  }
  t.diagnostic(`${bitten} bitten of ${hunts}`);
  assert.ok(hunts>=36 && bitten>hunts*.8);
});

test('a swerve, a dive or a climb always gets the turtle clear, even late',()=>{
  const players = {
    'away from it':({side})=>[-side,0], 'towards it':({side})=>[side,0], 'dive':()=>[0,1], 'climb':()=>[0,-1],
    'a half-second tap':({side,since})=>[since<.5 ? -side : 0,0],
    'a late swerve':({away,side})=>[away<5.5 ? -side : 0,0], 'a late dive':({away})=>[0,away<5.5 ? 1 : 0], 'a late climb':({away})=>[0,away<5.5 ? -1 : 0]
  };
  for (const [name,play] of Object.entries(players)) for (let seed=1; seed<=15; seed+=2) assert.ok(!meet(seed,{play}).bitten,`${name}, ${seed}`);
});

test('it tries once, is slower than the slowest turtle, and then swims off with its mouth shut',()=>{
  assert.ok(hunting.speed<slowest);
  for (let seed=1; seed<=10; seed++) {
    const seen = [];
    let shut = 0;
    meet(seed,{play:({side})=>[-side,0],visit(m) {
      if (m.hunt && seen.at(-1)!==m.hunt) seen.push(m.hunt);
      shut = m.hunt==='done' ? m.bite : 1;
    }});
    assert.ok(seen.filter(s=>s==='after').length<2,`${seen}`);
    if (seen.length) assert.ok(seen.at(-1)==='done' && shut<.01,`${seed} ${seen} ${shut}`);
  }
});

test('a tiger shark, one in a race and one that meets a turtle short of oxygen or near divers go straight past',()=>{
  const near = {x:0,z:0,depth:0};
  for (const options of [{breed:'tiger'},{air:{...full,level:hunting.air-1}},{air:{...full,warning:'low'}},{air:{...full,breathing:true}},
    {divers:()=>[near],visit:m=>Object.assign(near,{x:m.x+3,z:m.z,depth:m.depth})}]) for (let seed=1; seed<=6; seed++) {
    assert.equal(meet(seed,options).since,undefined);
  }
  let raced = 0;
  for (let seed=1; seed<=30; seed++) {
    const next = randomSource(seed), heading = next()*6.28, e = new Encounters(seed);
    const body = {...swimmer(),x:1200*next()-600,z:-250-1000*next(),depth:8,heading,yaw:heading,speed:pace.speed,agile:pace.turn};
    if (!e.enter('shark',body,full,[],danger.notice)) continue;
    e.current.breed = e.current.members[0].breed = 'white';
    raced++;
    for (let i=0; i<steps(6) && e.current; i++) {
      advance(body,0,0,step);
      if (e.advance(body,full)) break;
      assert.ok(!e.current?.members[0].hunt);
    }
  }
  assert.ok(raced>5);
});

test('the warning says what to do from the moment it turns until it has missed, and the danger music gets nearer and louder',()=>{
  let said = 0, most = 0;
  const {threat} = meet(3,{play:({away,side})=>[away<5.5 ? -side : 0,0],visit(m,{threat}) {
    assert.equal(threat.alarm,attacking(m) && threat.target ? words.bite : '');
    if (threat.alarm) { said += step; most = Math.max(most,threat.biting); }
    if (m.hunt==='after') assert.ok(threat.target===m);
    if (m.hunt) assert.equal(threat.words,'');
    else if (threat.words) assert.equal(threat.words,words.white);
  }});
  assert.ok(said>2 && most>.95);
  assert.equal(threat.alarm,'');
});
