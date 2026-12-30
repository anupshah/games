import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { facts, order, phrases, whys } from '../screen/animal-facts.js';
import { bleaching, patchNear, patchOn } from '../sea/bleaching.js';
import { homesNear, kinds as curious } from '../life/curious-fish.js';
import { animalsNear, inSight, reefHere, risky } from '../screen/nearby.js';
import { preferences } from '../dive/preferences.js';
import { FlyingFish } from '../life/flying-fish.js';
import { Leap } from '../life/leap.js';
import { Pod } from '../life/pod.js';
import { fishes } from '../life/reef-fish.js';
import { reefAt, reefTop } from '../sea/reef-places.js';
import { advance, cameraReach, cameraRise, smooth, step, swimmer } from '../turtle/swim.js';
import { offering, subjects, What, whyKey } from '../screen/what.js';

// The box only needs a point that can be moved into the camera's view.
registerHooks({resolve: (name, context, next) => name !== 'three' ? next(name, context) : {shortCircuit: true, url: 'data:text/javascript,'+encodeURIComponent(`
  export class Vector3 { set(x, y, z) { [this.x, this.y, this.z] = [x, y, z]; return this; } applyMatrix4(view) { return this.set(...view(this.x, this.y, this.z)); } }`)}});
const {whatBox} = await import('../screen/what-box.js');

const turtle = {x: 0, z: 0, depth: 3, heading: 0, yaw: 0, speed: 0, turn: 0};
const at = (kind, ahead = 6, m = {}) => ({kind, m, x: 0, z: -ahead, depth: 3});
// Run it at 60 frames a second, and note when each box comes and goes.
function run(what, seconds, animals, {quiet = () => true, easy = () => true, reef = () => null} = {}) {
  const log = [];
  let was = null, saves = 0;
  for (let i = 0; i < seconds*60; i++) {
    const time = i/60, list = () => typeof animals === 'function' ? animals(time) : animals;
    saves += what.advance(turtle, 1/60, {find: only => list().filter(a => !only || a.kind === only), easy, quiet: quiet(time), reef: () => reef(time)});
    if (what.subject !== was) log.push(what.subject ? [what.subject.kind, time] : [null, time]);
    was = what.subject;
  }
  return {log, saves, kinds: log.filter(([kind]) => kind).map(([kind]) => kind)};
}

test('a box waits for the start of a dive, stays a while, and the next is much later', () => {
  const what = new What(), {log} = run(what, 60, [at('octopus'), at('puffer')]);
  assert.deepEqual(log.map(([kind]) => kind), ['octopus', null, 'puffer', null]);
  assert.ok(log[0][1] >= offering.first && log[0][1] < offering.first+1);
  assert.ok(Math.abs(log[1][1]-log[0][1]-offering.stays) < .1);
  assert.ok(log[2][1]-log[1][1] >= offering.apart);
});

test('each kind has a box once in a dive and three times in all, and not again once it has been opened', () => {
  const known = {}, what = new What(known);
  for (let dive = 0; dive < 5; dive++) {
    what.begin();
    const {kinds} = run(what, 90, [at('nurse')]);
    assert.deepEqual(kinds, dive < offering.times ? ['nurse'] : [], `dive ${dive}`);
  }
  assert.deepEqual(known, {nurse: offering.times});
  const other = {}, opened = new What(other, true);
  run(opened, 2, [at('nurse')]);
  assert.equal(opened.open(), 'nurse');
  assert.equal(opened.subject, null);
  opened.begin();
  assert.deepEqual(run(opened, 60, [at('nurse')]).kinds, []);
  assert.deepEqual(other, {nurse: offering.times});
});

test('an animal joins the list once it has been easy to see, even with no box', () => {
  const known = {}, what = new What(known);
  assert.equal(run(what, .8, [at('white', 40)], {quiet: () => false}).saves, 0);
  assert.deepEqual(known, {});
  assert.equal(run(what, 1, [at('white', 40)], {quiet: () => false}).saves, 1);
  assert.deepEqual(known, {white: 0});
  run(what, 5, [at('tiger', 40)], {easy: () => false});
  assert.deepEqual(known, {white: 0});
});

