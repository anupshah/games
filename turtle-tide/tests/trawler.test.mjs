import assert from 'node:assert/strict';
import test from 'node:test';
import { Air, capacity } from '../turtle/air.js';
import { Energy, pace, starting } from '../turtle/energy.js';
import { nudge } from '../turtle/nudge.js';
import { turned } from '../sea/sand.js';
import { advance, carry, clamp, clearOfRock, deepest, from, place, roomFor, sandDepth, step, swimmer } from '../turtle/swim.js';
import { aboard, churn, churning, edgeAt, floorAt, following, halfAt, hull, hullParts, inNet, net, netPlace, rough, steering, towed, trawling, Trawler, wash, washing, waysPast, words } from '../people/trawler.js';

const steps = seconds=>Math.round(seconds/step);
const roomy = {x:-220,z:-580,heading:2,yaw:2};
const facing = Math.PI;

// The turtle, its air and the ships, stepped as main.js steps them. `steer` gives [across, up or down].
function dive({body={},air=capacity,soon,seed=1,first=false,level=starting}={}) {
  const ships = new Trawler(seed,soon,first), events = [];
  const d = {body:{...swimmer(),...roomy,...body},ships,air:new Air(air),events,time:0,quiet:true,steer:()=>[0,0],bumps:0,closest:Infinity,inHull:-Infinity,
    run(seconds,until) {
      for (let i=0; i<steps(seconds); i++) {
        d.time += step;
        const {body} = d, [across,way] = d.steer(d);
        body.speed = pace(level);
        carry(body,d.time);
        advance(body,across,way,step);
        d.air.advance(body.depth ? -body.depth : .062);
        ships.advance(body,{quiet:d.quiet,air:d.air,up:way<0},event=>events.push([event,d.time]));
        const found = ships.crafts.filter(c=>c.hull).flatMap(c=>hullParts(c,hull.room));
        if (found.length && nudge(body,found,!!d.air.warning || d.air.breathing || way<0,step)?.press>.5) d.bumps++;
        for (const c of ships.crafts) if (c.hull) {
          const {ahead,right} = aboard(c,body), {back,depth} = hull.screw;
          d.closest = Math.min(d.closest,Math.hypot(ahead+back,right,body.depth-depth));
        }
        if (!d.air.level || until?.(d)) return true;
      }
      return false;
    }};
  return d;
}
const named = (d,name)=>d.events.filter(([event])=>event===name).length;
const open = {x:-220,z:-580,heading:0,yaw:0};
// A net right ahead, coming towards the turtle.
const facingNet = (options={},{ahead=30,side=0,...how}={})=>{
  const d = dive({first:true,...options,body:{...open,depth:1.65,...options.body}});
  const c = d.ships.put('net',{x:d.body.x+side,z:d.body.z-ahead,yaw:facing},how);
  return {...d,d,c};
};

test('a turtle that doesn’t steer is warned in good time, is caught once under the hatch, and swims up to get free', () => {
  const {d,c} = facingNet();
  assert.ok(d.run(10,()=>d.ships.target));
  const warned = d.time;
  assert.equal(d.ships.words,words.net);
  assert.equal(d.ships.target.kind,'net');
  assert.ok(d.run(12,()=>d.ships.snag));
  assert.ok(d.time-warned>4,`${d.time-warned}`);
  assert.equal(d.ships.words,'');
  const before = d.air.level;
  d.run(4);
  assert.ok(Math.abs(before-d.air.level-8)<.05,'oxygen goes twice as fast');
  const {back,side} = inNet(c,d.body);
  assert.ok(Math.abs(back-net.hold)<.5 && Math.abs(side)<.3,`${back}, ${side}`);
  assert.ok(Math.abs(d.body.depth-net.depth)<.2);
  d.steer = ()=>[0,-1];
  const up = d.time;
  assert.ok(d.run(3,()=>!d.ships.snag));
  assert.ok(d.time-up<.8,`${d.time-up}`);
  assert.ok(d.run(1,()=>d.air.breathing));
  d.run(1);
  assert.equal(d.air.level,capacity);
  d.steer = ()=>[0,Number(d.body.depth<4)];
  d.run(15);
  assert.equal(d.air.breathing,false);
  assert.equal(named(d,'snag'),1);
  assert.equal(named(d,'free'),1);
  assert.equal(d.ships.flipper.hold<.002,true);
});

test('a turtle that never swims up slips out by itself, long before it needs air', () => {
  for (const air of [90,45,38]) {
    const {d} = facingNet({air});
    assert.ok(d.run(20,()=>d.ships.snag),`${air}`);
    const at = d.time;
    assert.ok(d.run(20,()=>!d.ships.snag));
    assert.ok(d.time-at<trawling.longest+1);
    assert.ok(d.air.level>=19,`${air}: ${d.air.level}`);
    assert.ok(d.body.depth<1);
  }
});

test('with too little oxygen to be held, the hatch lets the turtle straight out', () => {
  const {d} = facingNet({air:32});
  d.run(10);
  assert.equal(named(d,'snag'),0);
  assert.ok(d.air.level>20);
});

test('both ways past a net are clear, and so is turning aside when the warning shows', () => {
  for (const side of [-1,1]) {
    for (const way of ['beside','under']) {
      const {d,c} = facingNet({body:{depth:3}},{side:0,ahead:40});
      c.side = side;
      Object.assign(c,{x:d.body.x+side*net.at.side,z:d.body.z-40-net.at.back});
      d.steer = ()=>{
        const to = waysPast(c)[way], p = from(d.body,to);
        const more = p.ahead>2;
        return [more ? Math.max(-1,Math.min(1,3*Math.atan2(p.side,p.ahead))) : 0,more ? Math.max(-1,Math.min(1,p.down)) : 0];
      };
      d.run(20);
      assert.equal(named(d,'snag'),0,way);
      assert.ok(inNet(c,d.body).back>net.tail,way);
      assert.ok(c.spent===false);
    }
  }
  // Only once the words have had a second to be read, one long turn or a dive is enough.
  for (const [across,down] of [[1,0],[-1,0],[0,1]]) for (const level of [.2,.4,1]) {
    const {d} = facingNet({level},{ahead:45});
    d.run(12,()=>d.ships.target);
    d.run(1.6);
    d.steer = ()=>[across,down];
    d.run(1.5);
    d.steer = ()=>[0,0];
    d.run(10);
    assert.equal(named(d,'snag'),0,`${across},${down} at ${level}`);
  }
});

