import assert from 'node:assert/strict';
import test from 'node:test';
import { ease } from '../turtle/catching.js';
import { beats, bend, body as bottlenose, sway } from '../life/dolphin.js';
import { Encounters, inView, shell } from '../life/encounters.js';
import { fastest, slowest } from '../turtle/energy.js';
import { motion } from '../turtle/motion.js';
import { nudge, parts } from '../turtle/nudge.js';
import { randomSource } from '../sea/outcrops.js';
import { Pod, most, podding } from '../life/pod.js';
import { advance, bottom, from, rocksAround, step, swimmer } from '../turtle/swim.js';

const open = {x:-40, z:-290, depth:4}, reef = {x:45, z:-150, depth:4}, places = [open,{x:80,z:-420,depth:4},reef];
const free = {quiet:true, air:90}, seeds = [1,2,3,6,7,8,17,25]; // From both sides.
const none = ()=>[0,0];
// A child who chases about: a new choice every half second or so.
function wander(seed) {
  const next = randomSource(seed*77+5);
  let until = 0, keys = [0,0];
  return (p,b,t)=>{
    if (t>=until) {
      until = t+.3+.7*next();
      keys = [0,0].map(()=>next()<.6 ? 0 : next()<.5 ? -1 : 1);
    }
    return keys;
  };
}
const hold = depth=>(p,b)=>[0,Math.abs(b.depth-depth)<.3 ? 0 : b.depth<depth ? 1 : -1];
// Plays one visit, and calls `each` after every step until the pod has gone.
function visit({seed=1, at=open, speed=3.8, steer=none, now=()=>free, each=()=>{}, touch=true, time:long=60}={}) {
  const p = new Pod(seed,true), b = Object.assign(swimmer(),at,{speed}), log = [], heard = [];
  let last = '';
  for (let t=0; t<long; t+=step) {
    const [h,v] = steer(p,b,t);
    advance(b,h,ease(b,v,false,step),step);
    if (touch) nudge(b,p.members.filter(m=>m.distance<4 && m.depth>0).flatMap(m=>parts('dolphin',m)),false,step);
    p.advance(b,{...free,...now(p,b)},(event,m)=>heard.push({event,m,t,depth:m.level}));
    if (p.state!==last) log.push({state:p.state,at:t,many:p.members.length});
    last = p.state;
    if (each(p,b,t)===false || log.length && !p.state) break;
  }
  return {p,b,log,heard,states:log.map(l=>l.state).join(' ').trim(), lasted:state=>{
    const i = log.findIndex(l=>l.state===state);
    return i<0 ? 0 : (log[i+1]?.at ?? long)-log[i].at;
  }};
}

test('a big pod races in from one side, plays for about 20 seconds and races off out of sight', ()=>{
  const sides = new Set();
  for (const [n,seed] of seeds.entries()) {
    const speed = n%2 ? fastest : slowest;
    let came = 0, went = 0, first;
    const seen = visit({seed,speed,each:(p,b)=>{
      if (p.state && !first) {
        first = p.members.map(m=>from(b,m));
        for (const m of p.members) assert.ok(!inView(b,m.x,m.depth,m.z),'one appeared in view');
      }
      const quick = Math.max(...p.members.map(m=>m.speed));
      if (p.state==='coming') came = Math.max(came,quick);
      if (p.state==='leaving') went = Math.max(went,quick);
    }});
    assert.equal(seen.states,'coming playing leaving');
    assert.ok(seen.log[0].many>=8 && seen.log[0].many<=most,`${seen.log[0].many}`);
    assert.ok(first.every(f=>Math.sign(f.side)===seen.p.side && f.away>30),'they came from one side');
    sides.add(seen.p.side);
    assert.ok(came>9 && came<11 && went>9 && went<11,`${came} ${went}`);
    assert.ok(seen.lasted('coming')<7.1 && Math.abs(seen.lasted('playing')-podding.plays)<.1 && seen.lasted('leaving')<12,JSON.stringify(seen.log));
  }
  assert.equal(sides.size,2);
});

