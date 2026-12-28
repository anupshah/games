import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { Air, capacity } from '../turtle/air.js';
import { Energy, resting } from '../turtle/energy.js';
import { fishAround, Shoal } from '../life/fish.js';
import { center, outcrops } from '../sea/outcrops.js';
import { preferences } from '../dive/preferences.js';
import { reefAt } from '../sea/reef-places.js';
import { describe, parse, restore, savedDive, saving } from '../dive/saved-dive.js';
import { advance, clearance, deepest, rocksAround, step, swimmer, verticalRate } from '../turtle/swim.js';

function store(entries = {}) {
  const data = new Map(Object.entries(entries));
  return {data, getItem: k => data.get(k) ?? null, setItem: (k,v) => data.set(k,String(v)), removeItem: k => data.delete(k)};
}
const fail = () => { throw Error('blocked'); };
const about = (swim, more = {}) => describe({swim, air: new Air(50), energy: new Energy(.7), collected: new Set(), lasted: 90, time: 120,
  seed: 5, ...more});
const good = {version: saving.version, id: 'a', at: 5, ...about(swimmer(60))};

test('a dive comes back in the same place, facing the same way, with everything it had', () => {
  for (const [far, side] of [[12, 0], [60, 2], [150, -30], [900, 400]]) {
    const swim = swimmer(far, side, 6, .8);
    for (let i = 0; i < 6/step; i++) advance(swim, Math.sin(i/200), .2, step);
    const collected = new Set(['shelf/1', 'blue/3/4/2', 'ball/0/3', 'shoal/2/1']);
    const page = savedDive({storage: () => shared}), shared = store();
    page.begin(about(swim, {collected}));
    const back = restore(savedDive({storage: () => shared}).read());
    for (const name of ['x', 'z', 'depth', 'heading']) assert.ok(Math.abs(back.swim[name]-swim[name]) < 1e-6, name);
    assert.deepEqual([back.air, back.energy, back.collected.size], [50, .7, 4]);
    assert.ok(back.collected.has('shelf/1') && back.collected.has('blue/3/4/2'));
    assert.ok(!back.collected.has('ball/0/3'), 'the next race can use the same names');
  }
});

