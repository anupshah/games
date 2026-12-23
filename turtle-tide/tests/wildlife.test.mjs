import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { placeOf, placesNear } from '../areas.js';
import { banks } from '../banks.js';
import { shell } from '../encounters.js';
import { roomFor, sandDepth } from '../swim.js';

// Only the shapes and the placing are tested here, so the drawing library does very little.
const three = `
  const set = {set() {}, setScalar() {}};
  export const DoubleSide = 2;
  export class Float32BufferAttribute { constructor(array) { this.array = array; } setX() {} }
  export const InstancedBufferAttribute = Float32BufferAttribute;
  export class BufferGeometry { setAttribute(name, {array}) { this[name] = array; } setIndex(faces) { this.faces = faces; } computeVertexNormals() {} }
  export class PlaneGeometry { rotateX() { return this; } }
  export class ShaderMaterial {}
  export class InstancedMesh { layers = set; instanceMatrix = {}; instanceColor = {setXYZ() {}}; setColorAt() {} setMatrixAt() {} }
  export class Color {}
  export class Object3D { position = set; rotation = set; scale = set; updateMatrix() {} }`;
registerHooks({
  resolve(name, context, next) {
    return name === 'three' ? {url: 'data:text/javascript,'+encodeURIComponent(three), shortCircuit: true} : next(name, context);
  }
});
const {aside, denOf, raysNear, scenery, schoolFish, wildlife} = await import('../wildlife.js');
const {sculpt} = await import('../sculpt.js');

const places = banks.flatMap((_, k) => [[0,0],[1,-1],[-2,-3],[0,-4]].map(([i, j]) => placeOf(k, i, j)).filter(Boolean));

test('schools stay under the surface, out of the rock and moving gently', () => {
  let inside = 0, all = 0;
  for (const place of places) for (let n = 0; n < scenery.school; n += 3) for (let t = 0; t < 80; t += 4) {
    const f = schoolFish(place, place.k, n, t), g = schoolFish(place, place.k, n, t+.1);
    assert.ok(f.depth-place.lower > .85 && f.depth < 14, `${f.depth}`);
    assert.ok(Math.hypot(f.x-place.x, f.z-place.z) < 30);
    assert.ok(Math.hypot(f.x-g.x, f.z-g.z, f.depth-g.depth)/.1 < 4);
    all++;
    // Measured to the middle of each crest, below its top.
    const {depths} = place.bank, sin = Math.sin(place.yaw), cos = Math.cos(place.yaw);
    const dx = f.x-place.x, dz = f.z-place.z, u = dx*cos-dz*sin, v = dx*sin+dz*cos;
    if (depths.some((d, i) => {
      const e = 2*i/(depths.length-1)-1;
      return f.depth-place.lower > d+.3 && Math.hypot(u-(i-(depths.length-1)/2)*4.2, v-place.bank.bend*e*e) < 2.2;
    })) inside++;
  }
  assert.ok(inside/all < .02, `${inside} of ${all} inside a rock`);
});

test('a school is the same again after leaving and coming back', () => {
  const [place] = placesNear(3, {x: 115, z: -110}, 40);
  assert.deepEqual(schoolFish(place, 3, 5, 40), schoolFish(place, 3, 5, 40));
});

test('scenery makes way for the turtle from any side', () => {
  for (let i = 0; i < 200; i++) {
    const a = i*2.4, near = .05+i*.008;
    const p = {x: 10+near*Math.sin(a), y: -6+near*.3*Math.cos(i), z: -90+near*Math.cos(a)};
    const q = aside(p, {x: 10, z: -90, depth: 6}, 1.7);
    assert.ok(Math.hypot(q.x-10, q.y+6, q.z+90) > shell+.6);
  }
});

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
  assert.ok(dens.length > places.length*.2 && dens.length < places.length*.8);
  for (const [place, den] of dens) {
    assert.deepEqual(denOf(place), den);
    assert.ok(Math.abs(den.y+place.lower+Math.min(...place.bank.depths)) < .5);
    // One step the way it faces is further from the middle of the bank's line.
    const side = p => Math.abs((p.x-place.x)*Math.sin(place.yaw)+(p.z-place.z)*Math.cos(place.yaw)
      -place.bank.bend*(2*place.bank.depths.indexOf(Math.min(...place.bank.depths))/(place.bank.depths.length-1)-1)**2);
    assert.ok(side({x: den.x+Math.sin(den.yaw), z: den.z-Math.cos(den.yaw)}) > side(den)+.9);
  }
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

test('divers near the shore never swim into the sand', () => {
  const material = () => ({defines: {}, uniforms: {}, vertexShader: '', fragmentShader: ''});
  let met = 0;
  for (let seed = 1; seed <= 150; seed++) {
    const life = wildlife({add() {}}, material, {}), turtle = {x: 60+seed*.7, z: -40-seed%7*8, heading: Math.PI+(seed%5-2)*.3, depth: 3+seed%6};
    for (let t = 0; t < 95; t += .1) {
      life.draw(turtle, t, false, {seed, soon: true});
      for (const p of life.people) {
        assert.ok(p.depth < sandDepth(-p.z)-.5, `seed ${seed}: ${p.depth.toFixed(1)} m deep over ${sandDepth(-p.z).toFixed(1)} m of water`);
        met++;
      }
    }
  }
  assert.ok(met > 1000);
});
