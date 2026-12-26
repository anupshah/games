import assert from 'node:assert/strict';
import test from 'node:test';
import { frameFace, inviting, waving } from '../face.js';
import { staying } from '../alongside.js';
import { Faraway, horizon } from '../faraway.js';
import { advance, from, step, swimmer } from '../swim.js';
import { motion } from '../motion.js';
import { nudge, parts } from '../nudge.js';
import { bend, raise, raised } from '../whale.js';

const cruise = horizon.speed.humpbacks;
function beside(side=1,scale=1) {
  const far = new Faraway(), whale = {x:-220,z:-580,depth:12,pitch:0,yaw:0,scale,clear:1,beat:0};
  far.kind = 'humpbacks';
  far.members = [whale];
  const body = Object.assign(swimmer(),{x:whale.x+side*2.5,z:whale.z-2,depth:13,heading:0,yaw:0,agile:1});
  const pace = (seconds=step,conditions={},speed=5)=>{
    for (let i=0; i<Math.round(seconds/step); i++) body.speed = far.pace(body,speed,{vertical:0,air:40,...conditions});
    return body.speed;
  };
  return {body,far,whale,pace};
}

test('both adults turn toward the turtle, blink then part their lips during seven seconds at cruise',()=>{
  for (const side of [-1,1]) for (const scale of [.93,1]) {
    const {body,whale,pace,far} = beside(side,scale);
    body.heading = Math.PI*2;
    const slow = pace(.35);
    assert.ok(slow>cruise && slow<5);
    assert.equal(pace(.65),cruise);
    assert.equal(pace(1),cruise);
    assert.equal(far.view(body,0,false).blend,1);
    assert.equal(Math.abs(whale.face.turn),0);
    assert.equal(pace(.75),cruise);
    assert.ok(whale.face.turn*side>.4 && whale.face.turn*side<.6);
    assert.equal(whale.face.blink,0);
    assert.equal(pace(1.45),cruise);
    assert.equal(whale.face.turn,side);
    assert.equal(whale.face.blink,1);
    assert.equal(whale.face.gape,0);
    assert.equal(pace(1.75),cruise);
    assert.equal(whale.face.blink,0);
    assert.equal(whale.face.gape,1);
    assert.equal(pace(1.18),cruise);
    assert.ok(whale.face.gape<1e-3 && !whale.face.wave);
    // It draws ahead for the goodbye, then keeps up again until that's over.
    assert.ok(pace(.7)>cruise+1);
    whale.z += 2;
    assert.equal(pace(5.6),cruise);
    whale.z -= 2;
    const rising = pace(.6,{},3.4);
    assert.ok(rising>cruise && rising<3.4);
    assert.equal(pace(1),5);
    assert.equal(whale.face,undefined);
    assert.equal(pace(8),5);
    body.x += side*13;
    pace();
    body.x -= side*13;
    assert.equal(pace(1),cruise);
    assert.equal(body.heading,2*Math.PI);
  }
});

test('no calf, distant shark, hidden whale, far off, deep pass, crossing or backward approach',()=>{
  for (const change of [
    ({whale})=>whale.scale=.42, ({far})=>far.kind='white', ({whale})=>whale.clear=0,
    ({body})=>body.z+=12, ({body})=>body.z-=4, ({body})=>body.depth+=6, ({body})=>body.x+=7,
    ({body})=>body.heading=1.5, ({body})=>body.heading=Math.PI
  ]) {
    const trial = beside();
    change(trial);
    assert.equal(trial.pace(2),5);
    assert.equal(trial.whale.face,undefined);
  }
});

