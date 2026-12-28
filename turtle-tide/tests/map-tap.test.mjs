import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { turns } from '../rides/current.js';
import { banks } from '../sea/banks.js';
import { all, entries, filled } from '../screen/book.js';
import { Chart, placeAt, plenty, trial } from '../screen/chart.js';
import { kinds } from '../sea/coral-reef.js';
import { closeUp, nearest, reach, sightOf, sights, things, words } from '../screen/map-tap.js';
import { palmBy } from '../screen/map.js';

const looks = ['start', 'channel/0', 'channel/1', ...banks.map((_, k) => 'bank/'+k), ...kinds.map(k => k.name), 'current'];
const has = sight => Object.hasOwn(sights, sight) || Object.hasOwn(entries, sight);
const mapOf = (ids, body = {x: 0, z: 0, heading: 0}, size = {width: 320, height: 236}) => {
  const view = new Chart(ids).view(body, size);
  return {view, list: things(view, palmBy(view), 1.2)};
};

test('every kind of place the map can show has an explanation', () => {
  for (const look of looks) assert.ok(has(sightOf(look)), look);
  // Some squares of deep water have no place.
  for (const id of [...trial, ...plenty]) if (placeAt(id)) assert.ok(looks.includes(placeAt(id).look), id);
  for (const id of ['turtle', 'current', 'beach']) assert.ok(has(id), id);
});

test('wrecks, deep reefs and the kelp open their entries in the ocean book', () => {
  assert.deepEqual(['trader', 'galleon', 'jars', 'mount', 'kelp'].map(sightOf), ['trader', 'galleon', 'jars', 'hill', 'kelp']);
});

test('the extra words are not in the ocean book, and tapping does not change its count', () => {
  for (const sight of Object.keys(sights)) assert.ok(!all.includes(sight), sight);
  const known = {turtle: true}, found = filled(known, plenty);
  // Everything that opens from the map is either one of the extras or already in the book.
  for (const {sight} of mapOf(plenty).list) assert.ok(Object.hasOwn(sights, sight) || all.includes(sight), sight);
  assert.deepEqual(filled(known, plenty), found);
  assert.equal(Object.values(entries).filter(e => !e.night).length, all.length); // A night animal has a box and no page.
});

test('each sentence is short, and any page beside it is a full address', () => {
  for (const {name, says} of Object.values(sights)) {
    assert.ok(name && says.length >= 2 && says.length <= 3, name);
    for (const [text, ...pages] of says) {
      assert.ok(text.length < 90, text);
      for (const page of pages) assert.match(page, /^https:\/\//);
    }
  }
  assert.ok(words.hint && words.turtle);
});

test('everything drawn on the map can be tapped', () => {
  const {view, list} = mapOf(plenty);
  for (const {id} of view.spots) assert.ok(list.some(t => t.id === id), id);
  for (const id of ['turtle', 'current', 'beach']) assert.ok(list.some(t => t.id === id), id);
  assert.ok(!mapOf(['start']).list.some(t => t.id === 'current'));
  // Its own button opens each one, even where the pictures are closest together.
  for (const thing of list) assert.equal(nearest(list, thing.x, thing.y)?.id, thing.id);
});

test('a tap chooses the nearest thing, and nothing when none is near', () => {
  const list = [{id: 'a', x: 100, y: 100}, {id: 'b', x: 130, y: 100}];
  assert.equal(nearest(list, 114, 100).id, 'a');
  assert.equal(nearest(list, 116, 100).id, 'b');
  assert.equal(nearest(list, 100, 100+reach).id, 'a');
  assert.equal(nearest(list, 100, 101+reach), undefined);
});

test('the current can be tapped all along its line, and the sand anywhere for the beach', () => {
  const line = {id: 'current', line: [[0, 50], [100, 50], [200, 150]]}, beach = {id: 'beach', x: 40, y: 260, sand: 250};
  const list = [{id: 'reef', x: 60, y: 50}, line, beach];
  for (const [x, y] of [[5, 40], [150, 100], [190, 145]]) assert.equal(nearest(list, x, y).id, 'current');
  assert.equal(nearest(list, 60, 50).id, 'reef');
  assert.equal(nearest(list, 300, 270).id, 'beach');
  assert.equal(nearest([{id: 'turtle', x: 200, y: 262}, beach], 200, 256).id, 'turtle');
});

test('each picture in a panel has only the thing that was tapped', () => {
  for (const look of looks.filter(l => l !== 'current')) assert.deepEqual(closeUp(sightOf(look), look).view.spots.map(s => s.look), [look]);
  for (const id of ['current', 'current2']) assert.equal(closeUp(id).view.lines[0].line.length, 45);
  assert.ok(closeUp('beach').palm.size && !closeUp('reef', 'garden').palm.size);
});

test('only the pause screen has anything to tap', () => {
  assert.doesNotMatch(readFileSync(new URL('../screen/welcome.js', import.meta.url), 'utf8'), /tappable|map-tap/);
  assert.match(readFileSync(new URL('../../turtle-tide.html', import.meta.url), 'utf8'), /<div id="map" role="group"/);
});

test('old maps keep the great current, and finding the twisty one saves two separately tappable lines', () => {
  const body = {...turns.way.at(150), heading: 0};
  const old = new Chart(['current']);
  assert.deepEqual(old.view(body).lines.map(l => l.id), ['current']);
  const fresh = new Chart();
  fresh.look(body);
  assert.deepEqual(fresh.view(body).lines.map(l => l.id), ['current2']);
  let saved;
  fresh.save(() => [...old.found.keys()], ids => { saved = ids; return true; });
  const {view, list} = mapOf(saved, body);
  assert.equal(view.lines.length, 2);
  for (const id of ['current', 'current2']) {
    const button = list.find(t => t.id === id);
    assert.equal(nearest(list, button.x, button.y).sight, id);
    assert.equal(closeUp(id).view.lines[0].id, id);
    assert.ok(!view.spots.some(s => s.id === id));
  }
});
