import { stayFor } from '../screen/reading.js';
import { homesNear } from '../life/curious-fish.js';
import { living } from '../life/otter.js';
import { patchNear } from '../sea/bleaching.js';
import { forest, inKelp, nests, urchins } from '../sea/kelp.js';
import { randomSource } from '../sea/outcrops.js';
import { wrecksNear } from '../sea/reef-places.js';
import { clamp, clearLine, deepest, from } from '../turtle/swim.js';

// One small thing to do at a time, such as "Find the octopus". There's no timer and nothing to lose. Some things are further off, with time to get there.
// Every value about how often one comes and what it asks is here. Distances are in metres and times in seconds.

// `within` is how far away it has to be to ask, `near` is how close the turtle has to get, and `holds` for how long. A
// `count` is how many fish to catch. A `plain` one is only for when there's nothing better.
export const things = {
  octopus:{words:'Find the octopus', within:[11,30], near:10.5},
  seahorse:{words:'Find the seahorse', within:[10,65], near:7, far:34, stays:65, rare:2},
  moray:{words:'Find the moray eel', within:[10,34], near:8},
  puffer:{words:'Find the pufferfish', within:[10,34], near:8},
  lionfish:{words:'Find the lionfish', within:[10,34], near:8},
  boxfish:{words:'Find the boxfish', within:[10,34], near:8},
  kelp:{words:'Find the kelp forest', within:[12,300], near:8, far:40, stays:140, rare:4, place:true},
  garibaldi:{words:'Find the garibaldi', within:[10,275], near:7, far:30, stays:140, rare:3},
  otter:{words:'Find the sea otter', within:[8,275], near:7, far:34, stays:140, rare:3},
  urchin:{words:'Find the sea urchin', within:[9,275], near:6, far:25, stays:140, rare:3},
  paddler:{words:'Find the people paddling', within:[13,125], near:12, far:36, stays:85, rare:2},
  stingray:{words:'Find the stingray', within:[9,85], near:8, far:30, stays:75, rare:2},
  nurse:{words:'Find the nurse shark', within:[12,40], near:10, holds:1.5, rare:2},
  coral:{words:'Find the white coral', within:[10,85], near:9, far:30, stays:75, rare:2},
  humpback:{words:'Swim beside the whale', within:[13,75], near:10, holds:1.5},
  whaleshark:{words:'Swim beside the whale shark', within:[11,40], near:8, holds:1.5},
  sunfish:{words:'Swim beside the sunfish', within:[8,36], near:6, holds:1.5},
  wreck:{words:'Swim through the old ship', within:[20,62], near:6, place:true},
  jars:{words:'Find the ship of jars', within:[20,260], near:10, far:62, stays:120, rare:2, place:true},
  cup:{words:'Find the lost cup', within:[9,30], near:8, rare:1},
  shoe:{words:'Find the lost shoe', within:[9,30], near:8, rare:1},
  gold:{words:'Follow the gold fish', count:5, plain:true},
  sand:{words:'Swim down to the sand', plain:true}
};
const asked = Object.values(things).map(t=>t.words); // All that the card can ask.
export const praise = {find:'You found it!', other:'You did it!'}; // With the tick.
export const asking = {
  first:35, // A first dive has this long without one,
  returning:8, // An experienced swimmer can set off for a missing page sooner, while there is still plenty of air,
  soon:1.5, // or this long when trying it.
  rest:[30,50], // The wait after one is done,
  ignored:[45,70], // or after one that the turtle didn't do,
  retry:8, // or after one that something more important ended.
  apart:3, // It's this long after a "What is this?" box too, and after any words.
  same:170, // The same thing isn't asked again for this long.
  stays:45, // One that isn't done goes away after this long,
  lost:4, // or once what it's about has been gone for this long.
  reads:stayFor(asked,6),
  travelReads:stayFor(asked,12), // The words show for this long. After that there's only the picture and the arrow.
  cheers:stayFor(Object.values(praise).map(words=>words+' +3 fish'),3.2), // How long the tick shows.
  air:50, // The least oxygen to start one,
  travelAir:65, // Plenty of oxygen to set off for a distant place.
  breathe:43, // Suggest a breath on a long journey before the usual warning.
  low:34, // and it goes before the low oxygen warning.
  wide:110, // The furthest round to the side a nearby animal can be at the start, in degrees,
  deep:17, // and the deepest.
  search:.75, // How often it looks for a new challenge.
  look:.25, // How often it looks for things to ask about.
  nearly:20, // There's no "What is this?" box once the turtle is this close to what it's looking for.
  fish:3 // What the turtle gets.
};
const homely = ['seahorse','moray','puffer','lionfish','boxfish','garibaldi'];
const dangerous = {white:26,tiger:26,mauve:12,bag:8,rings:8,net:12};
const forestPages = ['kelp','garibaldi','otter','urchin'];
const missingForest = seen=>forestPages.filter(kind=>!seen(kind)).length;
const sandy = {deepest:12, least:4, near:.8}; // Only over shallow sand, from this far above it.
const following = {far:26, least:4, wide:50}; // This many gold fish, this near and at most this far round to the side.