test('only two kinds of reef fish have a box at one visit, but a big animal still can', () => {
  const small = ['puffer', 'boxfish', 'moray', 'seahorse', 'clown'], what = new What({}, true);
  const {kinds} = run(what, 90, small.map(k => at(k)), {reef: () => 'shelf/0/0'});
  assert.equal(kinds.length, offering.reef);
  assert.deepEqual(run(what, 20, [at('whaleshark'), at('clown')], {reef: () => 'shelf/0/0'}).kinds, ['whaleshark']);
  // Another reef, or the same one after a while away, is another visit.
  assert.ok(run(what, 30, [at('clown')], {reef: () => null}).kinds.length === 1);
});

test('anything that matters more takes the box away at once, and it does not count if it was only there for a moment', () => {
  const known = {}, what = new What(known), start = offering.first+.1;
  const {log} = run(what, 30, [at('dolphin')], {quiet: time => time < start+.9 || time > start+2});
  assert.equal(log[0][0], 'dolphin');
  assert.ok(log[1][1]-log[0][1] < offering.counts);
  assert.ok(log[2][0] === 'dolphin' && log[2][1]-log[1][1] >= offering.retry);
  const shown = new What({});
  run(shown, start+1, [at('dolphin')]);
  assert.ok(shown.subject);
  shown.drop(); // As a pause does.
  assert.equal(shown.subject, null);
});

// A box whose animal can be seen for `seen` seconds. Returns how long it then asks "What was that?" on the screen. The others are told how long it's been asking.
function after(seen, {kind = 'nurse', quick = false, quiet = () => true, keep = () => true, crowded = () => false} = {}) {
  const what = new What({}, true);
  let past = 0, shown = 0;
  for (let i = 0; i < 1800; i++) {
    const easy = i < seen*60, hidden = crowded(past);
    what.advance(turtle, 1/60, {find: () => easy ? [{...at(kind), quick}] : [], easy: () => easy, quiet: quiet(past), keep: keep(past), crowded: hidden});
    if (!what.subject?.gone) continue;
    past += 1/60;
    if (!hidden) shown += 1/60;
  }
  return shown;
}

test('once the turtle has swum past, there is the same time to ask what that was, however long the box was there before', () => {
  for (const kind of ['nurse', 'octopus']) for (const [seen, quick] of [[2, false], [9.2, false], [9.2, true]]) {
    const long = after(seen, {kind, quick});
    assert.ok(Math.abs(long-offering.lingers) < .1, `${seen} ${kind} ${quick}: ${long}`);
  }
});

test('only something important ends "What was that?" early, and its time waits while there is no room for the box', () => {
  for (const [seen, quick] of [[2, false], [9.2, true]]) {
    // A climb or a message, which would stop a new box from coming.
    assert.ok(Math.abs(after(seen, {quick, quiet: past => !past})-offering.lingers) < .1);
    assert.ok(after(seen, {quick, keep: past => past < 2}) < 2.1);
    assert.ok(Math.abs(after(seen, {quick, crowded: past => past > 1 && past < 4})-offering.lingers) < .1);
  }
});

test('dangerous sharks and the jellyfish that sting have a box only from far off', () => {
  for (const [kind, near] of [['white', 20], ['tiger', 25], ['mauve', 8]]) {
    assert.ok(subjects[kind].least > near);
    assert.deepEqual(run(new What({}, true), 20, [at(kind, near)]).kinds, [], kind);
    assert.deepEqual(run(new What({}, true), 4, [at(kind, subjects[kind].least+3)]).kinds, [kind]);
  }
  const wall = {stinging: []}, shark = away => ({encounters: {current: {kind: 'shark', breed: 'white', members: [{x: 0, z: -away, depth: 3}]}}, wall});
  assert.ok(risky(shark(20), turtle) && !risky(shark(40), turtle));
  assert.ok(risky({encounters: {current: null}, wall: {stinging: [{x: 0, z: -6, depth: 3}]}}, turtle));
  assert.ok(!risky({encounters: {current: {kind: 'whale', members: [{x: 0, z: -6, depth: 3}]}}, wall}, turtle));
});

