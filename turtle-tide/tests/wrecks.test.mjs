import assert from 'node:assert/strict';
import test from 'node:test';
import { Air } from '../turtle/air.js';
import { nearestPlace, onBank } from '../sea/areas.js';
import { banks } from '../sea/banks.js';
import { along, overReef } from '../sea/circuits.js';
import { kinds, reefShape } from '../sea/coral-reef.js';
import { diversNear } from '../people/divers.js';
import { Encounters, spheres } from '../life/encounters.js';
import { fastest, slowest } from '../turtle/energy.js';
import { Faraway } from '../life/faraway.js';
import { Shoal } from '../life/fish.js';
import { Harmless } from '../life/harmless.js';
import { nudge, parts } from '../turtle/nudge.js';
import { center } from '../sea/outcrops.js';
import { Pod } from '../life/pod.js';
import { pace, Race } from '../rides/race.js';
import { perch, reefAt, reefLimit, reefsNear, reefTop, trailOf, wrecksNear } from '../sea/reef-places.js';
import { advance, bottom, cameraAngle, cameraRise, cameraTrail, clearLine, deepest, lens, openWater, roomFor, sandDepth, step, swimmer, verticalRate } from '../turtle/swim.js';
import { shipwreck, sites, through, trail, wrecks } from '../sea/wrecks.js';

const steps = seconds=>Math.round(seconds/step);
const places = sites.map((_,i)=>reefAt('wreck',i,0));
const turtle = (x,z,depth,heading,speed=slowest,agile=1)=>({x,z,depth,heading,yaw:heading,speed,agile,turn:0,avoid:0,push:0,pitch:0});
// The way through one in the world, from either end, starting a little before it.
function route(place,back=false) {
  const points = through(kinds[place.k],60).map(([u,v])=>onBank(place,u,v));
  if (back) points.reverse();
  const [[a,b],[c,d]] = points, n = Math.hypot(c-a,d-b);
  return [[a-(c-a)/n*14,b-(d-b)/n*14],...points];
}
const bearing = ([a,b],[c,d])=>Math.atan2(c-a,b-d);
// Swim through as a person would, by steering for a point a little further on. `each` can look or stop it.
function swim(place,{back=false,speed=()=>slowest,agile=1,late=1,each=()=>{},down=()=>1}={}) {
  const way = route(place,back), at = way[0], body = turtle(...at,0,bearing(way[0],way[1]),speed(0),agile);
  body.depth = Math.min(6,deepest(body));
  let next = 1, time = 0;
  for (; time<40 && next<way.length; time+=step) {
    const look = 2+late*body.speed*.35;
    while (next<way.length && Math.hypot(way[next][0]-body.x,way[next][1]-body.z)<look) next++;
    if (next>=way.length) break;
    const off = bearing([body.x,body.z],way[next])-body.heading, turn = Math.atan2(Math.sin(off),Math.cos(off));
    const was = {...body};
    body.speed = speed(time,body);
    advance(body,Math.max(-1,Math.min(1,turn*3)),down(body,time),step);
    if (each(body,was,time)===false) break;
  }
  return {body,time,next,done:next>=way.length};
}

test('there are three different wrecks in fixed places, and one is near enough for a normal dive', () => {
  assert.equal(new Set(wrecks.map(w=>w.name)).size,3);
  assert.equal(wrecks.length,sites.length);
  assert.deepEqual(places.map(p=>p.id),['wreck/0/0','wreck/1/0','wreck/2/0']);
  const away = places.map(p=>Math.hypot(p.x-center(0),p.z)/slowest);
  assert.ok(Math.min(...away)<55 && Math.max(...away)<120,`${away.map(Math.round)}`);
  for (const [i,p] of places.entries()) {
    assert.ok(reefsNear({x:p.x,z:p.z},1).includes(p));
    assert.deepEqual([p.x,p.z,p.yaw],[sites[i].x,sites[i].z,sites[i].yaw]);
    const [left,back,right,front] = kinds[p.k].box, wide = Math.max(right-left,front-back)/2;
    assert.ok(sandDepth(-p.z)>kinds[p.k].sand+3,'it stands above the sand around it');
    // Nothing else is so near that the two would run together.
    for (const other of reefsNear(p,10)) assert.ok(other===p || Math.hypot(other.x-p.x,other.z-p.z)>wide,`${other.id} is on ${p.id}`);
    for (const k of banks.keys()) {
      const near = nearestPlace(k,p);
      if (near) assert.ok(Math.hypot(near.x-p.x,near.z-p.z)>near.radius+22);
    }
    assert.ok(roomFor(p,26));
  }
});

