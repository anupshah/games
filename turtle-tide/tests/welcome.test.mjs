import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { finished } from '../dive/lesson.js';
import { preferences } from '../dive/preferences.js';
import { buttons, pages, wary, welcome } from '../screen/welcome.js';

// Just enough of a page for the welcome's own box.
function page() {
  const parts = new Map(), drawn = [];
  let now = 0;
  const element = ()=>({dataset:{},events:{},children:[],firstChild:{},clientWidth:400,clientHeight:220,addEventListener(name,run) { this.events[name] = run; }, append(e) { this.children.push(e); }, setAttribute() {}, focus() { this.focused = true; }, querySelector:element});
  const part = name=>parts.get(name) ?? parts.set(name,element()).get(name), dots = [element(),element(),element()];
  const box = Object.assign(element(),{open:false,querySelector:part,querySelectorAll:()=>dots,showModal() { this.open = true; },close() { this.open = false; }});
  Object.assign(globalThis,{document:{getElementById:()=>box,createElement:element},window:{addEventListener() {}},requestAnimationFrame:run=>run()});
  Object.defineProperty(globalThis,'performance',{configurable:true,value:{now:()=>now}});
  const hello = welcome({draw:(canvas,kind)=>drawn.push(kind)},{view:()=>({width:200,height:150,words:'',size:1,sand:20,spots:[],turtle:{x:100,y:60,turn:0}}),draw() { drawn.push('map'); }});
  const click = name=>part(name).events.click();
  return {box,part,hello,drawn,dots,click,wait:(ms=wary)=>{ now += ms; },key:(key,repeat=false)=>{
    let stopped = false;
    box.events.keydown({key,repeat,preventDefault() { stopped = true; }});
    return stopped;
  }};
}

test('there are three pictures at most, and all their words take under 20 seconds', () => {
  assert.ok(pages.length<=3);
  const said = pages.flatMap(p=>[p.title,p.says,...p.also ?? []]).join(' ').split(' ');
  assert.ok(said.length/2.6<=20,said.length+' words');
  for (const p of pages) assert.ok(p.title.split(' ').length<=5 && p.says.split('. ').every(s=>s.split(' ').length<=8));
  const html = readFileSync(new URL('../../turtle-tide.html',import.meta.url),'utf8').match(/<dialog id="hello".*?<\/dialog>/s)[0];
  for (const words of pages[0].also) assert.ok(html.includes(words),words);
  // The buttons in the pictures are the real ones.
  const whole = readFileSync(new URL('../../turtle-tide.html',import.meta.url),'utf8');
  for (const id of ['pause','book']) {
    const [,icon] = whole.match(new RegExp(`<button id="${id}"[^]*?<path d="([^"]+)"`));
    assert.ok(html.includes(icon),id);
  }
});

test('Next goes through each picture, and the last one starts the dive once', () => {
  const {box,part,hello,drawn,dots,click,wait} = page();
  let started = 0;
  hello.show(()=>started++);
  assert.ok(hello.open && part('.go').focused);
  for (const [i,p] of pages.entries()) {
    assert.deepEqual([box.dataset.page,part('h2').textContent,part('.says').textContent,part('.also').hidden],[p.name,p.title,p.says,!p.also]);
    assert.deepEqual(dots.map(d=>d.dataset.on),pages.map((_,n)=>n===i));
    assert.equal(part('.go').firstChild.textContent,i===pages.length-1 ? buttons.last : buttons.next);
    assert.equal(started,0);
    wait();
    click('.go');
  }
  assert.ok(started===1 && !hello.open && drawn.includes('map') && drawn[0]==='turtle');
});

test('a double tap or a held key doesn’t miss a picture', () => {
  const {box,hello,click,wait,key} = page();
  let started = 0;
  hello.show(()=>started++);
  click('.go');
  click('.skip');
  assert.ok(box.dataset.page==='explore' && !started);
  wait();
  click('.go');
  click('.go');
  assert.equal(box.dataset.page,'map');
  assert.ok(key('Enter',true) && !key('Enter'));
  key('ArrowRight');
  assert.equal(box.dataset.page,'book');
  key('ArrowRight');
  key('ArrowLeft');
  assert.ok(box.dataset.page==='map' && !started);
});

test('Skip and Escape both start the dive from any picture, and being closed by something else doesn’t', () => {
  for (let n=0; n<pages.length; n++) for (const way of ['skip','cancel']) {
    const {box,hello,click,wait} = page();
    let started = 0;
    hello.show(()=>started++);
    for (let i=0; i<n; i++) { wait(); click('.go'); }
    wait();
    way==='skip' ? click('.skip') : box.events.cancel({preventDefault() {}});
    assert.ok(started===1 && !hello.open,way+' at '+n);
  }
  const {hello} = page();
  hello.show(()=>assert.fail('it started'));
  hello.hide();
  assert.ok(!hello.open);
});

test('only someone new gets the welcome, and it’s remembered', () => {
  const store = saved=>{
    const data = new Map(Object.entries(saved));
    return {data,getItem:k=>data.get(k) ?? null,setItem:(k,v)=>data.set(k,v)};
  };
  const values = (saved,open)=>preferences(()=>store(saved),open).values;
  assert.deepEqual([values({}).welcomed,values({}).learnt],[0,0]);
  assert.equal(values({turtleTideLearnt:'0',turtleTideWelcomed:'1'}).welcomed,1);
  // Someone who has finished the older lesson, or was partway through it.
  assert.deepEqual([values({turtleTideLearnt:'4'}).learnt,values({turtleTideLearnt:'4'}).welcomed],[finished,1]);
  for (const n of ['1','2','3']) assert.deepEqual([values({turtleTideLearnt:n}).learnt,values({turtleTideLearnt:n}).welcomed],[Number(n),1]);
  for (const old of [{turtleTideBest:'3'},{turtleTideLearnt:'0',turtleTidePractice:'2'},{turtleTideDives:'[4]'}]) assert.equal(values(old).welcomed,1,JSON.stringify(old));
  assert.equal(values({turtleTideLearnt:'0'},5).welcomed,1);
  const saved = store({}), {values:mine,remember} = preferences(()=>saved), watchers = {};
  remember({watch:(name,run)=>{ watchers[name] = run; run(mine[name]); }});
  watchers.welcomed(1);
  assert.equal(saved.data.get('turtleTideWelcomed'),'1');
});
