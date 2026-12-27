import assert from 'node:assert/strict';
import test from 'node:test';
import { Leap, leaping, shellHeight, shove, wave } from '../life/leap.js';
import { advance, cameraRise, deepest, from, step, swimmer, turnRate } from '../turtle/swim.js';

const start = values => Object.assign(swimmer(), {x: -220, z: -580, depth: 3, heading: 2, yaw: 2, speed: 4.3}, values);
function run(leap, body, seconds, values = {}, each = () => {}) {
  const heard = [];
  for (let t = 0; t < seconds; t += step) {
    advance(body, 0, 0, step);
    leap.advance(body, {quiet: true, air: 80, narrow: 1, ...values}, event => heard.push(event));
    each(leap.members[0]);
  }
  return heard;
}

// How far the turtle is from the line through the middle of the whale, from its nose to its tail.
function gap(m, body) {
  let least = Infinity;
  const long = leaping.nose*leaping.scale;
  for (let a = -long; a <= long; a += .5) {
    const p = {x: m.x+Math.sin(m.yaw)*Math.cos(m.pitch)*a, z: m.z-Math.cos(m.yaw)*Math.cos(m.pitch)*a, depth: m.depth-Math.sin(m.pitch)*a};
    least = Math.min(least, from(body, p).away);
  }
  return least;
}

test('it comes up well ahead, leaves the water once, falls back with a splash and swims off without touching the turtle', () => {
  for (const speed of [3.4, 4.3]) for (let seed = 1; seed <= 6; seed++) {
    const leap = new Leap(seed, true), body = start({speed});
    let top = Infinity, near = Infinity, at = null, landed = null;
    const heard = run(leap, body, 14, {}, m => {
      if (!m) return;
      if (m.depth < top) [top, at] = [m.depth, from(body, m)];
      if (m.clear > .02) near = Math.min(near, gap(m, body));
      if (m.back) landed ??= from(body, m);
      assert.ok(m.depth < 24 && Number.isFinite(m.pitch+m.roll+m.yaw));
    });
    assert.deepEqual(heard.slice(0, 4), ['breach', 'breath', 'splash', 'wave']);
    assert.ok(Math.abs(top+leaping.high) < .1, top);
    assert.ok(near > 6.2, String(near));
    assert.ok(at.ahead > 13 && Math.abs(at.side) < .35*at.ahead, JSON.stringify(at));
    // When it's tried, it always lands as near as it ever does, in the middle of the view.
    assert.ok(Math.abs(landed.ahead-leaping.meets.upright[0]) < 1 && Math.abs(landed.side) < 2, JSON.stringify(landed));
  }
});

test('on a wide screen most of the whale stays below the top row, with the view tipped up to watch it', () => {
  for (let seed = 1; seed <= 6; seed++) {
    const leap = new Leap(seed, true), body = start({depth: 2});
    let top = 0;
    run(leap, body, 14, {narrow: 0}, m => {
      if (m && m.depth < 0) top = Math.max(top, Math.atan((leaping.nose*m.scale*Math.abs(Math.sin(m.pitch))-m.depth+.8)/from(body, m).ahead)-leap.look);
    });
    assert.ok(top > .05 && top < .24, String(top));
  }
});

test('it moves smoothly, with no jump from one step to the next', () => {
  const leap = new Leap(2, true), body = start();
  let last = null;
  run(leap, body, 14, {}, m => {
    if (m && last) {
      assert.ok(Math.abs(m.depth-last.depth) < 10*step, `${last.depth} ${m.depth}`);
      assert.ok(Math.abs(m.pitch-last.pitch) < 3*step && Math.abs(m.roll-last.roll) < 3*step);
    }
    last = m && {...m};
  });
});

test('it comes a few times at most, and waits for quiet, air, open sea and a turtle near the surface', () => {
  let first = Infinity, count = 0;
  for (let seed = 1; seed <= 4; seed++) {
    const leap = new Leap(seed), body = start();
    let since = 0;
    for (let t = 0; t < 600; t += step) {
      leap.advance(body, {quiet: true, air: 80, narrow: 1});
      if (leap.leaps && !since) since = t;
    }
    first = Math.min(first, since);
    count += leap.leaps;
  }
  assert.ok(first >= leaping.first[0] && count <= 16, `${first} ${count}`);
  for (const [values, place] of [[{quiet: false}], [{turn: false}], [{air: 40}], [{}, {depth: 12}], [{}, {x: 0, z: -20, depth: 1.5, heading: 0, yaw: 0}]]) {
    const leap = new Leap(3, true), body = start(place);
    for (let t = 0; t < 20; t += step) leap.advance(body, {quiet: true, air: 80, narrow: 1, ...values});
    assert.equal(leap.leaps, 0);
  }
});

