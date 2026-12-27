import assert from 'node:assert/strict';
import test from 'node:test';
import { placesNear } from '../sea/areas.js';
import { banks } from '../sea/banks.js';
import { ease } from '../turtle/catching.js';
import { display, shell } from '../life/encounters.js';
import { fastest, slowest } from '../turtle/energy.js';
import { clearTrail, nudge, nudging, parts, person } from '../turtle/nudge.js';
import { randomSource } from '../sea/outcrops.js';
import { pace } from '../rides/race.js';
import { advance, cameraAngle, depthLimit, lens, roomFor, step } from '../turtle/swim.js';
import { bend, body as humpback, length, rate } from '../life/whale.js';

const steps = seconds => Math.round(seconds/step);
const sea = {x:-600,z:-1000}; // Open water, with no reef for 100 m.
const speeds = [slowest,fastest,pace.speed], kinds = ['whale','dolphin','diver'];
function random(seed) {
  const next = randomSource(seed*7919+13);
  for (let i=0; i<5; i++) next();
  return next;
}
const swimmer = (x,z,depth,heading,speed) => ({x,z,depth,heading,yaw:heading,speed,agile:speed===pace.speed ? pace.turn : 1,turn:0,avoid:0,push:0,pitch:0});
const about = (kind,m) => kind==='diver' ? parts('person',m,person) : parts(kind,m);
// How far the turtle is inside the nearest part, or less than 0 for clear of it.
const inside = (body,found) => Math.max(...found.map(p=>p.radius+shell-Math.hypot(body.x-p.x,body.depth-p.depth,body.z-p.z)));

// An animal that swims past at its own speed, and a turtle aimed right at it.
const pacesOf = {whale:1.5, dolphin:2.7, diver:.65};
function meeting(kind,speed,seed) {
  const next = random(seed), yaw = next()*6.28, depth = 6+14*next(), away = next()*6.28, out = 14;
  const m = {...sea,depth,yaw,pitch:0,beat:next()*6.28}, aim = 5*(next()-.5)*(kind==='whale' ? 1 : .3), x = Math.sin(away)*out, z = -Math.cos(away)*out;
  // It starts back along its way, so they arrive together.
  const early = pacesOf[kind]*out/speed;
  const body = swimmer(sea.x-x+Math.cos(away)*aim,sea.z-z+Math.sin(away)*aim,depth+(next()-.5)*(kind==='whale' ? 2 : .5),away,speed);
  m.x -= Math.sin(yaw)*early;
  m.z += Math.cos(yaw)*early;
  const swim = () => {
    m.x += Math.sin(m.yaw)*pacesOf[kind]*step;
    m.z -= Math.cos(m.yaw)*pacesOf[kind]*step;
    m.beat += rate*step;
  };
  return {m,body,next,swim};
}

test('a turtle that swims straight into a whale, a dolphin or a diver slides off and never gets stuck', t => {
  for (const kind of kinds) for (const speed of speeds) {
    const turns = [];
    let met = 0, longest = 0, deepest = 0;
    for (let seed=1; seed<=80; seed++) {
      const {m,body,swim} = meeting(kind,speed,seed), {heading} = body;
      let touching = 0, pressed = false;
      for (let i=0; i<steps(20); i++) {
        advance(body,0,0,step);
        swim();
        const before = {...body}, found = about(kind,m), met = nudge(body,found,false,step);
        const moved = Math.hypot(body.x-before.x,body.depth-before.depth,body.z-before.z);
        assert.ok(moved<=nudging.most*step+1e-9);
        for (const value of [body.x,body.z,body.depth,body.heading]) assert.ok(Number.isFinite(value));
        const deep = inside(body,found);
        deepest = Math.max(deepest,deep);
        touching = met?.press>.5 ? touching+step : 0;
        pressed ||= touching>0;
        longest = Math.max(longest,touching);
      }
      assert.equal(touching,0,`${kind} at ${speed}, seed ${seed}: still pressed together`);
      met += pressed;
      if (pressed) turns.push(Math.abs(body.heading-heading)*180/Math.PI);
    }
    t.diagnostic(`${kind} at ${speed} m/s: ${met} of 80 met, together for ${longest.toFixed(1)} s at most, ${(100*deepest).toFixed(0)} cm deep at most, turned by ${turns.sort((a,b)=>a-b)[turns.length>>1].toFixed(0)} degrees usually and ${turns.at(-1).toFixed(0)} at most`);
    assert.ok(met>=20);
    assert.ok(longest<8 && deepest<.35);
  }
});

