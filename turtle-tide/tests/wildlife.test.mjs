import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { placeOf } from '../areas.js';
import { banks } from '../banks.js';
import { ReefFish } from '../reef-fish.js';
import { reefAt, reefsNear, reefTop } from '../reef-places.js';
import { sites } from '../wrecks.js';
import { roomFor, sandDepth, sandHeight } from '../swim.js';

// Only the shapes and the placing are tested here, so the drawing library does very little.
const three = `
  const set = {set() {}, setScalar() {}};
  export const DoubleSide = 2, DynamicDrawUsage = 1;
  export class Float32BufferAttribute { constructor(array) { this.array = array; } setX() {} setXYZ() {} setUsage() {} clearUpdateRanges() {} addUpdateRange() {} }
  export const InstancedBufferAttribute = Float32BufferAttribute;
  export class BufferGeometry { setAttribute(name, {array}) { this[name] = array; } setIndex(faces) { this.faces = faces; } computeVertexNormals() {} }
  export class PlaneGeometry { rotateX() { return this; } }
  export class ShaderMaterial {}
  export class InstancedMesh { layers = set; constructor(shape, paint, most) { this.material = paint; this.instanceMatrix = new Float32BufferAttribute(new Float32Array(most*16)); this.instanceColor = new Float32BufferAttribute(new Float32Array(most*3)); } setColorAt() {} setMatrixAt() {} }
  export class Color {}
  export class Frustum { setFromProjectionMatrix() {} intersectsSphere() {} }
  export class Matrix4 { multiplyMatrices() {} }
  export class Sphere { center = set; }
  export class Object3D { position = set; rotation = set; scale = set; updateMatrix() {} }`;
registerHooks({
  resolve(name, context, next) {
    const bodies = {'./diver-bodies.js': 'diverBodies', './curious-bodies.js': 'curiousBodies'}[name];
    const stub = name === 'three' ? three : bodies ? `export const ${bodies} = () => ({clear() {}, add() {}, done() {}});` : '';
    return stub ? {url: 'data:text/javascript,'+encodeURIComponent(stub), shortCircuit: true} : next(name, context);
  }
});
const {hiding, Lookout} = await import('../octopus.js');
const {denOf, raysNear, reefDen, wildlife} = await import('../wildlife.js');
const {crabAt, crabsNear, scuttle} = await import('../crabs.js');
const {sculpt} = await import('../sculpt.js');

const places = banks.flatMap((_, k) => [[0,0],[1,-1],[-2,-3],[0,-4]].map(([i, j]) => placeOf(k, i, j)).filter(Boolean));

test('stingrays keep to clear sand away from the first swim', () => {
  let found = 0;
  for (let x = -200; x <= 200; x += 40) for (let z = -32; z <= 120; z += 40) for (const ray of raysNear({x, z})) {
    found++;
    assert.ok(Math.abs(ray.x) >= 34 || ray.z >= 24, `${ray.x} ${ray.z}`);
    assert.ok(ray.z >= -32 && sandDepth(-ray.z) < 12 && roomFor(ray, 8.9));
  }
  assert.ok(found > 20);
});

test('some banks have an octopus on the edge of the tallest crest, facing the open water', () => {
  const dens = places.map(place => [place, denOf(place)]).filter(([, den]) => den);
  assert.ok(dens.length > places.length*.2 && dens.length < places.length*.95);
  for (const [place, den] of dens) {
    assert.deepEqual(denOf(place), den);
    assert.ok(Math.abs(den.y+place.lower+Math.min(...place.bank.depths)) < .5);
    // One step the way it faces is further from the middle of the bank's line.
    const side = p => Math.abs((p.x-place.x)*Math.sin(place.yaw)+(p.z-place.z)*Math.cos(place.yaw)
      -place.bank.bend*(2*place.bank.depths.indexOf(Math.min(...place.bank.depths))/(place.bank.depths.length-1)-1)**2);
    assert.ok(side({x: den.x+Math.sin(den.yaw), z: den.z-Math.cos(den.yaw)}) > side(den)+.9);
  }
});

