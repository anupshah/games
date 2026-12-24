import assert from 'node:assert/strict';
import test from 'node:test';
import { capacity } from '../air.js';
import { channelsNear } from '../areas.js';
import { ease } from '../catching.js';
import { animals, Encounters, inView, pacing, shell, spheres } from '../encounters.js';
import { fastest, slowest } from '../energy.js';
import { Shoal } from '../fish.js';
import { center, outcrops, randomSource } from '../outcrops.js';
import { advance, cameraReach, cameraRise, roomFor, sandDepth, smooth, step, swimmer } from '../swim.js';

const kinds = pacing.order, dangerous = kinds.filter(kind=>animals[kind].danger);
const speeds = [slowest, fastest];
const full = {level:capacity, breathing:false};
const steps = seconds=>Math.round(seconds/step);
const lerp = (a,b,t)=>a+(b-a)*t;

function random(seed) {
  const next = randomSource(seed*7919+13);
  for (let i=0; i<5; i++) next();
  return next;
}
function turtle(x,z,depth,heading,speed=slowest) {
  return {x,z,depth,heading,yaw:heading,speed,turn:0,avoid:0,push:0,pitch:0,agile:1};
}
function copy(group) {
  return {...group, members:group.members.map(m=>({...m, offsets:m.offsets?.map(o=>[...o]) ?? null}))};
}
function staged(group) {
  const e = new Encounters(1);
  e.current = copy(group);
  return e;
}
// The turtle against every sphere, including the path since the last step.
function contact(kind,m,before) {
  // Working out the spheres is slow, and none of them is anywhere near this big.
  if (m.offsets.every(([x,y,z],i)=>{
    const from = before?.[i];
    return Math.hypot(x,y,z)-(from ? Math.hypot(x-from[0],y-from[1],z-from[2]) : 0)>5;
  })) return false;
  const sizes = parts(kind,m).map(p=>p.radius);
  return m.offsets.some((now,i)=>{
    const from = before?.[i] ?? now, move = now.map((v,k)=>v-from[k]);
    const length = move[0]**2+move[1]**2+move[2]**2;
    const t = length ? Math.max(0,Math.min(1,-(from[0]*move[0]+from[1]*move[1]+from[2]*move[2])/length)) : 0;
    return Math.hypot(...from.map((v,k)=>v+t*move[k])) < sizes[i]+shell;
  });
}
// One step of a staged encounter. `hit` is any overlap, counted or not. A climb
// isn't eased in while the low air warning is showing.
function tick(e,body,horizontal=0,vertical=0,warning=false) {
  const group = e.current;
  advance(body,horizontal,ease(body,vertical,warning,step),step);
  if (!group) return {};
  const before = group.members.map(m=>m.offsets);
  const touched = e.advance(body,full);
  return {touched, hit:group.members.find((m,i)=>contact(group.kind,m,before[i]))};
}
function parts(kind,m) {
  const found = [];
  spheres(kind,m,(x,depth,z,radius)=>found.push({x,depth,z,radius}));
  return found;
}
const sees = (kind,body,m)=>parts(kind,m).some(p=>inView(body,p.x,p.depth,p.z,animals[kind].sight));
const notice = pacing.notice[0];

// A fixed encounter somewhere out in the ocean, with a full group on even seeds.
const situations = new Map();
function situation(kind,speed,seed) {
  const key = [kind,speed,seed].join();
  if (!situations.has(key)) {
    const next = random(seed+kinds.indexOf(kind)*1000);
    const e = new Encounters(seed, seed%2 ? undefined : kind);
    for (let tries=0; tries<500; tries++) {
      const depth = 1.65+next()*(30-1.65);
      const body = turtle(1200*next()-600, -170-1400*next(), depth, next()*2*Math.PI, speed);
      const group = e.plan(kind,body,next()<.5 ? -1 : 1);
      if (!group) continue;
      situations.set(key,{body,group});
      break;
    }
    assert.ok(situations.has(key), `no room found for ${key}`);
  }
  const {body,group} = situations.get(key);
  return {body:{...body}, group:copy(group)};
}

// Swim straight on. `rise` speeds the turtle up from that many seconds.
function straight({body,group},rise) {
  const e = staged(group), kind = group.kind, seen = new Map(), history = [];
  let first;
  for (let i=1; i<=steps(32) && e.current; i++) {
    if (rise!==undefined && i*step>rise) body.speed += (fastest-body.speed)*(1-Math.exp(-step));
    const now = e.current, {touched} = tick(e,body);
    const visible = now.members.map(m=>sees(kind,body,m));
    history.push(visible);
    if (first===undefined && visible.some(Boolean)) first = i;
    visible.forEach((v,n)=>v && seen.set(n,(seen.get(n) ?? 0)+1));
    if (touched) {
      const n = now.members.findIndex(m=>contact(kind,m));
      const who = n<0 ? visible.indexOf(true) : n;
      const since = history.findIndex(v=>v[who]);
      return {first, touch:i, total:(seen.get(who) ?? 0)*step, lead:(i-1-since)*step,
        inFrame:visible[who], atWarning:history[i-1-steps(2.5)]?.[who] ?? false};
    }
  }
  return {first};
}

