import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { entries } from '../screen/book.js';
import { forest } from '../sea/kelp.js';
import { sandbanks } from '../sea/sand.js';
import { asking, Challenges, chances, things } from '../dive/challenges.js';
import { capacity } from '../turtle/air.js';
import { offering } from '../screen/what.js';
import { clearLine, deepest, swimmer } from '../turtle/swim.js';

const dt = 1/60, open = {x: 0, z: -550, depth: 6, heading: 0, yaw: 0};
const swim = values => Object.assign(swimmer(), open, values);
const fish = (turtle, count) => Array.from({length: count}, (_, i) => ({x: turtle.x, z: turtle.z-6-2*i, depth: turtle.depth}));
// A sea with some animals in it.
const sea = (...animals) => only => animals.filter(a => !only || a.kind === only);
function run(asked, turtle, seconds, values = {}) {
  const events = [];
  for (let t = 0; t < seconds; t += dt) {
    const event = asked.advance(turtle, dt, {safe: true, calm: true, air: 70, caught: 0, find: sea(), easy: () => true, fish: [], ...values});
    if (event) events.push(event);
  }
  return events;
}
const whale = {kind: 'humpback', x: 0, z: -580, depth: 8};

test('each challenge has a few short words, and a picture', () => {
  for (const [kind, {words, within, near, count}] of Object.entries(things)) {
    assert.ok(words.length <= 28 && words.split(' ').length <= 5 && !/[–—!?.]/.test(words), kind);
    assert.ok(entries[kind] || kind === 'sand', kind);
    assert.ok(count || kind === 'sand' || near < within[0] && within[0] < within[1], kind);
    assert.ok(!['white', 'tiger', 'mauve', 'bag', 'rings', 'net', 'hatch'].includes(kind));
  }
  const html = readFileSync(new URL('../../turtle-tide.html', import.meta.url), 'utf8');
  for (const [, id] of readFileSync(new URL('../screen/challenge-card.js', import.meta.url), 'utf8').matchAll(/getElementById\('(\w+)'\)/g)) assert.ok(html.includes(`id="${id}"`), id);
});

test('animals must be there and nearby enough to ask about', () => {
  const turtle = swim();
  assert.deepEqual(chances(turtle, sea(), []), []);
  assert.deepEqual(chances(turtle, sea(whale), []).map(c => c.kind), ['humpback']);
  assert.deepEqual(chances(turtle, sea({...whale, z: -100}), []), []); // Too far.
  assert.deepEqual(chances(turtle, sea({...whale, z: -530}), []), []); // Behind.
  assert.deepEqual(chances(turtle, sea({...whale, depth: 25}), []), []); // Too deep.
  assert.deepEqual(chances(turtle, sea({...whale, kind: 'white'}), []), []);
  assert.deepEqual(chances(turtle, sea(), fish(turtle, 5)).map(c => c.kind), ['gold']);
  const shallow = swim({x: 0, z: -30, depth: 1.5});
  assert.equal(chances(shallow, sea(), []).some(c => c.kind === 'sand'), deepest(shallow)-1.5 > 4);
});

test('one comes after a rest, is done with a tick, and then there is a longer rest', () => {
  const asked = new Challenges(3), turtle = swim();
  assert.deepEqual(run(asked, turtle, asking.first-1, {find: sea(whale)}), []);
  assert.deepEqual(run(asked, turtle, 2, {find: sea(whale)}), ['asked']);
  assert.equal(asked.now.words, 'Swim beside the whale');
  assert.ok(asked.fresh && asked.shown && Math.abs(asked.way(turtle)) < .01);
  run(asked, turtle, asking.reads, {find: sea(whale)});
  assert.ok(!asked.fresh && asked.shown);
  Object.assign(turtle, {z: -574});
  assert.deepEqual(run(asked, turtle, 3, {find: sea(whale)}), ['done']);
  assert.ok(asked.done && asked.way(turtle) === null);
  run(asked, turtle, asking.cheers, {find: sea(whale)});
  assert.equal(asked.now, null);
  Object.assign(turtle, {z: -550});
  assert.deepEqual(run(asked, turtle, asking.rest[0]-5, {find: sea(whale), fish: fish(turtle, 6)}), []);
  // The same thing isn't asked again so soon.
  assert.deepEqual(run(asked, turtle, asking.rest[1]-asking.rest[0]+10, {find: sea(whale), fish: fish(turtle, 6)}), ['asked']);
  assert.equal(asked.now.kind, 'gold');
});

