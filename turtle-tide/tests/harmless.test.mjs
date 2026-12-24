import assert from 'node:assert/strict';
import test from 'node:test';
import { Danger } from '../danger.js';
import { animals, shell } from '../encounters.js';
import { Harmless, kinds, sharing } from '../harmless.js';
import { nudge } from '../nudge.js';
import { hovering } from '../nurse-shark.js';
import { craft, cruising, waving } from '../submarine.js';
import { basking, drifting, reach } from '../sunfish.js';
import { advance, deepest, from, place, roomFor, step, swimmer } from '../swim.js';
import { beside, gliding } from '../whale-shark.js';

const steps = seconds=>Math.round(seconds/step);
const start = {nurse:{x:-79,z:-35,heading:0}, whaleshark:{x:-220,z:-580,heading:2}, sunfish:{x:-220,z:-580,heading:2}, submarine:{x:-220,z:-580,heading:2}};
const turtle = (name,speed=3.8)=>Object.assign(swimmer(),{...start[name],yaw:start[name].heading,depth:1.65,speed});
const only = (gentle,name)=>gentle[name==='whaleshark' ? 'whale' : name].members[0];
// Swim with one, as main.js does. `drive` returns [across, down], as the keys do.
function swim(name,seconds,drive,visit=()=>{},seed=3,body=turtle(name)) {
  const gentle = new Harmless(seed,name), usual = body.speed;
  for (let i=0; i<steps(seconds); i++) {
    const m = only(gentle,name), [across,down] = drive(body,m,i*step);
    gentle.advance(body,{climbing:down<0});
    body.speed = gentle.pace(body,usual,down<0);
    advance(body,across,down,step);
    nudge(body,gentle.touching().flat(),down<0,step);
    if (only(gentle,name)) visit(only(gentle,name),body,i*step,gentle);
  }
  return {gentle,body};
}
const towards = (body,p,depth)=>{
  const {ahead,side} = from(body,p), miss = Math.atan2(side,ahead);
  return [Math.max(-1,Math.min(1,miss*4)),Math.max(-1,Math.min(1,depth-body.depth))];
};

test('each link brings its animal within a few seconds, close to the way the turtle is going', () => {
  for (const name of kinds) for (const seed of [1,2,3,4]) {
    let first, near = Infinity, i = 0;
    swim(name,14,()=>[0,0],(m,body,time)=>{
      if (m.clear>.9) first ??= time;
      if (!(i++%12)) near = Math.min(near,from(body,m).away);
    },seed);
    assert.ok(first<4,`${name}, seed ${seed}: ${first} s`);
    assert.ok(near<7.5,`${name}, seed ${seed}: ${near.toFixed(1)} m`);
  }
});

test('none of them is a danger, and none can start a warning', () => {
  for (const name of kinds) {
    assert.equal(animals[name],undefined);
    const threat = new Danger();
    swim(name,3,()=>[0,0],(m,body)=>threat.advance(body,null,{}));
    assert.deepEqual([threat.near,threat.target,threat.words],[0,null,'']);
  }
});

test('they never appear, vanish or change size where the turtle could see it', () => {
  for (const name of kinds) for (const seed of [1,2,3]) {
    let last, clear = 0;
    const {gentle} = swim(name,130,(body,m,time)=>[Math.sin(time*.11+seed)*.5,Math.sin(time*.3)*.3],m=>{
      assert.ok(Math.abs(m.clear-(m===last ? clear : 0))<step*1.2,`${name}: ${clear} to ${m.clear}`);
      assert.ok(m.scale===undefined);
      [last,clear] = [m,m.clear];
    },seed);
    assert.ok(gentle);
  }
});

test('they keep clear of rock and reef, and in deep enough water', () => {
  for (const name of kinds) for (const seed of [1,2,3]) {
    let i = 0;
    swim(name,120,(body,m,time)=>[Math.sin(time*.13+seed)*.6,0],m=>{
      if (i++%20) return;
      assert.ok(roomFor(m,1.2),`${name} is ${JSON.stringify([m.x,m.z,m.depth])}`);
      assert.ok(m.depth<=deepest(m)+.6 && m.depth>.4);
    },seed);
  }
});

