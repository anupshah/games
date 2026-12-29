import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { Danger } from '../life/danger.js';
import { animals, inView, shell } from '../life/encounters.js';
import { Harmless, kinds, sharing } from '../life/harmless.js';
import { clearTrail, nudge } from '../turtle/nudge.js';
import { hovering } from '../life/nurse-shark.js';
import { craft, cruising, hailing, waving } from '../people/submarine.js';
import { basking, drifting, reach } from '../life/sunfish.js';
import { frameFace } from '../life/face.js';
import { approaching, piloting } from '../life/pilot.js';
import { gap } from '../life/visitor.js';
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
    body.speed = gentle.pace(body,usual,{across,vertical:down});
    advance(body,...gentle.steer(body,across,down) ?? [across,down],step);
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
        body.speed = gentle.pace(body,3.8,{urgent:true});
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
  // Once the turtle has left it behind for a while, the sea isn't kept for it.
  for (let i=0; i<steps(approaching.recent+.1); i++) {
    Object.assign(body,place(m,30,0),{heading:m.yaw,yaw:m.yaw});
    gentle.advance(body);
  }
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

// Swim up to a whale shark that has come, or to another `kind`. `start` is where the turtle is then: ahead of its middle, to its right and below it, and how
// far it's turned from its way. `how` returns what the player steers and anything else `pace` takes.
function visiting({start:[ahead,side,lower,turn]=[],still=false,seconds=40,how=()=>({}),hurry=()=>false,seed=3,kind='whaleshark'}={},visit) {
  const gentle = new Harmless(seed,kind), body = turtle(kind), found = ()=>only(gentle,kind);
  let began, ended, visits = 0;
  for (let i=0; i<steps(seconds); i++) {
    const time = i*step, first = !found(), was = gentle.gazing, since = began===undefined ? -1 : time-began;
    const {across=0,vertical=0,...needs} = how(since,gentle);
    gentle.advance(body,{climbing:vertical<0,hurry:hurry(since)});
    const m = found();
    if (!m) { if (first) continue; break; }
    if (first && ahead!==undefined) {
      m.shown = 1;
      Object.assign(body,place(m,ahead,side),{depth:Math.max(.6,m.depth+lower),heading:m.yaw+turn,yaw:m.yaw+turn});
    }
    body.speed = gentle.pace(body,3.8,{across,vertical,air:60,still,...needs});
    const steered = gentle.steer(body,across,vertical);
    advance(body,...steered ?? [across,vertical],step);
    nudge(body,gentle.touching().flat(),vertical<0,step);
    if (gentle.gazing && !was) { visits++; began ??= time; }
    if (!gentle.gazing && was) ended ??= time;
    if (began!==undefined) visit?.({whale:gentle.whale,m,body,gentle,steered,time:time-began,after:ended===undefined ? -1 : time-ended});
  }
  return {gentle,body,visits,began,lasts:ended-began};
}

test('a turtle on its way to a whale shark is asked to swim close, and then the game takes it to its face, whatever the player steers', t => {
  for (const how of [()=>({}),since=>since<0 ? {} : {across:Math.sin(since*2),vertical:-.9}]) {
    let words = '', met;
    const {visits,began,lasts,gentle} = visiting({how,seconds:30},({whale,m,body,time,steered})=>{
      if (time<step) words = whale.visit.invitation.words;
      if (whale.gazing) assert.ok(steered);
      if (whale.visit.friend.wave>.5) met ??= [time,from(m,body,m.yaw)];
    });
    assert.equal(words,beside.text);
    assert.ok(visits===1 && began>piloting.after && met[0]<12);
    assert.ok(Math.abs(met[1].ahead-beside.face)<1 && Math.abs(Math.abs(met[1].side)-beside.aside)<1 && Math.abs(met[1].down-beside.lower)<.6,JSON.stringify(met));
    assert.ok(lasts>beside.looks+3 && lasts<beside.looks+12,`${lasts}`);
    assert.ok(!gentle.invitation.words);
    t.diagnostic(`${lasts.toFixed(1)} s`);
  }
});

