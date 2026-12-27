import assert from 'node:assert/strict';
import test from 'node:test';
import { ease } from '../turtle/catching.js';
import { inView } from '../life/encounters.js';
import { fastest, slowest } from '../turtle/energy.js';
import { motion } from '../turtle/motion.js';
import { nudge, parts } from '../turtle/nudge.js';
import { randomSource } from '../sea/outcrops.js';
import { Turtles, body as ridley, gathering } from '../life/turtles.js';
import { advance, bottom, from, rocksAround, step, swimmer } from '../turtle/swim.js';

const open = {x:-40, z:-290, depth:4}, places = [open,{x:80,z:-420,depth:4},{x:45,z:-150,depth:4}];
const free = {quiet:true, air:90}, seeds = [1,2,3,4,5,6,7,8]; // From both sides, and with three, four and five of them.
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
// Plays one visit, and calls `each` after every step until they have gone.
function visit({seed=1, at=open, speed=3.8, steer=none, now=()=>free, each=()=>{}, touch=true, time:long=80}={}) {
  const p = new Turtles(seed,true), b = Object.assign(swimmer(),at,{speed}), log = [], heard = [];
  let last = '';
  for (let t=0; t<long; t+=step) {
    const [h,v] = steer(p,b,t);
    advance(b,h,ease(b,v,false,step),step);
    if (touch) nudge(b,p.members.filter(m=>m.distance<4).flatMap(m=>parts('turtle',m,{body:ridley})),false,step);
    p.advance(b,{...free,...now(p,b)},(event,m)=>heard.push({event,m,depth:m.depth}));
    if (p.state!==last) log.push({state:p.state,at:t,many:p.members.length});
    last = p.state;
    if (each(p,b,t)===false || log.length && !p.state) break;
  }
  return {p,b,log,heard,states:log.map(l=>l.state).join(' ').trim(), lasted:state=>{
    const i = log.findIndex(l=>l.state===state);
    return i<0 ? 0 : (log[i+1]?.at ?? long)-log[i].at;
  }};
}

test('three to five come from one side, swim along for a while and go out of sight', ()=>{
  const sides = new Set(), many = new Set();
  for (const seed of seeds) for (const speed of [slowest,fastest]) {
    let first;
    const seen = visit({seed,speed,each:(p,b)=>{
      if (!p.state || first) return;
      first = p.members.map(m=>from(b,m));
      for (const m of p.members) assert.ok(!inView(b,m.x,m.depth,m.z) || m.distance>41,'one appeared in view');
    }});
    assert.equal(seen.states,'coming together leaving');
    many.add(seen.log[0].many);
    sides.add(Math.sign(first[0].side));
    assert.ok(first.every(f=>Math.sign(f.side)===Math.sign(first[0].side)));
    const [coming,together,leaving] = ['coming','together','leaving'].map(seen.lasted);
    assert.ok(coming<gathering.late+.1 && together>15 && together<30 && leaving<25,`${seed} at ${speed}: ${[coming,together,leaving]}`);
  }
  assert.deepEqual([...many].sort(),[3,4,5]);
  assert.equal(sides.size,2);
});

test('every one waves hello and goodbye, one after another, and the turtle waves back to each side', ()=>{
  const flippers = new Set();
  for (const seed of seeds) for (const narrow of [0,1]) {
    const waves = new Map(), was = new Map();
    let wrong = 0, back = 0, up = false;
    visit({seed,now:()=>({narrow}),each:(p,b)=>{
      let lifted = 0;
      for (const m of p.members) {
        if (m.wave>.5 && !(was.get(m)>.5)) waves.set(m,(waves.get(m) ?? 0)+1);
        was.set(m,m.wave);
        if (m.wave>.5) lifted++;
        // It waves the flipper that's nearer to the turtle.
        if (m.wave>.8) assert.ok(m.flipper*from(b,m).side<.3);
      }
      assert.ok(lifted<=2 || p.age>12,`${lifted} wave hello at once`);
      if (p.wave>.5) {
        flippers.add(p.flipper);
        assert.equal(Math.sign(p.gaze),p.flipper);
        if (!p.members.some(m=>m.wave>.2 && p.flipper*from(b,m,b.yaw).side>0)) wrong += step;
      }
      if (p.wave>.5 && !up) back++;
      up = p.wave>.5;
    }});
    assert.ok([...was.keys()].every(m=>waves.get(m)===2),`${seed}: ${[...waves.values()]}`);
    assert.ok(back>=was.size,`${back} waves back to ${was.size}`);
    assert.ok(wrong<.4,`${wrong}`);
  }
  assert.equal(flippers.size,2);
});