test('it stays with the same animal, and with the same diver when the list is made again', () => {
  const what = new What({}, true), first = {}, second = {};
  let side = 0;
  const find = () => [{kind: 'nurse', m: second, x: 3, z: -5, depth: 3}, {kind: 'nurse', m: first, x: side, z: -11, depth: 3}];
  for (let i = 0; i < 120; i++) what.advance(turtle, 1/60, {find, easy: () => true, quiet: true});
  assert.equal(what.subject.m, first); // The one a little way off, which leaves time to press the box.
  side = -2;
  what.advance(turtle, 1/60, {find, easy: () => true, quiet: true});
  assert.equal(what.subject.x, -2);
  const diver = new What({}, true);
  for (let i = 0; i < 120; i++) diver.advance(turtle, 1/60, {find: () => [{kind: 'diver', m: {}, x: i*.01, z: -8, depth: 3}, {kind: 'diver', m: {}, x: 4, z: -3, depth: 3}], easy: () => true, quiet: true});
  assert.ok(Math.abs(diver.subject.x-1.19) < .02 && !diver.subject.gone);
});

test('the box about what caught the turtle waits for calm, stays long enough, and only something important ends it', () => {
  const known = {}, what = new What(known), place = {x: 0, z: 0, depth: 1};
  what.recall('rings', place, 40, true);
  const go = (seconds, {telling = true, keep = true} = {}) => { for (let i = 0; i < seconds*60; i++) what.advance(turtle, 1/60, {find: () => [at('nurse')], easy: () => true, quiet: false, telling, keep}); };
  go(5, {telling: false});
  assert.ok(!what.subject && what.telling);
  go(1);
  assert.deepEqual([what.subject.kind, what.subject.why], ['rings', true]);
  // Words by the turtle don't take it away.
  go(offering.tells-2, {telling: false});
  assert.ok(what.subject);
  go(1.5);
  assert.ok(!what.subject && !what.telling);
  assert.equal(known[whyKey('rings')], 1);
  // Danger does, and then it comes back.
  what.begin();
  what.recall('rings', place, 40, true);
  go(1);
  go(.1, {telling: false, keep: false});
  assert.ok(!what.subject && what.telling);
  go(1);
  assert.ok(what.subject?.why);
  assert.equal(what.open(), 'rings');
  // Once it has been read it doesn't come again. The one about a bag still can.
  what.begin();
  what.recall('rings', place, 40, true);
  assert.equal(what.telling, false);
  what.recall('bag', place, 40, true);
  assert.equal(what.telling, true);
  assert.ok(!('rings' in known), 'it isn’t the page in the book');
});

test('a rescue has its own question and it comes back if there was too little time to tap', () => {
  const known = {[whyKey('bag')]: offering.times}, what = new What(known);
  const go = (seconds, safe, crowded = false) => what.advance(turtle, seconds, {find: () => [], quiet: safe, crowded});
  what.recall('rescued', turtle, 40, true);
  go(5, false);
  assert.equal(what.subject, null);
  go(.1, true);
  assert.equal(what.subject.kind, 'rescued');
  go(6, true, true);
  go(3, true);
  go(.1, false);
  assert.ok(!what.subject && what.telling);
  go(.1, true);
  go(offering.tells-.5, true);
  assert.equal(what.open(), 'rescued');
  assert.equal(known[whyKey('rescued')], offering.times);
  assert.ok(!('rescued' in known));
});

test('the box about litter in general comes after a while among a lot of it, and once in a dive with no other', () => {
  const what = new What(), {pieces, long} = offering.litter;
  const among = (many, seconds) => { let due = false; for (let i = 0; i < seconds*60; i++) due = what.among(many, 1/60); return due; };
  assert.ok(!among(pieces-1, long+2));
  assert.ok(!among(pieces, long-1) && among(pieces, 1.1));
  what.recall('litter', turtle, 5, true);
  run(what, 1, []);
  what.open();
  what.begin();
  assert.ok(!among(pieces, long+2), 'read once');
  const other = new What();
  other.recall('bag', turtle, 5, true);
  run(other, 1, []);
  other.open();
  for (let i = 0; i < (long+2)*60; i++) assert.ok(!other.among(pieces, 1/60));
});

