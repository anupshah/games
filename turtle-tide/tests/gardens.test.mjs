import test from 'node:test';
import assert from 'node:assert/strict';
import { colony, forms } from '../gardens.js';
import { banks, buildBank } from '../banks.js';
import { outcrops } from '../outcrops.js';

test('colony meshes cross the root plane and fit their unit clearance sphere', () => {
  for (const kind of forms) {
    const {points,indices} = colony(kind);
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
