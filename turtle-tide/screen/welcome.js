import { drawMap } from './map.js';

// What a new player sees once, before their first dive: three pictures, with a few words each. Skip is always there.
export const pages = [
  {name:'explore', title:'Explore the sea!', says:'Meet sea animals and take on challenges.', also:['Eat fish for energy','Come up for air']},
  {name:'map', title:'Pause to see your map', says:'It shows the places you’ve found.'},
  {name:'book', title:'Your ocean book', says:'Every animal you meet goes in it. Tap each one to learn more about it.'}
];
export const buttons = {next:'Next', last:'Swim!', skip:'Skip'};
export const wary = 400; // Milliseconds before a tap counts, so a double tap doesn't miss a page.
// Who's in the first picture, from the back to the front, and what the page of the book has in it. The last few are still to find.
const crowd = ['humpback','dolphin','clown','octopus','turtle'], tiles = ['turtle','clown','dolphin','octopus','whaleshark','lionfish'], met = 4;

// `portraits` draws the animals, and `map` is a map to show, as drawMap takes it.
export function welcome(portraits,map) {
  const box = document.getElementById('hello'), part = name=>box.querySelector(name);
  const title = part('h2'), says = part('.says'), also = part('.also'), next = part('.go'), skip = part('.skip'), count = part('.said'), dots = [...box.querySelectorAll('.dots i')];
  const sea = part('.explore'), chart = part('.map'), book = part('.book'), waiting = [];
  let at = 0, since = 0, after = null, drawn = false;

  function picture(kind,parent,size) {
    const canvas = document.createElement('canvas');
    [canvas.width,canvas.height] = size;
    canvas.dataset.kind = kind;
    parent.append(canvas);
    waiting.push(canvas);
    return canvas;
  }
  // One for each frame, because the first picture of some animals takes a moment. The turtle comes first.
  function draw() {
    const canvas = waiting.shift();
    if (!canvas) return;
    try { portraits.draw(canvas,canvas.dataset.kind); } catch (error) { console.error(error); } // The words matter more than the picture.
    canvas.dataset.drawn = true;
    requestAnimationFrame(draw);
  }
  function fill() {
    drawn = true;
    for (const kind of crowd) picture(kind,sea,kind==='turtle' ? [600,400] : [390,260]);
    waiting.reverse();
    tiles.forEach((kind,i)=>{
      const tile = document.createElement('span');
      book.append(tile);
      picture(kind,tile,[240,160]);
      tile.dataset.met = i<met;
    });
    requestAnimationFrame(()=>requestAnimationFrame(draw));
  }

  function turn(to) {
    const page = pages[at = to], last = at===pages.length-1;
    since = performance.now();
    box.dataset.page = page.name;
    count.textContent = at+1+' of '+pages.length+'. ';
    title.textContent = page.title;
    says.textContent = page.says;
    also.hidden = !page.also;
    next.firstChild.textContent = last ? buttons.last : buttons.next;
    dots.forEach((dot,i)=>{ dot.dataset.on = i===at; });
    if (page.name==='map' && box.open) drawMap(chart,map);
  }
  // This runs inside the tap, because an iPhone only asks about tilting straight after one.
  function leave() {
    const then = after;
    hide();
    then?.();
  }
  function hide() {
    after = null;
    if (box.open) box.close();
  }
  const ready = ()=>performance.now()-since>=wary;

  next.addEventListener('click',()=>{
    if (!ready()) return;
    if (at===pages.length-1) leave();
    else turn(at+1);
  });
  skip.addEventListener('click',()=>{ if (ready()) leave(); });
  box.addEventListener('cancel',event=>{
    event.preventDefault();
    leave();
  });
  box.addEventListener('keydown',event=>{
    // Holding Enter mustn't go through every page.
    if (event.repeat && ['Enter',' '].includes(event.key)) event.preventDefault();
    const to = at+({ArrowRight:1,ArrowLeft:-1}[event.key] ?? 0);
    if (to!==at && !event.repeat && pages[to]) turn(to);
  });
  // The phone was turned round.
  window.addEventListener('resize',()=>{ if (box.open && pages[at].name==='map') drawMap(chart,map); });

  return {
    get open() { return box.open; },
    // `then` is called once it's been read or skipped.
    show(then) {
      after = then;
      turn(0);
      box.showModal();
      next.focus({preventScroll:true});
      if (!drawn) fill();
    },
    // Something else has taken over the screen.
    hide
  };
}
