import assert from 'node:assert/strict';
import test from 'node:test';
import { arms, breath, breathing, greet, hand, lookAt } from '../divers.js';
import { Meeting, meeting, nose, questions } from '../meeting.js';
import { nudge, parts, person } from '../nudge.js';
import { advance, from, step, swimmer } from '../swim.js';

const open = {x:80, z:-420, depth:7}; // Deep water with nothing in the way.
const calm = {quiet:true, urgent:false, air:80};
const sign = (n,least)=>Math.abs(n)>least ? Math.sign(n) : 0;
const toHand = (m,b)=>{
  if (m.state!=='greeting') return [0,0];
  const r = from(b,m.hand);
  return [sign(Math.atan2(r.side,r.ahead),.08),sign(r.down,.2)];
};
// Plays one meeting with a turtle steered by `steer`, and calls `each` after every step.
function play({seed=1, turn=0, speed=3.8, steer=toHand, now=()=>calm, each=()=>{}, until=m=>m.state==='leaving' && m.age>5, most=80}={}) {
  const m = new Meeting(seed,true,turn), b = Object.assign(swimmer(),open), log = [];
  for (let time=0; time<most && !until(m,b); time+=step) {
    b.speed = m.pace(speed);
    const keys = steer(m,b);
    advance(b,...keys,step);
    nudge(b,m.people.filter(p=>Math.hypot(p.x-b.x,p.z-b.z)<4).flatMap(p=>parts('person',p,person)),false,step);
    m.advance(b,now(m,b));
    if (log.at(-1)?.state!==m.state) log.push({state:m.state,at:time});
    each(m,b,time,keys);
  }
  return {m,b,log,states:log.map(l=>l.state).join(' ').trim()};
}
const whole = 'coming greeting nuzzling together goodbye leaving';

test('a turtle that swims to the hand gets the whole meeting, and has time to enjoy it', () => {
  for (let seed=1; seed<9; seed++) {
    const {m,log,states} = play({seed});
    assert.equal(states,whole);
    assert.ok(m.met);
    const long = log.at(-1).at-log.find(l=>l.state==='greeting').at;
    assert.ok(long>15 && long<24,`${long.toFixed(1)} s`);
  }
});

test('the hand is never in the way of a turtle that swims straight on', () => {
  for (const speed of [2.8,3.4,3.8,4.4,5]) for (let seed=1; seed<7; seed++) {
    let nearest = Infinity;
    const {m,states} = play({seed,speed,steer:()=>[0,0],each:(m,b)=>{
      if (m.on) for (const p of m.people) nearest = Math.min(nearest,from(b,p).away);
    }});
    assert.equal(states,'coming greeting goodbye leaving');
    assert.ok(!m.met && nearest>.9,`${nearest.toFixed(2)} m`);
  }
});

test('nobody swims towards the turtle or after it, and the hand keeps still', () => {
  const ways = {yes:toHand, no:m=>[m.state==='greeting' && m.age>1 ? -1 : 0,0],
    away:(m,b)=>m.state==='nuzzling' && m.age>2 ? [1,0] : toHand(m,b),
    back:(m,b)=>m.state==='goodbye' || m.state==='leaving' ? [1,0] : toHand(m,b)};
  for (const [name,steer] of Object.entries(ways)) for (let seed=1; seed<5; seed++) {
    let last = [], held;
    const most = {};
    play({seed,steer,each:(m,b)=>{
      for (const [i,p] of m.people.entries()) {
        const was = last[i];
        if (was && was.p===p && m.age>.05) {
          const move = [(p.x-was.x)/step,(p.z-was.z)/step], to = [b.x-p.x,b.z-p.z], away = Math.hypot(...to);
          const towards = (move[0]*to[0]+move[1]*to[1])/away;
          const swam = m.state==='together' || m.state==='goodbye' && m.met;
          if (!['coming','leaving'].includes(m.state) && !swam) most[m.state] = Math.max(most[m.state] ?? -1,towards);
        }
        // They leave on one course, wherever the turtle goes.
        if (m.state==='leaving' && was?.leaving!==undefined) assert.equal(p.to.yaw,was.leaving);
        last[i] = {p,x:p.x,z:p.z,leaving:m.state==='leaving' && p.leaving ? p.to.yaw : undefined};
      }
      if (m.state==='nuzzling') {
        held ??= m.hand;
        assert.ok(Math.hypot(m.hand.x-held.x,m.hand.z-held.z,m.hand.depth-held.depth)<.12);
      } else held = undefined;
    }});
    for (const [state,towards] of Object.entries(most)) assert.ok(towards<.005,`${name} ${state} ${towards.toFixed(3)}`);
  }
});