test('each interruption prevents a start and releases speed on that step without starting again',()=>{
  for (const stop of [{vertical:-1},{air:19.9},{urgent:true},{race:true},{divers:true},{danger:true}]) {
    const {whale,pace} = beside();
    assert.equal(pace(1,stop),5);
    assert.equal(whale.face,undefined);
    assert.equal(pace(5.95),cruise);
    assert.equal(pace(step,stop),5);
    assert.ok(whale.face.gape>.9);
    assert.equal(pace(stop.vertical ? staying.lasts : step,stop),5);
    assert.equal(pace(2),5);
    assert.equal(whale.face,undefined);
  }
});

test('being pushed far away and losing the family release immediately',()=>{
  for (const change of [({body})=>body.depth+=11, ({far})=>far.members=[], ({whale})=>whale.clear=0]) {
    const trial = beside();
    assert.equal(trial.pace(1),cruise);
    change(trial);
    assert.equal(trial.pace(),5);
  }
});

test('contact still nudges and a climb from under the adult reaches air',()=>{
  for (const side of [-1,1]) {
    const {body,whale,pace} = beside(side);
    body.x = whale.x+side*2.05;
    assert.equal(pace(1),cruise);
    const x = body.x;
    assert.ok(nudge(body,parts('whale',whale),false,step));
    assert.ok(side*(body.x-x)>0 && Math.abs(body.x-x)<.1);
    body.x = whale.x;
    body.depth = whale.depth+2.6;
    for (let i=0; i<10/step && body.depth>0; i++) {
      assert.equal(pace(step,{vertical:-1,urgent:true}),5);
      advance(body,0,-1,step);
      whale.z -= cruise*step;
      nudge(body,parts('whale',whale),true,step);
    }
    assert.equal(body.depth,0);
  }
});

test('the view eases out on the near side, frames the shell, eye and lip, then returns',()=>{
  for (const side of [-1,1]) for (const narrow of [0,1]) {
    const {far,body,pace,whale} = beside(side);
    body.z = whale.z-1.3;
    body.yaw = body.heading = Math.PI*2;
    const view = ()=>far.view(body,narrow,false);
    assert.equal(view(),undefined);
    let last = body.yaw;
    for (let i=0; i<Math.round(15/step); i++) {
      pace();
      const yaw = view()?.yaw ?? body.yaw;
      assert.ok(Math.abs(yaw-last)<2*step);
      assert.ok(side*(body.yaw-yaw)>=0);
      last = yaw;
      if (i!==Math.round(4.2/step) && i!==Math.round(5.95/step)) continue;
      const shot = view(), {reach,blend} = shot;
      assert.equal(blend,1);
      assert.ok(Math.abs(far.view(body,narrow,true).yaw-body.yaw)<Math.abs(yaw-body.yaw));
      const position = {x:body.x-reach*Math.sin(yaw),y:-body.depth+.18*reach,z:body.z+reach*Math.cos(yaw)};
      const camera = {position,rotation:{y:-yaw,x:0},aspect:narrow ? 390/844 : 844/390};
      const fov = narrow ? 81 : 59, zoom = frameFace(camera,shot,body,1,fov);
      const half = camera.aspect*Math.tan(fov*Math.PI/360)/zoom;
      for (const [x,z] of [[body.x,body.z+1],[whale.x+1.5*side,whale.z-2.78],[whale.x,whale.z-7]]) {
        const angle = Math.atan2(x-position.x,position.z-z)+camera.rotation.y;
        assert.ok(Math.cos(angle)>0 && Math.abs(Math.tan(angle))<half);
      }
    }
    assert.equal(view(),undefined);
  }
});

test('leaving for air or turning right round never flips the camera',()=>{
  for (const vertical of [-1,0]) {
    const {far,body,pace} = beside();
    pace(3);
    let last = far.view(body,0,false).yaw;
    for (let i=0;i<4/step;i++) {
      if (!vertical) body.yaw = body.heading = i*step;
      pace(step,{vertical,across:vertical ? 0 : 1});
      if (vertical || i>staying.holds/step) assert.equal(body.speed,5);
      const yaw = far.view(body,0,false)?.yaw ?? body.yaw;
      assert.ok(Math.abs(yaw-last)<8*step);
      last = yaw;
    }
    assert.equal(far.view(body,0,false),undefined);
  }
});

