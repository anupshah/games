import assert from 'node:assert/strict';
import test from 'node:test';
import { Air } from '../turtle/air.js';
import { coming, danger, lasts, Race, windup } from '../rides/race.js';
import { trailOf, wrecksNear } from '../sea/reef-places.js';
import { levelAt, pilot, routeFor, routes } from '../rides/routes.js';
import { randomSource } from '../sea/outcrops.js';
import { advance, bottom, step, swimmer } from '../turtle/swim.js';

const at = values => Object.assign(swimmer(), {speed: 4, depth: 3, heading: 0}, values, {yaw: values.heading ?? 0});
const byShips = [{x: 0, z: -110, heading: -.45}, {x: -30, z: -342, heading: 1.4}, {x: -132, z: -98, heading: -1.65}], sea = {x: -220, z: -580, heading: 2};

// Swim a whole race of one kind towards each group of fish in turn. `steer` is false for a turtle that only swims straight on.
function swim(kind, start, seed, {steer = true, hand = false, narrow = 0, level = 80} = {}) {
  const race = new Race(seed, undefined, kind), body = at(start), air = new Air(level), way = [], groups = [];
  let caught = 0, gone = 0;
  for (let t = 0; t < 45; t += step) {
    const [across, down] = steer && race.on ? pilot(body, race.shoals) : [0, 0];
    body.speed = race.speed(body, 4);
    body.agile = race.agility;
    advance(body, across, down, step);
    air.advance(-1);
    race.advance(body, t, {air: air.level, score: 20, calm: !air.warning, alone: true, hand, narrow}, (event, fish) => { if (event === 'fish') caught += fish.length; });
    for (const s of race.shoals) if (!s.ball && !groups.some(g => g.id === s.id)) groups.push({id: s.id, x: s.x, z: s.z, depth: s.depth});
    if (race.on) way.push({x: body.x, z: body.z, depth: body.depth});
    else if (way.length) { gone = t; break; }
  }
  return {race, body, air: air.level, way, groups, caught, gone};
}

test('a race goes through each of the ships and out into open water, with air to spare', () => {
  for (const [i, start] of byShips.entries()) for (const [hand, narrow] of [[false, 0], [true, 1]]) for (let seed = 1; seed <= 4; seed++) {
    const {race, way, groups, caught, air, body} = swim('wreck', start, seed, {hand, narrow}), name = `ship ${i}, seed ${seed}`;
    assert.equal(race.route?.kind, 'wreck', name);
    const ship = wrecksNear(start, 150).find(w => trailOf(w).some(([x, z]) => groups.some(g => Math.hypot(g.x-x, g.z-z) < .1)));
    assert.ok(ship, name);
    // Past the middle of the ship, down among its timbers.
    const near = Math.min(...way.map(p => Math.hypot(p.x-ship.x, p.z-ship.z)));
    assert.ok(near < 7, `${name}: ${near}`);
    assert.ok(way.every(p => p.depth <= bottom(p.x, p.z)), name);
    assert.ok(caught > 25 && air > 40 && body.depth < 24, `${name}: ${caught} ${air}`);
  }
});

test('a race into the deep goes down with the fish and is back near the surface as it ends', () => {
  let most = 0;
  for (const [hand, narrow] of [[false, 0], [true, 1]]) for (let seed = 1; seed <= 6; seed++) {
    const {race, way, groups, caught, air, body} = swim('deep', sea, seed, {hand, narrow, level: 64});
    assert.equal(race.route?.kind, 'deep');
    const deep = Math.max(...way.map(p => p.depth));
    most = Math.max(most, deep);
    assert.ok(deep > 13, `seed ${seed}: ${deep}`);
    assert.ok(groups.at(-1).depth < 9 && body.depth < 9, `seed ${seed}: ${groups.at(-1).depth} ${body.depth}`);
    assert.ok(air > 20 && caught > 20, `${air} ${caught}`);
  }
  assert.ok(most <= routes.bottom+2);
  assert.ok(Math.abs(levelAt(3, 0)-3) < .01 && levelAt(3, .45) > 19 && levelAt(3, 1) < 4);
});

test('a race with dolphins is like any other for the fish, and has no shark', () => {
  const {race, caught} = swim('dolphins', sea, 2);
  assert.equal(race.route?.kind, 'dolphins');
  assert.ok(caught > 25 && !race.daring);
});

test('trying one shows it with no steering, and the ship is straight ahead', () => {
  for (const kind of ['wreck', 'deep', 'dolphins']) {
    const {race, way, groups} = swim(kind, kind === 'wreck' ? byShips[0] : sea, 5, {steer: false});
    assert.equal(race.route?.kind, kind);
    assert.ok(way.length > (windup+lasts-1)/step && groups.length > 3);
  }
});

test('there is always enough air, and most races are still the ones there were', () => {
  const random = randomSource(9), count = {};
  for (let i = 0; i < 3000; i++) {
    const kind = routeFor(at({...sea, heading: 2+.1*random()}), 70, random)?.kind ?? 'open';
    count[kind] = (count[kind] ?? 0)+1;
  }
  assert.ok(count.open > 1500 && count.deep > 300 && count.dolphins > 200 && !count.wreck, JSON.stringify(count));
  for (const [kind, least] of Object.entries(routes.air)) {
    assert.ok(least-windup-lasts > (kind === 'dolphins' ? 10 : 18), kind);
    assert.equal(routeFor(at(kind === 'wreck' ? byShips[0] : sea), least-1, random, kind), null);
  }
  assert.ok(least(coming.first) >= 20 && danger.chance > 0);
});
const least = ([a]) => a;

test('a ship is only for a turtle that is near one and facing it, and shallow water has no deep race or dolphins', () => {
  const random = randomSource(3);
  assert.equal(routeFor(at({...byShips[0], heading: 3}), 80, random, 'wreck'), null);
  assert.equal(routeFor(at(sea), 80, random, 'wreck'), null);
  for (const kind of ['deep', 'dolphins']) assert.equal(routeFor(at({x: 0, z: -20, heading: 1.5, depth: 1.5}), 80, random, kind), null);
});
