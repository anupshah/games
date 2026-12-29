import assert from 'node:assert/strict';
import { test } from 'node:test';
import { around, callers, homeOf, Seek, walled } from '../dive/seek.js';
import { all } from '../screen/book.js';
import { Litter } from '../people/litter.js';
import { advance, clearLine, rocksAround } from '../turtle/swim.js';

const body = {x:0,z:-20,depth:3,heading:0,yaw:0,turn:0,pitch:0,speed:2,agile:1,avoid:0};
const quiet = {clear:true,about:()=>[],call() {}};

test('there is somewhere to go or somebody to call for every page',()=>{
  const finders = {stingray:()=>[{x:90,z:0}],octopus:()=>[{x:40,z:-10}],paddler:()=>[{x:0,z:40}]};
  // The turtle is in the book from the start, gold and silver fish come along by themselves, and comb jellies are in open water.
  const lost = all.filter(kind=>!['turtle','gold'].includes(kind) && !callers[kind] && !homeOf(kind,body,1,finders));
  assert.deepEqual(lost,[]);
});

test('the way to a reef animal is found from far out at sea too',()=>{
  assert.ok(homeOf('seahorse',{x:-220,z:-580,depth:6}));
});

test('the arrow turns towards a home',()=>{
  const seek = new Seek();
  seek.start('galleon');
  const home = homeOf('galleon',body);
  seek.advance(body,quiet,.1);
  assert.equal(seek.way,home.x<0 ? 'left' : 'right');
  assert.match(seek.words,/the big old galleon!\n\d+ m$/);
});

test('one that visits is called, and the arrow then follows it',()=>{
  const seek = new Seek(), called = [];
  let about = [];
  const dive = ()=>seek.advance(body,{...quiet,about:()=>about,call:kind=>called.push(kind)},1.1);
  seek.start('dolphin');
  dive();
  assert.deepEqual(called,['dolphin']);
  about = [{x:30,z:-20,depth:3}];
  dive();
  assert.equal(seek.way,'right');
  for (let i=0; i<60; i++) dive();
  assert.equal(called.length,1); // It doesn't call while there's one about.
});

test('litter that is called for is the kind asked for, even when the dive has had its share',()=>{
  const litter = new Litter(3);
  litter.waits = [null,0];
  litter.call('shoe');
  const air = {level:90,breathing:false}, turtle = {...body,x:-220,z:-580,depth:6};
  for (let i=0; i<600 && !litter.pieces.length; i++) litter.advance(turtle,{air});
  assert.equal(litter.pieces[0]?.kind,'shoe');
});

// Beside one of the pillars by the start.
const pillar = ()=>rocksAround({x:0,z:-20},30).sort((a,b)=>b.radius-a.radius)[0];

test('it never says to turn where a rock would push the turtle back',()=>{
  const rock = pillar(), turtle = {...body,speed:3.4,x:rock.x-rock.radius-1.3,z:rock.z+1};
  assert.ok(walled(turtle,1)); // The rock is just to the right.
  assert.ok(!walled(turtle,-1));
  const seek = new Seek();
  seek.start('dolphin');
  seek.advance(turtle,{...quiet,about:()=>[{x:turtle.x+14,z:turtle.z-2,depth:3}]},.1);
  assert.notEqual(seek.way,'right');
  // Turning the way it says is never overridden.
  const trial = {...turtle}, side = {left:-1,right:1}[seek.way] ?? 0;
  for (let i=0; i<24; i++) advance(trial,side,0,1/30);
  assert.ok(!side || trial.avoid===0 || trial.avoid===side);
});

test('it leads round a pillar that is in the way',()=>{
  // One that stands by itself, out on a bank.
  const rock = rocksAround({x:0,z:-400},300).find((r,_,all)=>all.every(o=>o===r || Math.hypot(o.x-r.x,o.z-r.z)>o.radius+r.radius+9));
  const turtle = {...body,x:rock.x,z:rock.z+rock.radius+4}, at = {x:rock.x,z:rock.z-rock.radius-4,depth:3};
  assert.ok(!clearLine(turtle,at));
  const via = around(turtle,at);
  assert.ok(clearLine(turtle,via) && clearLine(via,at));
});

test('getting to one in sight counts as finding it',()=>{
  const open = {...body,x:-220,z:-580,depth:6}, near = [{x:-220,z:-585,depth:6}], far = [{x:-220,z:-640,depth:6}];
  const reached = about=>{
    const seek = new Seek();
    seek.start('boxfish');
    return seek.advance(open,{...quiet,about:()=>about},.1);
  };
  assert.equal(reached(near),true);
  assert.equal(reached(far),false);
});

test('a reef animal that is asked for moves in on coral close by, and the arrow keeps to that one',()=>{
  // Out by the reefs, at a few places.
  for (const at of [{x:45,z:-30},{x:-63,z:-30},{x:-34,z:66},{x:140,z:40},{x:-200,z:30}]) for (const kind of ['seahorse','boxfish','angel']) {
    const turtle = {...body,...at}, home = homeOf(kind,turtle);
    assert.ok(Math.hypot(home.x-at.x,home.z-at.z)<130,kind+' at '+at.x);
    assert.equal(homeOf(kind,turtle),home);
  }
});

test('swimming past one counts while something else has the player’s attention, though there’s no arrow',()=>{
  const seek = new Seek();
  seek.start('seahorse');
  const found = seek.advance({...body},{clear:false,about:()=>[{x:body.x+3.5,z:body.z,depth:body.depth}],call:()=>{},world:1},.1);
  assert.deepEqual([found,seek.way,seek.words],[true,'','']);
});
