import { diversNear } from '../people/divers.js';
import { homesNear, kinds as curious, moveIn } from '../life/curious-fish.js';
import { fishes, groupsNear, joinReef, pillarsNear } from '../life/reef-fish.js';
import { patchOn, bleaching } from '../sea/bleaching.js';
import { forest, larder, nests, urchins } from '../sea/kelp.js';
import { reefAt, reefsNear, wrecksNear } from '../sea/reef-places.js';
import { entries } from '../screen/book.js';
import { inView } from '../life/encounters.js';
import { inSight } from '../screen/nearby.js';
import { advance, clearLine, deepest, from, turnRate } from '../turtle/swim.js';

// The way to something that isn't in the ocean book yet, for a player who has asked to be shown. It leads to the thing itself
// while there's one about, and otherwise to where it lives. Animals that only visit are called in. Distances are in metres
// and times in seconds.
export const seeking = {
  again:30, // It calls again this often while there's none about, because something else may have been in the way.
  search:420, // The furthest it looks for a home.
  spacing:60, // How far apart it looks.
  look:.5, // How often it looks.
  close:35, // A reef animal that lives further off than this moves in on the nearest coral instead,
  coral:250, // if there's any this near.
  touching:4, // This near one, it counts as found even if it's off the screen or behind coral. "Show me" goes to see it.
  reach:6, // This near one that's in sight, it's found. From further off it's too small among the coral to be sure of.
  hold:.8, // An arrow stays at least this long, so that it doesn't flicker.
  detour:60, // Nearer than this, it leads round whatever is in the way,
  steps:[6,11,18], // by way of a place this far off.
  blind:30, // A place that it can't be seen from either counts as this much further.
  turns:24, // Steps of a thirtieth of a second that a turn is tried for, to see that no rock would push the turtle back.
  near:25, // Closer than this it says to dive or climb. Further off the arrow only turns.
  lined:2.5 // This close to the way ahead there's no arrow.
};
const ways = {left:'Left',right:'Right',up:'Up',down:'Down',ahead:'This way'};
// The words by the arrow. `called` is the name as the book has it in a sentence, such as 'a seahorse'.
const the = called=>called.replace(/^(a|an|this) /,'the ');
export const says = (way,called,metres)=>ways[way]+' to '+the(called)+'!\n'+metres+' m';
export const coming = called=>'Keep swimming for\n'+the(called)+'!';

// Which of the dive's visitors brings each kind, and what it knows that kind as.
export const callers = {
  humpback:['faraway','humpbacks'], white:['encounters','white'], tiger:['encounters','tiger'], mauve:['encounters','jellyfish'],
  moonjelly:['wall'], dolphin:['pod'], ridley:['mates'], flyingfish:['flyers'], whaleshark:['harmless','whaleshark'],
  sunfish:['harmless','sunfish'], submarine:['harmless','submarine'], nurse:['harmless','nurse'], blacktip:['tip'],
  diver:['visit'], ship:['ships','ship'], net:['ships','net'], hatch:['ships','net'],
  ...Object.fromEntries(['cup','shoe','bag','bottle','can','wrapper','straw','rings'].map(kind=>[kind,['litter',kind]]))
};
// These only come over deep water, so the way to them starts by going out.
const offshore = {z:-340,kinds:['humpback','dolphin','ridley','whaleshark','sunfish','submarine','white','tiger','mauve','moonjelly','flyingfish','silver','ship','net','hatch','comb','straw','cup','shoe','bag']};

