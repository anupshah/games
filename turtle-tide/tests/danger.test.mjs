import assert from 'node:assert/strict';
import test from 'node:test';
import { capacity } from '../air.js';
import { Danger, warning, words } from '../danger.js';
import { animals, Encounters, pacing } from '../encounters.js';
import { fastest, slowest } from '../energy.js';
import { randomSource } from '../outcrops.js';
import { danger, pace } from '../race.js';
import { reading, timing } from '../reading.js';
import { advance, step } from '../swim.js';

const kinds = pacing.kinds, full = {level:capacity, breathing:false}, fresh = {jellyfish:0, shark:0};
const steps = seconds => Math.round(seconds/step);
function random(seed) {
  const next = randomSource(seed*7919+13);
  for (let i=0; i<5; i++) next();
  return next;
}
const copy = group => ({...group, members:group.members.map(m=>({...m}))});

// One animal on its way somewhere out in the ocean, with a turtle swimming
// straight on. At a race's speed it comes in as it does in a race.
function situation(kind,speed,seed) {
  const next = random(seed+kinds.indexOf(kind)*1000), racing = speed===pace.speed && kind===danger.kind;
  for (let tries=0; tries<300; tries++) {
    const heading = next()*6.28, body = {x:1200*next()-600,z:-170-1400*next(),depth:2+26*next(),heading,yaw:heading,
      speed,agile:racing ? pace.turn : 1,turn:0,avoid:0,push:0,pitch:0};
    const e = new Encounters(seed,racing ? undefined : kind);
    if (racing ? !e.enter(kind,body,full,[],danger.notice) : !(e.current = e.plan(kind,body,seed%2 ? 1 : -1))) continue;
    return {e,body};
  }
}
// Swim straight on, and note when it warned and when it touched.
function straight(kind,speed,seed,visit = () => {}) {
  const {e,body} = situation(kind,speed,seed), threat = new Danger();
  let warned, touched;
  for (let i=0; i<steps(34) && e.current && touched===undefined; i++) {
    advance(body,0,0,step);
    if (e.advance(body,full)) touched = i*step;
    threat.advance(body,e.current,fresh);
    if (warned===undefined && threat.target) warned = {time:i*step,distance:threat.target.distance,visible:threat.target.visible,words:threat.words,
      body:{...body},group:copy(e.current)};
    visit(threat,e,body);
  }
  return {warned,touched};
}

test('a shark and a jellyfish warn in time to read the words and steer away, at any energy and in a race', t => {
  for (const kind of ['jellyfish','shark']) for (const speed of kind===danger.kind ? [slowest,fastest,pace.speed] : [slowest,fastest]) {
    let least = Infinity, far = Infinity, spare = Infinity, touches = 0, fewest = 8;
    for (let seed=1; seed<=40; seed++) {
      const {warned,touched} = straight(kind,speed,seed);
      if (touched===undefined) continue;
      touches++;
      assert.ok(warned?.visible, `${kind} at ${speed} m/s, seed ${seed}`);
      least = Math.min(least,touched-warned.time);
      far = Math.min(far,warned.distance);
      const read = reading(warned.words)+timing.arrive;
      spare = Math.min(spare,touched-warned.time-read);
      // Read every word first, then hold one key for just over a second.
      let working = 0;
      for (const h of [-1,0,1]) for (const v of [-1,0,1]) {
        if (!h && !v) continue;
        const e = new Encounters(1), body = {...warned.body};
        e.current = copy(warned.group);
        let safe = true;
        for (let i=0; i<steps(12) && e.current && safe; i++) {
          const held = i*step>=read && i*step<read+1.2;
          advance(body,held ? h : 0,held ? v : 0,step);
          safe = !e.advance(body,full);
        }
        working += safe;
      }
      fewest = Math.min(fewest,working);
    }
    t.diagnostic(`${kind} at ${speed} m/s: ${touches} touches, warned at least ${least.toFixed(2)} s and ${far.toFixed(1)} m before, `
      +`${spare.toFixed(2)} s left after reading, ${fewest} of 8 moves still avoid it then`);
    assert.ok(touches>=15);
    assert.ok(least>=(speed===pace.speed ? 3.4 : 4.6));
    assert.ok(spare>=1.5 && fewest>=6);
  }
});

