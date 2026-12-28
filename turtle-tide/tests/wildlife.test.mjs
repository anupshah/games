import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { placeOf } from '../sea/areas.js';
import { banks } from '../sea/banks.js';
import { facts } from '../screen/animal-facts.js';
import { at as grove } from '../sea/kelp.js';
import { living as resting } from '../life/otter.js';
import { Closer, closeup, showable, visible } from '../screen/look-closer.js';
import { posing } from '../life/posing.js';
import { fishes, ReefFish } from '../life/reef-fish.js';
import { reefAt, reefsNear, reefTop } from '../sea/reef-places.js';
import { sites } from '../sea/wrecks.js';
import { turned } from '../sea/sand.js';
import { roomFor, sandDepth, sandHeight } from '../turtle/swim.js';

// Only the shapes and the placing are tested here, so the drawing library does very little.
const three = `
  const set = {set() {}, setScalar() {}};
  export const DoubleSide = 2, DynamicDrawUsage = 1;
  export class Float32BufferAttribute { constructor(array) { this.array = array; } setX() {} setXYZ() {} setUsage() {} clearUpdateRanges() {} addUpdateRange() {} }
  export const InstancedBufferAttribute = Float32BufferAttribute;
  export class BufferGeometry { setAttribute(name, {array}) { this[name] = array; } setIndex(faces) { this.faces = faces; } computeVertexNormals() {} }
  export class PlaneGeometry { rotateX() { return this; } }
  export class ShaderMaterial {}
  export class InstancedMesh { layers = set; constructor(shape, paint, most) { this.geometry = shape; this.material = paint; this.instanceMatrix = new Float32BufferAttribute(new Float32Array(most*16)); this.instanceColor = new Float32BufferAttribute(new Float32Array(most*3)); } setColorAt() {} setMatrixAt(i, {x, y, z, scale}) { const o = i*16; this.instanceMatrix.array.set([scale, 0, 0], o); this.instanceMatrix.array.set([x, y, z], o+12); } }
  export class Color {}
  export class Frustum { setFromProjectionMatrix() {} intersectsSphere() { return true; } }
  export class Matrix4 { multiplyMatrices() {} }
  export class Sphere { center = set; }
  export class Object3D {
    matrix = {}; rotation = set;
    position = {set: (x, y, z) => Object.assign(this.matrix, {x, y, z})};
    scale = {set: x => { this.matrix.scale = x; }, setScalar: x => { this.matrix.scale = x; }};
    updateMatrix() {}
  }`;