test('with reduced motion only its back comes up', () => {
  const leap = new Leap(1, true), body = start();
  let top = Infinity, turned = 0;
  run(leap, body, 14, {calm: true}, m => { if (m) [top, turned] = [Math.min(top, m.depth), Math.max(turned, Math.abs(m.roll))]; });
  assert.ok(top > .5 && turned < .05, `${top} ${turned}`);
});

test('its body never reaches a turtle that swims after it, speeds up or dives', () => {
  for (const narrow of [0, 1]) for (const dives of [0, 1]) for (let seed = 1; seed <= 8; seed++) {
    const leap = new Leap(seed, true), body = start({speed: 3.4});
    let near = Infinity;
    for (let t = 0; t < 14; t += step) {
      const [m] = leap.members;
      if (m) body.speed = Math.min(5, body.speed+step);
      advance(body, m ? Math.max(-1, Math.min(1, from(body, m).side/3)) : 0, m?.back ? dives : 0, step);
      leap.advance(body, {quiet: true, narrow});
      if (leap.members[0]?.clear > .02) near = Math.min(near, gap(leap.members[0], body));
    }
    // Its longest fin is about 6 m.
    assert.ok(leap.leaps && near > 6, `${narrow} ${dives} ${seed} ${near}`);
  }
});

// A leap that has just landed this far straight ahead of a turtle that stays where it is, and what its wave does.
function land(far, values = {}, each = () => {}, seed = 1) {
  const leap = new Leap(seed, true), body = start({speed: 0});
  let t = 0, landed = null, hit = null, over = 0, last = 0;
  for (; t < 24; t += step) {
    const [m] = leap.members;
    if (m && !m.back) Object.assign(m, {x: body.x+far*Math.sin(body.heading), z: body.z-far*Math.cos(body.heading)});
    const was = {...body};
    leap.advance(body, {quiet: true, narrow: 1, ...values}, (event, w) => {
      if (event === 'splash') landed = t;
      if (event === 'wave') hit = {after: t-landed, strong: w.strong};
    });
    if (landed !== null) {
      each(body, was, leap);
      const by = leap.lean-last;
      over += Math.abs(by) > 3 ? 0 : by;
      if (landed !== null && !leap.busy) break;
    }
    last = leap.lean;
  }
  return {hit, over: Math.abs(over), leap, body};
}

test('the wave takes longer to get further, and is stronger the nearer the turtle is', () => {
  const hits = [12, 18, 24, 32].map(far => land(far).hit);
  hits.forEach((hit, i) => {
    assert.ok(hit.after > .5 && hit.after < 3, hit.after);
    if (i) assert.ok(hit.after > hits[i-1].after+.3 && hit.strong < hits[i-1].strong, JSON.stringify(hits));
  });
  assert.equal(land(wave.strong[1]+4).hit, null);
});

test('close up it rolls the turtle right over once, further off it only rocks it, and it always ends upright', () => {
  for (let seed = 1; seed <= 6; seed++) {
    const near = land(14, {}, () => {}, seed), far = land(30, {}, () => {}, seed);
    assert.ok(Math.abs(near.over-2*Math.PI) < .1, near.over);
    let most = 0;
    land(30, {}, (body, was, leap) => { most = Math.max(most, Math.abs(leap.lean)); }, seed);
    assert.ok(far.over < .1 && most > .05 && most < 1.2, `${far.over} ${most}`);
    for (const {leap} of [near, far]) assert.deepEqual([leap.lean, leap.rush, leap.busy], [0, 0, false]);
  }
});

test('the wave throws the turtle away from the whale, and never up out of the water or down while it climbs', () => {
  let pushed = 0;
  land(14, {}, (body, was) => { pushed = Math.max(pushed, from({...body, heading: 2}, {...start(), depth: 3}).ahead); });
  assert.ok(pushed > 2 && pushed < 6, pushed);
  for (const values of [{up: true}, {low: true}, {breathing: true}]) land(14, values, (body, was) => {
    assert.ok(body.depth <= was.depth, JSON.stringify(values));
    assert.ok(body.depth >= .5 && body.depth <= deepest(body), body.depth);
  });
});

test('with little oxygen the wave is hardly felt, and never rolls the turtle', () => {
  let most = 0;
  land(14, {low: true}, (body, was, leap) => { most = Math.max(most, Math.abs(leap.lean)); });
  assert.ok(most < .8, most);
});

test('steering works through the whole of the wave', () => {
  // It swings the nose more slowly than the turtle turns, so the player can always turn against it.
  land(14, {}, (body, was) => assert.ok(Math.abs(body.heading-was.heading) < .6*turnRate*step));
});

