import { goal, words } from './book.js';
import { reading, stayToTap } from './reading.js';

const flight = .7, bounce = .55, lit = 1.2; // Seconds.
const apart = 6000; // The least time between two bounces for something new, in milliseconds.
// Seconds that something which can be looked at stays, so there's time to press.
export const peeking = {stays:stayToTap(words.more,6)};
const arrive = .25, between = 1200; // Seconds for a find to appear, and the milliseconds after one before the next.

// The little book on the game screen, which opens the ocean book over a paused dive. A panel that closes flies into it, and
// it bounces when something new goes into the book. A badge on it says how much has been found. `still` says whether motion is reduced, when it only lights up.
export function bookIcon(open,still) {
  const button = document.getElementById('book'), card = document.getElementById('flight');
  const badge = button.querySelector('b'), label = card.querySelector('p'), news = document.getElementById('news');
  const offers = card.querySelector('.offer'), [yes,no] = offers.children, peek = card.querySelector('.peek');
  let look = null;
  let last = -Infinity, moving = null, finding = null, answer = null;

  // It opens as the finger lifts, because a phone sends no click while another finger is steering.
  button.addEventListener('pointerup',event=>{ if (event.button===0) open(); });
  button.addEventListener('click',open);

  function hop() {
    last = performance.now();
    const glow = [{background:'#ffe77a',color:'#124455',borderColor:'#fffbe6'},{background:'#ffe77a',color:'#124455',borderColor:'#fffbe6',offset:.6},{}];
    button.animate(glow,{duration:1000*lit,easing:'ease-out'});
    if (!still()) button.animate([{scale:1},{scale:1.4,offset:.3},{scale:.88,offset:.6},{scale:1}],{duration:1000*bounce,easing:'ease-out'});
  }

  function paint(picture) {
    const canvas = card.querySelector('canvas'), pen = canvas.getContext('2d');
    pen.clearRect(0,0,canvas.width,canvas.height);
    try { pen.drawImage(picture,0,0,canvas.width,canvas.height); } catch { /* A photograph that hasn't arrived. */ }
  }
  const place = (x,y,width,height,size)=>`translate(${x-width/2}px,${y-height/2}px) scale(${size})`;
  function drop() {
    const was = finding;
    finding = null;
    if (!was) return;
    was.cancel();
    card.hidden = true;
    settle();
  }
  // The box has nothing left to choose.
  function settle() {
    look = null;
    peek.hidden = true;
    answer = null;
    offers.hidden = true;
    delete card.dataset.asks;
    card.setAttribute('aria-hidden',true);
    if (card.contains(document.activeElement)) document.activeElement.blur();
  }
  // As for the book, a phone sends no click while another finger is steering. A drag that began before the box came doesn't count.
  for (const [button,agreed] of [[yes,true],[no,false]]) {
    button.addEventListener('click',()=>answer?.(agreed));
    let pressed = null;
    button.addEventListener('pointerdown',event=>{ pressed = event.pointerId; });
    button.addEventListener('pointerup',({pointerId,clientX:x,clientY:y})=>{
      if (pointerId===pressed && button.contains(document.elementFromPoint(x,y))) answer?.(agreed);
      pressed = null;
    });
  }

  // It doesn't stop the dive, and it's pressed as the finger lifts, like the book.
  function peeked() {
    if (!look) return false;
    const then = look, was = finding;
    look = null;
    peek.hidden = true;
    card.setAttribute('aria-hidden',true);
    peek.blur();
    if (was) was.currentTime = Math.max(was.currentTime,was.stayed); // On into the book.
    then();
    return true;
  }
  peek.addEventListener('pointerup',event=>{ if (event.button===0) peeked(); });
  peek.addEventListener('click',peeked);

  return {
    // As if the "Show me" on the box had been pressed. Says whether there was one.
    peek:peeked,
    // How many have been found.
    tell(count) {
      const {of} = goal(count);
      badge.textContent = count+'/'+of;
      button.setAttribute('aria-label',words.icon(count,of));
    },
    // Keep the badge off the screen, while the player learns to swim.
    hush(on) { if (badge.hidden!==on) badge.hidden = on; },
    get finding() { return !!finding; },
    // Whether the box is waiting for an answer, or on its way into the book after one. The dive waits meanwhile.
    get asking() { return !!finding && !!finding.asks; },
    answer(agreed) { answer?.(agreed); },
    get ready() { return !finding && performance.now()-last>=between; },
    // Show something new near the top of the view for long enough to read, then send it into the book. `called` is its name in a
    // sentence, and `then` is called as it arrives. `says` has other words to show,
    // for something on the turtle itself. On a wide screen that goes to one side, so it doesn't cover the turtle.
    // `offer` is something to choose, as {yes, no, stays, chosen}: two buttons, how long it waits, and what hears that the player said yes.
    // `show` is for a button on the box, which says `asks`: "Show me" for one that the camera can be taken to look at, or "Tell me more".
    find(picture,called,then,says=words.fresh,offer=null,show=null,asks=words.peek) {
      moving?.cancel();
      moving = null; // Or its `oncancel`, which comes later, would hide this.
      paint(picture);
      label.textContent = says;
      card.dataset.find = true;
      if (offer) {
        yes.querySelector('span').textContent = offer.yes;
        no.textContent = offer.no;
        offers.hidden = false;
        card.dataset.asks = true;
        card.setAttribute('aria-hidden',false);
      }
      look = show;
      peek.hidden = !show;
      if (show) {
        peek.textContent = asks;
        card.setAttribute('aria-hidden',false);
      }
      card.style.width = card.style.height = '';
      card.hidden = false;
      const to = button.getBoundingClientRect(), bars = button.parentElement.getBoundingClientRect(), {offsetWidth:width,offsetHeight:height} = card;
      const x = innerWidth*(!offer && says!==words.fresh && innerWidth>innerHeight ? .24 : .5), least = Math.max(bars.bottom,to.bottom)+12+height/2, y = offer ? Math.max(height/2+8,Math.min(Math.max(least,.5*innerHeight),innerHeight-height/2-8)) : Math.max(least,.3*innerHeight), stays = offer?.stays ?? Math.max(reading(says)+.4,show ? peeking.stays : 0);
      const quiet = still(), total = arrive+stays+flight, at = size=>place(x,y,width,height,size);
      finding = card.animate([
        {transform:at(quiet ? 1 : .5),opacity:0,easing:'ease-out'},
        {transform:at(quiet ? 1 : 1.08),opacity:1,offset:arrive*.7/total},
        {transform:at(1),opacity:1,offset:arrive/total},
        {transform:at(1),opacity:1,offset:(arrive+stays)/total,easing:'ease-in'},
        {transform:quiet ? at(1) : place(to.left+to.width/2,to.top+to.height/2,width,height,to.width*.6/width),opacity:quiet ? 0 : .7}
      ],{duration:1000*total,fill:'both'});
      finding.asks = !!offer;
      finding.stayed = 1000*(arrive+stays);
      if (offer) {
        answer = agreed=>{
          answer = null; // The buttons go into the book with the rest of the box.
          document.activeElement?.blur();
          if (agreed) offer.chosen();
          if (finding) finding.currentTime = 1000*(arrive+stays); // On into the book.
        };
        yes.focus({preventScroll:true});
      }
      news.textContent = called ? says.replace('!',': ')+called+'.' : says;
      finding.onfinish = ()=>{
        drop();
        then();
        hop();
      };
    },
    // Something more important has come up.
    drop,
    bounce() { if (performance.now()-last>=apart) hop(); },
    // `from` is how wide and tall the panel was in the middle of the screen, with its `picture`.
    fly(from) {
      drop();
      if (still() || !from?.width) return hop();
      const to = button.getBoundingClientRect(), {width,height,picture} = from, small = to.width*.6/width;
      paint(picture);
      label.textContent = '';
      delete card.dataset.find;
      card.style.width = width+'px';
      card.style.height = height+'px';
      card.hidden = false;
      moving?.cancel();
      const x = to.left+to.width/2, y = to.top+to.height/2;
      moving = card.animate([
        {transform:place(innerWidth/2,innerHeight/2,width,height,1),opacity:1},
        {transform:place(innerWidth/2+(x-innerWidth/2)*.35,innerHeight/2+(y-innerHeight/2)*.2,width,height,.45),opacity:1,offset:.5},
        {transform:place(x,y,width,height,small),opacity:.7}
      ],{duration:1000*flight,easing:'ease-in'});
      const flown = moving;
      flown.onfinish = ()=>{
        card.hidden = true;
        hop();
      };
      flown.oncancel = ()=>{ if (moving===flown) card.hidden = true; };
    }
  };
}
