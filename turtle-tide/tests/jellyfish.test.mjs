import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { cycle, rise, squeeze, sway, trail } from '../life/jellyfish.js';
import { animals, bodyOf, spheres } from '../life/encounters.js';

// Enough of Three.js to build the animals and look at their corners.
registerHooks({resolve: (name, context, next) => name !== 'three' ? next(name, context) : {shortCircuit: true, url: 'data:text/javascript,'+encodeURIComponent(`
  export const DoubleSide = 2;
  export class Float32BufferAttribute { constructor(array) { this.array = array; } }
  export class InstancedBufferAttribute extends Float32BufferAttribute { setX(i,x) { this.array[i] = x; } }
  export class BufferGeometry { attributes = {}; setAttribute(name,value) { this.attributes[name] = value; } setIndex(faces) { this.faces = faces; } computeVertexNormals() {} }
  export class InstancedMesh { layers = {set() {}}; constructor(geometry,material) { Object.assign(this,{geometry,material}); } setColorAt() {} setMatrixAt() {} }
  export class Color {}
  export class Object3D { position = {set() {}}; rotation = {set() {}}; scale = {setScalar() {}}; updateMatrix() {} }`)}});
const {creatures} = await import('../life/creatures.js');
const {jaws} = await import('../life/sharks.js');
const shapes = {};
creatures({add({geometry, material: {paint}}) {
  const name = /narrow stripes/.test(paint) ? 'tiger' : /A black patch/.test(paint) ? 'white' : /strand/.test(paint) ? 'jellyfish' : '';
  shapes[name] ??= geometry; // The first of each is the one that is seen up close.
}}, (paint, extra, displacement) => ({paint, displacement, vertexShader: '', fragmentShader: '', defines: {}, uniforms: {}})).prepare();
function corners(name) {
  const {array} = shapes[name].attributes.position;
  return Array.from({length: array.length/3}, (_, i) => array.slice(3*i, 3*i+3));
}

// Run the graphics card's sums here, on one point.
const smoothstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x-a)/(b-a))); return t*t*(3-2*t); };
const lines = sway.replaceAll('float ', 'let ').replace(/p\.xz \*= ([^;]+);/g, '{const k = $1; p.x *= k; p.z *= k;}').replaceAll('atan(', 'Math.atan2(');
const drawn = new Function('p', 'position', 'beat', 'smoothstep', 'fract', 'pow', 'sin', 'cos', 'max', lines+'return p;');
const move = ([x, y, z], beat) => drawn({x, y, z}, {x, y, z}, beat, smoothstep, v => v-Math.floor(v), Math.pow, Math.sin, Math.cos, Math.max);

test('the part that stings moves exactly as the page draws it', () => {
  for (let beat = 0; beat < 9; beat += .0371) for (let up = .6; up > -3.2; up -= .13) {
    const p = trail(beat, up);
    // Opposite sides, so each tentacle's own wriggle nearly cancels out.
    const around = Array.from({length: 24}, (_, i) => i*Math.PI/12).map(a => move([.5*Math.cos(a), up, .5*Math.sin(a)], beat));
    const middle = key => around.reduce((sum, q) => sum+q[key], 0)/around.length;
    assert.ok(Math.abs(middle('x')-p.right) < .03 && Math.abs(middle('z')-p.back) < .03, `${beat} ${up}`);
    assert.ok(Math.abs(middle('y')-up-p.up) < 1e-3);
    if (up > -.2) assert.ok(around.every(q => Math.abs(Math.hypot(q.x, q.z)-.5*p.width) < 1e-3));
  }
});

test('every part that stings is inside the drawn jellyfish, through the whole pulse', t => {
  const points = corners('jellyfish'), m = {x: 0, z: 0, depth: 0, yaw: 0, pitch: 0};
  let least = Infinity;
  for (let beat = 0; beat < 12; beat += .083) {
    const now = points.map(p => move(p, beat));
    spheres('jellyfish', {...m, beat}, (x, depth, z, radius, i) => {
      // Look at the ring of tentacles or bell round the middle of each part.
      const level = now.filter(p => Math.abs(p.y+depth) < .12), sides = [0, 1, 2, 3].map(q => Math.max(...level.map(p => {
        const a = q*Math.PI/2;
        return (p.x-x)*Math.cos(a)+(p.z-z)*Math.sin(a);
      })));
      least = Math.min(least, Math.min(...sides)/radius);
      assert.ok(Math.min(...sides) > radius*.8, `part ${i} at ${beat.toFixed(2)}: ${sides.map(s => s.toFixed(2))} for ${radius.toFixed(2)}`);
    });
  }
  t.diagnostic(`the drawn body reaches at least ${least.toFixed(2)} times as far out as the part that stings`);
});

