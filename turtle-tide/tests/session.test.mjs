import assert from 'node:assert/strict';
import test from 'node:test';
import { away, createSession, thisTab } from '../dive/session.js';

const key = 'turtleTideSession';
const sessionLength = 600_000;
const breakLength = 60_000;

function store(entries = {}) {
  const data = new Map(Object.entries(entries));
  return {
    data,
    getItem: name => data.get(name) ?? null,
    setItem: (name, value) => data.set(name, String(value)),
    removeItem: name => data.delete(name)
  };
}
const fail = () => { throw new Error('Storage blocked'); };
const blocked = {getItem: fail, setItem: fail, removeItem: fail};
function setup(...stores) {
  if (!stores.length) stores = [store()];
  let time = 1_000_000;
  return {
    stores,
    advance: ms => { time += ms; },
    load: () => createSession({ now: () => time, places: stores.map(s => () => s) })
  };
}
const during = (remaining) => ({ remaining, breakRemaining: 0, expired: false, breakComplete: false });
const resting = (breakRemaining) => ({ remaining: 0, breakRemaining, expired: true, breakComplete: !breakRemaining });

test('the first Go starts the clock and replay only resumes it', () => {
  const { stores: [{ data }], advance, load } = setup();
  const session = load();
  assert.equal(session.duration, sessionLength);
  advance(30_000);
  assert.equal(data.size, 0);
  assert.deepEqual(session.status(), during(sessionLength));
  assert.equal(session.start(), true);
  advance(45_000);
  session.pause();
  advance(20_000);
  assert.equal(session.start(), true);
  advance(5_000);
  assert.deepEqual(session.status(), during(sessionLength - 50_000));
});

test('a pause freezes time across reload and repeated pauses', () => {
  const { advance, load } = setup();
  const session = load();
  session.start();
  advance(90_000);
  session.pause();
  advance(20_000);
  session.pause();
  assert.equal(load().status().remaining, sessionLength - 90_000);
});

test('time counts while playing without anything asking for it, and through the break', () => {
  const { advance, load } = setup();
  const session = load();
  session.start();
  advance(sessionLength + 5_000);
  assert.deepEqual(session.status(), resting(55_000));
  advance(55_000);
  assert.deepEqual(session.status(), resting(0));
});

test('a break can’t be skipped, by starting, pausing, closing the page or opening another tab', () => {
  const { advance, load } = setup();
  const session = load();
  session.start();
  advance(sessionLength);
  assert.deepEqual(session.status(), resting(breakLength));
  session.touch();
  assert.deepEqual([session.pause(), session.start(), session.start(true)], [false, false, false]);
  advance(10_000);
  const other = load();
  assert.deepEqual(other.status(), resting(50_000));
  assert.deepEqual([other.pause(), other.start(), other.start(true)], [false, false, false]);
  advance(49_999);
  assert.equal(load().status().expired, true);
  advance(1);
  assert.deepEqual(other.status(), resting(0));
  assert.equal(other.start(), false);
  assert.equal(other.start(true), true);
  assert.deepEqual(other.status(), during(sessionLength));
});

test('opening the page after the break is over starts a new session', () => {
  const { advance, load } = setup();
  const session = load();
  session.start();
  advance(sessionLength);
  session.touch();
  advance(breakLength);
  assert.deepEqual(load().status(), during(sessionLength));
});

test('a page that closes without warning only loses the time since it was last noted', () => {
  const { advance, load } = setup();
  const session = load();
  session.start();
  advance(200_000);
  session.touch();
  advance(3_000);
  assert.equal(load().status().remaining, sessionLength - 200_000);
  advance(500_000);
  assert.deepEqual(load().status(), during(sessionLength - 200_000));
});

test('a long rest starts a new session, and a short one never does', () => {
  for (const reload of [true, false]) {
    const { advance, load } = setup();
    let session = load();
    session.start();
    advance(590_000);
    session.pause();
    advance(away - 1);
    if (reload) session = load();
    assert.equal(session.status().remaining, 10_000);
    advance(1);
    if (reload) session = load();
    assert.equal(session.status().remaining, sessionLength);
  }
});

test('a clock that is put back never blocks play or makes a break longer', () => {
  const { advance, load } = setup();
  const session = load();
  session.start();
  advance(100_000);
  session.pause();
  advance(-500_000);
  assert.equal(load().status().remaining, sessionLength - 100_000);
  session.start();
  advance(500_000);
  session.touch();
  advance(-400_000);
  const other = load();
  assert.equal(other.status().breakRemaining, breakLength);
  advance(breakLength);
  assert.equal(other.status().breakComplete, true);
});

test('damaged timing starts normally', () => {
  for (const text of ['', '{', 'null', '7', '[]', '{"used":-1,"at":5}', '{"used":"5","at":5}', '{"used":5}', '{"used":1e999,"at":1}']) {
    const { load } = setup(store({ [key]: text }));
    const session = load();
    assert.deepEqual(session.status(), during(sessionLength), text);
    assert.equal(session.start(), true);
  }
});

test('with storage blocked or full the game plays, and still has its break', () => {
  for (const place of [blocked, { ...store(), setItem: fail }]) {
    const { advance, load } = setup(place);
    const session = load();
    assert.equal(session.start(), true);
    advance(sessionLength);
    assert.equal(session.status().expired, true);
    session.touch();
    session.read();
    assert.equal(session.start(), false);
    advance(breakLength);
    assert.equal(session.start(true), true);
  }
});

test('when the first storage fills up the second takes over, and an old time is never read', () => {
  const first = store(), second = store(), { advance, load } = setup(first, second);
  const session = load();
  session.start();
  advance(100_000);
  session.touch();
  const { setItem } = first;
  first.setItem = fail;
  advance(100_000);
  session.pause();
  assert.equal(load().status().remaining, sessionLength - 200_000);
  first.setItem = setItem;
  session.start();
  session.pause();
  assert.ok(first.data.has(key) && !second.data.has(key));
});

test('Turtle Tide timing is independent of Meadow Hop', () => {
  const otherGame = { meadowHopSessionStart: '100000', meadowHopSessionPausedAt: '120000', meadowHopSessionPausedMs: '0' };
  const { stores: [{ data }], load } = setup(store(otherGame));
  const session = load();
  assert.equal(session.status().remaining, sessionLength);
  assert.equal(session.start(), true);
  assert.equal(session.pause(), true);
  for (const [name, value] of Object.entries(otherGame)) assert.equal(data.get(name), value);
});

test('a finished break doesn’t come back when the page is looked at again before playing', () => {
  const { advance, load } = setup();
  const session = load();
  session.start();
  advance(sessionLength);
  session.touch();
  advance(breakLength);
  const later = load();
  later.read();
  assert.deepEqual(later.status(), during(sessionLength));
});

test('a link for trying something and the ordinary game never share their time', t => {
  const was = ['localStorage', 'sessionStorage'].map(name => [name, Object.getOwnPropertyDescriptor(globalThis, name)]);
  t.after(() => was.forEach(([name, old]) => old ? Object.defineProperty(globalThis, name, old) : delete globalThis[name]));
  for (const full of [false, true]) {
    for (const [name] of was) Object.defineProperty(globalThis, name, {value: store(), configurable: true});
    if (full) localStorage.setItem = fail;
    let time = 1_000_000;
    const now = () => time, trial = createSession({now, places: thisTab});
    trial.start();
    time += sessionLength;
    trial.touch();
    const game = createSession({now});
    assert.equal(game.start(), true);
    game.pause();
    assert.equal(createSession({now, places: thisTab}).status().expired, true);
  }
});
