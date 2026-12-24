import assert from 'node:assert/strict';
import test from 'node:test';
import { Air, capacity } from '../air.js';
import { placesNear } from '../areas.js';
import { banks } from '../banks.js';
import { Litter, littering, words } from '../litter.js';
import { randomSource } from '../outcrops.js';
import { advance, carry, deepest, roomFor, step, swimmer } from '../swim.js';

const steps = seconds=>Math.round(seconds/step);
const open = (depth=8,heading=0)=>({...swimmer(420,80,depth,heading)});

// The turtle, its air and the litter, stepped as main.js steps them.
function dive({depth=8,heading=0,air=capacity,soon,seed=1,first=false,body=open(depth,heading)}={}) {
  const litter = new Litter(seed,soon,first), events = [];
  const d = {body,litter,air:new Air(air),events,time:0,up:0,across:0,calm:true,open:true,met:true,
    run(seconds,until) {
      for (let i=0; i<steps(seconds); i++) {
        d.time += step;
        carry(d.body,d.time);
        advance(d.body,d.across,d.up,step);
        d.air.advance(d.body.depth ? -d.body.depth : .062);
        litter.advance(d.body,{calm:d.calm,open:d.open,air:d.air,met:d.met,time:d.time},(event,p)=>events.push([event,p.kind]));
        if (!d.air.level || until?.()) return true;
      }
      return false;
    },
    // Drop a piece right on the turtle, without falling.
    put(kind,{ahead=0,side=0}={}) {
      const {x,z,heading,depth} = d.body, sin = Math.sin(heading), cos = Math.cos(heading);
      const piece = litter.drop(kind,{x:x+sin*ahead+cos*side,z:z-cos*ahead+sin*side},{depth});
      if (piece) Object.assign(piece,{depth:d.body.depth,falls:undefined,east:0,south:0});
      return piece;
    }
  };
  d.body.speed = 3.4;
  return d;
}
const named = (d,name)=>d.events.filter(([event])=>event===name).length;

test('each piece costs oxygen once, even when the turtle turns back into it', () => {
  for (const kind of ['cup','shoe']) {
    const d = dive({first:true});
    d.run(.1);
    const before = d.air.level, piece = d.put(kind,{ahead:2});
    d.run(2);
    assert.equal(named(d,'bump'),1,kind);
    assert.ok(Math.abs(before-2-littering.cost[kind]-d.air.level)<.05,`${before} to ${d.air.level}`);
    // Turn right round and hunt it down.
    for (let i=0; i<60 && d.litter.pieces.includes(piece); i++) {
      Object.assign(d.body,{x:piece.at.x,z:piece.at.z,depth:piece.at.depth});
      d.run(.05);
    }
    assert.equal(named(d,'bump'),1);
  }
});

test('two pieces touched together each cost once, and never leave less than the least', () => {
  for (const [start,left] of [[60,48],[15,6],[6,6],[4,4]]) {
    const d = dive({first:true,air:start+.1});
    d.run(.1);
    d.put('cup');
    d.put('shoe');
    const before = d.air.level;
    d.run(step);
    assert.equal(named(d,'bump'),2);
    assert.ok(Math.abs(d.air.level-(start<8 ? before-step : left))<.05,`from ${start}: ${d.air.level}`);
    if (start===60) assert.equal(d.litter.lost,12);
  }
});

test('the warning shows in good time, and only for one in the way', () => {
  const d = dive({first:true});
  d.run(.1);
  d.put('cup',{ahead:11});
  d.run(.1);
  assert.equal(d.litter.words,words.warning);
  assert.equal(d.litter.target.kind,'cup');
  const aside = dive({first:true});
  aside.run(.1);
  aside.put('cup',{ahead:11,side:4});
  aside.run(.1);
  assert.equal(aside.litter.words,'');
  // Steering away from the first one is enough to miss it.
  d.across = 1;
  d.run(1);
  d.across = 0;
  d.run(4);
  assert.equal(named(d,'bump'),0);
});

function snagged(options,aside={}) {
  const d = dive({first:true,...options});
  d.run(.1);
  assert.ok(d.put('bag',aside));
  d.run(step);
  assert.ok(d.litter.snag);
  return d;
}

