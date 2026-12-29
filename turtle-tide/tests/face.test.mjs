import assert from 'node:assert/strict';
import test from 'node:test';
import { Encounters, spheres } from '../life/encounters.js';
import { frameFace, inviting, waving } from '../life/face.js';
import { looking } from '../life/alongside.js';
import { Faraway, horizon } from '../life/faraway.js';
import { approaching, piloting } from '../life/pilot.js';
import { touring } from '../life/tour.js';
import { advance, from, step, swimmer } from '../turtle/swim.js';
import { motion } from '../turtle/motion.js';
import { nudge, parts } from '../turtle/nudge.js';
import { bend, raise, raised } from '../life/whale.js';
import { stayFor } from '../screen/reading.js';

const cruise = horizon.speed.humpbacks;
const gap = (body,whale)=>{
  let least = Infinity;
  spheres('whale',whale,(x,depth,z,radius)=>{ least = Math.min(least,Math.hypot(x-body.x,depth-body.depth,z-body.z)-radius); });
  return least;
};
function beside(side=1,scale=1) {
  const far = new Faraway(), whale = {x:-220,z:-580,depth:12,pitch:0,yaw:0,scale,clear:1,beat:0};
  far.kind = 'humpbacks';
  far.members = [whale];
  const body = Object.assign(swimmer(),{x:whale.x+side*2.5,z:whale.z-2,depth:13,heading:0,yaw:0,agile:1});
  const pace = (seconds=step,conditions={},speed=5)=>{
    for (let i=0; i<Math.round(seconds/step); i++) {
      whale.distance = gap(body,whale);
      body.speed = far.pace(body,speed,{vertical:0,air:60,...conditions});
    }
    return body.speed;
  };
  return {body,far,whale,pace};
}

test('both adults turn toward the turtle, blink, part their lips and wave once the view is round, and the turtle keeps up with them',()=>{
  for (const side of [-1,1]) for (const scale of [.93,1]) {
    const seen = [];
    let began, slow = 0, cut = 0;
    const {far} = alongside(side,{scale,seconds:17,each({body,whale,far,was,time}) {
      const {face} = whale, {blend=0} = far.view(body,0,false) ?? {};
      if (face && began===undefined) began = blend;
      for (const [name,part] of [['turn',face?.turn*side],['blink',face?.blink],['gape',face?.gape],['wave',face?.wave*side]]) if (part>.95 && !seen.includes(name)) seen.push(name);
      if (face && !face.wave && body.speed<cruise+.05) slow += step;
      // It slows down and speeds up smoothly.
      if (time) cut = Math.max(cut,Math.abs(body.speed-was));
    }});
    assert.ok(began>=.4 && began<1,`${began}`);
    assert.deepEqual(seen,['turn','blink','gape','wave']);
    assert.ok(slow>3,`${slow}`);
    assert.ok(cut<12*step,`${cut/step}`);
    assert.equal(far.friend.looks,1);
  }
});

test('the game takes the turtle to beside a lone whale’s eye from every side without going through it, whatever the player steers',()=>{
  for (const [ahead,side,lower] of [[0,-9,0],[0,9,0],[-13,1,0],[13,1,0],[0,0,-5],[0,.5,5],[9,3,-4]]) for (const heading of [0,Math.PI/2,Math.PI*.7,-Math.PI/2]) {
    const {body,far,whale,pace} = beside(), where = `${ahead}, ${side}, ${lower}, heading ${heading.toFixed(1)}`;
    Object.assign(body,{x:whale.x+side,z:whale.z-ahead,depth:whale.depth+lower,heading,yaw:heading});
    let least = Infinity, met, after = Infinity, ended = 0;
    for (let time=0; time<36 && ended<6; time+=step) {
      const steers = [Math.sin(time*2),-.9];
      pace(step,{across:steers[0],vertical:steers[1]});
      const {friend} = far;
      if (friend.touring) advance(body,...friend.steer(body,...steers),step);
      else advance(body,...friend.steer(body,0,0) ?? [0,0],step);
      whale.z -= cruise*step;
      nudge(body,parts('whale',whale),false,step);
      if (friend.touring) least = Math.min(least,gap(body,whale));
      else if (friend.looks) {
        after = Math.min(after,gap(body,whale));
        ended += step;
      }
      if (whale.face) met ??= from(whale,body,0);
    }
    const [on,out,low] = touring.stops.mother;
    assert.ok(Math.abs(met.ahead-on)<1.2 && Math.abs(Math.abs(met.side)-out)<1.2 && Math.abs(met.down-low)<1,`${where}: ${JSON.stringify(met)}`);
    assert.ok(least>.3 && ended>=6 && after>2 && far.friend.looks===1,`${where}: ${least} ${after} ${ended}`);
  }
});

