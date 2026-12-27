import assert from 'node:assert/strict';
import test from 'node:test';
import { Air, capacity } from '../turtle/air.js';
import { ease } from '../turtle/catching.js';
import { coral } from '../sea/coral-forms.js';
import { growth, kinds, reefShape, species } from '../sea/coral-reef.js';
import { Encounters } from '../life/encounters.js';
import { Energy, fastest, slowest } from '../turtle/energy.js';
import { Shoal } from '../life/fish.js';
import { center, outcrops, randomSource } from '../sea/outcrops.js';
import { pace, Race } from '../rides/race.js';
import { beside, garden, headland, hollowsOf, mount, reefLimit, reefsNear, reefTop, siting, terrace } from '../sea/reef-places.js';
import { advance, bottom, carry, cameraReach, cameraRise, clearLine, deepest, depthLimit, openWater, sandDepth, step, swimmer } from '../turtle/swim.js';
import { play } from './player.mjs';

const steps = seconds=>Math.round(seconds/step);
const turtle = (x,z,depth,heading,speed=slowest,agile=1)=>
  ({x,z,depth,heading,yaw:heading,speed,agile,turn:0,avoid:0,push:0,pitch:0});
function random(seed) {
  const next = randomSource(seed*7919+13);
  for (let i=0; i<5; i++) next();
  return next;
}
// One of each kind, and a few of the others. The rocks under the kelp have no coral, and tests of their own.
const around = reefsNear({x:0,z:-300},420);
const first = [...kinds.keys()].filter(k=>kinds[k].form!=='kelp').map(k=>around.find(place=>place.k===k));
const some = [...new Set([...first,...around.slice(0,10)])];
const onIt = (place,next)=>{
  const [left,back,right,front] = kinds[place.k].box, room = Math.min(right-left,front-back)/2, a = 6.28*next(), r = room*Math.sqrt(next());
  const shelf = place.k===headland || place.k===terrace ? (back+front)/2 : 0;
  return {x:place.x+r*Math.sin(a),z:place.z+shelf-r*Math.cos(a)};
};

test('a reef is close to the start, with others further out, and none is on the pillars or the way ahead', () => {
  const start = swimmer(), near = reefsNear(start,0).concat(reefsNear(start,30));
  assert.ok(near.some(place=>place.k===headland) && near.some(place=>place.k===terrace));
  let away = Infinity;
  for (let a=0; a<6.28; a+=.05) for (let r=5; r<60; r+=1) {
    const x = r*Math.sin(a), z = -r*Math.cos(a);
    if (reefTop(x,z)<sandDepth(-z)-.5) away = Math.min(away,r);
  }
  assert.ok(away>8 && away<35, `the nearest coral is ${away} m away`);
  assert.ok(around.filter(place=>place.k===mount).length>=4);
  for (const p of outcrops(true)) assert.ok(reefTop(p.x,p.z)>=sandDepth(-p.z), `coral on the pillar at ${p.x}, ${p.z}`);
  for (let d=-20; d<1500; d+=2) assert.ok(reefLimit(center(d),-d)>=Math.min(depthLimit(d),20), `a reef on the route at ${d}`);
});

test('reefs stay in the same place whichever way the turtle comes, and in every dive', async () => {
  const again = await import('../sea/reef-places.js?another-dive');
  const places = list=>list.map(({id,k,x,z,yaw})=>JSON.stringify({id,k,x,z,yaw}));
  const all = new Set(places(around)), next = random(3);
  for (let i=0; i<200; i++) {
    const point = {x:500*next()-250,z:80-600*next()};
    for (const place of places(again.reefsNear(point,20))) assert.ok(all.has(place) || !around.some(p=>JSON.parse(place).id===p.id));
    const {x,z} = point;
    assert.equal(again.reefLimit(x,z),reefLimit(x,z));
  }
});

test('reefs never meet, and each mount is clear of the pillars', () => {
  const wide = reefsNear({x:0,z:-1500},1800);
  assert.ok(wide.length>30);
  for (const a of wide) for (const b of wide) {
    if (a===b || a.k===terrace && b.k===headland || a.k===headland && b.k===terrace) continue;
    assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>(a.k===mount ? 72 : 40), `${a.id} meets ${b.id}`);
  }
  for (const place of wide.filter(p=>p.k===mount)) {
    assert.ok(Math.abs(place.x-center(-place.z))>=siting.course);
    for (let a=0; a<6.28; a+=.4) assert.ok(openWater({x:place.x+34*Math.sin(a),z:place.z-34*Math.cos(a),depth:2}));
  }
});