test('following the gold fish counts down as they are caught', () => {
  const asked = new Challenges(1, true), turtle = swim();
  assert.deepEqual(run(asked, turtle, 3, {fish: fish(turtle, 5), caught: 12}), ['asked']);
  assert.equal(asked.now.left, 5);
  run(asked, turtle, 1, {caught: 15});
  assert.equal(asked.now.left, 2);
  assert.deepEqual(run(asked, turtle, 1, {caught: 17}), ['done']);
});

test('one that is ignored goes quietly, and so does one whose animal has left', () => {
  const asked = new Challenges(1), turtle = swim();
  run(asked, turtle, asking.first+1, {find: sea(whale)});
  assert.deepEqual(run(asked, turtle, asking.stays, {find: sea(whale)}), []);
  assert.equal(asked.now, null);
  assert.deepEqual(run(asked, turtle, asking.ignored[0]-2, {find: sea({...whale, kind: 'sunfish', z: -570})}), []);
  const left = new Challenges(1);
  run(left, turtle, asking.first+1, {find: sea(whale)});
  run(left, turtle, asking.lost+1);
  assert.equal(left.now, null);
});

test('danger, low oxygen or anything more important ends one at once, and none starts', () => {
  assert.ok(asking.low > offering.air && asking.air > asking.low+10 && asking.air < capacity);
  for (const values of [{safe: false}, {air: asking.low-1}]) {
    const asked = new Challenges(1), turtle = swim();
    run(asked, turtle, asking.first+1, {find: sea(whale)});
    assert.ok(asked.shown);
    run(asked, turtle, dt, {find: sea(whale), ...values});
    assert.ok(!asked.now && !asked.shown);
    assert.deepEqual(run(new Challenges(1), turtle, 200, {find: sea(whale), ...values}), []);
  }
  assert.deepEqual(run(new Challenges(1), swim(), 200, {find: sea(whale), air: asking.air-1}), []);
});

test('it is never on the screen with a box or a message, and none starts just after one', () => {
  const asked = new Challenges(1), turtle = swim();
  run(asked, turtle, asking.first+20, {find: sea(whale), calm: false});
  run(asked, turtle, asking.apart-1, {find: sea(whale)});
  assert.equal(asked.now, null);
  run(asked, turtle, 2, {find: sea(whale)});
  assert.ok(asked.shown);
  for (const values of [{box: true}, {calm: false}]) {
    run(asked, turtle, .1, {find: sea(whale), ...values});
    assert.ok(asked.now && !asked.shown);
    run(asked, turtle, .1, {find: sea(whale)});
    assert.ok(asked.shown);
  }
});

test('the forest comes first when it is missing, with plenty of air and time to reach it', () => {
  const turtle = swim({x:100,z:-70,depth:1.65,heading:1.85,yaw:1.85});
  const options = {find: sea(), air:90, beaches:()=>sandbanks.at}, asked = new Challenges(1);
  assert.ok(chances(turtle, sea(), [], {air:90}).some(c=>c.kind==='kelp'));
  assert.ok(!chances(turtle, sea(), [], {air:asking.travelAir-1}).some(c=>c.kind==='kelp'));
  const residents = chances(turtle,sea(),[],{book:['kelp']});
  assert.ok(!residents.some(c=>c.kind==='kelp'));
  assert.ok(residents.some(c=>['garibaldi','otter','urchin'].includes(c.kind) && c.travel));
  assert.ok(!chances(turtle, sea(), [], {book:['kelp','garibaldi','otter','urchin']}).some(c=>c.kind==='kelp'));
  assert.deepEqual(run(asked, turtle, asking.first+1, options), ['asked']);
  assert.equal(asked.now.kind, 'kelp');
  assert.ok(asked.now.travel && Number.isFinite(asked.way(turtle)));
  assert.ok(asked.now.waypoint && clearLine(turtle,asked.now.waypoint));
  const first = asked.now.waypoint;
  Object.assign(turtle,first);
  run(asked,turtle,1.1,options);
  assert.notEqual(asked.now.waypoint,first);
  assert.ok(clearLine(turtle,asked.now.waypoint ?? asked.now.at));
  assert.ok(Math.hypot(asked.now.at.x-forest.at.x,asked.now.at.z-forest.at.z)<forest.wide);
  run(asked, turtle, asking.stays, options);
  assert.equal(asked.now.kind, 'kelp');
  run(asked,turtle,dt,{...options,air:asking.breathe-1});
  assert.ok(asked.now.breathe && asked.fresh && asked.way(turtle)===null);
  run(asked,turtle,dt,options);
  assert.ok(!asked.now.breathe && Number.isFinite(asked.way(turtle)));
  run(asked, turtle, dt, {...options,air:asking.low-1});
  assert.ok(!asked.now && !asked.shown);
  assert.deepEqual(run(asked,turtle,asking.retry+asking.apart+1,{...options,air:asking.air-1}),['asked']);
  assert.equal(asked.now.kind,'kelp');
  assert.ok(asked.now.breathe && asked.way(turtle)===null);
  run(asked,turtle,dt,options);
  assert.ok(!asked.now.breathe && Number.isFinite(asked.way(turtle)));
});