test('an octopus at a wreck gets away over the ship and never through it', t => {
  let hops = 0;
  for (const i of sites.keys()) {
    const home = reefDen(reefAt('wreck', i, 0));
    for (const to of home.perches) {
      const long = Math.hypot(to.x-home.x, to.z-home.z), look = new Lookout(), only = {...home, perches: [to]};
      if (long < hiding.hop[0] || long > hiding.hop[1]) continue;
      // The turtle comes from the other side.
      const near = (hiding.shy-.5)/long, swim = {x: home.x+(home.x-to.x)*near, z: home.z+(home.z-to.z)*near};
      look.advance(only, swim, .05, () => true);
      let went = false;
      for (let s = 0; s < 20; s += .05) {
        look.advance(only, swim, .05, () => false);
        went ||= !!look.spot;
        if (look.spot) assert.ok(look.spot.y > -reefTop(look.spot.x, look.spot.z)-.4, `wreck ${i}: ${look.spot.y.toFixed(1)}`);
      }
      assert.ok(went, 'it got away');
      hops++;
    }
  }
  t.diagnostic(`${hops} hops`);
  assert.ok(hops > 0);
});

test('fins and bodies are lit from outside, whichever way they point', () => {
  const plain = [1, 1, 1];
  // The volume inside the faces is positive when they all face outwards.
  const volume = ({position: p, faces}) => {
    let sum = 0;
    for (let i = 0; i < faces.length; i += 3) {
      const [a, b, c] = faces.slice(i, i+3).map(k => p.slice(3*k, 3*k+3));
      sum += a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0]);
    }
    return sum/6;
  };
  for (const make of [
    s => s.body([[-1, 0, .01, .01], [0, 0, .4, .4], [1, 0, .01, .01]], 12, plain),
    s => s.ball([0, 0, 0], [.2, .2, .2], plain),
    ...[[0, 1, .4], [0, -1, .4], [1, -.4, .4], [-1, -.4, .4]].map(tip => s => s.fin([0, 0, 0], tip, .6, .2, .05, plain, .1))
  ]) {
    const s = sculpt();
    make(s);
    assert.ok(volume(s.geometry()) > .005);
  }
});

test('crabs stay on the sand or on a round coral, by the way out and on most reefs near the start', () => {
  for (const near of [{x: 0, z: -10}, {x: 45, z: -10}, {x: -45, z: -10}, {x: -28, z: 40}]) {
    const homes = crabsNear(near), close = homes.filter(h => Math.hypot(h.x-near.x, h.z-near.z) < 24);
    assert.ok(homes.length >= 1 && close.length <= 4, `${homes.length} and ${close.length} near ${near.x}, ${near.z}`);
    assert.equal(crabsNear(near)[0], homes[0]);
    for (const home of homes) for (let time = 0; time < 40; time += .7) {
      const c = crabAt(home, time, {...near, depth: 2}), later = crabAt(home, time+.1, {...near, depth: 2});
      assert.ok(Math.hypot(c.x-home.x, c.z-home.z) < scuttle.far[0]+.01);
      assert.ok(Math.hypot(c.x-later.x, c.z-later.z)/.1 < 4);
      if (home.sand) assert.ok(Math.abs(c.y-sandHeight(c.x, c.z)) < .05 && reefTop(c.x, c.z) >= sandDepth(-c.z)-.06, `${time}: a crab at ${c.x}, ${c.z} over ${sandDepth(-c.z)} is inside coral at ${reefTop(c.x, c.z)}`);
      else assert.ok(Math.abs(-c.y-reefTop(home.x, home.z)) < 1.2, `${-c.y} on coral at ${reefTop(home.x, home.z)}`);
    }
  }
  const [home] = crabsNear({x: 0, z: -10});
  assert.equal(crabAt(home, 3, {x: home.x, z: home.z, depth: sandDepth(-home.z)-1}).effort, 1);
  assert.equal(crabAt(home, 3, {x: home.x, z: home.z+12, depth: 2}).effort, 0);
});

