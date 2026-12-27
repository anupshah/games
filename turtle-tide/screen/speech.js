import { headroom, screen } from './screen.js';
import { clamp } from '../turtle/swim.js';

const margin = 12; // Pixels to leave clear on every side.
const tail = 17; // Pixels below the bubble for its tail.

// Keep the turtle's speech bubble above its head, and inside the screen.
export function speech(camera) {
  const element = document.getElementById('speech');
  const bars = document.querySelector('.instruments');
  const project = screen(camera);
  return function(mouth) {
    const {x,y} = project(mouth.x,mouth.y+headroom,mouth.z);
    const width = element.offsetWidth, height = element.offsetHeight, round = height/2;
    const left = clamp(x-width/2,margin,innerWidth-width-margin);
    const top = Math.max(bars.getBoundingClientRect().bottom+margin,y-height-tail);
    element.style.translate = left.toFixed(1)+'px '+top.toFixed(1)+'px';
    element.style.setProperty('--tail',clamp(x-left,round,width-round).toFixed(1)+'px');
  };
}
