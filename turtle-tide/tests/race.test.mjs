import assert from 'node:assert/strict';
import test from 'node:test';
import { Air, capacity } from '../turtle/air.js';
import { ease, reach } from '../turtle/catching.js';
import { Encounters } from '../life/encounters.js';
import { Energy, fade, fastest, resting } from '../turtle/energy.js';
import { position, Shoal } from '../life/fish.js';
import { Guide } from '../dive/guide.js';
import { ball, coming, danger, easier, groups, lasts, pace, Race, windup } from '../rides/race.js';
import { advance, carry, clearLine, deepest, depthLimit, roomFor, sandDepth, step, swimmer } from '../turtle/swim.js';
import { play } from './player.mjs';

const game = {step, advance, carry, swimmer, Shoal, Energy, Air, capacity, ease, Race, Encounters};
const steps = seconds => Math.round(seconds/step);
const far = (a,b) => Math.hypot(a.x-b.x,a.z-b.z,a.depth-b.depth);
const ahead = (body,p) => (p.x-body.x)*Math.sin(body.heading)-(p.z-body.z)*Math.cos(body.heading);
const good = {air:capacity, calm:true, alone:true};
function turtle() {
  const body = swimmer(760, 20, 12, 0); // No reef for a long way ahead.
  body.speed = fastest;
  return body;
}
// Swim in open water with the race's own rules, at its speed, and nothing else about.
let clock = 0;
function swim(race, body, seconds, {options = () => good, steer = () => [0,0], watch = () => {}} = {}) {
  const seen = {found:0, starts:0, catches:[]};
  for (let i=0; i<steps(seconds); i++) {
    clock += step;
    body.speed = race.speed(body,fastest);
    body.agile = race.agility;
    advance(body,...steer(body,race),step);
    race.advance(body,clock,options(),(event,fish,mouthful)=>{
      if (event==='found') seen.found++;
      if (event==='start') seen.starts++;
      if (event==='fish') seen.catches.push({fish,mouthful,middle:race.shoals.find(s=>s.ball)});
    });
    if (watch(i*step,seen)) break;
  }
  return seen;
}
const toward = target => body => {
  if (!target) return [0,0];
  const angle = Math.atan2(target.x-body.x,body.z-target.z)-body.heading;
  return [Math.max(-1,Math.min(1,3*Math.atan2(Math.sin(angle),Math.cos(angle)))), Math.max(-1,Math.min(1,target.depth-body.depth))];
};
// Go for whatever comes next, and don't circle back for what has gone past.
const chase = (body,race) => toward(race.targets?.find(f=>ahead(body,f)>.5*far(body,f)))(body);
// Catch a rainbow fish and wait for the race, or for its "3, 2, 1".
function going(seed = 1, {ready = false, trial = true} = {}) {
  const race = new Race(seed,trial), body = turtle();
  swim(race,body,90,{steer:chase,watch:()=>ready ? race.windup>0 : race.left>0});
  assert.ok(ready ? race.windup : race.left);
  return {race,body};
}

test('the values make sense together', () => {
  assert.ok(coming.reach>=reach && ball.reach>=reach);
  assert.ok(Math.abs(groups.sizes.reduce((sum,[,chance])=>sum+chance,0)-1)<1e-9);
  assert.deepEqual(groups.sizes.map(([size])=>size),[3,5,8]);
  // One caught at the last moment still leaves air for the whole race.
  assert.ok(windup+lasts+10<coming.low);
  assert.equal(60/(pace.stroke.sweep+pace.stroke.glide),60);
  // It stays long enough to be caught before there's too little air for a race.
  assert.ok(coming.air-coming.low>=8);
  // The warning comes in time for an animal to leave before the race ends.
  assert.ok(danger.between[0]>pace.finish && danger.between[1]<lasts-pace.start);
});