test('swimming up always works at once, from anywhere round a ship and its net, on any heading', t => {
  let slowest = 0, tried = 0, worst;
  for (let ahead=-44; ahead<=20; ahead+=2) for (let right=-6; right<=22; right+=2) for (const [n,depth] of [1.6,3,5,8,14,28].entries()) for (const h of [0,2,4]) {
    // Every second place, in a pattern that still has every distance, depth and heading.
    if ((ahead/2+right/2+n+h/2)%2) continue;
    const d = dive({first:true,body:{...open,depth,heading:h,yaw:h},air:25}), c = d.ships.put('net',{...open,yaw:0},{side:1});
    const sin = 0, cos = 1;
    Object.assign(d.body,{x:c.x+cos*right+sin*ahead,z:c.z-cos*ahead+sin*right});
    // Not inside the hull or the netting, where a turtle can't be.
    const {back,side} = inNet(c,d.body);
    if (depth<floorAt(Math.max(0,Math.min(net.tail,back)))+.5 && Math.abs(side)<halfAt(Math.max(0,Math.min(net.tail,back)))+.5 && back>-.5 && back<net.tail+.5) continue;
    if (Math.abs(ahead)<hull.half+.6 && Math.abs(right)<hull.wide+.5 && depth<hull.deep+.5) continue;
    if (Math.hypot(ahead+hull.screw.back,right,depth-hull.screw.depth)<2.3) continue;
    d.steer = ()=>[0,-1];
    tried++;
    // How long the same climb takes in open water.
    const plain = dive({first:true,body:{...open,depth,heading:h},air:25});
    plain.steer = d.steer;
    plain.run(12,()=>plain.air.breathing);
    assert.ok(d.run(12,()=>d.air.breathing) && d.air.level>12,`never got up from ${ahead}, ${right}, ${depth}, ${h}: ${d.time.toFixed(1)} s, ${d.body.depth.toFixed(1)} m, ${d.air.level}`);
    const longer = d.time-plain.time;
    if (longer>slowest) [slowest,worst] = [longer,[ahead,right,depth,h]];
    assert.equal(named(d,'snag'),0);
  }
  t.diagnostic(`${tried} climbs, the slowest ${slowest.toFixed(2)} s longer than in open water, from ${worst}`);
  assert.ok(tried>1500);
  assert.ok(slowest<1.2);
});

test('the propeller never touches the turtle, however it swims, and the hull only moves it aside', t => {
  let closest = Infinity;
  for (const [l,level] of [.2,1].entries()) for (let right=-3; right<=3; right+=1) for (const [n,depth] of [0,1,2.2,3.4,5].entries()) for (const [k,h] of [0,Math.PI,Math.PI/2,-Math.PI/2,.4].entries()) {
    if ((l+right+n+k)%2) continue;
    const c = {hull:true,x:open.x,z:open.z,yaw:0}, d = dive({first:true,level,body:{...open,depth,heading:h,yaw:h}});
    d.ships.put('ship',c);
    // Aim at the propeller from every side.
    const back = hull.screw.back, far = 16;
    Object.assign(d.body,{x:open.x-Math.sin(h)*far+Math.cos(h)*right,z:open.z+back+Math.cos(h)*far+Math.sin(h)*right});
    d.steer = ()=>[0,Math.max(-1,Math.min(1,2*(depth-d.body.depth)))];
    d.run(16);
    closest = Math.min(closest,d.closest);
  }
  t.diagnostic(`never nearer than ${closest.toFixed(2)} m to the middle of a propeller ${hull.screw.radius} m from middle to tip`);
  assert.ok(closest>hull.screw.radius+.6);
});

test('a ship coming at a turtle that doesn’t steer is warned about, and pushes it aside', () => {
  const d = dive({first:true,body:{...open,depth:1.65}});
  d.ships.put('ship',{x:open.x,z:open.z-50,yaw:facing});
  assert.ok(d.run(10,()=>d.ships.target));
  const warned = d.time;
  assert.equal(d.ships.words,words.ship);
  assert.ok(d.run(10,()=>d.bumps));
  assert.ok(d.time-warned>3.5);
  d.run(15);
  assert.ok(d.closest>1.6);
  const [c] = d.ships.crafts;
  assert.ok(from(d.body,c).ahead<0);
  // Diving when it's warned about goes under it.
  const under = dive({first:true,body:{...open,depth:1.65}});
  under.ships.put('ship',{x:open.x,z:open.z-50,yaw:facing});
  under.run(10,()=>under.ships.target);
  under.run(1.6);
  under.steer = ()=>[0,Number(under.body.depth<6)];
  under.run(2);
  assert.equal(under.ships.words,'');
  under.run(12);
  assert.equal(under.bumps,0);
});

test('it stops for a turtle that’s short of oxygen', () => {
  const {d,c} = facingNet({air:26,body:{depth:20,heading:Math.PI/2}},{ahead:32});
  d.body.speed = 0;
  d.run(4);
  assert.ok(c.speed<.1);
  d.air = new Air(80);
  d.run(3);
  assert.ok(c.speed>1.5);
});

test('the engine gets louder as a ship comes near, and is quiet without one', () => {
  const d = dive({first:true,body:{...open,depth:8}});
  d.run(1);
  assert.equal(d.ships.near,0);
  d.ships.put('ship',{x:open.x,z:open.z-60,yaw:facing});
  const heard = [];
  for (let i=0; i<8; i++) {
    d.run(1);
    heard.push(d.ships.near);
  }
  assert.ok(heard.every((n,i)=>!i || n>heard[i-1]),heard.map(n=>n.toFixed(2)).join());
  assert.ok(heard[0]<.35 && heard.at(-1)>.7);
  d.ships.clear();
  d.run(3);
  assert.equal(d.ships.near,0);
});

test('the links bring one into the way of a turtle that doesn’t steer, over many seeds', t => {
  for (const kind of ['net','ship']) {
    const seen = [], met = [];
    for (let seed=1; seed<=30; seed++) {
      const d = dive({soon:kind,seed,body:{depth:0}});
      d.ships.settle(d.body);
      assert.equal(d.ships.crafts.length,1,`seed ${seed}`);
      // The first dive, as it is after "Swim!".
      d.steer = ()=>[0,d.body.depth<1.6 && d.time<2 ? 1 : 0];
      assert.ok(d.run(6,()=>d.ships.target),`${kind} ${seed}: no warning by ${d.time}`);
      seen.push(d.time);
      assert.ok(d.run(12,()=>kind==='net' ? d.ships.snag : d.bumps),`${kind} ${seed} missed`);
      met.push(d.time);
      assert.ok(d.closest>1.6);
    }
    t.diagnostic(`${kind}: warns ${Math.min(...seen).toFixed(1)} to ${Math.max(...seen).toFixed(1)} s after "Swim!", and meets it at ${Math.min(...met).toFixed(1)} to ${Math.max(...met).toFixed(1)} s`);
  }
});

