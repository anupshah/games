import { diversNear } from '../people/divers.js';
import { homesNear } from '../life/curious-fish.js';
import { groupsNear } from '../life/reef-fish.js';
import { patchOn, bleaching } from '../sea/bleaching.js';
import { forest, larder, nests, urchins } from '../sea/kelp.js';
import { reefAt, reefsNear, wrecksNear } from '../sea/reef-places.js';
import { stayFor } from '../screen/reading.js';
import { entries } from '../screen/book.js';
import { from, turnRate } from '../turtle/swim.js';

// The way to something that isn't in the ocean book yet, for a player who has asked to be shown. It leads to the thing itself
// while there's one about, and otherwise to where it lives. Animals that only visit are called in. Distances are in metres
// and times in seconds.
export const seeking = {
  again:30, // It calls again this often while there's none about, because something else may have been in the way.
  search:420, // The furthest it looks for a home.
  spacing:60, // How far apart it looks.
  look:1, // How often it looks.
  near:25, // Closer than this it says to dive or climb. Further off the arrow only turns.
  lined:2.5 // This close to the way ahead there's no arrow.
};
export const says = called=>'Follow the arrow to '+called+'!';
export const coming = called=>'Keep swimming! You’ll find '+called+'.';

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
  const lives = p=>[...groupsNear(p),...homesNear(p)].filter(h=>h.kind===kind);
  // Far out at sea there may be none, so then it's the way back to where the reefs are thick.
  return search(body,lives) ?? search({x:body.x,z:0,depth:body.depth},lives);
}

export class Seek {
  kind = ''; // What's being looked for, or ''.
  way = ''; // 'up', 'down', 'left', 'right', 'ahead' or ''.
  words = '';
  #home = null; #look = 0; #call = 0; #read = 0; #live = null;

  start(kind) {
    Object.assign(this,{kind,way:'',words:''});
    this.#home = this.#live = null;
    this.#look = this.#call = this.#read = 0;
  }
  stop() { this.start(''); }

  // `found` says whether it's in the book now, `clear` is false while anything else needs the player, and `about` gives each one
  // of this kind that's in the water, as {x, depth, z}. `call` is told when to bring one.
  advance(body,{found,clear,about,call,world,finders},dt) {
    if (!this.kind) return;
    if (found) return this.stop();
    if (!clear) {
      this.way = this.words = '';
      return;
    }
    if ((this.#look -= dt)<=0) {
      this.#look = seeking.look;
      this.#live = nearest(body,about(this.kind));
      this.#home = this.#live ?? homeOf(this.kind,body,world,finders);
    }
    if ((this.#call -= dt)<=0 && !this.#live) {
      this.#call = seeking.again;
      call(this.kind);
    }
    this.#aim(body);
    const {called} = entries[this.kind], words = this.way ? says(called) : this.#home ? '' : coming(called);
    if (this.words!==words && words) this.#read = 0;
    this.words = this.#read<stayFor(words) ? words : '';
    this.#read += dt;
  }

  #aim(body) {
    const at = this.#home;
    if (!at) return this.way = '';
    const {side,down,ahead} = from(body,{...at,depth:at.depth ?? body.depth},body.heading+body.turn*turnRate*.3);
    const below = Math.hypot(ahead,side)<seeking.near ? down : 0;
    // One that's straight behind has no side to speak of, so turn right.
    if (ahead<0 && Math.abs(side)<-ahead*.2) return this.way = this.way==='left' ? 'left' : 'right';
    this.way = Math.hypot(side,below)<seeking.lined+Math.max(0,ahead)*.08 ? 'ahead' : Math.abs(side)>Math.abs(below) ? side<0 ? 'left' : 'right' : below<0 ? 'up' : 'down';
  }
}
