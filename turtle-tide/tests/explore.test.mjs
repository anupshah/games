import test from 'node:test';
import assert from 'node:assert/strict';
import { Explore, exploring } from '../dive/explore.js';
import { preferences } from '../dive/preferences.js';
import { reading, timing } from '../screen/reading.js';
import { guiding } from '../turtle/catching.js';

// Run it as the game does, where the words are up from the moment they're said. `change` returns what's different at each time.
function run(seconds, change = () => ({}), explore = new Explore()) {
  const said = [];
  let age = 0, last = '', done;
  for (let time = 0; time < seconds; time += .05) {
    if (explore.advance({ready: true, clear: true, map: true, age, ...change(time)})) done ??= time;
    age = explore.words === last ? age+.05 : 0;
    if (explore.words !== last && explore.words) said.push(explore.words);
    last = explore.words;
    if (done) break;
  }
  return {said, done, explore};
}

test('a new player reads about going deeper and then about the map, with time to read each and to tap', () => {
  const {said, done} = run(40);
  assert.deepEqual(said, [exploring.deeper, exploring.map]);
  assert.ok(done > reading(exploring.deeper)+reading(exploring.map)+timing.answer && done < 20, `${done}`);
});

test('they wait until nothing else is about, go at once for danger and are said again after it', () => {
  assert.deepEqual(run(10, () => ({ready: false})).said, []);
  const {said, done} = run(40, time => ({clear: !(time > 1 && time < 4)}));
  assert.deepEqual(said, [exploring.deeper, exploring.deeper, exploring.map]);
  assert.ok(done);
  const cut = new Explore();
  cut.advance({ready: true, clear: true, map: true, age: 0});
  cut.advance({ready: true, clear: false, map: true, age: 1});
  assert.equal(cut.words, '');
});

test('the map only stands out while its words are up, they wait for it to show, and opening it ends them', () => {
  assert.deepEqual(run(20, () => ({map: false})).said, [exploring.deeper]);
  const explore = new Explore();
  assert.ok(!explore.opened());
  explore.advance({ready: true, clear: true, map: true, age: 0});
  assert.ok(!explore.calls && !explore.opened() && explore.words);
  explore.advance({ready: true, clear: true, map: true, age: 99});
  assert.ok(explore.calls && explore.opened());
  assert.ok(!explore.words && !explore.calls);
});

test('a player who could already catch fish never gets them, and a new one who leaves before the end still does', () => {
  const open = values => {
    const data = new Map(Object.entries(values));
    const storage = {getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v)};
    return {data, storage, mapped: preferences(() => storage).values.mapped};
  };
  assert.equal(open({turtleTidePractice: String(guiding.enough)}).mapped, 1);
  const fresh = open({});
  assert.equal(fresh.mapped, 0);
  fresh.data.set('turtleTidePractice', String(guiding.enough));
  assert.equal(preferences(() => fresh.storage).values.mapped, 0);
});
