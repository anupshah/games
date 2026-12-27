import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { Air, capacity } from '../turtle/air.js';
import { steers } from '../screen/book.js';
import { ease } from '../turtle/catching.js';
import { Shoal } from '../life/fish.js';
import { lowAir } from '../turtle/heartbeat.js';
import { did, finished, least, Lesson, steps, teaching, titles, words } from '../dive/lesson.js';
import { advance, deepest, from, plunge, step, swimmer } from '../turtle/swim.js';

// Swims a first dive with a lesson, as main.js does. `player` gets what's on the screen and returns [across, down].
function dive(player,{seconds=100,start=[],low,given,how='drag',each}={}) {
  const lesson = new Lesson(given), body = swimmer(), air = new Air(low), shoal = new Shoal(), seen = [], shown = {}, pictures = {}, ticks = {};
  Object.assign(body,{depth:0},...start);
  let entering = true, caught = 0, over, left, breaths = 0, time = 0, lowest = Infinity;
  for (; time<seconds && over===undefined; time+=step) {
    const [across,down] = player({lesson,body,air,time}), entry = entering ? plunge(body,down) : undefined;
    entering = entry!==undefined;
    advance(body,across,entry ?? ease(body,down,air.warning,step),step);
    const was = air.breathing, by = typeof how==='function' ? how({lesson,across,down}) : how;
    if (!entering) air.advance(body.depth ? -body.depth : .062);
    if (air.breathing && !was) breaths++;
    lowest = Math.min(lowest,air.level);
    let fish = caught;
    caught = 0;
    shoal.advance(body,time,()=>{ caught++; });
    const before = lesson.step;
    lesson.advance(body,{across,down,entering,caught:fish,breathing:air.breathing,time,how:by,clear:!air.warning && !(air.breathing && air.age<1)},step,event=>{
      if (event==='catch') caught++;
      if (event==='end') [over,left] = [time,air.level];
      seen.push(event);
    });
    if (lesson.step!==before) seen.push(before);
    if (lesson.help) shown[lesson.step] = (shown[lesson.step] ?? 0)+step;
    if (lesson.help || lesson.done) pictures[lesson.step] = (pictures[lesson.step] ?? 0)+step;
    if (lesson.done) ticks[lesson.step] = (ticks[lesson.step] ?? 0)+step;
    assert.ok(!(lesson.help && lesson.done) && !((air.warning || air.breathing && air.age<1) && (lesson.help || lesson.done)),'low oxygen and a breath come first');
    assert.ok(body.depth<=deepest(body)+1e-6);
    each?.({lesson,time});
  }
  return {lesson,body,air,seen,shown,pictures,ticks,over,left,lowest,breaths,time};
}
const did4 = seen=>seen.filter(s=>steps.includes(s));

// Does what's asked, a while after it's shown, and lets go in between. `slow` is how long that is.
function learner(slow=.9) {
  let since = 0, was = '';
  return ({lesson,body})=>{
    const key = lesson.step+lesson.help;
    since = key===was ? since+step : 0;
    was = key;
    if (since<slow || !lesson.help) return [0,0];
    const fish = lesson.step==='fish' && lesson.treats.find(f=>from(body,f).ahead>0);
    if (fish) {
      const {side,down} = from(body,fish);
      return [Math.abs(side)>.5 ? Math.sign(side) : 0,Math.abs(down)>.5 ? Math.sign(down) : 0];
    }
    return {turn:[1,0],dive:[0,1],rise:[0,-1]}[lesson.step] ?? [0,0];
  };
}
// Turns, dives and climbs about, as anyone does who follows the fish.
const able = ({time,body,lesson})=>{
  const f = lesson.treats.find(f=>from(body,f).ahead>0);
  if (lesson.step==='rise' && time>8) return [0,-1];
  if (time<1) return [1,1];
  if (time<2) return [0,1];
  if (time<3) return [0,-1];
  return f ? [Math.sign(from(body,f).side)*(Math.abs(from(body,f).side)>.4),Math.sign(from(body,f).down)*(Math.abs(from(body,f).down)>.4)] : [0,0];
};

