import test from 'node:test';
import assert from 'node:assert/strict';
import { aloft, bending, looming, opening, sizeFor } from '../sea/aloft.js';

const eye = {x:0,y:-2,z:0}, all = ()=>true, ship = (z,more={})=>({x:0,z,hull:true,shown:1,...more});

test('nothing is drawn when no ship or person is near and in view', () => {
  assert.equal(looming([],[],eye,all),0);
  assert.equal(looming([ship(-20)],[{x:0,z:-5}],eye,()=>false),0);
  assert.equal(looming([ship(-aloft.far-aloft.ship.radius-1)],[],eye,all),0);
  assert.equal(looming([ship(-20,{shown:0})],[],eye,all),0);
  assert.equal(looming([ship(-20,{hull:false})],[],eye,all),0,'a net has nothing above the water');
});

test('one that looks bigger is bent more, and the biggest one counts', () => {
  const sizes = [70,40,20,5].map(z=>looming([ship(-z)],[],eye,all));
  for (let i=1; i<sizes.length; i++) assert.ok(sizes[i]>sizes[i-1] && bending(sizes[i])>=bending(sizes[i-1]));
  assert.equal(looming([ship(0)],[],eye,all),1);
  assert.equal(looming([ship(-30)],[{x:0,z:-9}],eye,all),looming([ship(-30)],[],eye,all));
  assert.ok(bending(1)<=aloft.bend && bending(.01)>=aloft.bend*aloft.least-1e-9);
});

test('with reduced motion it hardly moves', () => {
  for (const size of [.05,.4,1]) assert.ok(bending(size,true)<=.25*bending(size,false));
});

test('the picture keeps the shape of the screen, and is smaller on a slow phone', () => {
  for (const [w,h] of [[644,1393],[1393,644],[2560,1440]]) {
    const fast = sizeFor(w,h,false), slow = sizeFor(w,h,true);
    assert.ok(Math.max(...fast)<=aloft.most && slow[0]<=fast[0]);
    assert.ok(Math.abs(fast[0]/fast[1]-w/h)<.01*w/h);
  }
  assert.deepEqual(sizeFor(1,1,true),[1,1]);
});

test('the opening follows the nose on either side, then spreads as the whale rolls flat', () => {
  const whale = {x:0,z:-20,depth:-3,pitch:.9,style:{nose:7},scale:1.3};
  for (const side of [-1,1]) {
    const yaw = side*Math.PI/2;
    const high = opening({...whale,yaw},eye), flat = opening({...whale,yaw,pitch:0},eye);
    assert.ok(side*high.x>0 && side*high.lean>0);
    assert.ok(flat.width>high.width && flat.height<high.height);
    assert.ok(flat.x===0 && flat.lean===0);
  }
});