for (const [seed,trial] of [[1],[2],[3],[4],[5],[6],[7,danger.kind],[8,danger.kind]]) {
  test(`a four minute dive with seed ${seed}${trial ? ' and a '+trial : ''}: races never overlap a warning, and animals come only when asked`, () => {
    let was = null, first, treat = -Infinity, animal = -Infinity, group = null, asked = 0, speed = 0;
    const known = new Set();
    const {offered,races,racing,caught} = play({...game,trial,watch({time,body,air,treat:race,company,shoal}) {
      const {current} = company;
      if (current && current!==group) {
        if (current.racing) {
          asked++;
          assert.ok(race.left>=danger.between[0] && race.left<=danger.between[1]);
        } else assert.ok(!race.busy && time-treat>=coming.apart-2*step);
      }
      if (current) animal = time;
      group = current;
      if (race.floating || race.on) treat = time;
      if (race.on) assert.ok(!air.warning, `a warning during a race at ${time}`);
      speed = Math.max(speed,body.speed);
      const p = race.floating;
      if (p && !was) {
        first ??= time;
        assert.ok(!known.has(p.id));
        known.add(p.id);
        assert.ok(!air.warning && !air.breathing && air.level>=coming.air-.1);
        assert.ok(time>animal);
        assert.ok(roomFor(p,coming.room-.1) && clearLine(body,p) && p.depth<=depthLimit(-p.z) && sandDepth(-p.z)>=coming.sand-.1);
        const angle = Math.atan2(p.x-body.x,body.z-p.z)-body.heading;
        assert.ok(Math.abs(Math.atan2(Math.sin(angle),Math.cos(angle)))<=(coming.wide+1)*Math.PI/180);
        // It keeps to its own depths, even when the turtle is deeper.
        const level = Math.max(coming.depth[0],Math.min(coming.depth[1],body.depth));
        assert.ok(far(p,body)<=coming.away[1]+2 && Math.abs(p.depth-level)<=coming.high+.1);
        if (trial===undefined) assert.ok(time>=coming.first[0]);
      }
      was = p;
    }},seed,{seconds:240});
    assert.ok(offered>=1 && races>=1, `${offered} offered, ${races} caught`);
    assert.ok(trial!==undefined || offered<=5 && first<110);
    assert.ok(speed>pace.speed-.01 && speed<=pace.speed);
    assert.ok(racing.every(n=>n>=20), `caught ${racing}`);
    assert.ok(caught>racing.reduce((a,b)=>a+b,0));
    if (trial===undefined) assert.ok(asked<=races);
  });
}

test('the same seed gives the same races, and others differ', () => {
  const run = seed => play(game,seed,{seconds:100});
  assert.deepEqual(run(3),run(3));
  const trail = seed => {
    const {race,body} = going(seed), places = [];
    clock = 0;
    swim(race,body,8,{steer:chase,watch:()=>{ for (const s of race.shoals) if (!places.includes(s.x)) places.push(s.x); }});
    return places;
  };
  clock = 0;
  const once = trail(4);
  clock = 0;
  assert.deepEqual(trail(4),once);
  clock = 0;
  assert.notDeepEqual(trail(5),once);
});

test('a missed rainbow fish swims off, starts nothing, and another comes later', () => {
  const race = new Race(2), body = turtle(), offers = [];
  let was = null, gone;
  const seen = swim(race,body,200,{steer:(body,race)=>race.floating ? [1,0] : [0,0],watch:time=>{
    if (race.floating && !was) offers.push(time);
    if (!race.floating && was) gone ??= [time,was];
    was = race.floating;
    return offers.length===2;
  }});
  assert.ok(!seen.found && !race.on);
  assert.equal(offers.length,2);
  assert.ok(gone[0]-offers[0]<=coming.stays+coming.leaving+.1 && gone[1].leaving>coming.leaving-.02);
  assert.ok(offers[1]-gone[0]>=coming.missed[0]-.1);
});

