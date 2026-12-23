import { charting } from './chart.js';
import { clamp } from './sand.js';

// The pictures in pictures/map.webp, in rows. pictures/index.html makes that file from the
// game's own models, in this order. The strip along the bottom of it is sand.
export const pictures = ['turtle','headland','terrace','garden','mount','start','channel/0','channel/1',...Array.from({length:10},(_,k)=>'bank/'+k)];
export const columns = 5, cell = [160,128], sheet = [800,704];
const drawn = {place:.34, turtle:.41}; // How big they are on the map: its own units for each pixel of the file.
const covers = [24,17]; // About how far one reaches from its middle, across and up.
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
function picture(name,{x,y},size,turn = 0) {
  const k = pictures.indexOf(name), [w,h] = cell;
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${size}) rotate(${turn})" clip-path="url(#cell)"><use href="#sheet" x="${-(k%columns+.5)*w}" y="${-(Math.floor(k/columns)+.5)*h}"/></g>`;
}

// How much two boxes overlap, each given by its middle and how far it reaches.
const shared = (a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x-a.w,b.x-b.w))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y-a.h,b.y-b.h));

// Where the bubble goes: beside the turtle, wherever it hides the least. Returns its middle,
// how far it reaches, and the three corners of its tail.
export function bubble({width,height,turtle,spots},palm,size) {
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
    const cost = 50*shared(at,body)+3*shared(at,front)+3*shared(at,palm)+spots.reduce((sum,s)=>sum+shared(at,{...s,w:covers[0],h:covers[1]}),0)+12*Math.abs(across)+(up>0 ? 5 : 0);
    if (cost<least) [best,least] = [at,cost];
  }
  // The tail starts inside the bubble, so that there's no line across it.
  const x = clamp(turtle.x,best.x-w+size,best.x+w-size), y = clamp(turtle.y,best.y-h+size*.5,best.y+h-size*.5);
  const dx = turtle.x-x, dy = turtle.y-y, far = Math.hypot(dx,dy), side = size*.42;
  const tip = Math.max(0,far-.8*here.turtle)/far;
  return {...best,tail:[[x-dy/far*side,y+dx/far*side],[x+dx*tip,y+dy*tip],[x+dy/far*side,y-dx/far*side]]};
}

// Draws the map on the pause screen, as large as fits in its element. `chart` works out what's
// on a map of any size. The picture of the beach and the colours are in the page.
export function drawMap(element,chart) {
  const {clientWidth:across = charting.width,clientHeight:up = charting.height} = element;
  const scale = Math.max(.1,Math.min(across/charting.width,up/charting.height));
  const view = chart({width:Math.min(charting.widest,across/scale),height:Math.min(charting.tallest,up/scale)});
  const {width,height,turtle,spots,shallows,words} = view, shore = height-charting.sand;
  // The palm tree is straight across from the turtle, because any part of the beach will do.
  const palm = {x:clamp(turtle.x,40,width-40),y:height-20,w:22,h:20};
  const size = Math.max(here.least,here.smallest/scale), {x,y,w,h,tail} = bubble(view,palm,size);
  const pale = Math.min(shallows,shore-20)-22, corners = tail.map(p=>p.map(n).join(' ')).join('L');
  const waves = (y,high)=>`M-10 ${n(y)}`+`q26 ${-high} 53 0t53 0`.repeat(Math.ceil(width/106)+1);
  element.setAttribute('aria-label','Map. '+words);
  element.innerHTML = `<svg style="width:${n(width*scale)}px;height:${n(height*scale)}px" viewBox="0 0 ${n(width)} ${n(height)}">
    <rect width="100%" height="${n(pale)}" fill="url(#deep)"/>
    <g transform="translate(0 ${n(pale)})"><rect width="100%" height="${n(Math.min(140,height-pale))}" fill="url(#seabed)"/></g>
    <rect y="${n(pale-.5)}" width="100%" height="${n(shore+12-pale)}" fill="url(#shallows)"/>
    <path d="${waves(shore+5,9)}V${height+9}H-10Z" fill="url(#sand)"/>
    <path class="foam" d="${waves(shore+5,9)}"/><path class="foam wet" d="${waves(shore+10,8)}"/>
    <rect y="${n(shore+12)}" width="100%" height="60" fill="url(#grains)"/>
    <use href="#beach" x="${n(palm.x)}" y="${n(palm.y)}"/>
    ${spots.map(s=>picture(s.look,s,drawn.place)).join('')}
    <use href="#facing" transform="translate(${n(turtle.x)} ${n(turtle.y)}) rotate(${turtle.turn})"/>
    ${picture('turtle',turtle,drawn.turtle,turtle.turn)}
    <g class="here"><path d="M${corners}Z"/><rect x="${n(x-w)}" y="${n(y-h)}" width="${n(2*w)}" height="${n(2*h)}" rx="${n(h*.8)}"/><path class="inside" d="M${corners}Z"/>
    <text x="${n(x)}" y="${n(y+size*.35)}" font-size="${n(size)}">${here.words}</text></g></svg>`;
}