test('they stay close and in view while the turtle swims on, weaves about, climbs or dives', ()=>{
  for (const [name,least,steer] of [['straight',.7,()=>none],['weaving',.35,wander],['climbing',.6,()=>(p,b)=>p.state==='playing' ? hold(1.5)(p,b) : [0,0]],['diving',.35,()=>(p,b)=>p.state==='playing' && p.age>3 ? [0,b.depth<20 ? 1 : 0] : [0,0]]]) {
    let shown = 0, all = 0, near = 0;
    let n = 0;
    for (const seed of seeds) visit({seed,steer:steer(seed),each:(p,b)=>{
      if (p.state==='leaving') return false;
      if (p.state!=='playing' || p.age<2 || n++%12) return;
      all += p.members.length;
      near += p.members.filter(m=>m.distance<22).length;
      shown += p.members.filter(m=>inView(b,m.x,m.depth,m.z)).length;
    }});
    assert.ok(near/all>.97,`${name}: ${near/all} near`);
    assert.ok(shown/all>least,`${name}: ${shown/all} in view`);
  }
});

test('the steering is the player’s own: swimming on is untouched, and chasing about is hardly nudged', ()=>{
  let pushed = 0, time = 0;
  for (const seed of seeds.filter((_,n)=>n%2===0)) {
    const alone = Object.assign(swimmer(),open,{speed:3.8}), {b} = visit({seed,each:()=>{ advance(alone,0,0,step); }});
    for (const key of ['x','z','depth','heading','speed']) assert.equal(b[key],alone[key]);
    const steer = wander(seed), next = Object.assign(swimmer(),open,{speed:3.8}), ways = wander(seed);
    let off = 0;
    visit({seed,steer,each:(p,b,t)=>{
      const [h,v] = ways(p,b,t);
      advance(next,h,ease(next,v,false,step),step);
      const now = b.heading-next.heading;
      pushed += Math.abs(now-off);
      off = now;
      time += step;
    }});
  }
  assert.ok(pushed/time<.02,`${pushed/time} radians a second`);
});

test('the way up to air stays open, at any point of a visit', ()=>{
  const climb = (seed,at,pod)=>{
    let start, top;
    visit({seed,at:{...open,depth:12},each:(p,b,t)=>{
      if (p.state==='playing' && p.age>=at) start ??= t;
      if (start!==undefined && b.depth<.3) { top = t; return false; }
    },steer:()=>[0,start===undefined ? 0 : -1],touch:pod,now:()=>({urgent:start!==undefined})});
    return top-start;
  };
  const alone = climb(1,.5,false);
  for (const [n,seed] of seeds.slice(1,6).entries()) for (const at of [.5,4,6,9,12,15,18].filter((_,k)=>(n+k)%2===0)) {
    const beside = climb(seed,at,true);
    assert.ok(beside<alone+.1,`${seed} at ${at}: ${beside} and not ${alone}`);
  }
});

test('they stay out of rocks and the sea floor, and out from between the turtle and the camera', ()=>{
  let between = 0, time = 0;
  for (const at of places) for (const seed of seeds.slice(0,5)) {
    let n = 0;
    visit({seed,at,steer:wander(seed),each:(p,b)=>{
      if (n++%12) return;
      time += .1;
      const rocks = rocksAround(b,45);
      for (const m of p.members) {
        assert.ok(m.depth<bottom(m.x,m.z)-.2,'one is in the sand');
        if (m.distance<30) for (const rock of rocks) assert.ok(Math.hypot(m.x-rock.x,m.z-rock.z)>rock.radius+.4,`one is in a rock at ${m.x} ${m.z}`);
        const f = from(b,m);
        if (f.ahead<-.8 && f.ahead>-3.4 && Math.abs(f.side)<.7 && Math.abs(f.down+.5)<.9) between += .1;
      }
    }});
  }
  assert.ok(between/time<.01,`${between} of ${time} seconds`);
});

