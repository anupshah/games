import assert from 'node:assert/strict';
import test from 'node:test';
import { Chart, charting, describe, placeAt, placesBy, trial } from '../chart.js';
import { preferences } from '../preferences.js';
import { roomFor } from '../swim.js';

const swum = (chart, points) => {
  for (const [x, z] of points) chart.look({x, z});
  return chart;
};
const line = (from, to, x = z => 0) => Array.from({length: 1+Math.ceil((from-to)/2)}, (_, i) => [x(from-2*i), from-2*i]);
const store = (values = {}) => {
  const data = new Map(Object.entries(values));
  return {getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, String(v))};
};

test('a place counts once the turtle has been close to it, and only then', () => {
  assert.deepEqual(placesBy({x: 0, z: -300}).filter(p => p.id === 'start'), []);
  const near = placesBy({x: 0, z: 0}).map(p => p.id);
  assert.ok(near.includes('start') && near.includes('shelf/0/0'));
  // The bank at (-16, -218) is about 18 m wide.
  assert.ok(placesBy({x: -16, z: -190}).some(p => p.id === 'bank/7/0/0'));
  assert.ok(!placesBy({x: -16, z: -150}).some(p => p.id === 'bank/7/0/0'));
});

test('every kind of place is found on long swims, and its id finds the same place again', () => {
  const chart = swum(new Chart(), [...line(40, -1500), ...line(300, -900, z => 200+z/4)]), groups = new Set();
  for (const [id, place] of chart.found) {
    groups.add(id.split('/')[0]);
    assert.deepEqual([placeAt(id).x, placeAt(id).z, placeAt(id).kind], [place.x, place.z, place.kind], id);
  }
  assert.deepEqual([...groups].sort(), ['bank', 'channel', 'deep', 'lagoon', 'shelf', 'start']);
  assert.ok(chart.fresh);
});

test('ids that make no sense are left out, and none of them takes long', () => {
  const bad = ['', 'start/1', 'channel', 'channel/', 'channel/-1', 'channel/1e9', 'channel/99999999', 'channel/9999', 'bank/0/0', 'bank/10/0/0', 'bank/-1/0/0',
    'bank/0/0/1', 'shelf/0/1', 'shelf/0.5/0', 'lagoon/0/-1', 'deep/0/-1', 'deep/01/1', 'whale/0/0', '__proto__', 'constructor/0/0', 7, null, {}, []];
  const start = performance.now();
  assert.equal(new Chart(bad).found.size, 0);
  assert.ok(performance.now()-start < 500);
  assert.equal(new Chart([...bad, 'start', 'start', 'deep/0/1']).found.size, 2);
});

test('places are kept between dives, with any that another tab has added', () => {
  const storage = store(), open = () => {
    const {places, keepPlaces} = preferences(() => storage), chart = new Chart(places());
    return {chart, save: () => chart.save(places, keepPlaces)};
  };
  const first = open(), second = open();
  first.save();
  assert.equal(storage.getItem('turtleTidePlaces'), null, 'there was nothing to save');
  first.chart.look({x: 0, z: 0});
  first.save();
  second.chart.look({x: -16, z: -200});
  second.save();
  const ids = [...open().chart.found.keys()];
  assert.ok(ids.includes('start') && ids.includes('bank/7/0/0'));
  assert.ok(!second.chart.fresh);
});

test('missing, blocked, full or damaged storage never stops the map', () => {
  for (const damaged of ['', '{', 'null', '{"a":1}', '"start"', '7', '[[],{},null,3]']) {
    assert.deepEqual(new Chart(preferences(() => store({turtleTidePlaces: damaged})).places()).found.size, 0, damaged);
  }
  const blocked = () => { throw Error('blocked'); }, full = {getItem: () => null, setItem: blocked};
  for (const storage of [blocked, () => full]) {
    const {places, keepPlaces} = preferences(storage), chart = new Chart(places());
    chart.look({x: 0, z: 0});
    chart.save(places, keepPlaces);
    assert.ok(chart.found.size && chart.fresh, 'it tries again next time');
  }
});

test('only so many places are saved, and the newest stay', () => {
  const many = Array.from({length: 900}, (_, i) => `lagoon/${i%30}/${1+Math.floor(i/30)}`), chart = swum(new Chart(many), [[0, 0]]);
  let saved;
  chart.save(() => [], ids => { saved = ids; return true; });
  assert.ok(chart.found.size > charting.kept);
  assert.equal(saved.length, charting.kept);
  assert.equal(saved.at(-1), [...chart.found.keys()].at(-1));
  assert.ok(JSON.stringify(saved).length < 6000);
});

test('the turtle and every picture fit on the map from anywhere, without covering each other', () => {
  const {width, height, sand, side, top, apart} = charting;
  const chart = swum(new Chart(trial), [...line(40, -1500), ...line(200, -900, z => 200+z/4)]);
  for (const x of [-9000, -400, -60, 0, 90, 800, 5000]) for (const z of [600, 40, 0, -60, -300, -900, -3000, -12000]) {
    const {turtle, spots, shallows} = chart.view({x, z, heading: x/50}), tag = `${x} ${z}`;
    assert.ok(turtle.x >= 2*side && turtle.x <= width-2*side && turtle.y >= top && turtle.y <= height-sand, tag+JSON.stringify(turtle));
    assert.ok(shallows >= -12 && shallows <= height-sand, tag);
    for (const [i, a] of spots.entries()) {
      assert.ok(a.x >= side && a.x <= width-side && a.y >= top && a.y < height-sand+7, tag);
      for (const b of spots.slice(i+1)) assert.ok(Math.abs(a.x-b.x) >= apart[0] || Math.abs(a.y-b.y) >= apart[1], tag);
    }
  }
});

test('it points the way the turtle faces, with the beach along the bottom', () => {
  const chart = new Chart(trial), out = chart.view({x: 0, z: -400, heading: 0}), right = chart.view({x: 0, z: -400, heading: Math.PI/2});
  assert.deepEqual([out.turtle.turn, right.turtle.turn, chart.view({x: 0, z: -400, heading: 7*Math.PI}).turtle.turn], [0, 90, 180]);
  assert.ok(chart.view({x: 0, z: -100, heading: 0}).turtle.y > out.turtle.y);
  assert.ok(chart.view({x: 90, z: -400, heading: 0}).turtle.x > out.turtle.x);
});

test('the words say how far the shallows are, which way, and how many places are found', () => {
  assert.equal(describe({z: -528, heading: 0}, 6), 'The shallows are 500 metres away, behind you. You’ve found 6 places.');
  assert.equal(describe({z: -124, heading: Math.PI}, 1), 'The shallows are 100 metres away, ahead of you. You’ve found 1 place.');
  assert.match(describe({z: -300, heading: Math.PI/2}, 2), /to your right/);
  assert.match(describe({z: -300, heading: -Math.PI/2}, 2), /to your left/);
  assert.equal(describe({z: 10, heading: 0}, 0), 'You’re in the shallows. You’ve found no places.');
});

test('trying the map has real places and starts in open water', () => {
  assert.ok(trial.every(placeAt));
  assert.ok(roomFor({x: 62, z: -520}, 14, 20));
});
