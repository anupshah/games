const flight = .7, bounce = .55, lit = 1.2; // Seconds.
const apart = 6000; // The least time between two bounces for something new, in milliseconds.

// The little book on the game screen, which opens the ocean book over a paused dive. A panel that closes flies into it, and
// it bounces when something new goes into the book. `still` says whether motion is reduced, when it only lights up.
export function bookIcon(open,still) {
  const button = document.getElementById('book'), card = document.getElementById('flight');
  let last = -Infinity, moving = null;

  // It opens as the finger lifts, because a phone sends no click while another finger is steering.
  button.addEventListener('pointerup',event=>{ if (event.button===0) open(); });
  button.addEventListener('click',open);

  function hop() {
    last = performance.now();
    const glow = [{background:'#ffe77a',color:'#124455',borderColor:'#fffbe6'},{background:'#ffe77a',color:'#124455',borderColor:'#fffbe6',offset:.6},{}];
    button.animate(glow,{duration:1000*lit,easing:'ease-out'});
    if (!still()) button.animate([{scale:1},{scale:1.4,offset:.3},{scale:.88,offset:.6},{scale:1}],{duration:1000*bounce,easing:'ease-out'});
  }

  return {
    bounce() { if (performance.now()-last>=apart) hop(); },
    // `from` is how wide and tall the panel was in the middle of the screen, with its `picture`.
    fly(from) {
      if (still() || !from?.width) return hop();
      const to = button.getBoundingClientRect(), {width,height,picture} = from, small = to.width*.6/width;
      const canvas = card.querySelector('canvas'), pen = canvas.getContext('2d');
      pen.clearRect(0,0,canvas.width,canvas.height);
      try { pen.drawImage(picture,0,0,canvas.width,canvas.height); } catch { /* A photograph that hasn't arrived. */ }
      card.style.width = width+'px';
      card.style.height = height+'px';
      card.hidden = false;
      moving?.cancel();
      const place = (x,y,size)=>`translate(${x-width/2}px,${y-height/2}px) scale(${size})`;
      const x = to.left+to.width/2, y = to.top+to.height/2;
      moving = card.animate([
        {transform:place(innerWidth/2,innerHeight/2,1),opacity:1},
        {transform:place(innerWidth/2+(x-innerWidth/2)*.35,innerHeight/2+(y-innerHeight/2)*.2,.45),opacity:1,offset:.5},
        {transform:place(x,y,small),opacity:.7}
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