test('the wrecks leave the suggested way and the start as they were', () => {
  for (let d=0; d<700; d+=2) {
    const at = {x:center(d),z:-d};
    assert.ok(wrecksNear(at,0).every(p=>reefLimit(at.x,at.z)>26 || Math.hypot(p.x-at.x,p.z-at.z)>60),`${d} m out`);
  }
});

test('a turtle can swim right through each one from both ends, at every speed', t => {
  for (const place of places) for (const back of [false,true]) for (const [name,speed,agile] of [['low energy',slowest,1],['usual',3.8,1],['full energy',fastest,1],['race',pace.speed,pace.turn]]) {
    const {ship} = reefShape(place.k);
    let slow = 0, least = Infinity, within = 0;
    const found = swim(place,{back,speed:()=>speed,agile,each(body,was) {
      if (Math.hypot(body.x-was.x,body.z-was.z)<speed*step*.98) slow++;
      least = Math.min(least,reefTop(body.x,body.z)-body.depth);
      within = Math.max(within,body.depth-(kinds[place.k].sand-ship.kind.ship.tall*.75));
    }});
    assert.ok(found.done,`${place.id}, ${name}: stopped after ${found.time.toFixed(0)} s`);
    assert.equal(slow,0,`${place.id}, ${name}: held for ${slow} steps`);
    assert.ok(least>.35,`${place.id}, ${name}: ${least.toFixed(2)} m over the timbers`);
    assert.ok(within>.5,`${place.id}, ${name}: it never got down between the sides`);
    if (name==='usual') t.diagnostic(`${place.id}${back ? ' back' : ''}: ${found.time.toFixed(1)} s, ${least.toFixed(2)} m to spare`);
  }
});

test('the way through is wide and short, and the sides stand up beside it', () => {
  for (const place of places) {
    const kind = kinds[place.k], {limit,ship} = reefShape(place.k), way = through(kind,40);
    const long = way.slice(1).reduce((sum,[x,z],i)=>sum+Math.hypot(x-way[i][0],z-way[i][1]),0);
    assert.ok(long<48,`${kind.name}: ${long.toFixed(0)} m`);
    let beside = 0;
    way.slice(4,-4).forEach(([x,z],i,all)=>{
      const [a,b] = all[Math.max(0,i-1)], [c,d] = all[Math.min(all.length-1,i+1)], n = Math.hypot(c-a,d-b), side = [-(d-b)/n,(c-a)/n];
      const over = far=>limit(x+side[0]*far,z+side[1]*far);
      // Room for a turtle that's off the line by a good metre either way.
      for (const far of [-1.2,0,1.2]) assert.ok(over(far)>kind.sand-3.4,`${kind.name} at ${x.toFixed(0)}, ${z.toFixed(0)}`);
      if ([2.5,3.5,4.5,5.5,6.5].some(far=>Math.min(over(far),over(-far))<limit(x,z)-1)) beside++;
    });
    assert.ok(beside>8,`${kind.name}: only ${beside} points have a side to swim past`);
    assert.ok(ship.timbers.length>400);
  }
});

test('the way up to air is open and quick from anywhere on a wreck, at any speed', () => {
  for (const place of places) {
    const [left,back,right,front] = kinds[place.k].box;
    for (let u=left+4; u<right; u+=2.9) for (let v=back+4; v<front; v+=2.9) for (const speed of [slowest,pace.speed]) {
      const [x,z] = onBank(place,u,v), body = turtle(x,z,0,u*7+v,speed);
      body.depth = deepest(body);
      const from = body.depth;
      let time = 0, least = 0;
      for (let depth=from; depth>.05; depth-=verticalRate(depth,-1)*step) least += step;
      for (; body.depth>.05 && time<20; time+=step) advance(body,0,-1,step);
      assert.ok(time<=least+.05,`${place.id}: ${time.toFixed(2)} s and not ${least.toFixed(2)}`);
      assert.ok(time<4.5);
    }
  }
});

