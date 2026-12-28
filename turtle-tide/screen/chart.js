import { channelsNear, middle, onBank, placeOf, placesNear, visit } from '../sea/areas.js';
import { banks } from '../sea/banks.js';
import { kinds } from '../sea/coral-reef.js';
import { currents } from '../rides/current.js';
import { farOut, homing } from '../dive/homeward.js';
import { center } from '../sea/outcrops.js';
import { beside, kelpNear, reefAt, reefsNear } from '../sea/reef-places.js';
import { clamp, turned } from '../sea/sand.js';
import { sites } from '../sea/wrecks.js';

// Every value that sets what counts as found, and what the map shows, is here. In the
// world distances are in metres, and on the map they're in its own units.
export const charting = {
  close:18, // A place is found once the turtle has been this near its edge, so it has had a good look.
  every:.5, // Seconds between looking for new ones.
  kept:300, // Only this many places are saved, besides the wrecks, the kelp and the currents. The ones found longest ago go first.
  farthest:400, // No saved place can be more squares away than this, or finding it would take too long.
  width:320, height:236, // The smallest it is. One of these grows to fill the room there is,
  widest:460, tallest:330, // up to this.
  top:27, side:27, // Room for a picture at the edges.
  sand:50, // How tall the beach along the bottom is when the turtle is near it.
  least:270, // The map always goes at least this far out,
  ahead:1.3, // or this many times as far as the turtle, so there's sea in front of it.
  // Once the kelp forest is found, the map slides to show it, and goes further out if it has to. `behind` is the sea it
  // keeps on the turtle's other side. Where it would have to go further than `stretched`, everything would be too small,
  // and the forest is left off.
  behind:70, stretched:450, inset:36, // The forest's picture is wide, so it stays this far inside the edge.
  // Further out the map shows more of the sea, so everything but the turtle is smaller. The beach
  // and its palm tree shrink as much as the sea does, which makes the distance plain. Places shrink
  // less than that, or they'd be specks.
  places:.5, // The power of the sea's scale that they follow,
  gaps:.4, // and the one for the room between them. It's less, so that many of them aren't a clutter.
  tiniest:.2, // The sea's scale stops counting here, about a kilometre out.
  apart:[46,33], // Two pictures are at least this far apart, across or up, near the beach.
  clear:[19,17] // This much room for the turtle, and for a picture beside it. The place it's at is moved a little to be there.
};
// The places in `?try=map`, all on one way out from the shallows.
export const trial = ['start','shelf/0/0','shelf/-1/0','channel/0','wreck/0/0','bank/7/0/0','bank/5/0/-1','bank/0/0/-2','deep/0/1'];
// The ones in `?try=places`, as if from many dives.
export const plenty = ['start',...currents.map(c=>c.id),'kelp/0/0',...sites.map((_,i)=>'wreck/'+i+'/0'),...[0,1,2,3].map(n=>'channel/'+n),...[-2,-1,0,1,2].flatMap(i=>['shelf/'+i+'/0',
  ...[0,1,2,3].flatMap(j=>['deep/'+i+'/'+j,...banks.map((_,k)=>['bank',k,i,-j].join('/'))])])];

const isRare = ({id})=>/^(wreck|kelp)\b/.test(id) || rivers.has(id); // There are only a few of these.

// The rows of pillars, as the length and width of a box around them.
const rows = {start:{from:10,to:37,wide:9}, channel:{from:middle-26,to:middle+26,wide:12}};
const row = (id,origin,{from,to,wide},look = id)=>({id,look,x:center((from+to)/2),z:-origin-(from+to)/2,long:(to-from)/2,wide});
// Each current is found independently and drawn along its whole length. Keep the original saved id.
export const bends = 45;
const rivers = new Map(currents.map(({id,way,river,nearest})=>[id,{
  id,look:'current',...way.at(river.long/2),away:(x,z)=>nearest(x,z).far-river.wide,
  line:Array.from({length:bends},(_,i)=>way.at(i*river.long/(bends-1)))
}]));
const channel = n=>row('channel/'+n,visit(n).origin,rows.channel,'channel/'+visit(n).kind);
const opening = row('start',0,rows.start);
const bank = place=>({id:['bank',place.k,place.i,place.j].join('/'),look:'bank/'+place.k,x:place.x,z:place.z,radius:place.radius});
function reef(place) {
  const [left,back,right,front] = kinds[place.k].box, [x,z] = onBank(place,(left+right)/2,(back+front)/2);
  return {id:place.id,look:kinds[place.k].name,x,z,place};
}
function away(p,{x,z}) {
  if (p.line) return p.away(x,z);
  if (p.place) return beside(p.place,{x,z});
  const dx = Math.abs(x-p.x), dz = Math.abs(z-p.z);
  return p.radius ? Math.hypot(dx,dz)-p.radius : Math.hypot(Math.max(0,dx-p.wide),Math.max(0,dz-p.long));
}
export function placesBy(point) {
  const near = charting.close;
  return [opening,...rivers.values(),...channelsNear(-point.z,40+near).map(({n})=>channel(n)),
    ...banks.flatMap((_,k)=>placesNear(k,point,near+30).map(bank)),...[...reefsNear(point,near),...kelpNear(point,near)].map(reef)].filter(p=>away(p,point)<near);
}

// The place with this id, or null if there isn't one. Anything could be in the storage.
export function placeAt(id) {
  if (id==='start') return opening;
  if (rivers.has(id)) return rivers.get(id);
  const [group,...parts] = String(id).split('/');
  if (!parts.every(p=>/^(0|-?[1-9]\d{0,3})$/.test(p))) return null;
  const n = parts.map(Number);
  if (n.some(v=>Math.abs(v)>charting.farthest)) return null;
  if (group==='channel' && n.length===1 && n[0]>=0) return channel(n[0]);
  if (group==='bank' && n.length===3 && banks[n[0]]) {
    const place = placeOf(...n);
    return place && bank(place);
  }
  if (!['shelf','lagoon','deep','wreck','kelp'].includes(group) || n.length!==2 || ['shelf','wreck','kelp'].includes(group) && n[1]) return null;
  const place = reefAt(group,...n);
  return place && reef(place);
}

