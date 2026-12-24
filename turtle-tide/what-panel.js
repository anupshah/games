import { facts, order, phrases } from './animal-facts.js';

const wary = 450; // Milliseconds before a tap counts, so the one that opened the panel can't also press what's under it.

// The panel with a few words about one animal, and the list of the animals met. `portraits` draws them, and `known` has
// the kinds that the player has met.
export function whatPanel(portraits,known) {
  const one = document.getElementById('animal'), all = document.getElementById('animals'), list = all.querySelector('ul');
  const title = one.querySelector('h2'), picture = one.querySelector('canvas'), photo = one.querySelector('img'), credit = one.querySelector('figcaption');
  const says = one.querySelector('.says'), more = one.querySelector('a'), about = one.querySelector('small'), back = one.querySelector('button');
  const count = all.querySelector('p'), leave = all.querySelector('button'), pictures = new Map();
  let opened = 0, after, diving = false, turn = 0;

  for (const dialog of [one,all]) {
    dialog.addEventListener('click',event=>{
      if (performance.now()-opened>=wary) return;
      event.preventDefault();
      event.stopPropagation();
    },true);
    // Holding Enter down to open it mustn't close it again.
    dialog.addEventListener('keydown',event=>{ if (event.repeat && ['Enter',' '].includes(event.key)) event.preventDefault(); },true);
  }
  back.addEventListener('click',()=>one.close());
  leave.addEventListener('click',()=>all.close());
  one.addEventListener('close',()=>{
    const then = after;
    after = null;
    then?.();
  });
  function online() {
    about.textContent = navigator.onLine===false ? phrases.offline : diving ? phrases.paused : phrases.link;
  }
  for (const name of ['online','offline']) window.addEventListener(name,online);

  function draw(canvas,kind) {
    try { portraits.draw(canvas,kind); } catch (error) { console.error(error); } // The words matter more than the picture.
  }
  // `then` is called once it closes. `dive` is true in the middle of a dive.
  function show(kind,{dive=false,then}={}) {
    const {name,says:words,link,photo:real} = facts[kind];
    after = then;
    diving = dive;
    title.textContent = name;
    says.replaceChildren(...words.map(([text])=>{
      const p = document.createElement('p');
      p.textContent = text;
      return p;
    }));
    more.href = 'https://en.wikipedia.org/wiki/'+link;
    more.textContent = phrases.more;
    back.textContent = dive ? phrases.swim : phrases.back;
    picture.hidden = !!real;
    photo.hidden = credit.hidden = !real;
    if (real) {
      photo.src = new URL(real.file,import.meta.url);
      photo.alt = real.alt;
      credit.textContent = real.credit;
    } else picture.setAttribute('aria-label',phrases.drawn(name));
    online();
    one.dataset.kind = kind;
    opened = performance.now();
    one.showModal();
    one.scrollTop = 0;
    back.focus({preventScroll:true});
    // After the panel shows, because the first picture of some animals takes a moment.
    if (!real) {
      picture.getContext('2d').clearRect(0,0,picture.width,picture.height);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{ if (one.open && one.dataset.kind===kind) draw(picture,kind); }));
    }
  }

  function choose() {
    const met = order.filter(kind=>kind in known), {length} = order, left = length-met.length, mine = ++turn;
    count.textContent = phrases.met(met.length,length);
    const waiting = [];
    list.replaceChildren(...met.map(kind=>{
      const item = document.createElement('li'), button = document.createElement('button'), name = document.createElement('span');
      let small = pictures.get(kind);
      if (!small) {
        small = document.createElement('canvas');
        [small.width,small.height] = [240,160];
        small.setAttribute('aria-hidden',true);
        waiting.push([small,kind]);
      }
      name.textContent = facts[kind].name;
      button.append(small,name);
      button.addEventListener('click',()=>show(kind));
      item.append(button);
      return item;
    }),...left ? [Object.assign(document.createElement('li'),{className:'left',textContent:phrases.left(left)})] : []);
    opened = performance.now();
    all.showModal();
    list.scrollTop = 0;
    leave.focus({preventScroll:true});
    // One for each frame, so the list never holds up a touch.
    (function next() {
      requestAnimationFrame(()=>{
        const [canvas,kind] = waiting.shift() ?? [];
        if (!canvas || !all.open || mine!==turn) return;
        draw(canvas,kind);
        pictures.set(kind,canvas);
        next();
      });
    })();
  }

  return {
    show, choose,
    get open() { return one.open || all.open; },
    // Something else has taken over the screen.
    hide() {
      after = null;
      for (const dialog of [one,all]) if (dialog.open) dialog.close();
    }
  };
}