test('one comes in most dives, and never without plenty of oxygen and deep, open water', t => {
  let some = 0, nets = 0;
  for (let seed=1; seed<=300; seed++) {
    const ships = new Trawler(seed), air = new Air();
    const body = {...swimmer(),...open,depth:8};
    let came = 0;
    for (let i=0; i<steps(210); i++) {
      ships.advance(body,{air});
      if (ships.busy && !came) came = ships.crafts[0];
      if (came) break;
    }
    some += Number(!!came);
    nets += Number(!!came?.net);
  }
  t.diagnostic(`${some} of 300 with nothing in the way, ${nets} of them with a net`);
  assert.ok(Math.abs(some/300-trawling.some)<.1);
  assert.ok(nets>.45*some && nets<.75*some);
  for (const [air,at] of [[trawling.air-1,open],[90,{x:0,z:-30}]]) for (let seed=1; seed<=20; seed++) {
    const ships = new Trawler(seed), level = new Air(air), body = {...swimmer(),...at,depth:3};
    for (let i=0; i<steps(210); i+=60) for (let k=0; k<60; k++) ships.advance(body,{air:level});
    assert.equal(ships.busy,false);
  }
});

test('one that was about when the dive was saved comes again, unless its net has caught the turtle', () => {
  const ships = new Trawler(1), body = {...swimmer(),...open,depth:8}, air = new Air();
  ships.wait = 0;
  for (let i=0; i<steps(5) && !ships.busy; i++) ships.advance(body,{air});
  assert.ok(ships.busy && ships.wait===trawling.back);
  ships.crafts[0].spent = true;
  assert.equal(ships.wait,null);
});

test('one that comes by itself has room all round, starts out of sight, and has gone after a while', t => {
  let came = 0, longest = 0, nearest = Infinity;
  for (let k=0; k<60; k++) {
    const heading = k*.7, body = {...swimmer(),x:-300+37*k%600,z:-300-61*k%700,depth:6,heading,yaw:heading};
    if (!roomFor(body,2)) continue;
    const d = dive({first:true,body});
    if (!d.ships.begin(d.body,k%2 ? 'net' : 'ship')) continue;
    came++;
    const [c] = d.ships.crafts;
    for (const p of [c,c.net ? netPlace(c) : c]) {
      assert.ok(roomFor(p,trawling.room,trawling.rock) && sandDepth(-p.z)>=trawling.deep);
      nearest = Math.min(nearest,from(d.body,p).away);
    }
    d.steer = ()=>[0,Math.max(-1,Math.min(1,14-d.body.depth))];
    d.run(80,()=>!d.ships.busy);
    assert.equal(d.ships.busy,false);
    longest = Math.max(longest,d.time);
    assert.equal(d.ships.target,null);
  }
  t.diagnostic(`${came} came, and none nearer than ${nearest.toFixed(0)} m, and the last had gone after ${longest.toFixed(0)} s`);
  assert.ok(came>10 && nearest>45);
});

test('one never comes to meet a turtle at a reef', () => {
  const d = dive({first:true,body:{...open,depth:6}}), asked = [];
  assert.equal(d.ships.begin(d.body,'net',p=>{ asked.push(p); return 'reef'; }),false);
  assert.ok(asked.length && from(d.body,asked[0]).away>40);
});

// Follows one ship from the start. The turtle turns round once it's past, and then waits, keeps up with the ship or swims on.
function watched(seed,kind,body,who,seconds=100) {
  const ships = new Trawler(seed), air = new Air(80), seen = {least:Infinity,quickest:0,turned:0,stopped:0,shown:0};
  body.speed = 3.4;
  if (!ships.begin(body,kind)) return null;
  const [c] = ships.crafts;
  let past = 0, was = {...c};
  for (let i=0; i<steps(seconds) && ships.busy; i++) {
    const {ahead} = from(body,c), away = Math.min(from(body,c).away,c.net ? from(body,netPlace(c)).away : Infinity);
    if (past || ahead<-hull.half) past += step;
    let across = 0;
    if (who!=='leaves' && past>3) {
      const way = turned(Math.atan2(c.x-body.x,body.z-c.z)-body.heading);
      across = clamp(3*way,-1,1);
      body.speed = who==='follows' && away>30 ? 3.4 : .01;
    }
    advance(body,across,0,step);
    was = {...c};
    ships.advance(body,{air,quiet:false});
    if (c.shown<was.shown || !ships.busy && c.shown) seen.least = Math.min(seen.least,away);
    seen.shown = Math.max(seen.shown,c.shown);
    seen.quickest = Math.max(seen.quickest,Math.abs(c.yaw-was.yaw)/step);
    seen.turned += Math.abs(c.yaw-was.yaw);
    if (c.ready && c.speed<.2) seen.stopped += step;
    if (i%120 || !c.shown) continue;
    for (const p of hullParts(c)) assert.ok(clearOfRock(p,p.radius+1,trawling.rock/2) && sandDepth(-p.z)>20,`${seed}, ${who}: the hull is by rock after ${c.age.toFixed(0)} s`);
    if (c.net) for (const back of [0,8,16]) for (const side of [-1,1]) assert.ok(clearOfRock(netPlace(c,back,side*halfAt(back)),.5,8),`${seed}, ${who}: the net is by rock`);
    // Once a waiting turtle is behind it, it never turns to face it.
    if (who==='waits' && past>8 && away<70) {
      const {ahead,right} = aboard(c,body);
      assert.ok(Math.abs(Math.atan2(right,ahead))>1.05,`${seed}: it came back`);
    }
  }
  return seen.shown>.5 ? {...seen,craft:c} : null;
}

test('a ship steers round reefs in a wide, slow turn, and never fades where the turtle could see it', t => {
  let came = 0, turning = 0, stopped = 0, quickest = 0, least = Infinity;
  for (let k=1; k<=110; k++) {
    const body = swimmer(80+k*137%900,k*71%400-200,7,k*.9), who = ['waits','follows','leaves'][k%3];
    const seen = watched(k,k%2 ? 'ship' : 'net',body,who);
    if (!seen) continue;
    came++;
    turning += Number(seen.turned>.1);
    stopped += Number(seen.stopped>1);
    quickest = Math.max(quickest,seen.quickest);
    least = Math.min(least,seen.least);
  }
  t.diagnostic(`${came} came, ${turning} turned, ${stopped} had to wait, at most ${(quickest*180/Math.PI).toFixed(1)} degrees a second, and none faded nearer than ${least.toFixed(0)} m`);
  assert.ok(came>25 && turning>12 && stopped<4);
  assert.ok(least>62);
  assert.ok(quickest<=1.001*trawling.speed/steering.radius && quickest<.05);
});