test('the alongside preview reaches the face on a straight dive to eight metres',()=>{
  const far = new Faraway(1,'humpbacks',1);
  const body = Object.assign(swimmer(),{x:-220,z:-580,heading:2,yaw:2,agile:1});
  far.startBeside(body);
  let matched = 0, blink = 0, gape = 0;
  for (let i=0; i<22/step; i++) {
    const vertical = body.depth<7.95 ? 1 : 0;
    body.speed = far.pace(body,3.8,{vertical,air:60});
    advance(body,...far.steer(body,0,vertical) ?? [0,vertical],step);
    far.advance(body,step);
    nudge(body,far.members.flatMap(m=>parts('whale',m)),false,step);
    if (body.speed<cruise+.05) matched += step;
    const {face} = far.members[0];
    if (face) {
      blink = Math.max(blink,face.blink);
      gape = Math.max(gape,face.gape);
    }
  }
  // Together for the look, then again beside the eye for the goodbye.
  assert.ok(matched>7 && matched<13,`${matched}`);
  assert.equal(blink,1);
  assert.equal(gape,1);
});

// Swims alongside for the whole look and the goodbye, calling `each` after every step.
function alongside(side,{scale=1,still=false,speed=5,depth=12.3,ahead=1,seconds=16,start={},conditions=()=>({}),each=()=>{}}={}) {
  const trial = beside(side,scale), {body,far,whale} = trial;
  body.z = whale.z-ahead;
  body.depth = depth;
  Object.assign(body,start);
  let age = 0;
  for (let time=0; time<seconds; time+=step) {
    const now = conditions(age,time) ?? {}, was = body.speed, steered = [now.turn ?? 0,now.vertical ?? 0];
    trial.pace(step,{still,across:steered[0],...now},speed);
    advance(body,...far.steer(body,...steered) ?? steered,step);
    whale.z -= cruise*step;
    whale.beat += step;
    nudge(body,parts('whale',whale),false,step);
    if (whale.face) age += step;
    each({...trial,age,was,friend:far.friend});
  }
  return trial;
}

test('once the mouth has closed the whale lifts the flipper on the turtle’s side, and the turtle waves back on the whale’s side and looks at it',()=>{
  for (const side of [-1,1]) for (const scale of [.93,1]) {
    let highest = 0, together = 0, last = 0, ended = 0;
    const {far} = alongside(side,{scale,each({body,whale,age,friend}) {
      const {wave=0,wag=0,gape=0} = whale.face ?? {};
      if (Math.abs(wave)>.001) assert.ok(!gape && Math.sign(wave)===side);
      // Slowly, as something that size would.
      assert.ok(Math.abs(wave-last)<1.2*step);
      last = wave;
      highest = Math.max(highest,Math.abs(wave));
      if (friend.wave>.5) {
        const eye = {x:whale.x,z:whale.z-2.8*scale,depth:0}, {side:off} = from(body,eye,body.yaw);
        assert.equal(friend.flipper,Math.sign(off));
        assert.equal(friend.flipper,-side);
        // As it's drawn: a positive turn of the head is to the left.
        const {headYaw,wave:up} = motion(body,.8,0,0,undefined,friend);
        assert.ok(-headYaw*friend.flipper>.3 && up===friend.wave);
        if (Math.abs(wave)>.8) together += step;
      }
      if (friend.wave>.001) ended = age;
      // The flipper comes up clear of the turtle.
      for (const p of parts('whale',whale)) if (p.waving) assert.ok(from(body,p).away>p.radius+.38,`${wave}`);
    }});
    assert.ok(highest===1 && together>1.8,`${highest} ${together}`);
    assert.ok(ended<waving.down[1]+1.5);
    assert.equal(far.friend.wave,0);
    assert.equal(far.friend.looks,1);
  }
});

