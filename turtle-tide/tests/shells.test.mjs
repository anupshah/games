import assert from 'node:assert/strict';
import test from 'node:test';
import { preferences } from '../dive/preferences.js';
import { all, goals } from '../screen/book.js';
import { due, fitting, nights, owned, shells, words } from '../turtle/shells.js';

test('there’s a shell for each goal, and a star for the whole book', () => {
  assert.deepEqual(shells.map(s => s.at), [0, ...goals, all.length]);
});

test('each shell is won once, as its goal is reached', () => {
  const names = list => list.map(s => s.name);
  assert.deepEqual(names(due(14, 0)), []);
  assert.deepEqual(names(due(15, 0)), ['clown']);
  assert.deepEqual(names(due(29, 15)), []);
  assert.deepEqual(names(due(41, 15)), ['night', 'rainbow']);
  assert.deepEqual(names(due(60, 60)), []);
  assert.equal(words.won(due(15, 0)), 'You found 15 things and won the Clownfish shell!');
  assert.equal(words.won(due(41, 15)), 'You found 40 things and won 2 new shells and night dives!');
  assert.equal(words.won(due(30, 15)), 'You found 30 things and won the Glowing shell and night dives!');
  assert.equal(words.won(due(40, 30)), 'You found 40 things and won the Rainbow shell!');
  assert.deepEqual([0, 29, 30, 55].map(nights), [false, false, true, true]);
  assert.equal(words.won(due(50, 40)), 'You found 50 things! Here’s your golden shell.');
  assert.equal(words.won(due(60, 50)), 'You found 60 things and won a golden star!');
});

test('a shell that was given stays, and one that wasn’t can’t be worn', () => {
  assert.equal(owned(3, 40).length, 4);
  assert.equal(fitting('gold', 20, 15), 'olive');
  assert.equal(fitting('gold', 20, 50), 'gold');
});

test('the shell is saved, and damaged or missing storage gives the first one', () => {
  const read = (shell, prizes) => preferences(() => ({getItem: key => ({turtleTideShell: shell, turtleTidePrizes: prizes})[key] ?? null, setItem() {}})).values;
  assert.deepEqual([read('night', '30').shell, read('night', '30').prizes], ['night', 30]);
  // The star was once won with 55, before the book had more pages.
  assert.deepEqual([read('star', '55').shell, owned(55, read('star', '55').prizes).at(-1).name, read('gold', '50').prizes], ['star', 'star', 50]);
  for (const bad of ['', '{', 'null', 'toString', undefined]) assert.deepEqual([read(bad, bad).shell, read(bad, bad).prizes], ['olive', 0]);
  assert.equal(preferences(() => { throw new Error('blocked'); }).values.shell, 'olive');
});