test('a ship stays for a turtle that keeps near it, in a place with reefs in the way', () => {
  const body = swimmer(620,20,7,0), ships = new Trawler(1,'ship'), air = new Air(80);
  body.speed = 3.4;
  for (let i=0; i<steps(40) && !ships.crafts[0]?.shown; i++) {
    advance(body,0,0,step);
    ships.advance(body,{air});
  }
  const [c] = ships.crafts;
  for (let i=0; i<steps(100); i++) {
    // It keeps the ship in sight.
    const {ahead,away} = from(body,c), way = turned(Math.atan2(c.x-body.x,body.z-c.z)-body.heading);
    body.speed = away>25 ? 3.4 : .01;
    advance(body,ahead<0 || i>steps(20) ? clamp(3*way,-1,1) : 0,0,step);
    ships.advance(body,{air});
    assert.ok(ships.crafts[0]===c && c.shown===1,`gone after ${(i*step).toFixed(0)} s, ${away.toFixed(0)} m away`);
  }
});

test('with no way round, a ship slows down and waits in plain view, and never goes on into the shallows', () => {
  const d = dive({soon:'ship',body:{depth:8}});
  d.ships.settle(d.body);
  const [c] = d.ships.crafts, start = {x:c.x,z:c.z};
  // No room anywhere from 60 m on.
  c.squares.get = key=>Math.hypot(Math.round(key/1e5)*steering.cell-start.x,(key-1e5*Math.round(key/1e5))*steering.cell-start.z)<60;
  c.squares.has = ()=>true;
  Object.assign(d.body,place({...c,depth:8},-20,25));
  d.body.speed = 0;
  for (let i=0; i<steps(110); i++) d.ships.advance(d.body,{air:d.air});
  assert.equal(d.ships.crafts[0],c);
  assert.ok(c.shown===1 && c.speed<.1);
  assert.ok(Math.hypot(c.x-start.x,c.z-start.z)<60);
});

// One that's part of the way round a long turn to its right, or its left with a `way` of -1.
function turningShip(kind='ship',way=1,went=70) {
  const d = dive({soon:kind,body:{depth:8}});
  d.ships.settle(d.body);
  const [c] = d.ships.crafts, course = [c.course[0]];
  for (let i=1; i<300; i++) {
    const a = course.at(-1), bend = way*Math.min(1,i/steering.eases)/steering.radius, yaw = a.yaw+bend;
    course.push({x:a.x+Math.sin(a.yaw+bend/2),z:a.z-Math.cos(a.yaw+bend/2),yaw,bend,all:a.all+Math.abs(bend)});
  }
  Object.assign(c,{course,went,limit:299,check:Infinity,search:null,ready:true});
  // Far away and to the side, until it's put somewhere.
  d.ships.advance(Object.assign(d.body,place({...course[went],depth:8},0,-way*40)),{air:d.air});
  return {d,c};
}

test('the water and the net behind a turning ship follow the way it came', () => {
  for (const way of [-1,1]) {
    const {c} = turningShip('net',way);
    assert.ok(c.bent);
    // The middle of the churning water is where the propeller was.
    for (const back of [4,12,20,28]) {
      const was = c.course[Math.round(c.went)-back], here = churn(c,{...was,depth:2.5});
      assert.ok(Math.abs(here.right)<.1 && Math.abs(here.back-back)<.6 && here.much>.01,`${back}: ${JSON.stringify(here)}`);
      const push = wash(c,{...was,depth:2});
      if (back<8) assert.ok(-(push.x*Math.sin(was.yaw)-push.z*Math.cos(was.yaw))>1,'it goes back along the way that it came');
      // Straight behind the ship, that far back, there's less.
      if (back>20) assert.ok(churn(c,place({...c,depth:2.5},-hull.half-back,0)).much<here.much);
    }
    // The net keeps its length, and what's caught in it stays in the same part.
    let long = 0;
    for (let back=-20; back<=16; back++) {
      const p = netPlace(c,back,1.2), found = inNet(c,p);
      assert.ok(Math.abs(found.back-back)<.25 && Math.abs(found.side-1.2)<.1,`${way}, ${back}: ${JSON.stringify(found)}`);
      if (back>=0 && back<16) { const [a,b] = [netPlace(c,back),netPlace(c,back+1)]; long += Math.hypot(a.x-b.x,a.z-b.z); }
    }
    assert.ok(Math.abs(long-net.tail)<.8,`${long}`);
    const [front,tail] = [following(c,towed(c,0)).yaw,following(c,towed(c,net.tail)).yaw];
    assert.ok(Math.abs(front-tail)>.2 && Math.abs(c.yaw-front)>.1,'it bends');
  }
});

test('a turtle in the way of a turning ship or its net is warned in good time, and can still swim clear', t => {
  let soonest = Infinity, met = 0;
  for (const kind of ['ship','net']) for (const way of [-1,1]) for (const ahead of [40,50,60]) for (const dodges of [false,true]) {
    const {d,c} = turningShip(kind,way);
    // On the course of the hull or of the net, facing it.
    const at = c.course[Math.round(c.went)+(kind==='net' ? ahead-20 : ahead)], spot = place({...at,depth:1.65},0,kind==='net' ? c.side*net.at.side : 0);
    Object.assign(d.body,spot,{heading:at.yaw+Math.PI,yaw:at.yaw+Math.PI});
    d.steer = ()=>[0,dodges && d.time>warned+1.6 ? Number(d.body.depth<10) : 0];
    let warned = Infinity;
    const hit = d.run(20,()=>{
      if (d.ships.target && warned===Infinity) warned = d.time;
      return kind==='net' ? d.ships.snag : d.bumps;
    });
    if (dodges) assert.ok(!hit,`${kind}, ${way}, ${ahead}`);
    else if (hit) {
      met++;
      soonest = Math.min(soonest,d.time-warned);
    }
  }
  t.diagnostic(`${met} of 12 met it, and the shortest warning was ${soonest.toFixed(1)} s`);
  assert.ok(met>3 && soonest>3.4);
});