test('most wide reefs have an octopus too, on top of a big coral', () => {
  const reefs = [[0, 0], [250, -30], [-250, -30], [0, 60], [-66, -450], [300, -700], [-400, -600]].flatMap(([x, z]) => reefsNear({x, z}, 150));
  const dens = reefs.map(reefDen).filter(Boolean);
  for (const place of reefs) if (place.id.startsWith('wreck/')) assert.ok(reefDen(place), 'every wreck has one');
  else assert.ok(!reefDen(place) || -reefDen(place).y < 9);
  assert.ok(dens.length >= reefs.length*.3, `${dens.length} of ${reefs.length}`);
  for (const den of dens) assert.ok(-den.y > 1.2 && -den.y < 13 && Math.abs(-den.y-reefTop(den.x, den.z)) < 1.2, `${-den.y} on coral at ${reefTop(den.x, den.z)}`);
});

test('an octopus slips down before one at another den comes up', () => {
  const life = new Lookout(), one = {x: 0, z: 0}, two = {x: 40, z: 0}, turtle = {x: 19, z: 0}, dt = 1/60, out = () => true;
  life.advance(one, turtle, dt, out);
  assert.deepEqual([life.home, life.out], [one, 1]);
  turtle.x = 21;
  const seen = [];
  for (let i = 0; i < 60*7; i++) {
    const was = {home: life.home, out: life.out};
    life.advance(two, turtle, dt, out);
    assert.ok(Math.abs(life.out-was.out) < .05);
    if (life.home.x !== was.home.x) seen.push(was.out);
  }
  assert.ok(seen.length === 1 && seen[0] < .05);
  assert.ok(life.home.x === two.x && life.out === 1);
  // One that's already out of sight doesn't hold up the next.
  turtle.x = two.x+hiding.seen+15;
  life.advance({x: turtle.x+5, z: 0}, turtle, dt, out);
  assert.ok(life.home.x === turtle.x+5 && life.out === 1);
  life.advance(null, turtle, dt, out);
  assert.equal(life.out, 0);
});

test('an octopus that has somewhere to go jets away from the turtle, and otherwise curls up and sinks', () => {
  const dt = 1/60, home = {x: 0, z: 0, y: -8, yaw: 1, scale: 1.5, perches: [{x: 3, z: 10, y: -9}, {x: 0, z: -9, y: -10}, {x: 40, z: -60, y: -9}]};
  const visit = (home, turtle) => {
    const life = new Lookout(), wants = () => Math.hypot(home.x-turtle.x, home.z-turtle.z) > hiding.shy, poses = [];
    for (let i = 0; i < 60*12; i++) {
      turtle.z = Math.max(5, turtle.z-4*dt);
      life.advance(home, turtle, dt, wants);
      poses.push({...life.pose, out: life.out, jet: life.jet});
    }
    return poses;
  };
  const away = visit(home, {x: 0, z: 14}), still = visit({...home, perches: []}, {x: 0, z: 14});
  for (const poses of [away, still]) for (const [i, p] of poses.entries()) if (i && poses[i-1].out > .02) {
    const was = poses[i-1];
    // It's always the same size, and every movement is smooth.
    assert.equal(p.scale, home.scale);
    assert.ok(Math.hypot(p.x-was.x, p.y-was.y, p.z-was.z) < .16 && Math.abs(p.effort-was.effort) < .06 && Math.abs(p.pitch-was.pitch) < .08);
  }
  // Away over the coral, with its arms out behind, to the perch on the far side.
  assert.ok(away.some(p => p.jet > .85 && p.effort < -.85 && p.pitch > 1));
  assert.ok(away.every(p => p.z < .01 && p.out > .02 || p.out <= .02));
  const last = away.findLast(p => p.out > .02);
  assert.ok(Math.hypot(last.x, last.z+9) < .1 && last.effort > .9 && last.y < -10-.8*hiding.deep*home.scale);
  // Its arms are in and its colour has changed before it sinks.
  assert.ok(still.every(p => p.jet === 0 && p.x === 0 && (p.y > home.y-.02 || p.effort > .5)));
  assert.ok(still.at(-1).out === 0 && still.at(-1).y < home.y-1);
});