// A player who wanders, mostly offshore, and comes up for air.
function wander(seed,seconds,watch=()=>{},{only,gentle=false}={}) {
  const next = random(seed), e = Object.assign(new Encounters(seed,only),{gentle}), body = swimmer(0,0,1.65,0);
  let level = capacity, breath = 0, horizontal = 0, vertical = 0, until = 0, aim = body.speed;
  for (let i=0; i<steps(seconds); i++) {
    if (i>=until) {
      until = i+steps(1+5*next());
      const offshore = Math.atan2(Math.sin(body.heading),Math.cos(body.heading));
      horizontal = next()<.6 ? 0 : next()<.5 ? -1 : 1;
      if (-body.z<250 && Math.abs(offshore)>1) horizontal = -Math.sign(offshore);
      vertical = next()<.5 ? 0 : next()<(body.depth<12 ? .7 : .35) ? 1 : -1;
      aim = lerp(slowest,fastest,next());
    }
    if (level<=12) breath = 1;
    body.speed += (aim-body.speed)*step;
    advance(body,horizontal,ease(body,breath ? -1 : vertical,level<=10,step),step);
    level -= step;
    if (breath && !body.depth) {
      level = Math.min(capacity,level+capacity*step);
      if (level===capacity) breath = 0;
    }
    const air = {level, breathing:breath>0 && !body.depth};
    const before = e.current, offsets = before?.members.map(m=>m.offsets);
    const touched = e.advance(body,air);
    watch({e,body,air,touched,before,offsets,time:e.clock});
  }
  return e;
}

// Several long dives, shared by the pacing and counting tests. A first dive is `gentle`.
const dives = {};
function records(gentle=false) {
  dives[gentle] ??= [1,2,3,4,5,6,7,8,9,10,11,12].map(seed=>{
    const starts = [], ends = [];
    let hits = 0, hit = false;
    const e = wander(seed,600,({e,body,air,before,offsets,time})=>{
      const now = e.current;
      if (now && now!==before) {
        const members = now.members.flatMap(m=>parts(now.kind,m));
        starts.push({time, kind:now.kind, direct:!before, level:air.level, breathing:air.breathing,
          away:Math.min(...members.map(p=>Math.hypot(p.x-body.x,p.depth-body.depth,p.z-body.z))),
          centre:Math.min(...now.members.map(m=>Math.hypot(m.x-body.x,m.z-body.z))),
          visible:now.members.some(m=>sees(now.kind,body,m)), count:now.members.length});
        hit = false;
      }
      if (before && !now) ends.push({time, progress:e.progress, seen:before.seen});
      if (now && now===before && !hit && now.members.some((m,i)=>contact(now.kind,m,offsets[i]))) {
        hits++;
        hit = true;
      }
    },{gentle});
    return {seed, starts, ends, hits, met:e.met};
  });
  return dives[gentle];
}

test('a first dive starts quietly, meets one kind at a time and leaves open water between them', t=>{
  const early = [], late = [];
  for (const {seed,starts,ends} of records(true)) {
    assert.ok(starts.length>3, `seed ${seed}`);
    assert.ok(starts[0].time>=pacing.quiet, `seed ${seed} started at ${starts[0].time}`);
    const first = [...new Set(starts.map(s=>s.kind))];
    assert.deepEqual(first, pacing.order.slice(0,first.length), `seed ${seed}`);
    for (const [n,s] of starts.entries()) {
      // Never a second group while one is there.
      assert.ok(s.direct, `seed ${seed}`);
      assert.ok(s.count<=animals[s.kind].group);
      if (!n) continue;
      const end = ends[n-1], wait = s.time-end.time;
      assert.ok(wait>=lerp(...pacing.gentle,end.progress)-step, `seed ${seed} waited ${wait}`);
      assert.ok(wait>=pacing.gentle[1]-step);
      (end.progress<.35 ? early : end.progress===1 ? late : []).push(wait);
    }
  }
  assert.ok(early.length && late.length, `${early.length} early and ${late.length} late waits`);
  assert.ok(Math.min(...early)>Math.min(...late)+5);
  assert.ok(Math.min(...late)<pacing.gentle[1]+1);
  t.diagnostic(`${early.length} early and ${late.length} late waits, shortest wait early ${Math.min(...early).toFixed(1)} s, late ${Math.min(...late).toFixed(1)} s`);
});

test('later dives have more animals, more of them dangerous, and still one group at a time', t=>{
  const risky = {}, count = {};
  for (const gentle of [true,false]) {
    const all = records(gentle);
    count[gentle] = all.reduce((sum,{starts})=>sum+starts.length,0);
    risky[gentle] = all.reduce((sum,{starts})=>sum+starts.filter(s=>animals[s.kind].danger).length,0);
    for (const {seed,starts,ends} of all) for (const [n,s] of starts.entries()) {
      assert.ok(s.direct && s.time>=pacing.quiet, `seed ${seed}`);
      if (n) assert.ok(s.kind!==starts[n-1].kind && s.time-ends[n-1].time>=(ends[n-1].seen || gentle ? pacing.gap[1] : pacing.missed)-step, `seed ${seed}`);
    }
  }
  t.diagnostic(`in ${dives[false].length} dives of ten minutes: ${count[true]} groups and ${risky[true]} dangers in first dives, ${count[false]} and ${risky[false]} in later ones`);
  assert.ok(count[false]>1.15*count[true] && risky[false]>1.3*risky[true]);
});

test('no dangerous shark comes while a harmless one is about, but jellyfish still can', ()=>{
  const seen = {true:new Set(), false:new Set()};
  for (const friend of [true,false]) for (let seed=1; seed<=60; seed++) {
    const {body} = situation('shark',slowest,2+seed%6), e = Object.assign(new Encounters(seed),{friend});
    e.begin(body,full);
    if (e.current) seen[friend].add(e.current.kind);
    e.current = null;
    if (friend) assert.equal(e.enter('shark',body,full,[],1),false);
  }
  assert.ok(!seen.true.has('shark') && seen.true.has('jellyfish') && seen.false.has('shark'));
});