test('the push starts fast, dies away and draws back a little', () => {
  assert.equal(shove(0), 0);
  assert.ok(Math.abs(shove(wave.hits)-1) < 1e-9);
  assert.ok(shove(1.5*wave.lasts) < -.2 && Math.abs(shove(3*wave.lasts)) < 1e-9);
});

test('with reduced motion there is no splash and no wave', () => {
  const leap = new Leap(1, true), body = start(), heard = run(leap, body, 14, {calm: true}, () => assert.deepEqual([leap.lean, leap.rush], [0, 0]));
  assert.deepEqual(heard.filter((event, i) => heard.indexOf(event) === i), ['breath']);
});

test('well over half of it comes out of the water, and the foam round it keeps to where it goes through the surface', () => {
  for (const narrow of [0, 1]) {
    const leap = new Leap(1, true), body = start(), long = leaping.nose*leaping.scale;
    let most = 0, looked = 0;
    run(leap, body, 14, {narrow}, m => {
      looked = Math.max(looked, leap.look);
      if (!m) return assert.equal(leap.crossing, null);
      if (!m.back && m.depth < 0) most = Math.max(most, Math.min(1, .5-m.depth/Math.sin(Math.abs(m.pitch))/(2*long)));
      if (leap.crossing) assert.ok(Math.hypot(leap.crossing.x-m.x, leap.crossing.z-m.z) <= long);
    });
    assert.ok(most > .75, `${narrow} ${most}`);
    assert.ok(looked > .1 && leap.look < .01, `${looked} ${leap.look}`);
  }
});

test('the mirror opens before the nose comes through and stays broken until the whale falls back', () => {
  for (const narrow of [0, 1]) for (const calm of [false, true]) {
    const leap = new Leap(1, true);
    let before = false, aloft = 0, closed = false;
    run(leap, start(), 14, {narrow, calm}, m => {
      if (calm) assert.equal(leap.focus, 0);
      if (!m?.shown) return;
      if (calm) return assert.equal(m.breach, 0);
      if (!m.up && m.breach > 0) before = true;
      if (m.up && !m.back) assert.ok(m.breach > .4);
      if (m.depth < -1) {
        assert.equal(m.breach, 1);
        aloft += step;
      }
      if (m.back && m.breach === 0) closed = true;
    });
    if (!calm) assert.ok(before && aloft > 1.9 && closed);
  }
});

test('the surface rolls from two fixed points and the music dips over the landing only', () => {
  for (const calm of [false, true]) {
    const leap = new Leap(1, true);
    let up, down, before = 0, after = 0;
    run(leap, start(), 14, {calm}, m => {
      if (!m) return;
      for (const wave of [m.swell, m.crash]) if (wave) {
        const point = [wave.x, wave.z];
        assert.deepEqual(point, wave === m.swell ? up ??= point : down ??= point);
      }
      if (m.landing) {
        if (m.back) after += step;
        else before += step;
      }
    });
    if (calm) assert.deepEqual([up, down, before, after], [undefined, undefined, 0, 0]);
    else {
      assert.ok(up && down && Math.hypot(up[0]-down[0], up[1]-down[1]) > 1);
      assert.ok(before > .7 && before < 1 && after > 1 && after < 1.5);
    }
  }
});

test('the lens rises for the leap and dips back under after impact, with no lift for reduced motion', () => {
  for (const narrow of [0, 1]) for (const calm of [false, true]) {
    const leap = new Leap(1, true), body = start({depth: 5});
    let last = 0, highest = 0;
    run(leap, body, 14, {narrow, calm}, m => {
      const lift = m?.surface ?? 0;
      assert.ok(Math.abs(lift-last) < 2*step);
      if (!calm && m?.up && !m.back) assert.equal(lift, 1);
      highest = Math.max(highest, lift);
      last = lift;
    });
    assert.equal(highest, calm ? 0 : 1);
    assert.equal(last, 0);
  }
});

test('the shell stays below the split view and follows a dive smoothly', () => {
  const eye = cameraRise(0, 0, 0);
  for (const surface of [0, .25, .5, .75, 1]) {
    let last = Infinity;
    for (let i = 10; i >= -300; i--) {
      const y = i/100, shown = shellHeight(y, surface);
      if (surface === 1) assert.ok(shown + .25 < eye); // Allow for the dome of the shell.
      if (!surface || y <= -2) assert.equal(shown, y);
      assert.ok(shown <= last && (last === Infinity || last-shown < .011));
      last = shown;
    }
  }
});

test('turning away from a breach returns the camera to the turtle', () => {
  const leap = new Leap(1, true), body = start();
  let watched = false, away = false;
  run(leap, body, 14, {}, m => {
    if (!m || m.back) return;
    if (m.surface === 1) watched = true;
    if (watched) body.heading += step;
    if (watched && m.surface === 0) away = true;
  });
  assert.ok(watched && away);
});
