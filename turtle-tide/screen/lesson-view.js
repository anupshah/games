import { did, other, teaching, words } from '../dive/lesson.js';
import { screen } from './screen.js';
import { clamp } from '../turtle/swim.js';

const margin = 10; // Pixels to leave clear on every side.
const wary = .6; // Skip only works once it has been there this long, or a tap that was already on its way would press it.
const slip = 12; // A finger that goes this many pixels is steering, wherever it started.

// The picture is a phone or some keys lying flat, so that pushing forward looks like forward and not like up. Beside it,
// a small turtle does what that makes it do.
const picture = `<div class="flat"><i class="path"></i>${['up','left','down','right'].map((way,i)=>`<kbd class="${way}">${'↑←↓→'[i]}</kbd>`).join('')}<i class="thumb"></i></div>
<svg class="fish" viewBox="0 0 48 48"><path d="M15 24Q27 11 41 24Q27 37 15 24L6 32Q9 24 6 16Z"/><circle cx="33" cy="22" r="2"/></svg>
<svg class="turtle side" viewBox="0 0 64 44"><path class="skin" d="M44 20q4-9 12-7 6 3 3 8-5 5-14 5zM10 24 3 30q5 1 10-2z"/><path class="shell" d="M8 25Q12 8 28 8q15 0 20 16-20 7-40 1z"/><path class="skin fin" d="M36 24Q33 38 22 41q3-8 5-16z"/><circle cx="54" cy="17" r="1.6"/></svg>
<svg class="turtle top" viewBox="0 0 64 64"><path class="skin" d="M26 14q0-11 6-11t6 11zM20 24Q8 20 3 34q9 0 16-3zM44 24q12-4 17 10-9 0-16-3zM22 50l-7 9 11-5zM42 50l7 9-11-5z"/><ellipse class="shell" cx="32" cy="35" rx="15" ry="20"/></svg>
<svg class="tick" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11"/><path d="m6.5 12.5 4 4 7.5-8.5"/></svg>`;
const arrows = {'←':'the left arrow','→':'the right arrow','↑':'the up arrow','↓':'the down arrow'};

// Draws a lesson: its picture and words, with a way to skip it beside them. `hand` has main.js's own functions for a finger on
// the water, so that a drag which starts on the button still steers.
export function lessonView(camera,hand,onSkip) {
  const all = document.createElement('div'), said = document.createElement('div'), sheet = document.createElement('link');
  all.id = 'lesson';
  all.style.visibility = 'hidden';
  all.innerHTML = `<div class="card" aria-hidden="true"><b></b><div class="scene">${picture}</div><p></p><i class="bar"></i></div><button aria-label="Skip the lesson">Skip <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 7 7-7 7m8-14 7 7-7 7"/></svg></button>`;
  said.className = 'said';
  said.setAttribute('role','status');
  const view = {ready:false,failed:false,draw};
  sheet.rel = 'stylesheet';
  sheet.href = new URL('../lesson.css',import.meta.url);
  // Without its styles it would flash up in the wrong place.
  sheet.addEventListener('load',()=>{
    document.querySelector('aside').append(all,said);
    view.ready = true;
  });
  sheet.addEventListener('error',()=>{ view.failed = true; });
  document.head.append(sheet);
  const title = all.querySelector('b'), label = all.querySelector('p'), bar = all.querySelector('.bar'), skip = all.querySelector('button'), bars = document.querySelector('.instruments'), project = screen(camera);
  let alpha = 0, there = 0, text = '', spoken = '', from = null, far = false;

  skip.addEventListener('pointerdown',({pointerId:id,clientX:x,clientY:y,button})=>{
    if (button) return;
    from = [x,y];
    far = false;
    skip.setPointerCapture(id);
  });
  skip.addEventListener('pointermove',({pointerId:id,clientX:x,clientY:y})=>{
    if (!from) return;
    if (!far && Math.hypot(x-from[0],y-from[1])>slip) {
      far = true;
      hand.press(id,...from);
    }
    if (far) hand.slide(id,x,y);
  });
  for (const name of ['pointerup','pointercancel','lostpointercapture']) skip.addEventListener(name,({pointerId:id})=>{
    if (from && far) hand.lift(id);
    from = null;
  });
  skip.addEventListener('click',()=>{ if (!far && there>wary) onSkip(); });
  skip.addEventListener('keydown',()=>{ far = false; });

  function write(wanted) {
    if (wanted!==text) label.innerHTML = (text = wanted).replace(/[←→↑↓]/g,'<kbd>$&</kbd>');
  }
  // A screen reader hears each thing once for each step, however often the picture goes and comes back.
  function say(step,what,words) {
    if (spoken.startsWith(step+' ') && spoken.includes(' '+what)) return;
    spoken = (spoken.startsWith(step+' ') ? spoken : step+' ')+' '+what;
    said.textContent = words.replace(/[←→↑↓]/g,arrow=>arrows[arrow]);
  }

  // Under the turtle on an upright screen, and beside it on a wide one, so the way ahead stays clear.
  function put(body) {
    const {x,y,scale} = project(body.x,body.y,body.z), {offsetWidth:width,offsetHeight:height} = all, upright = innerHeight>innerWidth;
    const left = upright ? x-width/2 : x+.95*scale, top = upright ? y+.52*scale : y-height/2;
    const ceiling = bars.getBoundingClientRect().bottom+margin;
    all.style.translate = clamp(left,margin,innerWidth-width-margin).toFixed(1)+'px '+clamp(top,ceiling,innerHeight-height-margin).toFixed(1)+'px';
  }

  // The lesson says whose picture to show, which isn't always how the turtle is being steered just then.
  function draw(lesson,body,playing,dt) {
    if (!view.ready) return;
    const shows = playing && !!lesson && (lesson.help || lesson.done);
    if (shows) {
      const {step,done,wrong,way:how} = lesson, ask = words[step][how], key = lesson.drag ? step+'-drag' : step;
      all.dataset.step = step;
      all.dataset.how = how;
      all.dataset.done = done;
      all.style.setProperty('--time',teaching.cycle[step]+'s');
      bar.style.scale = lesson.progress.toFixed(3)+' 1';
      if (title.textContent!==lesson.title) title.textContent = lesson.title;
      write(done ? did[step] : (wrong ? '<b>'+other+'</b> ' : '')+ask);
      if (done) say(key,'done',did[step]);
      else if (wrong) say(key,'wrong',other+' '+ask);
      else say(key,'ask',(step==='turn' ? lesson.title+'. ' : '')+ask);
    }
    alpha = playing ? clamp(alpha+(shows ? dt : -dt)/.2,0,1) : 0;
    there = shows ? there+dt : 0;
    all.dataset.on = alpha>0; // So its movement starts from the beginning each time.
    all.style.opacity = alpha.toFixed(2);
    all.style.visibility = alpha ? '' : 'hidden';
    all.inert = !shows;
    if (alpha) put(body);
    if (!playing || !lesson?.on) said.textContent = ''; // Or it's read out again after a pause.
    if (!lesson?.on) spoken = '';
  }
  return view;
}