test('the same seed and swim give the same encounters, and other seeds differ', ()=>{
  const log = seed=>{
    const seen = [];
    let n = 0;
    wander(5,240,({e,time})=>{
      if (e.current && n++%120===0) {
        seen.push([time,e.current.kind,e.current.side,...e.current.members.flatMap(m=>[m.x,m.z,m.depth,m.yaw])]);
      }
    });
    // The same swim, with only the animals' seed changed.
    if (seed===undefined) return seen;
    const other = [], e = new Encounters(seed), next = random(5), body = turtle(0,-600,8,0);
    for (let i=0; i<steps(240); i++) {
      advance(body,next()<.001 ? 1 : 0,0,step);
      e.advance(body,full);
      if (e.current && i%120===0) other.push([i,e.current.kind,...e.current.members.flatMap(m=>[m.x,m.z,m.depth])]);
    }
    return other;
  };
  assert.deepEqual(log(),log());
  assert.deepEqual(log(11),log(11));
  const different = new Set([1,2,3,4,5,6].map(seed=>JSON.stringify(log(seed))));
  assert.equal(different.size,6);
});

test('new animals start far off and out of sight', t=>{
  let away = Infinity, centre = Infinity;
  for (const {seed,starts} of records()) for (const s of starts) {
    assert.ok(s.away>=48 && !s.visible, `seed ${seed} ${s.kind} at ${s.time}: ${s.away}`);
    assert.ok(s.level>=pacing.air && !s.breathing);
    away = Math.min(away,s.away);
  }
  for (const kind of kinds) for (const speed of speeds) for (let seed=1; seed<=60; seed++) {
    const {body,group} = situation(kind,speed,seed);
    for (const m of group.members) {
      const distance = Math.min(...parts(kind,m).map(p=>Math.hypot(p.x-body.x,p.depth-body.depth,p.z-body.z)));
      assert.ok(distance>=48, `${kind} ${speed} seed ${seed}: ${distance}`);
      assert.ok(!sees(kind,body,m));
      centre = Math.min(centre,distance);
    }
  }
  t.diagnostic(`nearest start in dives ${away.toFixed(1)} m, staged ${centre.toFixed(1)} m`);
});

test('nothing starts when air is short or during a breath', ()=>{
  // Open ocean where the jellyfish of each seed below has room.
  const {body} = situation('jellyfish',slowest,2);
  const room = [];
  for (let seed=1; room.length<5 && seed<100; seed++) {
    if (new Encounters(seed).begin(body,full)) room.push(seed);
  }
  assert.equal(room.length,5);
  const levels = [...Array(29).keys(), 27.999];
  for (const level of levels) for (const seed of room) {
    const e = new Encounters(seed);
    assert.equal(e.begin(body,{level,breathing:false}), level>=pacing.air, `level ${level}`);
    assert.equal(new Encounters(seed).begin(body,{level,breathing:true}), false);
  }
  for (const air of [{level:27.9,breathing:false},{level:capacity,breathing:true}]) {
    const e = new Encounters(3,'shark'), own = {...body};
    for (let i=0; i<steps(60); i++) e.advance(own,air);
    assert.equal(e.current,null);
  }
});

// A member held still, so distances can be set to the centimetre.
function held(kind) {
  const {body,group} = situation(kind,slowest,3);
  const m = group.members[0];
  group.members = [m];
  const travel = kind==='jellyfish' ? m.travel : 0;
  const e = staged(group), live = e.current.members[0], {age} = m;
  const reset = seen=>Object.assign(live,{travel, age, pace:0, seen, offsets:null, distance:Infinity, closing:false});
  const at = p=>Object.assign(body,{x:p.x,z:p.z,depth:p.depth});
  // Find where it is from a little way off.
  reset(0);
  Object.assign(body,{x:group.x, z:group.z+20});
  e.advance(body,full);
  assert.ok(e.current);
  const found = parts(kind,live);
  const run = (p,yaw=body.yaw)=>{
    at(p);
    body.yaw = body.heading = yaw;
    return e.advance(body,full);
  };
  return {found, reset, run};
}
const directions = [];
for (const x of [-1,0,1]) for (const y of [-1,0,1]) for (const z of [-1,0,1]) {
  const length = Math.hypot(x,y,z);
  if (length) directions.push([x/length,y/length,z/length]);
}
const beside = (p,[x,y,z],distance)=>({x:p.x+x*distance, depth:p.depth-y*distance, z:p.z+z*distance});
const gap = (p,q)=>Math.hypot(p.x-q.x,p.depth-q.depth,p.z-q.z);

test('just outside every sphere is safe and just inside is a touch', t=>{
  let checked = 0;
  for (const kind of dangerous) {
    const {found,reset,run} = held(kind);
    for (const [n,part] of found.entries()) {
      let outside = 0;
      for (const d of directions) for (const [margin,expected] of [[.03,undefined],[-.03,kind]]) {
        const p = beside(part,d,part.radius+shell+margin);
        // Leave out points that are inside another part of the same animal.
        if (found.some((q,i)=>i!==n && gap(p,q)<q.radius+shell+.02)) continue;
        reset(notice+.5);
        assert.equal(run(p),expected,`${kind} sphere ${n} towards ${d} by ${margin}`);
        outside += margin>0;
        checked++;
      }
      assert.ok(outside>=6, `${kind} sphere ${n}`);
    }
  }
  t.diagnostic(`${checked} positions checked`);
});

test('a jump right through a shark or a jellyfish is still caught, and a dolphin or a whale never ends a dive', ()=>{
  for (const kind of kinds) {
    const {found,reset,run} = held(kind), expected = dangerous.includes(kind) ? kind : undefined;
    for (const [n,part] of found.entries()) for (const d of directions) {
      const from = beside(part,d,12), to = beside(part,d,-12);
      reset(notice+.5);
      assert.equal(run(from),undefined,`${kind} ${n}`);
      assert.equal(run(to),expected,`${kind} sphere ${n} through ${d}`);
    }
  }
});