test('the kelp challenge is done at any edge of the forest, from any swimming depth', () => {
  const start = {x:100,z:-70,depth:1.65,heading:1.85,yaw:1.85};
  const options = {find:sea(),air:90};
  for (const [angle,depth] of [[0,1.5],[Math.PI/2,8],[Math.PI,3],[3*Math.PI/2,12]]) {
    const turtle = swim(start), asked = new Challenges(1,'kelp');
    assert.deepEqual(run(asked,turtle,asking.soon+1,options),['asked']);
    assert.equal(asked.now.kind,'kelp');
    const edge = distance=>({x:forest.at.x+distance*Math.sin(angle),z:forest.at.z+distance*Math.cos(angle),depth});
    assert.ok(!chances({...turtle,...edge(forest.wide)},sea(),[],{air:90}).some(c=>c.kind==='kelp'));
    Object.assign(turtle,edge(forest.wide));
    assert.deepEqual(run(asked,turtle,dt,options),['done']);
    assert.equal(asked.way(turtle),null);
  }
  const turtle = swim(start), asked = new Challenges(1,'kelp');
  run(asked,turtle,asking.soon+1,options);
  Object.assign(turtle,{x:forest.at.x-forest.wide-3,z:forest.at.z,depth:3});
  assert.deepEqual(run(asked,turtle,dt,options),[]);
  assert.ok(!asked.done);
});

test('a returning swimmer only gets an early challenge for a missing page', () => {
  const turtle = swim(), asked = new Challenges(1,false,true);
  assert.deepEqual(run(asked,turtle,asking.returning+2,{fish:fish(turtle,5)}),[]);
  assert.deepEqual(run(asked,turtle,asking.first-asking.returning,{fish:fish(turtle,5)}),['asked']);
  assert.equal(asked.now.kind,'gold');
});

test('a challenge never sends the turtle towards a dangerous animal or through a wall', () => {
  const turtle = swim();
  for (const kind of ['white','tiger','mauve','bag','rings','net','hatch']) {
    const hazard = {...whale,kind,z:turtle.z-15};
    assert.ok(!chances(turtle, sea(hazard), []).some(c=>c.kind===kind));
    if (kind!=='hatch') assert.ok(!chances(turtle, sea(hazard,whale), []).some(c=>c.kind==='humpback'));
  }
  const wall = swim({z:-420}), beyond = {...whale,z:-450};
  assert.ok(!chances(wall, sea(beyond), []).some(c=>c.kind==='humpback'));
  const asked = new Challenges(1);
  run(asked, turtle, asking.first+1, {find:sea(whale)});
  assert.equal(asked.now.kind, 'humpback');
  run(asked, turtle, 1.1, {find:sea(whale,{...whale,kind:'mauve',z:turtle.z-15})});
  assert.equal(asked.now, null);
});

test('a missing page comes before a page already found, even if the latter is rare', () => {
  const turtle = swim(), nurse = {...whale,kind:'nurse',z:turtle.z-25};
  const asked = new Challenges(1);
  run(asked,turtle,asking.first+1,{find:sea(whale,nurse),known:{nurse:0}});
  assert.equal(asked.now.kind,'humpback');
});
