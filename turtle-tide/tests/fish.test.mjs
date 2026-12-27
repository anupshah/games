import assert from 'node:assert/strict';
import test from 'node:test';
import { Air, capacity } from '../turtle/air.js';
import { channelsNear, onBank, placeOf } from '../sea/areas.js';
import { banks } from '../sea/banks.js';
import { fishAround, loose, Shoal, position } from '../life/fish.js';
import { GameState } from '../state.js';
import { advance, clamp, openWater, speed, step, swimmer } from '../turtle/swim.js';

function dive(body=swimmer()) {
  const fish = new Shoal(), air = new Air();
  const caught = [];
  fish.locate(body);
  let elapsed = 0;
  function move(seconds,horizontal=0,vertical=0) {
    for (let i=0; i<Math.round(seconds/step); i++) {
      advance(body,horizontal,vertical,step);
      elapsed += step;
      air.advance(body.depth===0 ? .062 : -body.depth);
      fish.advance(body,elapsed,f=>caught.push(f.id));
    }
  }
  return {body,fish,air,caught,move};
}

test('a dive down the opening ribbon leads back to a full breath',()=>{
  const {body,fish,air,caught,move} = dive();
  const trail = fish.nearby.filter(f=>f.id.startsWith('shelf/'));
  assert.equal(trail.length,16);
  for (const target of trail) {
    while (-body.z < -target.z) {
      move(step,clamp((target.x-body.x)*.55-body.heading*2,-1,1),
        clamp((target.depth-body.depth)*1.4,-1,1));
    }
  }
  assert(caught.length>=14);
  assert(caught.includes('shelf/10'));
  assert(body.depth<2);
  assert(air.level>capacity-18 && air.level<capacity-16);
  move(2,0,-1);
  assert.equal(air.level,capacity);
});

test('turning back along the same line never restores fish or air',()=>{
  // Start eastbound off rose. Two turns in open water put the
  // swimmer on the same line, two turning radii farther east.
  const {body,fish,air,caught,move} = dive(swimmer(46*speed,53,6,Math.PI/2));
  const {x,z} = body;
  move(6);
  const first = caught.slice();
  assert(first.length>=2);
  move(1.5,1);
  move(4.5,-1);
  move(8);
  assert(Math.abs(body.z-z)<1e-7 && body.x<x);
  assert.deepEqual(caught.filter(id=>first.includes(id)),first);
  assert.equal(caught.length,fish.collected.size);
  assert.equal(air.level,capacity-20);
  const replay = dive(swimmer(46*speed,53,6,Math.PI/2));
  replay.move(6);
  assert.deepEqual(replay.caught,first);
});

test('collect from any bearing, scatter neighbours, then regroup',()=>{
  for (let i=0; i<16; i++) {
    const angle = i*Math.PI/8;
    const {fish,move,caught} = dive(swimmer(9-2*Math.cos(angle),-2*Math.sin(angle),1.7,angle));
    const neighbour = fish.nearby.find(f=>f.id==='shelf/1');
    move(.45);
    assert(caught.includes('shelf/0'));
    assert(Number.isFinite(neighbour.startled));
    const calm = {...neighbour,startled:-Infinity};
    assert.notDeepEqual(position(neighbour,.48),position(calm,.48));
    assert.deepEqual(position(neighbour,1.5),position(calm,1.5));
  }
});

test('fish at every visit to a bank or the channel have their own identity, once each',()=>{
  const fish = new Shoal(), awards = [], k = banks.findIndex(bank=>bank.x===84);
  function visit(x,z,id) {
    fish.locate({x,z});
    const anchor = fish.nearby.find(f=>f.id===id);
    if (anchor) fish.advance(anchor,100*awards.length,f=>awards.push(f.id));
    fish.locate({x:900,z:900});
    return anchor;
  }
  const stops = [];
  for (let j=0; j>-6; j--) for (const i of [-1,0,1]) {
    const place = placeOf(k,i,j);
    if (place) stops.push([...onBank(place,-19,8.8),[banks[k].seed,i,0-j,1,0].join('/')]);
  }
  for (const {origin,n} of channelsNear(1500,1500)) stops.push([16,-origin-100,'wall/'+n+'/4']);
  assert.equal(stops[1][2],'274/0/0/1/0');
  const found = stops.filter(stop=>visit(...stop));
  assert(found.length>8 && found.length>stops.length*.8);
  assert.equal(new Set(awards).size,awards.length);
  const total = awards.length;
  for (const stop of stops) assert(!visit(...stop));
  assert.equal(awards.length,total);
});