// The reefs and pillars found so far, over any number of dives.
export class Chart {
  found = new Map();
  fresh = false; // Whether any aren't saved yet.
  constructor(ids = []) { this.add(ids); }

  add(ids) {
    for (const id of ids) {
      const place = !this.found.has(id) && placeAt(id);
      if (place) this.found.set(id,place);
    }
  }
  look(body) {
    for (const place of placesBy(body)) if (!this.found.has(place.id)) {
      this.found.set(place.id,place);
      this.fresh = true;
    }
  }
  // `latest` has the places saved by now, because another tab may have added some.
  save(latest,write) {
    if (!this.fresh) return;
    const mine = [...this.found.keys()];
    this.add(latest());
    const others = [...this.found.keys()].slice(mine.length);
    // A wreck, the kelp or a current is never the one that's left out.
    const all = [...others,...mine], old = all.length-charting.kept, kept = old>0 ? all.filter((id,i)=>i>=old || isRare({id})) : all;
    if (write(kept.slice(-charting.kept-sites.length-1-rivers.size))) this.fresh = false;
  }

  // What the map shows: the turtle and the places around it, with the beach along the bottom.
  // `lines` holds the currents found so far. `look` is the name of a place's picture. `sand` is how tall the beach is, and `size` how large
  // the places are next to how they look near the beach.
  view({x,z,heading},{width,height} = charting) {
    const {top,side,least,ahead} = charting;
    const shore = Math.max(25,z+20), shrink = tall=>Math.max(charting.tiniest,least/tall);
    let tall = Math.max(least,ahead*(shore-z)), reach;
    const kelp = this.found.get('kelp/0/0');
    if (kelp) {
      // The most units a metre can be, with both the turtle and the forest on the map.
      const across = width-side-charting.inset, off = Math.abs(kelp.x-x), fits = Math.min(across/(off+charting.behind),(across-side)/off);
      // The beach shrinks as the map goes further out, which leaves a little more room for the sea.
      let far = tall;
      for (let i=0; i<8; i++) far = Math.max(tall,(height-charting.sand*shrink(far)-top)/fits);
      if (far<=Math.max(tall,charting.stretched)) [tall,reach] = [far,kelp.x];
    }
    const shrunk = shrink(tall), sand = charting.sand*shrunk, size = shrunk**charting.places, apart = charting.apart.map(v=>v*shrunk**charting.gaps), clear = charting.clear[0]+charting.clear[1]*size;
    const lowest = height-.88*sand, scale = (height-sand-top)/tall;
    // The way out from the start stays in the middle until the turtle would be too near an edge.
    const most = (width/2-2.5*side)/scale, half = (width/2-charting.inset)/scale;
    let middle = clamp(0,x-most,x+most);
    if (reach!==undefined) middle = clamp(middle,reach-half,reach+half);
    const at = p=>({x:width/2+(p.x-middle)*scale,y:height-sand-(shore-p.z)*scale});
    const turtle = {...at({x,z}),turn:Math.round(turned(heading)*180/Math.PI)};
    const spots = [], from = p=>Math.hypot(p.x-x,p.z-z);
    // Far out they'd be on top of each other, so the one the turtle is at comes first, then the
    // start, then the wrecks and the kelp, because a child will want to go back to them, and then the nearest.
    const places = [...this.found.values()].filter(p=>!p.line).sort((a,b)=>from(a)-from(b)), [nearest] = places;
    places.sort((a,b)=>(b===nearest)-(a===nearest) || (b.id==='start')-(a.id==='start') || isRare(b)-isRare(a));
    for (const place of places) {
      const spot = {id:place.id,look:place.look,...at(place)};
      const dx = spot.x-turtle.x, dy = spot.y-turtle.y, off = Math.hypot(dx,dy);
      if (place===nearest && off<clear) {
        // Under the turtle it would be hidden.
        const [across,up] = off>1 ? [dx/off,dy/off] : [0,1];
        spot.x = clamp(turtle.x+clear*across,side,width-side);
        spot.y = clamp(turtle.y+clear*up,top,lowest);
      }
      if (spot.x<side || spot.x>width-side || spot.y<top || spot.y>lowest) continue;
      if (place!==nearest && off<clear) continue;
      if (spots.some(s=>Math.abs(s.x-spot.x)<apart[0] && Math.abs(s.y-spot.y)<apart[1])) continue;
      spots.push(spot);
    }
    const lines = [...rivers.values()].filter(p=>this.found.has(p.id)).map(({id,line})=>({id,line:line.map(at)}));
    return {width,height,sand,size,turtle,lines,spots:spots.sort((a,b)=>a.y-b.y),shallows:clamp(at({x,z:-homing.home}).y,-12,height-sand),words:describe({x,z,heading},this.found.size)};
  }
}

// The map for someone who can't see it.
export function describe(body,found) {
  const far = Math.ceil(farOut(body)/10)*10, off = turned(Math.PI-body.heading)*180/Math.PI;
  const way = Math.abs(off)<30 ? 'ahead of you' : Math.abs(off)>150 ? 'behind you' : off<0 ? 'to your left' : 'to your right';
  const where = far ? 'The shallows are '+far+' metres away, '+way+'.' : 'You’re in the shallows.';
  return where+' You’ve found '+(found===1 ? '1 place' : (found || 'no')+' places')+'.';
}