test('a rainbow fish swims into the way of a turtle that would only just miss it, and not of one that turns away', () => {
  // Aim to one side of where it first was, then steer no more.
  const pass = (seed,off)=>{
    const race = new Race(seed,true), body = turtle();
    swim(race,body,20,{watch:()=>race.floating});
    const p = {...race.floating}, way = Math.atan2(p.x-body.x,body.z-p.z);
    Object.assign(body,{heading:way,yaw:way,x:body.x+off*Math.cos(way),z:body.z+off*Math.sin(way),depth:p.depth});
    let was, moved = 0;
    const seen = swim(race,body,12,{watch:()=>{
      const f = race.floating;
      if (was && f) moved = Math.max(moved,Math.hypot(f.x-was.x,f.z-was.z,f.depth-was.depth)/step);
      was = f && {...f};
      return !f || f.leaving;
    }});
    assert.ok(moved<coming.drift+3,'never a jump: '+moved);
    return seen.found;
  };
  for (let seed=1; seed<=12; seed++) {
    for (const off of [-5,-3,0,3,5]) assert.equal(pass(seed,off),1,seed+' from '+off+' m aside');
    for (const off of [-13,13]) assert.equal(pass(seed,off),0,seed+' from '+off+' m aside');
  }
});

test('none comes when air is short or an animal is about', () => {
  for (const change of [{air:coming.air-1},{alone:false},{calm:false}]) {
    const race = new Race(1);
    swim(race,turtle(),70,{options:()=>({...good,...change}),watch:()=>assert.equal(race.floating,null)});
  }
});

test('one that is still about leaves before air is too short for a race', () => {
  const race = new Race(1,true), body = turtle();
  swim(race,body,20,{watch:()=>race.floating});
  const seen = swim(race,body,coming.leaving+.1,{options:()=>({...good,air:coming.low-.1})});
  assert.ok(!race.floating && !seen.found);
});

test('one caught as it leaves only starts a race that still ends before the warning', () => {
  for (const [air,found] of [[coming.low-.5,true],[coming.low-1.5,false]]) {
    const race = new Race(1,true), body = turtle();
    swim(race,body,20,{watch:()=>race.floating});
    swim(race,body,step,{options:()=>({...good,air:coming.low-.1})});
    assert.ok(race.floating.leaving);
    Object.assign(body,{x:race.floating.x,z:race.floating.z,depth:race.floating.depth});
    assert.equal(!!swim(race,body,step,{options:()=>({...good,air})}).found,found);
  }
  assert.ok(windup+lasts+10<=coming.low-1);
});

test('3, 2, 1 at the usual speed, then exactly 30 seconds that ease up to 11 m/s and back', () => {
  const {race,body} = going(1,{ready:true}), energy = new Energy(), trail = [];
  energy.level = .5;
  let since = race.since, seen = 0;
  assert.deepEqual([lasts,pace.speed],[30,11]);
  swim(race,body,windup+lasts+1,{steer:chase,watch:(time,{starts})=>{
    energy.advance(step,race.on);
    trail.push({time:time+step,speed:race.speed({...body,depth:12},fastest),windup:race.windup,left:race.left,rush:race.rush,agile:race.agility});
    if (race.on) {
      assert.equal(energy.level,1);
      assert.ok(Math.abs(race.since-since-step)<1e-6);
      since = race.since;
    }
    seen = starts;
  }});
  assert.equal(seen,1);
  assert.ok(energy.speed<=fastest && energy.level>.9);
  for (const t of trail) {
    if (t.windup || !t.left) assert.ok(t.speed===fastest && t.agile===1);
    if (t.left && t.left<lasts-pace.start-.01 && t.left>pace.finish+.01) assert.ok(t.speed===pace.speed && t.agile===pace.turn);
  }
  for (let i=1; i<trail.length; i++) assert.ok(Math.abs(trail[i].speed-trail[i-1].speed)<.1, 'the speed jumps');
  assert.ok(Math.abs(trail.find(t=>t.left).time-windup)<.02);
  assert.ok(Math.abs(trail.findLast(t=>t.left).time-windup-lasts)<.02);
  assert.equal(race.since,-1);
  // The energy then fades from full as it always does.
  while (energy.level>=1) energy.advance(step);
  const full = energy.level;
  for (let i=0; i<steps(fade); i++) energy.advance(step);
  assert.ok(Math.abs(energy.level-resting-(full-resting)/Math.E)<.001);
});

