import test from 'node:test';
import assert from 'node:assert/strict';
import { reach } from '../turtle/catching.js';
import { animals } from '../life/encounters.js';
import { position, Shoal } from '../life/fish.js';
import { outcrops } from '../sea/outcrops.js';
import { ReefFish } from '../life/reef-fish.js';
import { clamp, smooth } from '../sea/sand.js';
import { afloat, flow, furthest, raise, numbers, strength, surge, surgeShader, liftShader } from '../sea/surge.js';
import { advance, ascend, bodyHeight, carry, clearance, deepest, hover, obstacles, sandDepth, speed, steadied, step, stilled, swell, swimmer, waves } from '../turtle/swim.js';

const times = Array.from({length:80},(_,i)=>i*.37);
function still(run) {
  surge.much = 0;
  try { return run(); } finally { surge.much = 1; }
}
const start = (x,z,depth,heading)=>Object.assign(swimmer(),{x,z,depth:Math.min(depth,deepest({x,z})),heading,yaw:heading});

test('the water goes back and forth round its middle, by a small amount and slowly', () => {
  for (const [x,z,depth] of [[0,-5,2],[45,-12,3],[-34,60,1]]) {
    let sum = [0,0], most = 0, fastest = 0;
    const n = 60000;
    for (let i=0; i<n; i++) {
      const w = flow(x,z,depth,i*.01), next = flow(x,z,depth,i*.01+.001);
      sum = [sum[0]+w.x/n,sum[1]+w.z/n];
      most = Math.max(most,Math.hypot(w.x,w.z));
      fastest = Math.max(fastest,Math.hypot(w.vx,w.vz));
      assert.ok(Math.abs((next.x-w.x)/.001-w.vx)<.002 && Math.abs((next.z-w.z)/.001-w.vz)<.002);
    }
    assert.ok(Math.hypot(...sum)<.01, `it drifts by ${sum}`);
    assert.ok(most<=furthest && most>.8*furthest);
    assert.ok(fastest<.3*speed, `${fastest}`);
  }
  assert.ok(furthest<=1);
});

test('it fades with depth and distance with no edge, and is gone where dangerous animals can be', () => {
  let last;
  for (let d=-20; d<80; d+=.1) for (const depth of [1]) {
    const now = strength(-d,depth);
    if (last!==undefined) assert.ok(now<=last+1e-12 && last-now<.006);
    last = now;
  }
  last = 1;
  for (let depth=0; depth<20; depth+=.1) {
    const now = strength(0,depth);
    assert.ok(now<=last && last-now<.014);
    last = now;
  }
  assert.equal(strength(-10,3),1);
  assert.equal(strength(-surge.out[1],1),0);
  assert.equal(strength(0,surge.deep[1]),0);
  // Sharks and jellyfish are only where the sand is at least this deep.
  for (let d=0; d<200; d+=.5) if (sandDepth(d)>=36) for (const t of times) {
    const w = flow(5,-d,Math.min(...animals.jellyfish.depth),t);
    assert.ok(Math.hypot(w.x,w.z)<.04);
  }
});