test('a touch only counts after the animal has been in view for long enough', ()=>{
  for (const kind of dangerous) {
    const {body,group} = situation(kind,slowest,3);
    const e = staged({...group, members:[group.members[0]]}), m = e.current.members[0];
    const travel = kind==='jellyfish' ? m.travel : 0;
    Object.assign(body,{x:group.x, z:group.z+20});
    Object.assign(m,{travel, pace:0});
    e.advance(body,full);
    const part = parts(kind,m)[1];
    const own = turtle(part.x-.1,part.z,part.depth,Math.PI/2);
    Object.assign(m,{seen:0, offsets:null});
    let count = 0, touched;
    while (count<steps(6) && !touched) {
      Object.assign(m,{travel, pace:0});
      touched = e.advance(own,full);
      count++;
    }
    assert.equal(touched,kind);
    assert.ok(Math.abs(count*step-notice)<=2*step, `${kind} counted after ${count*step}`);
  }

  // A shark can overlap the turtle from behind while all of it is out of view.
  const {found,reset,run} = held('shark');
  let hidden;
  for (const part of found) for (let a=0; a<16 && !hidden; a++) {
    const heading = a*Math.PI/8, out = part.radius+shell-.05;
    const own = turtle(part.x+out*Math.sin(heading),part.z-out*Math.cos(heading),part.depth,heading);
    if (found.every(p=>!inView(own,p.x,p.depth,p.z))) hidden = own;
  }
  assert.ok(hidden);
  for (const [seen,expected] of [[0,undefined],[notice-.1,undefined],[notice+.2,'shark']]) {
    reset(seen);
    assert.equal(run(hidden,hidden.heading),expected,`seen for ${seen}`);
  }
});

// The camera as main.js places it, with no rock in the way.
function onScreen(body,x,depth,z,width,height,up=0) {
  const aspect = width/height, narrow = smooth(1.08,.43,aspect);
  const back = 2.32+(cameraReach-2.32)*narrow, angle = -.41+1.18*up, trail = back*Math.cos(angle);
  const sin = Math.sin(body.yaw), cos = Math.cos(body.yaw);
  const cameraZ = body.z+cos*trail, y = -body.depth;
  const rise = cameraRise(cameraZ,y,-Math.tan(angle)*trail);
  const zoom = Math.min(1,aspect/.46)*Math.min(1,Math.hypot(trail,rise)/back);
  const pitch = Math.atan2(-rise,trail)+.19+.103*narrow+(.046+.075*narrow)*up;
  const dx = x-(body.x-sin*trail), dy = -depth-(y+rise), dz = z-cameraZ;
  const forward = dx*sin-dz*cos, right = dx*cos+dz*sin;
  const ahead = forward*Math.cos(pitch)+dy*Math.sin(pitch), above = dy*Math.cos(pitch)-forward*Math.sin(pitch);
  const half = Math.tan((59+22*narrow)*Math.PI/360)/zoom;
  return ahead>.045 && ahead<80 && Math.abs(right)<=half*aspect*ahead && Math.abs(above)<=half*ahead;
}

test('whatever counts as in view is on an upright phone and a sideways one', t=>{
  const next = random(21);
  const screens = [[390,844],[844,390]], missed = [null,null];
  const count = [0,0];
  let accepted = 0;
  for (let i=0; i<300000; i++) {
    const body = turtle(0,-500,30*next(),2*Math.PI*next());
    const distance = 50*next()**2, bearing = body.yaw+2*next()-1;
    const x = distance*Math.sin(bearing), z = body.z-distance*Math.cos(bearing);
    const depth = Math.max(0,body.depth+(2*next()-1)*(distance*.9+2));
    if (!inView(body,x,depth,z)) continue;
    accepted++;
    for (const [n,[w,h]] of screens.entries()) {
      if (onScreen(body,x,depth,z,w,h)) continue;
      count[n]++;
      // Keep the farthest example with the turtle well under the surface.
      if (body.depth>2 && !(missed[n]?.distance>distance)) missed[n] = {distance, turtle:body.depth, depth};
    }
  }
  assert.ok(accepted>20000);
  for (const [n,[w,h]] of screens.entries()) {
    const m = missed[n];
    t.diagnostic(`${w}x${h}: ${count[n]} of ${accepted} accepted points are off screen`
      +(m ? `, deeper than 2 m as far as ${m.distance.toFixed(1)} m (turtle ${m.turtle.toFixed(1)} m, point ${m.depth.toFixed(1)} m)` : ', none with the turtle deeper than 2 m'));
  }
  assert.deepEqual(count,[0,0]);
});

test('the warning still shows with the view tilted to look up', t=>{
  const short = [];
  for (const kind of dangerous) for (const [w,h] of [[390,844],[844,390]]) {
    let least = Infinity;
    for (let seed=1; seed<=8; seed++) {
      const {body,group} = situation(kind,slowest,seed), e = staged(group), shown = [];
      e.tilt = 1;
      for (let i=0; i<steps(32) && e.current; i++) {
        const now = e.current, {touched} = tick(e,body);
        shown.push(now.members.map(m=>parts(kind,m).some(p=>
          Math.hypot(p.x-body.x,p.depth-body.depth,p.z-body.z)<animals[kind].sight
          && onScreen(body,p.x,p.depth,p.z,w,h,1))));
        if (!touched) continue;
        const who = Math.max(0,now.members.findIndex(m=>contact(kind,m)));
        const total = shown.filter(v=>v[who]).length*step;
        least = Math.min(least,total);
        if (total<3.5) short.push(`${kind} ${w}x${h} seed ${seed}: ${total.toFixed(2)} s on screen`);
        break;
      }
    }
    t.diagnostic(`${kind} ${w}x${h} looking up: `+(least<Infinity ? `least ${least.toFixed(2)} s on screen before a touch` : 'never on screen for long enough to count a touch'));
  }
  assert.deepEqual(short,[]);
});