const degrees = Math.PI/180;
const round = (turtle,p)=>{ const {ahead,side} = from(turtle,p); return Math.abs(Math.atan2(side,ahead)); };

// Check the clear swimming route up to where the challenge can be done. Reef animals can sit on a rock that the turtle
// cannot reach, so stop a little short of their middle. Check long routes in short sections so that every bank is found.
function route(turtle,at,near,animals) {
  const {away} = from(turtle,at);
  const part = Math.max(0,1-near*.7/(away || 1)), dx = (at.x-turtle.x)*part, dz = (at.z-turtle.z)*part, down = (at.depth-turtle.depth)*part;
  const length = Math.hypot(dx,dz), point = t=>({x:turtle.x+dx*t,z:turtle.z+dz*t,depth:turtle.depth+down*t});
  for (const a of animals) {
    if (!dangerous[a.kind]) continue;
    const t = clamp(((a.x-turtle.x)*dx+(a.z-turtle.z)*dz)/(length**2 || 1),0,1);
    if (Math.hypot(a.x-point(t).x,a.z-point(t).z)<dangerous[a.kind]) return false;
  }
  if (away<near) return true;
  const steps = Math.max(1,Math.ceil(length/18));
  for (let i=0; i<steps; i++) {
    const a = point(i/steps), b = point((i+1)/steps);
    if (b.depth>deepest(b)+.1 || !clearLine(a,b)) return false;
  }
  return true;
}

// Point along a clear, short leg of a journey. Make a turn if rock blocks the direct way. The next leg is found
// as the turtle gets there, so the arrow never points through a distant wall or needs a long search in one frame.
function leg(turtle,at,near,animals) {
  if (animals.some(a=>dangerous[a.kind] && Math.hypot(at.x-a.x,at.z-a.z)<dangerous[a.kind])) return;
  const dx = at.x-turtle.x, dz = at.z-turtle.z, distance = Math.hypot(dx,dz);
  if (distance<=32 && route(turtle,at,near,animals)) return null;
  if (distance<=near+6) return;
  const angle = Math.atan2(dx,dz);
  for (const length of [Math.min(26,distance-near),Math.min(12,distance-near)]) for (const turn of [0,-.4,.4,-.8,.8,-1.2,1.2]) {
    const p = {x:turtle.x+length*Math.sin(angle+turn),z:turtle.z+length*Math.cos(angle+turn),depth:Math.min(3,Math.max(1.5,turtle.depth),Math.max(1.5,at.depth))};
    if (Math.hypot(at.x-p.x,at.z-p.z)<distance-2 && p.depth<=deepest(p) && route(turtle,p,0,animals)) return p;
  }
}
const marker = (p,depth)=>({x:p.x,z:p.z,depth,destination:true});
// The turtle has reached the forest as soon as its nose reaches any part of the outside edge.
const kelpReached = ({x,z})=>inKelp(x,z,.5);
// Aim just inside the outer edge so the turtle only needs to swim to the first kelp. Try another entrance if blocked.
function kelpEntrances(turtle) {
  const {x,z} = forest.at, angle = Math.atan2(turtle.x-x,turtle.z-z);
  const reach = forest.wide-things.kelp.near;
  return [0,-.6,.6,-1.2,1.2].map(turn=>marker({x:x+reach*Math.sin(angle+turn),z:z+reach*Math.cos(angle+turn)},3));
}
const middle = place=>({x:place.x,z:place.z,depth:deepest(place)});

