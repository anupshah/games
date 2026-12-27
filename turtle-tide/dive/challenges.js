import { homesNear } from '../life/curious-fish.js';
import { randomSource } from '../sea/outcrops.js';
import { wrecksNear } from '../sea/reef-places.js';
import { deepest, from } from '../turtle/swim.js';

// One small thing to do at a time, such as "Find the octopus". There's no timer and nothing to lose. It's only ever
// something that's near the turtle now. Every value about how often one comes and what it asks is here. Distances are
// in metres and times in seconds.
export const asking = {
  first:35, // A dive has this long without one,
  soon:1.5, // or this long when trying it.
  rest:[30,50], // The wait after one is done,
  ignored:[45,70], // or after one that the turtle didn't do,
  retry:8, // or after one that something more important ended.
  apart:3, // It's this long after a "What is this?" box too, and after any words.
  same:170, // The same thing isn't asked again for this long.
  stays:45, // One that isn't done goes away after this long,
  lost:4, // or once what it's about has been gone for this long.
  reads:6, // The words show for this long. After that there's only the picture and the arrow.
  cheers:3.2, // How long the tick shows.
  air:50, // The least oxygen to start one,
  low:34, // and it goes before the low oxygen warning.
  wide:110, // The furthest round to the side it can be at the start, in degrees,
  deep:17, // and the deepest.
  look:.25, // How often it looks for things to ask about.
  nearly:20, // There's no "What is this?" box once the turtle is this close to what it's looking for.
  fish:3 // What the turtle gets.
};
// `within` is how far away it has to be to ask, `near` is how close the turtle has to get, and `holds` for how long. A
// `count` is how many fish to catch. A `plain` one is only for when there's nothing better.
export const things = {
  octopus:{words:'Find the octopus', within:[11,30], near:10.5},
  seahorse:{words:'Find the seahorse', within:[10,34], near:7},
  moray:{words:'Find the moray eel', within:[10,34], near:8},
  puffer:{words:'Find the pufferfish', within:[10,34], near:8},
  lionfish:{words:'Find the lionfish', within:[10,34], near:8},
  boxfish:{words:'Find the boxfish', within:[10,34], near:8},
  garibaldi:{words:'Find the garibaldi', within:[10,30], near:7},
  otter:{words:'Find the sea otter', within:[8,34], near:7},
  stingray:{words:'Find the stingray', within:[9,30], near:8},
  humpback:{words:'Swim beside the whale', within:[13,75], near:10, holds:1.5},
  whaleshark:{words:'Swim beside the whale shark', within:[11,40], near:8, holds:1.5},
  sunfish:{words:'Swim beside the sunfish', within:[8,36], near:6, holds:1.5},
  wreck:{words:'Swim through the old ship', within:[20,62], near:6},
  gold:{words:'Follow the gold fish', count:5, plain:true},
  sand:{words:'Swim down to the sand', plain:true}
};
const homely = ['seahorse','moray','puffer','lionfish','boxfish','garibaldi'];
const sandy = {deepest:12, least:4, near:.8}; // Only over shallow sand, from this far above it.
const following = {far:26, least:4, wide:50}; // This many gold fish, this near and at most this far round to the side.

const degrees = Math.PI/180;
const round = (turtle,p)=>{ const {ahead,side} = from(turtle,p); return Math.abs(Math.atan2(side,ahead)); };

// What could be asked about now, as {kind, at}. `find` lists the animals about, all of them or one kind, as in nearby.js.
export function chances(turtle,find,fish) {
  const found = new Map(), add = (kind,at)=>{
    const {within:[least,most]} = things[kind], {away} = from(turtle,at);
    if (away<least || away>most || at.depth>asking.deep || round(turtle,at)>asking.wide*degrees) return;
    if (!found.has(kind) || away<from(turtle,found.get(kind)).away) found.set(kind,at);
  };
  for (const a of find()) if (things[a.kind]?.within && a.kind!=='wreck' && !homely.includes(a.kind)) add(a.kind,a);
  for (const h of homesNear(turtle)) if (homely.includes(h.kind)) add(h.kind,h);
  for (const place of wrecksNear(turtle,70)) add('wreck',middle(place));
  const ahead = fish.filter(f=>from(turtle,f).away<following.far && round(turtle,f)<following.wide*degrees);
  if (ahead.length>=following.least) found.set('gold',null);
  const floor = deepest(turtle);
  if (floor<sandy.deepest && floor-turtle.depth>sandy.least) found.set('sand',null);
  return [...found].map(([kind,at])=>({kind,at}));
}
const middle = place=>({x:place.x,z:place.z,depth:deepest(place)});

export class Challenges {
  now = null; // The one being asked: its `kind` and `words`, where it is `at`, and how many are `left`.
  done = false; // It has just been done, and its tick is showing.
  age = 0; // How long it has been asked, or how long it has been done.
  shown = false; // Whether its picture can be on the screen.
  #wait; #quiet = 0; #look = 0; #held = 0; #lost = 0; #caught = 0; #time = 0; #had = new Map(); #random; #trial;