test('the view waits for the whole wave, with the flipper and the turtle on the screen',()=>{
  for (const side of [-1,1]) for (const narrow of [0,1]) for (const still of [false,true]) {
    let shots = 0;
    alongside(side,{still,each({body,whale,far,friend}) {
      if (!(Math.abs(whale.face?.wave)>.3 || friend.wave>.3)) return;
      const shot = far.view(body,narrow,still), {yaw,reach,blend} = shot;
      assert.ok(blend>.97);
      const position = {x:body.x-reach*Math.sin(yaw),y:-body.depth+.19*reach,z:body.z+reach*Math.cos(yaw)};
      const camera = {position,rotation:{y:-yaw,x:0},aspect:narrow ? 390/844 : 844/390}, fov = narrow ? 81 : 59;
      const tall = Math.tan(fov*Math.PI/360)/frameFace(camera,shot,body,1,fov);
      const inside = (name,x,y,z)=>{
        const angle = Math.atan2(x-position.x,position.z-z)+camera.rotation.y, up = Math.atan2(y-position.y,Math.hypot(x-position.x,z-position.z))-camera.rotation.x;
        assert.ok(Math.cos(angle)>0 && Math.abs(Math.tan(angle))<.97*tall*camera.aspect && Math.abs(Math.tan(up))<.97*tall,`${name}, side ${side}, narrow ${narrow}, still ${still}, wave ${whale.face?.wave}`);
      };
      for (const ahead of [-.6,0,.9]) inside('turtle',body.x+ahead*Math.sin(body.yaw),-body.depth,body.z-ahead*Math.cos(body.yaw));
      inside('eye',whale.x+1.4*side,-whale.depth-.97,whale.z-2.78);
      if (Math.abs(whale.face?.wave)>.5) {
        const [x,y] = raised(side*4.1,-2.35,whale.face);
        inside('flipper',whale.x+x,-whale.depth+y+bend(-.6,whale.beat),whale.z+.6);
      }
      shots++;
    }});
    assert.ok(shots>2.5/step);
  }
});

test('with reduced motion both waves are smaller, and still there',()=>{
  const most = still=>{
    const seen = [0,0,0];
    alongside(1,{still,each({whale,friend}) {
      [Math.abs(whale.face?.wave ?? 0),Math.abs(whale.face?.wag ?? 0),friend.wave].forEach((n,i)=>{ seen[i] = Math.max(seen[i],n); });
    }});
    return seen;
  };
  const usual = most(false);
  most(true).forEach((n,i)=>assert.ok(n>.4*usual[i] && n<.75*usual[i]));
});

test('climbing or anything urgent ends the wave at once, a hard turn away soon after, and none of them holds the turtle back',()=>{
  for (const stop of [{vertical:-1},{turn:1},{air:19},{urgent:true},{race:true},{divers:true},{danger:true}]) {
    let since = 0, stopped = false;
    const {far,body} = alongside(1,{conditions(age) { stopped ||= age>10; return stopped ? stop : {}; },each({body,whale,friend}) {
      if (!stopped) return;
      since += step;
      const free = since>(stop.turn ? staying.holds+step : 0);
      if (free) assert.equal(body.speed,5);
      if (since>(stop.turn ? staying.holds+1 : stop.vertical ? staying.lasts+1 : 1)) assert.ok(!whale.face && friend.wave<.01,JSON.stringify(stop));
    }});
    assert.ok(since>3);
    assert.equal(far.friend.looks,0);
    if (stop.vertical) assert.equal(body.depth,0);
  }
});

