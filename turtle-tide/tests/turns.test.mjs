import assert from 'node:assert/strict';
import test from 'node:test';
import { companion, together } from '../screen/nearby.js';
import { from, place, step, swimmer } from '../turtle/swim.js';
import { every, keeps, lead, Turns } from '../dive/turns.js';

const steps = seconds=>Math.round(seconds/step);

test('the one that has waited longest goes first, and one that finds no room never holds up the rest', ()=>{
  const turns = new Turns(), had = [];
  for (let i=0; i<steps(6*every); i++) {
    turns.advance(i<20 ? ['late'] : i<40 ? ['late','later'] : ['last','later','late']);
    if (turns.next && i>steps(every)+2) had.push(turns.next);
  }
  assert.deepEqual(had.slice(0,6),['late','later','last','late','later','last']);
});

test('one that comes to an end goes to the back of the line', ()=>{
  const turns = new Turns(), had = [];
  for (let i=0; i<steps(4); i++) {
    turns.advance(i>steps(1) && i<steps(1.5) ? ['b'] : ['a','b']);
    if (turns.next && i>steps(2.2)) had.push(turns.next);
  }
  assert.deepEqual(had.slice(0,2),['b','a']);
});

test('a dive’s first great white and ring go before the rest, which only wait for them while they could have come', ()=>{
  const turns = new Turns(), all = ['pod','ring','crossing'], early = ['crossing','ring'];
  const next = (seconds,open=true,due=all,first=early)=>{
    const seen = new Set();
    for (let i=0; i<steps(seconds); i++) { turns.advance(due,first,open); seen.add(turns.next); }
    seen.delete('');
    return [...seen];
  };
  assert.deepEqual(next(lead-2),['crossing']);
  // Time when something else is going on doesn't count.
  assert.deepEqual(next(60,false),['crossing']);
  // Then the ring has the same, and after that everything gets its turn, still with those two in front.
  assert.deepEqual(next(3).filter(n=>n!=='crossing'),['ring']);
  next(lead);
  assert.deepEqual(next(5).sort(),['crossing','pod','ring']);
  assert.deepEqual(next(5,true,['pod','ring'],[]).sort(),['pod','ring']);
});

test('the sea is kept for a moment, once, for one that nearly starts', ()=>{
  const turns = new Turns(), due = ['race','pod','wall'];
  const next = seconds=>{
    const seen = new Set();
    for (let i=0; i<steps(seconds); i++) { turns.advance(due); if (turns.next) seen.add(turns.next); }
    return [...seen].sort();
  };
  next(2);
  turns.keep('race');
  next(every);
  assert.deepEqual(next(keeps-2*every),['race']);
  next(2*every);
  turns.keep('race');
  assert.deepEqual(next(3),['pod','race','wall']);
});

// Everything in the sea, with nothing in it.
const empty = ()=>({encounters:{current:null},faraway:{kind:'',members:[],near:Infinity,friend:{with:false}},pod:{members:[],busy:false,state:''},mates:{members:[],busy:false},
  tip:{members:[],shark:null},harmless:{gazing:false,nurse:{members:[]},whale:{members:[]},sunfish:{members:[]},submarine:{members:[]}},wall:{stinging:[],tasty:[]},flyers:{members:[]},shoal:{nearby:[]}});
const none = {near() {}}, body = Object.assign(swimmer(),{x:-220,z:-580,depth:8,heading:2,yaw:2});
const beside = far=>({...place(body,1,far),depth:8,yaw:2,clear:1});

test('being close to any animal counts, and one that’s further off doesn’t', ()=>{
  assert.equal(companion(empty(),none,body,0),'');
  const cases = {
    nurse:(sea,m)=>sea.harmless.nurse.members.push(m), whaleshark:(sea,m)=>sea.harmless.whale.members.push(m), sunfish:(sea,m)=>sea.harmless.sunfish.members.push(m),
    submarine:(sea,m)=>sea.harmless.submarine.members.push(m), blacktip:(sea,m)=>sea.tip.members.push(m), dolphin:(sea,m)=>sea.pod.members.push(m), ridley:(sea,m)=>sea.mates.members.push(m)
  };
  for (const [kind,add] of Object.entries(cases)) for (const [far,found] of [[together[kind]-3.6,true],[together[kind]+9,false]]) {
    const sea = empty();
    add(sea,beside(far));
    assert.equal(companion(sea,none,body,0),found ? kind : '',`${kind} at ${far} m`);
  }
  // Reef animals that react, and silver fish that swim along. The silver ones come last, because they can be asked to leave.
  for (const kind of ['octopus','puffer','seahorse','stingray','otter','diver','silver','moray']) {
    const life = far=>({near:(swim,add)=>add(kind,beside(far))});
    assert.equal(companion(empty(),life(3),body,0),kind);
    assert.equal(companion(empty(),life(12),body,0),'');
  }
  assert.equal(companion(empty(),{near(swim,add) { add('silver',beside(2)); add('octopus',beside(3)); }},body,0),'octopus');
  // Fish to eat don't count.
  assert.equal(companion({...empty(),shoal:{nearby:[beside(2)]}},none,body,0),'');
});

test('a whale counts from its skin, at any part of it, and so does a visit that has begun', ()=>{
  const whale = near=>({...empty(),faraway:{kind:'humpbacks',members:[],near,friend:{with:false}}});
  assert.equal(companion(whale(together.whale-1),none,body,0),'whale');
  assert.equal(companion(whale(together.whale+1),none,body,0),'');
  assert.equal(companion({...empty(),pod:{members:[],busy:true}},none,body,0),'dolphin');
  assert.equal(companion({...empty(),mates:{members:[],busy:true}},none,body,0),'ridley');
  assert.ok(from(body,beside(3)).away<4);
});