  constructor(seed,trial=false) {
    this.#random = randomSource(seed*31+7);
    this.#trial = trial;
    this.#wait = trial ? asking.soon : asking.first;
  }

  get wait() { return this.now ? asking.rest[0] : Math.max(0,this.#wait); }
  set wait(seconds) { this.#wait = seconds; }
  get fresh() { return !!this.now && (this.done || this.age<asking.reads); } // Its words are up.

  // `safe` is false whenever it mustn't be asked at all, `alone` while the turtle is close to an animal, so none starts, and `calm` while something else is on the screen. `box` is true with a
  // "What is this?" box up. `caught` counts the gold fish, `known` has the animals met, `find` is as for chances() and `easy`
  // says whether the player has a clear view of one. Returns 'asked' or 'done' as it happens.
  advance(turtle,dt,{safe,alone=true,calm,box=false,air,caught,known={},find,easy,fish}) {
    this.#time += dt;
    this.#wait -= dt;
    this.#quiet = calm && !box ? this.#quiet+dt : 0;
    this.shown = !!this.now && safe && calm && !box;
    if (this.done) {
      this.age += dt;
      if (!safe || this.age>asking.cheers) this.#end(asking.rest);
      return;
    }
    if (this.now) return this.#follow(turtle,dt,{safe,air,caught,find,easy});
    if (!safe || !alone || this.#wait>0 || air<asking.air || this.#quiet<(this.#trial ? 0 : asking.apart) || (this.#look -= dt)>0) return;
    this.#look = asking.look;
    const had = kind=>this.#had.get(kind) ?? -Infinity;
    const best = ({kind})=>(things[kind].plain ? 4 : 0)+(kind in known ? 1 : 0)+(had(kind)>-Infinity ? 1.5 : 0);
    const may = chances(turtle,find,fish).filter(({kind})=>this.#time-had(kind)>asking.same).map(c=>({...c,cost:best(c)+this.#random()})).sort((a,b)=>a.cost-b.cost);
    if (!may.length) return;
    const {kind,at} = may[0], {words,count=0} = things[kind];
    this.now = {kind,words,at,left:count};
    this.age = this.#held = this.#lost = 0;
    this.#caught = caught;
    this.#had.set(kind,this.#time);
    this.shown = calm && !box;
    return 'asked';
  }

  // Whether the turtle is nearly there, when a "What is this?" box about the same animal would be in the way.
  nearly(turtle) { return !!this.now?.at && from(turtle,this.now.at).away<asking.nearly; }

  // The dive has stopped, or something more important has started.
  drop() { if (this.now) this.#end([asking.retry,asking.retry]); }

  // Where it is from the way the turtle faces: 0 is straight on and positive is to the right. Null without one place to go.
  way({x,z,yaw}) {
    const at = this.now?.at;
    if (!at || this.done) return null;
    const a = Math.atan2(at.x-x,z-at.z)-yaw;
    return Math.atan2(Math.sin(a),Math.cos(a));
  }

  #follow(turtle,dt,{safe,air,caught,find,easy}) {
    if (!safe || air<asking.low) return this.drop();
    this.age += dt;
    if (this.#reached(turtle,dt,caught,find,easy)) {
      this.done = true;
      this.age = 0;
      return 'done';
    }
    if (this.age>asking.stays || this.#lost>asking.lost) this.#end(asking.ignored);
  }

  #reached(turtle,dt,caught,find,easy) {
    const {now} = this, {kind} = now, {count,near,holds=.3} = things[kind];
    if (count) {
      now.left = Math.max(0,count-(caught-this.#caught));
      return !now.left;
    }
    if (kind==='sand') return deepest(turtle)-turtle.depth<sandy.near;
    let close = false;
    if (kind!=='wreck') {
      if ((this.#look -= dt)>0) return false;
      dt = asking.look-this.#look;
      this.#look = asking.look;
      const off = a=>Math.hypot(a.x-now.at.x,a.z-now.at.z), there = find(kind).filter(a=>a.kind===kind).sort((a,b)=>off(a)-off(b))[0];
      if (there) now.at = there;
      // A small one isn't there at all until the turtle is quite near, but its home is.
      this.#lost = there || homely.includes(kind) && from(turtle,now.at).away>9 ? 0 : this.#lost+dt;
      close = !!there && from(turtle,there).away<near && (holds>=1 || easy(there));
    } else close = from(turtle,now.at).away<near;
    this.#held = close ? this.#held+dt : 0;
    return close && this.#held>=(kind==='wreck' ? 0 : holds);
  }

  #end([least,most]) {
    this.now = null;
    this.done = this.shown = false;
    this.#look = 0;
    this.#wait = this.#trial ? 6 : least+(most-least)*this.#random();
  }
}
