import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { Danger } from '../life/danger.js';
import { animals, inView, shell } from '../life/encounters.js';
import { Harmless, kinds, sharing } from '../life/harmless.js';
import { clearTrail, nudge } from '../turtle/nudge.js';
import { hovering } from '../life/nurse-shark.js';
import { craft, cruising, waving } from '../people/submarine.js';
import { basking, drifting, reach } from '../life/sunfish.js';
import { looking } from '../life/alongside.js';
import { frameFace } from '../life/face.js';
import { advance, clearLine, deepest, from, place, roomFor, sandDepth, step, swimmer } from '../turtle/swim.js';
import { beside, big, facing, feeding, gliding, meeting } from '../life/whale-shark.js';

// Enough of Three.js to build the whale shark and look at its corners.
registerHooks({resolve: (name, context, next) => name !== 'three' ? next(name, context) : {shortCircuit: true, url: 'data:text/javascript,'+encodeURIComponent(`
  export class Float32BufferAttribute { constructor(array) { this.array = array; } }
  export class BufferGeometry { attributes = {}; setAttribute(name,value) { this.attributes[name] = value; } setIndex(faces) { this.faces = faces; } computeVertexNormals() {} }`)}});
const {swinging,whaleShark} = await import('../life/gentle-bodies.js');

const steps = seconds=>Math.round(seconds/step);
const start = {nurse:{x:-79,z:-35,heading:0}, whaleshark:{x:-220,z:-580,heading:2}, sunfish:{x:-220,z:-580,heading:2}, submarine:{x:-220,z:-580,heading:2}};
const turtle = (name,speed=3.8)=>Object.assign(swimmer(),{...start[name],yaw:start[name].heading,depth:1.65,speed});
const only = (gentle,name)=>gentle[name==='whaleshark' ? 'whale' : name].members[0];
// Swim with one, as main.js does. `drive` returns [across, down], as the keys do.
function swim(name,seconds,drive,visit=()=>{},seed=3,body=turtle(name)) {
  const gentle = new Harmless(seed,name), usual = body.speed;
  for (let i=0; i<steps(seconds); i++) {
    const m = only(gentle,name), [across,down] = drive(body,m,i*step);
    gentle.advance(body,{climbing:down<0});
    body.speed = gentle.pace(body,usual,false,across,down);
    advance(body,across,down,step);
    nudge(body,gentle.touching().flat(),down<0,step);
    if (only(gentle,name)) visit(only(gentle,name),body,i*step,gentle);
  }
  return {gentle,body};
}
const towards = (body,p,depth)=>{
  const {ahead,side} = from(body,p), miss = Math.atan2(side,ahead);
  return [Math.max(-1,Math.min(1,miss*4)),Math.max(-1,Math.min(1,depth-body.depth))];
};

test('each link brings its animal within a few seconds, close to the way the turtle is going', () => {
  for (const name of kinds) for (const seed of [1,2,3,4]) {
    let first, near = Infinity, i = 0;
    swim(name,14,()=>[0,0],(m,body,time)=>{
      if (m.clear>.9) first ??= time;
      if (!(i++%12)) near = Math.min(near,from(body,m).away);
    },seed);
    assert.ok(first<4,`${name}, seed ${seed}: ${first} s`);
    assert.ok(near<7.5,`${name}, seed ${seed}: ${near.toFixed(1)} m`);
  }
});

test('none of them is a danger, and none can start a warning', () => {
  for (const name of kinds) {
    assert.equal(animals[name],undefined);
    const threat = new Danger();
    swim(name,3,()=>[0,0],(m,body)=>threat.advance(body,null,{}));
    assert.deepEqual([threat.near,threat.target,threat.words],[0,null,'']);
  }
});

test('they never appear, vanish or change size where the turtle could see it', () => {
  for (const name of kinds) for (const seed of [1,2,3]) {
    let last, clear = 0;
    const {gentle} = swim(name,130,(body,m,time)=>[Math.sin(time*.11+seed)*.5,Math.sin(time*.3)*.3],m=>{
      assert.ok(Math.abs(m.clear-(m===last ? clear : 0))<step*1.2,`${name}: ${clear} to ${m.clear}`);
      assert.equal(m.scale,name==='whaleshark' ? big : undefined);
      [last,clear] = [m,m.clear];
    },seed);
    assert.ok(gentle);
  }
});

test('they keep clear of rock and reef, and in deep enough water', () => {
  for (const name of kinds) for (const seed of [1,2,3]) {
    let i = 0;
    swim(name,120,(body,m,time)=>[Math.sin(time*.13+seed)*.6,0],m=>{
      if (i++%20) return;
      assert.ok(roomFor(m,1.2),`${name} is ${JSON.stringify([m.x,m.z,m.depth])}`);
      assert.ok(m.depth<=deepest(m)+.6 && m.depth>.4);
    },seed);
  }
});