test('the flipper a whale waves with never pushes the turtle, and the others still do',()=>{
  const {whale} = beside();
  whale.face = {wave:1,wag:0};
  for (const part of parts('whale',whale)) {
    const body = Object.assign(swimmer(),{x:part.x,z:part.z,depth:part.depth-part.radius-.4,heading:0,yaw:0,agile:1});
    assert.equal(!!nudge(body,[{...part,joins:false}],false,step),!part.waving);
  }
  assert.equal(parts('whale',whale).filter(p=>p.waving).length,3);
  assert.ok(parts('whale',whale).filter(p=>p.waving).every(p=>p.x>whale.x+1));
  whale.face = undefined;
  assert.ok(parts('whale',whale).every(p=>!p.waving));
});

test('the parts of a lifted flipper are where the page draws them',()=>{
  const clamped = (n,a,b)=>Math.min(b,Math.max(a,n));
  const lines = raise.replaceAll('float ','let ').replace(/facing\.xy = .*;/,'');
  const drawn = new Function('p','flip','sign','clamp','abs','sin','cos',lines+'return [p.x,p.y];');
  for (const wave of [-1,-.4,.3,1]) for (const wag of [-.2,0,.2]) for (const side of [-1,1]) for (const out of [1.2,1.7,2.75,3.75,4.1]) {
    const y = -1.2-.4*(out-1.1), there = drawn({x:side*out,y},{x:wave,y:wag},Math.sign,clamped,Math.abs,Math.sin,Math.cos), here = raised(side*out,y,{wave,wag});
    here.forEach((n,i)=>assert.ok(Math.abs(n-there[i])<1e-3));
    if (Math.sign(wave)!==side) assert.deepEqual(here,[side*out,y]);
    else if (Math.abs(wave)===1 && out>2) assert.ok(here[1]>y+1);
  }
});

// The words, for a turtle that starts `back` metres behind the whale's middle.
function approach({back=18,side=1,heading=0,scale=1}={}) {
  const trial = beside(side,scale), {body,whale,far} = trial;
  body.z = whale.z+back;
  body.heading = body.yaw = heading;
  return {...trial,friend:far.friend,swim(seconds,{turn=0,...conditions}={}) {
    for (let i=0; i<Math.round(seconds/step); i++) {
      trial.pace(step,{across:turn,...conditions});
      advance(body,...far.steer(body,turn,0) ?? [turn,0],step);
      whale.z -= cruise*step;
    }
    return far.friend.words;
  }};
}

test('the words come early enough to reach the face, on the far side of the screen, and stop as the look starts',()=>{
  for (const side of [-1,1]) {
    const {friend,whale,swim} = approach({back:30,side});
    assert.equal(swim(.5),'');
    let time = 0;
    while (!friend.words && time<10) { swim(step); time += step; }
    assert.equal(friend.words,inviting.text);
    assert.equal(friend.corner,side>0 ? 'right' : 'left');
    let up = 0;
    while (!whale.face && up<20) { assert.ok(friend.words); swim(step); up += step; }
    assert.ok(up>4 && up<inviting.says,`${up}`);
    assert.equal(friend.words,'');
    // Not again for the face it has just seen.
    for (let i=0; i<200; i++) assert.equal(swim(.1),'');
  }
});

test('there are no words for a calf, a whale going the other way or one that’s behind, faint or far off',()=>{
  for (const [options,change] of [[{scale:.42}],[{heading:Math.PI}],[{back:-8}],[{back:60},t=>t.body.heading=1.4],[{},t=>t.whale.clear=.2],[{},t=>t.far.kind='white']]) {
    const trial = approach(options);
    change?.(trial);
    trial.body.yaw = trial.body.heading;
    for (let i=0; i<20; i++) assert.equal(trial.swim(.1),'');
  }
});

test('the words go once the turtle has gone past, and give way at once to anything that matters more',()=>{
  const trial = approach({side:1});
  assert.ok(trial.swim(.5));
  trial.body.x += 12; // Wide of the face, so there's no look.
  let time = 0;
  while (trial.swim(.1) && time<20) time += .1;
  assert.ok(from(trial.body,{x:trial.whale.x,z:trial.whale.z-2.8,depth:12}).ahead<.5 && !trial.whale.face);
  for (const stop of [{air:19},{urgent:true},{race:true},{divers:true},{danger:true}]) {
    const {swim} = approach({back:20});
    assert.ok(swim(.5));
    assert.equal(swim(step,stop),'');
    assert.equal(swim(1),'');
    assert.ok(swim(1.5));
  }
  const {swim} = approach();
  assert.ok(swim(.5,{vertical:-1}),'climbing to the right depth keeps them');
});