// A place to swim to first, when there's something in the way: the shortest way round with a clear line on both sides of it.
export function around(body,at) {
  if (clearLine(body,at)) return at;
  let best = at, least = Infinity;
  for (const far of seeking.steps) for (let i=1; i<12; i++) for (const side of [-1,1]) {
    const a = body.heading+side*i*Math.PI/12, p = {x:body.x+far*Math.sin(a),z:body.z-far*Math.cos(a),depth:body.depth};
    const length = far+Math.hypot(at.x-p.x,at.z-p.z);
    if (length>=least || !clearLine(body,p)) continue;
    // Round a long wall it can take more than one of these.
    const cost = clearLine(p,at) ? length : length+seeking.blind;
    if (cost<least) [best,least] = [p,cost];
  }
  return best;
}
// Whether the game would push the turtle back if it turned to this side now, -1 for left.
export function walled(body,side) {
  const trial = {...body,avoid:0};
  for (let i=0; i<seeking.turns; i++) {
    advance(trial,side,0,1/30);
    if (trial.avoid && trial.avoid!==side) return true;
  }
  return false;
}
// The nearest of some places to the turtle.
const nearest = ({x,z},list)=>list.reduce((best,p)=>p && (!best || Math.hypot(p.x-x,p.z-z)<Math.hypot(best.x-x,best.z-z)) ? p : best,null);
// Look in wider and wider rings until `find` has something.
function search(body,find) {
  for (let far=0; far<=seeking.search; far+=seeking.spacing) {
    const points = far ? Array.from({length:8},(_,i)=>({x:body.x+far*Math.sin(i*Math.PI/4),z:body.z-far*Math.cos(i*Math.PI/4),depth:body.depth})) : [body];
    const found = nearest(body,points.flatMap(find));
    if (found) return found;
  }
  return null;
}
const wreck = i=>({...reefAt('wreck',i,0),depth:6});

// Where to find a fish that lives on the reefs: one that's close already, or one that moves in on the nearest coral.
function onCoral(kind,body) {
  const lives = p=>[...groupsNear(p),...homesNear(p)].filter(h=>h.kind===kind);
  const near = nearest(body,lives(body));
  if (near && Math.hypot(near.x-body.x,near.z-body.z)<seeking.close) return near;
  const away = p=>Math.hypot(p.x-body.x,p.z-body.z);
  const reefs = reefsNear(body,seeking.coral).filter(r=>!/^(wreck|kelp)/.test(r.id)).map(place=>({place,far:away(place)-place.reach}));
  const pillars = curious[kind] ? pillarsNear(body).map(place=>({place,far:Math.min(...place.rocks.map(away)),pillars:true})) : [];
  for (const {place,pillars:tall} of [...reefs,...pillars].sort((a,b)=>a.far-b.far)) {
    const home = curious[kind] ? moveIn(kind,place,tall) : joinReef(kind,place);
    if (home) return near && away(near)<away(home) ? near : home;
  }
  // Far out at sea there may be none, so then it's the way back to where the reefs are thick.
  return near ?? search(body,lives) ?? search({x:body.x,z:0,depth:body.depth},lives);
}

// Where one kind lives, or null if it has no home to go to. `finders` has the ones that only the files that draw know about.
export function homeOf(kind,body,world=1,finders={}) {
  if (finders[kind]) return search(body,finders[kind]);
  switch (kind) {
    case 'trader': return wreck(0);
    case 'galleon': return wreck(1);
    case 'jars': return wreck(2);
    case 'wreck': return nearest(body,[0,1,2].map(wreck));
    case 'hill': return search(body,p=>reefsNear(p,0).filter(r=>r.id.startsWith('deep/')).map(r=>({x:r.x,z:r.z,depth:6})));
    case 'kelp': return {x:forest.at.x,z:forest.at.z,depth:4};
    case 'urchin': return nearest(body,urchins);
    case 'otter': return nearest(body,larder);
    case 'garibaldi': return nearest(body,nests);
    case 'coral': return {...patchOn(reefAt(...bleaching.first.id.split('/').map((v,i)=>i ? Number(v) : v))),depth:4};
    case 'diver': return search(body,p=>diversNear(p,0,world));
    case 'nurse': case 'blacktip': case 'flashlight': return search(body,p=>reefsNear(p,0).map(r=>({x:r.x,z:r.z,depth:5})));
  }
  if (offshore.kinds.includes(kind)) return body.z>offshore.z ? {x:body.x,z:offshore.z-40,depth:body.depth} : null;
  if (callers[kind]) return null;
  return curious[kind] || fishes[kind] ? onCoral(kind,body) : null;
}

