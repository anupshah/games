import assert from 'node:assert/strict';
import test from 'node:test';
import { Air } from '../air.js';
import { ease } from '../catching.js';
import { Shoal } from '../fish.js';
import { Lesson, lessons, steps, teaching, words } from '../lesson.js';
import { advance, deepest, from, plunge, step, swimmer } from '../swim.js';

// Swims a first dive with a lesson, as main.js does. `player` gets what's on the screen and returns [across, down].
function dive(way,player,{seconds=80,start=[],low}={}) {
  const lesson = new Lesson(way), body = swimmer(), air = new Air(low), shoal = new Shoal(), seen = [], shown = [];
  Object.assign(body,{depth:0},...start);
  let entering = true, caught = 0, over, breaths = 0, time = 0;
  for (; time<seconds && over===undefined; time+=step) {
    const [across,down] = player({lesson,body,air,time}), entry = entering ? plunge(body,down) : undefined;
    entering = entry!==undefined;
    advance(body,across,entry ?? ease(body,down,air.warning,step),step);
    const was = air.breathing;
    if (!entering) air.advance(body.depth ? -body.depth : .062);
    if (air.breathing && !was) breaths++;
    let fish = caught;
    caught = 0;
    shoal.advance(body,time,()=>{ caught++; });
    const before = lesson.step;
    lesson.advance(body,{across,down,entering,caught:fish,breathing:air.breathing,time,clear:!air.warning && !(air.breathing && air.age<1)},step,(event,p)=>{
      if (event==='catch') caught++;
      if (event==='end') over = time;
      seen.push(event);
    });
    if (lesson.step!==before) seen.push(before);
    if (lesson.help && shown.at(-1)!==lesson.step) shown.push(lesson.step);
    assert.ok(!(air.warning && (lesson.help || lesson.ring)),'low oxygen comes first');
    if (lesson.friend) assert.ok(lesson.friend.depth<=deepest(lesson.friend)+1e-6 && Object.values(lesson.friend).every(Number.isFinite));
    assert.ok(body.depth<=deepest(body)+1e-6);
  }
  return {lesson,body,air,seen,shown,over,breaths,time};
}

// Does what's asked, about a second after it's shown, and lets go in between.
function learner(way) {
  let since = 0, was = '', still = 0;
  return ({lesson,body})=>{
    const key = lesson.step+(way==='show' ? lesson.help : '');
    since = key===was ? since+step : 0;
    was = key;
    if (since<.9 || way==='show' && !lesson.help) return [0,0];
    const aim = lesson.ring ?? (lesson.step==='fish' ? lesson.treats.find(f=>from(body,f).ahead>0) : null);
    if (aim) {
      const {side,down} = from(body,aim);
      return [Math.abs(side)>.5 ? Math.sign(side) : 0,Math.abs(down)>.5 ? Math.sign(down) : 0];
    }
    return {turn:[1,0],dive:[0,1],fish:[0,0],rise:[0,-1]}[lesson.step] ?? [0,0];
  };
}
const ways = Object.values(lessons);

test('someone who does what is shown learns all four within a minute', () => {
  for (const way of ways) {
    const {over,seen,breaths} = dive(way,learner(way));
    assert.ok(over<60,way+' took '+over);
    assert.deepEqual(seen.filter(s=>steps.includes(s)),steps);
    assert.ok(breaths>0);
  }
});

test('someone who does nothing gets help with every step and is never stuck', () => {
  for (const way of ways) {
    const {over,shown} = dive(way,()=>[0,0],{seconds:120});
    assert.ok(over<=4*(teaching.enough+teaching.rest)+3,way+' took '+over);
    assert.deepEqual(shown.filter(s=>s!=='fish'),['turn','dive','rise']);
  }
});

test('going the wrong way brings help at once', () => {
  for (const way of ways) {
    let first;
    dive(way,({lesson,time})=>{
      if (lesson.step==='turn') return [1,0];
      if (lesson.step==='dive' && lesson.wrong) first ??= time;
      return [0,lesson.step==='dive' ? -1 : 0];
    },{seconds:20,start:[{depth:3}]});
    assert.ok(first<12,way+' '+first);
  }
  // Coming up by mistake isn't learning to come up.
  const {seen} = dive('show',({lesson,time,body})=>lesson.step==='dive' && time<8 ? [0,-1] : lesson.step==='rise' ? [0,-1] : learned[lesson.step]?.(body) ?? [0,0]);
  assert.deepEqual(seen.filter(s=>steps.includes(s)),steps);
  // The same for the way up.
  const {lesson} = dive('show',({lesson,body})=>lesson.step==='rise' ? [0,1] : learned[lesson.step](body),{seconds:40});
  assert.ok(lesson.helped);
});
const learned = {turn:()=>[1,0],dive:()=>[0,1],fish:()=>[0,0]};

test('someone who can already play sees no pictures', () => {
  // Turns, dives and climbs about, as anyone does who follows the fish.
  for (const way of ways) {
    const {lesson,over} = dive(way,({time,body,lesson})=>{
      const f = lesson.treats.find(f=>from(body,f).ahead>0);
      if (lesson.step==='rise' && time>8) return [0,-1];
      if (time<1) return [1,1];
      if (time<2) return [0,1];
      if (time<3) return [0,-1];
      return f ? [Math.sign(from(body,f).side)*(Math.abs(from(body,f).side)>.4),Math.sign(from(body,f).down)*(Math.abs(from(body,f).down)>.4)] : [0,0];
    },{seconds:40});
    assert.equal(lesson.helped,false,way);
    assert.ok(over<(way==='show' ? 15 : 40),way+' '+over);
  }
});

test('low oxygen hides the lesson, and it carries on after the breath', () => {
  for (const way of ways) {
    let hushed = false;
    const {over} = dive(way,({lesson,air})=>{
      if (air.warning) hushed ||= !lesson.help;
      return air.warning ? [0,-1] : [0,0];
    },{low:20,seconds:130});
    assert.ok(hushed && over,way);
  }
});

test('there is always a fish to catch, wherever the player has turned', () => {
  for (let heading=0; heading<6.2; heading+=.5) {
    const {seen} = dive('show',learner('show'),{start:[{heading,yaw:heading}],seconds:90});
    assert.ok(seen.includes('fish'),'heading '+heading);
  }
});

test('each way to steer has its own words, and none are long', () => {
  for (const step of steps) for (const how of ['keys','drag','tilt']) assert.ok(words[step][how].split(' ').length<=7);
  for (const step of ['turn','dive','rise']) assert.equal(new Set(Object.values(words[step])).size,3);
});