test('the words don’t stay for ever behind a whale, and come back later',()=>{
  const {far,whale,body} = approach(), seen = [];
  for (let time=0; time<40; time+=step) {
    far.pace(body,5,{vertical:0,air:40});
    if (!!far.friend.words!==!!(seen.length%2)) seen.push(time);
  }
  assert.ok(Math.abs(seen[1]-inviting.says)<.1 && Math.abs(seen[2]-seen[1]-inviting.rests)<.1);
  assert.equal(whale.face,undefined);
});

// Everything a child does with a phone or keys that isn't meant as "go away".
const wobbles = {
  'left and right in turn':t=>({turn:Math.sin(t*1.7)>.4 ? 1 : Math.sin(t*1.7)<-.4 ? -1 : 0}),
  'a phone held off level':()=>({turn:.35,vertical:-.3}),
  'a phone held off level the other way':()=>({turn:-.5,vertical:.3}),
  'a tap on each key':t=>({turn:t%3<.4 ? 1 : 0,vertical:t%3>1 && t%3<1.5 ? -1 : 0}),
  'towards the whale':()=>({turn:'in'})
};
test('from its tail to its face, on either side, ordinary steering never ends a meeting, and the turtle is drawn into place for all of it',t=>{
  for (const [name,steer] of Object.entries(wobbles)) for (const side of [-1,1]) for (const ahead of [-7,-3,1,4.5]) for (const heading of [-.7,0,.7]) {
    let most = 0;
    const {far,body,whale} = alongside(side,{ahead,seconds:26,start:{x:-220+side*5,heading,yaw:heading,depth:15},conditions:(age,time)=>{
      const now = steer(time);
      return {...now,turn:now.turn==='in' ? -side : now.turn,air:60};
    },each({body,whale,age}) {
      if (age>3 && age<7) most = Math.max(most,Math.abs(Math.abs(from(whale,body,0).side)-3));
      for (const p of parts('whale',whale)) if (!p.waving) assert.ok(from(body,p).away>p.radius,'it’s in the whale');
    }});
    assert.equal(far.friend.looks,1,`${name}, side ${side}, from ${ahead}, heading ${heading}`);
    assert.ok(most<1.3,`${name}: ${most.toFixed(2)} m out of place`);
    assert.ok(body && whale);
  }
});

test('a hard turn away has to be held to end a meeting, and a hard turn towards the whale doesn’t',()=>{
  for (const side of [-1,1]) for (const [turn,held,ends] of [[side,staying.holds-.2,false],[side,staying.holds+.1,true],[side*.6,6,false],[-side,6,false]]) {
    let ended = false;
    const {far} = alongside(side,{seconds:9,conditions:(age,time)=>({air:60,turn:time>2 && time<2+held ? turn : 0}),each({friend}) { ended ||= !friend.with; }});
    assert.equal(ended,ends,`side ${side}, ${turn} for ${held} s`);
    assert.ok(far);
  }
});

test('a climb for air in a meeting is as quick as one in open water',()=>{
  const up = met=>{
    let time = 0;
    alongside(1,{seconds:14,start:met ? {} : {x:-120},conditions:(age,time)=>({air:60,vertical:time>3 ? -1 : 0}),each({body}) { if (body.depth) time += step; }});
    return time;
  };
  const open = up(false), met = up(true);
  assert.ok(Math.abs(open-met)<.1,`${met.toFixed(2)} s, and ${open.toFixed(2)} s in open water`);
});
