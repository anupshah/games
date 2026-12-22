import { Vector3 } from 'three';
import { position } from './fish.js';
import { clamp } from './swim.js';

const fade = .2; // Seconds to appear or go.
const margin = 8; // Pixels to leave clear on every side.

// Draw the guide's arrow beside the turtle, on a side with no fish behind it.
// It fades out before it changes sides or points another way.
export function arrow(camera) {
  const element = document.getElementById('guide'), bars = document.querySelector('.instruments');
  const spot = new Vector3();
  let way = '', side = 1, alpha = 0;

  // Pixels from the top left, and how many pixels a metre covers there.
  function project(x,y,z) {
    spot.set(x,y,z).applyMatrix4(camera.matrixWorldInverse);
    const near = -spot.z, scale = camera.projectionMatrix.elements[5]*innerHeight/2/Math.max(.05,near);
    return {near,scale,x:innerWidth/2+spot.x*scale,y:innerHeight/2-spot.y*scale};
  }

  // `clear` is false when the arrow has to go at once.
  return function(wanted,clear,swim,y,fish,time,dt) {
    if (!clear || !wanted && !alpha) {
      alpha = 0;
      element.style.opacity = 0;
      return;
    }
    const size = element.clientWidth || 48, half = size/2, top = bars.getBoundingClientRect().bottom+margin;
    const sin = Math.sin(swim.yaw), cos = Math.cos(swim.yaw);
    const head = project(swim.x+sin*.8,y+.8*Math.sin(swim.pitch),swim.z-cos*.8);
    const shown = fish.map(f=>{
      const at = position(f,time), {near,scale,x,y} = project(at.x,at.y,at.z);
      return near>.5 && near<42 && {x,y,room:half+.36*scale+margin};
    }).filter(Boolean);
    shown.push({x:head.x,y:head.y,room:half+.24*head.scale+margin});
    function beside(side) {
      const {x,y:level} = project(swim.x+cos*1.02*side,y,swim.z+sin*1.02*side);
      const at = {x:clamp(x+side*half,half+margin,innerWidth-half-margin),
        y:clamp(level,top+half,innerHeight-half-margin)};
      return {...at,free:shown.every(f=>Math.hypot(f.x-at.x,f.y-at.y)>f.room)};
    }
    let next = way===wanted ? side : {left:-1,right:1}[wanted] ?? side;
    if (!beside(next).free) next = -next;
    const spare = beside(next).free;
    if (wanted && spare && way===wanted && side===next) alpha = Math.min(1,alpha+dt/fade);
    else alpha = Math.max(0,alpha-dt/fade);
    if (!alpha && wanted) [way,side] = [wanted,next];
    const at = beside(side);
    // A fish that swims behind it hides it straight away.
    if (!at.free) alpha = 0;
    element.dataset.way = way;
    element.style.opacity = alpha.toFixed(2);
    element.style.translate = (at.x-half).toFixed(1)+'px '+(at.y-half).toFixed(1)+'px';
  };
}