test('the shaders add up the same numbers', () => {
  // The shader only uses sums that mean the same in both languages.
  const run = (code,given)=>new Function(...Object.keys(given),code)(...Object.values(given));
  const pair = (x,y)=>({x,y}), smoothstep = (a,b,x)=>{ const t = clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); };
  const body = name=>surgeShader.match(new RegExp(`${name}\\(vec3 at[^)]*\\) \\{([^}]*)\\}`))[1].replaceAll('float ','let ');
  const {sin,cos} = Math;
  for (const much of [1,.25]) for (const t of times) for (const at of [{x:3,y:-2,z:-8},{x:-60,y:-7,z:-35},{x:12,y:-1,z:-50},{x:0,y:-1,z:30}]) {
    surge.much = much;
    const n = numbers(t), four = ([x,y,z,w])=>({x,y,z,w});
    const given = {at,smoothstep,sin,cos,vec2:pair,surgeRun:four(n.surgeRun),surgePush:four(n.surgePush),surgeNow:four(n.surgeNow),surgeHigh:four(n.surgeHigh)};
    given.surgeStrength = at=>run(body('surgeStrength'),{...given,at});
    given.surgeWave = (at,much)=>run(body('surgeWave'),{...given,at,much});
    const got = run(body('surge'),given), w = flow(at.x,at.z,-at.y,t);
    assert.ok(Math.hypot(got.x-w.x,got.y-w.z)<1e-9);
    // Only the height matters here, so leave out the lines about the slope.
    const lines = liftShader.replace(/gradient \+=[^;]*;/g,'').replaceAll('float ','let ')
      .replace(/dot\(surgeRun\.(..),world\.xz\)/g,(_,[a,b])=>`(surgeRun.${a}*world.x+surgeRun.${b}*world.z)`);
    const world = {...at,y:0};
    run(lines,{...given,world});
    assert.ok(Math.abs(world.y-raise(at.x,at.z,t))<1e-9);
  }
  surge.much = 1;
});

test('the surface rises as the water goes in, and only a little', () => {
  let together = 0;
  for (const t of times) {
    const {vz} = flow(0,-5,0,t), up = raise(0,-5,t);
    together += vz*up;
    assert.ok(Math.abs(up)<=.27);
    assert.equal(raise(0,-60,t),0);
    assert.ok(Math.abs(swell(0,-60,t))<=waves.reduce((sum,[high])=>sum+high,0));
  }
  assert.ok(together>0);
});

test('without it, everything is where it was before', () => still(() => {
  const body = swimmer(), {x,z} = body;
  for (let t=0; t<10; t+=step) carry(body,t);
  assert.deepEqual([body.x,body.z],[x+0,z+0]);
  assert.equal(raise(0,0,3),0);
  assert.deepEqual(afloat({x:1,z:2,depth:3},4),{x:1,z:2,depth:3});
}));

test('a turtle in the shallows sways round the way it would have gone, and steers and dives the same', () => {
  for (const heading of [0,1,2,-1.5]) for (const from of [0,1.7,3.9]) {
    const body = start(-70,60,2,heading), plain = still(()=>start(-70,60,2,heading)), first = flow(body.x,body.z,body.depth,from);
    for (let i=0; i<20/step; i++) {
      const time = from+i*step, across = Math.sin(i/300)>.5 ? 1 : 0, down = i%900<200 ? 1 : i%900>700 ? -.5 : 0;
      carry(body,time);
      advance(body,across,down,step);
      still(()=>advance(plain,across,down,step));
      assert.equal(body.heading,plain.heading);
      assert.equal(body.speed,plain.speed);
      if (Math.abs(body.depth-plain.depth)>1e-9) break; // Over the coral, which is a little higher or lower there.
      const off = Math.hypot(body.x-plain.x,body.z-plain.z);
      assert.ok(off<=2*furthest+1e-6);
      const w = body.water;
      assert.ok(Math.hypot(body.x-plain.x-w.x+first.x,body.z-plain.z-w.z+first.z)<1e-6, 'it has drifted');
    }
  }
});