test('swimming up works at once round a turning ship and in its net, and the propeller never touches the turtle', () => {
  for (const way of [-1,1]) for (const [back,side] of [[2,0],[6,0],[9,.3],[12,2.4],[3,-7]]) for (const depth of [3,8]) {
    const {d,c} = turningShip('net',way), at = netPlace(c,back,side,0);
    Object.assign(d.body,{...at,depth,heading:c.yaw,yaw:c.yaw});
    d.steer = ()=>[0,-1];
    assert.ok(d.run(4,()=>d.air.breathing),`${way}, ${back}, ${side}, ${depth}: ${d.body.depth}`);
  }
  for (const way of [-1,1]) for (let right=-20; right<=20; right+=5) {
    const {d,c} = turningShip('ship',way), at = place({...c,depth:2.2},-24,right), aim = place({...c,depth:0},-hull.screw.back,0);
    const heading = Math.atan2(aim.x-at.x,at.z-aim.z);
    Object.assign(d.body,at,{heading,yaw:heading});
    d.run(12);
    assert.ok(d.closest>hull.screw.radius+.6,`${right}: ${d.closest}`);
  }
});

test('players who dodge, ignore the warning or are slow never run out of oxygen because of one', t => {
  const least = {};
  for (const kind of ['net','ship']) for (const who of ['dodges','ignores','slow','lost']) for (const seed of [1,3,6,8]) {
    const d = dive({soon:kind,seed,air:trawling.air,body:{depth:1.65},level:who==='slow' ? .2 : .5});
    d.ships.settle(d.body);
    let warned = 0, low = 0;
    d.steer = ()=>{
      if (d.ships.target) warned ||= d.time;
      if (d.air.warning || low) low = d.air.level>85 ? 0 : low || d.time;
      const late = {dodges:.6,ignores:Infinity,slow:2.6,lost:.8}[who];
      // They come up for the warning, a second or two after it starts.
      if (low && d.time-low>(who==='slow' ? 3 : 1)) return [0,-1];
      if (d.ships.snag && d.ships.snag.age>(who==='ignores' ? 99 : who==='slow' ? 4 : 1)) return [0,-1];
      if (warned && d.time-warned>late && d.time-warned<late+2) return who==='lost' ? [Math.sin(d.time*3),Math.cos(d.time*2)] : seed%2 ? [seed%4>2 ? 1 : -1,0] : [0,1];
      return [0,0];
    };
    let lowest = Infinity;
    d.run(70,()=>{ lowest = Math.min(lowest,d.air.level); return false; });
    assert.ok(d.air.level>0,`${kind}, ${who}, ${seed}`);
    least[who] = Math.min(least[who] ?? Infinity,lowest);
    if (who==='dodges') assert.equal(named(d,'snag'),0,`${seed}`);
  }
  t.diagnostic('least oxygen: '+Object.entries(least).map(([who,n])=>`${who} ${n.toFixed(0)}`).join(', '));
  // They start to go up at the usual warning, with ten seconds left. A ship or a net has never put that off.
  assert.ok(Object.values(least).every(n=>n>5));
});

test('one can be put at a chosen place, several at once, and they stay until they’re taken away', () => {
  const d = dive({first:true,body:{...open,x:open.x+200}});
  const a = d.ships.put('net',{x:open.x,z:open.z,yaw:1},{speed:0,ship:false}), b = d.ships.put('ship',{x:open.x+40,z:open.z,yaw:1},{speed:0});
  const mouth = netPlace(a);
  assert.ok(Math.hypot(mouth.x-open.x,mouth.z-open.z)<1e-6);
  d.run(5);
  assert.deepEqual(d.ships.crafts,[a,b]);
  assert.ok(Math.abs(netPlace(a).x-open.x)<1e-6);
  assert.equal(a.hull,false);
  assert.deepEqual(wash(a,netPlace(a)),{x:0,z:0});
  // The wash pushes away from the ship.
  const behind = {x:b.x-Math.sin(b.yaw)*(hull.half+2),z:b.z+Math.cos(b.yaw)*(hull.half+2),depth:2}, push = wash(b,behind);
  assert.ok(-(push.x*Math.sin(b.yaw)-push.z*Math.cos(b.yaw))>.7*washing.back);
  d.ships.clear();
  assert.equal(d.ships.busy,false);
});

test('energy goes down a little when caught, and never below resting', () => {
  const energy = new Energy(.5);
  energy.tire(trawling.tires);
  assert.ok(Math.abs(energy.level-.4)<1e-9);
  energy.tire(1);
  assert.equal(energy.level,.2);
});

test('a turtle whose player keeps holding dive still slips out in time, at any speed and with any oxygen', () => {
  for (const air of [capacity,40,31,27,20]) for (const level of [.1,starting,1]) for (const early of [true,false]) {
    const {d,c} = facingNet({air,level}), what = `${air} s, energy ${level}, ${early ? 'from before' : 'once caught'}`;
    let since = null, out = null;
    // Inside it from the start, or not until the bars.
    d.steer = ()=>[0,Number(inNet(c,d.body).back>(early ? 2 : net.hold-.3))];
    d.run(40,()=>{
      if (since===null && c.spent) since = d.time;
      if (since!==null && !d.ships.snag && d.body.depth<=net.roof-.4) out = d.time;
      return out!==null;
    });
    assert.ok(since!==null,`${what}: never in it`);
    assert.ok(out!==null && out-since<trawling.longest+1.5 && d.air.level>0,`${what}: out after ${out-since} s with ${d.air.level} s left`);
  }
});

test('climbing out of a net is no slower while it lets the turtle go by itself', () => {
  const time = way=>{
    const {d} = facingNet({air:27});
    let from = null;
    d.steer = ()=>[0,from===null ? 0 : way];
    d.run(40,()=>{
      if (from===null && d.ships.crafts[0].spent) from = d.time;
      return from!==null && d.body.depth<=net.roof-.4;
    });
    return d.time-from;
  };
  assert.ok(time(-1)<time(0),`${time(-1)} and ${time(0)}`);
});

test('a net that comes slowly is warned about too, before it’s near', () => {
  const {d} = facingNet({},{ahead:1.2,speed:.3});
  d.ships.advance(Object.assign(d.body,{speed:.1}),{quiet:true,air:d.air});
  assert.equal(d.ships.target?.kind,'net');
  assert.equal(d.ships.words,words.net);
  // One that isn't getting any nearer isn't.
  const away = facingNet({body:{heading:facing,yaw:facing}},{ahead:3,speed:.3}).d;
  away.ships.advance(away.body,{quiet:true,air:away.air});
  assert.equal(away.ships.target,null);
});

