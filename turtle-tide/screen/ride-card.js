import { wary } from './welcome.js';

// What fast rides are for, shown once as a player's first one starts. The words are in turtle-tide.html. `portraits` draws the turtle.
export function rideCard(portraits) {
  const box = document.getElementById('training'), go = box.querySelector('.go'), canvas = box.querySelector('canvas');
  let since = 0, after = null;

  function hide() {
    after = null;
    if (box.open) box.close();
  }
  function leave() {
    // The player was steering a moment ago, so a tap straight away isn't an answer.
    if (performance.now()-since<wary) return;
    const then = after;
    hide();
    then?.();
  }
  go.addEventListener('click',leave);
  box.addEventListener('cancel',event=>{
    event.preventDefault();
    leave();
  });
  box.addEventListener('keydown',event=>{ if (event.repeat && ['Enter',' '].includes(event.key)) event.preventDefault(); });

  return {
    get open() { return box.open; },
    // `then` is called once it's been read.
    show(then) {
      after = then;
      since = performance.now();
      box.showModal();
      go.focus({preventScroll:true});
      requestAnimationFrame(()=>{ try { portraits.draw(canvas,'turtle'); } catch (error) { console.error(error); } }); // The words matter more than the picture.
    },
    // Something else has taken over the screen.
    hide
  };
}