test('each has its own rhythm, and nothing about one ever jumps', ()=>{
  for (const seed of seeds.slice(0,4)) {
    const last = new Map();
    let together = 0, n = 0;
    visit({seed,steer:wander(seed),each:p=>{
      for (const m of p.members) {
        const was = last.get(m), now = {x:m.x,z:m.z,depth:m.depth,yaw:m.yaw,pitch:m.pitch,roll:m.roll,curve:m.curve,arch:m.arch,beat:m.beat,effort:m.effort,flipper:m.flipper,wag:m.wag};
        for (const [key,value] of Object.entries(now)) assert.ok(Number.isFinite(value),key);
        if (was) {
          assert.ok(Math.hypot(now.x-was.x,now.z-was.z,now.depth-was.depth)<16*step,'it moved too far');
          for (const [key,limit] of [['yaw',9],['pitch',12],['curve',5],['arch',12],['beat',34],['effort',5],['flipper',9]]) assert.ok(Math.abs(now[key]-was[key])<limit*step,`${key} ${Math.abs(now[key]-was[key])/step}`);
        }
        last.set(m,now);
      }
      if (p.state==='playing') {
        n++;
        together += Math.hypot(...['sin','cos'].map(f=>p.members.reduce((sum,m)=>sum+Math[f](m.beat),0)))/p.members.length;
      }
    }});
    // 1 would be all in step. A dozen beating at random come to about .3.
    assert.ok(together/n<.5,`${together/n}`);
  }
});

test('they leap, breathe, roll, cross and wave, and a leap starts and ends at the surface', ()=>{
  const done = new Set();
  let leaps = 0;
  for (const seed of seeds) {
    const {heard} = visit({seed,steer:hold(3),each:p=>{ for (const m of p.members) if (m.act) done.add(m.act.kind); }});
    leaps += heard.filter(h=>h.event==='splash').length;
    for (const h of heard) assert.ok(h.depth<.5 && h.depth>-.2,`${h.event} at ${h.depth}`);
    assert.ok(heard.some(h=>h.event==='breath'));
  }
  assert.deepEqual([...done].sort(),['bob','breathe','cross','gaze','leap','roll','wave']);
  assert.ok(leaps/seeds.length>=2,`${leaps/seeds.length} leaps a visit`);
  // On a wide screen it's further ahead, or it would go off the top.
  for (const [narrow,depth,high] of [[0,3,20],[0,5,20],[1,3,24],[1,7,40]]) for (const seed of [seeds[0],seeds[2]]) visit({seed,at:{...open,depth},steer:hold(depth),now:()=>({narrow}),each:(p,b)=>{
    for (const m of p.members) if (p.state==='playing' && m.act?.out===undefined && m.act?.flying) {
      const f = from(b,m);
      assert.ok(Math.atan2(-f.down,f.ahead)*180/Math.PI<high,`${Math.atan2(-f.down,f.ahead)*180/Math.PI} degrees up at ${depth} m`);
    }
  }});
  // Deep down, nobody leaves the turtle to leap.
  for (const seed of seeds.slice(0,3)) visit({seed,at:{...open,depth:14},each:p=>{ for (const m of p.members) assert.notEqual(m.act?.kind,'leap'); }});
});

