import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { befriending, Hints, Invitation, least, ranks } from '../dive/hints.js';
import { words } from '../life/jelly-wall.js';
import { reading, timing } from '../screen/reading.js';

const long = 'one two three four five six seven eight nine', enough = timing.arrive+reading(long);

test('one line shows at a time, the most important first', () => {
  const hints = new Hints();
  hints.say('guide', long);
  hints.advance(.1);
  assert.deepEqual([hints.text, hints.from], [long, 'guide']);
  hints.say('danger', 'Jellyfish');
  hints.advance(.1);
  assert.deepEqual([hints.text, hints.from, hints.age], ['Jellyfish', 'danger', 0]);
  hints.say('treat', 'Boost');
  hints.advance(timing.arrive+timing.least+.1);
  assert.equal(hints.text, 'Jellyfish');
  hints.say('danger', '');
  hints.advance(.1);
  assert.equal(hints.text, 'Boost');
});

test('the words for a great white that’s about to bite come at once, over any others, and go with it', () => {
  const hints = new Hints();
  hints.say('danger', long);
  hints.advance(.1);
  hints.say('bite', 'Watch out!');
  hints.advance(.1);
  assert.deepEqual([hints.text, hints.from], ['Watch out!', 'bite']);
  hints.say('danger', '');
  hints.say('bite', '');
  hints.advance(.1);
  assert.equal(hints.text, '');
});

test('the words for a wall of jellyfish come after a danger, and before a race', () => {
  const hints = new Hints();
  hints.say('treat', 'Boost');
  hints.say('wall', words);
  hints.advance(.1);
  assert.equal(hints.text, words);
  hints.say('danger', 'Shark');
  hints.advance(timing.arrive+timing.least+.1);
  assert.equal(hints.text, 'Shark');
});

test('the divers\' question comes before the lesson, and after a race or a danger', () => {
  const hints = new Hints();
  hints.say('guide', 'Fish');
  hints.say('friend', 'Humans');
  hints.advance(.1);
  assert.equal(hints.text, 'Humans');
  hints.say('danger', 'Shark');
  hints.advance(.1);
  assert.equal(hints.text, 'Shark');
});

test('a line stays until there has been time to read it, unless something more important or urgent comes', () => {
  const hints = new Hints();
  for (const next of ['', 'treat']) {
    if (next) hints.say('danger', long);
    else hints.say('guide', long);
    hints.advance(.1);
    hints.say('danger', '');
    hints.say('guide', '');
    if (next) hints.say(next, 'Boost');
    hints.advance(enough-.1);
    assert.equal(hints.text, long);
    hints.advance(.2);
    assert.equal(hints.text, next && 'Boost');
  }
  hints.say('treat', '');
  hints.advance(5);
  hints.say('guide', long);
  hints.advance(.1);
  hints.advance(.01, true);
  assert.deepEqual([hints.text, hints.from], ['', '']);
  // It comes back once the warning is over, and starts by the turtle again.
  hints.advance(.01);
  assert.deepEqual([hints.text, hints.age], [long, 0]);
});

test('the words about a whale go as soon as they’re out of date, and come between the lesson and the divers', () => {
  const hints = new Hints();
  hints.say('guide', 'Fish');
  hints.say('whale', long);
  hints.advance(.1);
  assert.equal(hints.text, long);
  hints.say('friend', 'Humans');
  hints.advance(.1);
  assert.equal(hints.text, 'Humans');
  hints.say('friend', '');
  hints.advance(5);
  assert.equal(hints.text, long);
  hints.say('whale', '');
  hints.advance(.01);
  assert.equal(hints.text, 'Fish');
});

test('the same speaker can say something new sooner, because its old words are out of date', () => {
  const hints = new Hints();
  hints.say('treat', long);
  hints.advance(.1);
  hints.say('treat', 'Boost');
  hints.advance(least-.1);
  assert.equal(hints.text, long);
  hints.advance(.2);
  assert.deepEqual([hints.text, hints.age], ['Boost', 0]);
});

// A camera 3 m behind the turtle, and just enough of a page.
registerHooks({resolve: (name, context, next) => name !== 'three' ? next(name, context) : {shortCircuit: true, url: 'data:text/javascript,'+encodeURIComponent(`
  export class Vector3 { set(x,y,z) { return Object.assign(this,{x,y,z}); } applyMatrix4(move) { return this.set(...move(this)); } }`)}});