test('the tentacles hang close to the lowest part that stings', () => {
  const ends = Math.min(...corners('jellyfish').map(([, y]) => y)), [, up, radius] = animals.jellyfish.body.at(-1);
  assert.ok(up-radius > ends && up-radius < ends+.6, `${ends}`);
});

test('it squeezes quickly, opens slowly and rises with each squeeze, without a jump', () => {
  let last = [squeeze(0), rise(0)], growing = 0;
  for (let beat = .002; beat <= 3; beat += .002) {
    const now = [squeeze(beat), rise(beat)];
    assert.ok(Math.abs(now[0]-last[0]) < .02 && Math.abs(now[1]-last[1]) < .003);
    growing += now[0] > last[0];
    last = now;
  }
  assert.ok(growing/1500 < .35);
  assert.ok(Math.abs(rise(1)-rise(0)) < 1e-9 && cycle > 1.5 && cycle < 4);
  // The ends of the tentacles follow later than the top.
  const top = beat => trail(beat, -.4).width, low = beat => trail(beat, -2.8).width;
  const tightest = width => Array.from({length: 200}, (_, i) => 1+i/200).reduce((a, b) => width(b) < width(a) ? b : a);
  assert.ok(tightest(low)-tightest(top) > .2);
});

test('every part of each shark that bites is inside its drawn body', t => {
  for (const breed of ['white', 'tiger']) {
    const points = corners(breed);
    let least = Infinity;
    for (const [ahead, up, radius] of bodyOf('shark', {breed})) {
      // The page draws them facing -Z.
      const level = points.filter(([, , z]) => Math.abs(z+ahead) < .32);
      const reach = [level.map(([x]) => x), level.map(([x]) => -x), level.map(([, y]) => y-up), level.map(([, y]) => up-y)].map(v => Math.max(...v));
      least = Math.min(least, Math.min(...reach)/radius);
      assert.ok(Math.min(...reach) > radius, `${breed} at ${ahead}: ${reach.map(v => v.toFixed(2))} for ${radius}`);
    }
    t.diagnostic(`${breed}: the drawn body reaches at least ${least.toFixed(2)} times as far out`);
  }
});

test('the two sharks have clearly different outlines', () => {
  const outline = breed => {
    const points = corners(breed), fin = Math.max(...points.filter(([, , z]) => Math.abs(z) < .8).map(([, y]) => y));
    const tail = points.filter(([, , z]) => z > 1.7).map(([, y]) => y);
    return {fin, even: -Math.min(...tail)/Math.max(...tail), nose: Math.max(...points.filter(([, , z]) => z < Math.min(...points.map(p => p[2]))+.12).map(([x]) => x))};
  };
  const [white, tiger] = ['white', 'tiger'].map(outline);
  assert.ok(white.fin > tiger.fin*1.3, `fins ${white.fin} and ${tiger.fin}`);
  assert.ok(white.even > tiger.even*1.5, `tails ${white.even} and ${tiger.even}`);
  assert.ok(tiger.nose > white.nose*1.4, `noses ${tiger.nose} and ${white.nose}`);
});

test('a great white that bites has a top lip that arches, with the corners lowest, and its skin stays in one piece', t => {
  const {hinge: [up, back], open, lift, gums} = jaws.white, marks = shapes.white.attributes.marks.array;
  const points = corners('white').map((p, i) => ({p, share: marks[2*i], own: marks[2*i+1]}));
  // The same sums as `gape` in creatures.js, for a shark that's far off and for one at the end of its bite.
  const height = ({p: [, y, z], share, own}, bite) => {
    const turned = Math.max(share, 0)*open[bite ? 2 : 0]+Math.min(share, 0)*lift*bite, push = Math.max(own-1, 0)*bite;
    return up+(y-push*gums[0]-up)*Math.cos(turned)+(z-push*gums[1]-back)*Math.sin(turned);
  };
  const mean = (list, bite) => list.reduce((sum, q) => sum+height(q, bite), 0)/list.length;
  const middle = points.filter(({p: [x], own}) => own > 1.9 && Math.abs(x) < .06), ends = points.filter(({p: [, , z], own}) => own >= 1 && z > jaws.white.back-.03);
  assert.ok(middle.length && ends.length);
  const arch = bite => mean(middle, bite)-mean(ends, bite);
  t.diagnostic(`the arch is ${arch(0).toFixed(2)} m high when shut and ${arch(1).toFixed(2)} m in a bite`);
  assert.ok(arch(1) > .15 && arch(0) < .08);
  const known = new Map();
  // The lips part, but everything behind the corners has to stay joined.
  for (const {p, share, own} of points) if (!own && p[2] >= jaws.white.back-1e-6) {
    const key = p.map(n => n.toFixed(5)).join();
    if (known.has(key)) assert.ok(Math.abs(known.get(key)-share) < 1e-6, `${key} moves in two ways`);
    known.set(key, share);
  }
});
