import { Vector3 } from 'three';
import { spheres } from './encounters.js';
import { position } from './fish.js';
import { clamp } from './swim.js';

const fade = .2; // Seconds to appear or go.
const margin = 8; // Pixels to leave clear on every side.
const swell = 1.36; // How big its throb makes it, as in the styles.
const settle = 1; // The shortest stay on one side of the turtle, in seconds.
const slides = [0,.5,-.5,1,-1,1.5,-1.5,2,-2,2.5,-2.5,3,-3]; // How far up or down it can go, in its own half widths.
const glide = 260; // How fast it slides, in pixels a second.
const least = .6; // The smallest it gets to keep clear of something.
const tiny = 8; // Other fish can be behind it if they look smaller than this, in pixels.

// Draw the guide's bubble beside the turtle. A left arrow stays on the left and
// a right arrow on the right, so that neither points back at the turtle. The
// others use whichever side is clearer. It slides up or down past whatever is
// behind it, and fades out before it changes sides.
export function arrow(camera) {
  const element = document.getElementById('guide');
  const above = [document.querySelector('.instruments'),document.getElementById('hint')];
  const spot = new Vector3();
  let side = 1, home = 1, alpha = 0, stayed = 0, slide = 0, small = 1;

  // Pixels from the top left, and how many pixels a metre covers there.
  function project(x,y,z) {
    spot.set(x,y,z).applyMatrix4(camera.matrixWorldInverse);
    const near = -spot.z, scale = camera.projectionMatrix.elements[5]*innerHeight/2/Math.max(.05,near);
    return {near,scale,x:innerWidth/2+spot.x*scale,y:innerHeight/2-spot.y*scale};
  }

  // `clear` is false when the bubble has to go at once. `target` is the fish it
  // points to, and `group` is any animal about, which can be far off at the edge
  // of a wide screen before the guide hides for it.
  return function(wanted,clear,swim,y,fish,time,dt,target,group) {
    if (!clear || !wanted && !alpha) {
      alpha = 0;
      element.style.opacity = 0;
      element.style.visibility = 'hidden'; // Or it would throb unseen.
      return;
    }
    const size = element.clientWidth || 56, half = size/2, reach = half*swell;
    const top = Math.max(...above.map(e=>e.getBoundingClientRect().bottom))+margin;
    const sin = Math.sin(swim.yaw), cos = Math.cos(swim.yaw);
    const head = project(swim.x+sin*.8,y+.8*Math.sin(swim.pitch),swim.z-cos*.8);
    // It never covers the turtle's head, its own fish or an animal. Other fish
    // matter less the smaller they look.
    const keep = [{x:head.x,y:head.y,size:.24*head.scale}], others = [];
    for (const f of new Set(target ? [target,...fish] : fish)) {
      const at = position(f,time), {near,scale,x,y} = project(at.x,at.y,at.z);
      if (near>.5 && near<42) (f===target ? keep : others).push({x,y,size:.36*scale});
    }
    for (const m of group?.members ?? []) spheres(group.kind,m,(x,depth,z,radius)=>{
      const p = project(x,-depth,z);
      if (p.near>.5 && p.near<60) keep.push({x:p.x,y:p.y,size:radius*p.scale});
    });
    function beside(side,slide) {
      const {x,y:level} = project(swim.x+cos*1.02*side,y,swim.z+sin*1.02*side);
      return {x:clamp(x+side*reach,reach+margin,innerWidth-reach-margin),
        y:clamp(level+slide,top+reach,innerHeight-reach-margin)};
    }
    // How far it would cover something, in its own half widths.
    const over = (at,f)=>Math.max(0,reach+f.size+margin-Math.hypot(f.x-at.x,f.y-at.y))/reach;
    function best(side) {
      const level = beside(side,0).y;
      let found = {cost:Infinity};
      for (const step of slides) {
        const at = beside(side,step*reach), slid = at.y-level;
        let cost = .2*Math.abs(slid)/reach+(alpha && side===home ? .1*Math.abs(slid-slide)/reach : 0);
        for (const f of keep) if (over(at,f)) cost += 10+10*over(at,f);
        for (const f of others) cost += 3*clamp((f.size-tiny)/reach,0,1)*over(at,f);
        if (cost<found.cost) found = {cost,slid};
      }
      return found;
    }
    stayed += dt;
    const own = {left:-1,right:1}[wanted];
    if (own) home = own;
    else if (wanted && home===side && (!alpha || stayed>settle) && best(-side).cost+.3<best(side).cost) home = -side;
    const fresh = !alpha;
    if (fresh) {
      side = home;
      stayed = 0;
    }
    const goal = best(side).slid;
    slide = fresh ? goal : slide+clamp(goal-slide,-glide*dt,glide*dt);
    alpha = clamp(alpha+(wanted && home===side ? dt : -dt)/fade,0,1);
    const at = beside(side,slide);
    // It gets smaller while something it mustn't cover goes past.
    const room = clamp(1-Math.max(...keep.map(f=>over(at,f))),least,1);
    small = fresh ? room : clamp(room,small-6*dt,small+2*dt);
    // On its way to the other side, it keeps pointing the way that side is for.
    if (wanted && (home===side || !own)) element.dataset.way = wanted;
    element.style.visibility = '';
    element.style.opacity = alpha.toFixed(2);
    element.style.transform = small<1 ? `scale(${small.toFixed(2)})` : '';
    element.style.translate = (at.x-half).toFixed(1)+'px '+(at.y-half).toFixed(1)+'px';
  };
}