test('climbing for air is as quick from under each of them as in open water', () => {
  for (const name of kinds) {
    const time = (under,after)=>{
      const gentle = new Harmless(3,name), body = turtle(name);
      for (let i=0; i<steps(after); i++) gentle.advance({...body,...only(gentle,name) ? place(only(gentle,name),0,12) : {}});
      const m = only(gentle,name), at = place(m,...under);
      if (name==='sunfish' && after===20) assert.ok(Math.abs(m.roll)>1.2);
      Object.assign(body,at,{depth:m.depth+3,heading:m.yaw,yaw:m.yaw});
      const alone = {...body};
      let took = 0, clear = 0;
      for (; body.depth>.12 && took<12; took+=step) {
        gentle.advance(body,{climbing:true,urgent:true});
        body.speed = gentle.pace(body,3.8,true);
        assert.equal(body.speed,3.8);
        advance(body,0,-1,step);
        nudge(body,gentle.touching().flat(),true,step);
      }
      for (; alone.depth>.12; clear+=step) advance(alone,0,-1,step);
      return [took,clear];
    };
    for (const under of [[0,0],[1,.3],[-1,-.3],[-3,0],[2.5,.6]]) for (const after of [6,20]) {
      const [took,clear] = time(under,after);
      assert.ok(took<=clear+.35,`${name} from ${under}: ${took.toFixed(2)} s and not ${clear.toFixed(2)}`);
    }
  }
});

test('the turtle never swims into one', () => {
  for (const name of kinds) {
    let least = Infinity, i = 0;
    swim(name,40,(body,m)=>m ? towards(body,m,m.depth) : [0,0],(m,body,time,gentle)=>{
      if (i++%6 || m.distance>3) return;
      for (const parts of gentle.touching()) for (const p of parts) least = Math.min(least,Math.hypot(p.x-body.x,p.z-body.z,p.depth-body.depth)-p.radius-shell);
    });
    assert.ok(least>-.3 && least<1,`${name}: ${least.toFixed(2)} m`);
  }
});

test('only one of the whale shark, the sunfish and the submarine comes at a time, the first and last of them in every dive, and none at the very start', t => {
  const found = {whaleshark:0,sunfish:0,submarine:0};
  let dives = 0;
  for (let seed=1; seed<=60; seed++) {
    const gentle = new Harmless(seed), body = turtle('sunfish');
    const seen = new Set();
    dives++;
    for (let i=0; i<steps(240); i+=1) {
      body.x += Math.sin(body.heading)*3.8*step;
      body.z -= Math.cos(body.heading)*3.8*step;
      // Round in a wide ring, over deep water.
      body.heading += .02*step;
      body.yaw = body.heading;
      gentle.advance(body);
      const about = ['whaleshark','sunfish','submarine'].filter(name=>only(gentle,name));
      assert.ok(about.length<2);
      if (about.length) assert.ok(i*step>=Math.min(gliding.first[0],drifting.first[0],cruising.first[0])-1);
      about.forEach(name=>seen.add(name));
    }
    seen.forEach(name=>found[name]++);
  }
  t.diagnostic(`${JSON.stringify(found)} in ${dives} dives`);
  assert.ok(found.whaleshark>dives*.75);
  assert.ok(found.sunfish>dives*.3 && found.sunfish<dives*.75);
  assert.ok(found.submarine>dives*.75);
});

test('in an ordinary dive each comes out of the haze ahead, over deep water, and only with air to spare', () => {
  const rules = {whaleshark:gliding,sunfish:drifting,submarine:cruising}, met = {whaleshark:0,sunfish:0,submarine:0,nurse:0};
  for (let seed=1; seed<=40; seed++) {
    const gentle = new Harmless(seed), last = {}, body = Object.assign(swimmer(),{x:seed*23%200-100,z:-60-seed*37%260,heading:seed,yaw:seed,depth:5});
    for (let i=0; i<steps(200); i++) {
      const air = i*step%60<30 ? 90 : sharing.air-1, was = {...body};
      gentle.advance(body,{air});
      for (const name of kinds) {
        const m = only(gentle,name);
        if (m && m!==last[name]) {
          met[name]++;
          if (name==='nurse') assert.ok(from(was,m).away>=hovering.leave[1]-1 || !clearLine(was,m),'a nurse shark came into view from nowhere');
          else assert.ok(air>=sharing.air && sandDepth(-body.z)>=rules[name].deep && inView(was,m.x,m.depth,m.z) && from(was,m).away>rules[name].range-3,`${name}, seed ${seed}`);
        }
        last[name] = m;
      }
      advance(body,.4*Math.sin(i*step*.05+seed),0,step);
    }
  }
  assert.ok(Math.min(...Object.values(met))>1,JSON.stringify(met));
});

