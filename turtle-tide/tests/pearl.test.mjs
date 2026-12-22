import assert from 'node:assert/strict';
import test from 'node:test';
import { Air, capacity } from '../air.js';
import { ease, reach } from '../catching.js';
import { Encounters } from '../encounters.js';
import { Energy, fastest, fade, resting } from '../energy.js';
import { position, Shoal } from '../fish.js';
import { Guide } from '../guide.js';
import { coming, groups, lasts, Pearl } from '../pearl.js';
import { advance, clearLine, depthLimit, roomFor, step, swimmer } from '../swim.js';
import { play } from './player.mjs';

const game = {step, advance, swimmer, Shoal, Energy, Air, capacity, ease, Pearl, Encounters};
const steps = seconds => Math.round(seconds/step);
const far = (a,b) => Math.hypot(a.x-b.x,a.z-b.z,a.depth-b.depth);
const good = {air:capacity, score:50, calm:true, alone:true};
function turtle() {
  const body = swimmer(760, 20, 12, 0); // No reef for a long way ahead.
  body.speed = fastest;
  return body;
}
// Swim on in open water, with the pearl's own rules and nothing else about.
function swim(pearl, body, seconds, {options = () => good, steer = () => [0,0], watch = () => {}} = {}) {
  const seen = {found:0, groups:[]};
  for (let i=0; i<steps(seconds); i++) {
    const [horizontal,vertical] = steer(body,pearl);
    advance(body,horizontal,vertical,step);
    pearl.advance(body,i*step,options(i*step),()=>seen.found++,fish=>seen.groups.push(fish));
    if (watch(i*step,seen)) break;
  }
  return seen;
}
const chase = (body,pearl) => {
  const target = pearl.targets?.[0];
  if (!target) return [0,0];
  const angle = Math.atan2(target.x-body.x,body.z-target.z)-body.heading;
  return [Math.max(-1,Math.min(1,3*Math.atan2(Math.sin(angle),Math.cos(angle)))), Math.max(-1,Math.min(1,target.depth-body.depth))];
};
// Set the pearl going without having to find one first.
function going(seed = 1, size) {
  const pearl = new Pearl(seed,true,size), body = turtle();
  swim(pearl,body,60,{steer:chase,watch:()=>pearl.left>0});
  assert.ok(pearl.left>0);
  return {pearl,body};
}

test('the values make sense together', () => {
  assert.ok(coming.reach>=reach);
  assert.ok(Math.abs(groups.sizes.reduce((sum,[,chance])=>sum+chance,0)-1)<1e-9);
  assert.deepEqual(groups.sizes.map(([size])=>size),[3,5,8]);
  // Reaching the pearl and using all of it leaves some air before the warning.
  assert.ok(coming.away[1]/3.4+lasts+10<coming.air);
});

test('long dives: one or two pearls in four minutes, never with an animal, a warning or a breath', () => {
  for (const seed of [1,2,3,4,5,6]) {
    let was = null, first, animal = -Infinity, treat = -Infinity, seenAnimals = 0, group = null;
    const {offered, pearls} = play({...game, watch({time,body,air,treat:t,company,shoal}) {
      if (company.current) {
        assert.ok(!t.busy, 'an animal and a pearl at once');
        if (company.current!==group) {
          seenAnimals++;
          assert.ok(time-treat>=coming.apart-2*step);
        }
        animal = time;
      }
      group = company.current;
      if (t.floating || t.left) treat = time;
      const p = t.floating;
      if (p && !was) {
        first ??= time;
        assert.ok(shoal.collected.size>=coming.fish && time>=coming.first[0]);
        assert.ok(!air.warning && !air.breathing && air.level>=coming.air-.1);
        assert.ok(time-animal>=coming.apart-2*step);
        assert.ok(roomFor(p,coming.room-.1) && clearLine(body,p) && p.depth<=depthLimit(-p.z));
        const angle = Math.atan2(p.x-body.x,body.z-p.z)-body.heading;
        assert.ok(Math.abs(Math.atan2(Math.sin(angle),Math.cos(angle)))<=(coming.wide+1)*Math.PI/180);
        assert.ok(far(p,body)<=coming.away[1]+1 && Math.abs(p.depth-body.depth)<=coming.high+.1);
      }
      was = p;
    }},seed,{seconds:240});
    assert.ok(offered>=1 && offered<=3 && pearls>=1, `${offered} offered with seed ${seed}`);
    assert.ok(first<90 && seenAnimals>=1);
  }
});

test('the same seed gives the same pearls, and others differ', () => {
  const run = seed => play(game,seed,{seconds:120});
  assert.deepEqual(run(3),run(3));
  const trail = seed => {
    const {pearl,body} = going(seed), places = [];
    swim(pearl,body,8,{steer:chase,watch:()=>{ for (const s of pearl.shoals) if (!places.includes(s.x)) places.push(s.x); }});
    return places;
  };
  assert.deepEqual(trail(4),trail(4));
  assert.notDeepEqual(trail(4),trail(5));
});

test('a missed pearl drifts away, gives nothing, and another comes later', () => {
  const pearl = new Pearl(2), body = turtle(), offers = [];
  let was = null, gone;
  const away = (body,pearl) => pearl.floating ? [1,0] : [0,0];
  const seen = swim(pearl,body,200,{steer:away,watch:time=>{
    if (pearl.floating && !was) offers.push(time);
    if (!pearl.floating && was) gone ??= [time,was];
    was = pearl.floating;
    return offers.length===2;
  }});
  assert.equal(seen.found,0);
  assert.equal(pearl.left,0);
  assert.equal(offers.length,2);
  assert.ok(gone[0]-offers[0]<=coming.stays+coming.leaving+.1 && gone[1].leaving>coming.leaving-.02);
  assert.ok(offers[1]-gone[0]>=coming.missed[0]-.1);
});

