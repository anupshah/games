import test from 'node:test';
import assert from 'node:assert/strict';
import { colony, forms } from '../sea/gardens.js';
import { banks, buildBank } from '../sea/banks.js';
import { outcrops } from '../sea/outcrops.js';

test('colony meshes cross the root plane and fit their unit clearance sphere', () => {
  for (const kind of forms) for (const distant of [false,true]) {
    const {points,indices,shades} = colony(kind,distant);
    assert.equal(shades.length,points.length);
    assert.ok(shades.every(value=>Number.isFinite(value) && value>0));
    const heights = [];
    for (let i=0; i<points.length; i+=3) {
      assert.ok(Math.hypot(points[i],points[i+1],points[i+2])<=1,kind);
      heights.push(points[i+1]);
    }
    assert.ok(Math.min(...heights)<0 && Math.max(...heights)>0);
    assert.ok(indices.every(i=>i>=0 && i<heights.length));
  }
});

test('each reef grows all forms below the surface without changing its collision pass', () => {
  for (const site of [true,false,...banks]) {
    const build = typeof site==='boolean' ? outcrops : buildBank;
    const found = new Set();
    const rocks = build(site,({kind,y,h}) => {
      if (!forms.includes(kind)) return;
      assert.ok(y+h<=0);
      found.add(kind);
    });
    assert.deepEqual(found,new Set(forms));
    assert.deepEqual(rocks,build(site));
  }
});

test('distant colonies keep the crown and spread with fewer triangles', () => {
  for (const kind of forms) {
    const near = colony(kind), far = colony(kind,true);
    assert.ok(far.indices.length < near.indices.length*.7,kind);
    function profile({points}) {
      let height = 0, radius = 0;
      for (let i=0; i<points.length; i+=3) {
        height = Math.max(height,points[i+1]);
        radius = Math.max(radius,Math.hypot(points[i],points[i+2]));
      }
      return {height,radius};
    }
    const a = profile(near), b = profile(far);
    assert.ok(Math.abs(a.height-b.height)<.02,kind);
    assert.ok(Math.abs(a.radius-b.radius)<.06,kind);
  }
});

test('both detail levels share one root per seeded garden colony', () => {
  const counts = {antler:0,finger:0,plate:0,head:0};
  function count({kind,w,h,l}) {
    if (!forms.includes(kind)) return;
    // The renderer uses w as the clearance sphere radius.
    assert.ok(h<=w && l<=w);
    counts[kind]++;
  }
  outcrops(true,count);
  outcrops(false,count);
  for (const bank of banks) buildBank(bank,count);
  assert.deepEqual(counts,{antler:8287,finger:7539,plate:6878,head:7992});
});