export class Seek {
  kind = ''; // What's being looked for, or ''.
  way = ''; // 'up', 'down', 'left', 'right', 'ahead' or ''.
  words = '';
  #home = null; #next = null; #look = 0; #call = 0; #live = null; #age = 0;

  start(kind) {
    Object.assign(this,{kind,way:'',words:''});
    this.#home = this.#next = this.#live = null;
    this.#look = this.#call = 0;
    this.#age = seeking.hold;
  }
  stop() { this.start(''); }

  // `clear` is false while anything else needs the player, which hides the arrow and not the find, and `about` gives each one of this kind that's in the water,
  // as {x, depth, z}. `call` is told when to bring one. Returns true once the turtle has got to one, and can see it.
  advance(body,{clear,about,call,world,finders},dt) {
    if (!this.kind) return false;
    if (!clear) {
      this.way = this.words = '';
      if ((this.#look -= dt)<=0) {
        this.#look = seeking.look;
        this.#live = nearest(body,about(this.kind));
      }
      return this.#reached(body);
    }
    if ((this.#look -= dt)<=0) {
      this.#look = seeking.look;
      this.#live = nearest(body,about(this.kind));
      // A home is chosen once, or the arrow would swing from one to another as the turtle swims. Out to sea is only a
      // direction, so that one moves with the turtle.
      if (this.#live || !this.#home || this.#home.live || offshore.kinds.includes(this.kind)) this.#home = this.#live ? {...this.#live,live:true} : homeOf(this.kind,body,world,finders);
      const at = this.#home && {...this.#home,depth:this.#home.depth ?? body.depth};
      this.#next = at && (Math.hypot(at.x-body.x,at.z-body.z)<seeking.detour ? around(body,at) : at);
    }
    if ((this.#call -= dt)<=0 && !this.#live) {
      this.#call = seeking.again;
      call(this.kind);
    }
    const was = this.way;
    this.#aim(body);
    this.#age += dt;
    // A turn that a rock would undo goes at once. Anything else waits its while.
    if (was && this.way!==was && this.#age<seeking.hold && !(this.way==='ahead' && ['left','right'].includes(was) && walled(body,was==='left' ? -1 : 1))) this.way = was;
    if (this.way!==was) this.#age = 0;
    const {called} = entries[this.kind], at = this.#home;
    if (at && this.way) this.words = says(this.way,called,Math.round(from(body,{...at,depth:at.depth ?? body.depth}).away));
    else if (!at) [this.way,this.words] = ['ahead',coming(called)];
    else this.words = '';
    return this.#reached(body);
  }

  #reached(body) {
    const at = this.#live;
    // The hatch is only found by going through it.
    if (!at || this.kind==='hatch') return false;
    const {away} = from(body,at);
    return away<seeking.touching || away<seeking.reach && inView(body,at.x,at.depth,at.z) && inSight(body,at);
  }

  #aim(body) {
    const at = this.#next;
    if (!at) return this.way = '';
    const {side,down,ahead} = from(body,at,body.heading+body.turn*turnRate*.3);
    const flat = Math.hypot(ahead,side), radius = body.speed/turnRate;
    // It doesn't say to dive into coral that's holding the turtle up.
    let below = flat<seeking.near ? down : 0;
    if (below>0 && deepest(body)-body.depth<.3) below = 0;
    // One that's straight behind has no side to speak of, so turn right. One that's just beside can't be turned to, so swim
    // on and come round again.
    let turn = ahead<0 && Math.abs(side)<-ahead*.2 ? this.way==='left' ? 'left' : 'right' : side<0 ? 'left' : 'right';
    const lined = Math.abs(side)<seeking.lined+Math.max(0,ahead)*.08 && ahead>0;
    const tight = Math.hypot(ahead,Math.abs(side)-radius)<radius;
    if (lined || tight) turn = '';
    else if (walled(body,turn==='left' ? -1 : 1)) turn = ''; // Swim on until there's room.
    const climb = Math.abs(below)>=seeking.lined && (!turn || Math.abs(below)>Math.abs(side));
    this.way = climb ? below<0 ? 'up' : 'down' : turn || 'ahead';
  }
}
