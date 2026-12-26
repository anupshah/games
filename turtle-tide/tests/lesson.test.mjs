import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { Air, capacity } from '../air.js';
import { steers } from '../book.js';
import { ease } from '../catching.js';
import { lowAir } from '../heartbeat.js';
import { reading } from '../reading.js';
import { Lesson, longest, steps, teaching, titles, words } from '../lesson.js';
import { advance, deepest, from, plunge, step, swimmer } from '../swim.js';

// Swims a first dive, as main.js does. `player` gets what's on the screen and returns [across, down].
function dive(player,{seconds=70,start=[],low,how='drag',each,reads=true}={}) {
  const lesson = new Lesson(), body = swimmer(), air = new Air(low), seen = [], pictures = [], said = [];
  Object.assign(body,{depth:0},...start);
  let entering = true, over, first, caught = 0, time = 0, was = '';
  for (; time<seconds; time+=step) {
    const [across,down] = player({lesson,body,air,time}), entry = entering ? plunge(body,down) : undefined;
    entering = entry!==undefined;
    advance(body,across,entry ?? ease(body,down,air.warning,step),step);
    if (!entering) air.advance(body.depth ? -body.depth : .062);
    if (!air.level) break;
    const by = typeof how==='function' ? how({lesson,across,down}) : how, quiet = !!air.warning || air.breathing && air.age<1;
    lesson.advance(body,{across,down,breathing:air.breathing,air:air.level,time,how:by,clear:!quiet},step,event=>{
      if (event==='catch') caught++;
      if (event==='end') over = time;
      seen.push(event);
    });
    assert.ok(!(lesson.help && lesson.done) && !(quiet && (lesson.help || lesson.done)),'low oxygen and a breath come first');
    assert.ok(body.depth<=deepest(body)+1e-6);
    if (lesson.help) {
      first ??= time;
      const now = lesson.second+lesson.way;
      if (now!==was) pictures.push({way:lesson.way,second:lesson.second,from:time,shows:[]});
      was = now;
      const last = pictures.at(-1);
      last.to = time;
      if (last.shows.at(-1)!==lesson.step) last.shows.push(lesson.step);
    }
    if (lesson.words && !said.length) said.push({words:lesson.words,time,air:air.level});
    if (lesson.words && reads && time>said[0].time+reading(lesson.words)) lesson.reminded = true;
    each?.({lesson,time,body,air});
  }
  return {lesson,seen,pictures,said,over,first,caught,time};
}
const press = {turn:[1,0],dive:[0,1],rise:[0,-1]};
// Does what the picture shows, a while after it shows it.
function learner(slow=.6) {
  let since = 0, was = '';
  return ({lesson})=>{
    const key = lesson.step+lesson.second+lesson.help;
    since = key===was ? since+step : 0;
    was = key;
    return since<slow || !lesson.help ? [0,0] : press[lesson.step];
  };
}
const nobody = ()=>[0,0];
const tilts = ({lesson,across,down})=>lesson.second && (across || down) ? 'drag' : 'tilt';

test('it starts within two seconds, and is over in about 15 to 20 for someone who touches nothing', () => {
  for (const [how,most] of [['keys',9],['drag',9],['tilt',17]]) {
    const {first,over,pictures,seen,lesson} = dive(nobody,{how});
    assert.ok(first<2,how+' at '+first);
    assert.ok(over<most,how+' took '+over);
    assert.ok(!seen.includes('done') && !lesson.steered);
    // Each picture shows all three before it goes.
    for (const p of pictures) assert.deepEqual(p.shows.slice(0,3),steps);
  }
  assert.ok(longest(2)<=20 && longest(1)<=10);
});

test('it goes on as soon as the player has done all three, with a tick for each', () => {
  for (const [how,most] of [['keys',7],['drag',7],[tilts,12]]) for (const slow of [0,.2,.6]) {
    const {over,seen,pictures} = dive(learner(slow),{how});
    assert.ok(over<most,how+' took '+over);
    assert.equal(seen.filter(s=>s==='done').length,pictures.length);
    for (const p of pictures) assert.ok(p.to-p.from>=teaching.least-2*step,'it stayed '+(p.to-p.from));
  }
  // The order doesn't matter, and it shows only what's left.
  let shown = new Set();
  dive(({lesson,time})=>time<2 ? [0,0] : time<2.6 ? [0,-1] : time<3.2 ? [1,0] : [0,0],{each:({lesson,time})=>{
    if (time>3.3 && lesson.help) shown.add(lesson.step);
  }});
  assert.deepEqual([...shown],['dive']);
});

test('someone who does only some of it gets a little longer, no "You did it!", and is never stuck', () => {
  const {over,seen,lesson} = dive(({lesson})=>lesson.step==='turn' ? [1,0] : [0,0],{how:tilts});
  assert.ok(over>teaching.wait+2*teaching.most && over<=longest(2)+.1,'took '+over);
  assert.ok(!seen.includes('done') && lesson.steered);
});

test('a phone that tilts is shown tilting and then dragging, one at a time, and nobody else sees a second picture', () => {
  const ways = result=>result.pictures.map(p=>p.way);
  assert.deepEqual(ways(dive(learner(),{how:tilts})),['tilt','drag']);
  assert.deepEqual(ways(dive(nobody,{how:'tilt'})),['tilt','drag']);
  for (const how of ['keys','drag']) for (const player of [learner(),nobody]) assert.deepEqual(ways(dive(player,{how})),[how]);
  // A thumb that brushes the screen doesn't change the picture of tilting.
  let brushes = 0;
  assert.deepEqual(ways(dive(nobody,{how:()=>++brushes%5 ? 'tilt' : 'drag',seconds:8})),['tilt']);
  // Someone who does it all with a finger in the first one has found dragging for themselves.
  assert.deepEqual(ways(dive(({time})=>time<1.5 ? [0,0] : press[steps[Math.floor(time)%3]],{how:({across,down})=>across || down ? 'drag' : 'tilt'})),['tilt']);
});