test('the turtle looks at the dolphin that waves, and waves the flipper on the side it’s on', ()=>{
  const flippers = new Set();
  for (const [n,seed] of seeds.entries()) for (const narrow of [0,1]) {
    const steer = (n+narrow)%2 ? wander : ()=>none;
    let waved = false, wrong = 0;
    visit({seed,steer:steer(seed),now:()=>({narrow}),each:(p,b)=>{
      if (p.wave<.5) return;
      const m = p.members.find(m=>m.act?.kind==='wave');
      if (!m) return;
      waved = true;
      flippers.add(p.flipper);
      assert.equal(Math.sign(p.gaze),p.flipper);
      const {side} = from(b,m,b.yaw);
      if (Math.sign(side)!==p.flipper) wrong += step;
      // It lifts the flipper that's away from the sea floor, on the side that faces up.
      if (m.act.age>1.8 && m.act.age<4) assert.equal(Math.sign(m.flipper),-m.act.way);
    }});
    assert.ok(waved || steer===wander,`seed ${seed} never waved`);
    assert.ok(wrong<.35,`${wrong} seconds on the wrong side`);
  }
  assert.equal(flippers.size,2);
});

test('the turtle’s body eases in and out of the wave without a jump', ()=>{
  for (const seed of seeds.slice(0,4)) {
    let last, lifted = 0;
    visit({seed,steer:wander(seed),each:(p,b,t)=>{
      const now = motion(b,.2,0,t,undefined,p);
      lifted = Math.max(lifted,now.wave);
      if (last && p.wave) for (const key of ['wave','headYaw','headPitch','roll']) assert.ok(Math.abs(now[key]-last[key])<9*step,`${key} ${Math.abs(now[key]-last[key])/step}`);
      last = p.wave ? now : undefined;
    }});
    assert.ok(lifted<=1);
  }
});

test('low oxygen, a breath, a danger, a race, a diver or a whale’s face ends it at once', ()=>{
  for (const stop of [{urgent:true},{other:true}]) for (const at of [2,10]) for (const seed of seeds) {
    let when, gone;
    const seen = visit({seed,now:p=>{
      if (p.state==='playing' && p.age>at) when ??= true;
      return when ? stop : {};
    },each:p=>{
      if (when && gone===undefined) gone = p.state;
    }});
    assert.equal(gone,'leaving');
    assert.ok(seen.lasted('leaving')<13,`${seen.lasted('leaving')}`);
    assert.ok(seen.p.wave<.01);
  }
});

test('turning right round ends it kindly, and turning after a fish doesn’t', ()=>{
  for (const seed of seeds) {
    const away = visit({seed,steer:p=>[p.state==='playing' && p.age>4 ? 1 : 0,0]});
    assert.equal(away.states,'coming playing leaving');
    assert.ok(away.lasted('playing')<9,`${away.lasted('playing')}`);
    const fish = visit({seed,steer:p=>[p.state==='playing' && p.age>4 && p.age<5.2 ? 1 : 0,0]});
    assert.ok(fish.lasted('playing')>podding.plays-.1,`${fish.lasted('playing')}`);
  }
});

test('they only set out when nothing else is happening, there’s plenty of oxygen and there’s room', ()=>{
  const none = {quiet:false}, comes = (now,at=open)=>!!visit({seed:3,at,now:()=>now,time:12}).log.length;
  assert.ok(comes({}));
  for (const now of [none,{urgent:true},{other:true},{air:podding.air-1}]) assert.ok(!comes(now),JSON.stringify(now));
  assert.ok(!comes({},{x:0,z:-30,depth:2}),'they came where the water is shallow');
});

test('a pod waits for its turn and a quiet moment, comes at once, and comes back later', ()=>{
  for (const [n,seed] of seeds.entries()) {
    const busy = n%2 ? {turn:false} : {quiet:false};
    const p = new Pod(seed), b = Object.assign(swimmer(),open);
    let first, back;
    for (let clock=0; clock<podding.first[1]+20; clock+=step) {
      p.advance(b,{...free,...busy});
      assert.equal(p.state,'');
      if (p.due) first ??= clock;
    }
    assert.ok(p.due && first>=podding.first[0]-1 && first<=podding.first[1]+1);
    for (let t=0; t<1; t+=step) p.advance(b,free);
    assert.equal(p.state,'coming');
    while (p.state) p.advance(b,free);
    for (back=0; !p.state && back<300; back+=step) p.advance(b,free);
    assert.ok(back>podding.again[0]-15 && back<podding.again[1]+5,`${back}`);
  }
});