// What could be asked about now, as {kind, at}. find lists animals about. book includes pages found on the map;
// beaches lists the banks that have people, even if the turtle is still too far away to see them.
export function chances(turtle,find,fish,{air=90,known={},book=[],beaches=[],rays=[],trial=false,resume=''}={}) {
  const seen = kind=>kind in known || book.includes(kind), animals = find();
  const found = new Map(), add = (kind,at)=>{
    const {within:[least,most],near,far=most} = things[kind], {away} = from(turtle,at), old = found.get(kind);
    if (away<least || away>most || at.depth>asking.deep || (!at.destination && round(turtle,at)>asking.wide*degrees)) return;
    if (away>far && (air<asking.travelAir && kind!==resume || seen(kind) || trial)) return;
    if (old && away>=from(turtle,old.at).away) return;
    const travel = away>far;
    const waypoint = travel ? leg(turtle,at,near,animals) : route(turtle,at,near,animals) ? null : undefined;
    if (waypoint===undefined) return;
    found.set(kind,{kind,at,waypoint,travel});
  };
  for (const a of animals) if (things[a.kind]?.within && !['wreck','kelp','coral','urchin'].includes(a.kind) && !homely.includes(a.kind)) add(a.kind,a);
  for (const h of homesNear(turtle)) if (homely.includes(h.kind)) add(h.kind,h);
  for (const place of wrecksNear(turtle,trial ? 70 : things.jars.within[1])) {
    if (!trial && place.id==='wreck/2/0' && !seen('jars')) add('jars',marker(place,Math.min(5,deepest(place)-1)));
    add('wreck',middle(place));
  }
  if (!trial) {
    if (!seen('kelp') && !kelpReached(turtle)) {
      for (const entrance of kelpEntrances(turtle)) add('kelp',entrance);
    }
    if (!seen('paddler') && !found.has('paddler')) for (const bank of beaches) add('paddler',marker({x:bank.x,z:bank.z-13},1.5));
    if (!seen('stingray') && !found.has('stingray')) for (const ray of rays) add('stingray',marker(ray,Math.min(asking.deep,deepest(ray)-.2)));
    if (!seen('coral')) {
      const patch = patchNear(turtle);
      if (patch) add('coral',marker(patch,Math.max(1.2,Math.min(5,deepest(patch)-1))));
    }
    // Once the forest is in the book, lead the player to the residents they still need, even on another dive.
    if (seen('kelp') || inKelp(turtle.x,turtle.z,35)) {
      const home = (kind,places,depth)=>{
        if (seen(kind) || found.has(kind)) return;
        const nearest = places.map(p=>marker(p,depth(p))).sort((a,b)=>from(turtle,a).away-from(turtle,b).away);
        for (const p of nearest) {
          add(kind,p);
          if (found.has(kind)) break;
        }
      };
      home('garibaldi',nests,p=>p.depth-1.1);
      home('urchin',urchins,p=>p.depth);
      home('otter',[{x:forest.at.x+living.bed[0],z:forest.at.z+living.bed[1]}],()=>1.6);
    }
  }
  const ahead = fish.filter(f=>from(turtle,f).away<following.far && round(turtle,f)<following.wide*degrees);
  if (ahead.length>=following.least) found.set('gold',{kind:'gold',at:null});
  const floor = deepest(turtle);
  if (floor<sandy.deepest && floor-turtle.depth>sandy.least) found.set('sand',{kind:'sand',at:null});
  return [...found.values()];
}