test('tilting doesn’t count for the picture of dragging, and only a firm press counts', () => {
  const {lesson,seen} = dive(({lesson})=>lesson.help ? press[lesson.step] : [0,0],{how:'tilt',each:({lesson})=>{
    if (lesson.second) assert.ok(!steps.some(s=>lesson.has(s)));
  }});
  assert.ok(!lesson.on && seen.filter(s=>s==='done').length===1);
  // As when a phone is held a little off level.
  const {seen:faint} = dive(()=>[.1,-.2],{how:'tilt'});
  assert.ok(!faint.includes('done'));
});

test('skipping ends it at once, in either picture', () => {
  for (const at of [1.5,5,9.5,14]) {
    const {lesson,pictures,over} = dive(({lesson,time})=>{
      if (time>at && lesson.on) lesson.skip();
      return [0,0];
    },{how:'tilt'});
    assert.ok(!lesson.on && !lesson.help && !lesson.done && over===undefined,'at '+at);
    assert.ok(pictures.at(-1).to<=at+2*step && pictures.length===(at<8.6 ? 1 : 2),'at '+at);
  }
});

test('a pause gives time to see the picture again, and keeps the ticks', () => {
  let paused = false;
  const {pictures,over} = dive(({time})=>time>2 && time<2.6 ? [1,0] : [0,0],{each:({lesson,time})=>{
    if (paused || time<6) return;
    paused = true;
    lesson.again();
    assert.ok(!lesson.help && lesson.has('turn'));
  }});
  assert.ok(over>6+teaching.most && over<6+teaching.most+teaching.more+1 && pictures.length===1);
});

test('low oxygen hides it, and it carries on after the breath', () => {
  let hushed = false;
  const {over} = dive(({lesson,air})=>{
    if (air.warning) hushed ||= !lesson.help;
    return air.warning ? [0,-1] : [0,0];
  },{low:12});
  assert.ok(hushed && over);
});

test('a couple of gold fish come just after it, also after skipping, and not for ever', () => {
  for (let heading=0; heading<6.2; heading+=.8) for (const how of ['drag','tilt']) {
    let bait = 0;
    const {caught,lesson} = dive(({lesson,body})=>{
      if (lesson.on) assert.ok(!lesson.treats.length);
      const fish = lesson.treats.find(f=>from(body,f).ahead>0);
      bait = Math.max(bait,lesson.treats.length);
      if (!fish) return [0,0];
      const {side,down} = from(body,fish);
      return [Math.abs(side)>.5 ? Math.sign(side) : 0,Math.abs(down)>.5 ? Math.sign(down) : 0];
    },{start:[{heading,yaw:heading}],how,seconds:35});
    assert.ok(caught>=1 && bait<=teaching.fish && !lesson.treats.length,'heading '+heading);
  }
  const ids = new Set();
  dive(({lesson,time})=>{ if (time>2 && lesson.on) lesson.skip(); return [time>2 ? 1 : 0,0]; },{each:({lesson})=>lesson.treats.forEach(f=>ids.add(f.id))});
  assert.ok(ids.size>0 && ids.size<=teaching.fish*teaching.tries);
});

test('it says once how to come up for air, well before oxygen is low, but not to someone who already has', () => {
  for (const [how,said] of [['keys',words.rise.keys],['drag',words.rise.drag],['tilt',words.rise.tilt]]) {
    const result = dive(nobody,{how});
    assert.equal(result.said[0].words,said);
    assert.ok(result.said[0].air>3*lowAir && result.said[0].air<capacity*.7 && result.said[0].time>result.over+5);
    assert.ok(!result.lesson.words);
  }
  // Trying it out in the first few seconds doesn't count, and a proper breath does.
  assert.equal(dive(learner(),{how:'drag'}).said.length,1);
  assert.equal(dive(({air,time})=>time>17 && air.level<72 ? [0,-1] : [0,0]).said.length,0);
});

test('each way to steer has its own words, none are long, and the start screen and the book use the same ones', () => {
  for (const s of steps) for (const how of ['keys','drag','tilt']) assert.ok(words[s][how].split(' ').length<=7);
  for (const s of steps) assert.equal(new Set(Object.values(words[s])).size,3);
  for (const title of Object.values(titles)) assert.ok(title.split(' ').length<=4);
  // Up dives and down rises.
  assert.match(words.dive.keys,/↑/);
  assert.match(words.rise.keys,/↓/);
  const html = readFileSync(new URL('../../turtle-tide.html',import.meta.url),'utf8').match(/<p id="way".*?<\/p>/s)[0];
  for (const text of [html,steers.drag[1]]) for (const said of [words.turn.drag,words.dive.drag,'pull back to rise']) assert.ok(text.includes(said),said);
});

test('turning tilting off in the middle of it leaves only the picture of dragging, under the first title', () => {
  for (const off of [2,10]) {
    const {pictures,lesson} = dive(nobody,{how:()=>'drag'}), seen = new Set();
    assert.deepEqual([pictures.length,lesson.on],[1,false]);
    const turned = new Lesson(), body = swimmer();
    for (let time=0; time<30; time+=step) {
      const tilts = time<off;
      turned.advance(body,{how:tilts ? 'tilt' : 'drag',tilts,time},step);
      if (!tilts && turned.help) seen.add(turned.way+': '+turned.title);
    }
    assert.deepEqual([...seen],['drag: '+titles.first]);
    assert.ok(!turned.on);
  }
});