globalThis.odd = []; // What was last drawn of the bigger reef animals, and how big from 0 to 1.
registerHooks({
  resolve(name, context, next) {
    const bodies = {'../people/diver-bodies.js': 'diverBodies', './curious-bodies.js': 'curiousBodies'}[name];
    const stub = name === 'three' ? three : bodies ? `export const ${bodies} = () => ({clear() { ${bodies === 'curiousBodies' ? 'odd.length = 0;' : ''} }, add(m, size) { ${bodies === 'curiousBodies' ? 'odd.push([m, size]);' : ''} }, done() {}});` : '';
    return stub ? {url: 'data:text/javascript,'+encodeURIComponent(stub), shortCircuit: true} : next(name, context);
  }
});
const {groundAt, hiding, leaving, Lookout, show} = await import('../life/octopus.js');
const {denOf, raysNear, reefDen, wildlife} = await import('../life/wildlife.js');
const {crabAt, crabsNear, scuttle} = await import('../life/crabs.js');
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
      const long = Math.hypot(to.x-home.x, to.z-home.z), only = {...home, perches: [to]}, look = new Lookout(only);
      if (long < hiding.hop[0] || long > hiding.hop[1]) continue;
      // The turtle comes from the other side.
      const near = (hiding.shy-.5)/long, swim = {x: home.x+(home.x-to.x)*near, z: home.z+(home.z-to.z)*near, depth: -home.y};
      look.advance(swim, .05, () => true);
      let went = false;
      for (let s = 0; s < 20; s += .05) {
        look.advance(swim, .05, () => false);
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

const dens = [...places.map(denOf), ...[[0, 0], [250, -30], [-250, -30], [0, 60], [-66, -450], [300, -700]].flatMap(([x, z]) => reefsNear({x, z}, 150)).map(reefDen)].filter(Boolean);

// What the game draws of the octopuses, from the pool that has their arms.
const drawnBy = meshes => {
  const mesh = meshes.find(m => m.material?.vertexShader?.includes('void arm('));
  return () => Array.from({length: mesh.count}, (_, i) => { const [x, y, z] = mesh.instanceMatrix.array.subarray(i*16+12); return {x, y, z}; });
};

test('an octopus never appears, vanishes or jumps where the player could see it, however the turtle swims round it', t => {
  t.mock.method(ReefFish.prototype, 'advance', () => {});
  const material = () => ({defines: {}, uniforms: {}, vertexShader: '', fragmentShader: ''}), dt = 1/20, visible = 48;
  let left = 0, most = 0, seen = 0;
  for (const [n, den] of dens.filter((_, i) => i%4 === 0).entries()) {
    const meshes = [], life = wildlife({add: m => meshes.push(m)}, material, {}), drawn = drawnBy(meshes), round = n*2.4;
    // Straight over it from far off, then back past it. The turtle waits beside it for a while on the way.
    const turtle = {x: den.x+65*Math.sin(round), z: den.z-65*Math.cos(round), depth: Math.max(1, -den.y-1.5), heading: round+Math.PI, yaw: round+Math.PI};
    let was = null;
    for (let i = 0; i < 48/dt; i++) {
      const s = i*dt, pace = s > 14 && s < 24 ? 0 : 5;
      if (s > 30 && s-dt <= 30) turtle.heading = turtle.yaw += 2.6;
      turtle.x += Math.sin(turtle.heading)*pace*dt;
      turtle.z -= Math.cos(turtle.heading)*pace*dt;
      life.draw(turtle, 30+n*5+s, false, {quiet: false, camera: {position: turtle, updateMatrixWorld() {}}});
      const now = drawn(), near = p => Math.hypot(p.x-turtle.x, p.z-turtle.z) < visible, same = (p, all) => all.some(q => Math.hypot(p.x-q.x, p.y-q.y, p.z-q.z) < 13*dt);
      most = Math.max(most, now.length);
      if (was) {
        for (const p of was) if (near(p)) assert.ok(same(p, now), `den ${n}: one vanished ${Math.hypot(p.x-turtle.x, p.z-turtle.z).toFixed(1)} m away after ${s.toFixed(1)} s`);
        for (const p of now) if (near(p)) { seen++; assert.ok(same(p, was), `den ${n}: one appeared ${Math.hypot(p.x-turtle.x, p.z-turtle.z).toFixed(1)} m away after ${s.toFixed(1)} s`); }
        if (!now.some(p => Math.hypot(p.x-den.x, p.z-den.z) < 20) && was.some(p => Math.hypot(p.x-den.x, p.z-den.z) < 20)) left++;
      }
      was = now;
    }
  }
  t.diagnostic(`${left} left, and at most ${most} at once`);
  assert.ok(left > 2 && seen > 1000 && most <= hiding.most);
});

test('an octopus that leaves goes on until it is out of sight, body first, over everything in its way', () => {
  const dt = 1/30;
  for (const [i, den] of dens.entries()) {
    const life = new Lookout(den), round = i*2.4, turtle = {x: den.x+3*Math.sin(round), z: den.z-3*Math.cos(round), depth: -den.y}, name = `den ${i}`;
    let was = null, ink = 0, s = 0;
    for (; s < 40 && !life.gone; s += dt) {
      life.advance(turtle, dt, () => true);
      ink += Number(!!life.ink);
      life.ink = null;
      const p = life.pose, away = Math.hypot(p.x-turtle.x, p.z-turtle.z), over = p.y+groundAt(p.x, p.z);
      assert.ok(life.flees && p.y < -.8, `${name} is ${p.y} deep`);
      // The first part of the way is off the coral that it sat on.
      if (Math.hypot(p.x-den.x, p.z-den.z) > 3) assert.ok(over > .25, `${name} is ${over.toFixed(2)} over the ground after ${s.toFixed(1)} s`);
      if (was) {
        assert.ok(Math.hypot(p.x-was.x, p.y-was.y, p.z-was.z) < 12*dt && Math.abs(turned(p.yaw-was.yaw)) < .35 && Math.abs(p.pitch-was.pitch) < .25, `${name} jumps after ${s.toFixed(1)} s`);
        // It can go almost straight up for a moment, to get over something tall.
        const way = Math.atan2(p.x-was.x, was.z-p.z), goes = Math.hypot(p.x-was.x, p.z-was.z) > 1*dt;
        if (s > 1.5) assert.ok((!goes || Math.abs(turned(way-p.yaw)) > 2.2) && p.effort < -.9 && p.pitch > .7, `${name} doesn't swim body first after ${s.toFixed(1)} s`);
      }
      was = {...p, away};
    }
    assert.ok(life.gone && was.away > hiding.seen-1 && s < 30, `${name} is ${was.away} m away after ${s} s`);
    assert.equal(ink, 1);
  }
});

test('an octopus that has somewhere to go jets there from the turtle, and otherwise curls up in its place, until the turtle comes closer', () => {
  const dt = 1/60, home = {x: 0, z: 0, y: -8, yaw: 1, scale: 1.5, perches: [{x: 3, z: 10, y: -9}, {x: 0, z: -9, y: -10}, {x: 40, z: -60, y: -9}]};
  const visit = (home, nearest) => {
    const turtle = {x: 0, z: 14, depth: 7}, life = new Lookout(home, () => 20), wants = () => Math.hypot(home.x-turtle.x, home.z-turtle.z) > hiding.shy, poses = [];
    for (let i = 0; i < 60*12; i++) {
      turtle.z = Math.max(nearest, turtle.z-4*dt);
      life.advance(turtle, dt, wants);
      poses.push({...life.pose, out: life.out, jet: life.jet, flees: life.flees});
    }
    return poses;
  };
  const away = visit(home, 5), still = visit({...home, perches: []}, 5), left = visit({...home, perches: []}, 2);
  for (const poses of [away, still, left]) for (const [i, p] of poses.entries()) if (i) {
    const was = poses[i-1];
    // It's always the same size, and every movement is smooth.
    assert.equal(p.scale, home.scale);
    assert.ok(Math.hypot(p.x-was.x, p.y-was.y, p.z-was.z) < .16 && Math.abs(p.effort-was.effort) < .15 && Math.abs(p.pitch-was.pitch) < .15);
  }
  // Away over the coral, with its arms out behind, to the perch on the far side, where it curls up and can still be seen.
  assert.ok(away.some(p => p.jet > .85 && p.effort < -.85 && p.pitch > 1));
  const last = away.at(-1);
  assert.ok(Math.hypot(last.x, last.z+9) < .1 && last.effort > .9 && Math.abs(last.y+10) < .01 && !last.flees);
  assert.ok(still.every(p => p.jet === 0 && p.x === 0 && p.y === home.y) && still.at(-1).effort > .9);
  assert.ok(left.at(-1).flees && left.at(-1).z < -15);
});

test('an octopus with a box stays out with the turtle closer than it likes, and comes out of its disguise for one', () => {
  const dt = 1/60, home = {x: 0, z: 0, y: -8, yaw: 1, scale: 1.5, perches: [{x: 0, z: -9, y: -10}]};
  const turtle = {x: 0, z: 5, depth: 6}, life = new Lookout(home, () => 20), wants = () => Math.hypot(turtle.x, turtle.z) > hiding.shy;
  const run = (seconds, kept) => { for (let i = 0; i < seconds/dt; i++) life.advance(turtle, dt, wants, kept); };
  life.advance({...turtle, z: 12}, dt, () => true);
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
  run(hiding.emerges+.1, 2);
  assert.ok(life.there && !life.flees);
  // It only leaves with a box if the turtle is right on top of it.
  Object.assign(turtle, {z: -7, depth: 9.5});
  run(2, 1);
  assert.ok(!life.flees);
  turtle.z = -9;
  run(.1, 1);
  assert.ok(life.flees);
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
  // Without its box it goes, or curls up in disguise.
  asked = null;
  run(10);
  assert.ok(!find()?.m.there || find().m.flees);
});

// A whole look at the octopus of a den, with the real camera of "Show me". The turtle is `far` from it, on the side that `round` says. Each frame says how long the
// camera has been there, and where everything is.
function lookAt(t, den, {far, round, aspect = 1, still = false, seeking = false, until = () => false}) {
  const material = () => ({defines: {}, uniforms: {}, vertexShader: '', fragmentShader: ''}), squirts = [], frames = [], dt = 1/60;
  const life = wildlife({add() {}}, material, {}, undefined, undefined, undefined, at => squirts.push({...at, age: closer.watched}));
  const turtle = {x: den.x+far*Math.sin(round), z: den.z-far*Math.cos(round), depth: Math.max(1, -den.y-3), heading: round+Math.PI, yaw: round+Math.PI, speed: 0};
  const behind = {x: turtle.x-2.8*Math.sin(turtle.yaw), y: 1-turtle.depth, z: turtle.z+2.8*Math.cos(turtle.yaw), yaw: turtle.yaw, pitch: -.2, roll: 0, tight: .6};
  const camera = {position: behind, updateMatrixWorld() {}}, closer = new Closer();
  let time = 60-den.phase%26, asked = null;
  const where = () => { let found = null; life.near(turtle, (kind, m, at) => { if (kind === 'octopus') found = {m, ...at}; }, 'octopus', 60); return found; };
  const draw = () => life.draw(turtle, time += dt, false, {asked, looks: closer.on, watched: closer.watched, found: closer.seeking, bold: true, quiet: false, camera, still});
  draw();
  const first = where();
  if (!first || Math.hypot(first.x-den.x, first.z-den.z) > .1) return null;
  asked = first.m;
  for (let i = 0; i < 60; i++) draw();
  if (!closer.begin({kind: 'octopus', ...where()}, {eye: {x: behind.x, z: behind.z, depth: -behind.y}, yaw: behind.yaw}, turtle, aspect, {still, seeking})) return null;
  const step = () => {
    closer.advance(dt, where());
    camera.position = closer.on ? closer.picture(behind) : behind;
    draw();
    const {x, y, z, yaw} = asked.pose, eye = camera.position, at = where() ?? den; // Its middle, once it's stretched out to jet.
    frames.push({age: closer.watched, on: closer.on, left: closer.leaving, x, y, z, yaw, eye: {...eye}, tone: asked.tone, out: asked.out, jet: asked.jet, spot: asked.spot,
      facing: Math.abs(turned(Math.atan2(eye.x-x, z-eye.z)-yaw)), off: Math.abs(turned(Math.atan2(x-eye.x, eye.z-z)-eye.yaw)),
      across: Math.tan(Math.abs(turned(Math.atan2(at.x-eye.x, eye.z-at.z)-eye.yaw)))/eye.tight/aspect,
      seen: visible({x: eye.x, z: eye.z, depth: -eye.y}, {x, z, depth: -y-.3}, 'octopus'), near: Math.hypot(x-turtle.x, y+.6+turtle.depth, z-turtle.z), far: Math.hypot(x-eye.x, y-eye.y, z-eye.z)});
  };
  for (let i = 0; i < 60*20 && closer.on && !until(closer); i++) step();
  return {frames, squirts, asked, closer, turtle, step, where};
}

test('for "Show me", an octopus turns to the camera, changes colour twice, squirts ink and swims away in view until it is out of sight', t => {
  t.mock.method(ReefFish.prototype, 'advance', () => {});
  let looks = 0, away = 0;
  for (const [i, den] of dens.entries()) {
    // Near and far in turn, each on a phone held both ways. Some are with reduced motion.
    const far = i%2 ? 11 : 3.5, still = i%5 === 2, look = lookAt(t, den, {far, round: i*2.4+far, aspect: i%4 < 2 ? 844/390 : 390/844, still});
    if (!look) continue;
    looks++;
    const {frames, squirts, asked, step} = look, there = frames.filter(f => f.age > 0), name = `den ${i} from ${far} m`;
    assert.ok(there.at(-1).age > closeup.longer.octopus-.1 && there.at(-1).age < closeup.longer.octopus+.1, name);
    if (Math.PI-there[0].facing < 1) away++;
    // It stays in its place and out, until it has done everything else.
    for (const f of there.filter(f => f.age < show.goes)) assert.ok(Math.hypot(f.x-den.x, f.z-den.z) < .01 && f.out === 1, `${name} left at ${f.age}`);
    for (const f of there.filter(f => f.age > posing.starts+1.6 && f.age < show.goes)) assert.ok(f.facing < .5, `${name} faces ${f.facing} off at ${f.age}`);
    // Both colours stay for a moment, and the ink comes with the first squeeze.
    const [[, blue], [dims, dark], [clears]] = show.changes;
    assert.ok(there.filter(f => f.tone === 1).length > (dims-blue)*60-3 && there.filter(f => f.tone === 2).length > (clears-dark)*60-3, name);
    assert.equal(squirts.length, 1);
    assert.ok(squirts[0].age >= show.goes && squirts[0].age < show.goes+.6, `${name} inks at ${squirts[0].age}`);
    // The camera watches it get smaller.
    const last = there.at(-1), way = there.filter(f => f.age > show.goes);
    assert.ok(asked.flees && last.far > 14 && last.far > way[0].far*2, `${name} is ${last.far} m off at the end`);
    for (const f of way) {
      assert.ok(f.across < .5, `${name} is ${f.across} of the way to the edge at ${f.age}`);
      assert.ok(f.near > 1.2, `${name} is ${f.near} m from the turtle`);
    }
    const share = way.filter(f => f.seen).length/way.length;
    assert.ok(share > .75, `${name} is in sight for ${share} of its way`);
    // It carries on after the camera has gone back, until the water hides it.
    for (let k = 0; k < 60*25 && !asked.gone; k++) step();
    assert.ok(asked.gone && !look.where() && Math.hypot(frames.at(-1).x-look.turtle.x, frames.at(-1).z-look.turtle.z) > hiding.seen-1, name);
    for (const [k, f] of frames.entries()) if (k) {
      const was = frames[k-1];
      // Never from one colour to the next in less than a second and a half. After the last it's back to its own.
      if (was.tone < 2.9) assert.ok(f.tone-was.tone > -1e-9 && f.tone-was.tone < 1/60/1.5, `${name} flashes at ${f.age}`);
      assert.ok(Math.hypot(f.x-was.x, f.y-was.y, f.z-was.z) < .2 && Math.abs(turned(f.yaw-was.yaw)) < .2, `${name} jumps at ${f.age}`);
    }
  }
  t.diagnostic(`${looks} looks, ${away} from behind`);
  assert.ok(looks > 15 && away > 3, `${looks} looks, ${away} from behind`);
});

test('a challenge to find an octopus still looks for four seconds, and it turns, goes blue-green and stays where it is', t => {
  t.mock.method(ReefFish.prototype, 'advance', () => {});
  let looks = 0;
  for (const [i, den] of dens.slice(0, 12).entries()) {
    const look = lookAt(t, den, {far: 12, round: i*2.4, seeking: true});
    if (!look) continue;
    looks++;
    const stopped = look.frames.filter((f, k) => k && Math.hypot(f.eye.x-look.frames[k-1].eye.x, f.eye.z-look.frames[k-1].eye.z) < 1e-6).length/60;
    assert.ok(stopped > closeup.stays-.1 && stopped < closeup.stays+1.2, `${stopped}`);
    assert.equal(look.squirts.length, 0);
    assert.ok(look.frames.every(f => f.out === 1 && !f.spot && f.tone >= 0) && look.frames.some(f => f.tone === 1));
    assert.ok(look.frames.filter(f => f.age > 1.9).every(f => f.facing < .5));
    for (let k = 0; k < 120; k++) look.step();
    assert.ok(look.asked.tone < .01 && look.asked.out === 1 && !look.asked.spot);
  }
  assert.ok(looks > 5);
});

test('coming back early from "Show me" stops the octopus before its ink, and lets it finish getting away after that', t => {
  t.mock.method(ReefFish.prototype, 'advance', () => {});
  let left = 0;
  for (const [i, den] of [...dens.entries()].filter(([i]) => i%4 === 0)) for (const after of [1.8, 3.5, show.goes+.6]) {
    const look = lookAt(t, den, {far: 9, round: i*2.4, until: closer => closer.watched > after});
    if (!look) continue;
    const {asked, squirts, closer} = look;
    closer.leave();
    for (let k = 0; k < 60*5; k++) look.step();
    assert.equal(squirts.length, Number(after > show.goes));
    assert.ok(asked.tone === 0, `${asked.tone}`);
    if (after < show.goes) assert.ok(asked.out === 1 && !asked.spot);
    else { left++; assert.ok(asked.flees && Math.hypot(asked.pose.x-den.x, asked.pose.z-den.z) > 10); }
  }
  assert.ok(left > 3, `${left}`);
});

test('each stroke for the camera swells the octopus, squeezes it with a surge, and glides', () => {
  const dt = 1/60, home = {x: 0, z: 0, y: -8, yaw: 1, scale: 1.5}, turtle = {x: 0, z: 15, depth: 4}, life = new Lookout(home, () => 20), frames = [];
  for (let age = 0; age < 9; age += dt) {
    const {x, z} = life.pose;
    life.advance(turtle, dt, () => true, 2, {age, eye: {x: 0, z: 9, depth: 6}, sees: () => true});
    if (life.flees) frames.push({u: frames.length*dt/leaving.shown.long, pace: Math.hypot(life.pose.x-x, life.pose.z-z)/dt, wide: Math.sin(life.pose.phase), jet: life.jet});
  }
  for (const k of [0, 1, 2]) {
    const part = (a, b) => frames.filter(f => f.u >= k+a && f.u < k+b), best = (list, by) => list.reduce((a, b) => by(b) > by(a) ? b : a);
    const all = part(.03, 1), widest = best(all, f => f.wide).u-k, narrowest = best(all, f => -f.wide).u-k, quickest = best(all, f => f.pace);
    assert.ok(widest < narrowest && Math.abs(quickest.u-k-narrowest) < .1, `${widest} ${narrowest} ${quickest.u}`);
    assert.ok(narrowest-widest > .15 && narrowest-widest < .3 && all.every(f => f.wide > -1.01));
    assert.ok(part(.6, .7).every(f => f.jet > .9), 'streamlined as it glides');
    assert.ok(part(.8, .9).every(f => f.pace > 0 && f.pace < quickest.pace*.85));
  }
});

// Which way each kind's face points, and how to turn it to point another way. The rest swim the way they face.
const swims = {way: m => m.yaw, set(m, yaw) { m.yaw = m.way = yaw; m.vx = m.vz = 0; }};
const faces = {
  octopus: {way: m => m.pose.yaw, set(m, yaw) { m.home.yaw = yaw; }},
  seahorse: {way: m => m.home.yaw+m.look, set(m, yaw) { m.look = yaw-m.home.yaw; }},
  // Only its neck bends, so it can start by looking as far to the other side as it goes.
  moray: {way: m => m.home.yaw+Math.atan(1.5*m.look), set(m, yaw) { m.look = turned(yaw-m.home.yaw) > 0 ? .8 : -.8; }},
  stingray: {way: (m, at) => (m.free ?? at).yaw, set(m, yaw, at) { m.free = {...at, yaw, y: 0, roll: 0, spin: 0, pace: .51}; }},
  // Upright with its belly to the camera, its nose points the other way.
  otter: {way: m => m.yaw+Math.PI, set(m, yaw) { m.yaw = yaw+Math.PI; }},
  ...Object.fromEntries(['puffer', 'lionfish', 'boxfish', 'garibaldi', ...Object.keys(fishes)].map(kind => [kind, swims]))
};
const spots = [[0, -20], [45, -30], [-63, -30], [-34, 66], [-39, -177], [-17, -160], [200, -20], [100, -400], [0, 60], [-250, -30], [250, -30], [300, -700]];

test('every animal that "Show me" goes to turns its face to the camera, smoothly and in its own place, and then carries on', t => {
  const material = () => ({defines: {}, uniforms: {}, vertexShader: '', fragmentShader: ''}), dt = 1/60;
  const wanted = Object.keys({...facts, ...fishes}).filter(kind => showable({kind}) && kind !== 'urchin'), count = {};
  for (const kind of wanted) assert.ok(faces[kind], `say which way a ${kind} faces`);
  const woods = {x: grove.x+resting.bed[0], z: grove.z+resting.bed[1]+5};
  // The kelp forest first, and the sand where the stingrays are.
  for (const [n, [x, z]] of [ [woods.x, woods.z], [woods.x+8, woods.z+8], [woods.x-7, woods.z+7], [44, 0], [-44, 0], ...spots].entries()) for (const seeking of [false, true]) {
    if (wanted.every(kind => count[kind] >= 2)) break;
    const life = wildlife({add() {}}, material, {}), turtle = {x, z, depth: 2, heading: n, yaw: n, speed: 3}, home = {x: x-2.8*Math.sin(n), y: -1.2, z: z+2.8*Math.cos(n), yaw: n, pitch: -.2, roll: 0, tight: .6};
    const camera = {position: home, updateMatrixWorld() {}};
    let time = 30+n*7, asked = null, closer = new Closer();
    const draw = () => { life.draw(turtle, time += dt, false, {asked, looks: closer.on, watched: closer.watched, found: closer.seeking, bold: true, quiet: false, camera}); };
    for (let i = 0; i < 30; i++) draw();
    const about = new Map();
    life.near(turtle, (kind, m, at = m) => { const far = Math.hypot(at.x-x, at.z-z); if (wanted.includes(kind) && far > 4 && far < 26 && !(far > about.get(kind)?.far)) about.set(kind, {m, far}); }, undefined, 60);
    for (const [kind, {m}] of about) {
      if ((count[kind] ?? 0) >= 2) continue;
      const where = () => { let found = null; life.near(turtle, (k, one, at = one) => { if (one === m) found = {m, x: at.x, z: at.z, depth: at.depth}; }, kind, 60); return found; };
      const {way, set} = faces[kind], frames = [], name = `${kind} at ${x}, ${z}${seeking ? ' for a challenge' : ''}`, first = where();
      closer = new Closer();
      if (!first || !closer.begin({kind, ...first}, {eye: {x: home.x, z: home.z, depth: -home.y}, yaw: n}, turtle, n%2 ? 390/844 : 844/390, {seeking, see: !seeking})) { closer = new Closer(); continue; }
      asked = m;
      let turnedAway = false;
      const step = () => {
        const was = where();
        closer.advance(dt, was);
        camera.position = closer.on ? closer.picture(home) : home;
        const eye = camera.position;
        if (!turnedAway && closer.watched > posing.starts-dt*2) {
          turnedAway = true;
          set(m, Math.atan2(was.x-eye.x, eye.z-was.z), was);
        }
        draw();
        const at = where();
        if (!at) return frames.push({lost: true});
        frames.push({...at, on: closer.on, age: closer.watched, turnedAway, way: way(m, {...at, yaw: 0}), eye: {...eye}, off: turned(way(m, {...at, yaw: 0})-Math.atan2(eye.x-at.x, at.z-eye.z)), aside: Math.abs(turned(Math.atan2(at.x-eye.x, eye.z-at.z)-eye.yaw))});
      };
      for (let i = 0; i < 60*20 && closer.on; i++) step();
      const looked = frames.filter(f => f.age > posing.starts);
      asked = null;
      for (let i = 0; i < 60*4; i++) step();
      count[kind] = (count[kind] ?? 0)+1;
      assert.ok(looked.length > 3*60 && (kind === 'octopus' ? looked : frames).every(f => !f.lost), `${name} was lost`);
      // The octopus swims away after 5 seconds, which has a test of its own.
      const still = looked.filter(f => f.age > 1.8 && f.age < 4);
      assert.ok(Math.abs(looked[0].off) > (kind === 'moray' ? .5 : 1.8), `${name} started ${looked[0].off} from the camera`);
      for (const f of still) {
        assert.ok(Math.abs(f.off) < 1.1, `${name} is ${f.off} from facing the camera after ${f.age} s`);
        assert.ok(f.aside < .35, `${name} is ${f.aside} from the middle after ${f.age} s`);
      }
      for (const [k, f] of frames.entries()) {
        const was = frames[k-1];
        if (!was?.turnedAway || !f.on || was.age !== null && was.age < posing.starts+dt || kind === 'octopus' && (f.age === null || f.age > 4)) continue;
        assert.ok(Math.abs(turned(f.way-was.way)) < 6*dt, `${name} snaps round at ${f.age}`);
        assert.ok(Math.hypot(f.x-was.x, f.z-was.z, f.depth-was.depth) < 2.5*dt, `${name} jumps at ${f.age}`);
      }
      if (kind !== 'stingray') continue;
      // It has gone back to its round, with no jump on the way.
      for (const [k, f] of frames.entries()) if (k && frames[k-1].turnedAway) assert.ok(Math.hypot(f.x-frames[k-1].x, f.z-frames[k-1].z) < 1.7*dt && Math.abs(turned(f.way-frames[k-1].way)) < 3*dt, `${name} jumps after ${k*dt} s`);
      for (let i = 0; i < 60*20; i++) step();
      assert.ok(!m.free, name);
    }
    asked = null;
    closer = new Closer();
  }
  assert.deepEqual(wanted.filter(kind => !count[kind]), []);
});

test('a small fish that "Show me" looks at stays full size, and stays there if the game changes to drawing fewer', () => {
  const small = new ReefFish(), swim = {x: 45, z: -30, depth: 2, heading: 0, speed: 0};
  small.advance(swim, 30, 1/60, false);
  for (let i = 0; i < 60; i++) small.advance(swim, 30+i/60, 1/60, false);
  // The last of its group is the first to go.
  const group = small.groups.find(h => h.fish.length > 4), asked = group.fish.at(-1);
  const drawn = (economy, one) => { const all = []; small.advance(swim, 32, 1/60, economy, f => all.push(f), one); return all; };
  assert.ok(!drawn(true, null).includes(asked) && drawn(true, asked).includes(asked) && asked.whole);
  assert.ok(drawn(false, null).includes(asked) && !asked.whole);
});

test('pressed late, from as far away as it is ever offered, "Show me" always finds the animal at full size and in view', () => {
  const material = () => ({defines: {}, uniforms: {}, vertexShader: '', fragmentShader: ''}), dt = 1/20, kinds = Object.keys({...facts, ...fishes}).filter(kind => showable({kind}) && kind !== 'urchin');
  const looks = {}, tries = {}, far = {}, bed = {x: grove.x+resting.bed[0], z: grove.z+resting.bed[1]+5};
  // `out` is how far the turtle has swum from it when the button is pressed.
  for (const [n, [x, z]] of [[bed.x, bed.z], [44, 0], ...spots].entries()) for (const [o, out] of [14, 26, 31, 45].entries()) for (const seeking of [false, true]) for (const [k, kind] of kinds.entries()) {
    // Two of the distances for each kind, and the other two for its challenge.
    if ((k+o+Number(seeking))%2) continue;
    const name = `${kind} from ${out} m, ${n}${seeking ? ' for a challenge' : ''}`, key = `${kind} ${seeking} ${out}`;
    if (looks[key] || tries[key] >= (out > 40 ? 2 : 9)) continue;
    const meshes = [], life = wildlife({add: m => meshes.push(m)}, material, {}), turtle = {x, z, depth: 2, heading: n, yaw: n, speed: 0}, closer = new Closer();
    let time = 40+n*7, economy = !!(n%2), asked = null;
    const behind = () => ({x: turtle.x-2.8*Math.sin(turtle.yaw), y: 1-turtle.depth, z: turtle.z+2.8*Math.cos(turtle.yaw), yaw: turtle.yaw, pitch: -.2, roll: 0, tight: .6}), camera = {position: behind(), updateMatrixWorld() {}};
    const draw = () => life.draw(turtle, time += dt, economy, {asked, looks: closer.on, watched: closer.watched, found: closer.seeking, bold: true, quiet: false, camera});
    // As in main.js.
    const find = a => {
      let found = null, least = 5;
      life.near(turtle, (k, m, at = m) => { const off = k !== a.kind ? Infinity : m === a.m ? 0 : Math.hypot(at.x-a.x, at.z-a.z); if (off < least) [found, least] = [{m, x: at.x, depth: at.depth, z: at.z}, off]; }, a.kind, 60);
      return found;
    };
    for (let i = 0; i < 20; i++) draw();
    let a = null;
    life.near(turtle, (k, m, at = m) => { if (!a && k === kind && Math.hypot(at.x-x, at.z-z) > 3) a = {kind, m, x: at.x, z: at.z, depth: at.depth}; }, kind, 22);
    if (!a) continue;
    tries[key] = (tries[key] ?? 0)+1;
    // The turtle swims straight on past it and away.
    const way = Math.atan2(x-a.x, a.z-z), home = {x: a.x, z: a.z, depth: a.depth};
    Object.assign(turtle, {heading: way, yaw: way, speed: 3});
    const box = {...a, gone: true}, now = {kind, at: seeking && a.m.home ? home : a};
    asked = seeking ? null : a.m; // One with a box stays out.
    const off = () => Math.hypot(a.x-turtle.x, a.z-turtle.z), offered = () => seeking ? closer.sought : closer.offered && box;
    // Only the last few metres matter, except for the otter, which is only in clear view once it has come to the turtle.
    const skips = kind === 'otter' ? 0 : Math.max(0, out-off()-7);
    turtle.x += skips*Math.sin(way);
    turtle.z -= skips*Math.cos(way);
    while (off() < out) {
      for (let i = 0; i < 2; i++) {
        turtle.x += 3*dt*Math.sin(way);
        turtle.z -= 3*dt*Math.cos(way);
        if (!i) draw();
      }
      camera.position = behind();
      draw();
      const eye = {x: camera.position.x, z: camera.position.z, depth: -camera.position.y};
      if (seeking) closer.seek({now, done: false, shown: true, age: 9}, find, turtle, eye, n%3 ? 390/844 : 844/390, 2*dt);
      else closer.offer(box, find, turtle, eye, n%3 ? 390/844 : 844/390, 2*dt);
    }
    const it = offered(), at = it && find(it), away = at && Math.hypot(at.x-turtle.x, at.z-turtle.z);
    // The otter can come along with the turtle.
    if (it) assert.ok(!at || away < closeup.far+closeup.checks*3+1, `${name} is offered from ${away} m`);
    if (!at) continue;
    Object.assign(it, at);
    if (!closer.begin(it, {eye: {x: camera.position.x, z: camera.position.z, depth: -camera.position.y}, yaw: way}, turtle, n%3 ? 390/844 : 844/390, {seeking})) continue;
    asked = it.m;
    turtle.speed = 0;
    looks[key] = (looks[key] ?? 0)+1;
    far[kind] = Math.max(far[kind] ?? 0, away);
    let frames = 0, clear = 0;
    while (closer.on && !closer.leaving) {
      const is = find(it);
      closer.advance(dt, is);
      camera.position = closer.on ? closer.picture(behind()) : behind();
      if (closer.watched > .5) economy = true; // A slow phone changes to drawing less.
      draw();
      if (!closer.watched || closer.watched < .3 || kind === 'octopus' && closer.watched > show.goes) continue;
      const there = find(it), eye = camera.position;
      assert.ok(there && there.m === it.m, `${name} has gone after ${closer.watched} s`);
      frames++;
      let size = odd.find(([m]) => m === it.m)?.[1] ?? 0;
      for (const m of meshes) if (m.instanceMatrix) for (let i = 0; i < m.count; i++) {
        const o = m.instanceMatrix.array.subarray(i*16, i*16+16);
        // The octopus is drawn a little below its middle.
        if (Math.hypot(o[12]-there.x, o[14]-there.z) < .02 && Math.abs(-o[13]-there.depth) < .5) size = Math.max(size, Math.hypot(o[0], o[1], o[2])/(fishes[kind] ? it.m.long : it.m.pose?.scale ?? .95));
      }
      assert.ok(size > .99, `${name} is drawn ${size} of its size after ${closer.watched} s`);
      if (fishes[kind]) assert.ok(it.m.whole, name);
      // A moray eel's head is this far out of its hole.
      const ahead = kind === 'moray' ? .8 : 0, yaw = it.m.home?.yaw ?? 0, head = {x: there.x+ahead*Math.sin(yaw), z: there.z-ahead*Math.cos(yaw)};
      const across = Math.tan(Math.abs(turned(Math.atan2(head.x-eye.x, eye.z-head.z)-eye.yaw)))/eye.tight/(n%3 ? 390/844 : 844/390);
      assert.ok(across < .7, `${name} is ${across} of the way to the edge`);
      clear += visible({x: eye.x, z: eye.z, depth: -eye.y}, there, kind);
    }
    assert.ok(frames > 40 && clear > frames*.6, `${name} is in sight for ${clear} of ${frames}`);
  }
  // The otter swims along with the turtle.
  for (const kind of kinds) assert.ok(far[kind] > (kind === 'otter' ? 2 : 18), `${kind} was only shown from ${far[kind]} m`);
});

test('divers near the shore never swim into the sand', t => {
  t.mock.method(ReefFish.prototype, 'advance', () => {}); // The small fish take a while, and don't matter here.
  const material = () => ({defines: {}, uniforms: {}, vertexShader: '', fragmentShader: ''});
  let met = 0;
  for (let seed = 1; seed <= 150; seed++) {
    if (seed%4 > 1) continue;
    const life = wildlife({add() {}}, material, {}), turtle = {x: 60+seed*.7, z: -40-seed%7*8, heading: Math.PI+(seed%5-2)*.3, depth: 3+seed%6};
    for (let t = 0; t < 95; t += .1) {
      life.draw(turtle, t, false, {seed, soon: true, camera: {updateMatrixWorld() {}}});
      for (const p of life.people) {
        assert.ok(p.depth < sandDepth(-p.z)-.5, `seed ${seed}: ${p.depth.toFixed(1)} m deep over ${sandDepth(-p.z).toFixed(1)} m of water`);
        met++;
      }
    }
  }
  assert.ok(met > 500);
});