test('a whale shark on its way holds other things off, so nothing sends it away before it’s been seen', () => {
  const gentle = new Harmless(3,'whaleshark'), body = turtle('whaleshark');
  for (let i=0; i<steps(1); i++) gentle.advance(body);
  const m = only(gentle,'whaleshark');
  assert.ok(from(body,m).away>sharing.near && gentle.busy,'while it’s far off ahead');
  // Once the turtle has left it behind, the sea isn't kept for it.
  Object.assign(body,place(m,30,0),{heading:m.yaw,yaw:m.yaw});
  gentle.advance(body);
  assert.ok(only(gentle,'whaleshark') && !gentle.busy);
});

test('they wait while something else is about, or it isn’t their turn, and come as soon as they can', () => {
  for (const name of ['whaleshark','sunfish','submarine']) for (const busy of [{quiet:false},{turn:false}]) {
    const gentle = new Harmless(1,name), body = turtle(name);
    for (let i=0; i<steps(60); i++) {
      gentle.advance(body,busy);
      assert.ok(!only(gentle,name));
    }
    assert.ok(gentle.due);
    for (let i=0; i<steps(1); i++) gentle.advance(body);
    assert.ok(only(gentle,name) && !gentle.due,name);
  }
  const gentle = new Harmless(3,'nurse'), body = turtle('nurse');
  for (let i=0; i<steps(5); i++) gentle.advance(body,{quiet:false});
  assert.ok(!gentle.nurse.shark && !gentle.due);
});

test('a dive that carries on has the same ones still to come, and doesn’t wait again', () => {
  const gentle = new Harmless(3), again = new Harmless(8), body = turtle('sunfish');
  for (let i=0; i<steps(30); i++) gentle.advance(body,{quiet:false});
  again.waits = gentle.waits;
  assert.deepEqual(again.waits.map(w=>w && Math.round(w)),gentle.waits.map(w=>w && Math.round(w)));
  assert.ok(JSON.stringify(gentle.waits)===JSON.stringify(JSON.parse(JSON.stringify(gentle.waits))));
});

test('one that was about when the dive was saved comes again, but not one that was leaving', () => {
  for (const [i,name] of ['whaleshark','sunfish','submarine'].entries()) {
    const gentle = new Harmless(3), again = new Harmless(8), body = turtle(name);
    gentle.waits = [0,1,2].map(k=>k===i ? 0 : null);
    for (let k=0; k<steps(5) && !only(gentle,name); k++) gentle.advance(body);
    const {waits} = gentle;
    assert.deepEqual(waits,[0,1,2].map(k=>k===i ? sharing.back : null),name);
    again.waits = JSON.parse(JSON.stringify(waits));
    for (let k=0; k<steps(sharing.back-1); k++) again.advance(body);
    assert.ok(!only(again,name),name);
    for (let k=0; k<steps(3); k++) again.advance(body);
    assert.ok(only(again,name),name);
    gentle.advance(body,{hurry:true});
    assert.ok(only(gentle,name).leaving && (name==='sunfish' ? gentle.waits[i]===null : gentle.waits[i]>sharing.back),name);
  }
});

test('a whale shark comes back 10 to 20 minutes after the last one, and submarines come more often than that', () => {
  for (const [i,name,again] of [[0,'whaleshark',gliding.again],[2,'submarine',cruising.again]]) {
    const gentle = new Harmless(3), body = turtle(name);
    gentle.waits = [0,1,2].map(k=>k===i ? 0 : null);
    for (let k=0; k<steps(5) && !only(gentle,name); k++) gentle.advance(body);
    gentle.advance(body,{hurry:true});
    const wait = gentle.waits[i];
    assert.ok(wait>again[0]-1 && wait<=again[1],name);
    for (let k=0; k<steps(60) && only(gentle,name); k++) gentle.advance(body,{hurry:true});
    assert.ok(!only(gentle,name));
    for (let k=0; k<steps(wait+5) && !only(gentle,name); k++) gentle.advance(body);
    assert.ok(only(gentle,name),name);
  }
  assert.ok(cruising.again[1]<gliding.again[0]/2);
});

test('following one that is leaving never keeps everything else away', () => {
  const met = new Set();
  for (let seed=1; seed<=20; seed+=2) {
    const gentle = new Harmless(seed), body = turtle('sunfish');
    gentle.waits = gentle.waits.map((wait,i)=>i===seed%3 ? 20 : wait); // Each kind comes first in some of them.
    let busy = 0;
    for (let i=0; i<steps(420); i++) {
      const name = ['whaleshark','sunfish','submarine'].find(name=>only(gentle,name)), m = name && only(gentle,name);
      busy = gentle.busy ? busy+step : 0;
      assert.ok(busy<Math.max(gliding.stays,drifting.stays,cruising.stays)+1,`${name}, seed ${seed}`);
      gentle.advance(body);
      if (m && m.age>20) met.add(name);
      // Circle until one comes, and then stay with it.
      const [across,down] = m ? towards(body,m,m.depth) : [.3,0];
      advance(body,m && from(body,m).away<5 ? .5 : across,down,step);
      nudge(body,gentle.touching().flat(),false,step);
    }
  }
  assert.deepEqual([...met].sort(),['submarine','sunfish','whaleshark']);
});