test('a turtle that turns for the air anywhere inside gets there in time, and running out leaves it in open water', () => {
  for (const place of places) for (const back of [false,true]) for (let at=2; at<14; at+=1.5) {
    // The first low air warning leaves this long.
    const air = new Air(), low = 12;
    while (air.level>low) air.advance(-5);
    let time = 0;
    const {body} = swim(place,{back,down:(b,now)=>now>at ? -1 : 1,each(b,was,now) {
      if (now>at) {
        time += step;
        air.advance(b.depth ? -b.depth : .062);
      }
      assert.ok(air.level>0);
      return b.depth>.02 || now<at;
    }});
    assert.ok(time<4 && body.depth<=.02,`${place.id}: ${time.toFixed(1)} s`);
  }
  // With none left the dive ends where the turtle is, which is never in a timber.
  for (const place of places) {
    const air = new Air();
    let over = Infinity;
    swim(place,{speed:()=>slowest,each(b) {
      if (air.level) for (let i=0; i<14; i++) air.advance(-b.depth);
      over = Math.min(over,reefTop(b.x,b.z)-b.depth);
    }});
    assert.equal(air.level,0);
    assert.ok(over>.35);
  }
});

test('a whale-sized push beside a wreck never puts the turtle in it or holds it down', () => {
  for (const place of places) for (const side of [-1,1]) for (const climbing of [false,true]) {
    let least = Infinity, pushed = 0;
    swim(place,{speed:()=>3.8,down:()=>climbing ? -1 : 1,each(b,was,time) {
      // A whale's side comes at the turtle all the way.
      const sin = Math.sin(b.yaw), cos = Math.cos(b.yaw), m = {x:b.x+cos*side*3.4,z:b.z+sin*side*3.4,depth:b.depth-1.2,yaw:b.yaw,pitch:0,scale:1,beat:time};
      if (nudge(b,parts('whale',m),climbing,step)) pushed++;
      advance(b,0,0,step);
      least = Math.min(least,reefTop(b.x,b.z)-b.depth);
      assert.ok(b.depth<=deepest(b)+1e-6);
      if (climbing && time>5) assert.ok(b.depth<1,`${b.depth}`);
      return time<14;
    }});
    assert.ok(pushed>60,`${pushed}`);
    assert.ok(least>.3,`${place.id}: ${least.toFixed(2)} m`);
  }
});

test('the camera follows through every wreck on both phones without going into a timber or jumping', t => {
  for (const aspect of [390/844,844/390]) {
    let jump = 0, least = Infinity, low = Infinity;
    for (const place of places) for (const back of [false,true]) for (const [speed,agile] of [[slowest,1],[fastest,1],[pace.speed,pace.turn]]) {
      const {back:reach} = lens(aspect), angle = cameraAngle(0), boom = reach*Math.cos(angle);
      let last;
      swim(place,{back,speed:()=>speed,agile,each(b) {
        const trail = cameraTrail(b,boom), x = b.x-Math.sin(b.yaw)*trail, z = b.z+Math.cos(b.yaw)*trail;
        const rise = cameraRise(z,-b.depth,-Math.tan(angle)*trail,x), y = -b.depth+rise;
        least = Math.min(least,y+bottom(x,z));
        low = Math.min(low,trail);
        if (last!==undefined) jump = Math.max(jump,Math.abs(rise-last)/step);
        last = rise;
      }});
    }
    t.diagnostic(`${aspect.toFixed(2)}: at least ${least.toFixed(2)} m over the wood, ${low.toFixed(2)} m behind, moves up to ${jump.toFixed(1)} m/s against the turtle`);
    assert.ok(least>.39 && low>1.8);
  }
});

test('gold fish lead through each wreck, a bite apart, and never in the wood', () => {
  for (const place of places) {
    const points = trailOf(place), {ship} = reefShape(place.k);
    assert.equal(points.length,trail.fish);
    points.forEach(([x,z,depth],i)=>{
      assert.ok(openWater({x,z,depth}) && depth<deepest({x,z}) && depth<reefTop(x,z)-.4);
      if (i) assert.ok(Math.hypot(x-points[i-1][0],z-points[i-1][1])<3);
    });
    assert.ok(Math.max(...points.map(p=>p[2]))>kinds[place.k].sand-ship.kind.ship.tall*.6);
    const shoal = new Shoal();
    shoal.locate(turtle(place.x,place.z,3,0));
    const found = shoal.nearby.filter(f=>f.id.startsWith('wreck/'));
    assert.equal(found.length,trail.fish);
    // Someone who only follows the way gets nearly all of them.
    for (const speed of [slowest,fastest]) {
      const own = new Shoal();
      let caught = 0;
      const depthAt = b=>{ const near = points.reduce((a,p)=>Math.hypot(p[0]-b.x-Math.sin(b.yaw)*1.5,p[1]-b.z+Math.cos(b.yaw)*1.5)<Math.hypot(a[0]-b.x-Math.sin(b.yaw)*1.5,a[1]-b.z+Math.cos(b.yaw)*1.5) ? p : a); return Math.max(-1,Math.min(1,(near[2]-b.depth)*3)); };
      swim(place,{speed:()=>speed,down:depthAt,each(b,was,time) { own.advance(b,time,f=>{ if (f.id.startsWith('wreck/')) caught++; }); }});
      assert.ok(caught>=trail.fish*.7,`${place.id} at ${speed}: ${caught}`);
    }
  }
});