test('after the hatch, its ship is warned about only when the turtle swims at it', () => {
  const {d,c} = facingNet();
  assert.ok(d.run(20,()=>d.ships.snag));
  d.steer = ()=>[0,-1];
  assert.ok(d.run(3,()=>!d.ships.snag));
  d.steer = ()=>[0,Number(d.body.depth<1.4)];
  d.run(6,()=>{ assert.equal(d.ships.target,null); return false; });
  // Now it's put in front of the bow, going towards it.
  Object.assign(d.body,place({...c,depth:1.5},hull.half+12,0),{heading:c.yaw+Math.PI,yaw:c.yaw+Math.PI});
  d.steer = ()=>[0,0];
  d.run(.5);
  assert.equal(d.ships.target?.kind,'ship');
  assert.equal(d.ships.words,words.ship);
});

// A turtle in the churning water behind a ship, by how far it is behind the stern, to the ship's right and down.
const behindShip = ({back=8,right=0,depth=2.5,turn=0,kind='ship',side=1,...options}={},how={})=>{
  const d = dive({first:true,...options,body:{...place({...open,depth:0},-hull.half-back,right),depth,heading:turn,yaw:turn,...options.body}});
  const c = d.ships.put(kind,{...open},{side,...how});
  return {d,c};
};
// The same without a player or a turtle that swims, so only the water moves it. `run` steps the ship too.
const adrift = (options,how)=>{
  const {d,c} = behindShip(options,how), {still=false,up=false} = options;
  return {d,c,run(seconds,each) {
    for (let i=0; i<steps(seconds); i++) {
      d.ships.advance(d.body,{air:d.air,still,up},event=>d.events.push([event,i*step]));
      each?.();
    }
  }};
};

test('the churning water throws the turtle about, and more strongly nearer the propeller', t => {
  const moved = back=>{
    let most = 0;
    for (const right of [-1.5,0,1.5]) for (const depth of [1.6,2.6,3.6]) {
      const {d,c,run} = adrift({back,right,depth}), was = {...d.body};
      // The ship is held still, so that the turtle stays as far behind it.
      run(.5,()=>{ c.z = open.z; });
      most += Math.hypot(d.body.x-was.x,d.body.z-was.z,d.body.depth-was.depth)/9;
    }
    return most;
  };
  const far = [4,9,15,21,27].map(moved);
  t.diagnostic(`moves it ${far.map(n=>n.toFixed(2)).join(', ')} m in half a second, from 4 to 27 m behind`);
  assert.ok(far.every((n,i)=>!i || n<far[i-1]) && far[0]>1.5 && far.at(-1)>.01);
  // It rocks a turtle that's only near it, and does nothing further away.
  for (const [right,least,most] of [[4.6,.05,1],[12,0,1e-6]]) {
    const {d,run} = adrift({back:10,right,depth:3});
    let lean = 0;
    run(1.5,()=>{ lean = Math.max(lean,Math.abs(d.ships.lean)); });
    assert.ok(lean>=least && lean<=most,`${right}: ${lean}`);
  }
});

test('it can roll the turtle right over, from behind and from both sides, and the turtle comes upright smoothly', t => {
  for (const [name,at] of Object.entries({following:{back:8},'from the right':{back:7,right:8,turn:-Math.PI/2},'from the left':{back:7,right:-8,turn:Math.PI/2}})) {
    const {d} = behindShip(at), {ships} = d;
    let was = 0, whole = 0, quickest = 0;
    const rolled = ()=>{
      // The way round from one step to the next, so going past upside down isn't a jump.
      const change = Math.atan2(Math.sin(ships.lean-was),Math.cos(ships.lean-was));
      whole += change;
      quickest = Math.max(quickest,Math.abs(change)/step);
      was = ships.lean;
      return Math.abs(whole)>1.9*Math.PI;
    };
    assert.ok(d.run(5,rolled),`${name}: ${(whole/Math.PI).toFixed(2)} half turns`);
    assert.ok(named(d,'over')>0);
    const over = d.time;
    // Then it swims out below.
    d.steer = ()=>[0,Number(d.body.depth<14)];
    d.run(5,()=>{ rolled(); return false; });
    t.diagnostic(`${name}: right over after ${over.toFixed(1)} s, at most ${quickest.toFixed(1)} radians a second`);
    assert.ok(quickest<12 && Math.abs(ships.lean)<.02,`${name}: ${quickest}, ${ships.lean}`);
    assert.equal(ships.rush,0);
  }
});

test('steering works all the time in the churning water', () => {
  for (const back of [3,6,10,16]) for (const right of [-2,0,2]) for (const turn of [0,Math.PI/2,Math.PI]) for (const air of [capacity,22]) {
    const turns = across=>{
      const {d} = behindShip({back,right,turn,air});
      d.steer = ()=>[across,0];
      d.run(.8);
      return d.body.heading-turn;
    };
    const [left,none,on] = [-1,0,1].map(turns);
    assert.ok(on-none>.8*(none-left) && none-left>.5,`${back}, ${right}, ${turn}: ${[left,none,on]}`);
    // Down and up do too.
    const sunk = way=>{
      const {d} = behindShip({back,right,turn,air,depth:4});
      d.steer = ()=>[0,way];
      d.run(.8);
      return d.body.depth;
    };
    assert.ok(sunk(1)>sunk(0)+.8 && sunk(-1)<sunk(0)-.8,`${back}, ${right}: ${[-1,0,1].map(sunk)}`);
  }
});

