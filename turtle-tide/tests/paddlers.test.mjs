import assert from 'node:assert/strict';
import test from 'node:test';
import { Air, capacity } from '../turtle/air.js';
import { ease } from '../turtle/catching.js';
import { Litter, littering } from '../people/litter.js';
import { nudge } from '../turtle/nudge.js';
import { dropping, folk, frame, Paddlers, paddling, posing, waterAt } from '../people/paddlers.js';
import { reefTop } from '../sea/reef-places.js';
import { rise, sandbanks, sandDepth, sandHeight } from '../sea/sand.js';
import { advance, bottom, carry, deepest, step, swimmer } from '../turtle/swim.js';

const [bank] = sandbanks.at, seeds = Array.from({length:12},(_,i)=>i*7+1);

// The turtle, its air, the litter and the people, stepped as main.js steps them. It starts where the links do.
function dive({seed=1,soon='people',at={x:bank.x,z:bank.z-27,heading:Math.PI},welcome=true,empty=false}={}) {
  const body = Object.assign(swimmer(),at,{yaw:at.heading}), events = [];
  const d = {body,events,litter:new Litter(seed,soon),paddlers:new Paddlers(seed,soon),air:new Air(capacity),time:0,up:0,across:0,welcome,calm:true,
    run(seconds,until) {
      for (let i=0; i<Math.round(seconds/step); i++) {
        d.time += step;
        carry(body,d.time);
        advance(body,d.across,ease(body,d.up,d.air.warning,step),step);
        d.air.advance(body.depth ? -body.depth : .062);
        d.litter.advance(body,{calm:false,open:true,air:d.air,met:{bag:true,rings:true},time:d.time},(event,p)=>events.push([event,p,d.time]));
        d.paddlers.advance(body,{welcome:d.welcome,calm:d.calm,litter:d.litter},(event,p,at)=>events.push([event,p,d.time,at,Math.hypot(at.x-body.x,at.z-body.z)]));
        const found = d.paddlers.touching(body).flat();
        if (found.length) nudge(body,found,!!d.air.warning || d.air.breathing,step);
        if (until?.()) return true;
      }
      return false;
    }
  };
  if (!empty) d.paddlers.settle(body,welcome);
  return d;
}
const named = (d,name)=>d.events.filter(([event])=>event===name);
const faraway = {x:1e4,z:1e4,depth:1,heading:0,yaw:0};

test('the sandbanks are shallow enough to stand on, clear of the start and the reefs, and the turtle can swim over them', () => {
  for (const {x,z} of sandbanks.at) {
    assert.ok(Math.hypot(x,z)>45);
    let steepest = 0;
    for (let dx=-26; dx<=26; dx++) for (let dz=-20; dz<=20; dz++) {
      const at = {x:x+dx,z:z+dz};
      if (rise(at.x,at.z)>0) assert.equal(reefTop(at.x,at.z)<sandDepth(-at.z)-rise(at.x,at.z)-.05,false,JSON.stringify(at)); // No coral.
      assert.ok(deepest(at)>.2 && deepest(at)<bottom(at.x,at.z)-.5,JSON.stringify([at,deepest(at)]));
      steepest = Math.max(steepest,Math.abs(sandHeight(at.x+.5,at.z)-sandHeight(at.x-.5,at.z)));
    }
    assert.ok(steepest<1.1,steepest);
    assert.ok(waterAt(x,z)>1 && waterAt(x,z)<1.3);
  }
  assert.equal(rise(0,0),0);
});

