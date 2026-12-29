import assert from 'node:assert/strict';
import test from 'node:test';
import { spheres } from '../life/encounters.js';
import { frameFace } from '../life/face.js';
import { rings, sideOf, wayOf } from '../life/family.js';
import { Faraway, horizon } from '../life/faraway.js';
import { piloting } from '../life/pilot.js';
import { Tour } from '../life/tour.js';
import { advance, cameraAngle, cameraReach, from, place, step, swimmer } from '../turtle/swim.js';
import { turned } from '../sea/sand.js';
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

test('low oxygen, danger and everything else that matters more end a visit at once, whichever whale it’s with, and the whale goes back to its place',()=>{
  for (const which of [1,2,3]) for (const [n,stop] of [{air:19},{urgent:true},{race:true},{divers:true},{danger:true}].entries()) {
    // Early in one meeting and late in the next.
    const after = (which+n)%2 ? 2.5 : 6;
    let age = 0, since = 0, widest = 0;
    const {friend,met,far,body} = dive(which,{seconds:26,steers:()=>since || age>after ? stop : {},each({far,body,friend,met}) {
      if (met.face && !since) age += step;
      if (age<=after) return;
      since += step;
      const at = `${names[which]} ${JSON.stringify(stop)}`;
      if (since>step*1.5) assert.ok(!friend.touring && !friend.steer(body,.4,-1) && body.speed===4,at);
      if (since<1.2) return;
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
    assert.ok(least>.04 && round>.95 && friend.looks,JSON.stringify({ahead,out,depth,seed,least,round}));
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

// Plays a whole visit from wherever `start` puts the turtle, and measures it. The player steers hard one way and then the other all along.
function visit(which,options={}) {
  const found = {order:[],whole:{},turtle:Infinity,eye:Infinity,swing:0,lowest:1,began:undefined,ended:undefined}, sweep = time=>({across:Math.sin(time)>0 ? 1 : -1,vertical:Math.sin(time*.7)});
  let last, i = 0, tucked = 0;
  const all = dive(which,{seconds:75,steers:sweep,...options,each(now) {
    const {far,body,friend,time} = now;
    options.each?.(now,found);
    if (!friend.touring) {
      if (found.began!==undefined) found.ended ??= time;
      last = undefined;
      return;
    }
    found.began ??= time;
    const {role} = friend.whale, {face,roll=0} = friend.whale;
    if (found.order.at(-1)!==role) found.order.push(role);
    assert.ok(far.members.filter(m=>m.face).length<=1);
    if (role==='mother' ? face?.wave && Math.abs(face.wave)>.95 : role==='calf' ? Math.abs(roll)>5.5 : far.bubbles(body).length===3*rings.many) found.whole[role] = true;
    const view = far.view(body,1,false), blend = view?.blend ?? 0, yaw = view?.yaw ?? body.yaw;
    if (last!==undefined) found.swing = Math.max(found.swing,Math.abs(turned(yaw-last))/step);
    last = yaw;
    if (time>found.began+3) found.lowest = Math.min(found.lowest,blend);
    if (i++%6) return;
    for (const m of far.members) found.turtle = Math.min(found.turtle,m.distance);
    // As `place` in main.js has it, looking level.
    const slope = -Math.tan(cameraAngle(0))*(1-.57*blend), reach = cameraReach*Math.cos(cameraAngle(0))*(1-blend)+(view?.reach ?? 0)*blend;
    tucked = Math.max(reach-clearTrail({...body,yaw},far.members.flatMap(m=>parts('whale',m)),reach,slope),tucked*Math.exp(-15*step));
    const trail = Math.max(.9,reach-tucked), camera = {x:body.x-trail*Math.sin(yaw),z:body.z+trail*Math.cos(yaw),depth:body.depth-slope*trail};
    for (const m of far.members) spheres('whale',m,(x,d,z,radius)=>{ found.eye = Math.min(found.eye,Math.hypot(x-camera.x,z-camera.z,d-camera.depth)-radius); });
  }});
  return {...all,...found};
}
const orders = {1:['mother','calf','escort'],2:['calf','mother','escort'],3:['escort','mother','calf']};
// Puts the turtle this far ahead of the mother's middle, to her right and below her.
const at = (ahead,side,down,turn=0)=>(body,far)=>{
  const [m] = far.members, way = wayOf(m), sin = Math.sin(way), cos = Math.cos(way);
  Object.assign(body,{x:m.x+sin*ahead+cos*side,z:m.z-cos*ahead+sin*side,depth:Math.max(.6,m.depth+down),heading:way+turn,yaw:way+turn});
};

for (const which of [1,2,3]) test(`a visit that starts with the ${names[which]} goes on to the other two, whatever the player steers, and the view stays round`,()=>{
  for (const seed of [1,2,4]) {
    const {order,whole,turtle,eye,swing,lowest,began,ended,friend} = visit(which,{seed}), where = JSON.stringify({seed,order,whole,turtle,eye,swing,lowest,began,ended});
    assert.deepEqual(order,orders[which],where);
    assert.deepEqual(whole,{mother:true,calf:true,escort:true},where);
    assert.ok(ended-began>35 && ended-began<70 && friend.looks===1,where);
    assert.ok(turtle>.2 && eye>.05 && lowest>.95 && swing<4,where);
  }
});

for (const [name,...places] of [['either side',[-3,-7.5,0],[2,7.5,2]],['behind',[-13,0,0],[-12,3,3]],['ahead',[13,1,0,Math.PI],[12,-2,2]],['above',[0,0,-5],[3,1,-6]],['below',[0,0,5],[-3,1,6]]])
  test(`a visit reaches all three from ${name}, and never goes through a whale`,()=>{
    for (const [i,place] of places.entries()) {
      const {order,whole,turtle,eye,ended} = visit(1,{seed:i+1,start:at(...place)}), where = JSON.stringify({place,order,whole,turtle,eye,ended});
      assert.ok(order.length===3 && new Set(order).size===3 && Object.keys(whole).length===3 && ended,where);
      assert.ok(turtle>.2 && eye>.05,where);
    }
  });

test('the calf is on its mother’s far side while she looks at the turtle, and on the turtle’s side for its own turn',()=>{
  const seen = {mother:0,calf:0};
  visit(1,{seed:2,each({mother,calf,friend,body}) {
    if (!friend.touring || !friend.whale?.face) return;
    const hand = Math.sign(from(mother,body,wayOf(mother)).side);
    if (friend.whale===mother && mother.face.gape>.5) { assert.equal(sideOf(calf),-hand); seen.mother++; }
    if (friend.whale===calf) { assert.equal(sideOf(calf),hand); seen.calf++; }
  }});
  assert.ok(seen.mother && seen.calf);
});

test('after “Swim on” the player’s steering comes back smoothly, the whale goes home, and that family never starts another visit',()=>{
  for (const which of [1,2,3]) {
    let since = 0, last, jump = 0;
    const {met,far} = dive(which,{seconds:45,steers:()=>({across:since ? 1 : 0}),each({far,body,friend}) {
      if (!since && friend.touring && friend.whale.face) {
        far.swimOn();
        last = friend.steer(body,1,0)[0];
      } else if (!since) return;
      since += step;
      assert.ok(!friend.touring && !friend.words);
      const [across,down] = friend.steer(body,1,0) ?? [1,0];
      jump = Math.max(jump,Math.abs(across-last)/step);
      last = across;
      if (since>piloting.hands+step) assert.deepEqual([across,down,body.speed],[1,0,4]);
      if (since>2) assert.ok(!friend.with && !far.view(body,1,false) && !far.members.some(m=>m.face));
    }});
    assert.ok(since>25 && jump<4,`${names[which]} ${since} ${jump}`);
    assert.ok(Math.abs(met.moved.side)<.1 && Math.abs(met.moved.up)<.1);
    // It has no effect without a visit.
    far.swimOn();
  }
});

test('after a whole visit a turtle that nobody steers turns away from the family, and never swims on under one of them',()=>{
  for (const which of [1,2,3]) for (const seed of [1,4]) {
    let since = 0;
    dive(which,{seed,seconds:75,each({far,body,friend}) {
      if (friend.touring) { since = step; return; }
      if (!since || since>8) return;
      since += step;
      for (const m of far.members) {
        const {ahead,side} = from(m,body,wayOf(m));
        assert.ok(Math.hypot(Math.max(0,Math.abs(ahead)-6.5*m.scale),side)>1.8,`${names[which]}, seed ${seed}: ${m.role} after ${since} s`);
      }
    }});
    assert.ok(since>8);
  }
});

test('a whale that never notices the turtle is left out, and one that nobody can reach never keeps the turtle',()=>{
  // The calf is never ready.
  const {order,ended,began} = visit(2,{seconds:90,start:(body,far)=>{ Object.defineProperty(far.members[1].moved,'busy',{get:()=>true,set() {}}); }});
  assert.deepEqual(order,orders[2]);
  assert.ok(ended-began<piloting.patience+50,`${ended-began}`);
  // None of them is.
  let time = 0;
  const {friend} = dive(3,{seconds:3*piloting.patience+5,each({far,friend}) {
    if (friend.touring) time += step;
    for (const m of far.members) m.face = undefined;
    if (friend.whale) friend.steer = ()=>[0,0];
  }});
  assert.ok(!friend.touring && time<3*piloting.patience+1);
});

test('the turtle keeps its place beside each of them while the family turns as sharply as it can',()=>{
  for (const turn of [-horizon.turn,horizon.turn]) {
    const {far,body,mother} = dive(1,{seconds:.1}), tour = new Tour();
    tour.begin(body,far.members);
    for (let more=true; more; more=tour.next()) {
      let time = 0, stays = 0;
      while (stays<3 && time<piloting.patience) {
        const way = wayOf(mother)+turn*step;
        Object.assign(mother,{x:mother.x+Math.sin(way)*horizon.speed.humpbacks*step,z:mother.z-Math.cos(way)*horizon.speed.humpbacks*step});
        for (const m of far.members) Object.assign(m,m===mother ? {} : place({...mother,yaw:way},m.ahead,m.side),{way,yaw:way});
        tour.advance(body,far.members);
        body.speed = tour.speed;
        advance(body,tour.across,tour.down,step);
        time += step;
        stays = tour.there ? stays+step : 0;
      }
      assert.ok(stays>=3,`${tour.whale.role}, turning ${turn}`);
    }
  }
});

test('no visit starts while anything else is going on, with little oxygen, or with one of the family missing',()=>{
  for (const stop of [{ready:false},{air:19},{urgent:true},{race:true},{divers:true},{danger:true},{air:30,vertical:-1}]) {
    let touched = false;
    dive(1,{seconds:4,steers:()=>stop,each({friend}) { touched ||= friend.touring; }});
    assert.ok(!touched,JSON.stringify(stop));
  }
  let touched = false;
  dive(1,{seconds:4,start:(body,far)=>{ far.members.pop(); },each({friend}) { touched ||= friend.touring; }});
  assert.ok(!touched);
});