const approaches = new Map();
function approach(kind,speed,seed,rising) {
  const key = [kind,speed,seed,rising].join();
  if (!approaches.has(key)) {
    const rise = rising ? random(seed)()*8 : undefined;
    approaches.set(key,straight(situation(kind,rising ? slowest : speed,seed),rise));
  }
  return approaches.get(key);
}

test('a straight swim into a shark or a jellyfish has it in view well beforehand', t=>{
  const short = [];
  for (const kind of dangerous) for (const [speed,rising] of [[slowest],[fastest],[slowest,true]]) {
    let touches = 0, total = Infinity, lead = Infinity, hidden = 0, away = 0;
    for (let seed=1; seed<=50; seed++) {
      const r = approach(kind,speed,seed,rising);
      if (!r.touch) continue;
      touches++;
      total = Math.min(total,r.total);
      lead = Math.min(lead,r.lead);
      hidden += !r.inFrame;
      away += !r.atWarning;
      if (r.total<3.5 || r.lead<2.5) {
        short.push(`${kind} ${rising ? 'rising' : speed} seed ${seed}: ${r.total.toFixed(2)} s in view, first ${r.lead.toFixed(2)} s before`);
      }
    }
    t.diagnostic(`${kind} ${rising ? 'rising' : speed}: ${touches} touches, least ${total.toFixed(2)} s in view, `
      +`${lead.toFixed(2)} s notice, ${hidden} out of view at the touch, ${away} out of view 2.5 s before`);
    assert.ok(touches>=5, `${kind} only touched ${touches} times`);
  }
  assert.deepEqual(short,[]);
});

const inputs = [];
for (const h of [-1,0,1]) for (const v of [-1,0,1]) if (h || v) inputs.push([h,v]);

// The state a straight swim reaches after `count` steps.
function at(kind,speed,seed,count) {
  const {body,group} = situation(kind,speed,seed), e = staged(group);
  for (let i=0; i<count; i++) tick(e,body);
  return {body, group:copy(e.current)};
}
function dodges({body,group},horizontal,vertical) {
  const own = {...body}, e = staged(group);
  for (let i=0; i<steps(12.8) && e.current; i++) {
    const held = i>=steps(.8) && i<steps(2.8);
    if (tick(e,own,held ? horizontal : 0,held ? vertical : 0).hit) return false;
  }
  return true;
}

test('there is a way round a shark or a jellyfish with one simple input', t=>{
  const stuck = [];
  for (const kind of dangerous) for (const speed of speeds) {
    let fewest = inputs.length, cases = 0, touches = 0;
    for (let seed=1; seed<=50 && touches<10; seed++) {
      const r = approach(kind,speed,seed);
      if (!r.touch) continue;
      touches++;
      for (const [moment,count] of [['first sight',r.first],['2.5 s out',r.touch-steps(2.5)]]) {
        if (count===undefined || count<0) continue;
        const state = at(kind,speed,seed,count);
        // With no input at all it must still be a touch.
        if (moment!=='first sight') assert.ok(!dodges(state,0,0));
        const working = inputs.filter(([h,v])=>dodges(state,h,v)).length;
        cases++;
        fewest = Math.min(fewest,working);
        if (!working) stuck.push(`${kind} ${speed} seed ${seed} at ${moment}`);
      }
    }
    t.diagnostic(`${kind} ${speed}: ${cases} cases, fewest working inputs ${fewest} of 8`);
  }
  assert.deepEqual(stuck,[]);
});

// Simple ways up: climb at once, or swim or turn for a little first.
const plans = [{turn:0, wait:0, after:0}];
for (const turn of [-1,1,0]) for (const wait of [.5,1,1.5]) for (const after of turn ? [turn,0] : [0]) {
  plans.push({turn,wait,after});
}
// Air left on surfacing by each of the plans, or 0 after a touch or running out.
function climbs({body,group},level,reaction,momentum) {
  const own = {...body}, e = staged(group);
  let i = 0;
  // Until the player reacts, every plan is the same.
  for (; level>0 && i*step<reaction; i++) {
    if (tick(e,own,...momentum,true).hit) return plans.map(()=>0);
    level -= step;
    if (!own.depth) return plans.map(()=>Math.max(0,level));
  }
  return plans.map(plan=>climb(own,e.current,level,i*step-reaction,plan));
}
function climb(body,group,level,late,{turn,wait,after}) {
  const own = {...body}, e = new Encounters(1);
  e.current = group && copy(group);
  for (let i=0; level>0; i++) {
    const [h,v] = late+i*step<wait ? [turn,0] : [after,-1];
    if (tick(e,own,h,v,true).hit) return 0;
    level -= step;
    if (!own.depth) return Math.max(0,level);
  }
  return 0;
}

