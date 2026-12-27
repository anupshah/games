import assert from 'node:assert/strict';
import test from 'node:test';
import { looking, staying } from '../life/alongside.js';
import { spheres } from '../life/encounters.js';
import { frameFace, watching } from '../life/face.js';
import { plans, rings, sideOf } from '../life/family.js';
import { Faraway } from '../life/faraway.js';
import { advance, cameraAngle, cameraReach, from, step, swimmer } from '../turtle/swim.js';
import { clearTrail, nudge, parts } from '../turtle/nudge.js';

const names = {1:'mother',2:'calf',3:'escort'};
// Starts beside one of the three, and plays `seconds` of a dive. `steers` gives what the player and the rest of the dive do.
function dive(which,{seconds=22,seed=1,still=false,start,steers=()=>({}),each=()=>{}}={}) {
  const far = new Faraway(seed,'humpbacks',1), body = Object.assign(swimmer(),{x:-220,z:-580,heading:2,yaw:2,depth:6,agile:1});
  far.startBeside(body,which);
  start?.(body,far);
  const [mother,calf,escort] = far.members, all = {far,body,mother,calf,escort,friend:far.friend,met:far.members[which-1]};
  for (let time=0; time<seconds; time+=step) {
    const {across=0,vertical=0,...rest} = steers(time,all);
    body.speed = far.pace(body,4,{across,vertical,air:60,still,...rest});
    advance(body,...far.friend.steer(body,across,vertical) ?? [across,vertical],step);
    far.advance(body,step);
    nudge(body,far.members.flatMap(m=>parts('whale',m)),false,step);
    each({...all,time});
  }
  return all;
}
const gap = (a,b)=>{
  const [p,q] = [a,b].map(m=>{ const found = []; spheres('whale',m,(x,depth,z,radius)=>found.push([x,depth,z,radius])); return found; });
  return Math.min(...p.flatMap(([x,y,z,r])=>q.map(([a,b,c,s])=>Math.hypot(x-a,y-b,z-c)-r-s)));
};

test('each link starts a whole meeting with its own whale, and it’s no longer than the mother’s',()=>{
  const took = {};
  for (const which of [1,2,3]) for (const seed of [1,2,3]) {
    let first, began, whole;
    const {friend} = dive(which,{seed,seconds:26,each({friend,time}) {
      first ??= friend.whale?.role;
      if (friend.whale?.face) began ??= time;
      if (friend.looks) whole ??= time;
    }});
    assert.equal(first,names[which]);
    assert.ok(friend.looks>=1,`${names[which]}, seed ${seed}`);
    took[which] = whole-began;
  }
  assert.ok(took[2]<took[1] && took[3]<took[1],JSON.stringify(took));
});

test('the calf comes out from its mother, rolls right over with its belly to the turtle, waves and goes home, and the turtle waves back',()=>{
  let out = 0, over = 0, held = 0, waved = 0, answered = 0;
  const {calf} = dive(2,{seconds:24,each({calf,friend,body}) {
    out = Math.max(out,Math.abs(calf.moved.side));
    over = Math.max(over,Math.abs(calf.roll));
    if (friend.whale!==calf) return;
    const {side} = from(calf,body,calf.way);
    // Its belly is towards the turtle for long enough to see.
    if (-Math.sin(calf.roll)*-Math.sign(side)>.9) held += step;
    if (calf.face) waved = Math.max(waved,calf.face.wave*Math.sign(side));
    answered = Math.max(answered,friend.wave);
  }});
  assert.ok(out>2 && over>6 && held>1.8 && waved>.25 && answered>.9,JSON.stringify({out,over,held,waved,answered}));
  assert.ok(Math.abs(calf.moved.side)<.1 && Math.abs(calf.roll)<.05 && !calf.face && !calf.moved.busy);
});