test('climbing for air is as quick from under each of them as in open water', () => {
  for (const name of kinds) {
    const time = (under,after)=>{
      const gentle = new Harmless(3,name), body = turtle(name);
      for (let i=0; i<steps(after); i++) gentle.advance({...body,...only(gentle,name) ? place(only(gentle,name),0,12) : {}});
      const m = only(gentle,name), at = place(m,...under);
      if (name==='sunfish' && after===20) assert.ok(Math.abs(m.roll)>1.2);
      Object.assign(body,at,{depth:m.depth+3,heading:m.yaw,yaw:m.yaw});
      const alone = {...body};
      let took = 0, clear = 0;
      for (; body.depth>.12 && took<12; took+=step) {
        gentle.advance(body,{climbing:true,urgent:true});
        body.speed = gentle.pace(body,3.8,true);
        assert.equal(body.speed,3.8);
        advance(body,0,-1,step);
        nudge(body,gentle.touching().flat(),true,step);
      }
      for (; alone.depth>.12; clear+=step) advance(alone,0,-1,step);
      return [took,clear];
    };
    for (const under of [[0,0],[1,.3],[-1,-.3],[-3,0],[2.5,.6]]) for (const after of [6,20]) {
      const [took,clear] = time(under,after);
      assert.ok(took<=clear+.35,`${name} from ${under}: ${took.toFixed(2)} s and not ${clear.toFixed(2)}`);
    }
  }
});

test('the turtle never swims into one', () => {
  for (const name of kinds) {
    let least = Infinity, i = 0;
    swim(name,40,(body,m)=>m ? towards(body,m,m.depth) : [0,0],(m,body,time,gentle)=>{
      if (i++%6 || m.distance>3) return;
      for (const parts of gentle.touching()) for (const p of parts) least = Math.min(least,Math.hypot(p.x-body.x,p.z-body.z,p.depth-body.depth)-p.radius-shell);
    });
    assert.ok(least>-.3 && least<1,`${name}: ${least.toFixed(2)} m`);
  }
});

test('only one of the whale shark, the sunfish and the submarine comes at a time, in some dives and not in the first minute', t => {
  const found = {whaleshark:0,sunfish:0,submarine:0};
  let dives = 0;
  for (let seed=1; seed<=60; seed++) {
    const gentle = new Harmless(seed), body = turtle('sunfish');
    const seen = new Set();
    dives++;
    for (let i=0; i<steps(240); i+=1) {
      body.x += Math.sin(body.heading)*3.8*step;
      body.z -= Math.cos(body.heading)*3.8*step;
      // Round in a wide ring, over deep water.
      body.heading += .02*step;
      body.yaw = body.heading;
      gentle.advance(body);
      const about = ['whaleshark','sunfish','submarine'].filter(name=>only(gentle,name));
      assert.ok(about.length<2);
      if (about.length) assert.ok(i*step>=Math.min(gliding.first[0],drifting.first[0],cruising.first[0])-1);
      about.forEach(name=>seen.add(name));
    }
    seen.forEach(name=>found[name]++);
  }
  t.diagnostic(`${JSON.stringify(found)} in ${dives} dives`);
  assert.ok(found.whaleshark>dives*.1 && found.whaleshark<dives*.45);
  assert.ok(found.sunfish>dives*.2 && found.sunfish<dives*.6);
  assert.ok(found.submarine>dives*.1 && found.submarine<dives*.45);
});

test('they wait while something else is about, and leave the water to it after a while', () => {
  for (const name of ['whaleshark','sunfish','submarine']) {
    const gentle = new Harmless(1,name), body = turtle(name);
    let due = 0;
    for (let i=0; i<steps(60); i++) {
      gentle.advance(body,{quiet:false});
      assert.ok(!only(gentle,name));
      due += gentle.due ? step : 0;
    }
    assert.ok(due>sharing.waits-2 && due<sharing.waits+4,`${due} s`);
  }
  const gentle = new Harmless(3,'nurse'), body = turtle('nurse');
  for (let i=0; i<steps(5); i++) gentle.advance(body,{quiet:false});
  assert.ok(!gentle.nurse.shark && !gentle.due);
});

