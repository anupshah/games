import { stage, timing } from './reading.js';
import { headroom, screen } from './screen.js';
import { clamp, smooth } from '../turtle/swim.js';

const margin = 10; // Pixels to leave clear on every side, like the bars.
const gap = 12; // Pixels from the edge of the animal to the sign, for its pointer.
const taller = {shark:.95, jellyfish:.2, litter:.1, ship:.2}; // Metres from the parts that sting or bite up to the top of the fin or the bell, which it leaves clear.
const start = {size:1.5, wait:.3, move:.4}; // It appears this much bigger by the turtle, waits, then moves to the animal.
const near = 1.3; // How big it gets as the danger comes close.
const calm = .85; // How big it is during the low oxygen warning, which matters more.
const fade = .18; // Seconds to appear or go.
const follow = 12; // More keeps it closer to the animal, and less is smoother.

// A yellow sign that points at a dangerous animal, or to the edge of the screen
// nearest to one that's out of view. It starts by the turtle, so the player's eyes
// follow it to the animal. When the words about the animal are in the way, it fades in there.
export function sign(camera) {
  const element = document.getElementById('danger'), pointer = element.querySelector('.pointer');
  const bars = document.querySelector('.instruments'), text = document.getElementById('hint');
  const others = ['notice','race'].map(id=>document.getElementById(id)), project = screen(camera);
  let age = 0, alpha = 0, last = null, at = {x:0,y:0}, from = {x:0,y:0}, turn = 0, side = 'above', direct = false;

  // `parts` are the target's spheres. `mouth` is the turtle's. `urgent` is true
  // while the oxygen is low, and `still` is for reduced motion.
  return function(danger,parts,mouth,urgent,still,dt) {
    const {target} = danger;
    alpha = clamp(alpha+(target ? dt : -dt)/fade,0,1);
    if (!alpha) {
      last = null;
      if (element.style.visibility!=='hidden') element.style.visibility = 'hidden'; // Or it would throb unseen.
      return;
    }
    const half = (element.clientWidth || 52)/2, head = project(mouth.x,mouth.y,mouth.z);
    const words = ['danger','bite','litter','ship'].includes(text.dataset.from) && text.textContent;
    if (target) {
      if (!last) age = 0;
      // The bars already keep clear of a notch at either side.
      const row = bars.getBoundingClientRect(), edges = [Math.max(margin,row.left)+half,Math.min(innerWidth-margin,row.right)-half];
      const top = row.bottom+margin+half, low = innerHeight-margin-half;
      // The words start small and grow from the middle of their lower edge, so leave room for all of them.
      const grown = words && age<timing.arrive ? 1/stage(words,age,still).size : 1;
      const b = text.getBoundingClientRect(), wider = b.width*(grown-1)/2;
      const full = {width:b.width,left:b.left-wider,right:b.right+wider,top:b.bottom-b.height*grown,bottom:b.bottom};
      const boxes = [full,...others.map(e=>e.getBoundingClientRect())].filter(b=>b.width);
      const settled = urgent ? calm : 1+(near-1)*danger.near, sized = go=>start.size+(settled-start.size)*go;
      const covers = (p,b,size=settled)=>p.x+half*size>b.left && p.x-half*size<b.right && p.y+half*size>b.top && p.y-half*size<b.bottom;
      const spots = parts.map(({x,depth,z,radius})=>({...project(x,-depth,z),radius}));
      const seen = spots.filter(p=>p.near>.5 && p.x>0 && p.x<innerWidth && p.y>0 && p.y<innerHeight);
      let goal, facing;
      if (seen.length) {
        const sizes = seen.map(p=>({...p,size:p.radius*p.scale}));
        const left = Math.min(...sizes.map(p=>p.x-p.size)), right = Math.max(...sizes.map(p=>p.x+p.size));
        const high = Math.min(...sizes.map(p=>p.y-p.size-taller[danger.kind]*p.scale)), deep = Math.max(...sizes.map(p=>p.y+p.size));
        const x = (left+right)/2, y = (high+deep)/2, beside = Math.min(y,high+half); // Beside the top of a jellyfish, away from its tentacles.
        const places = {above:[x,high-gap-half],below:[x,deep+gap+half],left:[left-gap-half,beside],right:[right+gap+half,beside]};
        let least = Infinity;
        for (const [name,[px,py]] of Object.entries(places)) {
          const p = {x:clamp(px,...edges),y:clamp(py,top,Math.max(top,low))};
          const off = Math.hypot(px-p.x,py-p.y), turtle = Math.max(0,half+.3*head.scale-Math.hypot(p.x-head.x,p.y-head.y));
          const cover = boxes.filter(b=>covers(p,b)).length;
          const shell = Math.abs(p.x-head.x)<half+.55*head.scale && p.y+half>head.y && p.y-half<head.y+head.scale;
          const cost = off/half+3*turtle/half+4*cover+2*shell+{above:0,below:.4,left:.6,right:.6}[name]-(name===side && last ? .5 : 0);
          if (cost<least) [least,goal,facing,side] = [cost,p,{x:clamp(p.x,left,right),y:clamp(p.y,high,deep)},name];
        }
        if (Math.hypot(facing.x-goal.x,facing.y-goal.y)<half) facing = {x,y};
      } else {
        // The nearest edge in its direction, whichever way it is from the turtle.
        const [p] = [...spots].sort((a,b)=>Math.hypot(a.near,a.right,a.up)-Math.hypot(b.near,b.right,b.up));
        const across = p.right || .01, down = -p.up, w = Math.abs(edges[Number(across>0)]-innerWidth/2), h = innerHeight/2-margin-half;
        const reach = Math.min(w/Math.abs(across),h/Math.max(.001,Math.abs(down)));
        goal = {x:innerWidth/2+across*reach,y:clamp(innerHeight/2+down*reach,top,low)};
        facing = {x:goal.x+across,y:goal.y+down};
      }
      // Drop below any words that are still in the way.
      for (const b of boxes) if (covers(goal,b)) {
        const drop = b.bottom+margin+half*settled-goal.y;
        goal.y += drop;
        if (!seen.length) facing.y += drop;
      }
      const along = go=>({x:from.x+(goal.x-from.x)*go,y:from.y+(goal.y-from.y)*go});
      // Going from one animal to the next, it only slides across.
      if (!last) {
        const above = project(mouth.x,mouth.y+headroom,mouth.z);
        from = words ? {x:b.left+b.width/2,y:full.top-half*start.size-4} : {x:above.x,y:above.y-half*start.size};
        from = {x:clamp(from.x,...edges),y:Math.max(top,from.y)};
        direct = still;
        at = still || urgent ? goal : from;
      }
      last = target;
      age += dt;
      let go = direct || urgent ? 1 : smooth(start.wait,start.wait+start.move,age);
      // The words can slide into its way after it has set off, so it checks what's left each time.
      if (go<1 && words && Array.from({length:21},(_,i)=>go+(1-go)*i/20).some(t=>covers(along(t),full,sized(t)))) {
        direct = true;
        go = 1;
        at = goal;
        alpha = Math.min(alpha,dt/fade);
      }
      if (go<1) at = along(go);
      else {
        // It hops out of the way if the words come past it.
        const closer = 1-Math.exp(-follow*dt), next = {x:at.x+(goal.x-at.x)*closer,y:at.y+(goal.y-at.y)*closer};
        at = words && covers(next,full) ? goal : next;
      }
      turn = Math.atan2(facing.x-at.x,at.y-facing.y);
      element.style.scale = sized(go).toFixed(3);
    }
    element.dataset.calm = urgent || '';
    element.style.visibility = '';
    element.style.opacity = alpha.toFixed(2);
    element.style.translate = (at.x-half).toFixed(1)+'px '+(at.y-half).toFixed(1)+'px';
    pointer.style.rotate = turn.toFixed(3)+'rad';
  };
}
