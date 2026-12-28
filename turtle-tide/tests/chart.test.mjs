import assert from 'node:assert/strict';
import test from 'node:test';
import { channels } from '../sea/areas.js';
import { banks } from '../sea/banks.js';
import { Chart, charting, describe, placeAt, placesBy, plenty, trial } from '../screen/chart.js';
import { kinds } from '../sea/coral-reef.js';
import { forest } from '../sea/kelp.js';
import { filled } from '../screen/book.js';
import { bubble, here, palmBy } from '../screen/map.js';
import { preferences } from '../dive/preferences.js';
import { roomFor } from '../turtle/swim.js';
import { sites, wrecks as ships } from '../sea/wrecks.js';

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
  const chart = swum(new Chart(), [...line(40, -1500), ...line(300, -900, z => 200+z/4), ...line(0, -140, () => 190)]), groups = new Set();
  for (const [id, place] of chart.found) {
    groups.add(id.split('/')[0]);
    assert.deepEqual([placeAt(id).x, placeAt(id).z, placeAt(id).look], [place.x, place.z, place.look], id);
  }
  assert.deepEqual([...groups].sort(), ['bank', 'channel', 'current', 'deep', 'kelp', 'lagoon', 'shelf', 'start', 'wreck']);
  assert.ok(chart.fresh);
});

