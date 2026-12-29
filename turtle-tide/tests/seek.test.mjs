import assert from 'node:assert/strict';
import { test } from 'node:test';
import { callers, homeOf, Seek } from '../dive/seek.js';
import { all } from '../screen/book.js';
import { Litter } from '../people/litter.js';

const body = {x:0,z:-20,depth:3,heading:0,yaw:0,turn:0,pitch:0,speed:2};
const quiet = {found:false,clear:true,about:()=>[],call() {}};

test('there is somewhere to go or somebody to call for every page',()=>{
  const finders = {stingray:()=>[{x:90,z:0}],octopus:()=>[{x:40,z:-10}],paddler:()=>[{x:0,z:40}]};
  // The turtle is in the book from the start, gold and silver fish come along by themselves, and comb jellies are in open water.
  const lost = all.filter(kind=>!['turtle','gold'].includes(kind) && !callers[kind] && !homeOf(kind,body,1,finders));
  assert.deepEqual(lost,[]);
});

test('the way to a reef animal is found from far out at sea too',()=>{
  assert.ok(homeOf('seahorse',{x:-220,z:-580,depth:6}));
});

test('the arrow turns towards a home, and goes once it is in the book',()=>{
  const seek = new Seek();
  seek.start('galleon');
  const home = homeOf('galleon',body);
  seek.advance(body,quiet,.1);
  assert.equal(seek.way,home.x<0 ? 'left' : 'right');
  assert.match(seek.words,/big old galleon/);
  seek.advance(body,{...quiet,found:true},.1);
  assert.equal(seek.kind,'');
  assert.equal(seek.way,'');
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
