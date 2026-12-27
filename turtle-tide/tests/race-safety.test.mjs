import assert from 'node:assert/strict';
import test from 'node:test';
import { Air, capacity } from '../turtle/air.js';
import { placesNear } from '../sea/areas.js';
import { banks } from '../sea/banks.js';
import { ease } from '../turtle/catching.js';
import { animals, bodyOf, Encounters, shell } from '../life/encounters.js';
import { Energy, fastest } from '../turtle/energy.js';
import { Shoal } from '../life/fish.js';
import { randomSource } from '../sea/outcrops.js';
import { danger, pace, Race } from '../rides/race.js';
import { advance, carry, depthLimit, roomFor, step, swimmer, verticalRate } from '../turtle/swim.js';
import { play } from './player.mjs';

// Everything that keeps the turtle safe has to work at a race's speed too.
const steps = seconds => Math.round(seconds/step);
const full = {level:capacity, breathing:false};
function random(seed) {
  const next = randomSource(seed*7919+13);
  for (let i=0; i<5; i++) next();
  return next;
}
const racer = (x,z,depth,heading) => ({x,z,depth,heading,yaw:heading,speed:pace.speed,agile:pace.turn,turn:0,avoid:0,push:0,pitch:0});

// Swim about close to the reefs, turning towards them half the time.
function wander(speed,agile) {
  let least = Infinity, slow = 0, stuck = 0, swims = 0;
  for (let seed=1; seed<=60; seed++) {
    const next = random(seed), [place] = placesNear(seed%banks.length,{x:next()*600-300,z:-200-next()*900},300);
    if (!place) continue;
    const from = next()*6.28, body = racer(place.x+45*Math.sin(from),place.z-45*Math.cos(from),8,from+Math.PI);
    Object.assign(body,{speed,agile});
    if (!roomFor(body,3)) continue;
    swims++;
    let way = 0, until = 0, held = 0;
    for (let i=0; i<steps(20); i++) {
      if (i>=until) {
        until = i+steps(.3+1.5*next());
        const to = Math.atan2(place.x-body.x,body.z-place.z)-body.heading;
        way = next()<.5 ? Math.sign(Math.sin(to)) : next()<.5 ? 0 : next()<.5 ? -1 : 1;
      }
      const {x,z} = body;
      advance(body,way,0,step);
      held = Math.hypot(body.x-x,body.z-z)<speed*.5*step ? held+step : 0;
      if (held) slow += step;
      stuck = Math.max(stuck,held);
      if (i%4) continue;
      for (let room=1.4; room>.5; room-=.05) {
        if (!roomFor(body,room)) continue;
        least = Math.min(least,room);
        break;
      }
      assert.ok(roomFor(body,.6), `in a reef with seed ${seed}`);
    }
  }
  return {least,slow,stuck,swims};
}

test('the turtle keeps as clear of the reefs at a race speed as at its usual speed, and never gets stuck', t => {
  const usual = wander(fastest,1), race = wander(pace.speed,pace.turn);
  for (const [name,r] of [['usual',usual],['race',race]]) {
    t.diagnostic(`${name}: ${r.swims} swims, least room ${r.least.toFixed(2)} m, longest held ${r.stuck.toFixed(1)} s, ${r.slow.toFixed(1)} s in all`);
  }
  assert.ok(race.swims>=50);
  assert.ok(race.least>=usual.least-.051 && race.least>=1.1);
  assert.ok(race.stuck<=Math.max(2,usual.stuck+.5));
  assert.ok(race.slow<race.swims*20*.03);
});

function running(left = 10) {
  const race = new Race(1);
  race.left = left;
  assert.equal(race.rush,1);
  return race;
}

test('a sand slope never throws the turtle up, or lets it into the sand', () => {
  for (const heading of [Math.PI,Math.PI*.85,Math.PI*1.2,0]) for (const below of [0,.5,3]) {
    const race = running(), body = racer(150,heading ? -80 : -30,0,heading);
    body.depth = depthLimit(-body.z)-below;
    let slowest = Infinity;
    for (let i=0; i<steps(8) && body.z<-22; i++) {
      body.speed = race.speed(body,fastest);
      slowest = Math.min(slowest,body.speed);
      const {depth} = body;
      advance(body,0,0,step);
      assert.ok((depth-body.depth)/step<=pace.climb*1.1, `rose at ${((depth-body.depth)/step).toFixed(1)} m/s`);
      assert.ok(body.depth<=depthLimit(-body.z)+1e-6);
    }
    assert.ok(slowest>=fastest);
  }
});