test('they go when a danger or a race comes, by swimming off as the haze closes', () => {
  // The submarine only moves away, because a thing that people made can't melt into the sea close by.
  for (const name of kinds) if (name!=='submarine') {
    const gentle = new Harmless(3,name), body = turtle(name,3.4);
    for (let i=0; i<steps(5); i++) gentle.advance(body);
    assert.ok(only(gentle,name).clear>.9);
    let time = 0;
    for (; only(gentle,name)?.clear && time<9; time+=step) gentle.advance(body,{hurry:true,quiet:false});
    assert.ok(time>hovering.fades-.1 && time<4,`${name}: ${time.toFixed(1)} s`);
    assert.ok(name==='nurse' || !gentle.busy);
  }
});

test('swimming along a whale shark is slow enough to look at it, from its tail to its face', t => {
  let along = 0, level = 0, looks = 0, was = false, slowest = Infinity;
  swim('whaleshark',40,()=>[0,0],(m,body,time,gentle)=>{
    const {ahead} = from(m,body,m.yaw);
    if (ahead>-5 && ahead<beside.face-.8 && !looks) along += step;
    if (gentle.gazing) level += step;
    if (gentle.gazing && !was) looks++;
    was = gentle.gazing;
    slowest = Math.min(slowest,body.speed);
  });
  t.diagnostic(`${along.toFixed(1)} s along it, ${level.toFixed(1)} s by its face, never slower than ${slowest.toFixed(1)} m/s`);
  assert.ok(along>3.5 && along<9);
  assert.ok(level>beside.looks-.5 && level<beside.looks+2);
  assert.equal(looks,1);
  assert.ok(slowest>.5);
});

test('climbing or turning away from a whale shark gives the turtle its speed back', () => {
  for (const way of [[0,-1],[-1,0]]) {
    let free;
    const {body} = swim('whaleshark',30,(b,m,time)=>{
      if (free===undefined && m && from(m,b,m.yaw).ahead>beside.face-.3) free = time;
      return free===undefined || time>free+1.8 ? [0,0] : way;
    },(m,b,time)=>{
      if (free!==undefined && way[1] && time<free+1.7 && time>free+.02) assert.equal(b.speed,3.8);
      if (free!==undefined && way[0] && Math.abs(time-free-1.75)<.01) assert.ok(b.speed>2.4,`${b.speed}`);
    });
    assert.ok(free>0 && body);
  }
});

test('the turtle can swim all the way round a sunfish', () => {
  const seen = new Set();
  let far = 0;
  swim('sunfish',45,(body,m)=>{
    if (!m || from(body,m).away>9) return m ? towards(body,place(m,0,4),m.depth) : [0,0];
    // Keep it on the right, about four metres away.
    const {ahead,side} = from(body,m), away = Math.hypot(ahead,side), wanted = Math.PI/2+(4.2-away)*.35;
    const off = Math.atan2(side,ahead)-wanted;
    return [Math.max(-1,Math.min(1,off*3)),Math.max(-1,Math.min(1,m.depth-body.depth))];
  },(m,body)=>{
    const {ahead,side,away} = from(m,body,m.yaw);
    if (away>7) return;
    seen.add(Math.floor((Math.atan2(side,ahead)+Math.PI)/(Math.PI/4)));
    far = Math.max(far,away);
  });
  assert.ok(seen.size>=8,`${[...seen]}`);
});

test('a sunfish comes up now and then, lies on its side just under the surface and goes down again', () => {
  let lay = 0, times = 0, was = false, top = Infinity, sank = false;
  const body = turtle('sunfish');
  swim('sunfish',90,(b,m)=>m ? [from(b,m).away>14 ? towards(b,m,3)[0] : 0,0] : [0,0],m=>{
    const flat = Math.abs(m.roll)>1.2;
    lay += flat ? step : 0;
    if (flat && !was) times++;
    if (times && !flat && m.depth>2) sank = true;
    was = flat;
    top = Math.min(top,m.depth);
  },3,body);
  assert.ok(times>=1 && times<=3 && lay>basking.lies*.4*times,`${times} times, ${lay.toFixed(1)} s`);
  assert.ok(top>.4 && top<basking.depth+.35 && sank);
  assert.ok(reach>1.2);
});

test('a grey nurse shark hangs almost still beside its pillars, and moves on from a turtle behind it', () => {
  const gentle = new Harmless(3,'nurse'), body = turtle('nurse',0), speeds = [];
  for (let i=0; i<steps(60); i++) {
    gentle.advance(body);
    if (i>steps(4)) speeds.push(gentle.nurse.shark.speed);
  }
  assert.ok(Math.min(...speeds)<.1 && Math.max(...speeds)<=hovering.speed+.05);
  const m = gentle.nurse.shark;
  for (let i=0; i<steps(4); i++) {
    Object.assign(body,place(m,-1.9,0),{heading:m.yaw});
    gentle.advance(body);
  }
  assert.ok(m.speed>.8 && m.speed<=hovering.brisk);
});