test('a bag catches a flipper, drains twice as fast and slips off at the surface', () => {
  const d = snagged({depth:12});
  const before = d.air.level;
  d.run(5);
  assert.ok(Math.abs(before-d.air.level-10)<.05,`${before-d.air.level}`);
  assert.ok(d.litter.flipper.hold>.99);
  assert.equal(d.litter.words,'');
  // Nothing else comes, and nothing can be added.
  assert.equal(d.litter.drop('cup',d.body),null);
  assert.ok(d.litter.busy);
  d.up = -1;
  assert.ok(d.run(10,()=>!d.litter.snag));
  assert.ok(d.air.breathing);
  assert.equal(named(d,'free'),1);
  assert.equal(d.litter.words,'');
  d.run(1);
  assert.equal(d.air.level,capacity);
  d.run(5);
  assert.equal(d.litter.flipper.hold,0);
  assert.equal(named(d,'snag'),1);
});

test('from the deepest bag with the least oxygen, going up always gets there in time, on any heading', t => {
  let slowest = 0, least = Infinity, tried = 0;
  const next = randomSource(77);
  const spots = [[80,-420],[-220,-580],[62,-900]];
  // Right beside the reefs too.
  for (let k=0; k<banks.length; k++) {
    const [place] = placesNear(k,{x:next()*600-300,z:-200-next()*900},300);
    if (place) for (let i=0; i<6; i++) spots.push([place.x+(place.radius+2)*Math.sin(i),place.z-(place.radius+2)*Math.cos(i)]);
  }
  for (const [x,z] of spots) for (const depth of [1.5,5,12,20,30]) for (let h=0; h<8; h++) for (const met of [true,false]) {
    const body = {...swimmer(),x,z,depth,heading:h*Math.PI/4,yaw:h*Math.PI/4};
    body.depth = Math.min(depth,deepest(body));
    if (!roomFor(body,1.3)) continue;
    const d = dive({first:true,body,air:littering.snagAir[Number(!met)]+.1});
    d.met = met;
    d.run(step);
    d.open = true;
    d.litter.snag = null;
    const piece = d.litter.drop('cup',body,{depth});
    Object.assign(piece,{kind:'bag',depth:body.depth,falls:undefined,east:0,south:0,first:!met});
    d.run(step);
    if (!d.litter.snag) continue;
    tried++;
    d.up = -1;
    const from = d.time;
    assert.ok(d.run(30,()=>!d.litter.snag),'never got up');
    assert.ok(d.air.level>0,`ran out at ${x},${z},${depth},${h}`);
    slowest = Math.max(slowest,d.time-from);
    least = Math.min(least,d.air.level);
  }
  t.diagnostic(`${tried} snags, slowest climb ${slowest.toFixed(2)} s, least oxygen left ${least.toFixed(1)} s`);
  assert.ok(tried>500);
  assert.ok(slowest<5);
  assert.ok(least>15);
});

test('a snagged turtle that never goes up runs out, and a new dive has nothing left over', () => {
  const d = snagged({depth:12,air:46});
  assert.ok(d.run(25,()=>!d.air.level));
  assert.ok(Math.abs(d.time-.1-23)<.2,`${d.time}`);
  const again = new Litter(2);
  assert.equal(again.snag,null);
  assert.equal(again.flipper.hold,0);
  assert.equal(again.pieces.length,0);
});

test('a bag brushes past without catching when oxygen is low, at the surface or when something else is on', () => {
  for (const options of [{air:29},{depth:.5}]) {
    const d = dive({first:true,...options});
    d.run(.1);
    d.litter.drop('cup',d.body);
    Object.assign(d.litter.pieces[0],{kind:'bag',depth:d.body.depth,falls:undefined,east:0,south:0});
    const before = d.air.level;
    d.run(step);
    assert.equal(d.litter.snag,null);
    assert.equal(named(d,'bump'),1);
    assert.ok(before-d.air.level<.05);
  }
  const d = dive({first:true});
  d.run(.1);
  d.put('bag',{ahead:3});
  d.open = false;
  d.run(2);
  assert.equal(d.litter.snag,null);
  assert.equal(named(d,'bump'),1);
  assert.equal(d.litter.drop('bag',d.body),null);
});

test('a first bag needs nearly full oxygen', () => {
  const d = dive({first:true,air:70});
  d.met = false;
  d.run(.1);
  assert.equal(d.litter.drop('bag',d.body),null);
  const full = dive({first:true});
  full.met = false;
  full.run(.1);
  assert.ok(full.litter.drop('bag',full.body));
});