test('it never pushes the turtle towards the propeller, into the hull or into the net', t => {
  let closest = Infinity, near = Infinity;
  for (const side of [-1,1]) for (let back=.2; back<30; back+=1.3) for (let right=-7; right<=7; right+=1) for (const [n,depth] of [.8,2.2,3.6,5.2].entries()) for (const [k,age] of [0,.7,1.9].entries()) {
    // Every second place, in a pattern that still has every distance, depth and age.
    if ((Math.round((back-.2)/1.3)+right+n+k+(side+1)/2)%2) continue;
    const {d,c,run} = adrift({back,right,depth,kind:'net',side}), {screw} = hull;
    c.age = age;
    const gap = ()=>{ const {ahead,right} = aboard(c,d.body); return Math.hypot(ahead+screw.back,right,d.body.depth-screw.depth); };
    const start = gap(), began = aboard(c,d.body), first = inNet(c,d.body), startsIn = Math.abs(first.side)<halfAt(Math.max(0,Math.min(net.tail,first.back)))+1.2 && first.back>-1;
    // One step at a time, with the ship held still.
    const {z} = c;
    for (let i=0; i<24; i++) {
      const was = gap();
      run(step*5,()=>{ c.z = z; });
      if (was<5) assert.ok(gap()>=was-1e-4,`${back}, ${right}, ${depth}: ${was} to ${gap()}`);
      const {ahead} = aboard(c,d.body);
      assert.ok(ahead<=began.ahead+1e-6,'never towards the ship');
    }
    closest = Math.min(closest,gap()-start);
    if (startsIn) continue;
    // Then left to drift with the ship going on, the netting never comes near it.
    run(4,()=>{ const p = inNet(c,d.body); if (p.back>0 && p.back<net.tail) near = Math.min(near,Math.abs(p.side)-halfAt(p.back)); });
    assert.equal(c.within,false);
    assert.equal(d.ships.snag,null);
  }
  t.diagnostic(`at its nearest, a drifting turtle is ${near.toFixed(1)} m from the netting`);
  assert.ok(near>1);
});

test('it never stops or slows a climb for air, and the turtle is upright for its breath', t => {
  let slowest = -Infinity, tilted = 0;
  for (const back of [1,3,5,8,12,18,25]) for (let right=-5; right<=5; right+=1.25) for (const depth of [1.5,3,5,8]) for (const turn of [0,Math.PI/2,Math.PI]) for (const air of [capacity,12]) {
    const {d} = behindShip({back,right,depth,turn,air}), plain = dive({first:true,air,body:{...open,depth,heading:turn}});
    // It has been thrown about for a moment before the player goes up.
    d.run(.6);
    d.steer = plain.steer = ()=>[0,-1];
    plain.body.depth = d.body.depth;
    const began = d.time;
    assert.ok(d.run(6,()=>d.air.breathing) && plain.run(6,()=>plain.air.breathing));
    slowest = Math.max(slowest,d.time-began-plain.time);
    d.run(.45);
    tilted = Math.max(tilted,Math.abs(d.ships.lean));
  }
  t.diagnostic(`at most ${slowest.toFixed(3)} s slower than in open water, and leaning ${tilted.toFixed(2)} half a second into the breath`);
  assert.ok(slowest<.02 && tilted<.5);
});

test('it calms down when oxygen is low, and with reduced motion it never rolls the turtle', () => {
  const tossed = options=>{
    const {d,c,run} = adrift({back:8,depth:2.6,...options});
    let lean = 0, moved = 0, sunk = 0;
    run(2,()=>{ c.z = open.z; Object.assign(d.body,{x:open.x,z:open.z+hull.half+8}); });
    for (let i=0; i<steps(4); i++) {
      const {x,z,depth} = Object.assign(d.body,{x:open.x+.8,z:open.z+hull.half+8,depth:2.6});
      run(step,()=>{ c.z = open.z; });
      moved += Math.hypot(d.body.x-x,d.body.z-z,d.body.depth-depth);
      sunk = Math.max(sunk,d.body.depth-depth);
      lean = Math.max(lean,Math.abs(d.ships.lean));
    }
    return {lean,moved,sunk,over:named(d,'over'),heading:d.body.heading,rush:d.ships.rush};
  };
  const usual = tossed({}), low = tossed({air:20}), still = tossed({still:true});
  assert.ok(usual.lean>3 && usual.over>0);
  assert.ok(low.lean<.25 && !low.over && low.moved<.5*usual.moved && !low.sunk,JSON.stringify([usual,low]));
  assert.ok(still.lean<.3 && !still.over && still.moved<.7*usual.moved && still.heading===0 && still.rush===0,JSON.stringify([usual,still]));
  // A ship that has stopped churns nothing.
  const {d,run} = adrift({back:10,right:3},{speed:0});
  run(2);
  assert.equal(d.ships.lean,0);
});

test('a roll that has started when oxygen gets low still ends upright', () => {
  const {d} = behindShip({back:7});
  assert.ok(d.run(4,()=>Math.abs(d.ships.lean)>2.5));
  d.air = new Air(9);
  d.run(1.6);
  assert.ok(Math.abs(d.ships.lean)<.35,`${d.ships.lean}`);
});

// Places in the white water round a ship, out of the churning water: how far back from the ship's middle, and to its right.
const besideShip = [];
for (const back of [-13,-9,-4,2,8,12,18,26,34]) for (const off of [.3,1.5,3]) for (const way of [-1,1]) besideShip.push([back,way*(Math.max(edgeAt(back),back>hull.half ? 5.5 : 0)+off)]);

test('white water goes all round a moving ship, weaker further out and deeper, and stops with the ship', () => {
  const c = {kind:'ship',hull:true,side:1,speed:trawling.speed,shown:1,yaw:.7,...{x:open.x,z:open.z}}, at = (back,right,depth=1.6)=>rough(c,{...place({...c,depth:0},-back,right),depth}).much;
  for (const way of [-1,1]) for (const back of [-10,0,10,20]) {
    const much = [.5,2.5,4.5,7].map(off=>at(back,way*(edgeAt(back)+off)));
    assert.ok(much[0]>.7 && much.every((n,i)=>!i || n<much[i-1] || !n) && !much[3],`${back}: ${much}`);
    assert.ok(at(back,way*(edgeAt(back)+.5),4)<much[0] && !at(back,way*(edgeAt(back)+.5),6));
  }
  assert.ok(edgeAt(33)>edgeAt(13)+3,'the wake gets wider');
  assert.ok(!at(-17,0) && !at(56,0));
  c.speed = 0;
  assert.equal(at(0,4),0);
});

test('a turtle that nobody steers gets a bumpy ride past the ship, and is never rolled over or taken nearer the propeller', t => {
  for (const seed of [1,2,3,4,5,6]) {
    const d = dive({soon:'ship',seed});
    d.ships.settle(d.body);
    let bumpy = 0, lean = 0, leaving = 0;
    assert.equal(d.run(18,()=>{
      bumpy += Number(Math.abs(d.ships.lean)>.1)*step;
      lean = Math.max(lean,Math.abs(d.ships.lean));
      leaving = Math.max(leaving,d.ships.rush);
      return false;
    }),false);
    if (seed===1) t.diagnostic(`rocks for ${bumpy.toFixed(1)} s, up to ${lean.toFixed(2)} radians, and passes ${d.closest.toFixed(1)} m from the propeller`);
    assert.ok(bumpy>2.5 && lean>.3 && lean<1 && leaving>.3,`${seed}: ${bumpy} s, ${lean}, ${leaving}`);
    assert.ok(d.closest>8 && !named(d,'over'),`${d.closest}`);
  }
});

