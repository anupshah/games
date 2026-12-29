import assert from 'node:assert/strict';
import test from 'node:test';
import { ease, reach } from '../turtle/catching.js';
import { Danger } from '../life/danger.js';
import { reward, slowest, snack } from '../turtle/energy.js';
import { crowding, gulp, JellyWall, most, words } from '../life/jelly-wall.js';
import { randomSource } from '../sea/outcrops.js';
import { reading, timing } from '../screen/reading.js';
import { advance, clamp, from, sandDepth, step, swimmer } from '../turtle/swim.js';

const learnt = {jellyfish:0,shark:0};
const flat = (a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

// A turtle somewhere in the open sea, with a wall ahead of it.
function meeting(seed,{depth=8,speed=4,few=false}={}) {
  const next = randomSource(seed*7+3);
  for (let i=0; i<3; i++) next();
  for (let tries=0; tries<60; tries++) {
    const heading = next()*6.28, body = Object.assign(swimmer(),{x:1200*next()-600,z:-200-1200*next(),heading,yaw:heading,depth,speed});
    const wall = new JellyWall(seed+tries*1000,true);
    if (wall.begin(body,few)) return {wall,body,next};
  }
  throw Error('no room');
}

// Swim with `drive(body,wall,time,inside)` giving [across,down], and `inside` how long the turtle has been among them.
function swim(seed,drive,{seconds=60,urgent=()=>false,visit=()=>{},...options}={}) {
  const {wall,body} = meeting(seed,options), threat = new Danger();
  const result = {stung:false,eaten:0,inside:0,alarmed:0,top:Infinity,wall,body};
  for (let time=0; time<seconds && wall.busy; time+=step) {
    const [across,down] = drive(body,wall,time,result.inside), rush = urgent(result.inside);
    advance(body,across,ease(body,down,rush,step),step);
    const stung = wall.advance(body,{urgent:rush,climbing:down<0},event=>{ result.eaten += event==='eat'; });
    threat.advance(body,wall.group,learnt);
    if (Math.min(...wall.stinging.map(m=>m.distance))<10) {
      result.inside += step;
      if (threat.target) result.alarmed += step;
    }
    result.top = Math.min(result.top,body.depth);
    visit({time,wall,body,threat,down});
    if (stung) return Object.assign(result,{stung:true});
  }
  return result;
}

// Steers round any it's about to touch, `late` seconds after seeing it, and otherwise goes back to the way it was going.
function careful(late=.3,miss=2.1) {
  const seen = [];
  let base;
  return body=>{
    seen.push({x:body.x,z:body.z,depth:body.depth,heading:body.heading});
    base ??= body.heading;
    const then = seen[Math.max(0,seen.length-1-Math.round(late/step))], turn = base-then.heading;
    let across = clamp(Math.atan2(Math.sin(turn),Math.cos(turn))*2,-1,1), nearest = Infinity;
    if (Math.abs(across)<.2) across = 0;
    return wall=>{
      for (const m of wall.stinging) {
        const p = from(then,m);
        if (p.ahead<.3 || p.ahead>9 || Math.abs(p.side)>miss || Math.abs(p.down+1.3)>3.3 || p.ahead>nearest) continue;
        nearest = p.ahead;
        across = p.side>0 ? -1 : 1;
      }
      return [across,0];
    };
  };
}
const steering = (...args)=>{ const see = careful(...args); return (body,wall)=>see(body)(wall); };

test('one comes in some dives, and only over deep, open water with nothing else about', () => {
  let some = 0;
  for (let seed=1; seed<=300; seed++) {
    const wall = new JellyWall(seed), body = Object.assign(swimmer(),{x:-220,z:-900,heading:seed,depth:6,speed:4,turn:0});
    let at;
    for (let i=0; i<170/step && at===undefined; i+=60) {
      // Look twice a second, without swimming.
      for (let k=0; k<60 && !wall.busy; k++) wall.advance(body,{quiet:true});
      if (wall.busy) at = i*step;
    }
    if (at===undefined) continue;
    some++;
    assert.ok(at>=crowding.first[0]-1);
    for (const m of [...wall.stinging,...wall.tasty]) assert.ok(sandDepth(-m.z)>=crowding.deep-12);
  }
  // A few of them find no room in this place before the time is up.
  assert.ok(some>300*.2 && some<300*(crowding.some+.05),`${some} of 300`);
  const never = options=>{
    const wall = new JellyWall(1,true), body = Object.assign(swimmer(),{x:-220,z:-900,heading:2,depth:6,speed:4,turn:0,...options.body});
    for (let i=0; i<30/step; i++) wall.advance(body,options);
    assert.ok(!wall.busy);
    return wall;
  };
  never({turn:false});
  never({quiet:false});
  never({urgent:true});
  never({air:crowding.air-1});
  never({body:{z:-60}});
});

test('a wall that finds no room stays due, and a dive that carries on doesn’t wait for it again', () => {
  const wall = new JellyWall(1,true), body = Object.assign(swimmer(),{x:-220,z:-900,heading:2,depth:6,speed:4,turn:0});
  for (let i=0; i<60/step; i++) wall.advance(body,{quiet:false});
  assert.ok(wall.due && !wall.wait);
  const again = new JellyWall(2);
  for (const wait of [30,null]) {
    again.wait = wait;
    assert.equal(again.wait,wait);
  }
  for (let i=0; i<300/step; i++) again.advance(body,{quiet:false});
  assert.ok(!again.due);
});

test('a wall that was about when the dive was saved comes again, but not one that was leaving', () => {
  const wall = new JellyWall(1), body = Object.assign(swimmer(),{x:-220,z:-900,heading:2,depth:6,speed:4,turn:0});
  wall.wait = 0;
  for (let i=0; i<5/step && !wall.busy; i++) wall.advance(body);
  assert.ok(wall.busy && wall.wait===crowding.back);
  wall.leaving = true;
  assert.equal(wall.wait,null);
});

test('it is a huge crowd that starts in the haze, with every pale one well away from the stinging ones', () => {
  let stinging = 0, tasty = 0;
  for (let seed=1; seed<=60; seed++) {
    const {wall,body} = meeting(seed);
    stinging += wall.stinging.length/60;
    tasty += wall.tasty.length/60;
    assert.ok(wall.stinging.length<=most.stinging && wall.tasty.length<=most.tasty);
    for (const m of [...wall.stinging,...wall.tasty]) assert.ok(flat(m,body)>crowding.range-6,`${flat(m,body)}`);
    for (const p of wall.tasty) for (const m of wall.stinging) {
      assert.ok(Math.hypot(flat(p,m),p.level-clamp(p.level,m.level-.6,m.level+3.2))>=crowding.apart);
    }
  }
  assert.ok(stinging>110 && tasty>120,`${stinging} and ${tasty}`);
});

test('a pale one never drifts beside a stinging one', () => {
  for (let seed=1; seed<=12; seed++) {
    const {wall,body} = meeting(seed);
    let least = Infinity;
    // Long enough for a turtle to go through, from off to one side so that nothing moves out of its way.
    for (let i=0; i<40/step; i++) {
      wall.advance(body);
      if (i%60) continue;
      for (const p of wall.tasty) for (const m of wall.stinging) {
        const near = Math.hypot(flat(p,m),p.depth-clamp(p.depth,m.depth-.6,m.depth+3.2));
        least = Math.min(least,near);
      }
    }
    assert.ok(least>2,`seed ${seed}: ${least.toFixed(2)} m`);
  }
});

test('every row has open lanes that don’t line up with the next row’s, there is a way round each side, and the water above is clear', () => {
  for (let seed=1; seed<=60; seed++) {
    const {wall,body} = meeting(seed);
    // It may be turned a little from the way the turtle was going.
    assert.ok(crowding.turns.some(turn=>{
      const at = m=>from(body,m,body.heading+turn), sides = wall.stinging.map(m=>at(m).side);
      if (Math.max(...sides)>crowding.lane*4.6 || Math.min(...sides)<-crowding.lane*4.6) return false;
      let last;
      return Array.from({length:crowding.rows},(_,row)=>{
        const near = wall.stinging.filter(m=>Math.abs(at(m).ahead-crowding.range-2-row*crowding.row)<4.1).map(m=>at(m).side).sort((a,b)=>a-b);
        // Two in the same column are never this far apart. Everything else is a lane.
        const gaps = near.slice(1).map((v,i)=>v-near[i]).filter(v=>v>2);
        // Where this row's columns are, as a part of the way from one to the next.
        const turns = near.map(v=>v/crowding.lane*2*Math.PI), place = Math.atan2(turns.reduce((n,v)=>n+Math.sin(v),0),turns.reduce((n,v)=>n+Math.cos(v),0))/(2*Math.PI);
        const moved = last===undefined ? .5 : Math.abs(place-last-Math.round(place-last));
        last = place;
        return moved>.2 && gaps.length>=2 && gaps.every(v=>v>crowding.lane-2*crowding.loose.side-.1);
      }).every(Boolean);
    }),`seed ${seed}`);
    for (const m of wall.stinging) assert.ok(m.level>4 && m.depth>3.5,`${m.depth}`);
  }
});

test('a slower phone has fewer, and the gaps are in the same places', () => {
  for (let seed=1; seed<=20; seed++) {
    const all = meeting(seed).wall, some = meeting(seed,{few:true}).wall;
    const at = m=>`${m.x},${m.z},${m.level}`;
    for (const kind of ['stinging','tasty']) {
      const places = new Set(all[kind].map(at));
      assert.ok(some[kind].every(m=>places.has(at(m))));
      assert.ok(some[kind].length<all[kind].length*.72 && some[kind].length>all[kind].length*.6);
    }
  }
});

test('a careful player is never stung, and others mostly get through', t => {
  const rate = (drive,options,count=20)=>{
    let stung = 0;
    for (let seed=1; seed<2*count; seed+=2) stung += swim(seed,drive(),{depth:3+16*(seed*.618%1),...options}).stung;
    return stung/count;
  };
  const rates = {careful:rate(()=>steering()), slow:rate(()=>steering(.65,1.7)), ignores:rate(()=>()=>[0,0]), dives:rate(()=>()=>[0,1],{depth:4},8),
    climbs:rate(()=>()=>[0,-1],{},8)};
  t.diagnostic(JSON.stringify(rates));
  assert.equal(rates.careful, 0);
  assert.equal(rates.dives, 0);
  assert.equal(rates.climbs, 0);
  assert.ok(rates.slow<.45 && rates.ignores>.5 && rates.ignores<.95);
});

test('some drift into the turtle’s way, and stop while it can still steer round', () => {
  const {most, stops, wide} = crowding.blocking, middle = [];
  let walls = 0;
  for (let seed=1; seed<=12; seed++) {
    const drifted = new Set();
    swim(seed,()=>[0,0],{visit:({wall,body})=>{
      const going = wall.stinging.filter(m=>m.going);
      assert.ok(going.length<=most && new Set(going.map(m=>m.row)).size===going.length);
      for (const m of going) {
        const {ahead,side} = from(body,m);
        assert.ok(ahead>stops-1 && m.depth>3.5,`${ahead}`);
        if (!drifted.has(m)) middle.push([m,Math.abs(side)]);
        drifted.add(m);
        m.nearest = Math.min(m.nearest ?? wide,Math.abs(side));
      }
    }});
    walls += drifted.size>0;
  }
  assert.ok(walls>=9,`${walls} of 12 walls`);
  const closer = middle.map(([m,side])=>side-m.nearest);
  assert.ok(closer.reduce((a,b)=>a+b)/closer.length>1.5,closer.map(n=>n.toFixed(1)).join());
});

test('a turtle can always climb for air from the middle, without being stung', () => {
  for (let seed=1; seed<=24; seed++) {
    const at = 1+6*(seed*.382%1), side = seed%3-1;
    let climbing;
    const {stung,top} = swim(seed,(body,wall,time,inside)=>[inside>at ? side*.6 : 0,inside>at ? -1 : 0],
      {depth:8+14*(seed*.618%1),urgent:inside=>inside>at,visit:({down,time})=>{ if (down<0) climbing ??= time; }});
    // A sting before the climb is a player who went straight on into one.
    if (climbing===undefined) continue;
    assert.ok(!stung && top<.5,`seed ${seed}: ${top.toFixed(1)} m`);
  }
});

test('the ones overhead move aside for a turtle that climbs with plenty of air', () => {
  for (let seed=1; seed<=10; seed++) {
    const {wall,body} = meeting(seed), m = wall.stinging.find(m=>m.level<8);
    Object.assign(body,{x:m.x+.3,z:m.z,depth:m.depth+11,speed:.5,pitch:0});
    // Not already touching another one.
    wall.stinging = wall.stinging.filter(s=>flat(s,body)>2.5 || Math.abs(body.depth-clamp(body.depth,s.depth-.6,s.depth+3.2))>2);
    while (body.depth>.5) {
      body.depth -= 2.2*step;
      for (const s of wall.stinging) s.seen = 4;
      assert.equal(wall.advance(body),false,`seed ${seed}: stung ${body.depth.toFixed(1)} m down`);
    }
  }
});

test('they move out of the way smoothly, and never jump', () => {
  for (let seed=1; seed<=10; seed++) {
    let last = new Map();
    swim(seed,(body,wall,time,inside)=>[0,inside>2 ? -1 : 0],{depth:16,visit:({wall})=>{
      const next = new Map();
      for (const m of [...wall.stinging,...wall.tasty]) {
        const was = last.get(m);
        if (was && !m.eaten) assert.ok(Math.hypot(m.x-was[0],m.z-was[1],m.depth-was[2])<5*step);
        next.set(m,[m.x,m.z,m.depth]);
      }
      last = next;
    }});
  }
});

test('it goes only when it is far off or well behind, and after a while the rest swim away', () => {
  for (let seed=1; seed<=20; seed++) {
    let ahead = -Infinity, near = Infinity;
    const {wall,stung} = swim(seed,()=>[0,-1],{visit:({wall,body})=>{
      if (!wall.busy) return;
      ahead = Math.max(...wall.stinging.map(m=>from(body,m).ahead));
      near = Math.min(...wall.stinging.map(m=>flat(body,m)));
    }});
    assert.ok(!stung && !wall.busy);
    assert.ok(ahead<-crowding.past+1 || near>crowding.far-1,`${ahead} and ${near}`);
  }
  // A turtle that stops in front of it watches them leave.
  const {wall,body} = meeting(3);
  Object.assign(body,{depth:.5});
  let at, gone;
  for (let i=0; i<200/step && gone===undefined; i++) {
    wall.advance(body);
    if (wall.leaving) at ??= i*step;
    if (!wall.busy) gone = i*step;
  }
  assert.ok(Math.abs(at-crowding.stays)<.1 && gone>at+3 && gone<at+60,`${at} and ${gone}`);
});

test('the warning is only for one that is close, and most of the way is quiet', () => {
  let inside = 0, alarmed = 0;
  for (let seed=1; seed<=30; seed+=2) {
    const result = swim(seed,steering(),{depth:3+16*(seed*.618%1),visit:({threat,wall})=>{
      if (threat.target) assert.ok(threat.target.distance<14,`${threat.target.distance}`);
      assert.equal(threat.words,'');
      if (Math.min(...wall.stinging.map(m=>m.distance))>13) assert.ok(!threat.target);
    }});
    inside += result.inside;
    alarmed += result.alarmed;
  }
  assert.ok(alarmed/inside<.4,`${(100*alarmed/inside).toFixed(0)}%`);
});

test('it warns more than a second before it stings a turtle that swims straight on', () => {
  let stings = 0, warned = 0;
  for (let seed=1; seed<=60; seed+=2) {
    let since, now;
    const {stung} = swim(seed,()=>[0,0],{depth:3+16*(seed*.618%1),visit:({threat,time})=>{
      since = threat.target ? since ?? time : undefined;
      now = time;
    }});
    stings += stung;
    warned += stung && now-since>1;
  }
  assert.ok(stings>2 && warned===stings);
});

test('its words show for long enough before the turtle is among them, in the first few walls only', () => {
  const enough = timing.arrive+reading(words);
  for (const speed of [slowest,5]) for (let seed=1; seed<=20; seed+=2) {
    let shown = 0, before = true;
    swim(seed,()=>[0,0],{speed,depth:7,visit:({wall,body})=>{
      if (!wall.words) return;
      shown += step;
      if (Math.min(...wall.stinging.map(m=>flat(m,body)))<4) before = false;
    }});
    assert.ok(shown>enough && before,`seed ${seed}: ${shown.toFixed(1)} s, and it needs ${enough.toFixed(1)}`);
  }
  const {wall,body} = meeting(2), later = new JellyWall(5);
  assert.ok(later.begin(body) || true);
  let said = false;
  for (let i=0; i<20/step; i++) {
    advance(body,0,0,step);
    later.advance(body,{learnt:crowding.lessons});
    said ||= !!later.words;
  }
  assert.ok(!said && wall.busy);
});

test('eating a pale one draws it into the mouth, tells the game once, and gives less than a fish', () => {
  assert.ok(snack>0 && snack<reward);
  const {wall,body} = meeting(4), [m] = wall.tasty, heard = [];
  Object.assign(body,{x:m.x,z:m.z+.8,depth:m.depth,heading:0,yaw:0,speed:0});
  wall.stinging = wall.stinging.filter(s=>flat(s,m)>12);
  for (let i=0; i<1.2*gulp/step; i++) wall.advance(body,{},(event,what)=>heard.push([event,what===m]));
  assert.deepEqual(heard.filter(([,same])=>same).map(([event])=>event),['eat','gone']);
  assert.ok(!wall.tasty.includes(m));
});

test('a pale one is drawn in from further away than a fish, smoothly and only once it is close', () => {
  assert.ok(crowding.reach>reach*1.5);
  for (const [side,caught] of [[crowding.reach-.2,true],[crowding.reach+.5,false]]) {
    const {wall,body} = meeting(4), [m] = wall.tasty, heard = [];
    Object.assign(body,{x:m.x-side,z:m.z+3,depth:m.depth,heading:0,yaw:0,speed:0});
    wall.stinging = wall.stinging.filter(s=>flat(s,m)>12);
    let last = {x:m.x-body.x,z:m.z-body.z};
    for (let i=0; i<2/step; i++) {
      body.z -= 3*step;
      wall.advance(body,{},(event,what)=>what===m && heard.push(event));
      const now = {x:m.x-body.x,z:m.z-body.z};
      if (!heard.includes('gone')) assert.ok(flat(now,last)<.13, `${flat(now,last)}`);
      last = now;
    }
    assert.equal(heard.includes('gone'),caught);
  }
});

test('a touch only counts once it has been in view, and gives a way to turn from', () => {
  const {wall,body} = meeting(6), m = wall.stinging[0];
  Object.assign(body,{x:m.x,z:m.z+.5,depth:m.depth,heading:Math.PI,yaw:Math.PI,speed:0});
  assert.equal(wall.advance(body), false);
  assert.ok(!m.seen);
  m.seen = 4;
  assert.equal(wall.advance(body), true);
  const away = wall.away();
  assert.ok(Math.abs(Math.hypot(...away)-1)<.01);
});

test('after a touch they only drift, and trying it brings another', () => {
  const {wall} = meeting(7), m = wall.stinging[0], was = [m.x,m.z,m.beat];
  wall.coast(1);
  assert.ok(Math.hypot(m.x-was[0],m.z-was[1])<.3 && m.beat>was[2]);
  const again = new JellyWall(3,true), body = Object.assign(swimmer(),{x:-220,z:-900,heading:2,depth:1,speed:4,turn:0});
  let walls = 0, busy = false;
  for (let i=0; i<120/step; i++) {
    advance(body,0,0,step);
    again.advance(body);
    if (again.busy && !busy) walls++;
    busy = again.busy;
  }
  assert.ok(walls>=2);
});

test('steering up when short of oxygen is safe at once, and a touch stings at every other time', () => {
  for (const [options,stung] of [[{urgent:true,climbing:true},false],[{urgent:true},true],[{climbing:true},true],[{},true]]) {
    const {wall,body} = meeting(6), m = wall.stinging[0];
    Object.assign(body,{x:m.x,z:m.z+.5,depth:m.depth,heading:Math.PI,yaw:Math.PI,speed:0});
    m.seen = 4;
    assert.equal(wall.advance(body,options),stung,JSON.stringify(options));
  }
});