test('the third whale sinks below the turtle, sings, and blows three rings that each have the turtle in the middle',()=>{
  let sunk = 0, sang = 0, most = 0, through = 0, waved = 0;
  const {far,body,escort} = dive(3,{seconds:26,each({far,body,escort,friend}) {
    if (friend.whale===escort) sunk = Math.max(sunk,-from(escort,body,escort.way).down);
    if (far.singing.close) sang += step;
    waved = Math.max(waved,Math.abs(escort.face?.wave ?? 0));
    const found = far.bubbles(body);
    most = Math.max(most,found.length);
    assert.equal(found.length%rings.many,0);
    for (let i=0; i<found.length; i+=rings.many) {
      const ring = found.slice(i,i+rings.many);
      for (const b of ring) assert.ok(b.star===0 && Number.isFinite(b.x+b.y+b.z+b.size+b.alpha) && b.alpha>=0 && b.alpha<=1);
      const [x,y,z] = ['x','y','z'].map(k=>ring.reduce((sum,b)=>sum+b[k],0)/ring.length);
      if (Math.hypot(x-body.x,y+body.depth,z-body.z)<.45) through += step;
    }
  }});
  assert.ok(sunk>2 && sang>8 && most===3*rings.many && through>.6 && !waved,JSON.stringify({sunk,sang,most,through,waved}));
  assert.ok(Math.abs(escort.moved.up)<.1 && !far.bubbles(body).length && !far.singing.close);
});

test('only one whale meets the turtle at a time, however it swims among them, and the view never jumps',()=>{
  const seen = new Set();
  for (let seed=1; seed<=8; seed+=2) for (const which of [1,2,3]) {
    let last, was, met;
    dive(which,{seed,seconds:45,steers:time=>({across:time%11>7+seed%3 ? (Math.floor(time/11)%2 ? 1 : -1) : 0}),each({far,body,friend,time}) {
      assert.ok(far.members.filter(m=>m.face).length<=1);
      const {whale} = friend, view = far.view(body,1,false), yaw = view?.yaw ?? body.yaw;
      if (whale) {
        seen.add(whale.role);
        // It goes from one to another only after the view has gone back ahead.
        if (met && met!==whale) assert.ok(!view?.blend || view.blend<.05,`${met.role} to ${whale.role} at ${time}`);
        met = whale;
      }
      if (last!==undefined) assert.ok(Math.abs(yaw-last)<Math.abs(body.yaw-was)+10*step,`seed ${seed}, ${names[which]}: ${Math.abs(yaw-last)/step}`);
      [last,was] = [yaw,body.yaw];
    }});
  }
  assert.equal(seen.size,3);
});

test('a climb, low oxygen, danger and everything else that matters more end each meeting at once, and the whale goes back to its place',()=>{
  for (const which of [1,2,3]) for (const [n,stop] of [{vertical:-1},{air:19},{urgent:true},{race:true},{divers:true},{danger:true}].entries()) {
    // Early in one meeting and late in the next.
    const after = (which+n)%2 ? 2.5 : 6;
    let age = 0, since = 0, widest = 0;
    const {friend,met,far,body} = dive(which,{seconds:26,steers:()=>since || age>after ? stop : {},each({far,body,friend,met}) {
      if (met.face && !since) age += step;
      if (age<=after) return;
      since += step;
      const at = `${names[which]} ${JSON.stringify(stop)}`;
      if (since>step*1.5) assert.equal(body.speed,4,at);
      if (since<(stop.vertical ? staying.lasts+1.2 : 1.2)) return;
      assert.ok(!friend.with && !far.members.some(m=>m.face) && friend.wave<.02 && !far.bubbles(body).length && !far.singing.close,at);
      widest = Math.max(widest,Math.abs(met.moved?.rise ?? 0),Math.abs(met.moved?.across ?? 0));
    }});
    assert.ok(since>10 && !friend.looks && widest<2.3);
    assert.ok(['side','up','yaw','roll'].every(k=>Math.abs(met.moved[k])<.06),`${names[which]} ${JSON.stringify(met.moved)}`);
    assert.ok(!far.bubbles(body).length);
  }
});

