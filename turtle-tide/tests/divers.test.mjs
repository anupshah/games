import assert from 'node:assert/strict';
import test from 'node:test';
import { nearestPlace } from '../sea/areas.js';
import { banks } from '../sea/banks.js';
import { diversNear, diving } from '../people/divers.js';
import { Encounters, pacing } from '../life/encounters.js';
import { reefsNear } from '../sea/reef-places.js';
import { deepest, roomFor, sandDepth } from '../turtle/swim.js';

const full = {level:90, breathing:false};
// Beside the places near the start, where a player is likely to go.
const beside = [];
for (let z=-60; z>-900; z-=140) for (let x=-300; x<=300; x+=150) {
  banks.forEach((_,k)=>{ const p = nearestPlace(k,{x,z}); if (p) beside.push({x:p.x+20,z:p.z}); });
  for (const p of reefsNear({x,z},60)) beside.push({x:p.x+15,z:p.z});
}

test('pairs of divers keep to the reefs and pillars, clear of the rock and the sand', t => {
  let met = 0, places = 0, far = 0;
  for (const [i,point] of beside.entries()) {
    const people = diversNear(point,i*7,i);
    places += people.length>0;
    assert.ok(people.length<=diving.most);
    for (const p of people) {
      met++;
      assert.ok(roomFor(p,.7), `in the rock at ${p.x.toFixed(0)}, ${p.z.toFixed(0)}`);
      assert.ok(p.depth>1 && p.depth<deepest(p)+.8 && p.depth<sandDepth(-p.z)-.4, `${p.depth.toFixed(1)} m deep`);
      far = Math.max(far,Math.hypot(p.x-point.x,p.z-point.z));
    }
  }
  t.diagnostic(`${met} divers at ${places} of ${beside.length} places`);
  assert.ok(met>200 && places>beside.length*.5 && far<diving.seen);
});

test('they swim slowly and smoothly, two together, and the same way each time', () => {
  let checked = 0, paired = 0;
  for (const [i,point] of beside.entries()) {
    const at = time=>diversNear(point,time,i);
    const now = at(20), next = at(20.1);
    assert.deepEqual(now,at(20));
    if (!now.length || next.length!==now.length) continue;
    checked++;
    now.forEach((p,k)=>{
      const q = next[k], moved = Math.hypot(q.x-p.x,q.z-p.z);
      assert.ok(moved<.15, `${(moved*10).toFixed(1)} m a second`);
      assert.ok(Math.abs(Math.sin(q.yaw-p.yaw))<.25);
    });
    // Two pairs at one place keep to opposite sides of it.
    for (const p of now) for (const q of now) if (p.home===q.home && p.own<q.own) {
      const away = Math.hypot(p.x-q.x,p.z-q.z);
      if (away<=diving.apart+.4) paired++; // The swell moves each of them a little.
      else assert.ok(away>5,`${away.toFixed(1)} m apart`);
    }
  }
  assert.ok(checked>40 && paired>40);
});

test('nobody vanishes or appears near the turtle as it swims by', () => {
  let seen = 0;
  for (let run=0; run<40; run++) {
    let x = (run%15-7)*40, z = -60-run%11*45, was = [];
    for (let time=0; time<150 && z<0; time+=.2) {
      const heading = run*2.4+.3*Math.sin(time*.1);
      x += Math.sin(heading)*.84;
      z -= Math.cos(heading)*.84;
      const now = diversNear({x,z},time,1+run*977), near = (a,b)=>a.own===b.own && Math.hypot(a.x-b.x,a.z-b.z)<.5;
      for (const [some,rest] of time ? [[was,now],[now,was]] : []) for (const p of some) {
        if (Math.hypot(p.x-x,p.z-z)>diving.seen-1.5) continue;
        seen++;
        assert.ok(rest.some(q=>near(p,q)), `${Math.hypot(p.x-x,p.z-z).toFixed(0)} m away`);
      }
      was = now;
    }
  }
  assert.ok(seen>4000);
});

test('a dangerous animal never swims through them', t => {
  let least = Infinity, planned = 0, refused = 0;
  for (const [i,point] of beside.entries()) for (const kind of ['shark','jellyfish']) for (const turn of [0,1.6,3.1,4.7]) {
    const body = {x:point.x-40*Math.sin(turn),z:point.z+40*Math.cos(turn),depth:7,heading:turn,yaw:turn,speed:4,turn:0,avoid:0,pitch:0};
    const free = new Encounters(i,kind), careful = new Encounters(i,kind), time = i*11;
    careful.divers = (place,later)=>diversNear(place,time+later,i);
    const group = careful.plan(kind,body,1);
    if (!group) {
      refused += !!free.plan(kind,body,1);
      continue;
    }
    planned++;
    careful.current = group;
    for (let s=0; s<120*25 && careful.current; s++) {
      careful.advance(body,full);
      if (s%60) continue;
      for (const p of diversNear(group.members[0],time+s/120,i)) for (const m of group.members) {
        least = Math.min(least,Math.hypot(p.x-m.x,p.z-m.z,p.depth-m.depth));
      }
    }
  }
  t.diagnostic(`${planned} planned, ${refused} refused for a diver, nearest ${least.toFixed(1)} m`);
  assert.ok(planned>40 && refused>0 && least>pacing.divers-2.5);
});