const {arrow} = await import('../screen/arrow.js');
function bubble(width = 390, height = 844) {
  const element = {style: {}, dataset: {}, clientWidth: 56}, box = bottom => ({getBoundingClientRect: () => ({bottom})});
  globalThis.document = {getElementById: id => id === 'guide' ? element : {style: {}, ...box(150)}, querySelector: () => box(98)};
  Object.assign(globalThis, {innerWidth: width, innerHeight: height});
  const draw = arrow({matrixWorldInverse: ({x, y, z}) => [x, y-.6, z-3], projectionMatrix: {elements: [0, 0, 0, 0, 0, 1.2]}});
  const swim = {x: 0, z: 0, yaw: 0, pitch: 0};
  // The middle of the bubble, and how much smaller than usual it is.
  const run = (way, fish = [], seconds = .5, clear = true, target, group) => {
    for (let i = 0; i < seconds*60; i++) draw(way, clear, swim, 0, fish, 0, 1/60, target, group);
    const [x, y] = element.style.translate.split(' ').map(v => parseFloat(v)+28);
    return {alpha: Number(element.style.opacity), way: element.dataset.way, x, y,
      small: Number(/scale\((.+)\)/.exec(element.style.transform)?.[1] ?? 1)};
  };
  return run;
}
// `at` makes a fish that keeps still, beside the turtle or anywhere else.
const still = (x, y = 0, z = 0) => ({id: [x, y, z].join(), x, z, depth: -y, phase: 0, at: () => ({x, y, z})});
const beside = side => still(side*1.4);
// Where the camera above shows a fish, and how big it is there.
const seen = ({at}, width, height) => {
  const {x, y, z} = at(), scale = 1.2*height/2/(3-z);
  return {x: width/2+x*scale, y: height/2-(y-.6)*scale, size: .36*scale};
};

test('an up or down arrow shows with fish on both sides, and moves to a clear side when there is one', () => {
  const run = bubble();
  assert.ok(run('right').x > 195);
  assert.equal(run('up', [beside(1), beside(-1)], 3).alpha, 1);
  assert.ok(run('up', [beside(1)], 2).x < 195);
  assert.equal(run('up', [beside(-1)], .5).alpha, 1);
  assert.ok(run('up', [beside(-1)], 2).x > 195);
});

test('a left arrow stays on the left and a right arrow on the right, whatever is behind it', () => {
  for (const [width, height] of [[390, 844], [844, 390]]) {
    const run = bubble(width, height), middle = width/2;
    for (const way of ['left', 'right', 'left', 'down', 'right', 'up', 'left']) {
      const side = way === 'left' ? -1 : 1, crowd = [beside(side), still(side*1.4, 1, -1), still(side*1.2, -.7, -2)];
      for (let i = 0; i < 90; i++) {
        const at = run(way, crowd, 1/60);
        if (at.alpha && at.way === 'left') assert.ok(at.x < middle);
        if (at.alpha && at.way === 'right') assert.ok(at.x > middle);
      }
      if (['left', 'right'].includes(way)) assert.deepEqual([run(way, crowd).way, run(way, crowd).alpha], [way, 1]);
    }
  }
});

test('it slides or shrinks to keep clear of the fish it points to, and only small fish can be behind it', () => {
  for (const [width, height] of [[390, 844], [844, 390]]) for (const way of ['left', 'right']) {
    const side = way === 'left' ? -1 : 1, run = bubble(width, height), rest = run(way);
    assert.equal(rest.small, 1);
    for (const target of [still(side*1.4), still(side*1.6, .4), still(side*1.3, -.5), still(side*3, 0, -4)]) {
      const at = run(way, [target], 1, true, target), fish = seen(target, width, height);
      assert.equal(at.alpha, 1);
      assert.ok(Math.hypot(at.x-fish.x, at.y-fish.y) > fish.size+28*1.36*at.small, target.id);
      assert.ok(side*(at.x-width/2) > 0);
    }
    const rainbow = {...still(side*1.4, .2, -1), radius: 1.6}, by = run(way, [rainbow], 1, true, rainbow), middle = seen(rainbow, width, height);
    assert.ok(Math.hypot(by.x-middle.x, by.y-middle.y) > Math.hypot(rest.x-middle.x, rest.y-middle.y) || by.small < 1);
    // A big fish moves it, but a small one far away behind it doesn't.
    assert.ok(Math.abs(run(way, [beside(side)], 1).y-rest.y) > 28);
    const scale = 1.2*height/2/33, far = still((rest.x-width/2)/scale, (height/2-rest.y)/scale+.6, -30);
    assert.ok(Math.abs(run(way, [far], 1).y-rest.y) < 1);
  }
});