test('each fish counts once, a touched group comes whole, and a ball comes in mouthfuls', () => {
  const sizes = new Set(), ids = new Set();
  let mouthfuls = 0;
  for (let seed=1; seed<=12; seed++) {
    const {race,body} = going(seed);
    ids.clear();
    const seen = swim(race,body,lasts,{steer:(body,race)=>toward(race.shoals.find(s=>s.ball && !s.leaving && !s.lost) ?? race.targets?.[0])(body)});
    let total = 0;
    for (const {fish,mouthful} of seen.catches) {
      total += fish.length;
      if (mouthful) mouthfuls++;
      else sizes.add(fish.length);
      for (const {f} of fish) {
        assert.ok(!ids.has(f.id));
        ids.add(f.id);
      }
    }
    assert.equal(race.caught,total);
    assert.ok(total>=30, `seed ${seed} caught ${total}`);
  }
  assert.deepEqual([...sizes].sort(),[3,5,8]);
  assert.ok(mouthfuls>40);
});

test('a ball can be swum through at full speed without missing the fish in between', () => {
  const {race,body} = going(3);
  swim(race,body,6,{watch:()=>race.shoals.some(s=>s.ball)});
  const tower = race.shoals.find(s=>s.ball), before = tower.fish.length;
  assert.equal(before,ball.fish);
  const seen = swim(race,body,6,{steer:toward(tower),watch:()=>ahead(body,tower)<-ball.radius*1.5});
  const bites = seen.catches.filter(c=>c.mouthful), eaten = bites.reduce((sum,{fish})=>sum+fish.length,0);
  assert.ok(eaten>=10 && bites.length>=4, `${eaten} fish in ${bites.length} mouthfuls`);
  assert.equal(tower.fish.length,before-eaten);
});

test('groups and balls have open water, arrive gently, and the next is always an easy swim away', () => {
  let balls = 0;
  for (let seed=1; seed<=20; seed++) {
    const {race,body} = going(seed), known = new Set();
    let bare = 0;
    swim(race,body,lasts-4,{steer:chase,watch:()=>{
      const next = race.shoals.filter(s=>!s.leaving && ahead(body,s)>.5*far(s,body));
      bare = next.some(s=>far(s,body)<ball.away[1]+3) ? 0 : bare+step;
      assert.ok(bare<.8, `nothing ahead with seed ${seed}`);
      for (const s of race.shoals) {
        if (known.has(s)) continue;
        known.add(s);
        const places = s.fish.map(f=>position(f,clock));
        if (s.age<.1) assert.ok(places.every(p=>p.size<.05), 'fish appear at full size');
        else assert.ok(s.age>2, 'one was missed');
        assert.ok(roomFor(s,(s.ball ? ball : groups).room-.1) && s.depth<=depthLimit(-s.z));
        if (s.ball) {
          balls++;
          for (const p of places) assert.ok(p.y<0 && p.y>-sandDepth(-p.z), 'a ball in the sand or the air');
        } else {
          assert.ok(s.depth>=groups.depth[0]);
          for (const p of places) assert.ok(Math.hypot(p.x-places[0].x,p.y-places[0].y,p.z-places[0].z)<2.4);
        }
      }
    }});
  }
  assert.ok(balls>=20);
});

test('when the time ends, a group just ahead waits and the rest swim off without vanishing', t => {
  let near = 0, waited = 0;
  for (let seed=1; seed<=12; seed++) {
    const {race,body} = going(seed);
    swim(race,body,lasts+1,{steer:chase,watch:()=>!race.left});
    const close = race.shoals.filter(s=>s.last && !s.ball), sizes = new Map();
    near += close.length;
    const seen = swim(race,body,7,{steer:toward(close[0]),watch:()=>{
      for (const s of race.shoals) {
        const {size} = position(s.fish[0],clock), last = sizes.get(s);
        if (last!==undefined) assert.ok(Math.abs(size-last)<.05, 'a group vanishes');
        sizes.set(s,size);
      }
      return !race.shoals.length;
    }});
    waited += close.filter(s=>seen.catches.some(({fish})=>fish[0].f.id===s.fish[0].id)).length;
    assert.equal(race.shoals.length,0);
  }
  assert.ok(near>=8 && waited>=near*.8, `${waited} of ${near} caught`);
  t.diagnostic(`${waited} of ${near} waiting groups caught`);
});