test('there is a way up after either low air warning with animals about', t=>{
  const trapped = [];
  const worst = {10:Infinity, 6:Infinity}, fewest = {10:plans.length, 6:plans.length}, cases = {10:0, 6:0}, close = {10:0, 6:0};
  for (const kind of kinds) for (let seed=1; seed<=92; seed++) {
    const speed = speeds[seed%2], next = random(seed+500);
    const {body,group} = situation(kind,speed,seed), e = staged(group);
    // Straight on, a turn back towards it, endless circling, or a turn and back.
    const style = seed%4, when = 4+10*next(), side = next()<.5 ? -1 : 1;
    const target = [body.depth,30,group.members[0].depth,30*next()][Math.floor(seed/4)%4];
    let level = pacing.air;
    for (let i=0; e.current && level>6; i++) {
      const time = i*step;
      const h = style===1 ? (time>when && time<when+3 ? side : 0)
        : style===2 ? (time>when ? side : 0)
        : style===3 ? (time>when && time<when+1 ? side : time>when+2 && time<when+3 ? -side : 0) : 0;
      const v = Math.abs(target-body.depth)<.2 ? 0 : Math.sign(target-body.depth);
      const before = level;
      level -= step;
      if (tick(e,body,h,v,level<=10).touched) break;
      const warning = before>10 && level<=10 ? 10 : level<=6 ? 6 : 0;
      if (!warning || !e.current) continue;
      const state = {body:{...body}, group:copy(e.current)};
      const reaction = warning===10 ? 1 : .5;
      const left = climbs(state,level,reaction,[h,v]);
      const working = left.filter(Boolean).length;
      cases[warning]++;
      if (Math.min(...state.group.members.map(m=>m.distance))<15) close[warning]++;
      fewest[warning] = Math.min(fewest[warning],working);
      worst[warning] = Math.min(worst[warning],Math.max(...left));
      if (!working) trapped.push(`${kind} seed ${seed} ${warning} s warning at ${body.depth.toFixed(1)} m`);
    }
  }
  for (const w of [10,6]) {
    t.diagnostic(`${w} s warning: ${cases[w]} cases (${close[w]} within 15 m), fewest working plans ${fewest[w]} of ${plans.length}, `
      +`least air left by the best plan ${worst[w].toFixed(2)} s`);
    assert.ok(cases[w]>100);
  }
  assert.deepEqual(trapped,[]);
});

const walls = [0,1].map(open=>outcrops(false,undefined,[{seed:514,side:1,wide:0,lower:0},
  {seed:9043,side:-1,wide:1.5,lower:1.2}][open]));
function inPassage(x,z) {
  const d = -z;
  return channelsNear(d,200).some(({origin,kind})=>{
    const along = walls[kind].map(r=>origin-r.z);
    return d>Math.min(...along) && d<Math.max(...along) && Math.abs(x-center(d))<6;
  });
}

// Every part of an animal from its start until the turtle is far from it.
function crossing(kind,seed,style,visit) {
  const {body,group} = situation(kind,speeds[seed%2],seed), e = staged(group);
  for (let i=0; e.current && i<steps(60); i++) {
    const h = style==='circle' && i>steps(6) ? 1 : style==='away' && i>steps(9) && i<steps(12) ? -1 : 0;
    const now = e.current;
    tick(e,body,h,0);
    if (i%30===0) for (const m of now.members) for (const p of parts(kind,m)) visit(p,i*step);
  }
}
const styles = ['straight','circle','away'];

test('a whale stays over deep, empty water for its whole crossing', t=>{
  let floor = Infinity, north = -Infinity;
  const failures = new Map();
  for (let seed=1; seed<=80; seed++) for (const style of styles) {
    crossing('whale',seed,style,(p,time)=>{
      floor = Math.min(floor,sandDepth(-p.z));
      north = Math.max(north,p.z);
      if (p.depth>34) return; // Below every rock and out of sight.
      const why = sandDepth(-p.z)<=200 ? 'shallow' : !roomFor(p,5+p.radius) ? 'near a reef'
        : inPassage(p.x,p.z) ? 'in a passage' : p.z>-110 ? 'near the shallows' : '';
      if (why && !failures.has(why+seed)) {
        failures.set(why+seed,`${why}: seed ${seed} ${style} at ${time.toFixed(1)} s, x ${p.x.toFixed(1)} z ${p.z.toFixed(1)}, sand ${sandDepth(-p.z).toFixed(0)} m`);
      }
    });
  }
  // Turtles nearer the shore. A whale swims a straight line, so follow that.
  for (let seed=1; seed<=4000; seed++) {
    const next = random(seed), e = new Encounters(seed,'whale');
    const body = turtle(800*next()-400, -20-180*next(), 8, 2*Math.PI*next());
    const group = e.plan('whale',body,next()<.5 ? -1 : 1);
    if (!group) continue;
    for (let u=group.members[0].travel; u<=pacing.cross; u++) {
      const m = {x:group.x+group.sin*u, z:group.z-group.cos*u, depth:8, yaw:group.yaw, pitch:0};
      for (const p of parts('whale',m)) {
        floor = Math.min(floor,sandDepth(-p.z));
        if (sandDepth(-p.z)<=200 && !failures.has('near the shore')) {
          failures.set('near the shore',`shallow: seed ${seed}, turtle x ${body.x.toFixed(1)} z ${body.z.toFixed(1)} `
            +`heading ${body.heading.toFixed(3)}, whale at z ${p.z.toFixed(1)}, sand ${sandDepth(-p.z).toFixed(0)} m`);
        }
      }
    }
  }
  t.diagnostic(`shallowest sand ${floor.toFixed(0)} m, nearest z ${north.toFixed(1)}`);
  assert.deepEqual([...failures.values()],[]);
});

test('other animals keep clear of rocks and the opening trail', t=>{
  const failures = new Map();
  let closest = Infinity;
  for (const kind of kinds.slice(0,3)) for (let seed=1; seed<=40; seed++) for (const style of styles) {
    crossing(kind,seed,style,(p,time)=>{
      const opening = Math.hypot(p.x,p.z+33);
      closest = Math.min(closest,opening);
      if (p.depth>34) return;
      const why = !roomFor(p,1.5) ? 'near a rock' : opening<40 ? 'near the opening' : '';
      if (why && !failures.has(kind+seed+style)) {
        failures.set(kind+seed+style,`${why}: ${kind} seed ${seed} ${style} at ${time.toFixed(1)} s, x ${p.x.toFixed(1)} z ${p.z.toFixed(1)}, depth ${p.depth.toFixed(1)}`);
      }
    });
  }
  t.diagnostic(`closest to the opening ${closest.toFixed(1)} m`);
  assert.deepEqual([...failures.values()],[]);
});