test('someone who does what is shown learns all four, with a tick for each, well before oxygen is low', () => {
  for (const slow of [.2,.9,3,8]) {
    const {over,seen,breaths,ticks,lowest} = dive(learner(slow));
    assert.ok(over<65,slow+' took '+over);
    assert.deepEqual(did4(seen),steps);
    assert.equal(seen.filter(s=>s==='done').length,4,'slow '+slow);
    for (const s of steps) assert.ok(ticks[s]>=teaching.praise-.02,s+' '+ticks[s]);
    assert.ok(breaths>0 && lowest>lowAir);
  }
});

test('each picture stays long enough to read and to see its movement twice, however soon the player does it', () => {
  for (const how of ['keys','drag','tilt']) for (const slow of [0,.3]) {
    const {shown,pictures} = dive(learner(slow),{how});
    for (const s of steps) {
      const reads = words[s][how].split(' ').length/teaching.rate, moves = 2*teaching.cycle[s];
      assert.ok(least(s,how)>=Math.max(reads,moves));
      // Coming up is quick here and a breath hides the picture, so the rest of its time is with the tick.
      assert.ok((s==='rise' ? pictures : shown)[s]>=least(s,how)-.02,s+' '+shown[s]);
    }
  }
});

test('only starting to do it isn’t enough', () => {
  // A quick press every second never adds up in time for a tick to come early.
  const {shown} = dive(({lesson,time})=>lesson.step==='turn' && lesson.help ? [Number(time%1<.12),0] : [0,0],{seconds:30});
  assert.ok(shown.turn>9,'it stayed '+shown.turn);
  // Nor does a knock before the picture.
  const {lesson} = dive(({time})=>[Number(time>.5 && time<.8),0],{seconds:4});
  assert.ok(lesson.help && lesson.step==='turn');
});

test('someone who does nothing gets every picture, is never stuck, isn’t told they did it, and still has oxygen', () => {
  const {over,shown,seen,left,lesson,lowest} = dive(()=>[0,0],{seconds:120});
  assert.ok(over<=65,'took '+over);
  assert.deepEqual(Object.keys(shown).filter(s=>s!=='fish'),['turn','dive','rise']);
  assert.ok(seen.filter(s=>s==='done').length<=1); // A fish can swim into the way.
  assert.ok(left>lowAir+5 && lowest===left && !lesson.steered);
});

test('going the wrong way brings help at once, and coming up by mistake isn’t learning to', () => {
  let first;
  dive(({lesson,time})=>{
    if (lesson.step==='turn') return [1,0];
    if (lesson.wrong) first ??= time;
    return [0,lesson.step==='dive' ? -1 : 0];
  },{seconds:20,start:[{depth:3}]});
  assert.ok(first<6,'at '+first);
  const {seen} = dive(({lesson,time})=>lesson.step==='dive' && time<14 ? [0,-1] : {turn:[1,0],dive:[0,1],fish:[0,0],rise:[0,-1]}[lesson.step] ?? [0,0]);
  assert.deepEqual(did4(seen),steps);
  const {lesson} = dive(({lesson})=>({turn:[1,0],dive:[0,1],fish:[0,0],rise:[0,1]})[lesson.step] ?? [0,0],{seconds:60});
  assert.ok(lesson.helped);
});

test('someone who can already play sees no pictures', () => {
  const {lesson,over} = dive(able,{seconds:40});
  assert.equal(lesson.helped,false);
  assert.ok(over<15,'took '+over);
});

test('someone who can play but starts late sees one picture for its shortest time, and no more', () => {
  const {shown,over} = dive(({time,lesson})=>time<2.6 ? [0,0] : lesson.on ? [Math.sin(time*2)>0 ? 1 : -1,time%2.4<1.4 ? 1 : -1] : [0,0],{seconds:60,start:[{z:-300}]});
  assert.deepEqual(Object.keys(shown),['turn']);
  assert.ok(over<12,'took '+over);
});

test('low oxygen hides the lesson, and it carries on after the breath', () => {
  let hushed = false;
  const {over,seen} = dive(({lesson,air})=>{
    if (air.warning) hushed ||= !lesson.help;
    return air.warning ? [0,-1] : [0,0];
  },{low:20,seconds:130});
  assert.ok(hushed && over && did4(seen).length);
});

test('there is always a fish to catch, wherever the player has turned', () => {
  for (let heading=0; heading<6.2; heading+=.5) {
    const {seen} = dive(learner(),{start:[{heading,yaw:heading}]});
    assert.equal(seen.filter(s=>s==='done').length,4,'heading '+heading);
  }
});