test('a shark is heard coming a few seconds before it warns, and a jellyfish or a race’s shark never is', t => {
  for (const speed of [slowest,fastest]) {
    const waits = [], heard = [];
    for (let seed=1; seed<=20; seed++) {
      let came, time = 0, was = 0;
      const {warned} = straight('shark',speed,seed,(threat,e) => {
        time += step;
        if (threat.coming) {
          if (came===undefined) heard.push(e.current.members[0].distance);
          came ??= time;
        }
        assert.ok(Math.abs(threat.coming-was)<.05);
        was = threat.coming;
      });
      if (warned) waits.push(warned.time-came);
    }
    t.diagnostic(`at ${speed} m/s: ${Math.min(...waits).toFixed(1)} to ${Math.max(...waits).toFixed(1)} s before`);
    assert.ok(waits.length>15 && Math.min(...waits)>(speed===slowest ? 6 : 3) && Math.max(...waits)<8);
    assert.ok(Math.min(...heard)>50, 'from as far off as one comes');
  }
  for (const [kind,speed] of [['jellyfish',slowest],['shark',pace.speed]]) for (let seed=1; seed<=10; seed++) straight(kind,speed,seed,threat => assert.equal(threat.coming,0));
});

test('whales and dolphins never warn, at any speed', () => {
  for (const kind of ['dolphin','whale']) for (const speed of [slowest,fastest,pace.speed]) for (let seed=1; seed<=12; seed++) {
    const {warned,touched} = straight(kind,speed,seed,threat=>assert.deepEqual([threat.near,threat.kind,threat.words],[0,'','']));
    assert.deepEqual([warned,touched],[undefined,undefined]);
  }
});

test('one value rises smoothly to 1 as the danger closes in, says what it is, and falls back to 0', () => {
  for (const kind of ['jellyfish','shark']) for (const speed of [slowest,fastest]) for (let seed=1; seed<=12; seed++) {
    let last = 0, top = 0, from;
    const {touched} = straight(kind,speed,seed,(threat,e)=>{
      assert.ok(threat.near>=0 && threat.near<=1 && Math.abs(threat.near-last)<.04);
      assert.equal(threat.kind==='',threat.near===0 && !threat.target);
      if (threat.kind) assert.equal(threat.kind,kind);
      if (threat.target) from ??= threat.near;
      last = threat.near;
      top = Math.max(top,last);
    });
    if (touched!==undefined) assert.ok(from<.05 && top>.8, `${kind} seed ${seed}: ${from} to ${top}`);
  }
  // It clears in a few seconds once the group has gone.
  const threat = new Danger(), body = {x:0,z:0,heading:0,speed:fastest};
  const group = {kind:'shark',members:[{x:0,z:-1,distance:1,visible:true}]};
  for (let i=0; i<steps(2); i++) threat.advance(body,group,fresh);
  assert.ok(threat.near>.99);
  let i = 0;
  for (; threat.near && i<steps(8); i++) threat.advance(body,null,fresh);
  assert.ok(i*step>1 && i*step<5);
  assert.equal(threat.kind,'');
});

// A shark at a set distance and place, without the rest of the ocean.
const alone = (x,z,visible = true) => ({kind:'shark',members:[{x,z,distance:Math.hypot(x,z),visible}]});
const body = {x:0,z:0,heading:0,speed:slowest};

test('it stays quiet about an animal that is far off, out of view or already passed', () => {
  for (const [group,expected] of [[alone(0,-60),false],[alone(0,-20),true],[alone(0,-20,false),false],[alone(0,-10,false),true],
    [alone(5,1),true],[alone(5,2),false],[null,false]]) {
    const threat = new Danger();
    threat.advance(body,group,fresh);
    assert.equal(!!threat.target,expected,JSON.stringify(group));
  }
  // It carries on for a moment when the animal goes behind something.
  const threat = new Danger(), group = alone(0,-20), [m] = group.members;
  threat.advance(body,group,fresh);
  m.visible = false;
  for (let i=0; i<steps(warning.grace-.05); i++) threat.advance(body,group,fresh);
  assert.ok(threat.target);
  for (let i=0; i<steps(.1); i++) threat.advance(body,group,fresh);
  assert.equal(threat.target,null);
});