test('a dropped piece falls from the surface to where it was asked for', () => {
  const d = dive({first:true});
  d.run(.1);
  const piece = d.litter.drop('shoe',{x:d.body.x,z:d.body.z-12},{depth:4});
  assert.ok(piece.depth<.2);
  d.run(step);
  assert.equal(d.litter.words,words.warning);
  d.body.speed = 0;
  d.run(7);
  assert.equal(piece.depth,4);
});

test('a player’s first dive has none, and after that most dives have a piece or two', t => {
  const first = dive({first:true});
  first.run(200);
  assert.equal(first.litter.pieces.length,0);
  const counts = [], kinds = {cup:0,shoe:0,bag:0};
  for (let seed=1; seed<=200; seed++) {
    const d = dive({seed,body:open(8,0)}), seen = new Set();
    for (let i=0; i<steps(180); i++) {
      d.time += step;
      d.body.z -= 3.4*step;
      if (i%steps(60)===0) d.air = new Air();
      d.litter.advance(d.body,{air:d.air,time:d.time});
      for (const p of d.litter.pieces) if (!seen.has(p)) {
        seen.add(p);
        kinds[p.kind]++;
      }
    }
    counts.push(seen.size);
  }
  const share = test=>counts.filter(test).length/counts.length, mean = counts.reduce((a,b)=>a+b,0)/counts.length;
  t.diagnostic(`in 3 minutes: none ${share(n=>!n).toFixed(2)}, one or two ${share(n=>n===1||n===2).toFixed(2)}, three ${share(n=>n===3).toFixed(2)}, mean ${mean.toFixed(1)}, ${JSON.stringify(kinds)}`);
  assert.ok(share(n=>!n)>.15 && share(n=>!n)<.4);
  assert.ok(share(n=>n===1||n===2)>.4);
  assert.ok(counts.every(n=>n<=littering.most));
});

test('the links bring what they say soon', () => {
  for (const [soon,kinds] of [['litter',['cup','shoe']],['bag',['bag']]]) {
    const d = dive({soon}), seen = [];
    d.body.speed = 3.4;
    d.run(40,()=>{
      for (const p of d.litter.pieces) if (!seen.includes(p)) seen.push(p);
      return false;
    });
    assert.deepEqual(seen.slice(0,kinds.length).map(p=>p.kind),kinds);
    assert.ok(seen[0].age>0);
  }
});

test('a bag that’s waiting for more oxygen holds nothing else back, and comes once there’s enough', () => {
  const d = dive({soon:'bag',air:29});
  d.run(littering.soon+.5);
  assert.equal(d.litter.due,false);
  d.run(littering.waits+2);
  assert.equal(d.litter.pieces.length,0);
  d.air = new Air(capacity);
  d.run(littering.retry+.1);
  assert.deepEqual(d.litter.pieces.map(p=>p.kind),['bag']);
});

test('a piece that somebody has picked up goes once the turtle is far away, even if nobody takes it out of the water', () => {
  const d = dive();
  d.put('cup',{ahead:5});
  const [piece] = d.litter.pieces;
  d.litter.take(piece);
  d.run(1);
  assert.deepEqual(d.litter.pieces,[piece]);
  d.body.x += littering.far+1;
  d.run(.1);
  assert.deepEqual(d.litter.pieces,[]);
});

test('a bag that somebody drops is the only one in that dive', () => {
  let dropped = 0;
  for (let seed=1; seed<=30; seed++) {
    const d = dive({seed}), bags = new Set();
    // Too little oxygen for a bag, until one that's due has been waiting for a while.
    const swim = (seconds,level)=>d.run(seconds,()=>{
      d.air = new Air(level);
      for (const p of d.litter.pieces) if (p.kind==='bag') bags.add(p);
    });
    swim(littering.first[1]+5,littering.air+5);
    d.air = new Air(capacity);
    swim(.1,capacity);
    if (bags.size) continue;
    const bag = d.put('bag',{side:15});
    if (!bag) continue;
    dropped++;
    d.litter.gone(bag);
    swim(90,capacity);
    assert.equal(bags.size,0,`seed ${seed}`);
  }
  assert.ok(dropped>5,`${dropped}`);
});