test('no new fish come during a warning or a breath, and the time still runs', () => {
  const {race,body} = going(), count = new Set(race.shoals), {left} = race;
  swim(race,body,5,{options:()=>({...good,calm:false}),watch:()=>{ for (const s of race.shoals) assert.ok(count.has(s)); }});
  assert.ok(Math.abs(left-race.left-5)<.01);
  swim(race,body,1);
  assert.ok(race.shoals.some(s=>!count.has(s)));
});

test('turning round brings fish to where the turtle is heading', () => {
  for (let seed=1; seed<=8; seed++) {
    const {race,body} = going(seed), {heading} = body;
    swim(race,body,2.6,{steer:()=>[1,0]});
    assert.ok(Math.cos(body.heading-heading)<.3);
    swim(race,body,1.8);
    assert.ok(race.targets.some(f=>ahead(body,f)>0), `seed ${seed}`);
  }
});

test('a turtle that turns and turns never keeps swimming round the same group', () => {
  for (let seed=1; seed<=12; seed++) for (const way of [-1,1]) {
    const {race,body} = going(seed), beside = new Map();
    swim(race,body,lasts-3,{steer:()=>[way,0],watch:()=>{
      for (const s of race.shoals) {
        if (s.ball || s.leaving) continue;
        beside.set(s,ahead(body,s)<.5*far(s,body) ? (beside.get(s) ?? 0)+step : 0);
        assert.ok(beside.get(s)<2.5, `seed ${seed} swims round one for ${beside.get(s)} s`);
      }
    }});
  }
});

