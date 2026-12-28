import { bends } from './chart.js';
import { entries } from './book.js';

// Tapping the map on the pause screen to find out what each thing is. The welcome screen's map is only a picture.

const wiki = page=>'https://en.wikipedia.org/wiki/'+page;

// The words for the things on the map that the ocean book doesn't have, so they never count towards it. They're
// drafts until the player approves them. Each sentence has the pages that it was checked against, and one with no
// page is only about what happens in the game.
export const sights = {
  pillars:{name:'Rock pillars', says:[
    ['Tall rocks stand up from the sea bed here.'],
    ['There’s a way to swim between them. Can you find it?']
  ]},
  bank:{name:'Coral bank', link:'Coral', says:[
    ['Coral grows all over these tall rocks.'],
    ['Coral is made of lots of tiny animals.','https://oceanservice.noaa.gov/facts/coral.html']
  ]},
  reef:{name:'Shallow reef', link:'Coral_reef', says:[
    ['Lots of small animals make their homes in a coral reef.','https://floridakeys.noaa.gov/corals/coralreefs.html'],
    ['Reef coral needs light, so it likes clear water.','https://oceanservice.noaa.gov/facts/coralwaters.html']
  ]},
  current:{name:'The great current', link:'Ocean_current', says:[
    ['This is a river of fast water. Swim in and it whooshes you along!'],
    ['Real currents move sea water from one place to another.','https://oceanservice.noaa.gov/facts/current.html']
  ]},
  current2:{name:'The twisty current', says:[
    ['This current twists between the rocks and takes you back towards the beach.'],
    ['Swim in for a ride. You can swim out at any time!']
  ]},
  beach:{name:'The beach', link:'Beach', says:[
    ['Coconut palms often grow by warm seas.',wiki('Coconut')],
    ['Mother turtles like you crawl up sandy beaches to lay their eggs.','https://www.fisheries.noaa.gov/species/olive-ridley-turtle']
  ]}
};
export const words = {hint:'Tap an item to learn more', turtle:'You, the turtle'};

// What a place's picture shows: the name of one of the sights above, or of an entry in the ocean book.
export function sightOf(look) {
  const [group] = look.split('/');
  if (group==='start' || group==='channel') return 'pillars';
  if (['headland','terrace','garden'].includes(group)) return 'reef';
  return group==='mount' ? 'hill' : group;
}

export const reach = 22; // Pixels from the middle of a thing that a tap still finds it, which makes it 44 across.
const along = 6; // A line or the sand counts as this much further off than it is, so a picture on it can still be tapped.
const sandy = 16; // and anywhere on the sand counts as this far from the beach.
const strip = 30; // Far out the beach is thin, so at least this much of the bottom of the map counts as sand.

function toLine([x,y],[a,b],[c,d]) {
  const dx = c-a, dy = d-b, t = Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy || 1)));
  return Math.hypot(x-a-t*dx,y-b-t*dy);
}
function away(thing,x,y) {
  if (thing.line) return along+Math.min(...thing.line.slice(1).map((end,i)=>toLine([x,y],thing.line[i],end)));
  const off = Math.hypot(x-thing.x,y-thing.y);
  return thing.sand!==undefined && y>=thing.sand ? Math.min(off,sandy) : off;
}
// The thing nearest to a tap, or nothing if none is near.
export function nearest(things,x,y) {
  let best, least = reach;
  for (const thing of things) {
    const off = away(thing,x,y);
    if (off<=least) [best,least] = [thing,off];
  }
  return best;
}