test('they go when a danger or a race comes, by swimming off as the haze closes', () => {
  // The submarine only moves away, because a thing that people made can't melt into the sea close by.
  for (const name of kinds) if (name!=='submarine') {
    const gentle = new Harmless(3,name), body = turtle(name,3.4);
    for (let i=0; i<steps(5); i++) gentle.advance(body);
    assert.ok(only(gentle,name).clear>.9);
    let time = 0;
    for (; only(gentle,name)?.clear && time<9; time+=step) gentle.advance(body,{hurry:true,quiet:false});
    assert.ok(time>hovering.fades-.1 && time<4,`${name}: ${time.toFixed(1)} s`);
    assert.ok(name==='nurse' || !gentle.busy);
  }
});

test('swimming along a whale shark is slow enough to look at it, from its tail to its face', t => {
  let along = 0, level = 0, looks = 0, was = false, slowest = Infinity, set = false;
  swim('whaleshark',45,()=>[0,0],(m,body,time,gentle)=>{
    // Beside its tail and going its way, because nothing brings the turtle closer.
    if (!set && m.clear===1) {
      set = true;
      Object.assign(body,place(m,-7,3.4),{depth:m.depth,heading:m.yaw,yaw:m.yaw});
    }
    if (!set) return;
    const {ahead} = from(m,body,m.yaw), face = gentle.gazing && ahead>beside.face-.8 && body.speed<beside.slow;
    if (gentle.gazing && !face && !looks) along += step;
    if (face) level += step;
    if (face && !was) looks++;
    was = face;
    slowest = Math.min(slowest,body.speed);
  });
  t.diagnostic(`${along.toFixed(1)} s along it, ${level.toFixed(1)} s by its face, never slower than ${slowest.toFixed(1)} m/s`);
  assert.ok(along>2 && along<9);
  assert.ok(level>beside.looks-1.5 && level<beside.looks+2);
  assert.equal(looks,1);
  assert.ok(slowest>.5);
});

test('a climb ends a look at a whale shark, a firm turn shows the way ahead, and both give the turtle its speed back', () => {
  for (const [way,held,ends,quick] of [[[0,-1],5,true,true],[[1,0],2.5,false,true],[[-1,0],2.5,false,true],[[.4,-.3],5,false,false],[[-.6,.3],5,false,false]]) {
    let since, done = false, most = 0, ahead = false;
    const body = turtle('whaleshark'), gentle = new Harmless(3,'whaleshark');
    for (let i=0; i<steps(30) && !(i*step>since+held); i++) {
      const {shark:m} = gentle.whale, time = i*step;
      if (since===undefined && m?.clear===1) {
        // Held in place beside it, to see only what the steering does.
        if (body.set===undefined) body.set = time;
        if (time>body.set+4) since = time;
      }
      if (body.set!==undefined) Object.assign(body,place(m,1,3.4),{depth:m.depth,heading:m.yaw,yaw:m.yaw});
      const [across,down] = since===undefined ? [0,0] : way;
      gentle.advance(body,{climbing:down<0});
      body.speed = gentle.pace(body,3.8,false,across,down);
      if (since===undefined) { if (time>body.set+looking.comes+.2) assert.ok(gentle.gazing && gentle.view(body,1,false).blend>.99 && body.speed<gliding.speed+beside.pass+.1); continue; }
      if (way[1]===-1) assert.equal(body.speed,3.8); // At once.
      done ||= !gentle.gazing;
      ahead ||= !gentle.view(body,1,false);
      most = Math.max(most,body.speed);
    }
    assert.deepEqual([done,most>3.5,ahead],[ends,quick,quick],`${way}`);
  }
});

test('a whale shark is about as long as the longest real ones', () => assert.ok(big*10>=17 && big*10<=18.8));

test('a turtle that nobody steers is led out from a whale shark to beside its eye, and never closer in, and real steering has it to itself', () => {
  for (const side of [-1,1]) for (const [wide,lower] of [[.5,4],[-.5,-3.4],[1.5,3.5],[8,.6]]) for (const off of [0,side*.5]) {
    let set, nearest = Infinity, now, body, last = 0;
    const gentle = new Harmless(3,'whaleshark');
    body = turtle('whaleshark');
    for (let i=0; i<steps(24); i++) {
      gentle.advance(body,{});
      const m = gentle.whale.shark;
      if (!set && m?.clear===1) {
        set = i*step;
        Object.assign(body,place(m,0,side*wide),{depth:m.depth+lower,heading:m.yaw+off,yaw:m.yaw+off});
      }
      body.speed = gentle.pace(body,3.8,false,0,0);
      advance(body,...gentle.steer(body,0,0) ?? [0,0],step);
      nudge(body,gentle.touching().flat(),false,step);
      if (set===undefined || !m) continue;
      now = from(m,body,m.yaw);
      nearest = Math.min(nearest,Math.abs(now.side));
      last = i*step-set;
      if (last>8) break;
    }
    const where = `${side} ${wide} ${lower} ${off}: ${JSON.stringify(now)}`;
    assert.ok(last>8,where);
    assert.ok(Math.abs(now.side)>4 && Math.abs(now.down-beside.lower)<.6 && now.ahead>4,where);
    if (wide===8) assert.ok(nearest>beside.aside,where);
  }
  for (const [across,down] of [[1,0],[-.7,0],[0,.7],[0,-.7]]) {
    let checked = 0;
    swim('whaleshark',12,()=>[0,0],(m,body,time,gentle)=>{
      const steered = gentle.steer(body,across,down);
      if (!steered) return;
      checked++;
      if (across) assert.equal(steered[0],across);
      else assert.equal(steered[1],down);
    });
    assert.ok(checked);
  }
});