test('the turtle reaches a whale shark’s face from every side without going through it, and doesn’t swim on under it', () => {
  const places = {left:[0,-9,0],right:[0,9,0],behind:[-15,0,0],ahead:[15.5,0,0],above:[0,0,-4.5],below:[0,0,8],'over its nose':[13,3,-4],'under its tail':[-8,1,6]};
  for (const [name,at] of Object.entries(places)) for (const turn of [0,Math.PI/2,Math.PI,-Math.PI/2]) {
    const where = `${name}, turned ${turn.toFixed(1)}`;
    let least = Infinity, later = Infinity, waved = false, i = 0, ended = false;
    const {visits,lasts} = visiting({start:[...at,turn],seconds:35},({whale,m,body,after})=>{
      waved ||= whale.visit.friend.wave>.5;
      ended ||= after>6;
      if (i++%4) return;
      if (after<0) least = Math.min(least,gap(body,whale.parts()));
      else if (after<6) later = Math.min(later,gap(body,whale.parts()));
    });
    assert.ok(waved && ended && visits===1 && lasts<beside.looks+13,`${where}: ${lasts}`);
    assert.ok(least>.3 && later>2.5,`${where}: ${least.toFixed(2)} and ${later.toFixed(2)} m`);
  }
});

test('“Swim on” ends a visit to a whale shark at any time, gives the steering back smoothly and starts no other', () => {
  for (const at of [.5,4,9,16]) {
    let last, over = false;
    const {visits} = visiting({start:[-15,2,0,0],seconds:45,how:since=>since>at ? {across:1} : {}},({gentle,whale,body,steered,time})=>{
      if (!over && time>=at) {
        gentle.swimOn();
        over = true;
        assert.ok(!gentle.gazing && !whale.visit.invitation.words);
      }
      if (over) assert.ok(!gentle.gazing && Math.abs(body.speed-last)<.1,`${at}: ${last} to ${body.speed}`);
      if (time>at+piloting.hands+step*2) assert.ok(!steered && body.speed===3.8);
      last = body.speed;
    });
    assert.ok(over && visits===1);
  }
});

test('a whale shark never leaves during a visit, and only one that was cut short by danger or low oxygen can start again', () => {
  // Old enough to go, and it stays until the end.
  let stayed = 0;
  const {visits} = visiting({start:[-15,2,0,0],seconds:35},({m,gentle,after})=>{
    if (gentle.gazing) {
      m.age = Math.max(m.age,gliding.stays);
      stayed += step;
      assert.ok(!m.leaving || stayed<step*2);
    }
    if (after>5) assert.ok(!gentle.gazing);
  });
  assert.ok(visits===1 && stayed>beside.looks);
  for (const needs of [{air:15},{danger:true},{urgent:true},{race:true},{divers:true}]) {
    const {visits} = visiting({start:[-15,2,0,0],how:since=>since>7 && since<9 ? needs : {}},({gentle,body,steered,time})=>{
      if (time>7+step && time<9-step) assert.ok(!gentle.gazing && !steered && body.speed===3.8,JSON.stringify(needs));
    });
    assert.equal(visits,2,JSON.stringify(needs));
  }
  const sent = visiting({start:[-15,2,0,0],hurry:since=>since>7},({gentle,time})=>{ if (time>7+step*2) assert.ok(!gentle.gazing); });
  assert.equal(sent.visits,1);
});

test('each new whale shark gets a visit of its own', () => {
  const gentle = new Harmless(3,'whaleshark'), body = turtle('whaleshark'), visited = new Set(), sharks = new Set();
  for (let i=0; i<steps(75); i++) {
    gentle.advance(body);
    body.speed = gentle.pace(body,3.8,{air:60});
    advance(body,...gentle.steer(body,0,0) ?? [0,0],step);
    if (gentle.whale.shark) sharks.add(gentle.whale.shark);
    if (gentle.gazing) visited.add(gentle.whale.shark);
  }
  assert.ok(sharks.size>1 && visited.size>1,`${sharks.size} ${visited.size}`);
});