test('the ground is covered in healthy coral of every kind and many sizes', () => {
  const kindsSeen = new Set();
  // The banks of sand that the wrecks are on have tests of their own.
  for (const k of kinds.keys()) if (!['wreck','kelp'].includes(kinds[k].form)) {
    const {kind,colonies,ground,sand} = reefShape(k), [left,back,right,front] = kind.box, next = random(k+1);
    colonies.forEach(c=>kindsSeen.add(c.form));
    assert.ok(colonies.length>1200);
    assert.ok(Math.max(...colonies.map(c=>c.r))/Math.min(...colonies.map(c=>c.r))>5);
    let hard = 0, covered = 0;
    for (let i=0; i<4000; i++) {
      const x = left+(right-left)*next(), z = back+(front-back)*next(), [y,sandy] = ground(x,z);
      if (y>12 || y>sand(z)-.4 || sandy>.3) continue;
      hard++;
      if (colonies.some(c=>Math.hypot(c.x-x,c.z-z)<c.r+.15)) covered++;
    }
    assert.ok(hard>300 && covered/hard>.6, `${kind.name}: ${covered} of ${hard} covered`);
  }
  assert.deepEqual([...kindsSeen].sort(),[...species].sort());
});

test('coral never comes near the surface, and the climb to air is open above every reef', () => {
  for (const k of kinds.keys()) for (const c of reefShape(k).colonies) assert.ok(-c.y-c.tall>=growth.shallowest-1e-6);
  const next = random(5);
  for (const place of some) for (let i=0; i<30; i++) {
    const at = onIt(place,next), body = turtle(at.x,at.z,0,6.28*next());
    if (!openWater({...body,depth:1})) continue;
    body.depth = deepest(body);
    assert.ok(body.depth>1.6);
    const from = body.depth;
    let time = 0;
    while (body.depth>0 && time<10) {
      advance(body,0,-1,step);
      time += step;
    }
    assert.ok(time<from/2.5+2, `${time.toFixed(1)} s up from ${from.toFixed(1)} m at ${place.id}`);
  }
});

test('the turtle can swim straight out of a reef on any heading, at its usual speed', () => {
  for (const place of first) for (let i=0; i<16; i++) {
    const [,back] = kinds[place.k].box, x = place.x, z = place.z+(place.k===headland || place.k===terrace ? back/3 : 0);
    const body = turtle(x,z,deepest({x,z}),i*Math.PI/8);
    for (let t=0; t<steps(8); t++) {
      const was = {...body};
      advance(body,0,0,step);
      // A pillar further off may turn it. A reef never does.
      if (reefLimit(body.x,body.z)<Infinity && body.avoid===0) {
        assert.ok(Math.hypot(body.x-was.x,body.z-was.z)>slowest*step*.99, `held at ${place.id}`);
      }
    }
    assert.ok(Math.hypot(body.x-x,body.z-z)>slowest*8*.8);
  }
});

test('the turtle always passes above the coral it sees, at its usual speed and at a race speed', t => {
  for (const [name,speed,agile] of [['usual',fastest,1],['race',pace.speed,pace.turn]]) {
    let least = Infinity, most = 0, over = 0;
    for (const place of some) for (let seed=1; seed<=12; seed++) {
      const next = random(seed*31+place.k), from = 6.28*next(), middle = onIt(place,()=>next()*.3), race = new Race(1);
      race.left = 10;
      const body = turtle(middle.x+45*Math.sin(from),middle.z-45*Math.cos(from),0,from+Math.PI,speed,agile);
      if (!openWater({...body,depth:1})) continue;
      body.depth = deepest(body);
      let way = 0, dive = 1;
      for (let i=0; i<steps(10); i++) {
        if (i%steps(1)===0) [way,dive] = [next()<.6 ? 0 : 2*next()-1,next()<.7 ? 1 : 0];
        if (name==='race') body.speed = race.speed(body,fastest);
        const {depth} = body;
        advance(body,way,dive,step);
        const top = reefTop(body.x,body.z);
        if (top<50) {
          over++;
          least = Math.min(least,top-body.depth);
        }
        most = Math.max(most,(depth-body.depth)/step);
      }
    }
    t.diagnostic(`${name}: ${(over*step).toFixed(0)} s over coral, least room ${least.toFixed(2)} m, fastest lift ${most.toFixed(1)} m/s`);
    assert.ok(over*step>150);
    assert.ok(least>.38);
    assert.ok(most<=pace.climb*1.4);
  }
});