test('in an ordinary dive a nurse shark belongs to the same places each time', () => {
  const where = seed=>{
    const found = [];
    for (const [x,z] of [[80,-95],[-79,-95],[-48,-131],[115,-136],[-67,-173],[84,-191],[128,-221],[-16,-244]]) {
      const gentle = new Harmless(seed), body = Object.assign(swimmer(),{x,z:z-30,heading:0,yaw:0,depth:5});
      for (let i=0; i<steps(2) && !gentle.nurse.shark; i++) gentle.advance(body);
      found.push(gentle.nurse.shark ? Math.round(gentle.nurse.shark.x)+','+Math.round(gentle.nurse.shark.z) : '');
    }
    return found;
  };
  assert.deepEqual(where(5),where(5));
  const all = [1,2,3,4,5,6,7,8].flatMap(where), some = all.filter(Boolean).length/all.length;
  assert.ok(some>.05 && some<.7,`${some}`);
});

test('a submarine is a little larger than the real ones, and much larger than the turtle', () => {
  assert.ok(craft.long>3 && craft.long<4 && craft.wide<craft.long && craft.high<craft.long);
  const gentle = new Harmless(3,'submarine'), body = turtle('submarine');
  for (let i=0; i<steps(3); i++) gentle.advance(body);
  const m = gentle.submarine.craft, parts = gentle.submarine.parts(), {ahead,side} = parts.reduce((far,p)=>{
    const q = from(m,p,m.yaw);
    return {ahead:Math.max(far.ahead,Math.abs(q.ahead)+p.radius),side:Math.max(far.side,Math.abs(q.side)+p.radius)};
  },{ahead:0,side:0});
  assert.ok(Math.abs(2*ahead-craft.long)<.5 && Math.abs(2*side-craft.wide)<.4,`${(2*ahead).toFixed(1)} by ${(2*side).toFixed(1)}`);
});

test('a submarine passes slowly, slows down for a turtle beside it, and the pilot looks, smiles and waves', () => {
  let slowest = Infinity, fastest = 0, waved = 0, rested = 0, near = 0;
  swim('submarine',60,(body,m)=>{
    if (!m || m.leaving) return [0,0];
    // Come round to the front and stay there.
    const to = place(m,4.5,0), {ahead} = from(body,to);
    body.speed = ahead<1.5 ? .4 : 3.4;
    return towards(body,to,m.depth);
  },(m,body)=>{
    if (m.age<2 || m.leaving) return;
    fastest = Math.max(fastest,m.speed);
    if (m.distance>4) return;
    near += step;
    slowest = Math.min(slowest,m.speed);
    if (m.pilot.wave>.8) waved += step;
    if (m.pilot.wave<.1) rested += step;
  });
  assert.ok(near>10 && slowest<cruising.speed*.6 && fastest<=cruising.speed+.02,`${near.toFixed(1)} s, ${slowest.toFixed(2)} to ${fastest.toFixed(2)} m/s`);
  assert.ok(waved>waving.lasts*.6 && rested>1,`waved for ${waved.toFixed(1)} s and rested for ${rested.toFixed(1)}`);
});

test('nobody has to go near a submarine, and it leaves by moving away until the haze hides it', () => {
  for (const seed of [1,2,3,4,5]) {
    const gentle = new Harmless(seed,'submarine'), body = turtle('submarine');
    for (let i=0; i<steps(6); i++) gentle.advance(body);
    const m = gentle.submarine.craft;
    // Something that matters more starts while the two are close.
    let time = 0, last = m.clear;
    for (; gentle.submarine.craft===m && time<60; time+=step) {
      const away = from(body,m).away;
      gentle.advance(body,{hurry:true,quiet:false});
      if (away<cruising.hides-.5) assert.ok(m.clear>=last-1e-6,'it faded where it was plain to see');
      last = m.clear;
      advance(body,0,0,step);
    }
    assert.ok(time>2 && time<30,`${time.toFixed(0)} s`);
  }
});
