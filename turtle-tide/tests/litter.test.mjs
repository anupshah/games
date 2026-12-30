import assert from 'node:assert/strict';
import test from 'node:test';
import { Air, capacity } from '../turtle/air.js';
import { placesNear } from '../sea/areas.js';
import { banks } from '../sea/banks.js';
import { diversNear } from '../people/divers.js';
import { around, Litter, littering, struggle, words } from '../people/litter.js';
import { randomSource } from '../sea/outcrops.js';
import { advance, carry, deepest, roomFor, step, swimmer } from '../turtle/swim.js';

const catchers = Object.keys(littering.snagAir);
const steps = seconds=>Math.round(seconds/step);
const open = (depth=8,heading=0)=>({...swimmer(420,80,depth,heading)});

// The turtle, its air and the litter, stepped as main.js steps them.
function dive({depth=8,heading=0,air=capacity,soon,seed=1,body=open(depth,heading)}={}) {
  const litter = new Litter(seed,soon), events = [];
  const d = {body,litter,air:new Air(air),events,time:0,up:0,across:0,calm:true,open:true,spared:false,hush:false,divers:undefined,met:{bag:true,rings:true},
    run(seconds,until) {
      for (let i=0; i<steps(seconds); i++) {
        d.time += step;
        carry(d.body,d.time);
        advance(d.body,d.across,d.up,step);
        d.air.advance(d.body.depth ? -d.body.depth : .062);
        litter.advance(d.body,{calm:d.calm,open:d.open,spared:d.spared,hush:d.hush,divers:d.divers,air:d.air,met:d.met,time:d.time},(event,p)=>events.push([event,p.kind]));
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
  for (const kind of ['cup','shoe','bottle','can','wrapper','straw']) {
    const d = dive();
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
    const d = dive({air:start+.1});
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
  const d = dive();
  d.run(.1);
  d.put('cup',{ahead:11});
  d.run(.1);
  assert.equal(d.litter.words,words.warning);
  assert.equal(d.litter.target.kind,'cup');
  const aside = dive();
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

function snagged(options,aside={},kind='bag') {
  const d = dive({...options});
  d.run(.1);
  assert.ok(d.put(kind,aside));
  d.run(step);
  assert.ok(d.litter.snag);
  return d;
}

test('a bag catches a flipper, drains three times as fast and slips off at the surface', () => {
  const d = snagged({depth:12},{side:.8});
  const before = d.air.level;
  d.run(5);
  assert.ok(Math.abs(before-d.air.level-15)<.05,`${before-d.air.level}`);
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

test('rings met head on go over the neck, and others catch a flipper', () => {
  const neck = snagged({depth:12},{},'rings'), flipper = snagged({depth:12},{side:.8},'rings'), other = snagged({depth:12},{side:-.8},'rings');
  assert.equal(neck.litter.snag.round,'neck');
  assert.deepEqual([flipper,other].map(d=>[d.litter.snag.round,d.litter.snag.side]),[['flipper',1],['flipper',-1]]);
  assert.equal(snagged({depth:12}).litter.snag.round,'neck');
  for (const [d,on,off] of [[neck,'neck','hold'],[flipper,'hold','neck']]) {
    d.run(1);
    assert.ok(d.litter.flipper[on]>.95 && d.litter.flipper[off]===0);
    d.up = -1;
    assert.ok(d.run(10,()=>!d.litter.snag));
    d.run(6);
    assert.equal(d.litter.flipper[on],0);
  }
});

test('rings use up oxygen three times as fast, and only as fast as usual once there’s little left', () => {
  const d = snagged({depth:12},{},'rings'), before = d.air.level;
  d.run(5);
  assert.ok(Math.abs(before-d.air.level-15)<.05,`${before-d.air.level}`);
  d.run(60,()=>d.air.level<=littering.spares.rings);
  const from = d.time;
  assert.ok(d.run(30,()=>!d.air.level));
  assert.ok(Math.abs(d.time-from-littering.spares.rings)<.1,`${d.time-from}`);
});

test('only the litter close by makes room when a piece catches the turtle', () => {
  const d = dive({depth:12}), {x,z,depth} = d.body;
  d.run(.1);
  const close = d.litter.lay('can',{x:x+4,z:z-3,depth}), far = d.litter.lay('can',{x:x+14,z:z-10,depth});
  assert.ok(d.put('rings') && d.run(2,()=>d.litter.snag));
  assert.deepEqual([close.spent,far.spent],[true,false]);
  d.run(3);
  assert.ok(d.litter.pieces.includes(far));
});

test('the turtle fights to get free, and turns round to look at the player, without going anywhere else', () => {
  const d = snagged({depth:12},{},'rings'), free = dive({depth:12});
  let fought = 0, looked = 0, first;
  d.run(6,()=>{
    const {fight,look} = d.litter.flipper;
    assert.ok(fight>=0 && fight<=1 && look>=0 && look<=1);
    fought = Math.max(fought,fight);
    if (look===1) { looked += step; first ??= d.litter.snag.age; }
  });
  free.run(d.time);
  assert.ok(fought>.95 && first>struggle.thrash && first<struggle.thrash+struggle.turns+.1,`${fought} ${first}`);
  assert.ok(looked>struggle.looks-.1 && looked<struggle.looks+.1,`${looked}`);
  assert.deepEqual([d.body.x,d.body.depth,d.body.heading],[free.body.x,free.body.depth,free.body.heading]);
});

test('one that is caught at the top of the water still struggles for a while, and uses no more oxygen once it breathes', () => {
  const d = snagged({depth:1.5},{},'rings');
  d.up = -1;
  assert.ok(d.run(3,()=>d.air.breathing));
  assert.ok(d.litter.snag);
  assert.ok(d.run(littering.holds+1,()=>!d.litter.snag));
  assert.ok(d.time>=littering.holds);
  assert.ok(d.air.level>capacity-2,`${d.air.level}`);
  // It's calm again soon after.
  d.run(2);
  assert.deepEqual([d.litter.flipper.fight,d.litter.flipper.look],[0,0]);
});

test('while the player finds out what happened, nothing new comes or says anything, and what is touched floats away', () => {
  const d = dive();
  d.hush = true;
  d.run(.1);
  for (const kind of ['rings','bottle']) assert.ok(d.put(kind));
  const {level} = d.air;
  d.run(.5);
  assert.deepEqual([d.litter.snag,d.litter.words,d.litter.lost,named(d,'snag'),named(d,'bump')],[null,'',0,0,0]);
  assert.ok(level-d.air.level<.6 && d.litter.pieces.every(p=>p.spent));
  d.run(100);
  assert.equal(d.litter.pieces.length,0);
});

test('among a lot of litter the sign points at each piece, and the words come only now and then', () => {
  const d = dive(), {x,z,depth} = d.body, times = [];
  let pointed = 0;
  d.run(.1);
  for (let i=1; i<=6; i++) assert.ok(d.litter.lay('bottle',{x:x+1.7*(i%2 ? 1 : -1),z:z-14*i,depth}));
  d.run(25,()=>{
    pointed += step*Number(!!d.litter.target);
    if (d.litter.words===words.warning && !d.said) times.push(d.time);
    d.said = d.litter.words===words.warning;
  });
  assert.ok(pointed>8,`${pointed}`);
  assert.ok(times.length>=2 && times.length<=3 && times.every((t,i)=>!i || t-times[i-1]>littering.quiet),times.join());
});

test('nothing catches the turtle again straight after it gets free', () => {
  const d = snagged({depth:3},{},'rings');
  d.up = -1;
  assert.ok(d.run(10,()=>!d.litter.snag));
  d.up = 1;
  d.run(3);
  d.up = 0;
  d.run(1);
  assert.ok(d.put('bag'));
  d.run(.1);
  assert.equal(d.litter.snag,null);
  assert.equal(named(d,'snag'),1);
  d.run(littering.rests);
  d.air = new Air(capacity);
  d.run(step);
  assert.ok(d.put('rings'));
  d.run(step);
  assert.ok(d.litter.snag);
});

test('nothing touches or warns a turtle in a ride or a visit', () => {
  const d = dive();
  d.run(.1);
  d.spared = true;
  d.put('rings',{ahead:3});
  d.put('cup',{ahead:5});
  d.run(3);
  assert.deepEqual(d.events,[]);
  assert.equal(d.litter.words,'');
});

test('from the deepest bag or rings with the least oxygen, going up always gets there in time, on any heading', t => {
  let slowest = 0, least = Infinity, tried = 0;
  const next = randomSource(77);
  const spots = [[80,-420],[-220,-580],[62,-900]];
  // Right beside the reefs too.
  for (let k=0; k<banks.length; k++) {
    const [place] = placesNear(k,{x:next()*600-300,z:-200-next()*900},300);
    if (place) for (let i=0; i<6; i++) spots.push([place.x+(place.radius+2)*Math.sin(i),place.z-(place.radius+2)*Math.cos(i)]);
  }
  for (const [x,z] of spots) for (const depth of [1.5,5,12,20,30]) for (let h=0; h<8; h++) for (const met of [true,false]) for (const kind of catchers) {
    const body = {...swimmer(),x,z,depth,heading:h*Math.PI/4,yaw:h*Math.PI/4};
    body.depth = Math.min(depth,deepest(body));
    if (!roomFor(body,1.3)) continue;
    const d = dive({body,air:littering.snagAir[kind][Number(!met)]+.1});
    d.met = {bag:met,rings:met};
    d.run(step);
    d.open = true;
    d.litter.snag = null;
    const piece = d.litter.drop('cup',body,{depth});
    Object.assign(piece,{kind,depth:body.depth,falls:undefined,east:0,south:0,first:!met});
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
  const d = snagged({depth:12,air:51});
  assert.ok(d.run(30,()=>!d.air.level));
  assert.ok(Math.abs(d.time-.1-27)<.2,`${d.time}`);
  const again = new Litter(2);
  assert.equal(again.snag,null);
  assert.equal(again.flipper.hold,0);
  assert.equal(again.pieces.length,0);
});

test('a bag brushes past without catching when oxygen is low, at the surface or when something else is on', () => {
  for (const kind of catchers) for (const options of [{air:29},{depth:.5}]) {
    const d = dive({...options});
    d.run(.1);
    d.litter.drop('cup',d.body);
    Object.assign(d.litter.pieces[0],{kind,depth:d.body.depth,falls:undefined,east:0,south:0});
    const before = d.air.level;
    d.run(step);
    assert.equal(d.litter.snag,null);
    assert.equal(named(d,'bump'),1);
    assert.ok(before-d.air.level<.05);
  }
  const d = dive();
  d.run(.1);
  d.put('bag',{ahead:3});
  d.open = false;
  d.run(2);
  assert.equal(d.litter.snag,null);
  assert.equal(named(d,'bump'),1);
  assert.equal(d.litter.drop('bag',d.body),null);
});

test('a first bag, and the first rings, need nearly full oxygen', () => {
  for (const kind of catchers) for (const [air,comes] of [[70,false],[capacity,true]]) {
    const d = dive({air});
    d.met = {bag:true,rings:true,[kind]:false};
    d.run(.1);
    assert.equal(!!d.litter.drop(kind,d.body),comes,`${kind}, ${air}`);
  }
});

test('a dropped piece falls from the surface to where it was asked for', () => {
  const d = dive();
  d.run(.1);
  const piece = d.litter.drop('shoe',{x:d.body.x,z:d.body.z-12},{depth:4});
  assert.ok(piece.depth<.2);
  d.run(step);
  assert.equal(d.litter.words,words.warning);
  d.body.speed = 0;
  d.run(7);
  assert.equal(piece.depth,4);
});

test('most dives have a few pieces out at sea, of every kind but the rings, and never too many', t => {
  const counts = [], kinds = Object.fromEntries(Object.keys(littering.radius).map(k=>[k,0]));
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
  t.diagnostic(`in 3 minutes: none ${share(n=>!n).toFixed(2)}, two or more ${share(n=>n>1).toFixed(2)}, mean ${mean.toFixed(1)}, ${JSON.stringify(kinds)}`);
  assert.ok(share(n=>!n)>.03 && share(n=>!n)<.2);
  assert.ok(share(n=>n>1)>.6);
  // Those are only ever near people.
  assert.ok(Object.entries(kinds).every(([kind,n])=>kind==='rings' ? !n : n>10));
  assert.ok(counts.every(n=>n<=littering.most));
});

test('the links bring what they say soon', () => {
  for (const [soon,kinds] of [['litter',['bottle','wrapper','can','straw','cup','shoe']],...Object.keys(littering.radius).map(kind=>[kind,[kind]])]) {
    const d = dive({soon}), seen = [];
    d.body.speed = 3.4;
    d.run(80,()=>{
      if (d.air.level<60) d.air = new Air();
      for (const p of d.litter.pieces) if (!seen.includes(p)) seen.push(p);
      return false;
    });
    assert.deepEqual(seen.slice(0,kinds.length).map(p=>p.kind),kinds);
    assert.ok(seen[0].age>0);
  }
});

test('a link’s bag waits for more oxygen, and comes once there’s enough', () => {
  const d = dive({soon:'bag',air:29});
  d.run(littering.soon+14);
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

test('only so many bags and sets of rings come in one dive, however they come', () => {
  for (const kind of catchers) {
    const d = dive();
    d.run(.1);
    for (let i=0; i<littering.each[kind]; i++) assert.ok(i ? d.litter.lay(kind,{x:0,z:0,depth:4}) : d.put(kind,{side:15}));
    assert.equal(d.put(kind,{side:15}),null);
    assert.equal(d.litter.lay(kind,{x:0,z:0,depth:4}),null);
    for (let i=0; i<200; i++) assert.notEqual(d.litter.any(1),kind);
  }
  for (let seed=1; seed<=30; seed++) {
    const d = dive({seed}), seen = new Set();
    d.run(200,()=>{
      d.air = new Air(capacity);
      for (const p of d.litter.pieces) seen.add(p);
    });
    for (const kind of catchers) assert.ok([...seen].filter(p=>p.kind===kind).length<=littering.each[kind],`seed ${seed}`);
  }
});

test('litter lies near most pairs of divers, out of the rock, and never appears close by', t => {
  let pairs = 0, pieces = 0, catching = 0;
  for (let k=0; k<banks.length; k++) for (let seed=1; seed<=12; seed++) {
    const place = placesNear(k,{x:seed*90-500,z:-250-seed*50},400)[0];
    if (!place) continue;
    const near = {...swimmer(),x:place.x+30,z:place.z,depth:5}, divers = diversNear(near,0,seed);
    const d = dive({seed,body:near});
    d.litter.advance(near,{calm:false,air:d.air,divers:()=>divers});
    if (!divers.length) assert.equal(d.litter.pieces.length,0);
    pairs += new Set(divers.map(p=>p.home)).size;
    pieces += d.litter.pieces.length;
    catching += d.litter.pieces.filter(p=>catchers.includes(p.kind)).length;
    for (const p of d.litter.pieces) {
      assert.ok(Math.hypot(p.x-near.x,p.z-near.z)>=around.hidden-.2);
      assert.ok(roomFor(p,1),'in the rock');
      assert.ok(Math.min(...divers.map(q=>Math.hypot(q.x-p.x,q.z-p.z)))<around.from[1]+1);
      assert.ok(d.litter.pieces.every(q=>q===p || Math.hypot(q.x-p.x,q.z-p.z)>littering.room-.2));
    }
    // The same pair never gets any more.
    const had = d.litter.pieces.length;
    d.body.speed = 0;
    for (let i=0; i<steps(3); i++) d.litter.advance(near,{calm:false,air:d.air,divers:()=>divers});
    assert.equal(d.litter.pieces.length,had);
  }
  t.diagnostic(`${pieces} pieces near ${pairs} pairs, ${catching} of them bags or rings`);
  assert.ok(pairs>8 && pieces>pairs*.5 && catching>0 && catching<pieces/2);
});

test('only a piece that is close by holds other things back', () => {
  const d = dive();
  d.run(.1);
  const {x,z} = d.body;
  d.litter.lay('bottle',{x:x+10,z,depth:8});
  d.run(.1);
  assert.equal(d.litter.busy,false);
  d.litter.lay('can',{x:x+3,z,depth:8});
  d.run(.1);
  assert.equal(d.litter.busy,true);
});

test('a hand that falls short lets go of the attempt and the turtle can still get free', () => {
  const d = snagged({depth:1.4});
  d.run(1.7);
  const {body,litter,air} = d;
  const person = {x:body.x+1.1,z:body.z-.8,yaw:-Math.PI/2,size:1,speed:0,feet:[{down:true},{down:true}],
    pose:()=>({arms:[{to:[body.x+1,0,body.z],end:[0,-1,0]},{to:[body.x+1,0,body.z],end:[0,-1,0]}]})};
  const tick = ()=>litter.advance(body,{air,people:[person]});
  tick();
  assert.ok(litter.rescue.helping);
  for (let i=0;i<steps(1.6);i++) tick();
  assert.ok(!litter.rescue.helping && !person.busy && !person.job);
  assert.ok(litter.snag && !litter.snag.piece.held);
  d.up = -1;
  assert.ok(d.run(5,()=>!litter.snag));
});