test('a slower phone has six or seven, all of them round the turtle, with a calf by its mother', ()=>{
  for (const seed of seeds) {
    const seen = visit({seed,now:()=>({few:true}),each:p=>{
      if (p.state!=='playing' || p.age<3) return;
      const [mother,calf] = [p.members[2],p.members[3]];
      assert.ok(calf.scale<.6*mother.scale && Math.hypot(calf.x-mother.x,calf.z-mother.z,calf.depth-mother.depth)<2.2);
    }});
    assert.ok(seen.log[0].many===6 || seen.log[0].many===7);
  }
});

test('with reduced motion nobody rolls or crosses over', ()=>{
  for (const seed of seeds) visit({seed,now:()=>({calm:true}),each:p=>{
    for (const m of p.members) assert.ok(!['roll','cross'].includes(m.act?.kind));
  }});
});

test('a tail nudges where it’s drawn, all the way through a beat', ()=>{
  // The same sums as `sway` does on the graphics card, with its own numbers.
  const line = sway.split('\n').find(l=>l.includes('p.y +=')), call = new Function('p','beat','effort','sin','smoothstep',`${line.replace('p.y +=','return')}`);
  const smoothstep = (a,b,x)=>{ const t = Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t); };
  for (let beat=0; beat<7; beat+=.3) for (const ahead of [1.1,.7,.3,0,-.4,-.9,-1.22]) for (const effort of [.4,1]) for (const arch of [0,.3]) {
    const drawn = call({z:-ahead},beat,effort,Math.sin,smoothstep)+.5*arch*ahead*ahead;
    assert.ok(Math.abs(bend(ahead,beat,effort,arch)-drawn)<.001,`${ahead} at ${beat}`);
  }
  const [ahead,up,radius] = bottlenose.at(-1);
  for (const beat of [0,1.5,3,4.5]) {
    const m = {x:0,z:0,depth:10,yaw:0,pitch:0,roll:0,beat,effort:1,arch:0,curve:0,scale:1}, tail = parts('dolphin',m).at(-1);
    assert.ok(Math.abs(tail.depth-(10-up-bend(ahead,beat)))<.01);
    // A turtle just behind and above the tail is pushed away from it.
    const b = Object.assign(swimmer(),{x:.05,z:-ahead,depth:tail.depth-radius-shell+.05,heading:0,yaw:0}), before = b.depth;
    assert.ok(nudge(b,parts('dolphin',m),false,step).press>0);
    assert.ok(b.depth<before || b.x!==.05);
  }
  assert.ok(beats(9.6)>beats(3.4) && beats(20)<=3.5);
});

test('ordinary dives have the pod and not two or three dolphins that only cross', ()=>{
  const kinds = new Set();
  for (let seed=1; seed<=6; seed++) {
    const e = new Encounters(seed), b = Object.assign(swimmer(),open);
    e.pod = true;
    for (let t=0; t<240; t+=step) {
      advance(b,0,0,step);
      e.advance(b,{level:90});
      if (e.current) kinds.add(e.current.kind);
      if (b.z<-900) b.z = -290;
    }
  }
  assert.ok(kinds.size>1 && !kinds.has('dolphin'),[...kinds].join());
});