test('a foot that is down never moves, and one foot is always down', () => {
  for (const seed of seeds) {
    const d = dive({seed}), was = new Map();
    let steps = 0;
    for (let i=0; i<40/step; i++) {
      d.paddlers.advance({...faraway,x:bank.x,z:bank.z-30},{},(event,p)=>{
        steps += event==='step';
        if (event==='step') assert.ok(Math.hypot(p.feet[0].x-p.feet[1].x,p.feet[0].z-p.feet[1].z)<.9*p.leg,p.name); // No lunging.
      });
      for (const p of d.paddlers.people) {
        if (p.floats) continue;
        assert.ok(p.feet.some(f=>f.down));
        for (const f of p.feet) {
          const old = was.get(f);
          if (old?.down && f.down) assert.ok(f.x===old.x && f.z===old.z);
          if (old) assert.ok(Math.hypot(f.x-old.x,f.z-old.z)<.05); // It never jumps.
          was.set(f,{...f});
        }
      }
    }
    assert.ok(steps>20,`${seed}: ${steps}`);
  }
});

test('legs reach the ground without stretching, and feet stay on the sand', () => {
  for (const seed of seeds.slice(0,6)) {
    const d = dive({seed});
    for (let i=0; i<30/step; i++) {
      d.paddlers.advance({...faraway,x:bank.x,z:bank.z-30},{});
      if (i%30) continue;
      for (const p of d.paddlers.people) {
        const {legs,hip} = p.pose(i*step);
        for (const [k,{from,joint,to}] of legs.entries()) {
          const long = (a,b)=>Math.hypot(...a.map((n,j)=>n-b[j]));
          assert.ok(Math.abs(long(from,joint)-frame.thigh*p.size)<.02,p.name);
          assert.ok(Math.abs(long(joint,to)-frame.shin*p.size)<.02,p.name);
          assert.ok([...from,...joint,...to,...hip].every(Number.isFinite));
          if (p.floats || !p.feet[k].down) continue;
          const f = p.feet[k], high = to[1]-sandHeight(f.x,f.z);
          assert.ok(high>.05*p.size && high<.24*p.size,`${p.name} ${high/p.size}`);
          assert.ok(Math.hypot(to[0]-f.x,to[2]-f.z)<.2*p.size,p.name);
        }
      }
    }
  }
});

test('they stay as deep as suits them, apart from each other, and slow down in deeper water', () => {
  const speeds = {shallow:[],deep:[]};
  for (const seed of seeds) {
    const d = dive({seed});
    assert.ok(d.paddlers.people.length>=paddling.people[0] && d.paddlers.people.length<=paddling.people[1],`${seed}: ${d.paddlers.people.length}`);
    assert.ok(d.paddlers.people.some(p=>!p.child));
    for (let i=0; i<60/step; i++) {
      d.paddlers.advance({...faraway,x:bank.x,z:bank.z-30},{});
      if (i%60) continue;
      const {people} = d.paddlers;
      for (const p of people) {
        assert.ok(p.deep>p.range[0]-.25 && p.deep<p.range[1]+.25,p.name);
        if (!p.child && !p.floats && p.speed>.2) speeds[p.water<.95 ? 'shallow' : 'deep'].push(p.speed/Math.sqrt(p.high));
        for (const o of people) assert.ok(o===p || Math.hypot(o.x-p.x,o.z-p.z)>2,`${seed} ${p.name} ${o.name}`);
      }
    }
  }
  const top = all=>Math.max(...all);
  assert.ok(top(speeds.shallow)>top(speeds.deep),JSON.stringify([top(speeds.shallow),top(speeds.deep)]));
});

test('the turtle always gets through, and nobody steps on it', () => {
  for (const seed of seeds) for (const aside of [-7,-3,0,3,7]) {
    const d = dive({seed,at:{x:bank.x+aside,z:bank.z-20,heading:Math.PI}});
    let least = Infinity;
    d.run(16,()=>{
      for (const [event,p,when,at] of d.events) if (event==='step' && when===d.time) least = Math.min(least,Math.hypot(at.x-d.body.x,at.z-d.body.z));
    });
    assert.ok(Math.hypot(d.body.x-bank.x,d.body.z-bank.z)>20,`${seed} ${aside}: ${d.body.x} ${d.body.z}`);
    assert.ok(least>.6,`${seed} ${aside}: ${least}`);
  }
});