test('10 seconds of oxygen is enough to reach the air from anywhere, at a race speed and near reefs', () => {
  let longest = 0;
  for (let seed=1; seed<=80; seed++) {
    const next = random(seed), z = -150-900*next(), deepest = Math.min(30,depthLimit(-z));
    const body = racer(600*next()-300,z,seed%2 ? deepest : 2+(deepest-2)*next(),6.28*next()), air = new Air();
    if (!roomFor(body,1.5)) continue;
    while (air.level>10) air.advance(-body.depth);
    let time = 0;
    const way = [-1,0,1][seed%3];
    while (air.level && !air.breathing) {
      // Finding the key takes a second.
      advance(body,way,ease(body,time>1 ? -1 : 0,air.warning,step),step);
      air.advance(body.depth ? -body.depth : .062);
      time += step;
    }
    assert.ok(air.level, `ran out from ${body.depth} m with seed ${seed}`);
    longest = Math.max(longest,time);
  }
  assert.ok(longest>4 && longest<9.5, `${longest}`);
});

test('climbing and diving are just as fast in a race', () => {
  for (const vertical of [-1,1]) {
    const usual = swimmer(400,20,14,0), race = racer(usual.x,usual.z,14,0);
    usual.speed = fastest;
    for (let i=0; i<steps(1.5); i++) for (const body of [usual,race]) advance(body,0,ease(body,vertical,'',step),step);
    assert.ok(Math.abs(usual.depth-race.depth)<1e-9);
    assert.ok(verticalRate(14,vertical)>3);
  }
});

const copy = group => ({...group, members:group.members.map(m=>({...m, offsets:m.offsets?.map(o=>[...o]) ?? null}))});
function staged(group) {
  const e = new Encounters(1);
  e.current = copy(group);
  return e;
}
// Any overlap at all, counted as a touch or not.
const hits = (kind,m) => m.offsets.some((o,i)=>Math.hypot(...o)<bodyOf(kind,m)[i][2]+shell);
function tick(e,body,horizontal = 0,vertical = 0) {
  advance(body,horizontal,ease(body,vertical,'',step),step);
  const touched = e.advance(body,full);
  return {touched,hit:e.current?.members.some(m=>hits(e.current.kind,m))};
}
// Bring the animal into a race somewhere out in the ocean.
function situation(seed) {
  const next = random(seed), e = new Encounters(seed);
  for (let tries=0; tries<80; tries++) {
    const body = racer(1200*next()-600,-170-1400*next(),1.65+28*next(),next()*6.28);
    if (e.enter(danger.kind,body,full,[],danger.notice)) return {e,body,next};
  }
}
const inputs = [];
for (const h of [-1,0,1]) for (const v of [-1,0,1]) if (h || v) inputs.push([h,v]);
function dodges({body,group},horizontal,vertical,wait) {
  const own = {...body}, e = staged(group);
  for (let i=0; i<steps(9) && e.current; i++) {
    const held = i>=steps(wait) && i<steps(wait+1.2);
    if (tick(e,own,held ? horizontal : 0,held ? vertical : 0).hit) return false;
  }
  return true;
}

test('swimming straight at the animal at full speed gives plenty of warning, and any simple move avoids it', t => {
  let came = 0, touches = 0, lead = Infinity, fewest = inputs.length, late = inputs.length;
  for (let seed=1; seed<=120; seed++) {
    const s = situation(seed);
    if (!s) continue;
    came++;
    const {e,body} = s;
    let first, sight, touched = false, close, i = 0;
    const trail = [];
    for (; i<steps(14) && e.current && !touched; i++) {
      trail.push({body:{...body},group:copy(e.current)});
      touched = !!tick(e,body).touched;
      if (first===undefined && e.current?.members.some(m=>m.visible)) {
        first = i;
        sight = {body:{...body},group:copy(e.current)};
      }
    }
    if (!touched) continue;
    touches++;
    lead = Math.min(lead,(i-first)*step);
    // It takes a second to notice the words, then the key is held for just over one.
    fewest = Math.min(fewest,inputs.filter(([h,v])=>dodges(sight,h,v,1)).length);
    close = trail[Math.max(0,i-steps(1.6))];
    late = Math.min(late,inputs.filter(([h,v])=>dodges(close,h,v,0)).length);
  }
  t.diagnostic(`${came} came, ${touches} touched by a straight swim, least warning ${lead.toFixed(2)} s, `
    +`at least ${fewest} of ${inputs.length} moves avoid it from first sight and ${late} from 1.6 s away`);
  assert.ok(came>=100 && touches>=60);
  assert.ok(lead>=3);
  assert.ok(fewest>=6);
  assert.ok(late>=2);
});