test('it never pushes the turtle at a rock or through anything, and the turtle never gets stuck', () => {
  const pillars = outcrops(true);
  let near = 0, runs = 0;
  for (const p of pillars) for (let i=0; i<6; i++) for (const from of [0,1.75,3.5,5.25]) {
    const a = i*Math.PI/3, away = p.radius+clearance+.4;
    const body = start(p.x+away*Math.sin(a),p.z-away*Math.cos(a),1+i%3,a*1.7+from);
    const rocks = obstacles(body);
    if (rocks.some(r=>Math.hypot(r.x-body.x,r.z-body.z)<r.radius+clearance)) continue;
    runs++;
    let last = {...body}, moved = 0;
    for (let k=0; k<8/step; k++) {
      const before = obstacles(body).map(r=>Math.hypot(r.x-body.x,r.z-body.z)-r.radius-clearance), was = {x:body.x,z:body.z};
      carry(body,from+k*step);
      obstacles(body).forEach((r,n)=>{
        const gap = Math.hypot(r.x-body.x,r.z-body.z)-r.radius-clearance;
        if (gap<.15) {
          near++;
          assert.ok(gap>=before[n]-1e-6, `pushed ${before[n]-gap} closer`);
        }
      });
      // Swimming through the wave, up or along, makes it seem quicker.
      assert.ok(Math.hypot(body.x-was.x,body.z-was.z)<1.6*step);
      advance(body,0,k%600<300 ? 1 : 0,step);
      assert.ok(body.depth<=deepest(body)+1e-9);
      if (k%240===239) {
        moved = Math.max(moved,Math.hypot(body.x-last.x,body.z-last.z));
        last = {...body};
      }
    }
    assert.ok(moved>2, `stuck at ${body.x},${body.z}`);
  }
  assert.ok(runs>60 && near>50, `${runs} ${near}`);
});

test('a climb reaches the air as soon as before at any point in a wave, and stays there', () => {
  const nose = (body,y)=>({x:body.x+.88*Math.sin(body.heading),y:.3,z:body.z-.88*Math.cos(body.heading)});
  const climb = from=>{
    const body = start(-70,60,4.4,1);
    let reached;
    for (let i=0; i<6/step; i++) {
      const time = from+i*step;
      carry(body,time);
      advance(body,0,-1,step);
      const n = nose(body), clear = body.depth<1 ? bodyHeight(body.depth,time,n)+n.y-swell(n.x,n.z,time) : -body.depth;
      if (clear>=0) reached ??= i*step;
      if (reached!==undefined) assert.ok(clear>=-.04, `lost at ${i*step}`);
    }
    return reached;
  };
  const usual = still(()=>times.map(climb));
  times.forEach((t,i)=>{
    assert.ok(climb(t)<=usual[i]+.06, `${climb(t)} ${usual[i]}`);
  });
});

test('the breath before a dive doesn’t change', () => {
  const body = swimmer(), plain = still(()=>swimmer());
  for (let left=3, t=.8; left>0; left-=1/60, t+=1/60) {
    carry(body,t);
    assert.equal(ascend(body,left),ascend(plain,left));
    assert.equal(body.depth,plain.depth);
  }
});

test('a turtle that waits by a reef is lifted over the coral, and never sinks in or jumps as the dive goes on', () => {
  let high = 0;
  for (const [x,z] of [[50,-3],[-70,-3],[-38,45],[-26,45]]) for (const from of [0,2,4]) {
    const body = start(x,z,30,0), first = body.depth;
    for (let t=0; t<3; t+=1/60) {
      const was = body.depth;
      hover(body,from+t);
      assert.ok(body.depth<=deepest(body) && was-body.depth<.05);
    }
    high = Math.max(high,first-body.depth);
    const was = body.depth;
    advance(body,0,0,step);
    assert.ok(Math.abs(was-body.depth)<.05, `it jumped ${was-body.depth} m`);
  }
  assert.ok(high>.4);
});

test('the camera moves less than the turtle, and not at all with reduced motion', () => {
  const body = start(-70,60,2,1.4), plain = {x:body.x-body.speed*0,z:body.z};
  const range = {turtle:[],camera:[],calm:[]};
  for (let i=0; i<30/step; i++) {
    const was = {x:body.x,z:body.z};
    carry(body,i*step);
    range.turtle.push(body.z-plain.z);
    range.camera.push(steadied(body).z-plain.z);
    range.calm.push(steadied(body,0).z-plain.z);
    assert.ok(Math.hypot(body.x-was.x,body.z-was.z)<1.1*step);
  }
  const wide = list=>Math.max(...list)-Math.min(...list);
  assert.ok(wide(range.turtle)>.5);
  assert.ok(wide(range.camera)<.5*wide(range.turtle));
  assert.ok(wide(range.calm)<.01);
  // It settles as the waves do, with no jump, when reduced motion is turned on in a dive.
  let last = steadied(body).z;
  for (let much=1; much>=surge.calm; much-=.01) {
    surge.much = much;
    const {z} = steadied(body);
    assert.ok(Math.abs(z-last)<.01);
    last = z;
  }
  surge.much = surge.calm;
  assert.equal(steadied(body).z,steadied(body,0).z);
  surge.much = 1;
});