// The fastest any part of each animal moves, across the water and in all.
function paces() {
  const found = {};
  for (const kind of kinds) {
    found[kind] = {flat:0, whole:0};
    for (let seed=1; seed<=30; seed++) {
      const {body,group} = situation(kind,slowest,seed), e = staged(group);
      let last;
      for (let i=0; i<steps(30) && e.current; i++) {
        const now = e.current;
        tick(e,body);
        const where = now.members.map(m=>[m.x,m.depth,m.z]);
        for (const [n,[x,depth,z]] of last?.entries() ?? []) {
          const flat = Math.hypot(where[n][0]-x,where[n][2]-z)/step;
          found[kind].flat = Math.max(found[kind].flat,flat);
          found[kind].whole = Math.max(found[kind].whole,Math.hypot(flat,(where[n][1]-depth)/step));
        }
        last = where;
      }
    }
  }
  return found;
}
let moved;

test('no animal crosses the water faster than the slowest turtle', ()=>{
  moved ??= paces();
  for (const kind of kinds) assert.ok(moved[kind].flat<slowest, `${kind} ${moved[kind].flat}`);
});

test('no animal moves faster than the slowest turtle, counting rising and diving', t=>{
  moved ??= paces();
  t.diagnostic(kinds.map(kind=>`${kind} ${moved[kind].whole.toFixed(2)} m/s`).join(', '));
  assert.deepEqual(kinds.filter(kind=>moved[kind].whole>=slowest),[]);
});

test('swimming straight away from an animal is never punished from behind or the side', t=>{
  const caught = [];
  let tries = 0;
  for (const kind of kinds) for (let seed=1; seed<=6; seed++) {
    const start = situation(kind,slowest,seed);
    start.group.members.length = 1;
    for (const wait of [3,8,13]) {
      const e = staged(start.group), own = {...start.body};
      for (let i=0; i<steps(wait) && e.current; i++) tick(e,own);
      if (!e.current) continue;
      const found = parts(kind,e.current.members[0]);
      for (const [n,part] of found.entries()) for (let a=0; a<8; a++) {
        const d = [Math.sin(a*Math.PI/4),0,-Math.cos(a*Math.PI/4)];
        const p = beside(part,d,part.radius+shell+.15);
        if (found.some(q=>gap(p,q)<q.radius+shell+.1)) continue;
        const body = turtle(p.x,p.z,p.depth,a*Math.PI/4);
        if (p.depth<0 || !roomFor(body,4) || sees(kind,body,e.current.members[0])) continue;
        const run = staged(e.current), m = run.current.members[0];
        // As if it had been in view until now, which is the worst case.
        Object.assign(m,{seen:4, offsets:null, distance:Infinity, visible:false});
        tries++;
        for (let i=0; i<steps(6) && run.current; i++) {
          const touched = tick(run,body).touched;
          if (!touched) continue;
          if (!sees(kind,body,m)) caught.push(`${kind} seed ${seed} after ${wait} s, sphere ${n}, bearing ${a*45}`);
          break;
        }
      }
    }
  }
  t.diagnostic(`${tries} getaways`);
  assert.ok(tries>500);
  assert.deepEqual(caught,[]);
});

test('turning back finds the same animal until it is far behind, then open water', t=>{
  let biggest = 0;
  // A jellyfish drifts slowly but bobs up and down as it swims.
  const most = kind=>kind==='jellyfish' ? .6 : 1.4*animals[kind].speed, met = {};
  for (const kind of kinds) for (let seed=1; seed<=4; seed++) {
    const e = new Encounters(seed,kind), body = turtle(100+90*seed,-700,9,0);
    const tag = `${kind} seed ${seed}`;
    let group, last, turning = 0, turns = 0, since = 0, gone, again;
    for (let i=0; i<steps(200) && !again; i++) {
      // Turn round 6 s after it first comes into view, and once more later.
      if (group?.seen) since++;
      if (since===steps(6) || (gone && i===gone+steps(5))) {
        turning = steps(3);
        turns++;
      }
      advance(body,turning-->0 ? 1 : 0,0,step);
      e.advance(body,full);
      const now = e.current;
      if (!group) {
        group = now;
        continue;
      }
      if (gone) {
        if (!now) continue;
        again = now;
        assert.notEqual(now,group);
        assert.ok(i-gone>=steps(group.seen ? pacing.gap[1] : pacing.missed), tag);
        for (const m of now.members) {
          assert.ok(Math.hypot(m.x-body.x,m.z-body.z)>48 && !sees(kind,body,m), tag);
          assert.ok(!m.seen && !now.seen, tag);
        }
        continue;
      }
      if (!now) {
        const far = Math.min(pacing.behind,animals[kind].sight+6);
        assert.ok(group.members.every(m=>m.distance>far && !m.visible), tag);
        gone = i;
        continue;
      }
      assert.equal(now,group,tag);
      const where = now.members.map(m=>[m.x,m.depth,m.z]);
      for (const [n,p] of last?.entries() ?? []) {
        const jump = Math.hypot(...p.map((v,k)=>v-where[n][k]));
        biggest = Math.max(biggest,jump/step/most(kind));
        assert.ok(jump<=most(kind)*step+1e-9, `${tag} jumped ${jump}`);
      }
      last = where;
    }
    assert.ok(turns>=1 && gone, `${tag} never left`);
    met[kind] = (met[kind] ?? 0)+Boolean(again);
  }
  t.diagnostic(`longest step ${biggest.toFixed(2)} times the most allowed, new ones after turning back ${JSON.stringify(met)}`);
  for (const kind of kinds) assert.ok(met[kind]>0, kind);
});