test('no visit to a whale shark starts while something else is on, or takes a turtle that needs to climb', () => {
  for (const how of [()=>({ready:false}),()=>({race:true}),()=>({air:35,vertical:-1}),()=>({air:15})]) assert.equal(visiting({start:[-9,5,0,0],how,seconds:8}).visits,0,`${how}`);
});
test('a whale shark is about as long as the longest real ones', () => assert.ok(big*10>=17 && big*10<=18.8));

// Visit a whale shark from beside its middle, and call `visit` in each step.
const meet = (side,{off=0,wide=4.6,deeper=1,...rest},visit)=>visiting({start:[0,side*wide,deeper,off],seconds:34,...rest},({whale,body,...more})=>visit(whale,body,more));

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
      if (!gulps) before = Math.max(before,whale.visit.friend.wave);
      open = wide;
      waved = Math.max(waved,whale.visit.friend.wave);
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

test('low oxygen or “Swim on” in the middle of a whale shark’s meeting ends it at once, and everything it was doing eases away', () => {
  for (const skips of [false,true]) {
    let since = 0, clear = 0;
    meet(1,{how:(_,gentle)=>!skips && (gentle.whale.shark?.act>1.5 || since) ? {air:15,vertical:-1} : {}},(whale,body,{gentle})=>{
      if (!since && whale.shark.act<=1.5) return;
      if (skips && !since) gentle.swimOn();
      since += step;
      if (since>step*2) assert.ok(!whale.gazing);
      if (since>step*2 && !skips) assert.equal(body.speed,3.8);
      if (since>3 && since<4) {
        clear++;
        assert.ok(whale.shark.act<.9 && Math.abs(whale.shark.towards)<.05 && !whale.visit.friend.wave && !whale.plankton.length);
      }
    });
    assert.ok(clear>10);
  }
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

test('the game takes a turtle that comes near a submarine to the front of its window from every side, and the two wave to each other', () => {
  const places = {left:[0,-9,0],right:[0,9,0],behind:[-7,1,0],ahead:[9,0,0],above:[0,0,-4],below:[0,0,5]};
  for (const [name,at] of Object.entries(places)) for (const turn of [0,Math.PI/2,Math.PI,-Math.PI/2]) {
    const where = `${name}, turned ${turn.toFixed(1)}`;
    let least = Infinity, turned = 0, together = 0, robot = 0, stop;
    const {visits,lasts} = visiting({kind:'submarine',start:[...at,turn],seconds:40},({m,body,gentle})=>{
      const {submarine} = gentle, {visit} = submarine;
      if (gentle.gazing) least = Math.min(least,gap(body,submarine.parts()));
      if (!gentle.gazing || visit.age<0) return;
      stop = from(m,body,m.yaw);
      if (Math.cos(body.heading-m.yaw)<.5) turned += step;
      if (m.pilot.wave>.5 && visit.friend.wave>.5) together += step;
      robot = Math.max(robot,m.robot);
    });
    if (!visits) { assert.ok(name==='ahead' && turn!==Math.PI,where); continue; }
    assert.ok(visits===1 && lasts>hailing.looks && lasts<hailing.looks+8,`${where}: ${lasts}`);
    assert.ok(least>.8,`${where}: ${least.toFixed(2)} m`);
    assert.ok(Math.abs(stop.ahead-hailing.face)<.5 && Math.abs(Math.abs(stop.side)-hailing.aside)<.5 && !turned,`${where}: ${JSON.stringify(stop)}`);
    assert.ok(together>2 && robot>.8,`${where}: ${together.toFixed(1)} s, ${robot.toFixed(2)}`);
  }
});

test('the words that lead to a whale shark stop after a few whole visits, and one then starts only when the turtle comes near', () => {
  for (const giants of [0,beside.enough]) {
    let words = '';
    const count = (start,seconds)=>visiting({start,seconds,how:(since,gentle)=>{ words ||= gentle.whale.visit.invitation.words; return {giants}; }});
    assert.equal(count([-22,6,0,0],2.2).visits,giants ? 0 : 1);
    const {visits,gentle} = count([-15,2,0,0],35);
    assert.equal(visits,1);
    assert.equal(gentle.whale.visit.count,1);
    assert.equal(words,giants ? '' : beside.text);
  }
});

test('the words that lead to a submarine stop after a few whole visits, and then one only starts from close by', () => {
  for (const hellos of [0,hailing.enough]) {
    let words = '';
    const count = (start,seconds)=>visiting({kind:'submarine',start,seconds,how:(since,gentle)=>{ words ||= gentle.submarine.visit.invitation.words; return {hellos}; }}).visits;
    assert.equal(count([-13,2,0,0],2.2),hellos ? 0 : 1);
    assert.equal(words,hellos ? '' : hailing.text);
    assert.equal(count([0,3,0,0],6),1);
  }
});

test('“Swim on”, danger and low oxygen end a visit to a submarine, and only a whole one counts', () => {
  const whole = visiting({kind:'submarine',start:[0,6,0,0],seconds:30});
  assert.equal(whole.gentle.submarine.visit.count,1);
  for (const needs of ['swimOn',{air:15},{danger:true}]) {
    const cut = visiting({kind:'submarine',start:[0,6,0,0],seconds:12,how:since=>since>6 && needs!=='swimOn' ? needs : {}},({gentle,time})=>{
      if (needs==='swimOn' && time>6) gentle.swimOn();
      if (time>6+step) assert.ok(!gentle.gazing);
    });
    assert.ok(cut.visits===1 && !cut.gentle.submarine.visit.count);
  }
});

test('in a visit to a submarine its window and the turtle are inside the picture on both kinds of screen, and the camera is out of it', () => {
  for (const side of [-6,6]) for (const narrow of [0,1]) for (const still of [false,true]) {
    const aspect = narrow ? 390/844 : 844/390, fov = narrow ? 81 : 59, slope = .18;
    let seen = 0;
    visiting({kind:'submarine',start:[0,side,0,0],seconds:20,still},({m,body,gentle})=>{
      if (gentle.submarine.visit.age<1) return;
      seen++;
      const shot = gentle.view(body,narrow), parts = gentle.submarine.parts(), back = clearTrail({...body,yaw:shot.yaw},parts,shot.reach,slope);
      const position = {x:body.x-back*Math.sin(shot.yaw),y:-body.depth+slope*back,z:body.z+back*Math.cos(shot.yaw)};
      for (const p of parts) assert.ok(Math.hypot(p.x-position.x,p.depth+position.y,p.z-position.z)-p.radius>.3,'the camera is in it');
      const camera = {position,rotation:{y:-shot.yaw,x:0},aspect}, half = Math.tan(fov*Math.PI/360)/frameFace(camera,shot,body,1,fov), {x,y} = camera.rotation;
      for (const p of [body,...shot.holds]) {
        const a = p.x-position.x, b = -p.depth-position.y, c = p.z-position.z, level = -a*Math.sin(y)-c*Math.cos(y), far = level*Math.cos(x)+b*Math.sin(x);
        const across = (a*Math.cos(y)-c*Math.sin(y))/far/half/aspect, up = (b*Math.cos(x)-level*Math.sin(x))/far/half;
        assert.ok(far>0 && Math.abs(across)<1 && Math.abs(up)<1,`${side} ${narrow}: ${across.toFixed(2)}, ${up.toFixed(2)}`);
      }
    });
    assert.ok(seen>200);
  }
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
