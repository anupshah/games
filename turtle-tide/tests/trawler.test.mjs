import assert from 'node:assert/strict';
import test from 'node:test';
import { Air, capacity } from '../air.js';
import { Energy, pace, starting } from '../energy.js';
import { nudge } from '../nudge.js';
import { advance, carry, deepest, from, place, roomFor, sandDepth, step, swimmer } from '../swim.js';
import { aboard, floorAt, halfAt, hull, hullParts, inNet, net, netPlace, trawling, Trawler, wash, washing, waysPast, words } from '../trawler.js';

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
  for (let ahead=-44; ahead<=20; ahead+=2) for (let right=-6; right<=22; right+=2) for (const depth of [1.6,3,5,8,14,28]) for (const h of [0,2,4]) {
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
  assert.ok(tried>3000);
  assert.ok(slowest<1.2);
});

test('the propeller never touches the turtle, however it swims, and the hull only moves it aside', t => {
  let closest = Infinity;
  for (const level of [.2,1]) for (let right=-3; right<=3; right+=1) for (const depth of [0,1,2.2,3.4,5]) for (const h of [0,Math.PI,Math.PI/2,-Math.PI/2,.4]) {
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

test('it’s rare, never in a first dive, and never without plenty of oxygen and deep, open water', t => {
  let some = 0, nets = 0;
  for (let seed=1; seed<=300; seed++) {
    const first = new Trawler(seed,undefined,true), ships = new Trawler(seed), air = new Air();
    const body = {...swimmer(),...open,depth:8};
    let came = 0;
    for (let i=0; i<steps(210); i++) {
      first.advance(body,{air});
      ships.advance(body,{air});
      if (ships.busy && !came) came = ships.crafts[0];
      if (came) break;
    }
    assert.equal(first.busy,false);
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

test('one never comes to meet a turtle at a reef, and goes when rock is in its way', () => {
  const d = dive({first:true,body:{...open,depth:6}}), asked = [];
  assert.equal(d.ships.begin(d.body,'net',p=>{ asked.push(p); return 'reef'; }),false);
  assert.ok(asked.length && from(d.body,asked[0]).away>40);
  let gone = 0;
  for (let k=0; k<60; k++) {
    const heading = k*.7, body = {...swimmer(),x:-300+37*k%600,z:-300-61*k%700,depth:6,heading,yaw:heading}, ships = new Trawler(k+1,undefined,true), air = new Air();
    if (!ships.begin(body,'ship')) continue;
    // The turtle keeps up with it.
    for (let i=0; i<steps(80) && ships.busy; i++) {
      const [c] = ships.crafts;
      Object.assign(body,place({...c,depth:6},-5,8));
      ships.advance(body,{air});
      if (c.shown>.1) assert.ok(roomFor({...c,depth:0},4,6),'over rock');
    }
    gone += Number(!ships.busy);
  }
  assert.ok(gone>5);
});

test('players who dodge, ignore the warning or are slow never run out of oxygen because of one', t => {
  const least = {};
  for (const kind of ['net','ship']) for (const who of ['dodges','ignores','slow','lost']) for (let seed=1; seed<=8; seed++) {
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