test('in a race a few of them come from behind on both sides, keep up with it, and never cut through the turtle as it turns', () => {
  for (const narrow of [0, 1]) for (let seed = 1; seed <= 8; seed++) {
    const pod = new Pod(seed), body = Object.assign(swimmer(), {x: -220, z: -580, depth: 4, heading: 2, yaw: 2, speed: 4, agile: 1.4});
    let beside = 0, steps = 0, ahead = 0;
    for (let t = 0; t < 33; t += step) {
      body.speed = Math.min(11, t < 3 ? 4 : 4+7*(t-3));
      advance(body, t > 12 && t < 13 ? .5 : 0, 0, step);
      pod.advance(body, {quiet: false, other: true, race: true, narrow});
      if (t < step) assert.ok(pod.members.length >= 4 && pod.members.every(m => from(body, m).ahead < -4));
      if (t < 7) continue;
      steps++;
      const at = pod.members.map(m => from(body, m));
      if (at.filter(p => p.away < 13).length >= 4) beside++;
      if (at.some(p => p.ahead > 2 && p.ahead < 14 && Math.abs(p.side) < 6)) ahead++;
      // The turtle is about a metre wide, so any nearer than this a dolphin would swim through it.
      for (const p of at) assert.ok(p.ahead < -2 || p.ahead > 6 || Math.hypot(p.side, p.down) > .75, JSON.stringify(p));
    }
    assert.ok(beside > .9*steps && ahead > .8*steps, `${beside/steps} ${ahead/steps}`);
    pod.advance(body, {quiet: false, other: true, race: false, narrow});
    assert.equal(pod.state, 'leaving');
    for (let t = 0; t < 14 && pod.state; t += step) {
      body.speed = Math.max(4, body.speed-4*step);
      advance(body, 0, 0, step);
      pod.advance(body, {quiet: false, other: false, narrow});
    }
    assert.equal(pod.state, '');
  }
});

test('racing dolphins go at once when the turtle needs air, and don’t come while it does', () => {
  const pod = new Pod(2), body = Object.assign(swimmer(), {x: -220, z: -580, depth: 12, heading: 2, yaw: 2, speed: 9});
  const go = more => { advance(body, 0, 0, step); pod.advance(body, {quiet: false, other: true, race: true, ...more}); };
  go({urgent: true});
  assert.equal(pod.state, '');
  for (let t = 0; t < 8; t += step) go();
  assert.equal(pod.state, 'racing');
  go({urgent: true});
  assert.equal(pod.state, 'leaving');
});

test('they take turns to leap', ()=>{
  let again = 0, leaps = 0;
  for (const seed of seeds) {
    const leapt = new Map(), was = new Map();
    visit({seed,at:{...open,depth:1.5},steer:hold(1.5),each:p=>{
      for (const m of p.members) {
        if (m.act!==was.get(m) && m.act?.kind==='leap') {
          leaps++;
          if (leapt.get(m) && p.members.some(o=>o!==m && o.seat[0]>4 && !o.act && !leapt.get(o) && o.own>1)) again++;
          leapt.set(m,true);
        }
        was.set(m,m.act);
      }
    }});
  }
  assert.ok(leaps>10,`${leaps}`);
  assert.equal(again,0);
});

test('ordinary steering, a phone held off level and bumping into one never end a visit, and turning right round does', ()=>{
  const ways = {
    'left and right in turn':(p,b,t)=>[Math.sin(t*1.7)>.4 ? 1 : Math.sin(t*1.7)<-.4 ? -1 : 0,0],
    'a phone held off level':(p,b,t)=>[.2,-.3],
    'a tap on each key':(p,b,t)=>[t%3<.4 ? 1 : 0,t%3>1 && t%3<1.5 ? -1 : 0],
    'towards one of them':(p,b)=>{ const r = p.members[0] && from(b,p.members[0]); return [!r || Math.abs(r.side)<.3 ? 0 : Math.sign(r.side)*.5,0]; }
  };
  const usual = visit({seed:3}).lasted('playing');
  for (const [name,steer] of Object.entries(ways)) for (const seed of [1,2,3]) {
    const seen = visit({seed,steer,time:90,at:{...open,depth:6}});
    assert.equal(seen.states,'coming playing leaving',name);
    assert.ok(seen.lasted('playing')>.8*usual,`${name}, seed ${seed}: ${seen.lasted('playing').toFixed(1)} s`);
  }
  assert.ok(visit({seed:3,steer:p=>[p.state==='playing' && p.age>2 ? 1 : 0,0]}).lasted('playing')<8);
});
