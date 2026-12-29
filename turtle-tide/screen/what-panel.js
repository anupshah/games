import { phrases } from './animal-facts.js';
import { owned, shells, words as prizes } from '../turtle/shells.js';
import { all as everything, clues, entries, filled, goal, goals, homes, little, pages, words } from './book.js';
import { page } from './next-goal.js';

const wary = 450; // Milliseconds before a tap counts, so the one that opened the panel can't also press what's under it.

// The panel with a few words about one animal, and the ocean book. `portraits` draws them, `known` has the kinds that the
// player has met, and `places` gives the ids of the places on the map. `wardrobe` has the shell that's `worn`, how many `prizes` have
// been given, a way to `wear` another, whether the parade has been seen (`paraded`) and a way to have the `parade` again.
export function whatPanel(portraits,known,places=()=>[],wardrobe) {
  const one = document.getElementById('animal'), all = document.getElementById('animals'), book = all.querySelector('.pages');
  const start = all.querySelector('.intro'), found = all.querySelector('.found');
  const title = one.querySelector('h2'), picture = one.querySelector('canvas'), photo = one.querySelector('img'), credit = one.querySelector('figcaption');
  const lines = one.querySelector('.says'), place = one.querySelector('.where'), more = one.querySelector('a'), about = one.querySelector('small'), back = one.querySelector('.go'), way = one.querySelector('.seek'), peek = one.querySelector('.peek');
  const count = all.querySelector('p'), track = all.querySelector('.goal'), leave = all.querySelector('button'), pictures = new Map();
  let opened = 0, after, looker, leaving, was, diving = false, turn = 0;

  for (const dialog of [one,all]) {
    dialog.addEventListener('click',event=>{
      if (performance.now()-opened>=wary) return;
      event.preventDefault();
      event.stopPropagation();
    },true);
    // Holding Enter down to open it mustn't close it again.
    dialog.addEventListener('keydown',event=>{ if (event.repeat && ['Enter',' '].includes(event.key)) event.preventDefault(); },true);
  }
  // How big the panel was, because it has no size once it's closed.
  function measure() { was = {width:one.offsetWidth,height:one.offsetHeight,picture:picture.hidden ? photo : picture}; }
  back.addEventListener('click',()=>{
    measure();
    one.close();
  });
  one.addEventListener('cancel',measure);
  // The dive goes on, and then the camera goes to look.
  peek.addEventListener('click',()=>{
    looker?.();
    measure();
    one.close();
  });
  // The book closes too, and the dive goes on towards it.
  way.addEventListener('click',()=>{
    measure();
    after = null;
    const kind = one.dataset.kind, stop = wardrobe.seeking===kind;
    one.close();
    wardrobe.seek(stop ? '' : kind);
    all.close();
  });
  leave.addEventListener('click',()=>all.close());
  one.addEventListener('close',()=>{
    const then = after;
    after = null;
    then?.(was);
  });
  all.addEventListener('close',()=>{
    const then = leaving;
    leaving = null;
    then?.();
  });
  function online() {
    about.textContent = navigator.onLine===false ? phrases.offline : diving ? phrases.paused : phrases.link;
  }
  for (const name of ['online','offline']) window.addEventListener(name,online);

  function draw(canvas,kind,own,shell) {
    try { own ? own(canvas) : portraits.draw(canvas,kind,shell); } catch (error) { console.error(error); } // The words matter more than the picture.
  }
  // `then` is called once it closes, with how big it was. `dive` is true in the middle of a dive. A `shadow` has a clue, and never says what it is.
  // `own` has the words and the picture for something that isn't in the ocean book, and `look` is given if the camera can go to see it.
  function show(kind,{dive=false,then,shadow=false,own,look}={}) {
    const [home,clue] = clues[kind] ?? [], [where,icon] = homes[home] ?? [], entry = own ?? entries[kind], {link} = entry;
    const name = shadow ? words.shadow : entry.name, says = shadow ? [[clue]] : entry.says, real = shadow ? null : entry.photo;
    after = then;
    diving = dive;
    title.textContent = name;
    lines.replaceChildren(...says.map(([text])=>{
      const p = document.createElement('p');
      p.textContent = text;
      return p;
    }));
    place.hidden = !shadow;
    place.innerHTML = shadow ? '<svg viewBox="0 0 24 24" aria-hidden="true">'+icon+'</svg> '+where : '';
    more.parentElement.hidden = shadow || !link;
    more.href = 'https://en.wikipedia.org/wiki/'+link;
    more.textContent = phrases.more;
    back.textContent = dive ? phrases.swim : phrases.back;
    way.hidden = !shadow || !wardrobe?.seekable;
    looker = look;
    peek.hidden = !look;
    peek.textContent = words.peek;
    way.textContent = wardrobe?.seeking===kind ? words.unseek : words.seek;
    picture.hidden = !!real;
    photo.hidden = credit.hidden = !real;
    if (real) {
      photo.src = new URL('../'+real.file,import.meta.url);
      photo.alt = real.alt;
      credit.textContent = real.credit;
    } else picture.setAttribute('aria-label',shadow ? words.picture : phrases.drawn(name));
    online();
    one.dataset.kind = kind;
    one.dataset.shadow = shadow;
    opened = performance.now();
    one.showModal();
    one.scrollTop = 0;
    back.focus({preventScroll:true});
    // After the panel shows, because the first picture of some animals takes a moment.
    if (!real) {
      picture.getContext('2d').clearRect(0,0,picture.width,picture.height);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{ if (one.open && one.dataset.kind===kind) draw(picture,kind,own?.draw); }));
    }
  }

  // How much has been found, how far it is to the next goal, and a bar with a mark for each goal.
  function aim(found) {
    const now = goal(found), {of} = now, more = document.createElement('b');
    more.textContent = page(found,wardrobe.prizes)?.words ?? ''; // It says what the next goal wins, as at the end of a dive.
    count.replaceChildren(words.some(found,of)+(more.textContent ? '. ' : ''),more);
    track.style.setProperty('--full',Math.min(1,found/of));
    track.replaceChildren(...goals.map(at=>{
      const mark = document.createElement('i');
      mark.style.setProperty('--at',at/of);
      mark.className = found>=at ? 'got' : at===now.next ? 'next' : '';
      mark.textContent = at;
      return mark;
    }));
  }

  // The ocean book. Whatever hasn't been found yet is a shadow, and pressing it gives a clue. `then` is called once it closes,
  // `dive` is true in the middle of a dive.
  function choose({dive=false,then}={}) {
    const mine = ++turn, met = new Set(filled(known,places()));
    leaving = then;
    aim(met.size);
    start.textContent = met.size<little ? words.start : '';
    leave.textContent = dive ? phrases.swim : phrases.back;
    for (const canvas of pictures.values()) if (canvas.dataset.kind==='turtle' && canvas.dataset.shell!==wardrobe.worn) delete canvas.dataset.drawn;
    found.replaceChildren(shelf(met.size),start,...pages.map(([title,kinds])=>{
      const section = document.createElement('section'), heading = document.createElement('h3'), list = document.createElement('ul');
      heading.textContent = title;
      list.replaceChildren(...kinds.map(kind=>tile(kind,met.has(kind))));
      section.append(heading,list);
      return section;
    }));
    opened = performance.now();
    all.showModal();
    book.scrollTop = 0;
    leave.focus({preventScroll:true});
    // Only the ones that are nearly in view, and one for each frame, so the book never holds up a touch.
    const waiting = [], near = new IntersectionObserver(list=>{
      for (const {target,isIntersecting} of list) if (isIntersecting) {
        near.unobserve(target);
        waiting.push(target);
      }
    },{root:book,rootMargin:'160px'});
    for (const canvas of book.querySelectorAll('canvas:not([data-drawn])')) near.observe(canvas);
    (function next() {
      requestAnimationFrame(()=>{
        if (!all.open || mine!==turn) return near.disconnect();
        const canvas = !one.open && waiting.shift();
        if (canvas) {
          const {kind,shell} = canvas.dataset;
          kind==='turtle' ? draw(canvas,kind,null) : draw(canvas,kind ?? 'turtle',null,shell);
          if (kind==='turtle') canvas.dataset.shell = wardrobe.worn;
          canvas.dataset.drawn = true;
        }
        next();
      });
    })();
  }
  // The shells to wear. One that hasn't been won is a shadow, with how many to find for it.
  function shelf(found) {
    const section = document.createElement('section'), heading = document.createElement('h3'), list = document.createElement('ul'), mine = owned(found,wardrobe.prizes);
    heading.textContent = prizes.title;
    section.className = 'shells';
    list.replaceChildren(...shells.filter(s=>mine.includes(s) || !s.secret).map(({name,at,called})=>{
      const item = document.createElement('li'), button = document.createElement('button'), label = document.createElement('span'), key = 'shell/'+name;
      let small = pictures.get(key);
      if (!small) {
        pictures.set(key,small = document.createElement('canvas'));
        [small.width,small.height] = [240,160];
        small.dataset.shell = name;
        small.setAttribute('aria-hidden',true);
      }
      if (mine.some(s=>s.name===name)) {
        label.textContent = called;
        button.setAttribute('aria-label',prizes.picture(called));
        button.setAttribute('aria-pressed',name===wardrobe.worn);
        button.addEventListener('click',()=>{
          wardrobe.wear(name);
          for (const b of list.querySelectorAll('[aria-pressed]')) b.setAttribute('aria-pressed',b===button);
          const turtle = pictures.get('turtle');
          if (turtle) {
            draw(turtle,'turtle');
            turtle.dataset.shell = name;
          }
        });
      } else {
        button.className = 'shadow';
        button.disabled = true;
        label.textContent = prizes.locked(at);
        button.setAttribute('aria-label',prizes.hidden(at));
      }
      button.append(small,label);
      item.append(button);
      return item;
    }));
    section.append(heading,list);
    if (wardrobe.paraded) {
      const more = document.createElement('button');
      more.type = 'button';
      more.className = 'parade';
      more.textContent = prizes.parade;
      more.addEventListener('click',()=>{
        wardrobe.parade();
        all.close();
      });
      section.append(more);
    }
    return section;
  }
  function tile(kind,met) {
    const item = document.createElement('li'), button = document.createElement('button'), name = document.createElement('span'), [where,icon] = homes[clues[kind][0]];
    let small = pictures.get(kind);
    if (!small) {
      pictures.set(kind,small = document.createElement('canvas'));
      [small.width,small.height] = [240,160];
      small.dataset.kind = kind;
      small.setAttribute('aria-hidden',true);
    }
    if (met) name.textContent = entries[kind].name;
    else {
      button.className = 'shadow';
      button.setAttribute('aria-label',words.hidden+': '+where);
      name.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">'+icon+'</svg> ?';
    }
    button.append(small,name);
    button.addEventListener('click',()=>show(kind,{shadow:!met}));
    item.append(button);
    return item;
  }

  return {
    show, choose,
    get open() { return one.open || all.open; },
    // Something else has taken over the screen.
    hide() {
      after = leaving = null;
      for (const dialog of [one,all]) if (dialog.open) dialog.close();
    }
  };
}