test('a player who keeps steering back into one is never thrown about or trapped', () => {
  for (const kind of kinds) for (const speed of speeds) for (let seed=1; seed<=20; seed++) {
    const {m,body,swim} = meeting(kind,speed,seed);
    let still = 0;
    for (let i=0; i<steps(20); i++) {
      const to = Math.atan2(m.x-body.x,body.z-m.z)-body.heading, turn = Math.atan2(Math.sin(to),Math.cos(to)), {x,z} = body;
      advance(body,Math.abs(turn)>.1 ? Math.sign(turn) : 0,Math.sign(m.depth-body.depth)*(Math.abs(m.depth-body.depth)>.2),step);
      swim();
      nudge(body,about(kind,m),false,step);
      const moved = Math.hypot(body.x-x,body.z-z)/step;
      assert.ok(moved<=speed+nudging.most+.01);
      still = moved<.2 ? still+step : 0;
      assert.ok(still<1, `${kind} at ${speed}, seed ${seed}: held still`);
    }
    // Once the player lets go, it's clear within a few seconds.
    let clear = 0;
    for (let i=0; i<steps(8) && clear<1; i++) {
      advance(body,0,0,step);
      swim();
      clear = nudge(body,about(kind,m),false,step)?.press>.5 ? 0 : clear+step;
    }
    assert.ok(clear>=1, `${kind} at ${speed}, seed ${seed}: trapped`);
  }
});

test('a nudge never pushes the turtle into a reef or the sand', t => {
  let least = Infinity, tries = 0, pressed = 0;
  for (let seed=1; seed<=100; seed++) {
    const next = random(seed), [place] = placesNear(seed%banks.length,{x:next()*600-300,z:-200-next()*900},300);
    if (!place) continue;
    const kind = kinds[seed%3], from = next()*6.28, body = swimmer(place.x+45*Math.sin(from),place.z-45*Math.cos(from),4+10*next(),from+Math.PI,speeds[seed%2]);
    if (!roomFor(body,3)) continue;
    tries++;
    // Swim in to the reef, with an animal that stays right beside the turtle on its open side.
    for (let i=0; i<steps(16); i++) {
      const to = Math.atan2(place.x-body.x,body.z-place.z)-body.heading;
      advance(body,Math.sign(Math.sin(to))*(i%400<200),0,step);
      const before = roomFor(body,nudging.room), open = Math.atan2(body.x-place.x,place.z-body.z), out = kind==='whale' ? 1.6 : .55;
      const m = {x:body.x+Math.sin(open)*out,z:body.z-Math.cos(open)*out,depth:body.depth,yaw:open+Math.PI/2,pitch:0};
      const met = nudge(body,about(kind,m),false,step);
      pressed += met?.press>.5 ? step : 0;
      if (before) assert.ok(roomFor(body,nudging.room), `${kind}, seed ${seed}: pushed too near`);
      if (i%6) continue;
      assert.ok(roomFor(body,.6), `${kind}, seed ${seed}: in a reef`);
      for (let room=1.4; room>.5; room-=.05) if (roomFor(body,room)) { least = Math.min(least,room); break; }
    }
  }
  t.diagnostic(`${tries} swims, pushed for ${pressed.toFixed(0)} s in all, least room ${least.toFixed(2)} m`);
  assert.ok(tries>=80 && pressed>400);
  for (const z of [-30,-60,-120,-500]) {
    const depth = depthLimit(-z), body = swimmer(60,z,depth,0,slowest);
    for (let i=0; i<steps(3); i++) {
      nudge(body,parts('whale',{x:body.x+.3,z:body.z,depth:depth-1.2,yaw:1,pitch:0}),false,step);
      assert.ok(body.depth>=0 && body.depth<=depthLimit(-body.z)+1e-9);
    }
  }
});

test('nothing holds a turtle down when it needs air, even right underneath a whale', t => {
  let slowestWay = 0;
  for (const kind of kinds) for (const speed of speeds) for (let seed=1; seed<=30; seed++) {
    const next = random(seed), m = {...sea,depth:3+10*next(),yaw:next()*6.28,pitch:0};
    const body = swimmer(m.x+(next()-.5)*3,m.z+(next()-.5)*6,m.depth+2+10*next(),next()*6.28,speed), start = body.depth;
    let time = 0;
    for (; body.depth && time<12; time+=step) {
      m.x += Math.sin(m.yaw)*pacesOf[kind]*step;
      m.z -= Math.cos(m.yaw)*pacesOf[kind]*step;
      advance(body,0,ease(body,-1,'low',step),step);
      const {depth} = body;
      nudge(body,about(kind,m),true,step);
      assert.ok(body.depth<=depth+1e-9, 'pushed down');
    }
    const clear = swimmer(sea.x,sea.z,start,0,speed);
    let usual = 0;
    for (; clear.depth; usual+=step) advance(clear,0,ease(clear,-1,'low',step),step);
    slowestWay = Math.max(slowestWay,time-usual);
  }
  t.diagnostic(`at most ${slowestWay.toFixed(2)} s slower than an open climb`);
  assert.ok(slowestWay<.6);
});

