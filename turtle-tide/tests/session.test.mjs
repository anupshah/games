import assert from 'node:assert/strict';
import test from 'node:test';
import { createSession } from '../session.js';

const sessionKey = 'turtleTideSessionStart';
const pausedAtKey = 'turtleTideSessionPausedAt';
const pausedMsKey = 'turtleTideSessionPausedMs';
const sessionLength = 600_000;
const breakLength = 60_000;

function setup(entries = {}) {
  let time = 1_000_000;
  const data = new Map(Object.entries(entries));
  const storage = {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: key => data.delete(key)
  };
  return {
    data,
    storage,
    advance: ms => { time += ms; },
    load: () => createSession({ now: () => time, storage })
  };
}

test('the first Go starts the clock and replay only resumes it', () => {
  const { data, advance, load } = setup();
  const session = load();
  assert.equal(session.duration, sessionLength);
  advance(30_000);
  assert.equal(data.has(sessionKey), false);
  assert.equal(session.status().remaining, sessionLength);
  assert.equal(session.start(), true);
  const started = data.get(sessionKey);

  advance(45_000);
  session.pause();
  advance(20_000);
  assert.equal(session.start(), true);
  assert.equal(session.status().remaining, sessionLength - 45_000);
  assert.equal(data.get(sessionKey), started);
  assert.equal(data.get(pausedMsKey), '20000');
  assert.equal(data.has(pausedAtKey), false);
});

test('reload retains an active countdown written by the previous game', () => {
  const { advance, load } = setup({
    [sessionKey]: '950000',
    [pausedMsKey]: '5000'
  });
  advance(10_000);
  const session = load();
  assert.equal(session.status().remaining, sessionLength - 55_000);
  assert.equal(session.start(), true);
  assert.equal(session.status().remaining, sessionLength - 55_000);
});

test('explicit pause freezes time across reload and repeated pause calls', () => {
  const { advance, load } = setup();
  const session = load();
  session.start();
  advance(5_000);
  assert.equal(session.pause(), true);
  advance(50_000);
  assert.equal(session.pause(), true);
  const reloaded = load();
  advance(1_000);
  assert.equal(reloaded.status().remaining, sessionLength - 5_000);
  assert.equal(reloaded.start(), true);
  advance(1_000);
  assert.equal(reloaded.status().remaining, sessionLength - 6_000);
});

test('wall time while playing counts without any foreground timer ticks', () => {
  const { advance, load } = setup();
  const session = load();
  session.start();
  advance(90_000);
  assert.equal(session.status().remaining, sessionLength - 90_000);
  advance(sessionLength - 90_000 + 5_000);
  assert.deepEqual(session.status(), {
    remaining: 0, breakRemaining: 55_000, expired: true, breakComplete: false, available: true
  });
});

test('expiry starts the break at the pause-adjusted deadline', () => {
  const { advance, load } = setup();
  const session = load();
  session.start();
  advance(sessionLength - 1);
  session.pause();
  advance(5_000);
  session.start();
  assert.equal(session.status().remaining, 1);
  advance(1);
  assert.deepEqual(session.status(), {
    remaining: 0, breakRemaining: breakLength, expired: true, breakComplete: false, available: true
  });
  assert.equal(session.pause(), false);
  assert.equal(session.start(), false);
  assert.equal(session.start(true), false);
  advance(10_000);
  assert.equal(load().status().breakRemaining, 50_000);
});

test('only an explicit start after a complete break resets the session', () => {
  const { data, advance, load } = setup();
  const session = load();
  assert.equal(session.start(true), false);
  session.start();
  const started = data.get(sessionKey);
  advance(15_000);
  session.pause();
  advance(50_000);
  session.start();
  advance(sessionLength + breakLength - 15_000);

  const reloaded = load();
  assert.deepEqual(reloaded.status(), {
    remaining: 0, breakRemaining: 0, expired: true, breakComplete: true, available: true
  });
  assert.equal(reloaded.start(), false);
  assert.equal(data.get(sessionKey), started);
  assert.equal(reloaded.start(true), true);
  assert.equal(reloaded.status().remaining, sessionLength);
  assert.equal(reloaded.status().expired, false);
  assert.notEqual(data.get(sessionKey), started);
  assert.equal(load().status().remaining, sessionLength);
});

test('corrupt or inconsistent stored timing blocks play without resetting it', () => {
  for (const entries of [
    { [sessionKey]: 'NaN' },
    { [sessionKey]: '' },
    { [sessionKey]: '1000001' },
    { [sessionKey]: '900000', [pausedAtKey]: '850000' },
    { [sessionKey]: '900000', [pausedAtKey]: '1000001' },
    { [sessionKey]: '900000', [pausedMsKey]: '200000' },
    { [sessionKey]: '900000', [pausedMsKey]: '-1' },
    { [sessionKey]: '100000', [pausedAtKey]: '700000' },
    { [pausedAtKey]: '950000' }
  ]) {
    const { data, load } = setup(entries);
    const session = load();
    assert.equal(session.status().available, false, JSON.stringify(entries));
    assert.equal(session.start(), false);
    assert.equal(session.start(true), false);
    assert.deepEqual(Object.fromEntries(data), entries);
  }
});

test('session storage read or write failure blocks play', () => {
  const fail = () => { throw new Error('Storage blocked'); };
  const blockedRead = createSession({ storage: { getItem: fail } });
  assert.equal(blockedRead.status().available, false);
  assert.equal(blockedRead.start(), false);

  const fresh = setup();
  fresh.storage.setItem = fail;
  const blockedWrite = fresh.load();
  assert.equal(blockedWrite.start(), false);
  assert.equal(blockedWrite.status().available, false);

  const running = setup();
  const blockedPause = running.load();
  assert.equal(blockedPause.start(), true);
  running.storage.setItem = fail;
  assert.equal(blockedPause.pause(), false);
  assert.equal(blockedPause.status().available, false);
});

test('failed resume persistence cannot grant extra time after reload', () => {
  const { advance, load, storage } = setup();
  const session = load();
  session.start();
  advance(10_000);
  session.pause();
  advance(20_000);

  const setItem = storage.setItem;
  storage.setItem = () => { throw new Error('Storage blocked'); };
  assert.equal(session.start(), false);
  assert.equal(session.status().available, false);
  storage.setItem = setItem;
  assert.ok(load().status().remaining <= sessionLength - 10_000);
});

test('a pause removal failure cannot credit its time twice on retry', () => {
  const { advance, load, storage } = setup();
  const session = load();
  session.start();
  advance(50_000);
  session.pause();
  advance(20_000);

  const removeItem = storage.removeItem;
  storage.removeItem = () => { throw new Error('Storage blocked'); };
  assert.equal(session.start(), false);
  storage.removeItem = removeItem;
  const reloaded = load();
  assert.equal(reloaded.start(), true);
  assert.equal(reloaded.status().remaining, sessionLength - 50_000);
});

test('Turtle Tide timing is independent of Meadow Hop', () => {
  const otherGame = {
    meadowHopSessionStart: '100000',
    meadowHopSessionPausedAt: '120000',
    meadowHopSessionPausedMs: '0'
  };
  const { data, load } = setup(otherGame);
  const session = load();
  assert.equal(session.status().remaining, sessionLength);
  assert.equal(session.start(), true);
  assert.equal(session.pause(), true);
  for (const [key, value] of Object.entries(otherGame)) {
    assert.equal(data.get(key), value);
  }
});