test('skipping ends it at once, and it brings nothing more', () => {
  const {lesson,shown} = dive(({lesson,time})=>{
    if (time>4 && lesson.on) lesson.skip();
    return [0,0];
  },{seconds:12});
  assert.ok(!lesson.on && !lesson.help && !lesson.treats.length);
  assert.deepEqual(Object.keys(shown),['turn']);
});

test('someone who left partway carries on from there', () => {
  const {seen} = dive(learner(),{given:{from:2}});
  assert.deepEqual(did4(seen),['fish','rise']);
  assert.ok(!new Lesson({from:finished}).on);
});

test('a picture starts its time again after a pause, but not once the player has done it', () => {
  let paused, back;
  const {shown} = dive(learner(.2),{each:({lesson,time})=>{
    if (!paused && lesson.step==='dive' && lesson.help) back ??= time+3;
    if (!paused && time>back) { paused = true; lesson.again(); assert.ok(!lesson.help); }
  }});
  assert.ok(paused && shown.dive>=1);
  // It's seen for a while, and then for its whole time again.
  let stopped = false, before = 0;
  const {shown:late} = dive(({lesson,time})=>{
    if (!stopped && time>7) { stopped = true; lesson.again(); }
    if (lesson.help && !stopped) before += step;
    return lesson.step==='turn' && stopped && lesson.help ? [1,0] : [0,0];
  },{seconds:20});
  assert.ok(before>3 && late.turn>=before+least('turn','drag')-.02,'it stayed '+late.turn);
});

test('seeing it again shows every picture, even to someone who can play', () => {
  const {seen,shown} = dive(state=>state.lesson.help ? learnerNow(state) : state.lesson.step==='rise' ? [0,0] : able(state),{given:{all:true}});
  assert.deepEqual(did4(seen),steps);
  for (const s of steps) assert.ok(shown[s]>0,s);
});
const learnerNow = ({lesson})=>({turn:[1,0],dive:[0,1],fish:[0,0],rise:[0,-1]})[lesson.step] ?? [0,0];

test('each way to steer has its own words, none are long, and the start screen and the book use the same ones', () => {
  for (const s of steps) for (const how of ['keys','drag','tilt']) assert.ok(words[s][how].split(' ').length<=7);
  for (const s of ['turn','dive','rise']) assert.equal(new Set(Object.values(words[s])).size,3);
  for (const s of steps) assert.ok(did[s].split(' ').length<=4);
  const html = readFileSync(new URL('../../turtle-tide.html',import.meta.url),'utf8').match(/<p id="way".*?<\/p>/s)[0];
  for (const text of [html,steers.drag[1]]) for (const said of [words.turn.drag,words.dive.drag,'pull back to rise']) assert.ok(text.includes(said),said);
  // Coming up is asked for in time, even if every step before it ran out.
  const {wait,most,again,rest}=teaching;
  assert.ok(wait+Object.values(most).reduce((a,b)=>a+b)+2*again+order.length*rest<capacity-lowAir);
});

// A phone that tilts is steered by tilting, unless a finger is doing what a picture of dragging asks.
const tilts = ({lesson,across,down})=>lesson.drag && (across || down) ? 'drag' : 'tilt';
const order = ['turn tilt','dive tilt','fish tilt','turn drag','dive drag','rise'];
const pictured = (options={},player=learner()) => {
  const found = [];
  const result = dive(player,{how:tilts,...options,each:state=>{
    const {lesson} = state, now = lesson.step==='rise' ? 'rise' : lesson.step+' '+lesson.way;
    if (lesson.help && found.at(-1)!==now) found.push(now);
    options.each?.(state);
  }});
  return {...result,found};
};

test('a phone that tilts is taught tilting, then dragging, and comes up for air well before oxygen is low', () => {
  for (const slow of [.2,.9,3,5,8]) {
    const {found,seen,over,breaths,lowest} = pictured({},learner(slow));
    assert.deepEqual(found,order,'slow '+slow);
    // Someone very slow to start dragging gets no tick for it, because coming up can't wait.
    assert.equal(seen.filter(s=>s==='done').length,slow<8 ? 6 : 4,'slow '+slow);
    assert.ok(breaths>0 && lowest>lowAir && over<75,slow+' took '+over);
  }
});

