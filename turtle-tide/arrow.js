import { Vector3 } from 'three';
import { position } from './fish.js';
import { clamp } from './swim.js';

const fade = .2; // Seconds to appear or go.
const margin = 8; // Pixels to leave clear on every side.
const settle = 1; // The shortest stay on one side of the turtle, in seconds.

// Draw the guide's bubble beside the turtle, on a side with no fish behind it
// where there is one. It fades out before it changes sides.
export function arrow(camera) {
  const element = document.getElementById('guide');
  const above = [document.querySelector('.instruments'),document.getElementById('hint')];
  const spot = new Vector3();
  let side = 1, alpha = 0, stayed = 0, moving = false;

  // Pixels from the top left, and how many pixels a metre covers there.
  function project(x,y,z) {
    spot.set(x,y,z).applyMatrix4(camera.matrixWorldInverse);
    const near = -spot.z, scale = camera.projectionMatrix.elements[5]*innerHeight/2/Math.max(.05,near);
    return {near,scale,x:innerWidth/2+spot.x*scale,y:innerHeight/2-spot.y*scale};
  }

  // `clear` is false when the bubble has to go at once.
  return function(wanted,clear,swim,y,fish,time,dt) {
    if (!clear || !wanted && !alpha) {
      alpha = 0;
      moving = false;
      element.style.opacity = 0;
      return;
    }
    const size = element.clientWidth || 56, half = size/2;
    const top = Math.max(...above.map(e=>e.getBoundingClientRect().bottom))+margin;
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
    stayed += dt;
    if (!alpha) {
      side = {left:-1,right:1}[wanted] ?? side;
      if (!beside(side).free && beside(-side).free) side = -side;
      stayed = 0;
      moving = false;
    } else if (stayed>settle && !beside(side).free && beside(-side).free) moving = true;
    alpha = clamp(alpha+(wanted && !moving ? dt : -dt)/fade,0,1);
    const at = beside(side);
    if (wanted) element.dataset.way = wanted;
    element.style.opacity = alpha.toFixed(2);
    element.style.translate = (at.x-half).toFixed(1)+'px '+(at.y-half).toFixed(1)+'px';
  };
}