test('turning hard among them, the turtle is never held in one place', () => {
  for (const seed of seeds) for (const across of [-1,1]) {
    const d = dive({seed,at:{x:bank.x,z:bank.z-7,heading:Math.PI}});
    d.across = across;
    for (let i=0; i<12; i++) {
      const {x,z} = d.body;
      let far = 0;
      d.run(1.5,()=>{ far = Math.max(far,Math.hypot(d.body.x-x,d.body.z-z)); });
      assert.ok(far>1.5,`${seed}: ${far}`);
    }
  }
});

test('climbing for air works at once beside somebody, just as it does with nobody there', () => {
  for (const seed of seeds) {
    const times = [false,true].map(empty=>{
      const d = dive({seed,empty}), [p] = dive({seed}).paddlers.people;
      Object.assign(d.body,{x:p.x+.6,z:p.z-.9,depth:deepest({x:p.x+.6,z:p.z-.9})});
      d.air = new Air(12);
      d.up = -1;
      if (empty) d.welcome = false;
      assert.ok(d.run(4,()=>d.air.breathing),`${seed} ${empty}`);
      return d.time;
    });
    assert.ok(times[0]<times[1]+.1,`${seed}: ${times}`);
  }
});

test('the link for dropping always has a piece fall well ahead, with a warning in time to steer round it', () => {
  for (const seed of seeds) {
    const d = dive({seed,soon:'dropped'});
    assert.ok(d.run(9,()=>named(d,'drop').length>0),`${seed}`);
    const [,,when,at] = named(d,'drop')[0], far = Math.hypot(at.x-d.body.x,at.z-d.body.z);
    assert.ok(when<6 && far>dropping.from[0]-1 && far<dropping.from[1]+1,`${seed}: ${when} ${far}`);
    // The warning is up by the time the turtle is two seconds away.
    d.run(.3);
    assert.ok(d.litter.target || Math.abs((at.x-d.body.x)*Math.cos(d.body.heading)+(at.z-d.body.z)*Math.sin(d.body.heading))>1.5,`${seed}`);
    // Steer away from the side it's on.
    const [piece] = d.litter.pieces, side = (piece.at.x-d.body.x)*Math.cos(d.body.heading)+(piece.at.z-d.body.z)*Math.sin(d.body.heading);
    d.across = side>0 ? -1 : 1;
    d.run(.9);
    d.across = 0;
    d.run(6);
    assert.ok(![...named(d,'bump'),...named(d,'snag')].some(e=>e.includes(piece)),`${seed}`);
  }
});

test('the link for people has somebody pick up a piece, which is then gone for good', () => {
  for (const seed of seeds) {
    const d = dive({seed});
    assert.ok(d.run(9,()=>named(d,'pick').length>0),`${seed}`);
    const piece = d.litter.pieces.find(p=>p.held);
    d.run(dropping.lifts+.2);
    assert.ok(!d.litter.pieces.includes(piece),`${seed}`);
    d.run(5);
    assert.ok(!named(d,'bump').some(e=>e.includes(piece)),`${seed}`);
  }
});

test('in other dives there is often litter among them, never too much of it and always with a way between', () => {
  let dropped = 0, picked = 0, visits = 0;
  for (let seed=1; seed<=80; seed++) {
    const d = dive({seed,soon:null});
    if (!d.paddlers.people.length) continue;
    visits++;
    d.run(18,()=>{
      const about = d.litter.pieces.filter(p=>!p.spent), drifted = about.filter(p=>p.lies);
      assert.ok(about.length-drifted.length<=dropping.most && drifted.length<=dropping.strewn[1]);
      // Only what's about to be picked up is ever near another piece.
      for (const p of drifted) assert.ok(about.every(o=>o===p || Math.hypot(o.x-p.x,o.z-p.z)>littering.room-.6));
    });
    dropped += named(d,'drop').length;
    picked += named(d,'pick').length>0;
  }
  assert.ok(visits>55 && visits<80,`${visits}`);
  assert.ok(dropped>.7*visits && dropped<2.5*visits,`${dropped} in ${visits}`);
  assert.ok(picked>.3*visits,`${picked} of ${visits}`);
});