// Swim beside a whale shark's face from its middle, and call `visit` in each step of the meeting.
function meet(side,{off=0,wide=4.6,deeper=1,still=false,drive=()=>[0,0]}={},visit) {
  const gentle = new Harmless(3,'whaleshark'), body = turtle('whaleshark');
  let set = false;
  for (let i=0; i<steps(34); i++) {
    const [across,down] = drive(gentle,body);
    gentle.advance(body,{climbing:down<0});
    const m = gentle.whale.shark;
    if (!set && m?.clear===1) {
      set = true;
      Object.assign(body,place(m,0,side*wide),{depth:m.depth+deeper,heading:m.yaw+off,yaw:m.yaw+off});
    }
    body.speed = gentle.pace(body,3.8,false,across,down,still);
    advance(body,across,down,step);
    nudge(body,gentle.touching().flat(),down<0,step);
    if (set && m) visit(gentle.whale,body,gentle);
  }
}

test('by a whale shark’s face its open mouth and the turtle are well inside the picture on both kinds of screen, and the camera is out of its body', () => {
  for (const side of [-1,1]) for (const narrow of [0,1]) for (const how of [{},{off:side*.3,wide:6},{off:-side*.2},{deeper:-2.5},{wide:3.6},{still:true}]) {
    const at = `side ${side}, narrow ${narrow}, ${JSON.stringify(how)}`, aspect = narrow ? 390/844 : 844/390, fov = narrow ? 81 : 59;
    let wide = 0, i = 0;
    meet(side,how,(whale,body)=>{
      const m = whale.shark;
      if (m.act<1.2 || i++%8) return;
      wide = Math.max(wide,m.act);
      const shot = whale.view(body,narrow,how.still), slope = .18, found = whale.parts();
      assert.ok(shot.blend>.9,`${at}: the mouth opened before the view was round`);
      const back = clearTrail({...body,yaw:shot.yaw},found,shot.reach,slope);
      const position = {x:body.x-back*Math.sin(shot.yaw),y:-body.depth+slope*back,z:body.z+back*Math.cos(shot.yaw)};
      for (const p of found) assert.ok(Math.hypot(p.x-position.x,p.depth+position.y,p.z-position.z)-p.radius>.3,`${at}: the camera is in its body`);
      const camera = {position,rotation:{y:-shot.yaw,x:0},aspect}, zoom = frameFace(camera,shot,body,1,fov), half = Math.tan(fov*Math.PI/360)/zoom;
      const {y,x} = camera.rotation;
      const inside = (p,edge)=>{
        const a = p.x-position.x, b = -p.depth-position.y, c = p.z-position.z;
        const across = a*Math.cos(y)-c*Math.sin(y), level = -a*Math.sin(y)-c*Math.cos(y), far = level*Math.cos(x)+b*Math.sin(x), up = b*Math.cos(x)-level*Math.sin(x);
        assert.ok(far>0 && Math.abs(across/far)<edge*half*aspect && Math.abs(up/far)<edge*half,`${at}: ${(across/far/half/aspect).toFixed(2)}, ${(up/far/half).toFixed(2)}`);
      };
      // The lips at each corner, as far apart as they get, with its head turned as it is.
      const k = big, turn = facing.turn*m.towards, drop = feeding.drop*m.act;
      for (const [ahead,right,down] of [[5,0,.17+drop],[5,0,-.2-feeding.lift*m.act],[4.6,.85,.1],[4.6,-.85,.1],[4.8,.5,drop],[4.8,-.5,drop]]) {
        const d = ahead+facing.joint;
        inside(place(m,k*(-facing.joint+d*Math.cos(turn)-right*Math.sin(turn)),k*(d*Math.sin(turn)+right*Math.cos(turn)),k*down),.97);
      }
      for (const ahead of [-1,1]) inside(place({...body},ahead,0),.97);
    });
    assert.ok(wide>feeding.wide*.95,`${at}: ${wide}`);
  }
});