test('the ride over a reef is smooth, and there is always room for the camera', () => {
  for (const place of some) {
    const next = random(place.k+9);
    for (let i=0; i<400; i++) {
      const {x,z} = onIt(place,next), here = reefLimit(x,z), a = 6.28*next();
      const there = reefLimit(x+.3*Math.sin(a),z-.3*Math.cos(a));
      if (Math.max(here,there)<50) assert.ok(Math.abs(here-there)<.3*growth.slope*1.6);
      const y = cameraRise(z,-deepest({x,z}),1.2,x)-deepest({x,z});
      assert.ok(y<=-.56 && y>=-bottom(x,z)+.39);
    }
  }
  assert.ok(cameraReach>growth.body);
});

test('no clear line for the arrow, a fish or an animal goes through a reef', () => {
  const [,,,peak] = first;
  const west = {x:peak.x-38,z:peak.z,depth:18}, east = {x:peak.x+38,z:peak.z,depth:18};
  assert.ok(!clearLine(west,east) && !clearLine(west,{x:east.x,z:east.z}));
  assert.ok(clearLine({...west,depth:2.5},{...east,depth:2.5}));
  assert.ok(!openWater({x:peak.x,z:peak.z,depth:18}));
});

test('ordinary fish and a whole dive with races and animals stay out of the reefs', () => {
  for (const place of first) {
    const fish = new Shoal(), body = turtle(place.x,place.z,2,0);
    fish.locate(body);
    for (const f of fish.nearby) assert.ok(f.depth<reefTop(f.x,f.z), `${f.id} is in ${place.id}`);
  }
  const game = {step,advance,carry,swimmer:()=>swimmer(10,45,1.65,0),Shoal,Energy,Air,capacity,ease,Race,Encounters};
  for (const seed of [2,5]) play({...game},seed,{seconds:120,watch({body,treat,company}) {
    assert.ok(body.depth<=deepest(body)+1e-6);
    for (const s of treat?.shoals ?? []) if (s.depth) assert.ok(s.depth<=reefTop(s.x,s.z));
    for (const m of company?.current?.members ?? []) if (m.depth) assert.ok(m.depth<reefTop(m.x,m.z), `${company.current.kind} is in a reef`);
  }});
});

test('every reef has open water beside its coral, with room for a school of fish', () => {
  for (const place of first) {
    const found = hollowsOf(place);
    assert.ok(found.length>=8, `${place.id} has ${found.length}`);
    for (const {x,z,floor,crest} of found) {
      assert.ok(floor-crest>1.5 && beside(place,{x,z})===0);
      assert.ok(Math.abs(reefShape(place.k).ground(...toOwn(place,x,z))[0]-floor)<1e-6 || floor===sandDepth(-z));
    }
  }
});
function toOwn({x,z,yaw},px,pz) {
  const sin = Math.sin(yaw), cos = Math.cos(yaw), u = px-x, v = pz-z;
  return [u*cos-v*sin,u*sin+v*cos];
}

test('each coral shape is whole, fits the space kept for it, and has a cheaper one for further away', () => {
  for (const kind of species) {
    const [near,far] = [coral(kind,false),coral(kind,true)];
    for (const {points,indices,shades} of [near,far]) {
      assert.ok(points.every(Number.isFinite) && shades.every(Number.isFinite) && shades.length===points.length);
      assert.ok(indices.length%3===0 && indices.every(i=>i>=0 && i<points.length/3));
      let wide = 0, top = 0;
      for (let i=0; i<points.length; i+=3) {
        wide = Math.max(wide,Math.hypot(points[i],points[i+2]));
        top = Math.max(top,points[i+1]);
      }
      assert.ok(wide<=1.08 && top<=1.02, `${kind} is ${wide.toFixed(2)} wide and ${top.toFixed(2)} tall`);
    }
    assert.ok(far.indices.length<near.indices.length*.65, kind);
  }
});

test('patches near the beach stay on the sand', () => {
  for (const place of around.filter(p=>p.k===garden)) assert.ok(place.z>20);
});