test('ids that make no sense are left out, and none of them takes long', () => {
  const bad = ['', 'start/1', 'channel', 'channel/', 'channel/-1', 'channel/1e9', 'channel/99999999', 'channel/9999', 'bank/0/0', 'bank/10/0/0', 'bank/-1/0/0',
    'bank/0/0/1', 'shelf/0/1', 'shelf/0.5/0', 'lagoon/0/-1', 'deep/0/-1', 'deep/01/1', 'wreck/3/0', 'wreck/-1/0', 'wreck/0/1', 'wreck/0', 'kelp/1/0', 'kelp/0/1', 'whale/0/0', '__proto__', 'constructor/0/0', 7, null, {}, []];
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

test('a wreck is found by swimming to it, saved, and never dropped however many places come after it', () => {
  for (const [i, {x, z}] of sites.entries()) {
    const chart = new Chart(), id = `wreck/${i}/0`;
    chart.look({x, z: z+90});
    assert.ok(!chart.found.has(id), 'it was found from far away');
    chart.look({x, z});
    assert.equal(chart.found.get(id).look, ships[i].name);
  }
  const many = Array.from({length: 900}, (_, i) => `lagoon/${i%30}/${1+Math.floor(i/30)}`), wrecks = sites.map((_, i) => `wreck/${i}/0`);
  const chart = swum(new Chart([...wrecks, ...many]), [[0, 0]]);
  let saved;
  chart.save(() => [], ids => { saved = ids; return true; });
  assert.deepEqual(saved.filter(id => id.startsWith('wreck/')), wrecks);
  assert.equal(saved.length, charting.kept+wrecks.length);
  assert.deepEqual([...new Chart(saved).found.keys()], saved);
});

test('places saved before there were wrecks still load', () => {
  const old = ['start', 'shelf/0/0', 'channel/0', 'bank/7/0/0', 'lagoon/1/1', 'deep/0/1'].filter(placeAt);
  assert.ok(old.length >= 5);
  assert.deepEqual([...new Chart(old).found.keys()], old);
});

test('the first wreck is on the map from the start, and every wreck from beside it, however many places are found', () => {
  // The map only reaches so far out, and no picture covers another, so not every wreck fits on every time.
  const chart = new Chart(plenty), shown = at => chart.view({...at, heading: 0}).spots.map(s => s.id);
  assert.ok(shown({x: 0, z: 0}).includes('wreck/0/0'));
  for (const [i, at] of sites.entries()) assert.ok(shown(at).includes(`wreck/${i}/0`), `${i}`);
});

// The smallest map, a tall one, a wide one and the largest.
const sizes = [[charting.width, charting.height], [charting.width, charting.tallest], [charting.widest, charting.height], [charting.widest, charting.tallest]];
const everywhere = [-9000, -400, -60, 0, 45, 90, 800, 5000].flatMap(x => [600, 40, 0, -60, -300, -900, -3000, -12000].map(z => ({x, z})));

test('the turtle and every picture fit on a map of any size from anywhere, without covering each other', () => {
  const {side, top, apart, clear} = charting;
  const chart = swum(new Chart(plenty), [...line(40, -1500), ...line(200, -900, z => 200+z/4)]);
  for (const [width, height] of sizes) for (const {x, z} of everywhere) {
    const {turtle, spots, shallows, sand, size} = chart.view({x, z, heading: x/50}, {width, height}), tag = `${width} ${height} ${x} ${z}`;
    assert.ok(turtle.x >= 2*side && turtle.x <= width-2*side && turtle.y >= top && turtle.y <= height-sand, tag+JSON.stringify(turtle));
    assert.ok(shallows >= -12 && shallows <= height-sand, tag);
    for (const [i, a] of spots.entries()) {
      assert.ok(a.x >= side && a.x <= width-side && a.y >= top && a.y < height-sand+7, tag);
      assert.ok(Math.hypot(a.x-turtle.x, a.y-turtle.y) > .6*(clear[0]+clear[1]*size), tag+' '+a.id+' is under the turtle');
      for (const b of spots.slice(i+1)) assert.ok(Math.abs(a.x-b.x) >= apart[0]*size || Math.abs(a.y-b.y) >= apart[1]*size, tag);
    }
  }
});

test('the place the turtle is at is always on the map, beside it', () => {
  const chart = new Chart(plenty);
  for (const id of ['start', 'shelf/0/0', 'shelf/-1/0', 'deep/0/1', 'bank/7/0/0', 'channel/1']) {
    const {x, z} = placeAt(id);
    for (const [width, height] of sizes) assert.ok(chart.view({x, z, heading: 0}, {width, height}).spots.some(s => s.id === id), id);
  }
});

test('the bubble stays inside the map, clear of the turtle, and its tail always points to it', () => {
  const chart = new Chart(plenty), few = new Chart(['start']);
  for (const c of [few, chart]) for (const [width, height] of sizes) for (const size of [here.least, 14, 19]) for (const {x, z} of everywhere) for (const heading of [0, 1, 2.4, 4, 5.3]) {
    const view = c.view({x, z, heading}, {width, height}), {turtle} = view, tag = [width, height, size, x, z, heading].join(' ');
    const b = bubble(view, palmBy(view), size), [, tip] = b.tail;
    assert.ok(b.x-b.w >= here.edge-.01 && b.x+b.w <= width-here.edge+.01 && b.y-b.h >= here.edge-.01 && b.y+b.h <= height-here.edge+.01, tag);
    // The shell and head stay in sight. A flipper can touch it in a corner.
    const near = Math.hypot(Math.max(0, Math.abs(turtle.x-b.x)-b.w), Math.max(0, Math.abs(turtle.y-b.y)-b.h));
    assert.ok(near > 18, tag+' covers the turtle '+near);
    assert.ok(Math.hypot(tip[0]-turtle.x, tip[1]-turtle.y) < here.turtle, tag+' points elsewhere');
    assert.ok(b.tail.flat().every(Number.isFinite), tag);
  }
});

test('with nothing in the way the bubble is straight above the turtle, and it moves to hide fewer places', () => {
  const size = here.least, palm = {x: 160, y: 310, w: 22, h: 20}, view = {width: 320, height: 330, size: 1, turtle: {x: 160, y: 160, turn: 180}, spots: []};
  const alone = bubble(view, palm, size);
  assert.ok(Math.abs(alone.x-160) < 1 && alone.y < 130);
  const moved = bubble({...view, spots: [{x: 140, y: alone.y}, {x: 186, y: alone.y}]}, palm, size);
  assert.ok(Math.abs(moved.y-alone.y) > 20, 'it left the two places above in sight');
  assert.ok(bubble({...view, turtle: {x: 160, y: 160, turn: 0}}, palm, size).y > 130, 'it leaves the way ahead in sight');
});

test('every place is one that the model has a shape for', () => {
  const shapes = new Set(['start', ...channels.map((_, k) => 'channel/'+k), ...banks.map((_, k) => 'bank/'+k), ...kinds.map(k => k.name), 'current']), seen = new Set();
  for (const id of [...plenty, 'lagoon/0/0', 'shelf/0/0', 'shelf/-1/0', 'deep/0/1']) if (placeAt(id)) {
    assert.ok(shapes.has(placeAt(id).look), id);
    seen.add(placeAt(id).look);
  }
  assert.equal(seen.size, shapes.size, 'and it has none that are never used');
});

test('the palm tree stays on the beach, and never touches the turtle', () => {
  const chart = new Chart(plenty);
  for (const [width, height] of sizes) for (const {x, z} of everywhere) {
    const view = chart.view({x, z, heading: 0}, {width, height}), {turtle, sand} = view, palm = palmBy(view), tag = [width, height, x, z].join(' ');
    assert.ok(palm.x-palm.w > 0 && palm.x+palm.w < width && palm.y+palm.h < height && palm.y-palm.h >= height-sand-2, tag);
    assert.ok(Math.abs(palm.x-turtle.x) >= here.turtle+palm.w || palm.y-turtle.y >= here.turtle+palm.h, tag);
  }
});

test('the further out the turtle is, the smaller the beach, the palm tree and the places are', () => {
  // Without the kelp, which the map zooms out a little to show.
  const chart = new Chart(plenty.filter(id => !id.startsWith('kelp/'))), maps = z => sizes.map(([width, height]) => {
    const view = chart.view({x: 0, z, heading: 0}, {width, height});
    return {...view, palm: palmBy(view)};
  });
  for (const [i, near] of maps(-60).entries()) {
    assert.deepEqual([near.sand, near.size, near.palm.size], [charting.sand, 1, 1], 'close in, nothing has shrunk');
    const steps = [near, ...[-270, -540, -920].map(z => maps(z)[i])];
    for (const [n, far] of steps.slice(1).entries()) {
      assert.ok(far.sand < .8*steps[n].sand && far.palm.w < .8*steps[n].palm.w && far.size < .9*steps[n].size, 'step '+n);
    }
    assert.ok(steps[2].size > .55 && steps[3].size > .4, 'places can still be recognised');
    assert.ok(steps[2].spots.length > steps[1].spots.length, 'more of the way back shows');
  }
});

test('they shrink smoothly, and stop before they vanish', () => {
  const chart = new Chart(), at = z => chart.view({x: 0, z, heading: 0});
  for (let z = 40; z > -3000; z -= 5) {
    const a = at(z), b = at(z-5);
    assert.ok(b.sand <= a.sand && a.sand-b.sand < 1.5 && b.size <= a.size && a.size-b.size < .02, String(z));
  }
  assert.ok(at(-9000).sand >= 10 && at(-9000).size > .4);
});

test('it points the way the turtle faces, with the beach along the bottom', () => {
  const chart = new Chart(trial), out = chart.view({x: 0, z: -400, heading: 0}), right = chart.view({x: 0, z: -400, heading: Math.PI/2});
  assert.deepEqual([out.turtle.turn, right.turtle.turn, chart.view({x: 0, z: -400, heading: 7*Math.PI}).turtle.turn], [0, 90, 180]);
  assert.ok(chart.view({x: 0, z: -100, heading: 0}).turtle.y > out.turtle.y);
  assert.ok(chart.view({x: 90, z: -400, heading: 0}).turtle.x > out.turtle.x);
});

test('the kelp forest has its book page when the turtle reaches any edge', () => {
  for (const angle of [0,Math.PI/2,Math.PI,3*Math.PI/2]) {
    const chart = new Chart(), point = {x:forest.at.x+forest.wide*Math.sin(angle),z:forest.at.z+forest.wide*Math.cos(angle)};
    chart.look(point);
    assert.ok(chart.found.has('kelp/0/0'));
    assert.ok(filled({},chart.found.keys()).includes('kelp'));
  }
});

test('once found, the kelp forest is on the map from the start of a dive, and little has to shrink for it', () => {
  const chart = new Chart(['start', 'shelf/-1/0', 'kelp/0/0']);
  for (const [width, height] of sizes) for (const at of [{x: 0, z: 0}, {x: 0, z: -60}, {x: -100, z: -60}]) {
    const {spots, size, turtle} = chart.view({...at, heading: 0}, {width, height}), tag = [width, height, at.x, at.z].join(' ');
    assert.ok(spots.some(s => s.id === 'kelp/0/0'), tag);
    assert.ok(size > (at.x ? .75 : .9), tag+' '+size);
    assert.ok(turtle.x >= 2*charting.side, tag);
    // Sliding over mustn't push the places on the other side off the map.
    if (!at.x) for (const {id} of new Chart(['start', 'shelf/-1/0']).view({...at, heading: 0}, {width, height}).spots) assert.ok(spots.some(s => s.id === id), tag+' '+id);
  }
  // From too far the other way it's left off, and the map is as it would be without it.
  const without = new Chart(['start', 'shelf/-1/0']), far = {x: -600, z: -60, heading: 0};
  const [a, b] = [chart.view(far), without.view(far)];
  assert.deepEqual([a.size, a.turtle, a.spots], [b.size, b.turtle, b.spots]);
});

test('a saved map with one of the pillars that stood beside the kelp still opens', () => {
  const gone = ['bank/0/1/0', 'bank/2/1/0'];
  assert.deepEqual(gone.map(placeAt), [null, null]);
  assert.deepEqual([...new Chart(['start', ...gone, 'kelp/0/0']).found.keys()], ['start', 'kelp/0/0']);
  for (const [x, z] of [[283, -77], [168, -105]]) assert.ok(!placesBy({x, z}).some(p => gone.includes(p.id)));
  assert.ok(placeAt('bank/4/1/0') && placeAt('bank/3/1/0'), 'the others are still there');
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

test('the great current is a line along the map once it has been found, and is saved like any place', async () => {
  const {river, startBeside, way} = await import('../rides/current.js'), beside = startBeside(12);
  const none = new Chart(['start']);
  assert.deepEqual(none.view({x: 0, z: -60, heading: 0}).lines, []);
  none.look(beside);
  assert.ok(none.found.has('current') && none.fresh);
  let kept;
  none.save(() => [], ids => { kept = ids; return true; });
  const view = new Chart(kept).view({...beside, heading: 0});
  assert.deepEqual(view.lines.map(l => l.id), ['current']);
  const [{line}] = view.lines;
  assert.equal(line.length, 45);
  assert.ok(!view.spots.some(s => s.id === 'current'));
  // It's to scale, and goes past the turtle on the right side of it.
  const [first, last] = [line[0], line.at(-1)], from = way.at(0), to = way.at(river.long);
  assert.ok(Math.sign(last.x - first.x) === Math.sign(to.x - from.x));
  assert.ok(Math.min(...line.map(p => Math.hypot(p.x - view.turtle.x, p.y - view.turtle.y))) < 30);
});