test('the gold fish of a wreck are there before the turtle can see them', () => {
  for (const place of places) for (let a=0; a<6.2; a+=.5) for (const far of [20,35,50]) {
    const at = turtle(place.x+far*Math.sin(a),place.z+far*Math.cos(a),4,0), shoal = new Shoal();
    shoal.locate(at);
    const seen = trailOf(place).filter(([x,z])=>Math.hypot(x-at.x,z-at.z)<38).length;
    assert.ok(shoal.nearby.filter(f=>f.id.startsWith(place.id)).length>=seen);
  }
});

test('nothing gets under the deck of a ship', () => {
  let decks = 0;
  for (const place of places) {
    const kind = kinds[place.k], {settle,rail,beam} = shipwreck(kind);
    for (const piece of kind.pieces) if (piece.deck) for (let t=piece.from+.02; t<piece.to-.02; t+=.03) for (const side of [-.6,0,.6]) {
      const [u,up,v] = settle(piece,[side*beam(t),rail(t)*piece.deck,(.5-t)*kind.ship.long]);
      assert.ok(reefShape(place.k).limit(u,v)<kind.sand-up,`${kind.name} at ${t.toFixed(2)}`);
      decks++;
    }
  }
  assert.ok(decks>30);
});

test('a race with a rainbow fish can go over a wreck, and its fish stay out of the wood', () => {
  let near = 0;
  for (const place of places) for (let seed=1; seed<=4; seed++) {
    const race = new Race(seed,'1'), way = route(place,seed%2>0);
    const body = turtle(...onBank(place,0,0),2,bearing(way[0],way[1]));
    for (let i=0; i<steps(45); i++) {
      race.advance(body,i*step,{air:80,score:20,alone:true,singles:[],animals:[],calm:true},()=>{});
      body.speed = race.speed(body,3.8);
      body.agile = race.agility;
      const dx = place.x-body.x, dz = place.z-body.z, off = Math.atan2(dx,-dz)-body.heading;
      advance(body,Math.hypot(dx,dz)>18 ? Math.max(-1,Math.min(1,3*Math.atan2(Math.sin(off),Math.cos(off)))) : 0,race.floating ? race.floating.depth-body.depth : 1,step);
      assert.ok(reefTop(body.x,body.z)-body.depth>.35);
      if (i%30) continue;
      for (const s of [race.floating,...race.shoals].filter(Boolean)) if (s.depth) {
        near++;
        assert.ok(s.depth<=reefTop(s.x,s.z),`${place.id}: a race fish at ${s.depth}`);
      }
    }
  }
  assert.ok(near>50,`${near}`);
});