test('a turtle on its way up is told sooner about an animal above it, that it could reach before it sees it', () => {
  const above = (x,z,depth) => ({kind:'jellyfish',members:[{x,z,depth,distance:Math.hypot(x,z,20-depth),visible:false}]});
  // Nothing on the screen yet, about 20 metres away, for a turtle that climbs at 7 metres a second.
  const hears = (group,climb) => {
    const threat = new Danger(), up = {...body,depth:20};
    for (let i=0; i<steps(.8); i++) {
      up.depth = 20+climb*(steps(.8)-i)*step;
      threat.advance(up,group,fresh);
    }
    return !!threat.target;
  };
  assert.ok(hears(above(0,-12,4),7));
  assert.ok(!hears(above(0,-12,4),0));
  assert.ok(!hears(above(0,-12,35),7)); // Below it,
  assert.ok(!hears(above(14,-8,8),7)); // and off to the side.
});

test('it points at the nearest jellyfish of a group, and changes only for one that is clearly nearer', () => {
  const [a,b] = [{x:-2,z:-15,distance:15,visible:true},{x:3,z:-16,distance:16,visible:true}], group = {kind:'jellyfish',members:[b,a]};
  const threat = new Danger();
  threat.advance(body,group,fresh);
  assert.equal(threat.target,a);
  assert.equal(threat.words,words.bunch);
  b.distance = 13;
  threat.advance(body,group,fresh);
  assert.equal(threat.target,a);
  b.distance = 11.5;
  threat.advance(body,group,fresh);
  assert.equal(threat.target,b);
});

test('each kind is explained in words the first few times, and by the sign alone after that', () => {
  for (const [learnt,expected] of [[0,words.shark],[warning.lessons-1,words.shark],[warning.lessons,''],[warning.lessons+4,'']]) {
    const threat = new Danger();
    threat.advance(body,alone(0,-20),{jellyfish:0,shark:learnt});
    assert.ok(threat.target);
    assert.equal(threat.words,expected);
  }
  // The words for one meeting stay the same when it's counted halfway through.
  const threat = new Danger(), group = alone(0,-20), learnt = {jellyfish:0,shark:warning.lessons-1};
  threat.advance(body,group,learnt);
  learnt.shark++;
  threat.advance(body,group,learnt);
  assert.equal(threat.words,words.shark);
  const race = new Danger();
  race.advance(body,{...alone(0,-20),racing:true},fresh);
  assert.equal(race.words,words.race);
});

test('the words are short, say what to do, and suit every way of steering', () => {
  for (const text of Object.values(words)) {
    assert.ok(text.split(/\s+/).length<=7, text);
    assert.doesNotMatch(text,/key|arrow|finger|tilt|drag|tap|left|right|die|kill|\beat|attack/i);
    if (![words.race,words.white].includes(text)) assert.match(text,/Swim around|Swerve away/);
  }
  assert.ok(Object.keys(animals).filter(kind=>animals[kind].danger).every(kind=>words[kind]));
});

test('in a wall of jellyfish it warns about one that is close, without the words for a single one', () => {
  const body = {x:0,z:-500,depth:8,heading:0,yaw:0,speed:4}, one = distance => ({x:0,z:-500-distance,depth:8,distance,visible:true});
  const members = [], group = {kind:'jellyfish',crowd:true,members}, threat = new Danger();
  for (let i=0; i<steps(1); i++) threat.advance(body,group,fresh);
  assert.ok(!threat.target && !threat.near);
  members.push(one(warning.crowd+2));
  threat.advance(body,group,fresh);
  assert.ok(!threat.target);
  members[0] = one(4);
  for (let i=0; i<steps(1); i++) threat.advance(body,group,fresh);
  assert.ok(threat.target === members[0] && threat.near>.3 && threat.words === '');
  members.length = 0;
  for (let i=0; i<steps(4); i++) threat.advance(body,group,fresh);
  assert.ok(!threat.target && threat.near<.05);
});