test('the whales never go into each other or the turtle, and the camera stays out of them, in every meeting',()=>{
  for (const which of [1,2,3]) for (const [s,seed] of [1,4].entries()) for (const [n,depth] of [2,6,14].entries()) for (const side of [0,-1,1]) {
    if ((which+s+n+side)%2) continue;
    let least = Infinity, turtle = Infinity, eye = Infinity, i = 0;
    const at = `${names[which]}, seed ${seed}, depth ${depth}, side ${side}`;
    dive(which,{seed,start:body=>{ body.depth = depth; body.x += side; },each({far,body,calf,mother,escort,time}) {
      if (time<1 || i++%8) return;
      least = Math.min(least,gap(calf,mother),gap(escort,mother),gap(calf,escort));
      for (const m of far.members) turtle = Math.min(turtle,m.distance);
      const view = far.view(body,1,false);
      if (!(view?.blend>.95)) return;
      const slope = .18, trail = clearTrail({...body,yaw:view.yaw},far.members.flatMap(m=>parts('whale',m)),view.reach,slope);
      const camera = {x:body.x-trail*Math.sin(view.yaw),z:body.z+trail*Math.cos(view.yaw),depth:body.depth-slope*trail};
      for (const m of far.members) spheres('whale',m,(x,d,z,radius)=>{ eye = Math.min(eye,Math.hypot(x-camera.x,z-camera.z,d-camera.depth)-radius); });
    }});
    assert.ok(least>.1,`${at}: whales ${least}`);
    assert.ok(turtle>.2,`${at}: turtle ${turtle}`);
    assert.ok(eye>.2,`${at}: camera ${eye}`);
  }
});

test('a turtle beside the mother on the calf’s side still sees her: the calf goes over her back to the far side before she looks',()=>{
  for (const out of [3,8]) for (const seed of [1,2]) {
    let least = Infinity, blocked = 0, turned = 0;
    const {calf,friend} = dive(1,{seed,seconds:24,start(body,far) {
      const [m,calf] = far.members, side = Math.sign(calf.side), sin = Math.sin(m.way), cos = Math.cos(m.way);
      // The calf has just met the turtle, or it would come out for this one.
      if (out>5) calf.moved.busy = true;
      Object.assign(body,{x:m.x+sin*1.5+cos*side*out,z:m.z-cos*1.5+sin*side*out,depth:m.depth+.9});
    },each({body,mother,calf,friend}) {
      if (friend.whale!==mother) return;
      least = Math.min(least,gap(calf,mother));
      const eye = {x:mother.x+2.8*Math.sin(mother.yaw),z:mother.z-2.8*Math.cos(mother.yaw),depth:mother.depth+.95};
      if (!mother.face) return;
      turned = Math.max(turned,mother.face.blink);
      // How near the calf is to the line from the turtle to her eye.
      for (let t=0; t<=1; t+=.1) if (Math.hypot(body.x+t*(eye.x-body.x)-calf.x,body.z+t*(eye.z-body.z)-calf.z,body.depth+t*(eye.depth-body.depth)-calf.depth)<1.2) blocked += step;
    }});
    assert.ok(least>.1 && !blocked && turned>.95 && friend.looks,JSON.stringify({out,seed,least,blocked,turned}));
    assert.ok(calf.over<-.95 && sideOf(calf)===-Math.sign(calf.side));
  }
});

test('the camera stays out of the calf for the whole of the view’s swing, as the calf crosses right beside the turtle',()=>{
  for (const [ahead,out,depth] of [[-1,1.5,2],[2,2.9,2],[-5,4,5]]) for (const seed of [2,3,4]) {
    let least = Infinity, round = 0, tucked = 0, i = 0;
    const {friend} = dive(1,{seed,start(body,far) {
      const [m,calf] = far.members, side = Math.sign(calf.side), sin = Math.sin(m.way), cos = Math.cos(m.way);
      Object.assign(body,{x:m.x+sin*ahead+cos*side*out,z:m.z-cos*ahead+sin*side*out,depth});
    },each({far,body,calf}) {
      if (i++%4) return;
      // As `place` in main.js has it on a phone, looking level.
      const view = far.view(body,1,false), blend = view?.blend ?? 0, yaw = view?.yaw ?? body.yaw, slope = -Math.tan(cameraAngle(0))*(1-.57*blend);
      const reach = cameraReach*Math.cos(cameraAngle(0))*(1-blend)+(view?.reach ?? 0)*blend;
      tucked = Math.max(reach-clearTrail({...body,yaw},far.members.flatMap(m=>parts('whale',m)),reach,slope),tucked*Math.exp(-10*step));
      const trail = Math.max(.9,reach-tucked), camera = {x:body.x-trail*Math.sin(yaw),z:body.z+trail*Math.cos(yaw),depth:body.depth-slope*trail};
      if (i<60) return;
      round = Math.max(round,blend);
      spheres('whale',calf,(x,d,z,radius)=>{ least = Math.min(least,Math.hypot(x-camera.x,z-camera.z,d-camera.depth)-radius); });
    }});
    assert.ok(least>.05 && round>.95 && friend.looks,JSON.stringify({ahead,out,depth,seed,least,round}));
  }
});

