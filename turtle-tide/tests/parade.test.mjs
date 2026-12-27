import assert from 'node:assert/strict';
import test from 'node:test';
import { Parade, parading, words } from '../life/parade.js';
import { Pod } from '../life/pod.js';
import { Turtles } from '../life/turtles.js';
import { advance, bottom, from, step, swimmer } from '../turtle/swim.js';

const open = {x: -220, z: -580, depth: 5};
// Swims straight on and calls `each` after every step, until it returns false or the time is up.
function swim({at = open, long = 60, now = () => ({}), each = () => {}}) {
  const body = Object.assign(swimmer(), at, {speed: 4.2}), parade = new Parade(1), pod = new Pod(1), mates = new Turtles(1), heard = [];
  for (let t = 0; t < long; t += step) {
    advance(body, 0, 0, step);
    const {urgent = false, ...rest} = now(parade, t);
    parade.advance(body, pod, mates, {due: !heard.includes('seen'), quiet: true, urgent, ...rest}, event => heard.push(event));
    for (const group of [pod, mates]) group.advance(body, {quiet: false, urgent, air: 90});
    if (each({parade, pod, mates, body, t}) === false) break;
  }
  return {parade, pod, mates, heard};
}

test('whales, dolphins and turtles swim along for half a minute, then all of them go', () => {
  let together = 0, looked = false;
  const said = new Set();
  const {parade, pod, heard} = swim({each({parade, pod, mates, body}) {
    said.add(parade.words);
    if (parade.state === 'together') together += step;
    for (const m of parade.whales) assert.ok(m.depth < bottom(m.x, m.z) || from(body, m).away > 60, 'a whale is in a reef or the sand');
    if (!looked && parade.state === 'together' && parade.age > 12) {
      looked = true;
      const [first, , second] = parade.whales.map(m => from(body, m));
      assert.ok(first.side * second.side < 0 && first.ahead > 5 && second.ahead > 5, 'one big whale on each side');
      assert.ok(pod.members.length >= 6 && pod.members.every(m => m.distance < 25));
      assert.ok(mates.members.length >= 3 && mates.members.every(m => m.distance < 20));
    }
    return parade.state || !looked;
  }});
  assert.ok(looked && Math.abs(together - parading.lasts) < .1, `${together}`);
  assert.deepEqual(heard, ['start', 'seen']);
  assert.deepEqual([...said], [...words.first.start, '', words.follow]);
  assert.ok(!parade.whales.length && !pod.busy);
});

test('little oxygen sends them all away at once, and a parade cut short comes again', () => {
  let stopped;
  const {heard} = swim({now: parade => {
    if (!stopped && parade.state === 'together' && parade.age > 2) stopped = true;
    else if (stopped === true) stopped = 'done';
    return {urgent: stopped === true};
  }, each({parade, pod, mates}) {
    if (stopped === true) assert.ok(![parade, pod, mates].some(a => a.busy));
  }});
  assert.deepEqual(heard, ['start', 'start', 'seen']);
});

test('it waits for a quiet moment with enough oxygen, and says where to go when there’s no room', () => {
  assert.deepEqual(swim({long: 3, now: () => ({quiet: false})}).heard, []);
  assert.deepEqual(swim({long: 3, now: () => ({air: parading.air - 1})}).heard, []);
  const said = new Set();
  let held;
  const {heard} = swim({at: {x: 0, z: -8, depth: 1.5}, long: 50, each({parade, body}) {
    Object.assign(body, {x: 0, z: -8});
    said.add(parade.words);
    held = parade.waiting;
  }});
  assert.deepEqual([...said], ['', words.first.deeper]);
  assert.deepEqual([heard, held], [[], false], 'everything else can go on without it');
});