test('no shark, jellyfish, dolphin, whale or diver ever swims into a wreck', t => {
  const seen = {};
  // Each part of an animal has to be over the top of whatever is there.
  function check(kind,m) {
    seen[kind] = (seen[kind] ?? 0)+1;
    spheres(kind,m,(x,depth,z,radius)=>{
      const within = wrecksNear({x,z},0).length>0;
      if (within) assert.ok(depth-radius*.5<reefTop(x,z),`${kind} at ${x.toFixed(0)}, ${z.toFixed(0)}, ${depth.toFixed(1)} m`);
    });
  }
  const circling = (place,seed)=>{
    const a = seed*1.7;
    return Object.assign(swimmer(),turtle(place.x+34*Math.sin(a),place.z-34*Math.cos(a),4,a+Math.PI/2));
  };
  const drive = (body,place,i)=>{
    const dx = place.x-body.x, dz = place.z-body.z, off = Math.atan2(dx,-dz)-body.heading, turn = Math.atan2(Math.sin(off),Math.cos(off));
    advance(body,Math.hypot(dx,dz)>30 ? Math.max(-1,Math.min(1,turn*2)) : .3*Math.sin(i*step*.5),Math.sin(i*step*.35)*.6,step);
  };
  // One of each pair of seeds, so that every wreck has both kinds of distant animal.
  for (const [p,place] of places.entries()) for (const seed of [0,1,2].map(i=>2*i+1+(i+p)%2)) {
    const company = new Encounters(seed), full = {level:90,breathing:false}, body = circling(place,seed);
    for (let i=0; i<steps(110); i++) {
      company.advance(body,full,[]);
      drive(body,place,i);
      if (i%30===0 && company.current) for (const m of company.current.members) check(company.current.kind,m);
    }
    const far = new Faraway(seed,seed%2 ? 'humpbacks' : 'shark',1), other = circling(place,seed+9);
    const pod = new Pod(seed,true), gentle = new Harmless(seed,['submarine','whaleshark','sunfish'][seed%3]), third = circling(place,seed+4);
    for (let i=0; i<steps(60); i++) {
      far.advance(other,step);
      drive(other,place,i);
      pod.advance(third,{quiet:true});
      gentle.advance(third);
      drive(third,place,i);
      if (i%30) continue;
      for (const m of far.members) if (m.clear>.02) check(far.kind==='humpbacks' ? 'whale' : 'shark',m);
      for (const m of pod.members) if (m.depth>0) check('dolphin',m);
      for (const p of gentle.touching(60).flat()) {
        seen.gentle = (seen.gentle ?? 0)+1;
        assert.ok(!wrecksNear(p,0).length || p.depth-p.radius*.5<reefTop(p.x,p.z),'a gentle one is in the wood');
      }
    }
  }
  for (const place of places) for (let seed=1; seed<=30; seed++) for (const time of [0,17,43]) for (const p of diversNear(place,time,seed)) {
    if (!wrecksNear(p,0).length) continue;
    seen.diver = (seen.diver ?? 0)+1;
    assert.ok(p.depth<reefTop(p.x,p.z)-.5,'a diver is in the wood');
  }
  t.diagnostic(JSON.stringify(seen));
  for (const kind of ['shark','dolphin','whale','gentle','diver']) assert.ok(seen[kind]>20,`${kind}: ${seen[kind]}`);
});

test('a grey nurse shark, divers and an octopus have a place at every wreck', () => {
  for (const place of places) {
    const way = overReef(place,.7,.9,{least:2.5,most:11,space:2.4}) ?? overReef(place,.52,.9,{least:2.5,most:11,space:2.4});
    assert.ok(way);
    for (let s=0; s<way.length; s+=1) {
      const p = along(way,s);
      assert.ok(p.depth<reefTop(p.x,p.z)-.6);
    }
    assert.ok(perch(place,()=>.4,c=>c.den),`${place.id} has nowhere for an octopus`);
  }
});

test('nothing is seen or followed through the sides of a ship', () => {
  for (const place of places) {
    const {pieces,ship} = kinds[place.k], tall = pieces.find(p=>p.left[0][1]>.6 || p.left.some(l=>l[1]>.7));
    if (!tall) continue;
    const [u,,v] = shipwreck(kinds[place.k]).settle(tall,[0,0,(.5-(tall.from+tall.to)/2)*ship.long]), depth = kinds[place.k].sand-.4;
    const [ax,az] = onBank(place,u-14,v), [bx,bz] = onBank(place,u+14,v);
    assert.ok(!clearLine({x:ax,z:az,depth},{x:bx,z:bz,depth}),place.id);
    assert.ok(clearLine({x:ax,z:az,depth:1.5},{x:bx,z:bz,depth:1.5}));
  }
});

test('the ships are overgrown with coral of many kinds, with none in the way through', () => {
  for (const place of places) {
    const {kind,colonies,ship} = reefShape(place.k), wood = ship.grow(new Proxy({},{get:()=>1}));
    assert.ok(wood.length>110,`${kind.name}: ${wood.length}`);
    assert.ok(new Set(wood.map(c=>c.form)).size>=9 && colonies.length>2500);
    for (const [x,z] of through(kind,50).slice(6,-6)) for (const c of colonies) {
      assert.ok(Math.hypot(c.x-x,c.z-z)>Math.min(1.2,c.r+.5) || -c.y-c.tall>kind.sand-1.05,`${kind.name}: ${c.form} in the way`);
    }
  }
});

test('nothing on a wreck is a weapon, a person or a bone', () => {
  const allowed = new Set(['mast','standing','nest','anchor','rudder','barrel','wheel','oar','jars','planks']);
  for (const {loose} of wrecks) for (const {kind} of loose) assert.ok(allowed.has(kind),kind);
});