test('there’s no visit to a calf, a distant shark or a hidden whale, or to a lone one that’s leaving or going the opposite way',()=>{
  for (const change of [({whale})=>whale.scale=.42,({far})=>far.kind='white',({whale})=>whale.clear=0,({whale})=>whale.travel=touring.lone.latest+1,({body})=>body.heading=body.yaw=Math.PI]) {
    const trial = beside();
    change(trial);
    assert.equal(trial.pace(4),5);
    assert.ok(!trial.whale.face && !trial.far.friend.touring && !trial.far.friend.words && !trial.far.view(trial.body,0,false));
  }
});

// The lone whale as it comes in a dive. `each` is called after every step.
function crossing(seed,only,{depth=4,seconds=90,each=()=>{},steers=()=>[0,0]}={}) {
  const company = new Encounters(seed,only), far = new Faraway(seed), body = Object.assign(swimmer(),{x:-220,z:-580,heading:seed*1.7,yaw:seed*1.7,depth,agile:1});
  for (let time=0; time<seconds; time+=step) {
    const group = company.current, steered = steers(time,far,group?.members[0]);
    body.speed = far.pace(body,3.8,{crossing:group?.members ?? [],across:steered[0],vertical:steered[1],air:60});
    advance(body,...far.friend.steer(body,...steered) ?? steered,step);
    company.advance(body,{level:60,warning:''});
    const whale = company.current?.members[0];
    if (whale) nudge(body,parts('whale',whale),false,step);
    if (each({body,far,whale,time,friend:far.friend})===false) break;
  }
}

test('a whale that crosses the turtle’s way is visited once, stays level and in sight until the end, and goes on up for its breath',()=>{
  for (const [seed,depth] of [[1,4],[2,4],[3,15],[4,6]]) {
    let visits = 0, was = false, met, began, ended, words = false, least = Infinity, level, held = false;
    crossing(seed,'whale',{depth,each({far,friend,whale,time,body}) {
      words ||= friend.words===inviting.text;
      if (whale && !visits) held ||= far.nearing;
      if (friend.touring && !was) { visits++; began = time; met = whale; }
      if (friend.touring) {
        assert.equal(whale,met);
        level = whale.depth;
        assert.ok(Math.abs(whale.pitch)<.05 && gap(body,whale)>.5 && friend.steer(body,1,-1)[0]!==undefined);
      } else if (was) ended = time;
      if (ended && whale===met && whale) least = Math.min(least,whale.depth);
      was = friend.touring;
      return !ended || time<ended+22;
    }});
    const lasts = ended-began;
    assert.ok(words && held && visits===1 && lasts>14 && lasts<22,`seed ${seed}: ${visits} ${lasts}`);
    if (level<11) assert.ok(least<level-2,`seed ${seed}: ${least} and ${level}`);
  }
});

test('“Swim on” gives the steering back smoothly beside a lone whale, and the same one doesn’t start another visit',()=>{
  for (const at of [.5,4,10]) {
    let since = 0, last, visits = 0, was = false;
    crossing(1,'whale',{each({friend,far,body}) {
      if (friend.touring && !was) visits++;
      was = friend.touring;
      if (visits) since += step;
      if (was && since>=at) {
        far.swimOn();
        assert.ok(!friend.touring && !friend.words && !far.nearing);
        was = false;
      }
      if (since>at+step) assert.ok(!friend.touring && Math.abs(body.speed-last)<.1);
      if (since>at+piloting.hands+1.5) assert.ok(!friend.words && body.speed===3.8);
      last = body.speed;
      return since<at+14;
    }});
    assert.equal(visits,1);
  }
});

test('a player who never goes to a lone whale doesn’t keep other things waiting for long',()=>{
  const {body,far,whale} = beside();
  Object.assign(body,{z:whale.z+40});
  let held = 0;
  far.kind = '';
  for (let i=0; i<(approaching.holds+10)/step; i++) {
    whale.distance = gap(body,whale);
    far.pace(body,5,{crossing:[whale],vertical:0,air:60,ready:false});
    if (far.nearing) held += step;
  }
  assert.ok(Math.abs(held-approaching.holds)<.1,`${held}`);
});

