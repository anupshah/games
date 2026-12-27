import assert from 'node:assert/strict';
import test from 'node:test';
import { extraAir, rides } from '../rides/rides.js';
import { all } from '../screen/book.js';
import { closest, effort } from '../screen/next-goal.js';

const done = rings=>rides.map((r,i)=>({stars:1, rings:rings?.[i] ?? r.rings.length}));

test('with nothing found, the first fast ride is closer than the first shell', () => {
  const aim = closest(1,0,[]);
  assert.equal(aim.kind,'ride');
  assert.equal(aim.n,1);
});

test('a shell that is a few finds off comes first, and is named', () => {
  assert.equal(closest(27,15,[]).words,'Find 3 more for the Glowing shell!');
  assert.equal(closest(47,40,[]).words,'Find 3 more for the Golden shell!');
  assert.equal(closest(30-effort.ride,15,[]).kind,'shell'); // A tie goes to the shell.
  // A shell that's been won is never asked for again, and the last one stays a surprise.
  assert.equal(closest(29,30,done()).words,'Find 11 more for the Rainbow shell!');
  assert.equal(closest(52,50,done()).words,'Find 3 more to have them all!');
});

test('with every ride finished, it asks for enough rings to add a whole second', () => {
  const bests = done(rides.map(r=>r.rings.length-4)), aim = closest(1,0,bests);
  assert.equal(aim.kind,'rings');
  const had = bests.reduce((n,b)=>n+b.rings,0), seconds = n=>Math.round(extraAir(n));
  assert.ok(seconds(had+aim.more)>seconds(had));
  assert.equal(seconds(had+aim.more-1),seconds(had));
  // With every ring too, only the book is left.
  assert.equal(closest(1,0,done()).kind,'shell');
});

test('with everything found and every ring, there is no goal', () => {
  assert.equal(closest(all.length,all.length,done()),null);
});
