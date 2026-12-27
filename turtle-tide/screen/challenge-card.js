import { facts } from './animal-facts.js';
import { asking, things } from '../dive/challenges.js';
import { showButton } from './show-button.js';

const fade = .25; // Seconds to appear or go.
const apart = 6; // Frames between drawing one picture and the next, on the start screen.
const praise = {find:'You found it!', other:'You did it!'};

// The small card with a challenge: a picture, a few words and an arrow to where it is. `portraits` draws the pictures. `show`
// is called by "Show me", for something that's hard to find.
export function challengeCard(portraits,show) {
  const element = document.getElementById('challenge'), canvas = element.querySelector('canvas'), label = element.querySelector('.words'), more = showButton(document.getElementById('seek'),show);
  const arrow = element.querySelector('.way'), number = element.querySelector('b'), said = document.getElementById('wanted');
  const pictures = new Map(), waiting = Object.keys(things).filter(kind=>kind!=='sand');
  let alpha = 0, frames = 0, showing = null, told = '';

  // They're drawn ahead of time, because the first picture of some animals takes long enough to see in a dive.
  function picture(kind) {
    if (kind==='sand') return null;
    if (!pictures.has(kind)) {
      const small = document.createElement('canvas');
      [small.width,small.height] = [180,120];
      try { portraits.draw(small,kind); } catch (error) { console.error(error); } // The words matter more than the picture.
      pictures.set(kind,small);
    }
    return pictures.get(kind);
  }
  // Only as it's asked and as it's done, and not each time the turtle turns.
  function say(key,text='') {
    if (key===told) return;
    told = key;
    said.textContent = text;
  }

  // `way` is where it is, from challenges.js, and `idle` is true on the start screen. `shows` and `looking` are as for the box in what-box.js.
  return {draw({now,done,age,shown},way,dt,idle,shows,looking) {
    if (idle && waiting.length && ++frames%apart===0) picture(waiting.shift());
    alpha = Math.min(1,Math.max(0,alpha+(shown ? dt : -dt)/fade));
    if (!now) say('');
    if (!alpha && !shown) {
      if (!element.hidden) element.hidden = true;
      more(false);
      return;
    }
    element.hidden = false;
    element.style.opacity = alpha.toFixed(2);
    more(!!now && !now.breathe && shown && shows,looking,facts[now?.kind]?.called);
    if (!now) return;
    if (showing!==now) {
      showing = now;
      element.dataset.kind = now.kind;
      const image = picture(now.kind), paper = canvas.getContext('2d');
      paper.clearRect(0,0,canvas.width,canvas.height);
      if (image) paper.drawImage(image,0,0);
    }
    const words = done ? praise[now.words.startsWith('Find') ? 'find' : 'other'] : now.breathe ? 'Come up for air' : now.words;
    if (label.textContent!==words) label.textContent = words;
    const count = done ? '+'+asking.fish+' fish' : now.left ? String(now.left) : '';
    if (number.textContent!==count) number.textContent = count;
    element.dataset.done = done;
    element.dataset.short = !done && !now.breathe && age>(now.travel ? asking.travelReads : asking.reads);
    element.dataset.arrow = way!==null;
    if (way!==null) arrow.style.rotate = way.toFixed(3)+'rad';
    say(now.kind+done+!!now.breathe,done ? words+' '+asking.fish+' more fish.' : words+'.'+(way===null ? '' : ' It’s '+(Math.abs(way)<.5 ? 'ahead' : way<0 ? 'to the left' : 'to the right')+'.'));
  }};
}