test('it keeps to one line at its own speed or slower, whatever the turtle does, and a touch counts only after a fair look', () => {
  let touches = 0;
  for (let seed=1; seed<=60; seed++) {
    const s = situation(seed);
    if (!s) continue;
    const {body,next} = s, group = copy(s.e.current);
    for (let swim=0; swim<3; swim++) {
      const own = {...body}, e = staged(group);
      let way = [0,0], until = 0, seen = 0, before = null;
      for (let i=0; i<steps(9) && e.current; i++) {
        if (i>=until) {
          until = i+steps(.2+next());
          way = swim ? [Math.round(2*next()-1),Math.round(2*next()-1)] : [0,0];
        }
        const [m] = e.current.members, {touched} = tick(e,own,...way);
        if (m.visible) seen += step;
        // It sways a metre either side of its line, and may slow down for a turtle
        // that can't see it, but it never leaves the line or speeds up.
        assert.ok(Math.abs((m.x-group.x)*group.cos+(m.z-group.z)*group.sin)<1.11, 'it turned towards the turtle');
        if (before) assert.ok(Math.hypot(m.x-before[0],m.z-before[1])<=animals[danger.kind].speed*step*1.04);
        before = [m.x,m.z];
        if (!touched) continue;
        touches++;
        assert.ok(seen>=danger.notice-.02, `touched after ${seen} s in view`);
        break;
      }
    }
  }
  assert.ok(touches>=30);
});

test('it leaves for good once it has been seen and is out of sight again, so it is never met later', () => {
  let left = 0;
  for (let seed=1; seed<=40; seed++) {
    const s = situation(seed);
    if (!s) continue;
    const {e,body} = s;
    let gone = 0;
    // Swim until it's in view, then turn right round and swim away.
    for (let i=0; i<steps(12) && e.current; i++) {
      const {seen} = e.current, [m] = e.current.members;
      const {hit} = tick(e,body,seen && m.age<8 ? 1 : 0);
      if (hit) break;
      if (!e.current && seen) gone = m.age;
    }
    if (!gone) continue;
    left++;
    assert.ok(gone<12);
  }
  assert.ok(left>=20, `${left}`);
});

test('it never comes during a warning, a breath, a sharp turn or beside a reef', () => {
  const base = situation(1).body;
  for (const [air,change] of [[{level:9,breathing:false},{}],[{level:80,breathing:true},{}],[full,{turn:.9}],[full,{avoid:1}]]) {
    const e = new Encounters(1);
    assert.equal(e.enter(danger.kind,{...base,...change},air,[],danger.notice),false);
    assert.equal(e.current,null);
  }
});

// Someone who turns hard for every fish and goes back for more of the ball, from
// where a real dive starts. `dodges` turns away a second after the warning.
function weaving(seed,dodges) {
  const game = {step, advance, carry, swimmer, Shoal, Energy, Air, capacity, ease, Race, Encounters, trial:danger.kind}, races = [];
  let race, shown = 0;
  play({...game, watch({time,treat,company,touched}) {
    if (treat.on && !race) races.push(race = {});
    if (!treat.on) {
      if (race) race.over = true;
      race = undefined;
    }
    const animal = company.current?.racing && company.current.members[0], r = races.at(-1);
    if (animal?.visible) r.seen ??= time;
    if (touched && animal) r.warning ??= time-r.seen; // One that comes later, out of a race, isn't dodged.
  }},seed,{seconds:170, steer({body,treat,company}) {
    const animal = company.current?.racing && company.current.members[0];
    shown = animal?.visible ? shown+step : 0;
    const side = p => (p.x-body.x)*Math.cos(body.heading)+(p.z-body.z)*Math.sin(body.heading);
    if (dodges && shown>1 && shown<2.4) return [side(animal)>0 ? -1 : 1,0];
    const next = treat.on && treat.shoals.find(s=>!s.leaving);
    if (!next) return;
    const to = Math.atan2(next.x-body.x,body.z-next.z)-body.heading, turn = Math.atan2(Math.sin(to),Math.cos(to));
    const deeper = next.ball ? 0 : next.depth-body.depth;
    return [Math.abs(turn)>.06 ? Math.sign(turn) : 0, Math.abs(deeper)>.5 ? Math.sign(deeper) : 0];
  }});
  return races.filter(r=>r.over);
}

test('an animal that is due comes into view in most races, even for a player who weaves about', t => {
  for (const dodges of [false,true]) {
    const all = Array.from({length:30},(_,i)=>weaving(i+1,dodges)), first = all.map(([r])=>r), later = all.flatMap(r=>r.slice(1));
    const seen = races => races.filter(r=>r.seen).length, touched = [...first,...later].filter(r=>r.warning);
    t.diagnostic(`${dodges ? 'dodges' : 'never dodges'}: seen in ${seen(first)} of ${first.length} first races and ${seen(later)} of ${later.length} later ones, `
      +`${touched.length} touched${touched.map(r=>`, ${r.warning.toFixed(2)} s after it was seen`).join('')}`);
    assert.ok(seen(first)>=first.length*.7 && seen(later)>=later.length*.6);
    assert.ok(later.length>=15 && touched.every(r=>r.warning>=danger.notice-.02));
    if (dodges) assert.ok(touched.length<=1); // It happens two to four times in 1,400 races, and where the dive starts decides when.
  }
});