test('the panel about litter says what has just happened, how people can help, and where that came from', () => {
  assert.deepEqual(Object.keys(whys), ['rings', 'bag', 'rescued', 'litter']);
  for (const [kind, {name, picture, link, says}] of Object.entries(whys)) {
    assert.equal(name, 'Why is litter a problem?');
    assert.ok(facts[picture] && /^[\w()',-]+$/.test(link), kind);
    assert.equal(says.length, 3);
    if (kind === 'rescued') {
      assert.match(says[0][0], /helped you get free/);
      assert.match(says[1][0], /far out to sea.*nobody/);
      assert.match(says[2][0], /Don’t touch.*grown-up.*wildlife rescue team/);
    } else {
      if (kind !== 'litter') assert.match(says[0][0], /caught you!/);
      assert.match(says[2][0], /^Humans can help/);
    }
    for (const [text, ...sources] of says) assert.ok(text.length <= 110 && !/[–—]/.test(text) && sources.length && sources.every(s => URL.canParse(s)), text);
  }
});

test('everything with a box has a name, a few short sentences with their sources, and a link', () => {
  for (const kind of [...Object.keys(subjects), ...Object.keys(fishes), ...Object.keys(curious), 'turtle']) if (kind !== 'rainbow') assert.ok(facts[kind], kind);
  // The ones that only come out at night have a box and no page.
  assert.deepEqual(Object.keys(facts).filter(kind => !order.includes(kind)), ['flashlight', 'comb']);
  for (const [kind, {name, called, asks, says, link, photo}] of Object.entries(facts)) {
    assert.ok(name && /^(an? |this )/.test(called), kind);
    assert.ok(!asks || asks.length === 3 && asks.every(text => text.endsWith('?')), kind);
    assert.ok(says.length >= 2 && says.length <= 3, kind);
    for (const [text, ...sources] of says) {
      assert.ok(text.length <= (kind === 'coral' ? 115 : 90), `${kind}: ${text}`); // The player wrote the coral's.
      assert.match(text, /[.!]$/);
      assert.doesNotMatch(text, /[–—]/);
      assert.ok(sources.length && sources.every(s => URL.canParse(s) && s.startsWith('https://')), kind);
    }
    assert.match(link, /^[\w()',-]+$/);
    assert.ok(!photo || photo.file && photo.alt && photo.credit, kind);
  }
  assert.equal(new Set(order.map(k => facts[k].name)).size, order.length);
  assert.ok(phrases.offline && phrases.paused);
});

test('the words keep to what is known to be true', () => {
  const words = kind => facts[kind].says.map(([text]) => text).join(' ');
  assert.match(facts.turtle.name, /Olive ridley/);
  assert.doesNotMatch(words('mauve'), /turtle/i);
  assert.match(facts.coral.asks[0], /happened/);
  assert.match(words('coral'), /humans have caused global warming and climate change, mostly by burning fossil fuels.*less coal, oil and gas/i);
  assert.match(words('lionfish'), /don’t touch/);
  assert.doesNotMatch(words('boxfish'), /spin|twirl/i);
  assert.doesNotMatch(words('nurse'), /nurse shark/i);
  assert.equal(facts.nurse.link, 'Sand_tiger_shark');
  assert.doesNotMatch(words('sunfish'), /itch|(?<!one of )the heaviest/i);
});

test('the kinds met are kept, with any that another tab has added, and anything damaged is left out', () => {
  const data = new Map(), storage = {getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v)};
  const {animals, keepAnimals} = preferences(() => storage);
  assert.deepEqual(animals(), {});
  keepAnimals({turtle: 0, octopus: 2});
  preferences(() => storage).keepAnimals({diver: 1, [whyKey('rings')]: 3});
  assert.deepEqual(animals(), {turtle: 0, diver: 1, octopus: 2, [whyKey('rings')]: 3});
  for (const [saved, read] of [['nonsense', {}], ['[]', {}], ['null', {}], ['{"octopus":-1,"dragon":2,"diver":"3","moray":1}', {moray: 1}]]) {
    data.set('turtleTideAnimals', saved);
    assert.deepEqual(animals(), read);
  }
});

const nothing = {current: null, members: [], busy: false};
const empty = () => ({encounters: nothing, faraway: nothing, pod: nothing, tip: nothing, harmless: {nurse: nothing, whale: nothing, sunfish: nothing, submarine: nothing},
  wall: {stinging: [], tasty: []}, flyers: nothing, shoal: {nearby: []}});
const life = {near() {}};

test('each animal near the turtle is found by its own name, and one that is still fading in is not', () => {
  const m = {x: 1, z: -5, depth: 4, yaw: 0, clear: 1}, far = {x: 300, z: -700, depth: 4};
  const names = change => animalsNear({...empty(), ...change}, life, far, 0).map(a => a.kind);
  assert.deepEqual(names({}), []);
  assert.deepEqual(names({encounters: {current: {kind: 'shark', breed: 'tiger', members: [m]}}}), ['tiger']);
  assert.deepEqual(names({encounters: {current: {kind: 'jellyfish', members: [m]}}}), ['mauve']);
  assert.deepEqual(names({faraway: {kind: 'humpbacks', members: [m]}}), ['humpback']);
  assert.deepEqual(names({wall: {stinging: [m], tasty: [{...m, eaten: 0}, {...m, eaten: .2}]}}), ['mauve', 'moonjelly']);
  assert.deepEqual(names({tip: {members: [{...m, clear: .3}]}}), []);
  // The ring goes round a whale's head.
  assert.ok(animalsNear({...empty(), faraway: {kind: 'humpbacks', members: [m]}}, life, far, 0)[0].z < m.z-3);
});

test('coral and sand get in the way of a clear view', () => {
  const patch = patchOn(reefAt('shelf', 0, 0)), top = reefTop(patch.x, patch.z);
  assert.ok(inSight({x: patch.x, z: patch.z+8, depth: 1.5}, {x: patch.x, z: patch.z, depth: top-.2}));
  assert.ok(!inSight({x: patch.x, z: patch.z+8, depth: 1.5}, {x: patch.x, z: patch.z-8, depth: top+6}));
  assert.equal(reefHere({x: 45, z: -20}), 'shelf/0/0');
  assert.equal(reefHere({x: 0, z: -900}), null);
});

test('one patch of white coral is easy to find, and there are not many others', () => {
  const first = patchOn(reefAt('shelf', 0, 0)), reefs = [];
  assert.ok(Math.hypot(first.x-45, first.z) < 30 && reefTop(first.x, first.z) < 4);
  for (let i = -5; i <= 5; i++) for (let j = 0; j < 6; j++) for (const group of ['lagoon', 'deep']) {
    const place = reefAt(group, i, j);
    if (place) reefs.push(place);
  }
  const patches = reefs.map(place => [place, patchOn(place)]).filter(([, p]) => p);
  assert.ok(patches.length > 4 && patches.length < reefs.length*.2, `${patches.length} of ${reefs.length}`);
  for (const [place, p] of patches) {
    assert.ok(p.r <= bleaching.radius[1] && Math.hypot(p.x-place.x, p.z-place.z) < place.reach);
    assert.equal(patchOn(place), p); // Always in the same place.
  }
  assert.equal(patchOn(reefAt('lagoon', 0, 0)), null); // The reef behind the start keeps all its colours.
  assert.equal(patchOn(reefAt('wreck', 0, 0)), null);
  assert.equal(patchNear({x: 45, z: -10}).id, 'shelf/0/0');
});

// The real view that the player has on a screen of this shape, with the camera as main.js places it.
function viewOf(body, width, height) {
  const part = () => ({addEventListener() {}, querySelector: part, getBoundingClientRect: () => ({bottom: height > width ? 100 : 54, width: 0}), style: {}});
  globalThis.document = {getElementById: part, querySelector: part};
  globalThis.window = {addEventListener() {}};
  [globalThis.innerWidth, globalThis.innerHeight] = [width, height];
  const aspect = width/height, narrow = smooth(1.08, .43, aspect), back = 2.32+(cameraReach-2.32)*narrow, trail = back*Math.cos(.41);
  const position = {}, camera = {position, projectionMatrix: {elements: []}, matrixWorldInverse: null};
  const box = whatBox(camera, () => {});
  return a => {
    const sin = Math.sin(body.yaw), cos = Math.cos(body.yaw), rise = cameraRise(body.z+cos*trail, -body.depth, Math.tan(.41)*trail);
    Object.assign(position, {x: body.x-sin*trail, y: rise-body.depth, z: body.z+cos*trail});
    const pitch = Math.atan2(-rise, trail)+.19+.103*narrow, zoom = Math.min(1, aspect/.46)*Math.min(1, Math.hypot(trail, rise)/back);
    camera.projectionMatrix.elements[5] = zoom/Math.tan((59+22*narrow)*Math.PI/360);
    camera.matrixWorldInverse = (x, y, z) => {
      const dx = x-position.x, dy = y-position.y, dz = z-position.z, forward = dx*sin-dz*cos;
      return [dx*cos+dz*sin, dy*Math.cos(pitch)-forward*Math.sin(pitch), -(forward*Math.cos(pitch)+dy*Math.sin(pitch))];
    };
    return box.sees(a, {x: body.x, y: -body.depth, z: body.z});
  };
}
// Swims straight on, with every kind of reef animal close by and easy to see all the way.
function past(body, what, seconds, screen) {
  const sees = viewOf(body, ...screen), rivals = ['octopus', 'puffer', 'lionfish', 'boxfish', 'seahorse', 'moray', 'damsel', 'gold'].map(kind => [kind, {}]);
  const beside = {near(swim, add) { for (const [kind, m] of rivals) add(kind, m, {x: swim.x+6*Math.sin(swim.heading), z: swim.z-6*Math.cos(swim.heading), depth: swim.depth}); }}, log = [];
  let was = null;
  body.speed = 3.4;
  for (let i = 0; i < seconds/step; i++) {
    advance(body, 0, 0, step);
    what.advance(body, step, {find: only => animalsNear(empty(), beside, body, 0, only), easy: a => a.kind === 'coral' ? sees(a) : true, quiet: true, reef: () => reefHere(body)});
    if (what.subject && what.subject !== was) log.push([what.subject.kind, i*step]);
    if (!what.subject && was) log.at(-1).push(i*step);
    was = what.subject;
  }
  return log;
}
const screens = [[390, 844], [844, 390], [320, 568], [1280, 800]];

test('the link for the white coral asks about it first, on a tall screen and a wide one', () => {
  for (const screen of screens) {
    const [[kind, from, to]] = past(Object.assign(swimmer(), bleaching.start), new What({}, true), 20, screen);
    assert.equal(kind, 'coral', `${screen}`);
    assert.ok(from < 2.5 && to-from > 5, `${screen}: ${from} to ${to}`);
  }
});

test('the ring for the white coral is on coral, with no seahorse in it', () => {
  const patch = patchOn(reefAt('shelf', 0, 0)), homes = homesNear(patch).filter(h => h.kind === 'seahorse' && Math.hypot(h.x-patch.x, h.z-patch.z) < 6);
  assert.ok(homes.length);
  const body = Object.assign(swimmer(), bleaching.start), eye = {x: body.x, z: body.z+2.5}, way = p => Math.atan2(p.x-eye.x, eye.z-p.z);
  const spots = animalsNear(empty(), {near() {}}, body, 0, 'coral');
  assert.ok(spots.length > 1);
  for (const p of spots) {
    assert.ok(Math.hypot(p.x-patch.x, p.z-patch.z) < patch.r-1);
    assert.ok(reefTop(p.x, p.z) < 6 && p.depth > reefTop(p.x, p.z), `${p.depth}`);
    for (const h of homes) assert.ok(Math.abs(way(p)-way(h)) > subjects.coral.size/Math.hypot(p.x-eye.x, p.z-eye.z));
  }
  // Every other patch has somewhere for the ring too.
  for (const i of [-4, -3, -2, -1, 1, 2, 3]) for (const j of [0, 1, 2, 3]) for (const area of ['lagoon', 'deep']) {
    const other = reefAt(area, i, j) && patchOn(reefAt(area, i, j));
    if (other) assert.ok(animalsNear(empty(), {near() {}}, {x: other.x, z: other.z+15, depth: 2, heading: 0}, 0, 'coral').length, other.id);
  }
});

test('in an ordinary dive, the white coral has its box even after other boxes at the same reef', () => {
  const {x, z} = patchOn(reefAt('shelf', 0, 0));
  for (const screen of screens.slice(0, 2)) for (const side of [-3, 0, 3]) {
    // Two others at this reef, and the last of them ended just before the patch came near.
    const body = Object.assign(swimmer(), {x: x+side, z: z+48, depth: 1.6, heading: 0, yaw: 0}), what = new What();
    const before = [['octopus', offering.first], ['puffer', offering.apart]].flatMap(([kind, wait]) => run(what, wait+offering.stays+.6, [at(kind)], {reef: () => 'shelf/0/0'}).kinds);
    assert.deepEqual(before, ['octopus', 'puffer']);
    assert.equal(what.subject, null);
    const kinds = past(body, what, 18, screen).map(([kind]) => kind);
    assert.ok(kinds.includes('coral'), `${screen} ${side}: ${kinds}`);
  }
  // Once it has had its box, or when the turtle swims away from it, the others have theirs.
  const away = Object.assign(swimmer(), {x, z: z-12, depth: 1.6, heading: 0, yaw: 0});
  assert.notEqual(past(away, new What({}, true), 3, screens[0])[0][0], 'coral');
  assert.notEqual(past(Object.assign(swimmer(), bleaching.start), new What({coral: offering.times}, true), 3, screens[0])[0][0], 'coral');
});

// Swims straight on as an animal goes past in its own way, and looks at it through the real view.
function goBy(sea, animal, start, screen, {seconds = 16, known = {}, quiet = () => true, before = () => {}} = {}) {
  const narrow = smooth(1.08, .43, screen[0]/screen[1]), body = Object.assign(swimmer(), {depth: 1.65, speed: 4}, start), sees = viewOf(body, ...screen), what = new What(known), log = [];
  let was = null;
  for (let i = 0; i < seconds*60; i++) {
    for (let k = 0; k < 2; k++) {
      advance(body, 0, 0, step);
      before(i/60);
      animal.advance(body, {quiet: true, air: 80, narrow});
    }
    what.advance(body, 1/60, {find: only => animalsNear({...empty(), ...sea}, {near() {}}, body, 0, only), easy: sees, quiet: quiet(i/60), reef: () => null});
    if (what.subject !== was) what.subject ? log.push({kind: what.subject.kind, gone: what.subject.gone, from: i/60}) : log.at(-1).to = i/60;
    was = what.subject;
  }
  return log;
}
const openSea = {x: -40, z: -290, heading: 0, yaw: 0}, deepSea = {x: -220, z: -580, heading: 2, yaw: 2};

test('flying fish have a box although they go past in a few seconds, near the start of a dive too', () => {
  for (const screen of screens) for (let seed = 1; seed <= 8; seed++) {
    const flyers = new FlyingFish(seed, true), [box, ...more] = goBy({flyers}, flyers, openSea, screen, {seconds: 18});
    assert.equal(box?.kind, 'flyingfish', `${screen} ${seed}`);
    assert.ok(box.gone && box.from < 9, `${screen} ${seed}: ${box.from}`); // It says "What was that?" at once.
    assert.ok(Math.abs(box.to-box.from-offering.lingers) < .1);
    assert.equal(more.length, 0); // Once in a dive.
  }
});

test('a whale that has leapt has one as soon as it is over, and dolphins as they leave', () => {
  for (const screen of screens.slice(0, 2)) for (const seed of [1, 2, 3]) {
    const leap = new Leap(seed, true), [whale] = goBy({leap}, leap, deepSea, screen, {quiet: () => !leap.busy, seconds: 20});
    assert.equal(whale?.kind, 'humpback');
    const pod = new Pod(seed, true), known = {dolphin: 0};
    let left = null;
    // They turn for home while a race or a warning has the screen, which ends a second later.
    const [dolphin] = goBy({pod}, {advance(body, now) { pod.advance(body, {...now, other: left !== null}); }}, openSea, screen,
      {known, seconds: 30, before: t => { if (t > 14) left ??= t; }, quiet: t => t > 15});
    assert.equal(dolphin?.kind, 'dolphin', `${screen} ${seed}`);
    assert.ok(dolphin.gone);
  }
});

test('a box for a quick animal follows the same rules as the others', () => {
  const fast = [{...at('flyingfish'), quick: true}], flash = t => t > 8 && t < 8.6 ? fast : [];
  // Nothing while something matters more, and it's forgotten if that goes on for too long.
  assert.deepEqual(run(new What(), 20, flash, {quiet: t => t < 5 || t > 9.5}).kinds, ['flyingfish']);
  assert.deepEqual(run(new What(), 20, flash, {quiet: t => t < 5 || t > 14}).kinds, []);
  // It goes at once when danger comes, and a glimpse on the edge of the screen isn't enough.
  const what = new What(), {log} = run(what, 20, flash, {quiet: t => t < 10});
  assert.equal(log.length, 2);
  assert.ok(log[1][1] < 10.1);
  assert.deepEqual(run(new What(), 20, t => t > 8 && t < 8.1 ? fast : []).kinds, []);
  // Never two together, or one straight after another.
  const both = t => [...t > 10 && t < 19 ? fast : [], at('nurse')], times = run(new What(), 40, both).log;
  assert.deepEqual(times.map(([kind]) => kind), ['nurse', null]);
  assert.deepEqual(run(new What({flyingfish: offering.times}), 20, flash).kinds, []);
});

// Draws the box for an animal that keeps still, and returns where it, the turtle and the animal are, in pixels. The camera
// looks straight ahead from the middle of the water. `messages` are the places of whatever else is on the screen.
function placed(width, height, animal, {messages = [], looking = null} = {}) {
  const parts = new Map(), part = name => {
    if (!parts.has(name)) parts.set(name, {hidden: true, dataset: {}, style: {setProperty() {}}, offsetWidth: 300, offsetHeight: 62, addEventListener() {}, setAttribute() {},
      querySelector: inner => part(name+inner), getBoundingClientRect: () => name === '.instruments' ? {bottom: 54, width: width} : messages[0]?.for === name ? messages[0] : {width: 0}});
    return parts.get(name);
  };
  globalThis.document = {getElementById: part, querySelector: part};
  globalThis.window = {addEventListener() {}};
  [globalThis.innerWidth, globalThis.innerHeight] = [width, height];
  const camera = {position: {}, projectionMatrix: {elements: [0, 0, 0, 0, 0, 1.3]}, matrixWorldInverse: (x, y, z) => [x, y, z]};
  const box = whatBox(camera, () => {}), turtle = {x: 0, y: -.6, z: -3}, subject = {kind: 'puffer', size: .4, z: -6, ...animal};
  for (let i = 0; i < 90; i++) box.draw(subject, turtle, false, 1/60, false, looking);
  const [x, y] = part('what.asks').style.translate.split(' ').map(parseFloat);
  const at = (x, y, z) => ({x: width/2+x*1.3*height/2/-z, y: height/2-y*1.3*height/2/-z, scale: 1.3*height/2/-z});
  const t = at(turtle.x, turtle.y, turtle.z), a = at(subject.x, -subject.depth, subject.z);
  return {left: x, top: y, right: x+300, bottom: y+62, turtle: {left: t.x-.8*t.scale, right: t.x+.8*t.scale, top: t.y-.55*t.scale, bottom: t.y+.55*t.scale}, animal: a};
}
const overlap = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
const places = [{x: -1.5, depth: .5}, {x: 0, depth: -.8}, {x: 1.5, depth: .5}, {x: -3.5, depth: 0}, {x: 3.5, depth: 1}];

test('on a large screen the box is near the middle, clear of the turtle and the animal', () => {
  for (const [width, height] of [[1440, 900], [1920, 1080], [2560, 1440]]) for (const animal of places) {
    const box = placed(width, height, animal), where = `${width} x ${height}, ${animal.x} ${animal.depth}`;
    assert.ok(box.left >= width/2-450 && box.right <= width/2+450, `${where}: ${box.left} to ${box.right}`);
    assert.ok(box.top >= .18*height, `${where}: ${box.top}`);
    assert.ok(!overlap(box, box.turtle), where);
    assert.ok(box.animal.x < box.left || box.animal.x > box.right || box.animal.y < box.top || box.animal.y > box.bottom, where);
  }
});

test('on a phone and a narrow window the box is at the edge of the screen', () => {
  for (const [width, height] of [[375, 812], [812, 375], [890, 800], [1280, 560]]) for (const animal of places.slice(0, 3)) {
    const box = placed(width, height, animal);
    assert.ok(Math.abs(box.left-12) < 1 || Math.abs(box.right-width+12) < 1, `${width} x ${height}: ${box.left}`);
  }
});

test('the box goes out to the edge of a large screen only when the middle is full', () => {
  const message = {for: 'notice', left: 600, right: 1960, top: 80, bottom: 1400, width: 1360};
  const box = placed(2560, 1440, places[1], {messages: [message]});
  assert.ok(box.left === 12 || box.right === 2548, `${box.left}`);
  // So does an animal that the camera has brought so near that it fills the middle.
  const near = placed(1440, 900, places[1], {looking: {x: 0, depth: 0, z: -2, half: .9}});
  assert.ok(near.left === 12 || near.right === 1428, `${near.left}`);
});

test('the page has everything that the box, the panel and the list use', () => {
  const html = readFileSync(new URL('../../turtle-tide.html', import.meta.url), 'utf8'), script = name => readFileSync(new URL('../'+name, import.meta.url), 'utf8');
  for (const name of ['screen/what-box.js', 'screen/what-panel.js']) for (const [, id] of script(name).matchAll(/getElementById\('(\w+)'\)/g)) assert.ok(html.includes(`id="${id}"`), id);
  assert.match(html, /<a target="_blank" rel="noopener" aria-describedby="opens">/);
});
