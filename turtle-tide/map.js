import { charting } from './chart.js';

const {width,height,sand} = charting;
// The palm tree is straight across from the turtle, because any part of the beach will do.
const put = (id,{x,y},turn = '')=>`<use href="#${id}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})${turn!=='' ? ` rotate(${turn}) scale(1.15)` : ''}"/>`;

// Draws the map on the pause screen. The pictures are in the page.
export function drawMap(element,{turtle,spots,shallows,words}) {
  const shore = height-sand;
  element.setAttribute('aria-label','Map. '+words);
  element.innerHTML = `<svg viewBox="0 0 ${width} ${height}"><rect class="deep" width="${width}" height="${height}" rx="22"/>
    <path class="shallows" d="M0 ${shallows.toFixed(1)}q40 -9 80 0t80 0 80 0 80 0V${shore+16}H0Z"/>
    <path class="sand" d="M0 ${shore+7}q53 -12 107 0t107 0 106 0V${height-22}q0 22 -22 22H22q-22 0 -22 -22Z"/>
    ${put('beach',{x:Math.max(40,Math.min(width-40,turtle.x)),y:height-20})}
    ${spots.map(s=>put(s.kind,s)).join('')}
    ${put('swimmer',turtle,turtle.turn)}
    <rect class="edge" x="1.5" y="1.5" width="${width-3}" height="${height-3}" rx="21"/></svg>`;
}