test('a fish and the turtle beside it move together, and it’s caught where it’s drawn', () => {
  for (const t of times) {
    const f = {id:'a',x:2,z:-6,depth:2,phase:1,startled:-Infinity}, shoal = new Shoal(), p = position(f,t), old = still(()=>position(f,t));
    const w = flow(f.x,f.z,f.depth,t), beside = flow(f.x+1.2,f.z,f.depth,t);
    assert.ok(Math.abs(p.x-old.x-w.x)<1e-9 && Math.abs(p.z-old.z-w.z)<1e-9 && p.y===old.y && p.yaw===old.yaw);
    assert.ok(Math.hypot(w.x-beside.x,w.z-beside.z)<.1);
    for (const far of [reach-.02,reach+.02]) {
      const body = {...swimmer(),x:p.x+far,z:p.z,depth:-p.y};
      shoal.locate(body);
      shoal.nearby = [{...f}];
      let caught;
      shoal.advance(body,t,(f,x,y,z)=>{ caught = {x,y,z}; });
      assert.equal(!!caught,far<reach);
      if (caught) assert.deepEqual(caught,{x:p.x,y:p.y,z:p.z});
    }
  }
});

test('the way to a fish is judged as if the water were still', () => {
  const body = start(-70,60,2,1);
  carry(body,2);
  const w = flow(-70,60,body.depth,2), s = stilled(body);
  assert.ok(Math.abs(s.x+w.x+70)<1e-9 && Math.abs(s.z+w.z-60)<1e-9);
  assert.equal(s.heading,body.heading);
});

test('the reef fish keep to their places and are pushed out of the coral no more often', () => {
  const dt = 1/60, ways = {};
  // A fish that comes too near the coral is moved out of it at once, with or without the wave.
  const watch = run=>{
    const reef = new ReefFish(), swim = {...start(-34,40,1.5,0),speed:0}, seen = new Map();
    let moved = 0, turned = 0, n = 0;
    run(time=>reef.advance(swim,time,dt,false,f=>{
      const old = seen.get(f);
      if (old && time>1) {
        n++;
        moved += Math.hypot(f.x-old.x,f.z-old.z,f.depth-old.depth)>9*dt;
        turned += Math.abs(f.yaw-old.yaw);
      }
      seen.set(f,{x:f.x,z:f.z,depth:f.depth,yaw:f.yaw});
    }));
    return {reef,moved:moved/n,turned:turned/n};
  };
  const all = step=>{ for (let i=0; i<20/dt; i++) step(i*dt); };
  const now = watch(all), before = still(()=>watch(all));
  assert.ok(now.moved<before.moved*1.3+.0005, `${now.moved} ${before.moved}`);
  assert.ok(now.turned<before.turned*1.15, `${now.turned} ${before.turned}`);
  for (const [i,h] of now.reef.groups.entries()) for (const [n,f] of h.fish.entries()) {
    const other = before.reef.groups[i].fish[n];
    (ways[h.way] ??= []).push(Math.hypot(f.x-other.x,f.z-other.z));
  }
  const mean = list=>list.reduce((a,b)=>a+b)/list.length;
  assert.ok(Object.keys(ways).length>=4);
  for (const [way,list] of Object.entries(ways)) assert.ok(mean(list)<.75, `${way} ${mean(list)}`);
});