test('only one of tilting and dragging is shown at a time, whatever the finger is doing', () => {
  // A thumb that brushes the screen while tilting is taught doesn't change the picture.
  const ways = {false:new Set(),true:new Set()};
  dive(learner(),{how:({lesson})=>lesson.step==='turn' && lesson.help!==lesson.drag ? 'drag' : 'tilt',each:({lesson})=>{
    if (lesson.help && lesson.step!=='rise') ways[lesson.drag].add(lesson.way);
  }});
  assert.deepEqual([[...ways.false],[...ways.true]],[['tilt'],['drag']]);
});

test('tilting doesn’t count while dragging is taught, and it goes on in good time without it', () => {
  const {found,seen,over,left} = pictured({how:'tilt'});
  assert.deepEqual(found,order);
  assert.equal(seen.filter(s=>s==='done').length,4);
  assert.ok(over<75 && left>lowAir,'took '+over);
});

test('someone who tilts nothing still sees every picture, and is asked to come up with oxygen to spare', () => {
  let asked;
  const {found,lowest} = pictured({seconds:120,each:({lesson,time})=>{ if (lesson.step==='rise' && lesson.help) asked ??= time; }},()=>[0,0]);
  assert.deepEqual(found.filter(s=>!s.startsWith('fish')),order.filter(s=>!s.startsWith('fish')));
  assert.ok(asked<capacity-lowAir-12 && lowest>lowAir,'asked at '+asked);
});

test('without tilting there’s no second lesson, and none for someone who has found dragging or can already play', () => {
  for (const how of ['drag','keys']) dive(learner(),{how,each:({lesson})=>assert.ok(!lesson.drag && (!lesson.help || lesson.way===how))});
  // Turns and dives with a finger first, and tilts for the rest.
  const dragger = pictured({how:({lesson})=>lesson.step==='fish' || lesson.step==='rise' ? 'tilt' : lesson.help ? 'drag' : 'tilt'});
  assert.ok(!dragger.found.some(s=>s.endsWith('drag') && !s.startsWith('turn tilt')),String(dragger.found));
  assert.equal(pictured({seconds:40},able).found.length,0);
});

test('seeing it again on a phone that tilts shows all six', () => {
  const {found} = pictured({given:{all:true}},state=>state.lesson.help ? learnerNow(state) : [0,0]);
  assert.deepEqual(found,order);
});

test('skip ends it at any step of either way, and someone who left while dragging sees it after the fish', () => {
  for (const [n] of order.entries()) {
    let count = 0, was = '';
    const {lesson} = pictured({seconds:80,each:({lesson})=>{
      const now = lesson.step+lesson.drag;
      if (lesson.help && now!==was) { was = now; if (count++===n) lesson.skip(); }
    }});
    assert.ok(count===n+1 && !lesson.on && !lesson.drag && !lesson.treats.length,'step '+n);
  }
  // Two steps are saved as done all the while dragging is taught.
  assert.deepEqual(pictured({given:{from:2}}).found,order.slice(2));
  assert.deepEqual(pictured({given:{from:3}}).found,['rise']);
});

test('the title says how to swim first, and then to use a finger', () => {
  const said = new Set();
  pictured({each:({lesson})=>{ if (lesson.help && lesson.step!=='rise') said.add(lesson.way+': '+lesson.title); }});
  assert.deepEqual([...said],['tilt: '+titles.first,'drag: '+titles.next]);
});

test('turning tilting off leaves only pictures of dragging, taught once', () => {
  for (const off of [2,10]) {
    const lesson = new Lesson(), body = swimmer(), seen = [];
    for (let time=0; time<70; time+=step) {
      const tilts = time<off;
      lesson.advance(body,{how:tilts ? 'tilt' : 'drag',tilts,time},step);
      const now = lesson.step+' '+lesson.way+' '+lesson.title;
      if (!tilts && lesson.help && seen.at(-1)!==now) seen.push(now);
    }
    assert.ok(seen.length && seen.every(s=>s.includes(' drag ') && s.endsWith(titles.first)),String(seen));
    assert.equal(new Set(seen).size,seen.length);
    assert.ok(!lesson.on);
  }
});