test('they stay near and mostly in view, whatever the turtle does', ()=>{
  for (const [name,least,steer] of [['straight',.8,()=>none],['gentle turns',.45,()=>(p,b,t)=>[.45*Math.sin(t*.5),0]],['weaving',.24,wander]]) {
    let shown = 0, all = 0, near = 0, n = 0;
    for (const seed of seeds) visit({seed,steer:steer(seed),now:()=>({narrow:1}),each:(p,b)=>{
      if (p.state==='leaving') return false;
      if (p.state!=='together' || n++%12) return;
      all += p.members.length;
      near += p.members.filter(m=>m.distance<16).length;
      shown += p.members.filter(m=>inView(b,m.x,m.depth,m.z)).length;
    }});
    assert.ok(near/all>.95,`${name}: ${near/all} near`);
    assert.ok(shown/all>least,`${name}: ${shown/all} in view`);
  }
});

test('they never bump the turtle, or come between it and the camera', ()=>{
  let between = 0, touched = 0, time = 0, closest = Infinity;
  for (const seed of seeds) for (const steer of [none,(p,b,t)=>[.45*Math.sin(t*.5),0],wander(seed)]) visit({seed,steer,each:(p,b)=>{
    time += step;
    for (const m of p.members) {
      const f = from(b,m);
      if (f.ahead<-.8 && f.ahead>-3.4 && Math.abs(f.side)<.7 && Math.abs(f.down+.5)<.9) between += step;
      if (steer===none) closest = Math.min(closest,m.distance);
      if (m.distance<.95) touched += step;
    }
  }});
  assert.ok(closest>1.5,`${closest}`);
  assert.ok(between/time<.004,`between for ${between} of ${time} seconds`);
  assert.ok(touched/time<.002,`touched for ${touched} of ${time} seconds`);
});

test('the way up to air stays open, and they go at once', ()=>{
  const climb = (seed,at,touch)=>{
    let start, top;
    visit({seed,at:{...open,depth:12},each:(p,b,t)=>{
      if (p.state==='together' && p.age>=at) {
        start ??= t;
      }
      if (start!==undefined && b.depth<.3) { top = t; return false; }
    },steer:()=>[0,start===undefined ? 0 : -1],touch,now:()=>({urgent:start!==undefined})});
    return top-start;
  };
  const alone = climb(1,.5,false);
  for (const seed of seeds) for (const at of [.2,3,7,11,15]) {
    const beside = climb(seed,at,true);
    assert.ok(beside<alone+.1,`${seed} at ${at}: ${beside} and not ${alone}`);
  }
});

test('the player’s swimming is untouched', ()=>{
  for (const seed of seeds) {
    const alone = Object.assign(swimmer(),open,{speed:3.8}), {b} = visit({seed,each:()=>{ advance(alone,0,0,step); }});
    for (const key of ['x','z','depth','heading','speed']) assert.equal(b[key],alone[key]);
  }
});

test('they stay out of rocks and the sea floor, and keep apart', ()=>{
  let close = 0, pairs = 0;
  for (const at of places) for (const seed of seeds.slice(0,5)) {
    let n = 0;
    visit({seed,at,steer:wander(seed),each:(p,b)=>{
      if (n++%12) return;
      const rocks = rocksAround(b,40);
      for (const [i,m] of p.members.entries()) {
        assert.ok(m.depth<bottom(m.x,m.z)-.2,'one is in the sand');
        if (m.distance<28) for (const rock of rocks) assert.ok(Math.hypot(m.x-rock.x,m.z-rock.z)>rock.radius+.5,'one is in a rock');
        for (const o of p.members.slice(i+1)) {
          pairs++;
          if (Math.hypot(m.x-o.x,m.z-o.z,m.depth-o.depth)<.8) close++;
        }
      }
    }});
  }
  assert.ok(close/pairs<.004,`${close} of ${pairs}`);
});

test('their strokes are out of step, and nothing ever jumps', ()=>{
  let sum = 0, n = 0;
  for (const seed of seeds) {
    const last = new Map();
    let mine;
    visit({seed,steer:wander(seed),each:(p,b,t)=>{
      for (const m of p.members) {
        const now = {...motion(m,m.beat,0,t,undefined,m),x:m.x,z:m.z,depth:m.depth}, was = last.get(m);
        for (const [key,value] of Object.entries(now)) assert.ok(Number.isFinite(value),key);
        if (was) {
          assert.ok(Math.hypot(now.x-was.x,now.z-was.z,now.depth-was.depth)<14*step,`it moved ${Math.hypot(now.x-was.x,now.z-was.z,now.depth-was.depth)/step} in ${p.state} ${from(b,m).ahead} ${from(b,m).side} ${from(b,m).down} ${Math.hypot(m.vx,m.vz)}`);
          for (const key of ['yaw','pitch','roll','headYaw','wave','sweep','twist','elevation']) assert.ok(Math.abs(now[key]-was[key])<9*step,`${key} ${Math.abs(now[key]-was[key])/step}`);
        }
        last.set(m,now);
      }
      const back = motion(b,.2,0,t,undefined,p);
      if (mine) for (const key of ['wave','headYaw','headPitch','roll']) assert.ok(Math.abs(back[key]-mine[key])<10*step,`${key} ${Math.abs(back[key]-mine[key])/step}`);
      mine = p.wave ? back : undefined;
      if (p.state==='together') {
        n++;
        sum += Math.hypot(...['sin','cos'].map(f=>p.members.reduce((total,m)=>total+Math[f](2*Math.PI*m.beat),0)))/p.members.length;
      }
    }});
  }
  assert.ok(sum/n<.6,`${sum/n}`); // 1 would be all in step.
});