test('the deep trail is reachable with time to react, climb and breathe',()=>{
  const {fish,move,air,body,caught} = dive(swimmer(141,-1,6));
  const trail = fish.nearby.filter(f=>f.id.startsWith('deep/0/'));
  assert.equal(trail.length,22);
  assert(trail.every(openWater));
  const bottom = trail[10];
  assert(bottom.depth>29);
  while (-body.z < -bottom.z) {
    const target = trail.find(f=>-f.z>=-body.z+1.5);
    const bearing = Math.atan2(target.x-body.x,body.z-target.z);
    move(step,clamp(2*(bearing-body.heading),-1,1),clamp(target.depth-body.depth,-1,1));
  }
  assert(body.depth>28 && caught.length>3);
  assert(air.level>10);
  assert((bottom.z-trail.at(-1).z)/speed>3.64);
  move(2);
  move(3.64,0,-1);
  assert.equal(body.depth,0);
  move(1);
  assert.equal(air.level,capacity);
});

test('discrete watchers see an entire transition exactly once',()=>{
  const game = new GameState();
  const views = [];
  game.watch('phase',phase=>views.push([phase,game.seconds,game.warning]));
  game.update({phase:'playing',warning:'up',seconds:560});
  game.update({phase:'playing',seconds:559});
  assert.deepEqual(views,[['ready',600,''],['playing',560,'up']]);
});

test('the last opening fish stays gone on the way back from blue water',()=>{
  const {body,fish,air,move,caught} = dive(swimmer(51,0,1.65,0));
  move(4);
  assert.deepEqual(caught,['shelf/15']);
  move(1.5,1);
  move(4.5,-1);
  move(6);
  assert(body.z>-51 && Math.abs(body.x)<1e-7);
  assert.deepEqual(caught.filter(id=>id==='shelf/15'),['shelf/15']);
  assert.equal(caught.length,fish.collected.size);
  assert.equal(air.level,capacity-16);
});

test('crossing a sector boundary keeps visible fish and their motion continuous',()=>{
  const fish = new Shoal();
  for (let x=-180; x<=180; x+=36) {
    for (let z=0; z>=-432; z-=36) {
      const edge = {x:x+18,z:z-18};
      fish.locate({x,z});
      const visible = ()=>fish.nearby.filter(f=>Math.hypot(f.x-edge.x,f.z-edge.z)<38);
      const before = visible();
      fish.locate({x:x+36,z:z-36});
      const after = visible();
      assert.deepEqual(after.map(f=>f.id).sort(),before.map(f=>f.id).sort());
      for (const f of before) assert(after.includes(f));
    }
  }
});

test('someone who swims straight on after the first channel soon has a gold fish to follow',()=>{
  const longest = (x,from,to)=>{
    const fish = new Shoal();
    let last = from, most = 0;
    for (let d=from; d<to; d++) {
      fish.locate({x,z:-d});
      if (fish.nearby.some(f=>Math.hypot(f.x-x,f.z+d)<14 && -f.z>d)) last = d;
      most = Math.max(most,d-last);
    }
    return most;
  };
  for (const x of [0,3,6]) assert(longest(x,190,1100)<50,`${longest(x,190,1100)} m at ${x}`);
});

test('the loose fish are whole trails in open water, fewer than near a reef',()=>{
  const seen = new Map();
  for (let d=100; d<2200; d+=36) for (const x of [-36,0,36]) for (const f of fishAround({x,z:-d})) if (f.id.startsWith('open/')) seen.set(f.id,f);
  const trails = Object.groupBy(seen.values(),f=>f.id.split('/')[1]);
  const all = Object.values(trails);
  assert(all.length>18 && all.length<2100/loose.every,`${all.length} trails`);
  for (const trail of all) {
    assert.equal(trail.length,loose.fish);
    for (const f of trail) assert(openWater(f) && f.depth>=loose.depth[0] && f.depth<=loose.depth[1]+.7 && Math.abs(f.x)<=loose.wide+5);
  }
});