test('the guide points only to a rainbow fish or its groups while they are there', () => {
  const {race,body} = going(6), guide = new Guide();
  let pointed = 0;
  swim(race,body,lasts-1,{steer:(b,r)=>chase(b,r).map(v=>v*.6),watch:()=>{
    guide.advance(body,{nearby:race.targets},true,true,step);
    if (!guide.target) return;
    pointed++;
    assert.ok(/^(shoal|ball)\//.test(guide.target.id));
  }});
  assert.ok(pointed>steps(3));
});

test('the rainbow fish leads the way on screen, clear of the turtle, sand and air', () => {
  for (let seed=1; seed<=6; seed++) {
    const {race,body} = going(seed,{ready:true});
    swim(race,body,windup+lasts-1,{steer:chase,watch:time=>{
      const f = race.leader;
      assert.ok(f.depth>.5 && f.depth<=depthLimit(-f.z));
      if (time<1.5) return;
      assert.ok(far(f,body)>2, 'it swims into the turtle');
      const angle = Math.atan2(f.x-body.x,body.z-f.z)-body.heading;
      assert.ok(Math.cos(angle)>Math.cos(.5), 'it leaves the middle of the screen');
    }});
    swim(race,body,coming.leaving+1.5);
    assert.equal(race.leader,null);
  }
});

test('about a third of races may have an animal, never while a ball could hide it', () => {
  let may = 0;
  const count = 60;
  for (let seed=1; seed<=count; seed++) {
    const {race,body} = going(seed);
    let open = false;
    swim(race,body,lasts,{watch:()=>{
      if (!race.daring) return;
      open = true;
      assert.ok(!race.shoals.some(s=>s.ball && !s.leaving && ahead(body,s)>-2));
      race.met({x:0,z:0,yaw:0});
      assert.ok(!race.daring);
      return true;
    }});
    may += open;
  }
  assert.ok(may/count>.18 && may/count<.52, `${may} of ${count}`);
});

// The hand that steers changes only the race's own rules here. The person is the same,
// and slower than usual, as someone who misses a lot has the most to gain.
const handed = how => class extends Race {
  advance(body,time,options,on) { return super.advance(body,time,{...options,...how},on); }
};

test('a finger or tilting reaches more groups on a phone either way up, and keys change nothing', t => {
  const mean = (how,screen) => {
    let reached = 0, races = 0;
    for (let seed=1; seed<=16; seed++) {
      const {groups:caught,racing} = play({...game,Encounters:undefined,Race:handed(how),trial:true},seed,{seconds:58,slow:2.3,touch:true,screen});
      reached += caught.length;
      races += racing.length;
    }
    return reached/races;
  };
  for (const [screen,narrow] of [[[390,844],1],[[844,390],0]]) {
    const usual = mean({},screen), easy = mean({hand:true,narrow},screen);
    t.diagnostic(`${screen.join(' x ')}: ${usual.toFixed(1)} groups a race, and ${easy.toFixed(1)} with a hand`);
    assert.ok(easy>usual*1.08);
    // `narrow` alone, with keys, is the same race.
    assert.equal(mean({hand:false,narrow},screen),usual);
  }
});

test('a group comes a little nearer to a turtle that only just misses it, but never towards a danger or a reef', () => {
  const steerPast = (race,body) => {
    const next = race.shoals.find(s=>!s.ball && !s.leaving);
    if (!next) return [0,0];
    // Aim to pass it on the right by a bit too much.
    const away = far(next,body), angle = Math.atan2(next.x-body.x,body.z-next.z)+3.4/Math.max(4,away)-body.heading;
    return [Math.max(-1,Math.min(1,3*Math.atan2(Math.sin(angle),Math.cos(angle)))),0];
  };
  let moved = 0;
  for (const how of [{hand:true},{hand:true,calm:false},{hand:true,crossed:true},{}]) {
    let most = 0;
    for (let seed=1; seed<=8; seed++) {
      const {race,body} = going(seed), from = new Map();
      swim(race,body,lasts-4,{steer:(b,r)=>steerPast(r,b),options:()=>{
        const next = race.shoals.find(s=>!s.ball && !s.leaving);
        // An animal that has gone past the turtle, whose way leads through the group.
        const animals = how.crossed && next ? [{x:next.x,z:next.z+3,yaw:0,visible:false}] : [];
        return {...good,...how,animals};
      },watch:()=>{
        for (const s of race.shoals) {
          if (s.ball) continue;
          if (!from.has(s)) from.set(s,{x:s.x,z:s.z,depth:s.depth});
          const gone = far(s,from.get(s));
          most = Math.max(most,gone);
          assert.ok(gone<=easier.most+1e-9);
          if (gone) assert.ok(roomFor(s,groups.room,s.depth) && s.depth<=deepest(s)-.6+1e-9 && s.depth>=groups.depth[0]);
        }
      }});
    }
    if (how.hand && how.calm!==false && !how.crossed) moved = most;
    else assert.equal(most,0,JSON.stringify(how));
  }
  assert.ok(moved>.5, `${moved}`);
});

test('an animal from an earlier race never changes where the next one goes', () => {
  const places = [-1,1].map(way=>{
    clock = 0; // The fish move with the time, so both have to start at the same one.
    const {race,body} = going(3);
    race.met({x:body.x+way*2000,z:body.z-3000,yaw:0});
    swim(race,body,90,{watch:()=>!race.on && !race.shoals.length});
    swim(race,body,90,{steer:chase,watch:()=>race.windup>0});
    assert.ok(race.windup);
    const {x,z,heading,depth} = body, sin = Math.sin(heading), cos = Math.cos(heading);
    const whale = {x:x+30*sin+40*cos,z:z-30*cos+40*sin,depth,yaw:heading,visible:false}, seen = [];
    swim(race,body,6,{options:()=>({...good,animals:[whale]}),watch:()=>{
      for (const s of race.shoals) if (!seen.includes(s)) seen.push(s);
    }});
    assert.ok(seen.length);
    return seen.map(({x,z})=>[x,z]);
  });
  assert.deepEqual(...places);
});
