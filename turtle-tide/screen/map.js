import { charting } from './chart.js';
import { clamp } from '../sea/sand.js';

const covers = [24,17]; // About how far a place reaches from its middle, across and up, when it's largest.
// The words by the turtle.
export const here = {
  words:'You are here',
  smallest:14, // Pixels tall, however small the map is,
  least:12, // or this many of the map's units.
  wide:7.6, tall:1.75, // The bubble, for each unit of the words' height.
  edge:5, // It's at least this far inside the map,
  gap:9, // and its tail is about this long.
  turtle:25 // How far the turtle reaches from its middle.
};

const n = v=>v.toFixed(1);

// How much two boxes overlap, each given by its middle and how far it reaches.
const shared = (a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x-a.w,b.x-b.w))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y-a.h,b.y-b.h));

// Where the bubble goes: beside the turtle, wherever it hides the least. Returns its middle,
// how far it reaches, and the three corners of its tail.
export function bubble({width,height,turtle,spots,size:grown},palm,size) {
  const w = size*here.wide/2, h = size*here.tall/2, angle = turtle.turn*Math.PI/180;
  const front = {x:turtle.x+36*Math.sin(angle),y:turtle.y-36*Math.cos(angle),w:9,h:9};
  const body = {...turtle,w:here.turtle,h:here.turtle};
  let best, least = Infinity;
  for (let i=0; i<24; i++) {
    const a = i*Math.PI/12, across = Math.sin(a), up = -Math.cos(a);
    // As near as it can be on this side without touching the turtle.
    const away = Math.min((w+here.turtle)/Math.max(.001,Math.abs(across)),(h+here.turtle)/Math.max(.001,Math.abs(up)))+here.gap;
    const at = {x:clamp(turtle.x+away*across,w+here.edge,width-w-here.edge),y:clamp(turtle.y+away*up,h+here.edge,height-h-here.edge),w,h};
    // Straight above or below is easiest to follow, so it's used when there's nothing in the way.
    const cost = 50*shared(at,body)+3*shared(at,front)+3*shared(at,palm)+spots.reduce((sum,s)=>sum+shared(at,{...s,w:covers[0]*grown,h:covers[1]*grown}),0)+12*Math.abs(across)+(up>0 ? 5 : 0);
    if (cost<least) [best,least] = [at,cost];
  }
  // The tail starts inside the bubble, so that there's no line across it.
  const x = clamp(turtle.x,best.x-w+size,best.x+w-size), y = clamp(turtle.y,best.y-h+size*.5,best.y+h-size*.5);
  const dx = turtle.x-x, dy = turtle.y-y, far = Math.hypot(dx,dy), side = size*.42;
  const tip = Math.max(0,far-.8*here.turtle)/far;
  return {...best,tail:[[x-dy/far*side,y+dx/far*side],[x+dx*tip,y+dy*tip],[x+dy/far*side,y-dx/far*side]]};
}

// Where the palm tree is, and how far it reaches. It's straight across from the turtle, because any
// part of the beach will do, or to one side of a turtle that's close to the beach.
export function palmBy({width,height,sand,turtle}) {
  const aside = turtle.y>height-105 ? (turtle.x<width/2 ? 52 : -52) : 0;
  const size = sand/charting.sand;
  return {x:clamp(turtle.x+aside,40,width-40),y:height-27*size,w:22*size,h:25*size,foot:height-10*size,size};
}

// Shows the map on the pause screen, as large as fits in its element. `view` works out what's on a
// map of any size, and `draw` makes the picture of it. The words go over that, so they're always sharp.
// Returns where everything went.
export function drawMap(element,{view:chart,draw}) {
  const {clientWidth:across = charting.width,clientHeight:up = charting.height} = element;
  const scale = Math.max(.1,Math.min(across/charting.width,up/charting.height));
  const view = chart({width:Math.min(charting.widest,across/scale),height:Math.min(charting.tallest,up/scale)});
  const {width,height,words} = view;
  const palm = palmBy(view);
  const size = Math.max(here.least,here.smallest/scale), {x,y,w,h,tail} = bubble(view,palm,size);
  const corners = tail.map(p=>p.map(n).join(' ')).join('L'), fit = `style="width:${n(width*scale)}px;height:${n(height*scale)}px"`;
  element.setAttribute('aria-label','Map. '+words);
  element.innerHTML = `<canvas ${fit}></canvas><svg ${fit} viewBox="0 0 ${n(width)} ${n(height)}">
    <g class="here"><path d="M${corners}Z"/><rect x="${n(x-w)}" y="${n(y-h)}" width="${n(2*w)}" height="${n(2*h)}" rx="${n(h*.8)}"/><path class="inside" d="M${corners}Z"/>
    <text x="${n(x)}" y="${n(y+size*.35)}" font-size="${n(size)}">${here.words}</text></g></svg>`;
  draw(element.querySelector('canvas'),view,{x:palm.x,y:palm.foot,size:palm.size},scale);
  return {view,palm,scale};
}