test('neither the calf nor the third whale draws the turtle closer, and real steering has it to itself',()=>{
  for (const which of [2,3]) {
    const {far,body,friend,met} = dive(which,{seconds:7});
    assert.equal(friend.whale,met);
    const hand = friend.hand;
    for (const out of [5,6]) {
      const at = {...body,x:met.x+Math.cos(met.way)*hand*out,z:met.z+Math.sin(met.way)*hand*out,heading:met.way,yaw:met.way};
      assert.ok(far.friend.steer(at,0,0)[0]*hand>=-1e-9,names[which]);
    }
    assert.equal(friend.steer(body,.9,0)[0],.9);
    assert.equal(friend.steer(body,0,.9)[1],.9);
  }
});

test('the calf’s whole roll, and the third whale with its rings, stay on an upright phone and a wide screen',()=>{
  for (const which of [2,3]) for (const narrow of [0,1]) for (const still of [false,true]) {
    let shots = 0;
    dive(which,{seconds:18,still,each({far,body,met,friend}) {
      if (friend.whale!==met || !met.face) return;
      const shot = far.view(body,narrow,still), {yaw,reach,blend} = shot;
      if (blend<.99 || shots++%6) return;
      const position = {x:body.x-reach*Math.sin(yaw),y:-body.depth+.19*reach,z:body.z+reach*Math.cos(yaw)};
      const camera = {position,rotation:{y:-yaw,x:0},aspect:narrow ? 390/844 : 1280/800}, fov = narrow ? 81 : 59;
      const tall = Math.tan(fov*Math.PI/360)/frameFace(camera,shot,body,1,fov);
      const inside = (name,x,y,z)=>{
        const angle = Math.atan2(x-position.x,position.z-z)+camera.rotation.y, up = Math.atan2(y-position.y,Math.hypot(x-position.x,z-position.z))-camera.rotation.x;
        assert.ok(Math.cos(angle)>0 && Math.abs(Math.tan(angle))<1.02*tall*camera.aspect && Math.abs(Math.tan(up))<1.02*tall,`${names[which]}'s ${name}, narrow ${narrow}, still ${still}`);
      };
      inside('turtle',body.x,-body.depth,body.z);
      spheres('whale',met,(x,depth,z,radius,i)=>{ if (which===2 ? i<8 : i<3) inside(`part ${i}`,x,-depth,z); });
    }});
    assert.ok(shots>500);
  }
});

test('with reduced motion the calf only leans, and the third whale sinks half as far and blows one ring',()=>{
  let lean = 0, sunk = 0, most = 0;
  dive(2,{still:true,each({calf,friend}) { lean = Math.max(lean,Math.abs(calf.roll)); if (friend.whale) assert.ok(friend.wave<.7); }});
  dive(3,{still:true,each({escort,far,body}) { sunk = Math.max(sunk,-escort.moved.up); most = Math.max(most,far.bubbles(body).length); }});
  assert.ok(lean>.25 && lean<.45 && sunk>1.4 && sunk<1.9 && most===rings.many,JSON.stringify({lean,sunk,most}));
});

test('after a whole meeting with the calf, the next turtle on that side sees its mother',()=>{
  let after = '';
  const {friend} = dive(2,{seconds:44,each({body,mother,calf,friend,time}) {
    if (time>24 && time<24+1.5*step) {
      const side = sideOf(calf), sin = Math.sin(mother.way), cos = Math.cos(mother.way);
      Object.assign(body,{x:mother.x-sin*5+cos*side*8.5,z:mother.z+cos*5+sin*side*8.5,depth:mother.depth,heading:mother.way,yaw:mother.way});
    }
    if (time>25 && friend.whale) after ||= friend.whale.role;
  }});
  assert.equal(after,'mother');
  assert.equal(friend.looks,2);
  assert.ok(plans.calf.rests>watching.rests && looking.comes<watching.pause);
});