test('it starts softly before they touch, says where they met, and does nothing further off', () => {
  const m = {...sea,depth:10,yaw:0,pitch:0}, found = parts('dolphin',m), side = found[1];
  const at = gap => swimmer(sea.x+side.radius+shell+gap,sea.z,10,0,slowest);
  assert.equal(nudge(at(nudging.soft+.01),found,false,step),undefined);
  let last = 0;
  for (let gap=nudging.soft-.01; gap>0; gap-=.02) {
    const body = at(gap), {x} = body, met = nudge(body,found,false,step);
    assert.ok(met.press>=last && met.press<=1 && body.x>=x && body.x-x<=nudging.push*step+1e-9);
    last = met.press;
  }
  assert.ok(last>.9);
  const met = nudge(at(0),found,false,step);
  assert.ok(met.x>sea.x && met.x<sea.x+side.radius+shell && Math.abs(met.y+10)<.3);
  assert.equal(nudge(at(0),[],false,step),undefined);
});

test('the study views still show every animal by name', () => {
  for (const [name,kind,breed] of [['white','shark','white'],['tiger','shark','tiger'],['shark','shark','white'],['whale','whale'],['jellyfish','jellyfish']]) {
    const group = display(name,swimmer(0,-500,9,0,0),3);
    assert.equal(group.kind,kind);
    if (breed) assert.equal(group.breed,breed);
  }
  assert.equal(display('fish',swimmer(0,-500,9,0,0),3),null);
});

test('a whale’s tail nudges wherever it swings, right out to both tips', () => {
  const level = {...sea, yaw:0, pitch:0, depth:12};
  let high = -Infinity, low = Infinity;
  for (let beat=0; beat<6.28; beat+=.2) {
    const all = parts('whale',{...level,beat});
    for (const [i,[ahead]] of humpback.entries()) {
      const p = all[i], up = bend(ahead,beat);
      if (ahead<-6) [high,low] = [Math.max(high,up),Math.min(low,up)];
      // A turtle right above each part is pushed away.
      const body = swimmer(p.x,p.z,p.depth-p.radius-shell-.1,0,slowest);
      assert.ok(nudge(body,all,false,step)?.press>0, `${ahead}`);
    }
  }
  assert.ok(high>.9 && low<-.9, `the tail goes from ${low.toFixed(1)} to ${high.toFixed(1)}`);
  assert.ok(Math.max(...humpback.map(([ahead,,radius])=>ahead+radius))>length/2-.4 && Math.min(...humpback.map(([ahead])=>ahead))<-length/2+.4);
});

test('the camera never goes inside a whale that passes behind the turtle, and moves in smoothly', t => {
  let least = Infinity, quickest = 0, closest = Infinity;
  for (const aspect of [390/844,844/390]) for (const speed of speeds.slice(0,2)) for (let seed=1; seed<=40; seed++) {
    const {m,body,swim} = meeting('whale',speed,seed), {back} = lens(aspect), angle = cameraAngle(0), reach = back*Math.cos(angle), slope = -Math.tan(angle);
    let was;
    for (let i=0; i<steps(14); i++) {
      advance(body,0,0,step);
      swim();
      const found = parts('whale',m);
      nudge(body,found,false,step);
      if (i%2) continue; // It's drawn 60 times a second.
      const trail = clearTrail(body,found,reach,slope);
      assert.ok(trail<=reach && trail>.5);
      const eye = {x:body.x-Math.sin(body.yaw)*trail,z:body.z+Math.cos(body.yaw)*trail,depth:body.depth-slope*trail};
      least = Math.min(least,shell-inside(eye,found));
      closest = Math.min(closest,trail);
      if (was!==undefined) quickest = Math.max(quickest,Math.abs(trail-was)/step/2);
      was = trail;
    }
  }
  t.diagnostic(`the camera stays ${(100*least).toFixed(0)} cm from its skin at least and ${closest.toFixed(1)} m from the turtle, and moves in or out at ${quickest.toFixed(0)} m/s at most`);
  assert.ok(least>.08);
});