test('an octopus with a box stays out with the turtle closer than it likes, and comes back up for the camera', () => {
  const dt = 1/60, home = {x: 0, z: 0, y: -8, yaw: 1, scale: 1.5, perches: [{x: 0, z: -9, y: -10}]};
  const turtle = {x: 0, z: 4, depth: 6}, life = new Lookout(), wants = () => Math.hypot(turtle.x, turtle.z) > hiding.shy;
  const run = (seconds, kept) => { for (let i = 0; i < seconds/dt; i++) life.advance(home, turtle, dt, wants, kept); };
  life.advance(home, {...turtle, z: 12}, dt, () => true);
  run(12, 1);
  assert.ok(life.there && !life.spot);
  // Once the box has gone, it jets off as usual. A box that comes then finds it on the other coral, where it stays.
  run(.5, 0);
  assert.ok(!life.there && life.spot);
  assert.deepEqual([life.rest.x, life.rest.z], [0, -9]);
  run(9, 1);
  assert.ok(life.there && Math.hypot(life.pose.x, life.pose.z+9) < .1);
  run(9, 0);
  assert.equal(life.out, 0);
  // It's all the way down, with the turtle right on top of it.
  Object.assign(turtle, {z: 0, depth: 7.5});
  run(3.4, 1);
  assert.equal(life.out, 0);
  run(hiding.emerges+.1, 2);
  assert.ok(life.there);
});

test('the turtle and the camera find a real octopus where it is, 4 m away', t => {
  t.mock.method(ReefFish.prototype, 'advance', () => {});
  const material = () => ({defines: {}, uniforms: {}, vertexShader: '', fragmentShader: ''}), scenes = {add() {}}, den = places.map(denOf).find(Boolean), life = wildlife(scenes, material, {}), turtle = {x: den.x, z: den.z+14, depth: 3, heading: 0, yaw: 0, speed: 0};
  const camera = {updateMatrixWorld() {}};
  let time = 60-den.phase%26, asked, looks = false;
  const run = seconds => { for (let i = 0; i < seconds*60; i++) life.draw(turtle, time += 1/60, false, {asked, looks, quiet: false, camera}); }, find = () => { let found = null; life.near(turtle, (kind, m, at) => { if (kind === 'octopus') found = {m, ...at}; }, 'octopus', 60); return found; };
  life.draw(turtle, time, false, {quiet: false, camera});
  for (let i = 0; i < 26 && !find()?.m.there; i++) run(1);
  asked = find().m;
  assert.ok(asked.there);
  turtle.z = den.z+4;
  run(30); // Longer than all the times it sits out and hides by itself.
  assert.ok(find() && Math.hypot(find().x-den.x, find().z-den.z) < .1 && asked.there);
  asked = null;
  run(10);
  assert.equal(find(), null);
});

test('divers near the shore never swim into the sand', t => {
  t.mock.method(ReefFish.prototype, 'advance', () => {}); // The small fish take a while, and don't matter here.
  const material = () => ({defines: {}, uniforms: {}, vertexShader: '', fragmentShader: ''});
  let met = 0;
  for (let seed = 1; seed <= 150; seed++) {
    const life = wildlife({add() {}}, material, {}), turtle = {x: 60+seed*.7, z: -40-seed%7*8, heading: Math.PI+(seed%5-2)*.3, depth: 3+seed%6};
    for (let t = 0; t < 95; t += .1) {
      life.draw(turtle, t, false, {seed, soon: true, camera: {updateMatrixWorld() {}}});
      for (const p of life.people) {
        assert.ok(p.depth < sandDepth(-p.z)-.5, `seed ${seed}: ${p.depth.toFixed(1)} m deep over ${sandDepth(-p.z).toFixed(1)} m of water`);
        met++;
      }
    }
  }
  assert.ok(met > 1000);
});
