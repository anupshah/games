import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { facts, order } from '../screen/animal-facts.js';
import { all, clues, entries, filled, firsts, goal, goals, homes, little, pages, places, sample, shown, words } from '../screen/book.js';
import { rules, steers } from '../screen/help.js';
import { page } from '../screen/next-goal.js';
import { preferences } from '../dive/preferences.js';
import { wrecks } from '../sea/wrecks.js';

test('the book has every animal once, and a few places after them', () => {
  assert.equal(new Set(all).size, all.length);
  assert.deepEqual([...all].sort(), [...order, ...Object.keys(places)].sort());
  assert.equal(pages.length, 2);
  for (const kind of all) assert.ok(clues[kind] && homes[clues[kind][0]] && entries[kind].name, kind);
  assert.equal(Object.keys(clues).length, all.length);
});

test('a clue is short, and never says the answer', () => {
  const small = new Set(['coral', 'fish', 'ship', 'white', 'yellow', 'reef', 'blue', 'green', 'little', 'black', 'pink', 'golden', 'this', 'tiger', 'broken']);
  for (const [kind, [, clue]] of Object.entries(clues)) {
    assert.ok(clue.length <= 72, `${kind}: ${clue}`);
    assert.match(clue, /[.!]$/);
    assert.doesNotMatch(clue, /[–—]/);
    const name = entries[kind].name.toLowerCase();
    assert.ok(!clue.toLowerCase().includes(name), kind);
    for (const word of name.split(/[^a-z]+/)) if (word.length > 3 && !small.has(word)) assert.doesNotMatch(clue.toLowerCase(), new RegExp(`\\b${word}`), `${kind}: ${word}`);
  }
});

test('places have a few short sentences with their sources, like the animals', () => {
  for (const [kind, {name, called, says, link, found}] of Object.entries(places)) {
    assert.ok(name && called && !facts[kind] && typeof found === 'function', kind);
    assert.ok(says.length >= 2 && says.length <= 3, kind);
    for (const [text, ...sources] of says) {
      assert.ok(text.length <= 90 && /[.!]$/.test(text) && !/[–—]/.test(text), text);
      assert.ok(sources.length && sources.every(s => s.startsWith('https://')), text);
    }
    assert.match(link, /^[\w()',-]+$/);
  }
});

test('each place is one that the map can find', () => {
  for (const [i, wreck] of wrecks.entries()) assert.ok(places[wreck.name].found(`wreck/${i}/0`), wreck.name);
  assert.ok(places.hill.found('deep/0/1') && !places.hill.found('shelf/0/0'));
});

test('it fills in from the animals met and the places on the map', () => {
  assert.deepEqual(filled({turtle: 0}), ['turtle']);
  assert.deepEqual(new Set(filled({turtle: 0, octopus: 2}, ['start', 'wreck/1/0', 'deep/3/4'])), new Set(['turtle', 'octopus', 'wreck', 'galleon', 'hill']));
  assert.deepEqual(filled({nonsense: 3, turtle: 1}, ['nonsense']), ['turtle']);
  assert.equal(filled(facts, ['wreck/0/0', 'wreck/1/0', 'wreck/2/0', 'deep/0/0']).length, all.length);
  assert.equal(words.some(all.length, all.length), `You’ve found all ${all.length}!`);
  assert.ok(sample.length > 5 && sample.every(kind => facts[kind]));
});

test('the animals met before there was a book are in it, whatever has happened to the storage', () => {
  const items = {turtleTideAnimals: '{"octopus":3,"humpback":1,"gold":0}'};
  const storage = {getItem: key => items[key] ?? null, setItem(key, value) { items[key] = value; }};
  const {animals, places: found} = preferences(() => storage);
  assert.deepEqual(new Set(filled({turtle: 0, ...animals()}, found())), new Set(['turtle', 'octopus', 'humpback', 'gold']));
  for (const damaged of ['', '{', 'null', '[1,2]', '"octopus"', '{"octopus":"many"}']) {
    items.turtleTideAnimals = items.turtleTidePlaces = damaged;
    const {animals, places: found} = preferences(() => storage);
    assert.deepEqual(filled({turtle: 0, ...animals()}, found()), ['turtle'], damaged);
  }
  for (const missing of [() => { throw new Error('off'); }, () => ({getItem() { throw new Error('off'); }, setItem() { throw new Error('full'); }})]) {
    const {animals, keepAnimals, places: found} = preferences(missing);
    assert.deepEqual(filled({turtle: 0, ...animals()}, found()), ['turtle']);
    keepAnimals({turtle: 0, octopus: 1});
  }
});

test('the parts of the page that it fills in are there', () => {
  const html = readFileSync(new URL('../../turtle-tide.html', import.meta.url), 'utf8');
  assert.match(html, /<dialog id="animals"[\s\S]*class="pages"/);
  assert.match(html, /<dialog id="animal"[\s\S]*class="where"/);
});

test('the book can explain itself, and how to play covers each way of steering', () => {
  assert.ok(filled({turtle: 0, gold: 0}).length < little && filled({turtle: 0, gold: 0, octopus: 0, puffer: 0}).length >= little);
  assert.deepEqual(Object.keys(steers), ['drag', 'tilt', 'keys']);
  assert.match(steers.drag[1], /Push forward to dive, pull back to rise/); // The same words as the first lesson and the start screen.
  for (const [icon, text] of [...Object.values(steers), ...rules]) {
    assert.match(icon, /^<(path|circle|rect)/);
    assert.ok(text.split(' ').length <= 16, text);
  }
});

test('the count goes up to 50, and then to every page', () => {
  assert.deepEqual(goals, [15, 30, 40, 50]);
  assert.equal(all.length, 60);
  assert.deepEqual(goal(0), {next: 15, left: 15, of: 50});
  assert.deepEqual(goal(15), {next: 30, left: 15, of: 50});
  assert.deepEqual(goal(49), {next: 50, left: 1, of: 50});
  assert.deepEqual(goal(50), {next: 60, left: 10, of: 60});
  assert.deepEqual(goal(59), {next: 60, left: 1, of: 60});
  assert.deepEqual(goal(60), {next: 60, left: 0, of: 60});
  assert.match(page(12, 0).words, /^Find 3 more for the .+ shell!$/); // The book says it by its bar.
  assert.equal(page(50, 0).words, 'Find 10 more to have them all!');
  assert.equal(page(60, 0), undefined);
  assert.equal(words.some(60, goal(60).of), 'You’ve found all 60!');
});

test('only the first three finds after the turtle are shown going into the book', () => {
  assert.equal(shown, 3);
  assert.deepEqual(firsts(1, ['gold']), ['gold']);
  assert.deepEqual(firsts(3, ['wreck', 'trader']), ['trader']);
  assert.deepEqual(firsts(1, ['gold', 'clown', 'tang', 'ruby']), ['clown', 'tang', 'ruby']);
  for (const before of [4, 20, 54]) assert.deepEqual(firsts(before, ['gold']), []); // Someone who has already played.
});

test('damaged storage starts the count again with the turtle', () => {
  for (const damaged of ['{', 'null', '{"octopus":"many"}']) {
    const {animals, places: found} = preferences(() => ({getItem: () => damaged, setItem() {}}));
    assert.deepEqual(goal(filled({turtle: 0, ...animals()}, found()).length), {next: 15, left: 14, of: 50});
  }
});