test('the water round the ship only moves the turtle away from the hull, the propeller and the net', () => {
  let most = 0;
  for (const kind of ['ship','net']) for (const side of [-1,1]) for (const [back,right] of besideShip) for (const depth of [.8,2,3.2,4.6]) for (const age of [0,.6,1.3,2.9]) {
    const {d,c,run} = adrift({back:back-hull.half,right,depth,kind,side}), {screw} = hull, what = `${kind} ${side}, ${back}, ${right}, ${depth}`;
    // A net is put by its front, so its ship is somewhere else.
    Object.assign(d.body,place({...c,depth:0},-back,right),{depth});
    if (churn(c,d.body).much) continue;
    c.age = age;
    const gaps = ()=>{
      const {ahead,right} = aboard(c,d.body), off = Math.max(0,Math.abs(right)-edgeAt(Math.min(hull.half,-ahead)));
      return {hull:Math.hypot(Math.max(0,Math.abs(ahead)-hull.half),off,Math.max(0,d.body.depth-hull.deep)),screw:Math.hypot(ahead+screw.back,right,d.body.depth-screw.depth),side:right*c.side};
    };
    const {z} = c, start = gaps();
    let was = start;
    for (let i=0; i<60; i++) {
      run(step,()=>{ c.z = z; });
      const now = gaps();
      assert.ok(now.hull>=was.hull-1e-6 || back>hull.half,`${what}: hull ${was.hull} to ${now.hull}`);
      if (now.screw<5) assert.ok(now.screw>=was.screw-1e-6,`${what}: propeller ${was.screw} to ${now.screw}`);
      // Right by the propeller, the wash that keeps the turtle off it can still move it a little that way.
      if (kind==='net') assert.ok(now.side<=was.side+1e-6 || back>11 && now.side<churning.net[1],`${what}: net ${was.side} to ${now.side}`);
      was = now;
    }
    most = Math.max(most,Math.abs(was.side-start.side));
    assert.equal(named(d,'over'),0);
  }
  assert.ok(most>.3,`${most}`);
});

test('beside a ship, steering works and a climb for air is as quick as in open water, with the turtle upright for its breath', t => {
  let slowest = -Infinity, tilted = 0;
  for (const [back,right] of besideShip) for (const depth of [1.6,3,5]) for (const air of [capacity,12]) {
    const {d} = behindShip({back:back-hull.half,right,depth,air}), plain = dive({first:true,air,body:{...open,depth}}), what = `${back}, ${right}, ${depth}`;
    d.run(.6);
    d.steer = plain.steer = ()=>[0,-1];
    plain.body.depth = d.body.depth;
    const began = d.time;
    assert.ok(d.run(6,()=>d.air.breathing) && plain.run(6,()=>plain.air.breathing),what);
    slowest = Math.max(slowest,d.time-began-plain.time);
    d.run(.45);
    tilted = Math.max(tilted,Math.abs(d.ships.lean));
    const turns = across=>{
      const {d} = behindShip({back:back-hull.half,right,depth,air});
      // Without the hull's own push, which has its own tests.
      for (let i=0; i<steps(.8); i++) { advance(d.body,across,0,step); d.ships.advance(d.body,{air:d.air}); }
      return d.body.heading;
    };
    const [left,none,on] = [-1,0,1].map(turns);
    assert.ok(on-none>.8*(none-left) && none-left>.4,`${what}: ${[left,none,on]}`);
  }
  t.diagnostic(`at most ${slowest.toFixed(3)} s slower, and leaning ${tilted.toFixed(2)} half a second into the breath`);
  assert.ok(slowest<.02 && tilted<.4);
});

test('the water beside a ship is calmer when oxygen is low and with reduced motion', () => {
  const rocked = options=>{
    const {d,c,run} = adrift({back:-8,right:4.5,depth:2,...options}), start = {...d.body}, {z} = c;
    let lean = 0, sunk = 0, moved = 0;
    run(1.5,()=>{ c.z = z; Object.assign(d.body,start); });
    for (let i=0; i<steps(5); i++) {
      Object.assign(d.body,{x:start.x,z:start.z,depth:2});
      run(step,()=>{ c.z = z; });
      moved += Math.hypot(d.body.x-start.x,d.body.z-start.z,d.body.depth-2);
      sunk = Math.max(sunk,d.body.depth-2);
      lean = Math.max(lean,Math.abs(d.ships.lean));
    }
    return {lean,sunk,moved,heading:d.body.heading,rush:d.ships.rush};
  };
  const usual = rocked({}), low = rocked({air:20}), still = rocked({still:true});
  assert.ok(usual.lean>.3 && usual.sunk>0 && usual.rush>.2,JSON.stringify(usual));
  assert.ok(low.lean<.3*usual.lean && !low.sunk && low.moved<.3*usual.moved,JSON.stringify(low));
  assert.ok(still.lean<.5*usual.lean && still.moved<.5*usual.moved && still.heading===0 && still.rush===0,JSON.stringify(still));
});

test('a turtle that turns round ten seconds after passing the ship still finds the same one, with its propeller towards it', () => {
  for (let seed = 1; seed <= 6; seed++) {
    const ships = new Trawler(seed, 'ship'), body = swimmer(seed % 2 ? 300 : 760, 20, 7, 0), air = {level: 80, warning: '', breathing: false};
    let first, since = 0;
    body.speed = 3.6;
    for (let i = 0; i < 60 / step && since < 13; i++) {
      const c = ships.crafts[0];
      // One that finds no way through the reefs goes before it's seen.
      if (c?.shown) first ??= c;
      const ahead = c && (c.x-body.x)*Math.sin(body.heading)-(c.z-body.z)*Math.cos(body.heading);
      if (first && (since || ahead < -hull.half)) since += step;
      const way = c && since > 10 ? Math.atan2(c.x-body.x, body.z-c.z)-body.heading : 0;
      advance(body, Math.max(-1, Math.min(1, 3*Math.atan2(Math.sin(way), Math.cos(way)))), 0, step);
      ships.advance(body, {air, quiet: true, turn: true});
    }
    const [c] = ships.crafts;
    assert.ok(since >= 13 && c === first, `${seed}: it has gone`);
    assert.ok(aboard(c, body).ahead < -hull.half, `${seed}: behind it`);
  }
});