// Everything on a map that can be tapped, in pixels from its top left corner. `x` and `y` are where its button goes.
export function things({width,height,sand,turtle,spots,lines},palm,scale) {
  const px = v=>v*scale;
  const found = spots.map(({id,look,x,y})=>({id,sight:sightOf(look),look,x:px(x),y:px(y)}));
  found.push({id:'turtle',sight:'turtle',x:px(turtle.x),y:px(turtle.y)});
  for (const {id,line} of lines) {
    const seen = line.filter(p=>p.x>0 && p.x<width && p.y>0 && p.y<height);
    if (!seen.length) continue;
    // Its button goes where it's furthest from everything else.
    const clear = p=>Math.min(...found.map(t=>Math.hypot(px(p.x)-t.x,px(p.y)-t.y)));
    const at = seen.reduce((best,p)=>clear(p)>clear(best) ? p : best);
    found.push({id,sight:id,x:px(at.x),y:px(at.y),line:line.map(p=>[px(p.x),px(p.y)])});
  }
  found.push({id:'beach',sight:'beach',x:px(palm.x),y:px(palm.y),sand:Math.min(px(height-sand),px(height)-strip)});
  return found;
}

// A small map with only one thing on it, for the picture in its panel.
export function closeUp(sight,look) {
  const beach = sight==='beach', current = sight==='current' || sight==='current2', [width,height] = beach || current ? [96,64] : [72,48];
  const view = {width,height,size:1,sand:beach ? 50 : .5,shallows:-12,turtle:{x:-300,y:height/2,turn:0},lines:[],
    spots:look ? [{look,x:width/2,y:height*.55}] : []};
  if (current) view.lines.push({id:sight,line:Array.from({length:bends},(_,i)=>{
    const t = i/(bends-1);
    return {x:width*(1.4*t-.2),y:height*(.5+.18*Math.sin(2*Math.PI*t))};
  })});
  return {view,palm:{x:width/2,y:height*.8,size:beach ? 1 : 0}};
}

const finger = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14V5a2 2 0 0 1 4 0v6l5 1q2 .5 1.500 3L18 21h-7l-5-6q1-2 3-1z"/></svg>';

// Puts a button over each thing on the map that drawMap has just drawn in `element`. `map.show` opens the panel, and
// `map.redraw` draws the dive again.
export function tappable(element,drawn,{show,draw,redraw}) {
  if (!show) return;
  const {view,palm,scale} = drawn, all = things(view,palm,scale), layer = document.createElement('div');
  layer.className = 'taps';
  layer.style.width = (view.width*scale).toFixed(1)+'px';
  layer.style.height = (view.height*scale).toFixed(1)+'px';

  // The picture in the panel is drawn the same way as the map, so it matches what was tapped.
  const sketch = (sight,look)=>canvas=>{
    const {view,palm} = closeUp(sight,look), small = document.createElement('canvas');
    draw(small,view,palm,canvas.width/view.width/Math.min(devicePixelRatio,2));
    canvas.getContext('2d').drawImage(small,0,0,canvas.width,canvas.height);
    redraw(); // The small map was drawn on the dive's own canvas.
  };
  function open({id,sight,look}) {
    const own = sights[sight];
    // The map may have been drawn again while the panel was open.
    show(sight,{own:own && {...own,draw:sketch(sight,look)},then:()=>element.querySelector('[data-id="'+id+'"]')?.focus({preventScroll:true})});
  }
  const buttons = all.map(thing=>{
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.id = thing.id;
    button.style.left = thing.x.toFixed(1)+'px';
    button.style.top = thing.y.toFixed(1)+'px';
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-label',thing.sight==='turtle' ? words.turtle : (sights[thing.sight] ?? entries[thing.sight]).name);
    return button;
  });
  layer.addEventListener('click',event=>{
    // A key press has no place, so it opens the button that has the focus. A tap opens whatever is nearest to it.
    const box = layer.getBoundingClientRect();
    const thing = event.detail ? nearest(all,event.clientX-box.left,event.clientY-box.top) : all[buttons.indexOf(event.target)];
    if (thing) open(thing);
  });
  const hint = document.createElement('p');
  hint.innerHTML = finger+' '+words.hint;
  hint.setAttribute('aria-hidden',true);
  hint.dataset.side = palm.x<view.width/2 ? 'right' : 'left'; // Away from the palm tree.
  layer.append(...buttons,hint);
  element.append(layer);
}
