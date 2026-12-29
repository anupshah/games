import { facts, whys } from './animal-facts.js';
import { inSight } from './nearby.js';
import { screen } from './screen.js';
import { showButton } from './show-button.js';
import { clamp } from '../turtle/swim.js';

const margin = 12; // Pixels to leave clear on every side.
const least = 8; // An animal has to look at least this many pixels from its middle to its edge.
const fade = .18; // Seconds to appear or go.
const settle = .25; // How often the box looks for a better place.
const telling = 'Tell me more';
const follow = 14, slide = 6; // More keeps the ring closer to the animal, and the box to its place. Less is smoother.
const ring = 40; // How wide the ring is before it's made larger or smaller, as in style.css.
const rows = 8; // The most places there are down each side.
const large = {wide:900,tall:600}; // A screen this big has its edges a long way from where the player is looking.
const middle = 450, high = .18; // There, the furthest the box goes from the middle in pixels, and how far down it starts as a share of the height.

// A box that asks "What is this?", with a line from it to a ring round the animal. The box keeps still at one side of the
// screen, or of the middle of a large one, where it's easy to press, and the line follows the animal. `open` is called when it's pressed.
// `show` is called by "Show me", under it.
export function whatBox(camera,open,show) {
  const element = document.getElementById('what'), pair = element.querySelector('.asks'), button = document.getElementById('ask'), line = element.querySelector('.line'), circle = element.querySelector('.ring');
  const label = button.querySelector('span'), said = document.getElementById('spotted'), bars = document.querySelector('.instruments');
  const others = ['notice','hint','race','compass','stats','book','challenge','flight'].map(id=>document.getElementById(id)), project = screen(camera), more = showButton(document.getElementById('show'),show);
  let kind = '', asked = false, alpha = 0, aim = 1, look = 0, spot = null, box = null, at = null, seen = null, size = {width:0,height:0,step:0}, measured = -Infinity, bottom = 0, drawn = '';

  // It opens as the finger lifts, because a phone sends no click while another finger is steering.
  button.addEventListener('pointerup',event=>{ if (event.button===0) open(); });
  button.addEventListener('click',open);

  // A phone that has just been turned.
  window.addEventListener('resize',()=>{
    [look,measured,spot,box] = [0,-Infinity,null,null];
  });

  // The bottom of the bars. Measuring anything on the page takes time, so this isn't done for every animal.
  function under() {
    const now = performance.now();
    if (now-measured>400) [measured,bottom] = [now,bars.getBoundingClientRect().bottom];
    return bottom;
  }
  const round = (size,scale)=>clamp(size*scale*1.15,18,.13*innerHeight); // The ring, from its middle to its edge.
  const shape = body=>{
    const p = project(body.x,body.y,body.z);
    return {x:p.x,y:p.y,wide:.8*p.scale,tall:.55*p.scale,near:p.near};
  };
  // Whether the player has a clear view of an animal, away from the edges and not behind the turtle.
  function sees(a,body) {
    const p = project(a.x,-a.depth,a.z), t = shape(body);
    if (p.near<1.2 || a.size*p.scale<least) return false;
    const top = under();
    const edge = (kind ? .05 : .13)*innerWidth; // A new one has to be further in, or it's gone too soon.
    if (p.x<edge || p.x>innerWidth-edge || p.y<top+8 || p.y>.96*innerHeight) return false;
    const clear = .6*round(a.size,p.scale);
    // Its shell, and not its flippers, which are always moving.
    if (p.near>t.near-.5 && Math.hypot((p.x-t.x)/(.55*t.wide+clear),(p.y-t.y)/(.7*t.tall+clear))<1) return false;
    return inSight({x:camera.position.x,depth:-camera.position.y,z:camera.position.z},a);
  }

  // The best place for the box at either side, clear of the turtle, the bars and any message. On a large screen the sides
  // are those of the middle of the picture, and the edges of the screen are only for when there's no room there.
  function choose(p,reach,t,keep) {
    const {width,height,step} = size, below = under()+margin;
    const areas = innerWidth>=large.wide && innerHeight>=large.tall ? [{half:middle,top:Math.max(below,high*innerHeight),inner:true}] : [];
    areas.push({half:Infinity,top:below});
    const taken = others.map(e=>e?.getBoundingClientRect()).filter(b=>b?.width);
    // While the camera looks at an animal, that's what has to be clear, and the turtle may be behind the camera.
    if (keep) taken.push({left:p.x-keep,right:p.x+keep,top:p.y-keep,bottom:p.y+keep});
    else taken.push({left:t.x-t.wide,right:t.x+t.wide,top:t.y-t.tall,bottom:t.y+t.tall});
    for (const {half,top,inner=false} of areas) {
      let best = null, lowest = Infinity;
      for (const side of ['left','right']) for (let row=0; row<rows; row++) {
        const x = side==='left' ? Math.max(margin,innerWidth/2-half) : Math.min(innerWidth-margin,innerWidth/2+half)-width;
        const y = top+row*step, name = (inner ? 'inner ' : '')+side+row;
        if (y+height>innerHeight-margin || taken.some(b=>x<b.right+6 && x+width>b.left-6 && y<b.bottom+6 && y+height>b.top-6)) continue;
        const gap = Math.hypot(p.x-clamp(p.x,x,x+width),p.y-clamp(p.y,y,y+height))-reach;
        if (inner && gap<0) continue; // It goes out to the edge before it goes over the animal.
        const cost = (gap<26 ? 4-gap/26 : gap/300)+.12*row+(!keep && crosses(x+width/2,y+height/2,p,t) ? 1.5 : 0)-(name===spot?.name ? .8 : 0);
        if (cost<lowest) [best,lowest] = [{name,x,y},cost];
      }
      if (best) return best;
    }
    return null;
  }
  const crosses = (x,y,p,t)=>[.2,.35,.5,.65,.8].some(k=>Math.hypot((x+(p.x-x)*k-t.x)/t.wide,(y+(p.y-y)*k-t.y)/t.tall)<1);

  // `subject` is from what.js, or null. `body` is where the turtle is drawn. `still` is for reduced motion, when the box
  // says what the animal is in place of the line. `shows` is whether "Show me" is there, and `looking` is the middle and half the size of an
  // animal that the camera is looking at.
  function draw(subject,body,still,dt,shows,looking) {
    alpha = clamp(alpha+(subject ? dt : -dt)/fade,0,1);
    if (!subject) said.textContent = '';
    if (!alpha) {
      if (!element.hidden) element.hidden = true;
      kind = '';
      return;
    }
    if (subject) {
      const why = subject.why && whys[subject.kind].name, {called,asks = why ? [why,why,why] : ['What is this?','What was that?','What is '+called+'?']} = subject.why ? {} : facts[subject.kind];
      // One that has just been found already has its name on the screen.
      const [here,past,full] = subject.found ? [telling,telling,telling] : asks;
      element.hidden = false;
      const fresh = !kind;
      if (kind!==subject.kind || asked!==!!subject.why) {
        kind = subject.kind;
        asked = !!subject.why;
        element.dataset.why = asked;
        label.textContent = still ? full : here;
        button.setAttribute('aria-label',full);
        said.textContent = subject.ringed ? '' : why ? why+' Press Enter to find out.' : subject.found ? 'Press Enter to find out more about '+called+'.' : (subject.quick ? 'That was ' : 'You can see ')+called+'. Press Enter to find out about it.';
        spot = at = box = null;
        look = 0;
        aim = Number(!subject.quick);
      }
      pair.style.visibility = subject.ringed ? 'hidden' : '';
      const {gone} = subject, t = shape(body);
      if (gone && !still) label.textContent = looking ? here : past;
      if (more(shows,!!looking,called)) look = 0;
      const left = gone && at && !looking, p = left ? at : looking ? project(looking.x,-looking.depth,looking.z) : project(subject.x,-subject.depth,subject.z), reach = left ? at.reach : looking ? looking.half*p.scale : round(subject.size,p.scale);
      aim = clamp(aim+(gone && !looking ? -dt : dt)/fade,0,1);
      if ((look -= dt)<=0) {
        look = settle;
        size = {width:pair.offsetWidth,height:pair.offsetHeight,step:button.offsetHeight+margin}; // The words and the screen can change.
        spot = looking && choose(p,reach,t,.9*reach) || choose(p,reach,t,looking && 1);
      }
      const near = 1-Math.exp(-follow*dt), move = still ? 1 : 1-Math.exp(-slide*dt);
      if (!at || fresh) at = {x:p.x,y:p.y,reach};
      else at = {x:at.x+(p.x-at.x)*near,y:at.y+(p.y-at.y)*near,reach:at.reach+(reach-at.reach)*near*.5};
      if (spot) box = box ? {x:box.x+(spot.x-box.x)*move,y:box.y+(spot.y-box.y)*move} : {x:spot.x,y:spot.y};
      seen = !!spot;
    }
    element.style.opacity = box && seen ? alpha.toFixed(2) : 0;
    button.disabled = pair.inert = !subject || subject.ringed || !box || !seen;
    if (!box) return;
    pair.style.translate = box.x.toFixed(1)+'px '+box.y.toFixed(1)+'px';
    line.hidden = still || !!subject?.ringed;
    circle.hidden = still;
    if (still) return;
    line.style.opacity = circle.style.opacity = aim.toFixed(2);
    // Round an animal that fills the picture, a thin line is enough.
    const thick = Math.min(2.5,Math.round(100*ring/at.reach)/50)+'px';
    if (thick!==drawn) circle.style.setProperty('--thick',drawn = thick);
    circle.style.transform = `translate(${at.x.toFixed(1)}px,${at.y.toFixed(1)}px) scale(${(2*at.reach/ring).toFixed(3)})`;
    // From the nearest side of the box to the edge of the ring.
    const x = clamp(at.x,box.x+18,box.x+size.width-18), y = clamp(at.y,box.y,box.y+size.height), long = Math.hypot(at.x-x,at.y-y)-at.reach;
    line.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${Math.atan2(at.y-y,at.x-x).toFixed(4)}rad) scaleX(${(Math.max(0,long)/100).toFixed(4)})`;
  }
  return {sees,draw,get crowded() { return seen===false; }};
}
