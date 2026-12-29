import assert from 'node:assert/strict';
import test from 'node:test';
import { diveLog } from '../dive/dives.js';
import { preferences } from '../dive/preferences.js';

function store(values = {}) {
  return {
    values,
    getItem: key => values[key] ?? null,
    setItem(key, value) { values[key] = value; }
  };
}
const saved = storage => JSON.parse(storage.values.turtleTideDives ?? '[]');
function open(storage) {
  const {values, dives, latest, save} = preferences(() => storage), log = diveLog(dives, save, latest);
  return {values, log, dive(score) { log.begin(); return log.end(score); }};
}

test('dives take their place in the top 10, and a tie ranks below the older dive', () => {
  const storage = store(), {dive} = open(storage);
  assert.deepEqual([8, 12, 8, 3, 12, 13].map(dive), [1, 1, 3, 4, 2, 1]);
  assert.deepEqual(saved(storage), [13, 12, 12, 8, 8, 3]);
  assert.equal(open(storage).values.best, 13);
});

test('a full top 10 drops the lowest dive and turns away anything that does not beat it', () => {
  const storage = store({turtleTideDives: '[20,18,16,14,12,10,8,6,5,4]'}), {dive} = open(storage);
  assert.equal(dive(3), 0);
  assert.equal(dive(4), 0);
  assert.equal(saved(storage).at(-1), 4);
  assert.equal(dive(5), 10);
  assert.equal(dive(15), 4);
  assert.deepEqual(saved(storage), [20, 18, 16, 15, 14, 12, 10, 8, 6, 5]);
});

test('each dive is recorded once, and never without fish', () => {
  const storage = store(), {log, dive} = open(storage);
  assert.equal(log.end(5), 0);
  log.begin();
  assert.equal(log.end(5), 1);
  assert.equal(log.end(5), 0);
  assert.equal(dive(0), 0);
  assert.equal(log.end(4), 0);
  assert.deepEqual(saved(storage), [5]);
});

test('a dive in another tab is never lost', () => {
  const storage = store(), first = open(storage), second = open(storage);
  assert.equal(first.dive(50), 1);
  assert.equal(second.dive(5), 2);
  assert.equal(first.dive(20), 2);
  assert.deepEqual(saved(storage), [50, 20, 5]);
});

test('an old best score becomes the first dive, once', () => {
  const storage = store({turtleTideBest: '12'});
  for (let i = 0; i < 2; i++) {
    assert.equal(open(storage).values.best, 12);
    assert.deepEqual(saved(storage), [12]);
  }
  assert.equal(open(storage).dive(9), 2);
});

test('a best from a dive cut short by closing the tab joins the list', () => {
  const storage = store({turtleTideBest: '9', turtleTideDives: '[7,5]'});
  assert.equal(open(storage).values.best, 9);
  assert.deepEqual(saved(storage), [9, 7, 5]);
});

test('damaged scores are ignored without losing the good ones or the sound settings', () => {
  for (const damaged of ['', '{', 'null', '{"a":1}', '"99"', '7']) {
    const storage = store({turtleTideBest: '6', turtleTideDives: damaged, turtleTideSound: 'false'});
    assert.deepEqual(open(storage).values, {best: 6, practice: 0, jellyfish: 0, shark: 0, friends: 0, faces: 0, hellos: 0, giants: 0, walls: 0, bags: 0, snares: 0, nets: 0, learnt: 4, welcomed: 1, joined: 0, coached: 0, mapped: 0, sound: false, music: false, tilting: true, shell: 'olive', night: '', prizes: 0, paraded: 0, lastRide: 0}, damaged);
    assert.deepEqual(saved(storage), [6], damaged);
  }
  for (const best of ['many', '-4', 'Infinity', '2.5']) {
    const storage = store({turtleTideBest: best, turtleTideDives: '[3,"50",null,-2,8,1.5,[9]]'});
    assert.equal(open(storage).values.best, 8, best);
    assert.equal(open(storage).dive(5), 2, best);
    assert.deepEqual(saved(storage), [8, 5, 3], best);
  }
});

test('blocked or full storage still ranks dives for this visit', () => {
  const full = {getItem: () => null, setItem() { throw Error('full'); }};
  for (const storage of [undefined, full]) {
    const {values, dive} = open(storage);
    assert.equal(values.best, 0);
    assert.deepEqual([4, 6, 5].map(dive), [1, 1, 2]);
  }
});

test('the next place is mentioned within 3 fish, and reaching it gives that place', () => {
  const dives = [20, 12, 12, 12, 8], fresh = () => diveLog([...dives], () => {});
  const {next} = fresh();
  assert.equal(next(0), null);
  assert.equal(next(5), null);
  assert.deepEqual(next(6), {more: 3, place: 5});
  assert.deepEqual(next(8), {more: 1, place: 5});
  assert.equal(next(9), null);
  assert.deepEqual(next(10), {more: 3, place: 2});
  assert.deepEqual(next(18), {more: 3, place: 1});
  assert.equal(next(21), null);
  for (let score = 1; score < 21; score++) {
    const goal = next(score), log = fresh();
    log.begin();
    if (goal) assert.equal(log.end(score + goal.more), goal.place);
  }
});

test('with a full list the next place can be tenth, and with no dives there is none', () => {
  const full = diveLog([20, 18, 16, 14, 12, 10, 9, 8, 7, 6], () => {});
  assert.deepEqual(full.next(4), {more: 3, place: 10});
  assert.equal(diveLog([], () => {}).next(4), null);
  // With fewer than ten dives any catch has a place, so only a real step up counts.
  assert.equal(diveLog([9], () => {}).next(2), null);
});