// The whale shark's corners as [x, y, z], how far round and which part, and its faces.
function whaleMesh() {
  const {attributes:{position,marks},faces} = whaleShark(), corners = [], joins = [];
  for (let i=0; i<position.array.length/3; i++) corners.push([...position.array.slice(3*i,3*i+3),...marks.array.slice(2*i,2*i+2)]);
  for (let i=0; i<faces.length; i+=3) joins.push(faces.slice(i,i+3));
  return {corners,skin:joins.filter(f=>f.every(i=>corners[i][4]===0))};
}
// How far along a line from `p` it goes through each of some faces, in both directions.
function crossings(p,way,faces) {
  const sub = (a,b)=>a.map((n,k)=>n-b[k]), dot = (a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross = (a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  return faces.flatMap(([a,b,c])=>{
    const e = sub(b,a), f = sub(c,a), h = cross(way,f), flat = dot(e,h), s = sub(p,a), q = cross(s,e), u = dot(s,h)/flat, v = dot(way,q)/flat;
    return u>=0 && v>=0 && u+v<=1 ? [dot(f,q)/flat] : [];
  });
}
const middle = list=>[0,1,2].map(k=>list.reduce((sum,p)=>sum+p[k],0)/list.length);

test('a whale shark’s eyes stay set into its head all through the meeting, whichever way it turns and however wide its mouth is', () => {
  // The bends are the game's own, from the shader.
  const turning = 'p.xz = cos(turning)*p.xz+sin(turning)*vec2(-p.z,p.x);';
  assert.ok(swinging.includes(turning));
  const bend = new Function('p','marks','act','towards','beat','effort',`
    const {cos,sin} = Math, smoothstep = (a,b,x)=>{ const t = Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t); };
    let shown, around, part;
    ${swinging.replace(turning,'[p.x,p.z] = [cos(turning)*p.x-sin(turning)*p.z,cos(turning)*p.z+sin(turning)*p.x];').replaceAll('float ','let ')}
    return [p.x,p.y,p.z];`);
  const {corners,skin} = whaleMesh();
  const eyes = [-1,1].map(side=>{
    const all = corners.filter(([x,,z,,part])=>part===4 && z<-4 && x*side>0);
    const cheek = skin.filter(f=>f.every(i=>corners[i][0]*side>.5 && corners[i][2]<-3.8));
    return {ball:all.slice(0,108),pupil:all.slice(108,188),cheek:cheek.map(f=>f.map(i=>corners[i]))};
  });
  for (const side of [-1,1]) {
    let i = 0, wide = 0, turned = 0, shut = 9;
    meet(side,{},({shark:m})=>{
      if (i++%15) return;
      [wide,turned,shut] = [Math.max(wide,m.act),Math.max(turned,m.towards*side),Math.min(shut,m.act)];
      const now = ([x,y,z,x2,y2])=>bend({x,y,z},{x:x2,y:y2},m.act,m.towards,m.phase+m.beat,1);
      for (const {ball,pupil,cheek} of eyes) {
        const at = middle(ball.map(now)), out = middle(pupil.map(now)).map((n,k)=>n-at[k]), long = Math.hypot(...out);
        const gap = Math.min(...crossings(at,out.map(n=>n/long),cheek.map(f=>f.map(now))).map(Math.abs));
        assert.ok(gap<.02,`side ${side}, mouth ${m.act.toFixed(2)}, turned ${m.towards.toFixed(2)}: the middle of an eye is ${gap.toFixed(3)} from the skin`);
      }
    });
    assert.ok(wide>feeding.wide*.95 && turned>.9 && shut<.15,`${wide} ${turned} ${shut}`);
  }
});

test('a whale shark’s side fins start inside its body, and its suckerfish touch its belly', () => {
  const {corners,skin} = whaleMesh(), faces = skin.map(f=>f.map(i=>corners[i]));
  for (const part of [1.25,1.5]) {
    const fins = corners.filter(c=>c[4]===part);
    for (const root of [fins.slice(0,8),fins.slice(136,144)]) for (const p of root) {
      assert.equal(crossings(p,[.001,1,.0013],faces).filter(far=>far>0).length%2,1,`${p}`);
    }
  }
  const fish = corners.filter(([,,z,,part])=>part===4 && z>-4);
  assert.equal(fish.length,240);
  for (let i=0; i<240; i+=80) {
    const gap = Math.min(...fish.slice(i,i+80).map(p=>Math.min(...crossings(p,[0,1,0],faces))));
    assert.ok(gap<0 && gap>-.03,`${gap}`);
  }
});

test('a whale shark looks at the turtle, sends its fish round it and swallows two mouthfuls of plankton, with no stars in it, while the turtle waves', () => {
  for (const still of [false,true]) for (const side of [-1,1]) {
    let gulps = 0, open = false, waved = 0, round = 0, most = 0, leaned = 0, before = 0;
    const closing = {shut:[],wide:[]};
    let last = [];
    meet(side,{still},(whale,body)=>{
      const m = whale.shark, wide = m.act>1.6;
      if (wide && !open) gulps++;
      if (!gulps) before = Math.max(before,whale.friend.wave);
      open = wide;
      waved = Math.max(waved,whale.friend.wave);
      most = Math.max(most,whale.plankton.length);
      leaned = Math.max(leaned,m.towards*side);
      round = Math.max(round,whale.fish.filter(f=>from(body,f).away<2.3).length);
      for (const p of whale.plankton) assert.ok(Number.isFinite(p.x+p.y+p.z+p.size+p.alpha) && p.alpha<=1);
      // It's all specks and shrimps, with no gold stars, and it rushes in once the mouth is open.
      assert.ok(whale.plankton.every(p=>p.star>=4 && p.star<7 && !(p.star>=5 && p.star<6)));
      const lips = place(m,4.7*big,0), now = whale.plankton.map(p=>Math.hypot(p.x-lips.x,p.y+lips.depth,p.z-lips.z));
      if (last.length===now.length && (wide || m.act<.3)) now.forEach((far,i)=>{ if (far>1 && far<3 && far<last[i]) closing[wide ? 'wide' : 'shut'].push((last[i]-far)/step); });
      last = now;
    });
    const usual = list=>list.reduce((a,b)=>a+b,0)/list.length;
    assert.ok(usual(closing.wide)>2*usual(closing.shut),`${usual(closing.wide)} and ${usual(closing.shut)}`);
    assert.equal(gulps,2);
    assert.ok(before>.5 && round>=4 && most===meeting.motes*(still ? meeting.calm : 1),`${before} ${round} ${most}`);
    assert.ok(still ? leaned>.3 && leaned<.6 : leaned>.7,`${leaned}`);
  }
});

test('a climb in the middle of a whale shark’s meeting ends it at once, and everything it was doing eases away', () => {
  let since = 0, clear = 0;
  meet(1,{drive:gentle=>gentle.whale.shark?.act>1.5 || since ? [0,-1] : [0,0]},(whale,body)=>{
    if (!since && whale.shark.act<=1.5) return;
    since += step;
    if (since>step) assert.equal(body.speed,3.8);
    if (since>1) assert.ok(!whale.gazing);
    if (since>3 && since<4) {
      clear++;
      assert.ok(whale.shark.act<.9 && Math.abs(whale.shark.towards)<.05 && !whale.friend.wave && !whale.plankton.length);
    }
  });
  assert.ok(clear>10);
});

test('the turtle can swim all the way round a sunfish', () => {
  const seen = new Set();
  let far = 0;
  swim('sunfish',45,(body,m)=>{
    if (!m || from(body,m).away>9) return m ? towards(body,place(m,0,4),m.depth) : [0,0];
    // Keep it on the right, about four metres away.
    const {ahead,side} = from(body,m), away = Math.hypot(ahead,side), wanted = Math.PI/2+(4.2-away)*.35;
    const off = Math.atan2(side,ahead)-wanted;
    return [Math.max(-1,Math.min(1,off*3)),Math.max(-1,Math.min(1,m.depth-body.depth))];
  },(m,body)=>{
    const {ahead,side,away} = from(m,body,m.yaw);
    if (away>7) return;
    seen.add(Math.floor((Math.atan2(side,ahead)+Math.PI)/(Math.PI/4)));
    far = Math.max(far,away);
  });
  assert.ok(seen.size>=8,`${[...seen]}`);
});

test('a sunfish comes up now and then, lies on its side just under the surface and goes down again', () => {
  let lay = 0, times = 0, was = false, top = Infinity, sank = false;
  const body = turtle('sunfish');
  swim('sunfish',90,(b,m)=>m ? [from(b,m).away>14 ? towards(b,m,3)[0] : 0,0] : [0,0],m=>{
    const flat = Math.abs(m.roll)>1.2;
    lay += flat ? step : 0;
    if (flat && !was) times++;
    if (times && !flat && m.depth>2) sank = true;
    was = flat;
    top = Math.min(top,m.depth);
  },3,body);
  assert.ok(times>=1 && times<=3 && lay>basking.lies*.4*times,`${times} times, ${lay.toFixed(1)} s`);
  assert.ok(top>.4 && top<basking.depth+.35 && sank);
  assert.ok(reach>1.2);
});

test('a grey nurse shark hangs almost still beside its pillars, and moves on from a turtle behind it', () => {
  const gentle = new Harmless(3,'nurse'), body = turtle('nurse',0), speeds = [];
  for (let i=0; i<steps(60); i++) {
    gentle.advance(body);
    if (i>steps(4)) speeds.push(gentle.nurse.shark.speed);
  }
  assert.ok(Math.min(...speeds)<.1 && Math.max(...speeds)<=hovering.speed+.05);
  const m = gentle.nurse.shark;
  for (let i=0; i<steps(4); i++) {
    Object.assign(body,place(m,-1.9,0),{heading:m.yaw});
    gentle.advance(body);
  }
  assert.ok(m.speed>.8 && m.speed<=hovering.brisk);
});

test('in an ordinary dive a nurse shark belongs to the same places each time', () => {
  const where = seed=>{
    const found = [];
    for (const [x,z] of [[80,-95],[-79,-95],[-48,-131],[115,-136],[-67,-173],[84,-191],[128,-221],[-16,-244]]) {
      const gentle = new Harmless(seed), body = Object.assign(swimmer(),{x,z:z-30,heading:0,yaw:0,depth:5});
      for (let i=0; i<steps(2) && !gentle.nurse.shark; i++) gentle.advance(body);
      found.push(gentle.nurse.shark ? Math.round(gentle.nurse.shark.x)+','+Math.round(gentle.nurse.shark.z) : '');
    }
    return found;
  };
  assert.deepEqual(where(5),where(5));
  const all = [1,2,3,4,5,6,7,8].flatMap(where), some = all.filter(Boolean).length/all.length;
  assert.ok(some>.05 && some<.7,`${some}`);
});

test('a submarine is a little larger than the real ones, and much larger than the turtle', () => {
  assert.ok(craft.long>3 && craft.long<4 && craft.wide<craft.long && craft.high<craft.long);
  const gentle = new Harmless(3,'submarine'), body = turtle('submarine');
  for (let i=0; i<steps(3); i++) gentle.advance(body);
  const m = gentle.submarine.craft, parts = gentle.submarine.parts(), {ahead,side} = parts.reduce((far,p)=>{
    const q = from(m,p,m.yaw);
    return {ahead:Math.max(far.ahead,Math.abs(q.ahead)+p.radius),side:Math.max(far.side,Math.abs(q.side)+p.radius)};
  },{ahead:0,side:0});
  assert.ok(Math.abs(2*ahead-craft.long)<.5 && Math.abs(2*side-craft.wide)<.4,`${(2*ahead).toFixed(1)} by ${(2*side).toFixed(1)}`);
});

test('a submarine passes slowly, slows down for a turtle beside it, and the pilot looks, smiles and waves', () => {
  let slowest = Infinity, fastest = 0, waved = 0, rested = 0, near = 0;
  swim('submarine',60,(body,m)=>{
    if (!m || m.leaving) return [0,0];
    // Come round to the front and stay there.
    const to = place(m,4.5,0), {ahead} = from(body,to);
    body.speed = ahead<1.5 ? .4 : 3.4;
    return towards(body,to,m.depth);
  },(m,body)=>{
    if (m.age<2 || m.leaving) return;
    fastest = Math.max(fastest,m.speed);
    if (m.distance>4) return;
    near += step;
    slowest = Math.min(slowest,m.speed);
    if (m.pilot.wave>.8) waved += step;
    if (m.pilot.wave<.1) rested += step;
  });
  assert.ok(near>10 && slowest<cruising.speed*.6 && fastest<=cruising.speed+.02,`${near.toFixed(1)} s, ${slowest.toFixed(2)} to ${fastest.toFixed(2)} m/s`);
  assert.ok(waved>waving.lasts*.6 && rested>1,`waved for ${waved.toFixed(1)} s and rested for ${rested.toFixed(1)}`);
});

test('nobody has to go near a submarine, and it leaves by moving away until the haze hides it', () => {
  for (const seed of [1,2,3,4,5]) {
    const gentle = new Harmless(seed,'submarine'), body = turtle('submarine');
    for (let i=0; i<steps(6); i++) gentle.advance(body);
    const m = gentle.submarine.craft;
    // Something that matters more starts while the two are close.
    let time = 0, last = m.clear;
    for (; gentle.submarine.craft===m && time<60; time+=step) {
      const away = from(body,m).away;
      gentle.advance(body,{hurry:true,quiet:false});
      if (away<cruising.hides-.5) assert.ok(m.clear>=last-1e-6,'it faded where it was plain to see');
      last = m.clear;
      advance(body,0,0,step);
    }
    assert.ok(time>2 && time<30,`${time.toFixed(0)} s`);
  }
});

test('the sunfish and the submarine come no lower over a turtle that is climbing', () => {
  for (const name of ['sunfish','submarine']) {
    const gentle = new Harmless(3,name), body = turtle(name);
    for (let i=0; i<steps(6); i++) gentle.advance(body);
    const m = only(gentle,name);
    // It's higher than it would like to be, so it's on its way down.
    m.depth = m.cruise-2;
    for (let i=0; i<steps(2); i++) {
      const was = m.depth;
      Object.assign(body,{x:m.x,z:m.z,depth:m.depth+2});
      gentle.advance(body,{climbing:true});
      assert.ok(m.depth<=was+1e-9,`${name} at ${(i*step).toFixed(1)} s`);
    }
  }
});

test('one that a danger sends off keeps fading after the danger has gone', () => {
  for (const name of ['whaleshark','sunfish']) {
    const gentle = new Harmless(3,name), body = turtle(name);
    for (let i=0; i<steps(6); i++) gentle.advance(body);
    const m = only(gentle,name);
    gentle.advance(body,{hurry:true});
    for (let i=0; i<steps(3.2); i++) gentle.advance(body);
    assert.ok(!only(gentle,name) && !m.clear,name);
  }
});