test('low oxygen, a breath, a danger or a race ends it at once, and so does turning right round', ()=>{
  for (const [s,stop] of [{urgent:true},{other:true}].entries()) for (const [n,at] of [2,10].entries()) for (const seed of seeds.filter((_,k)=>(s+n+k)%2===0)) {
    let when = false, gone;
    const seen = visit({seed,now:p=>{
      when ||= p.state==='together' && p.age>at;
      return when ? stop : {};
    },each:p=>{ if (when) gone ??= p.state; }});
    assert.equal(gone,'leaving');
    assert.ok(seen.lasted('leaving')<25);
  }
  for (const seed of seeds) {
    assert.ok(visit({seed,steer:p=>[p.state==='together' && p.age>3 ? 1 : 0,0]}).lasted('together')<8);
    const fish = visit({seed,steer:p=>[p.state==='together' && p.age>3 && p.age<4.2 ? 1 : 0,0]});
    assert.ok(fish.p.met===1 && fish.lasted('together')>15);
  }
});

test('they only set out when nothing else is happening, there’s plenty of oxygen and there’s room', ()=>{
  const comes = (now,at=open)=>!!visit({seed:3,at,now:()=>now,time:12}).log.length;
  assert.ok(comes({}));
  for (const now of [{quiet:false},{urgent:true},{other:true},{air:gathering.air-1}]) assert.ok(!comes(now),JSON.stringify(now));
  assert.ok(!comes({},{x:0,z:-30,depth:2}),'they came where the water is shallow');
  assert.equal(visit({now:()=>({few:true})}).log[0].many,3);
});

test('they wait for their turn and a quiet moment, and then come at once', ()=>{
  for (const seed of seeds) for (const busy of [{quiet:false},{turn:false}]) {
    const p = new Turtles(seed), b = Object.assign(swimmer(),open);
    let first;
    for (let t=0; t<gathering.first[1]+20; t+=step) {
      p.advance(b,{...free,...busy});
      if (p.due) first ??= t;
      assert.equal(p.state,'');
    }
    assert.ok(p.due && !p.wait && first>=gathering.first[0]-1 && first<=gathering.first[1]+1);
    for (let t=0; t<1; t+=step) p.advance(b,free);
    assert.equal(p.state,'coming');
  }
});

test('one goes up for a breath when the turtle is near the top', ()=>{
  for (const seed of seeds) {
    const {heard} = visit({seed,at:{...open,depth:3}});
    assert.equal(heard.length,1);
    assert.ok(heard[0].depth<.45);
    assert.equal(visit({seed,at:{...open,depth:14}}).heard.length,0);
  }
});

test('ordinary steering, a phone held off level and bumping into one never end a visit, and turning right round does', ()=>{
  const ways = {
    'left and right in turn':(p,b,t)=>[Math.sin(t*1.7)>.4 ? 1 : Math.sin(t*1.7)<-.4 ? -1 : 0,0],
    'a phone held off level':(p,b,t)=>[.2,-.3],
    'a tap on each key':(p,b,t)=>[t%3<.4 ? 1 : 0,t%3>1 && t%3<1.5 ? -1 : 0],
    'towards one of them':(p,b)=>{ const r = p.members[0] && from(b,p.members[0]); return [!r || Math.abs(r.side)<.3 ? 0 : Math.sign(r.side)*.5,0]; }
  };
  const usual = visit({seed:3}).lasted('together');
  for (const [name,steer] of Object.entries(ways)) for (const seed of [1,2,3]) {
    const seen = visit({seed,steer,time:90,at:{...open,depth:6}});
    assert.equal(seen.states,'coming together leaving',name);
    assert.ok(seen.lasted('together')>.8*usual,`${name}, seed ${seed}: ${seen.lasted('together').toFixed(1)} s`);
  }
  assert.ok(visit({seed:3,steer:p=>[p.state==='together' && p.age>2 ? 1 : 0,0]}).lasted('together')<8);
});
