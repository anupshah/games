import assert from 'node:assert/strict';
import test from 'node:test';
import { channels, channelsNear, nearestChannel, nearestPlace, onBank, placeOf, placesNear } from '../sea/areas.js';
import { banks, buildBank, reefPeriod } from '../sea/banks.js';
import { center, outcrops } from '../sea/outcrops.js';
import { advance, openWater, step, swimmer } from '../turtle/swim.js';
import { fastest, slowest } from '../turtle/energy.js';

const walls = channels.map(style => outcrops(false, undefined, style));
const footprints = banks.map(bank => buildBank(bank));
function every(visit) {
  for (let k = 0; k < banks.length; k++) for (let i = -5; i <= 5; i++) for (let j = 0; j >= -9; j--) {
    const place = placeOf(k,i,j);
    if (place) visit(place);
  }
}

test('the reefs around the start are where they have always been', () => {
  for (const [k, bank] of banks.entries()) for (const i of [-1,0,1]) for (const j of [0,-1]) {
    const x = bank.x+i*reefPeriod, z = bank.z+j*reefPeriod;
    if (Math.abs(x) > 190 || z < -300) continue;
    // The two beside the kelp forest are left out.
    if (i === 1 && !j && (k === 0 || k === 2)) { assert.equal(placeOf(k,i,j), null); continue; }
    const place = placeOf(k,i,j);
    assert.deepEqual([place.x, place.z, place.yaw, place.lower], [x, z, 0, 0]);
  }
  assert.deepEqual(nearestChannel(0), {origin: 0, kind: 0});
  assert.deepEqual(outcrops(false), walls[0]);
});

test('nothing new comes within sight of the start, and nothing is on the shelf', () => {
  // The corners of the area that the study views start from.
  const views = [[-104,-156],[79,-156],[-48,-156],[0,0],[25,-224]];
  every(({x, z, rank, radius}) => {
    assert.ok(z <= -68);
    if (rank < 2) for (const [vx, vz] of views) assert.ok(Math.hypot(x-vx, z-vz)-radius > 55, `${x} ${z}`);
  });
  assert.ok(nearestChannel(0,1).origin+65 > 224+60);
});

test('a reef depends only on where it is, whichever way the player comes', () => {
  const seen = new Map(), path = [];
  for (let i = 0; i < 400; i++) path.push({x: 300*Math.sin(i*.31)+i, z: -400+390*Math.cos(i*.17)});
  for (const point of [...path, ...path.toReversed()]) for (let k = 0; k < banks.length; k++) {
    const place = nearestPlace(k,point);
    if (!place) continue;
    const id = [k,place.i,place.j].join(), now = [place.x, place.z, place.yaw, place.lower];
    if (seen.has(id)) assert.deepEqual(seen.get(id), now);
    seen.set(id, now);
  }
  assert.ok(seen.size > 40);
});

test('reefs keep open water between them, and only one copy of each is ever in sight', () => {
  const all = [];
  every(place => all.push(place));
  assert.ok(all.length > 250);
  for (const [n, a] of all.entries()) for (const b of all.slice(n+1)) {
    const gap = Math.hypot(a.x-b.x, a.z-b.z);
    if (a.k === b.k) assert.ok(gap >= 160);
    if (a.rank === 2 && b.rank === 2) continue;
    assert.ok(gap-a.radius-b.radius >= 17, `${a.k} ${b.k}`);
  }
  for (const place of all) for (const {origin, kind} of channelsNear(-place.z, 80)) {
    if (place.rank === 2) continue;
    for (const rock of walls[kind]) {
      assert.ok(Math.hypot(rock.x-place.x, rock.z-origin-place.z)-rock.radius-place.radius > 6);
    }
  }
});

test('the layout varies: directions, depths and the distances between visits', () => {
  const turns = new Set(), depths = new Set(), gaps = new Set(), kinds = new Set();
  every(place => {
    if (place.rank === 2) return;
    turns.add(Math.floor(place.yaw/Math.PI*4));
    depths.add(Math.round(place.lower));
    assert.ok(place.lower >= 0 && place.lower <= 3.5);
  });
  const visits = channelsNear(3000,3000);
  visits.slice(1).forEach((visit, i) => {
    gaps.add(visit.origin-visits[i].origin);
    kinds.add(visit.kind);
    assert.equal(visit.origin%108, 0);
    assert.ok(visit.origin-visits[i].origin >= 216);
  });
  assert.equal(turns.size, 8);
  assert.ok(depths.size >= 4 && gaps.size >= 3 && kinds.size === 2);
});

test('at least three quarters of the ocean beyond the start is open water', () => {
  let open = 0, all = 0;
  for (let x = -700; x <= 700; x += 11) for (let z = -350; z > -2200; z -= 13) {
    all++;
    // Within about 12 m of a reef still counts as beside it.
    let beside = channelsNear(-z,50).some(() => Math.abs(x-center(-z)) < 35);
    for (let k = 0; !beside && k < banks.length; k++) {
      beside = placesNear(k,{x,z},40).some(place => footprints[k].some(rock => {
        const [rx, rz] = onBank(place, rock.x, rock.z);
        return Math.hypot(rx-x, rz-z) < rock.radius+12;
      }));
    }
    if (!beside) open++;
  }
  assert.ok(open/all > .75 && open/all < .95, String(open/all));
});

test('the wider channel and both sides of its pillar can be swum at either speed', () => {
  const {origin} = nearestChannel(0,1), pillar = walls[1][7+11];
  assert.ok(pillar.x < center(-pillar.z));
  for (const pace of [slowest, fastest]) for (const side of [0,-13]) {
    const body = swimmer(origin+80, 0, 5);
    body.speed = pace;
    let passed = false;
    for (let i = 0; i < 40/step && -body.z < origin+165; i++) {
      const d = -body.z, ahead = d+6, station = ahead-origin;
      const split = station > 112 && station < 150 ? side : 0;
      const aim = Math.atan2(center(ahead)+split-body.x, 6)-body.heading;
      advance(body, Math.max(-1, Math.min(1, aim*2.5)), 0, step);
      for (const rock of walls[1]) assert.ok(Math.hypot(rock.x-body.x, rock.z-origin-body.z) > rock.radius+1.2);
      if (Math.abs(body.z+origin-pillar.z) < 1) passed = side ? body.x < pillar.x : body.x > pillar.x;
    }
    assert.ok(-body.z >= origin+165 && passed, `${pace} ${side}`);
  }
});

test('fish and bubbles still find open water far from the start', () => {
  assert.ok(openWater({x: 0, z: -230, depth: 5}));
  every(place => assert.ok(!openWater({x: place.x, z: place.z, depth: 5})));
});
