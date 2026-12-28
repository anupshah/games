import { stayFor } from './reading.js';
import { screen } from './screen.js';
import { clamp } from '../turtle/swim.js';

const margin = 10; // Pixels to leave clear on every side.
const gap = 34; // Pixels between the box and the turtle it's about, so that the line can be seen.
const fade = .18; // Seconds to appear or go.
const follow = 9; // More keeps the box closer to its place, and less is smoother.

// Players don't hear it called a ghost.
export const words = 'That’s you on your best ride!\nCan you beat it?';
export const stays = stayFor(words,0,2); // Seconds it has to be in view, all told, for a child to have read it.

// A box with a line to the see-through turtle of the best ride, which says what it is. It goes wherever that turtle goes,
// and hides with it.
export function ghostLabel(camera) {
  const element = document.getElementById('rival'), box = element.querySelector('p'), line = element.querySelector('.line');
  const project = screen(camera), others = ['ride','hint','retry','notice','compass','race','challenge','book'].map(id=>document.getElementById(id));
  const bars = document.querySelector('.instruments');
  let alpha = 0, up = false, seen = 0, side = '', at = null, size = {width:0,height:0}, taken = [], top = 0, measured = -Infinity, ghost = {x:0,y:0,wide:0,tall:0};

  // Measuring anything on the page takes time, so this isn't done every frame.
  function measure() {
    const now = performance.now();
    if (now-measured<300) return;
    measured = now;
    size = {width:box.offsetWidth,height:box.offsetHeight};
    taken = others.map(e=>e?.getBoundingClientRect()).filter(b=>b?.width);
    top = bars.getBoundingClientRect().bottom;
  }

  // Beside the turtle it's about, or above or below it, clear of the player's turtle and of anything else there is to read. It
  // leaves the middle of the screen when it can, because the rings ahead are there.
  function place(player) {
    const {width,height} = size, {x,y,wide,tall} = ghost;
    let best, lowest = Infinity;
    for (const across of [-1,0,1]) for (const down of [-1,0,1]) {
      if (!across && !down) continue;
      const aim = {x:x+across*(wide+gap+width/2)-width/2, y:y+down*(tall+gap+height/2)-height/2};
      const p = {x:clamp(aim.x,margin,innerWidth-margin-width), y:clamp(aim.y,top+margin,Math.max(top+margin,innerHeight-margin-height))};
      const covers = b=>p.x<b.right && p.x+width>b.left && p.y<b.bottom && p.y+height>b.top;
      for (const b of taken) if (covers(b) && b.bottom+6+height<=innerHeight-margin) p.y = b.bottom+6; // Drop below any words in the way.
      const name = across+','+down;
      const cost = Math.hypot(aim.x-p.x,aim.y-p.y)/60
        + 4*taken.filter(covers).length
        + 4*covers(player)
        + 6*covers({left:x-wide,right:x+wide,top:y-tall,bottom:y+tall})
        + 1-Math.min(1,Math.abs(p.x+width/2-innerWidth/2)/(innerWidth/4))
        + (down>0 ? .6 : down ? 0 : .2)
        - (name===side ? .6 : 0);
      if (cost<lowest) [best,lowest] = [{...p,name},cost];
    }
    side = best.name;
    return best;
  }

  // `turtle` is the see-through one, or null when there's nothing to say. `body` is where the player's turtle is drawn, and
  // `still` is for reduced motion. Returns true once the words have been in view for long enough to read.
  return function draw(turtle,body,still,dt) {
    const p = turtle && project(turtle.x,-turtle.depth,turtle.z);
    // It comes up once the other turtle is clear to see, and stays while there's any of it.
    up = !!p && turtle.shown>(up ? .2 : .6) && p.near>1 && p.x>0 && p.x<innerWidth && p.y>0 && p.y<innerHeight;
    alpha = clamp(alpha+(up ? dt : -dt)/fade,0,1);
    if (!alpha) {
      if (!element.hidden) element.hidden = true;
      at = null;
      side = '';
      return false;
    }
    if (element.hidden) {
      element.hidden = false;
      box.textContent = words;
      measured = -Infinity;
    }
    element.style.opacity = alpha.toFixed(2);
    if (up) {
      measure();
      const wide = clamp(.9*p.scale,18,.2*innerWidth);
      ghost = {x:p.x,y:p.y,wide,tall:.5*wide}; // A turtle is about twice as wide, with its flippers, as it is tall.
      const me = project(body.x,body.y,body.z);
      const goal = place({left:me.x-.7*me.scale,right:me.x+.7*me.scale,top:me.y-.6*me.scale,bottom:me.y+.6*me.scale});
      const move = still || !at ? 1 : 1-Math.exp(-follow*dt);
      at = at ? {x:at.x+(goal.x-at.x)*move,y:at.y+(goal.y-at.y)*move} : {x:goal.x,y:goal.y};
    }
    box.style.translate = at.x.toFixed(1)+'px '+at.y.toFixed(1)+'px';
    // From the nearest part of the box to the edge of the turtle.
    const x = clamp(ghost.x,at.x+14,at.x+size.width-14), y = clamp(ghost.y,at.y,at.y+size.height), turn = Math.atan2(ghost.y-y,ghost.x-x);
    const long = Math.hypot(ghost.x-x,ghost.y-y)-1/Math.hypot(Math.cos(turn)/ghost.wide,Math.sin(turn)/ghost.tall);
    line.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${turn.toFixed(4)}rad) scaleX(${(Math.max(0,long)/100).toFixed(4)})`;
    if (up && alpha===1) seen += dt;
    return seen>=stays;
  };
}