test('it keeps clear of an animal that is still far away', () => {
  const run = bubble(844, 390), rest = run('left'), scale = 1.2*195/33;
  const jellyfish = {x: (rest.x-422)/scale, z: -30, depth: -((195-rest.y)/scale+.6), yaw: 0, pitch: 0};
  const at = run('left', [], 1, true, undefined, {kind: 'jellyfish', members: [jellyfish]});
  assert.ok(at.x < 422 && Math.abs(at.y-rest.y) > 28*1.36);
});

test('it shrinks at once when its fish swims behind it, then grows back', () => {
  const run = bubble(), rest = run('left'), scale = 1.2*422/3;
  const target = still((rest.x-195)/scale, (422-rest.y)/scale+.6);
  assert.ok(run('left', [target], .1, true, target).small < .8);
  const at = run('left', [target], 2, true, target);
  assert.ok(at.small > .95 && at.x < 195);
});

test('it turns at once, fades away, and goes at once for a warning', () => {
  const run = bubble();
  run('left');
  assert.deepEqual([run('down', [], .02).way, run('down', [], .02).alpha], ['down', 1]);
  assert.equal(run('ahead', [], .02).way, 'ahead');
  const fading = run('', [], .1);
  assert.ok(fading.alpha > 0 && fading.alpha < 1 && fading.way === 'ahead');
  assert.equal(run('', [], .2).alpha, 0);
  run('up');
  assert.equal(run('up', [], .02, false).alpha, 0);
  // It has to change sides here, so it fades out as a left arrow first.
  run('left');
  const changing = run('right', [], .1);
  assert.ok(changing.alpha < 1 && changing.way === 'left' && changing.x < 195);
  const changed = run('right', [], .5);
  assert.ok(changed.alpha === 1 && changed.way === 'right' && changed.x > 195);
});

test('the words about friendly animals never hide air, danger or anything else that matters, and go at once with their animal', () => {
  assert.deepEqual(ranks.filter(name => ranks.indexOf(name) < ranks.indexOf('play')), ['guide', 'seek', 'explore']);
  for (const from of ranks.slice(4)) {
    const hints = new Hints();
    hints.say('play', befriending.text);
    hints.advance(.1);
    assert.equal(hints.from, 'play');
    hints.say(from, 'Look');
    hints.advance(.1);
    assert.equal(hints.from, from);
  }
  const hints = new Hints();
  hints.say('play', befriending.text);
  hints.advance(.1);
  hints.say('play', '');
  hints.advance(.1);
  assert.equal(hints.text, '');
});

test('the invitation stays for long enough to read when its animal is out of view for a moment, and goes for a danger', () => {
  const invitation = new Invitation(), now = (met, clear, showing, read = false) => {
    invitation.advance({met, clear, showing, read}, .5);
    return !!invitation.words;
  };
  assert.ok(!now(false, true, false) && !now(true, false, false) && now(true, true, false));
  assert.ok(!now(false, true, false), 'it isn’t said later, with no animal there');
  assert.ok(now(true, true, false) && now(false, true, true));
  assert.ok(!now(true, false, true));
  now(true, true, false);
  let more = 0;
  while (now(true, true, true, true)) more += .5;
  assert.ok(more > befriending.keeps-1 && more <= befriending.keeps);
  assert.ok(reading(befriending.text) < 5);
});

test('the last ride’s stars make way for the next one’s words as soon as Try again is pressed', () => {
  const hints = new Hints(), stars = '★☆☆\nYour training ride made you fitter, so you can swim for longer';
  hints.say('stars', stars);
  hints.advance(.1);
  assert.equal(hints.text, stars);
  hints.say('stars', '');
  hints.say('ride', 'Beat 10 rings!');
  hints.advance(.1);
  assert.equal(hints.text, 'Beat 10 rings!');
});