export class Challenges {
  now = null; // The one being asked: its `kind` and `words`, where it is `at`, and how many are `left`.
  done = false; // It has just been done, and its tick is showing.
  age = 0; // How long it has been asked, or how long it has been done.
  shown = false; // Whether its picture can be on the screen.
  #wait; #quiet = 0; #look = 0; #held = 0; #lost = 0; #caught = 0; #route = 0; #time = 0; #interrupted = ''; #had = new Map(); #random; #trial;

  constructor(seed,trial=false,returning=false) {
    this.#random = randomSource(seed*31+7);
    this.#trial = trial;
    this.#wait = trial ? asking.soon : returning ? asking.returning : asking.first;
  }

  get wait() { return this.now ? asking.rest[0] : Math.max(0,this.#wait); }
  set wait(seconds) { this.#wait = seconds; }
  get fresh() { return !!this.now && (this.done || this.now.breathe || this.age<(this.now.travel ? asking.travelReads : asking.reads)); } // Its words are up.

  // `safe` is false whenever it mustn't be asked at all, `alone` while the turtle is close to an animal, so none starts, and `calm` while something else is on the screen. `box` is true with a
  // "What is this?" box up. `caught` counts the gold fish, `known` has the animals met, `find` is as for chances() and `easy`
  // says whether the player has a clear view of one. Returns 'asked' or 'done' as it happens.
  advance(turtle,dt,{safe,alone=true,calm,box=false,air,caught,known={},book=[],beaches=()=>[],rays=()=>[],find,easy,fish}) {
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
    if (!safe || !alone || this.#wait>0 || air<(this.#interrupted ? asking.low : asking.air) || this.#quiet<(this.#trial ? 0 : asking.apart) || (this.#look -= dt)>0) return;
    this.#look = asking.search;
    const had = kind=>this.#had.get(kind) ?? -Infinity, seen = page=>page in known || book.includes(page);
    const early = !this.#trial && this.#time<asking.first;
    const best = ({kind,at,travel})=>{
      const {plain,rare=0} = things[kind];
      return (plain ? 5 : kind==='kelp' ? -missingForest(seen) : seen(kind) ? 4 : -rare)+(had(kind)>-Infinity ? 1.5 : 0)+(travel ? from(turtle,at).away/85 : 0);
    };
    const eligible = ({kind})=>{
      if (typeof this.#trial==='string' && kind!==this.#trial) return false;
      if (kind===this.#interrupted) return true;
      if (early && !(things[kind].rare && !seen(kind))) return false;
      return air>=asking.air && this.#time-had(kind)>asking.same;
    };
    const may = chances(turtle,find,fish,{air,known,book,beaches:beaches(),rays:rays(),trial:this.#trial===true,resume:this.#interrupted})
      .filter(eligible).map(c=>({...c,cost:best(c)+this.#random()-(c.kind===this.#interrupted ? 6 : 0)})).sort((a,b)=>a.cost-b.cost);
    if (!may.length) return;
    const {kind,at,waypoint} = may[0], {words,count=0} = things[kind];
    const resuming = kind===this.#interrupted, travel = !!may[0].travel || resuming;
    const breathe = resuming && air<asking.travelAir;
    this.#interrupted = '';
    this.now = {kind,words,at,waypoint,left:count,travel,breathe};
    this.age = this.#held = this.#lost = this.#route = 0;
    this.#look = asking.look;
    this.#caught = caught;
    this.#had.set(kind,this.#time);
    this.shown = calm && !box;
    return 'asked';
  }

  // Whether the turtle is nearly there, when a "What is this?" box about the same animal would be in the way.
  nearly(turtle) { return !!this.now?.at && from(turtle,this.now.at).away<asking.nearly; }

  // The dive has stopped, or something more important has started.
  drop() {
    this.#interrupted = '';
    if (this.now) this.#end([asking.retry,asking.retry]);
  }

  // A danger, a ride or the need for air takes the arrow off the screen. A journey can be resumed when things are quiet
  // again, even if a breath is needed first.
  interrupt() {
    if (!this.now) return;
    this.#interrupted = this.now.travel && !this.done && !this.#trial ? this.now.kind : '';
    this.#end([asking.retry,asking.retry]);
  }

  // Where it is from the way the turtle faces: 0 is straight on and positive is to the right. Null without one place to go.
  way({x,z,yaw}) {
    const at = this.now?.waypoint ?? this.now?.at;
    if (!at || this.done || this.now.breathe) return null;
    const a = Math.atan2(at.x-x,z-at.z)-yaw;
    return Math.atan2(Math.sin(a),Math.cos(a));
  }

  #follow(turtle,dt,{safe,air,caught,find,easy}) {
    if (!safe || air<asking.low) return this.interrupt();
    this.age += dt;
    if (this.now.travel) {
      this.now.breathe = air<asking.breathe || !!this.now.breathe && air<asking.travelAir;
      if (this.now.breathe) {
        if (this.age>things[this.now.kind].stays) this.#end(asking.ignored);
        return;
      }
    }
    if (this.#reached(turtle,dt,caught,find,easy)) {
      this.done = true;
      this.age = 0;
      return 'done';
    }
    const {at,kind,travel} = this.now, {stays=asking.stays,near} = things[kind];
    if (this.age>(travel ? stays : asking.stays) || this.#lost>asking.lost) return this.#end(asking.ignored);
    if (at && (this.#route-=dt)<=0) {
      this.#route = 1;
      const target = this.now.waypoint ?? at, animals = find(), arrived = this.now.waypoint && from(turtle,target).away<5;
      if (arrived || !route(turtle,target,this.now.waypoint ? 0 : near,animals)) {
        const next = travel ? leg(turtle,at,near,animals) : undefined;
        if (next===undefined) this.#end(asking.ignored);
        else this.now.waypoint = next;
      }
    }
  }

  #reached(turtle,dt,caught,find,easy) {
    const {now} = this, {kind} = now, {count,near,holds=.3} = things[kind];
    if (count) {
      now.left = Math.max(0,count-(caught-this.#caught));
      return !now.left;
    }
    if (kind==='sand') return deepest(turtle)-turtle.depth<sandy.near;
    if (kind==='kelp') return kelpReached(turtle);
    let close = false;
    if (!things[kind].place) {
      if ((this.#look -= dt)>0) return false;
      dt = asking.look-this.#look;
      this.#look = asking.look;
      const off = a=>Math.hypot(a.x-now.at.x,a.z-now.at.z), there = find(kind).filter(a=>a.kind===kind && (!now.at.destination || off(a)<25)).sort((a,b)=>off(a)-off(b))[0];
      if (there) now.at = there;
      // A small one isn't there at all until the turtle is quite near, but its home is. A destination is the same.
      this.#lost = there || (homely.includes(kind) || now.at.destination) && from(turtle,now.at).away>9 ? 0 : this.#lost+dt;
      close = !!there && from(turtle,there).away<near && (holds>=1 || easy(there));
    } else close = from(turtle,now.at).away<near;
    this.#held = close ? this.#held+dt : 0;
    return close && this.#held>=(things[kind].place ? 0 : holds);
  }

  #end([least,most]) {
    this.now = null;
    this.done = this.shown = false;
    this.#look = 0;
    this.#wait = this.#trial ? 6 : least+(most-least)*this.#random();
  }
}