test('the course for swimming together is set once, and is where the turtle was going', () => {
  let course;
  play({steer:(m,b)=>m.state==='together' && m.age>1 && m.age<1.4 ? [1,0] : toHand(m,b),each:(m,b)=>{
    if (m.state!=='together') return;
    course ??= b.heading;
    if (m.age<3) return;
    for (const p of m.people) assert.ok(Math.abs(Math.abs(p.to.yaw-course)-.6)<.01);
  }});
  assert.notEqual(course,undefined);
});

test('the steering and the climb are the player’s own all the way through', () => {
  const keys = time=>[Math.sin(time*.9)>.6 ? 1 : Math.sin(time*.9)<-.6 ? -1 : 0,Math.sin(time*.5)>.8 ? 1 : 0];
  const m = new Meeting(2,true), b = Object.assign(swimmer(),open), alone = Object.assign(swimmer(),open);
  let slowed = false;
  for (let time=0; time<50; time+=step) {
    // To the hand, then as busy as a child's thumbs.
    const press = m.state==='greeting' ? toHand(m,b) : m.on ? keys(time) : [0,0];
    b.speed = m.pace(3.8);
    alone.speed = 3.8;
    advance(b,...press,step);
    advance(alone,...press,step);
    m.advance(b,calm);
    slowed ||= b.speed<3;
    assert.ok(Math.abs(b.heading-alone.heading)<1e-9 && Math.abs(b.depth-alone.depth)<1e-9);
  }
  assert.ok(slowed);
});

test('turning away gives the turtle its speed back, and ends it with a goodbye', () => {
  let back;
  const {states} = play({steer:(m,b)=>m.state==='nuzzling' && m.age>2 ? [1,0] : m.state==='goodbye' ? [1,0] : toHand(m,b),each:(m,b)=>{
    if (m.state==='goodbye' && m.age>1.5) back ??= b.speed;
  }});
  assert.equal(states,'coming greeting nuzzling goodbye leaving');
  assert.ok(back>3.4,`${back}`);
});

test('low oxygen ends any part of it at once, and the turtle can swim again within half a second', () => {
  for (const state of ['coming','greeting','nuzzling','together','goodbye']) {
    let urgent = false, since = 0;
    const {states} = play({now:m=>({...calm,urgent}),each:(m,b)=>{
      if (urgent) {
        since += step;
        assert.equal(m.on || m.busy,false);
        assert.equal(m.words,'');
        if (since>.5) assert.ok(b.speed>3,`${state} ${b.speed}`);
        if (since>1) assert.ok(m.nuzzle<.01 && m.wave<.01);
      } else if (m.state===state && m.age>1.2) urgent = true;
    }});
    assert.ok(states.endsWith(`${state} leaving`),states);
  }
});

test('they only set out when nothing else is happening, there’s plenty of oxygen and there’s room', () => {
  const never = now=>assert.equal(play({now:()=>({...calm,...now}),steer:()=>[0,0],most:40}).states,'');
  never({quiet:false});
  never({urgent:true});
  never({air:meeting.air[0]-1});
  // Something that turns up while they're on their way isn't interrupted by them.
  const {states} = play({now:m=>({...calm,quiet:m.state!=='coming'}),steer:()=>[0,0]});
  assert.equal(states,'coming leaving');
  // Close to the beach the water is too shallow.
  const m = new Meeting(1,true), b = Object.assign(swimmer(),{x:0,z:-20,depth:3,heading:Math.PI/2,yaw:Math.PI/2});
  for (let time=0; time<20; time+=step) m.advance(b,calm);
  assert.equal(m.state,'');
});