test('nothing is offered when air is short, an animal is about or few fish are caught', () => {
  for (const change of [{air:coming.air-1},{alone:false},{calm:false},{score:coming.fish-1}]) {
    const pearl = new Pearl(1);
    swim(pearl,turtle(),70,{options:()=>({...good,...change}),watch:()=>assert.equal(pearl.floating,null)});
  }
});

test('the time lasts as long as it should, and energy then fades from full', () => {
  const {pearl,body} = going(), energy = new Energy();
  energy.level = .5;
  let time = 0;
  while (pearl.left) {
    swim(pearl,body,step,{steer:chase});
    energy.advance(step,pearl.left>0);
    if (pearl.left) assert.equal(energy.level,1);
    assert.ok(energy.speed<=fastest);
    time += step;
  }
  assert.ok(Math.abs(time-lasts)<.05);
  assert.ok(energy.level>.999);
  for (let i=0; i<steps(fade); i++) energy.advance(step);
  assert.ok(Math.abs(energy.level-resting-(1-resting)/Math.E)<.001);
});

test('touching one fish catches its whole group once, for every size', () => {
  for (const size of [3,5,8]) {
    const {pearl,body} = going(size,size), ids = new Set();
    const seen = swim(pearl,body,lasts,{steer:chase});
    assert.ok(seen.groups.length>=5, `${seen.groups.length} groups of ${size}`);
    for (const fish of seen.groups) {
      assert.equal(fish.length,size);
      for (const {f} of fish) {
        assert.ok(!ids.has(f.id));
        ids.add(f.id);
      }
    }
  }
});

test('groups stay close together, in open water, with the next always an easy swim away', () => {
  for (let seed=1; seed<=8; seed++) {
    const {pearl,body} = going(seed), known = new Set();
    let bare = 0;
    swim(pearl,body,lasts-4,{steer:chase,watch:time=>{
      const waiting = pearl.shoals.filter(s=>!s.leaving);
      bare = waiting.length ? 0 : bare+step;
      assert.ok(bare<1);
      for (const s of waiting) {
        const places = s.fish.map(f=>position(f,time));
        for (const p of places) assert.ok(Math.hypot(p.x-places[0].x,p.y-places[0].y,p.z-places[0].z)<2.4);
        if (known.has(s)) continue;
        known.add(s);
        assert.ok(roomFor(s,groups.room-.1) && s.depth>=groups.depth[0] && s.depth<=depthLimit(-s.z));
        assert.ok(places.every(p=>p.size<.05), 'a group appears at full size');
      }
      const [next] = waiting;
      if (next) assert.ok(far(next,body)<groups.gap[1]+5);
    }});
  }
});

test('when the time ends, a group about to be touched waits and the rest swim off', () => {
  let waited = 0;
  for (let seed=1; seed<=8; seed++) {
    const {pearl,body} = going(seed);
    swim(pearl,body,lasts+1,{steer:chase,watch:()=>!pearl.left});
    const near = pearl.shoals.find(s=>s.last), others = pearl.shoals.filter(s=>s!==near);
    const sizes = new Map(), seen = {groups:0};
    for (let i=0; i<steps(6) && pearl.shoals.length; i++) {
      const [h,v] = near && pearl.shoals.includes(near) ? chase(body,{targets:near.fish}) : [0,0];
      advance(body,h,v,step);
      pearl.advance(body,i*step,good,()=>{},fish=>{ if (near && fish[0].f===near.fish[0]) seen.groups++; });
      for (const s of pearl.shoals) {
        const {size} = position(s.fish[0],i*step), last = sizes.get(s);
        if (last!==undefined) assert.ok(Math.abs(size-last)<.05, 'a group vanishes');
        sizes.set(s,size);
      }
    }
    for (const s of others) if (sizes.has(s) && !pearl.shoals.includes(s)) assert.ok(s.leaving>1 || far(s,body)<3);
    assert.equal(pearl.shoals.length,0);
    if (near) waited += seen.groups;
  }
  assert.ok(waited>=1);
});

test('no new group comes during a warning or a breath, and the time still runs', () => {
  const {pearl,body} = going(), count = new Set(pearl.shoals);
  const {left} = pearl;
  swim(pearl,body,5,{options:()=>({...good,calm:false}),watch:()=>{ for (const s of pearl.shoals) assert.ok(count.has(s)); }});
  assert.ok(Math.abs(left-pearl.left-5)<.01);
  swim(pearl,body,1);
  assert.ok(pearl.shoals.some(s=>!count.has(s)));
});

test('turning round brings groups to where the turtle is heading', () => {
  let turned = 0;
  for (let seed=1; seed<=8; seed++) {
    const {pearl,body} = going(seed), {heading} = body;
    swim(pearl,body,3.1,{steer:()=>[1,0]});
    if (Math.cos(body.heading-heading)<-.9) turned++;
    swim(pearl,body,1.5);
    const next = pearl.targets[0];
    assert.ok((next.x-body.x)*Math.sin(body.heading)-(next.z-body.z)*Math.cos(body.heading)>0);
  }
  assert.equal(turned,8);
});

test('the guide points only to a pearl or its groups while they are there', () => {
  const {pearl,body} = going(6), guide = new Guide();
  let pointed = 0;
  swim(pearl,body,lasts-1,{steer:(b,p)=>{ const [h,v] = chase(b,p); return [h*.6,v*.6]; },watch:()=>{
    guide.advance(body,{nearby:pearl.targets},true,true,step);
    if (guide.target) {
      pointed++;
      assert.ok(guide.target.id.startsWith('shoal/') && pearl.targets.includes(guide.target));
    }
  }});
  assert.ok(pointed>steps(5));
});