test('the ids of the fish in the sea are never mistaken for a race’s', () => {
  for (const at of [{x: 0, z: -40}, {x: 60, z: -300}, {x: -200, z: -700}]) {
    const collected = new Set(fishAround(at).map(f => f.id));
    assert.ok(collected.size > 5);
    assert.equal(about(swimmer(60), {collected}).caught.length, collected.size);
  }
  const names = [...readFileSync(new URL('../rides/race.js', import.meta.url), 'utf8').matchAll(/(?:tower|school)\('(\w+)\/'/g)].map(m => m[1]);
  assert.deepEqual([...new Set(names)].sort(), ['ball', 'shoal']);
});

test('fish already caught stay caught', () => {
  const swim = swimmer(30), first = new Shoal();
  first.locate(swim);
  const [a, b] = first.nearby, again = new Shoal(restore({...good, ...about(swim, {collected: new Set([a.id])})}).collected);
  again.locate(swim);
  assert.ok(!again.nearby.some(f => f.id === a.id) && again.nearby.some(f => f.id === b.id));
});

test('it never comes back with too little oxygen, and there’s time to reach the top from the deepest water', () => {
  assert.ok(saving.air > 20);
  for (const air of [0, .5, 9, 19.9]) assert.equal(restore({...good, air}).air, saving.air);
  assert.equal(restore({...good, air: 90}).air, capacity);
  let depth = 30, time = 0;
  for (; depth > .01; time += step) depth -= verticalRate(depth, -1)*step;
  assert.ok(time < saving.air/3, String(time));
  assert.equal(restore({...good, energy: 0}).energy, resting);
});

test('it never comes back inside a rock, coral or a wreck, whatever the save says', () => {
  const rocks = outcrops(true), wreck = reefAt('wreck', 0, 0), reef = reefAt('shelf', 0, 0);
  const spots = [...rocks.map(r => [r.x, r.z]), [center(130), -130]];
  for (const {x, z} of [wreck, reef]) for (let i = -8; i <= 8; i += 2) for (let j = -8; j <= 8; j += 2) spots.push([x+i, z+j]);
  assert.ok(spots.length > 150);
  for (const [x, z] of spots) {
    const {swim} = restore({...good, x, z, depth: 30});
    assert.ok(swim.depth <= deepest(swim)+1e-9);
    for (const rock of rocksAround(swim, 5)) assert.ok(Math.hypot(rock.x-swim.x, rock.z-swim.z) >= rock.radius+clearance-1e-6);
  }
});

test('a damaged, old or missing save is left out', () => {
  assert.ok(parse(JSON.stringify(good)));
  for (const text of [null, '', '{', 'null', '7', '[]', '{}']) assert.equal(parse(text), null);
  const wrong = {version: 0, id: 5, at: -1, x: 'a', z: 1e9, depth: -1, heading: null, air: 200, energy: 2, score: 1.5, caught: 'shelf/1',
    lasted: null, time: -5, seed: .5};
  for (const [name, value] of Object.entries(wrong)) {
    assert.equal(parse(JSON.stringify({...good, [name]: value})), null, name);
    const {[name]: gone, ...rest} = good;
    assert.equal(parse(JSON.stringify(rest)), null, 'without '+name);
  }
  for (const waits of [null, 5, {ring: 'soon'}, {ring: 1e9}, {harmless: [1, {}]}]) assert.equal(parse(JSON.stringify({...good, waits})), null, JSON.stringify(waits));
  assert.ok(parse(JSON.stringify({...good, waits: {ring: 4.5, wall: null, harmless: [null, 3], white: true}})));
  assert.equal(parse(JSON.stringify({...good, score: 1, caught: ['a', 'b']})), null);
  assert.equal(parse(JSON.stringify({...good, score: 1, caught: [3]})), null);
});

test('only one page has a dive, so it can’t end twice', () => {
  const shared = store(), a = savedDive({storage: () => shared}), b = savedDive({storage: () => shared});
  a.begin(good);
  assert.ok(a.mine && !a.taken() && !b.mine && !b.taken());
  b.begin(b.read());
  assert.ok(a.taken() && !b.taken());
  // The page that lost it changes nothing.
  a.save({...good, score: 9});
  a.clear();
  assert.equal(b.read().score, good.score);
  b.clear();
  assert.equal(shared.data.size, 0);
  a.begin(good);
  b.clear();
  assert.ok(a.taken(), 'a new dive in another page ends it');
});

test('blocked or full storage never stops a dive', () => {
  for (const storage of [() => fail(), () => null, () => ({...store(), setItem: fail})]) {
    const page = savedDive({storage});
    assert.equal(page.read(), null);
    page.begin(good);
    page.save(good);
    assert.equal(page.taken(), false);
    page.clear();
  }
});

test('a best from a dive that’s still open doesn’t join the list until it ends', () => {
  const list = (best, open, dives = '[8]') => {
    const shared = store({turtleTideBest: best, turtleTideDives: dives}), {values} = preferences(() => shared, open);
    return [values.best, JSON.parse(shared.getItem('turtleTideDives'))];
  };
  assert.deepEqual(list(12, 12), [12, [8]]);
  assert.deepEqual(list(12, undefined), [12, [12, 8]]);
  assert.deepEqual(list(12, 5), [12, [12, 8]], 'it came from some other dive');
  assert.deepEqual(list(8, 3), [8, [8]]);
});

test('a score that no dive could reach is damage, and is never counted up to', () => {
  assert.ok(parse(JSON.stringify({...good, score: 5000})));
  assert.equal(parse(JSON.stringify({...good, score: 3e7})), null);
});

test('a long dive is still small and quick to save', () => {
  const collected = new Set(Array.from({length: 5000}, (_, i) => 'blue/12/-34/'+i)), shared = store(), page = savedDive({storage: () => shared});
  page.begin(about(swimmer(60), {collected}));
  const text = shared.getItem(saving.key);
  assert.ok(text.length < 100_000, String(text.length));
  const back = restore(parse(text));
  assert.equal(back.collected.size, 5000);
});

test('a dive that another page has is left alone, even when this page couldn’t save', () => {
  for (const early of [true, false]) {
    const shared = store(), {setItem} = shared, a = savedDive({storage: () => shared}), b = savedDive({storage: () => shared});
    savedDive({storage: () => shared}).begin(good);
    // It fills up before this page has the dive, or afterwards.
    if (early) shared.setItem = fail;
    a.begin(a.read());
    shared.setItem = fail;
    a.save({...good, score: 9});
    assert.ok(!a.taken());
    shared.setItem = setItem;
    b.begin(b.read());
    assert.ok(a.taken());
    a.save({...good, score: 9});
    a.clear();
    assert.equal(b.read()?.score, good.score);
    assert.ok(!b.taken());
  }
});

test('a dive that couldn’t be saved for a while is saved again once there’s room', () => {
  const shared = store(), {setItem} = shared, page = savedDive({storage: () => shared});
  shared.setItem = fail;
  page.begin(good);
  page.save(good);
  shared.setItem = setItem;
  page.save({...good, score: 9});
  assert.equal(page.read().score, 9);
  page.clear();
  assert.equal(shared.data.size, 0);
});

test('a dive with more oxygen than a turtle without rings can have is kept, up to what this turtle can have', () => {
  const dive = parse(JSON.stringify({...good, air: capacity + 15}));
  assert.ok(dive);
  assert.equal(restore(dive, capacity + 15).air, capacity + 15);
  assert.equal(restore(dive, capacity + 4).air, capacity + 4);
  assert.equal(restore(dive).air, capacity);
  assert.equal(parse(JSON.stringify({...good, air: capacity + 40})), null);
});

test('rides saved before rings were counted have none, and keep their scores and stars, and a newer ride starts with nothing', () => {
  const data = store({turtleTideFastRides: JSON.stringify([{best: 70, stars: 2}, {best: 60, stars: 2, rings: 99}, {best: 90, stars: 3, rings: 20}])});
  const {rides, keepRides} = preferences(() => data), newer = {best: 0, stars: 0, rings: 0};
  assert.deepEqual(rides(), [{best: 70, stars: 2, rings: 0}, {best: 60, stars: 2, rings: 0}, {best: 90, stars: 3, rings: 20}, newer, newer]);
  keepRides([{best: 60, stars: 1, rings: 12}, undefined, {best: 95, stars: 2, rings: 18}]);
  assert.deepEqual(rides(), [{best: 70, stars: 2, rings: 12}, {best: 60, stars: 2, rings: 0}, {best: 95, stars: 3, rings: 20}, newer, newer]);
});