test('there’s only one meeting in a dive, whatever the turtle says to it', () => {
  for (const steer of [toHand,()=>[0,0]]) {
    let greeted = 0, was = '';
    play({steer,until:()=>false,most:240,each:m=>{ greeted += m.state==='greeting' && was!=='greeting'; was = m.state; }});
    assert.equal(greeted,1);
  }
});

test('the funny question is first, then they take turns, and a yes or a no clears it', () => {
  for (const turn of [0,1,2]) {
    const said = new Set();
    play({turn,each:m=>{ if (m.words) said.add(m.words); assert.equal(!!m.words,m.state==='greeting'); }});
    assert.deepEqual([...said],[questions[turn%2]]);
  }
  assert.match(questions[0],/weird/);
});

test('the turtle’s nose reaches the hand, everything eases, and the diver isn’t bumped', () => {
  let last, closest = 9;
  play({each:(m,b)=>{
    if (m.state==='nuzzling' && m.age>1) {
      const tip = {x:b.x+nose*Math.sin(b.heading)+m.lean[0]*m.nuzzle,z:b.z-nose*Math.cos(b.heading)+m.lean[2]*m.nuzzle,depth:b.depth-m.lean[1]*m.nuzzle};
      closest = Math.min(closest,Math.hypot(tip.x-m.hand.x,tip.z-m.hand.z,tip.depth-m.hand.depth));
      const near = m.people.flatMap(p=>parts('person',p,person)), met = nudge({...b},near,false,step);
      assert.ok(!(met?.press>.5));
    }
    const now = [m.nuzzle,m.wave,m.close,m.toward,...m.lean];
    if (last) for (const [i,n] of now.entries()) assert.ok(Math.abs(n-last[i])<.12,`${m.state} ${i} ${n-last[i]}`);
    last = now;
  }});
  assert.ok(closest<.12,`${closest.toFixed(2)} m`);
});

test('an open hand is where the meeting says it is, level or leaning back', () => {
  for (const pitch of [0,.3]) for (const side of [-1,1]) {
    const {wrist,point} = arms.reach({pitch,hand:side,hold:1,wave:0},side,0), sin = Math.sin(pitch), cos = Math.cos(pitch);
    const at = wrist.map((n,k)=>n+point[k]*arms.palm), up = at[1]*cos-at[2]*sin, ahead = -(at[2]*cos+at[1]*sin);
    assert.ok(Math.hypot(at[0]-side*hand.side,up+hand.down,ahead-hand.ahead)<.05,`${at}`);
  }
});

test('arms never stretch, whatever they’re doing', () => {
  for (let time=0; time<4; time+=.1) for (const [hold,wave] of [[0,0],[1,0],[0,1],[.5,.5],[.3,0]]) {
    const {shoulder,elbow,wrist} = arms.reach({pitch:.2,hand:1,hold,wave},1,time), long = (a,b)=>Math.hypot(...a.map((n,k)=>n-b[k]));
    assert.ok(Math.abs(long(shoulder,elbow)-arms.upper)<.001 && Math.abs(long(elbow,wrist)-arms.lower)<.001);
  }
});

test('divers who are swimming past look, smile and wave at a turtle in front of them, and only then', () => {
  const p = {x:0,z:0,depth:6,yaw:0}, at = (x,z)=>greet(p,{x,z,depth:6},0);
  assert.deepEqual([at(0,-5).look,at(0,-5).wave,at(0,-5).smile],[1,1,1]);
  assert.equal(at(0,-30).look,0);
  assert.equal(at(0,-11).wave,0);
  assert.equal(at(0,5).look,0);
  assert.equal(at(0,-5).hold,0);
  // The head turns to the right side, and not too far for a neck.
  assert.ok(lookAt({...p,look:1},{x:3,z:-3,depth:6})[0]>.7);
  assert.ok(Math.abs(lookAt({...p,look:1},{x:-1,z:9,depth:6})[0])<1.3);
});

test('the two of a pair breathe in turn', () => {
  const out = own=>{ for (let time=0; time<breath.every; time+=.01) if (breathing({own},time)>=breath.out) return time; };
  assert.ok(breath.out+breath.lasts<breath.every);
  assert.ok(Math.abs(out(0)-out(1))>breath.lasts);
});