test('someone who steers away from what the sign points at touches very little of it', () => {
  let touched = 0, visits = 0;
  for (let seed=1; seed<=60; seed++) {
    const d = dive({seed,soon:null});
    if (!d.paddlers.people.length) continue;
    visits++;
    d.run(18,()=>{
      const {target} = d.litter, {x,z,heading} = d.body;
      d.across = target ? (target.at.x-x)*Math.cos(heading)+(target.at.z-z)*Math.sin(heading)>0 ? -1 : 1 : 0;
    });
    touched += named(d,'bump').length+named(d,'snag').length;
  }
  assert.ok(touched<.2*visits,`${touched} in ${visits}`);
});

test('nobody comes when they are not welcome, or appears close by, and they go once the turtle is far away', () => {
  const d = dive({welcome:false,soon:null});
  d.run(3);
  assert.equal(d.paddlers.people.length,0);
  d.welcome = true;
  d.run(3);
  assert.equal(d.paddlers.people.length,0); // They would have come out of nothing.
  const there = dive({seed:3});
  there.run(3);
  assert.ok(there.paddlers.people.length && there.paddlers.busy);
  Object.assign(there.body,{x:bank.x,z:bank.z-paddling.gone-5,heading:0,yaw:0});
  there.run(.5);
  assert.equal(there.paddlers.people.length,0);
  assert.ok(!there.paddlers.busy && there.paddlers.near===0);
  // Swimming there in the middle of a dive, they're already there when it comes into sight.
  let seen = 0;
  for (const seed of seeds) {
    const e = dive({seed,soon:null,empty:true,at:{x:bank.x,z:bank.z-paddling.gone-4,heading:Math.PI}});
    e.run(9,()=>e.paddlers.people.length>0);
    if (!e.paddlers.people.length) continue;
    seen++;
    assert.ok(Math.hypot(e.body.x-bank.x,e.body.z-bank.z)>paddling.late);
  }
  assert.ok(seen>5,seen);
});

test('nobody is about at the usual start, and a new dive begins with nothing left over', () => {
  const d = dive({at:{x:0,z:0,heading:0},soon:null});
  d.run(4);
  assert.equal(d.paddlers.people.length,0);
  const fresh = new Paddlers(1);
  assert.deepEqual([fresh.people.length,fresh.busy,fresh.near,fresh.worker],[0,false,0,undefined]);
});

test('each of them is somebody different, and the picture stands on its own feet', () => {
  assert.equal(new Set(folk.map(p=>p.name)).size,folk.length);
  assert.ok(new Set(folk.map(p=>p.skin.join())).size>=6);
  assert.ok(folk.some(p=>p.child) && folk.some(p=>!p.child));
  const p = posing('dad',.5,-3), {legs} = p.pose(2);
  for (const {to} of legs) assert.ok(to[1]>-3.1 && to[1]<-2.4 && Math.hypot(to[0],to[2])<1.2,to.join());
});

test('nobody lets go of anything close to the turtle, or once something else is on', () => {
  let drops = 0;
  for (let seed=1; seed<=80; seed++) {
    const a = seed*2.399, heading = a+Math.PI+.5*(seed*.618%1-.5);
    const d = dive({seed,soon:null,at:{x:bank.x+34*Math.sin(a),z:bank.z-34*Math.cos(a),heading}});
    d.body.speed = 5;
    d.run(12);
    for (const [,,,at,far] of named(d,'drop')) {
      drops++;
      assert.ok(far>dropping.late,`${seed}: ${far}`);
    }
  }
  assert.ok(drops>20,`${drops}`);
  const d = dive({soon:'dropped'});
  assert.ok(d.run(9,()=>d.paddlers.worker?.job.does==='drop'));
  d.calm = false;
  d.run(5);
  assert.equal(named(d,'drop').length,0);
});
