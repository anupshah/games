import assert from 'node:assert/strict';
import test from 'node:test';
import { frameFace } from '../face.js';
import { Faraway, horizon } from '../faraway.js';
import { advance, step, swimmer } from '../swim.js';
import { nudge, parts } from '../nudge.js';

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
    assert.equal(pace(1.8),cruise);
    assert.equal(whale.face.gape,0);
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

test('no calf, distant shark, hidden whale, tail, deep pass, crossing or backward approach',()=>{
  for (const change of [
    ({whale})=>whale.scale=.42, ({far})=>far.kind='white', ({whale})=>whale.clear=0,
    ({body})=>body.z+=7, ({body})=>body.z-=4, ({body})=>body.depth+=6,
    ({body})=>body.heading=1.5, ({body})=>body.heading=Math.PI, ({body})=>body.heading=.4
  ]) {
    const trial = beside();
    change(trial);
    assert.equal(trial.pace(2),5);
    assert.equal(trial.whale.face,undefined);
  }
});

test('each interruption prevents a start and releases speed on that step without starting again',()=>{
  for (const stop of [{vertical:-.01},{air:19.9},{urgent:true},{race:true},{divers:true},{danger:true}]) {
    const {whale,pace} = beside();
    assert.equal(pace(1,stop),5);
    assert.equal(whale.face,undefined);
    assert.equal(pace(5.95),cruise);
    assert.equal(pace(step,stop),5);
    assert.ok(whale.face.gape>.9);
    assert.equal(pace(2),5);
    assert.equal(whale.face,undefined);
  }
});

test('turning out, heading back, drifting away and losing the family all release immediately',()=>{
  for (const change of [({body})=>body.heading=.4, ({body})=>body.heading=-1,
    ({body})=>body.depth+=7, ({far})=>far.members=[], ({whale})=>whale.clear=0]) {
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
    for (let i=0; i<Math.round(9/step); i++) {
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

test('leaving for air or turning through the opposite bearing never flips the camera',()=>{
  for (const vertical of [-1,0]) {
    const {far,body,pace} = beside();
    pace(3);
    let last = far.view(body,0,false).yaw;
    for (let i=0;i<1/step;i++) {
      if (!vertical) body.yaw = body.heading = .6+i*step;
      assert.equal(pace(step,{vertical}),5);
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
  for (let i=0; i<16/step; i++) {
    const vertical = body.depth<7.95 ? 1 : 0;
    body.speed = far.pace(body,3.8,{vertical,air:60});
    advance(body,0,vertical,step);
    far.advance(body,step);
    nudge(body,far.members.flatMap(m=>parts('whale',m)),false,step);
    if (body.speed===cruise) matched += step;
    const {face} = far.members[0];
    if (face) {
      blink = Math.max(blink,face.blink);
      gape = Math.max(gape,face.gape);
    }
  }
  assert.ok(Math.abs(matched-7)<.03);
  assert.equal(blink,1);
  assert.equal(gape,1);
});