test('long wandering dives keep meeting animals', t=>{
  for (const {seed,starts,hits,met} of [...records(true),...records()]) {
    const counts = kinds.map(kind=>`${kind} ${starts.filter(s=>s.kind===kind).length}`);
    t.diagnostic(`seed ${seed}: ${starts.length} encounters (${counts.join(', ')}), ${hits} bumped into`);
    assert.ok(starts.length>=5 && starts.length<=600/pacing.missed, `seed ${seed}`);
    assert.ok(met===4 || new Set(starts.map(s=>s.kind)).size>=3, `seed ${seed}`);
  }
});

test('jellyfish never drift where fish are waiting to be caught', ()=>{
  for (let seed=1; seed<=20; seed++) {
    const {body} = situation('jellyfish',slowest,seed), alone = new Encounters(seed,'jellyfish').plan('jellyfish',body,1);
    if (!alone) continue;
    const fish = alone.members.map(m=>({x:m.x+1,z:m.z,depth:m.depth+1}));
    assert.equal(new Encounters(seed,'jellyfish').plan('jellyfish',body,1,fish),undefined,`seed ${seed}`);
  }
});

test('a jellyfish never starts in a trail of fish that is still too far off to be loaded', ()=>{
  let tried = 0;
  for (let seed=1; seed<=500; seed++) {
    const next = random(seed), body = turtle(-250+500*next(),-120-500*next(),6+6*next(),6.28*next());
    const e = new Encounters(seed,'jellyfish');
    if (!roomFor(body,3,body.depth) || !e.begin(body,full,[])) continue;
    for (const m of e.current.members) {
      tried++;
      const shoal = new Shoal();
      shoal.locate(m);
      assert.ok(!shoal.nearby.some(f=>Math.hypot(f.x-m.x,f.z-m.z)<2.6 && Math.abs(f.depth-m.depth-1)<3.4),`seed ${seed}`);
    }
  }
  assert.ok(tried>300);
});

test('an animal is announced once, and breathes only at the surface', ()=>{
  let breaths = 0;
  for (const kind of kinds) for (let seed=1; seed<=12; seed++) {
    const {body,group} = situation(kind,slowest,seed), e = staged(group), heard = [];
    for (let i=0; i<steps(45) && e.current; i++) {
      advance(body,0,0,step);
      e.advance(body,full,[],(event,m,name)=>{
        assert.equal(name,kind);
        heard.push(event);
        if (event==='breath') assert.ok(m.depth<1.6, `${kind} at ${m.depth}`);
      });
    }
    assert.ok(heard.filter(event=>event==='seen').length<=1);
    const count = heard.filter(event=>event==='breath').length;
    if (kind==='jellyfish' || kind==='shark') assert.equal(count,0);
    breaths += count;
  }
  assert.ok(breaths>5, `${breaths}`);
});

test('a player who stays in one place still meets the other animals', ()=>{
  const {body} = situation('jellyfish',slowest,2), e = new Encounters(4), found = new Set();
  const home = {x:body.x,z:body.z};
  for (let i=0; i<steps(420); i++) {
    // Swim out about 45 m, turn round and come back again.
    const bearing = Math.atan2(home.x-body.x,body.z-home.z)-body.heading;
    const off = Math.atan2(Math.sin(bearing),Math.cos(bearing)), far = Math.hypot(body.x-home.x,body.z-home.z)>45;
    advance(body,far && Math.abs(off)>.2 ? Math.sign(off) : 0,0,step);
    e.advance(body,full);
    if (e.current) found.add(e.current.kind);
  }
  assert.ok(found.size>=3, [...found].join());
});

test('trying the whales soon brings one up close however the turtle swims, and never a danger', t=>{
  const place = {x:-220,z:-580,depth:6,heading:2,yaw:2};
  const styles = {straight:()=>0, 'round and round':()=>1, weaving:time=>Math.sign(Math.sin(time*.8)),
    'turning now and then':(time,s)=>{
      if (time>=s.until) Object.assign(s,{until:time+.5+3*s.next(),way:[-1,1,1,-1,0][Math.floor(s.next()*5)]});
      return s.way;
    }};
  for (const [name,steer] of Object.entries(styles)) for (const speed of speeds) {
    const waits = [];
    for (let seed=1; seed<=12; seed++) {
      const e = new Encounters(seed,'whales'), body = Object.assign(swimmer(),{...place,speed}), s = {until:0,way:0,next:random(seed)};
      let met = Infinity;
      for (let i=0; i<steps(75) && met===Infinity; i++) {
        advance(body,steer(i*step,s),0,step);
        assert.equal(e.advance(body,full),undefined);
        assert.ok(!e.current || e.current.kind==='whale');
        if (e.current?.members.some(m=>m.visible && m.distance<18)) met = i*step;
      }
      waits.push(met);
      assert.equal(e.enter('shark',body,full,[],2),false);
    }
    waits.sort((a,b)=>a-b);
    t.diagnostic(`${name} at ${speed} m/s: within 18 m and in view after ${waits[6].toFixed(0)} s, at most ${waits.at(-1).toFixed(0)} s`);
    assert.ok(waits[6]<20 && waits.at(-1)<75);
  }
});

test('great whites and tiger sharks take turns, and one can be asked for by name', ()=>{
  const {body} = situation('shark',slowest,2);
  const bred = (only,seed)=>{
    const e = new Encounters(seed,only), found = [];
    for (let tries=0; tries<40 && found.length<4; tries++) {
      e.current = null;
      if (e.begin(body,full)) found.push(e.current.breed);
      assert.ok(!e.current || e.current.kind==='shark');
    }
    assert.equal(found.length,4);
    return found;
  };
  for (const seed of [1,2,3]) {
    const found = bred('shark',seed);
    for (const i of [1,2,3]) assert.notEqual(found[i],found[i-1]);
  }
  assert.notEqual(bred('shark',1)[0],bred('shark',2)[0]);
  for (const breed of ['white','tiger']) assert.deepEqual(new Set(bred(breed,3)),new Set([breed]));
});