test('the view swings round from anywhere beside a whale, whichever way the turtle is going, and stays',()=>{
  for (const side of [-1,1]) for (const ahead of [-9,-4,0,6]) for (const heading of [0,1.5,2.2,-1.5]) for (const lower of [-4,4]) {
    const trial = beside(side), {body,whale,far} = trial;
    Object.assign(body,{x:whale.x+side*7,z:whale.z-ahead,depth:whale.depth+lower,heading,yaw:heading});
    trial.pace(looking.comes+.1,{air:60});
    const shown = far.view(body,1,false);
    assert.ok(shown.blend>.99,`side ${side}, ahead ${ahead}, heading ${heading}`);
    // It looks towards the whale from the turtle's far side.
    assert.ok(Math.sin(shown.yaw)*side<-.5);
    for (let i=0; i<30; i++) {
      trial.pace(.5);
      assert.ok(far.view(body,1,false).blend>.99,`after ${i/2} s`);
    }
  }
});

test('each interruption prevents a start and releases speed on that step without starting again',()=>{
  for (const stop of [{air:19.9},{urgent:true},{race:true},{divers:true},{danger:true}]) {
    const {body,far,whale,pace} = beside();
    assert.equal(pace(2,stop),5);
    assert.ok(!whale.face && !far.view(body,0,false));
    for (let time=0; !(whale.face?.gape>.9) && time<20; time+=step) {
      pace();
      advance(body,...far.friend.steer(body,0,0) ?? [0,0],step);
      whale.z -= cruise*step;
    }
    assert.ok(body.speed<2);
    assert.equal(pace(step,stop),5);
    assert.ok(whale.face.gape>.85);
    assert.equal(pace(1,stop),5);
    assert.ok(!whale.face && !far.view(body,0,false));
  }
});

test('losing the whales gives the turtle its speed back at once',()=>{
  for (const change of [({far})=>far.members=[], ({whale})=>whale.clear=0]) {
    const trial = beside();
    trial.pace(2);
    assert.ok(trial.far.friend.touring);
    change(trial);
    assert.equal(trial.pace(),5);
  }
});

test('contact still nudges and a climb from under the adult reaches air',()=>{
  for (const side of [-1,1]) {
    const {body,whale,pace} = beside(side);
    body.x = whale.x+side*2.05;
    pace(1);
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

test('the view eases out on the near side, and frames the turtle and the whale’s eye and lip',()=>{
  for (const side of [-1,1]) for (const narrow of [0,1]) for (const heading of [0,Math.PI]) for (const [ahead,wide] of [[-6,5],[1.3,2.5],[3,6]]) {
    const {far,body,pace,whale} = beside(side), at = `side ${side}, narrow ${narrow}, heading ${heading}, ${ahead}`;
    Object.assign(body,{x:whale.x+side*wide,z:whale.z-ahead});
    const view = ()=>far.view(body,narrow,false);
    assert.equal(view(),undefined);
    // A visit only starts if they aren't going opposite ways, but the turtle may turn round after that.
    pace();
    Object.assign(body,{yaw:heading,heading});
    let last = body.yaw;
    for (let i=0; i<Math.round(5/step); i++) {
      pace();
      const yaw = view()?.yaw ?? body.yaw;
      assert.ok(Math.abs(yaw-last)<3*step,at);
      last = yaw;
    }
    const shot = view(), {reach,blend,yaw} = shot;
    assert.equal(blend,1);
    const position = {x:body.x-reach*Math.sin(yaw),y:-body.depth+.18*reach,z:body.z+reach*Math.cos(yaw)};
    const camera = {position,rotation:{y:-yaw,x:0},aspect:narrow ? 390/844 : 844/390};
    const fov = narrow ? 81 : 59, zoom = frameFace(camera,shot,body,1,fov);
    const half = camera.aspect*Math.tan(fov*Math.PI/360)/zoom;
    // From its tail only the turtle and the nearest part of the whale fit.
    const whole = ahead>0 ? [[whale.x+1.5*side,whale.z-2.78],[whale.x,whale.z-Math.min(6.5,ahead+5.5)]] : [];
    for (const [x,z] of [[body.x,body.z+1],[body.x,body.z-1],...whole]) {
      const angle = Math.atan2(x-position.x,position.z-z)+camera.rotation.y;
      assert.ok(Math.cos(angle)>0 && Math.abs(Math.tan(angle))<half,at);
    }
  }
});

test('leaving for air or for something that matters more never flips the camera',()=>{
  for (const vertical of [-1,0]) {
    const {far,body,pace} = beside();
    pace(3);
    let last = far.view(body,0,false).yaw;
    for (let i=0;i<4/step;i++) {
      if (!vertical) body.yaw = body.heading = i*step;
      pace(step,{vertical,urgent:true});
      assert.equal(body.speed,5);
      const yaw = far.view(body,0,false)?.yaw ?? body.yaw;
      assert.ok(Math.abs(yaw-last)<8*step);
      last = yaw;
    }
    assert.equal(far.view(body,0,false),undefined);
  }
});

test('the alongside preview reaches the mother’s face with nobody steering',()=>{
  const far = new Faraway(1,'humpbacks',1);
  const body = Object.assign(swimmer(),{x:-220,z:-580,heading:2,yaw:2,agile:1});
  far.startBeside(body);
  let blink = 0, gape = 0, wave = 0;
  for (let i=0; i<26/step; i++) {
    body.speed = far.pace(body,3.8,{vertical:0,air:60});
    advance(body,...far.friend.steer(body,0,0) ?? [0,0],step);
    far.advance(body,step);
    nudge(body,far.members.flatMap(m=>parts('whale',m)),false,step);
    const {face} = far.members.find(m=>m.face) ?? {};
    if (!face) continue;
    blink = Math.max(blink,face.blink);
    gape = Math.max(gape,face.gape);
    wave = Math.max(wave,Math.abs(face.wave));
  }
  assert.deepEqual([blink,gape,wave],[1,1,1]);
});

// Swims alongside for the whole look and the goodbye, calling `each` after every step. Only `conditions` steers the turtle.
function alongside(side,{scale=1,still=false,speed=5,depth=12.3,ahead=1,seconds=18,start={},conditions=()=>({}),each=()=>{}}={}) {
  const trial = beside(side,scale), {body,far,whale} = trial;
  body.z = whale.z-ahead;
  body.depth = depth;
  Object.assign(body,start);
  let age = 0;
  for (let time=0; time<seconds; time+=step) {
    const now = conditions(age,time) ?? {}, was = body.speed, steered = [now.turn ?? 0,now.vertical ?? 0];
    trial.pace(step,{still,across:steered[0],...now},speed);
    advance(body,...far.friend.steer(body,...steered) ?? steered,step);
    whale.z -= cruise*step;
    whale.beat += step;
    nudge(body,parts('whale',whale),false,step);
    if (whale.face) age += step;
    each({...trial,age,was,time,friend:far.friend});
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

test('anything urgent ends the wave at once, and never holds the turtle back',()=>{
  for (const stop of [{air:19,vertical:-1},{air:19},{urgent:true},{race:true},{divers:true},{danger:true}]) {
    let since = 0, stopped = false;
    const {far,body} = alongside(1,{conditions(age) { stopped ||= age>10; return stopped ? stop : {}; },each({body,whale,friend}) {
      if (!stopped) return;
      since += step;
      assert.equal(body.speed,5);
      if (since>1) assert.ok(!whale.face && friend.wave<.01,JSON.stringify(stop));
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

// The words, for a turtle that starts `back` metres behind the whale's middle. No visit starts unless `ready` is true.
function approach({back=18,side=1,heading=0,scale=1}={}) {
  const trial = beside(side,scale), {body,whale,far} = trial;
  body.z = whale.z+back;
  body.heading = body.yaw = heading;
  return {...trial,friend:far.friend,swim(seconds,{turn=0,...conditions}={}) {
    for (let i=0; i<Math.round(seconds/step); i++) {
      trial.pace(step,{across:turn,ready:false,...conditions});
      advance(body,turn,0,step);
      whale.z -= cruise*step;
    }
    return far.friend.words;
  }};
}

test('the words come on the far side of the screen before a visit, stay long enough to be read, and never come again for the same whale',()=>{
  for (const side of [-1,1]) {
    const {friend,whale,swim} = approach({back:30,side});
    let time = 0;
    assert.equal(swim(.5),'');
    while (!friend.words && time<10) { swim(step); time += step; }
    assert.equal(friend.words,inviting.text);
    assert.equal(friend.corner,side>0 ? 'right' : 'left');
    let up = 0;
    while (friend.words && up<20) { swim(step,{ready:true}); up += step; if (up<piloting.after-.1) assert.ok(!friend.touring); }
    assert.ok(friend.touring && up>=stayFor(inviting.text)-.1 && up<inviting.says,`${up}`);
    friend.swimOn();
    for (let i=0; i<100; i++) assert.equal(swim(.1,{ready:true}),'');
    assert.ok(!whale.face && !friend.touring);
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
    assert.ok(swim(1.1));
  }
  const {swim} = approach();
  assert.ok(swim(.5,{vertical:-1}),'climbing to the right depth keeps them');
});

test('the words don’t stay for ever behind a whale, and come back later',()=>{
  const {far,whale,body} = approach(), seen = [];
  for (let time=0; time<40; time+=step) {
    far.pace(body,5,{vertical:0,air:60,ready:false});
    if (!!far.friend.words!==!!(seen.length%2)) seen.push(time);
  }
  assert.ok(Math.abs(seen[1]-inviting.says)<.1 && Math.abs(seen[2]-seen[1]-inviting.rests)<.1);
  assert.equal(whale.face,undefined);
});
