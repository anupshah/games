import { reach } from './catching.js';
import { inView } from './encounters.js';
import { randomSource } from './outcrops.js';
import { clamp, clearLine, depthLimit, roomFor, smooth, step } from './swim.js';

// Every value that sets when a pearl comes and what it gives is here. Distances
// are in metres and times in seconds.
export const lasts = 20; // Energy stays full for this long.
export const coming = {
  first:[30,42], // The first is due this far into a dive, picked at random.
  fish:6, // And only after this many fish.
  again:[80,115], // The wait for another once the time is up.
  missed:[40,60], // The wait for another after a miss.
  air:45, // None comes with less air than this, so there's time to reach it and enjoy it.
  low:15, // One that's still about drifts off when there's this little air.
  apart:4, // Open water between an animal and a pearl, and the other way round.
  away:[21,26], // How far ahead it is.
  wide:12, // At most this many degrees to either side.
  high:1.5, // At most this far above or below the turtle.
  depth:[2.6,25],
  room:3.5, // Open water around it.
  stays:16, // Then it drifts off.
  behind:12, // It drifts off sooner once it's this far behind.
  leaving:2.5, // How long that takes.
  reach:reach+.3
};
export const groups = {
  sizes:[[3,.45],[5,.35],[8,.2]], // How many fish, and how likely.
  first:[12,15], // How far ahead of the turtle the first one is.
  gap:[12,15], // From one to the next.
  ready:2, // How many are waiting at once.
  wide:20, // The most degrees the way turns from one to the next, so it's on an upright phone.
  high:2.4, // The most it climbs or dives.
  depth:[2.2,25],
  room:2.6, // Open water around each one.
  single:4, // Keep this far from ordinary fish where there's room.
  late:1, // The last one can be up to this long past the end, at a straight swim.
  almost:7, // A group this close when the time ends waits for the turtle.
  arriving:1, // Swimming into place.
  leaving:1.6, // Swimming off.
  apart:.075 // Between one fish and the next as they're caught.
};

const between = ([a,b],t)=>a+(b-a)*t;
const angle = degrees=>degrees*Math.PI/180;
function from(body,p) {
  const dx = p.x-body.x, dz = p.z-body.z, sin = Math.sin(body.heading), cos = Math.cos(body.heading);
  return {ahead:dx*sin-dz*cos, side:dx*cos+dz*sin, away:Math.hypot(dx,dz,p.depth-body.depth)};
}

// One group swims close together, all facing the same way.
function school(id,size,point,random) {
  // Side on to the turtle, where the shape of a fish is easiest to see.
  const facing = point.heading+(random()<.5 ? -1 : 1)*angle(55+40*random());
  const s = {...point,id,age:0,leaving:0,lost:0,facing,phase:random()*6.28,fish:[]};
  const spread = .3+.09*size;
  for (let i=0; i<size; i++) {
    const turn = i*2.4+s.phase, out = spread*Math.sqrt(i/size);
    const along = 1.35*out*Math.cos(turn), up = .8*out*Math.sin(turn), across = .45*spread*(random()-.5);
    const f = {id:id+'/'+i,x:s.x,z:s.z,depth:s.depth,phase:turn};
    f.at = time=>{
      const come = 1-smooth(0,groups.arriving,s.age), go = s.leaving/groups.leaving, wave = time*1.9+s.phase;
      const yaw = Math.PI-s.facing+.12*Math.sin(wave+i*.5), sin = Math.sin(s.facing), cos = Math.cos(s.facing);
      // They swim in from behind their place, and off the way they face.
      const swum = -4*come+9*go*go, a = along+swum;
      return {x:s.x+a*sin+across*cos, z:s.z-a*cos+across*sin,
        y:-s.depth+up+.06*Math.sin(wave+i*.9), yaw,
        size:(1-come)*smooth(1,.55,go)};
    };
    s.fish.push(f);
  }
  return s;
}

// A pearl in a bubble, then the time after it's caught, with groups of fish.
export class Pearl {
  floating = null; // The pearl, while there's one to catch.
  left = 0; // Seconds of full energy left.
  shoals = [];
  #random; #size; #clock = 0; #next; #few; #trial; #count = 0; #check = 0; #alone = 0; #after = 0;

  // `trial` brings one early, for trying it. `size` makes every group that size.
  constructor(seed=1,trial=false,size=0) {
    this.#random = randomSource(1+Math.abs(Math.round(seed)*69621%2147483646));
    for (let i=0; i<5; i++) this.#random();
    this.#trial = trial;
    this.#size = groups.sizes.some(([n])=>n===size) && size;
    this.#next = trial ? 5 : between(coming.first,this.#random());
    this.#few = trial ? 0 : coming.fish;
  }

  // While this is true no new animal should start.
  get busy() { return !!this.floating || this.left>0 || this.shoals.length>0 || this.#after>0; }

  // What the guide should point to instead of ordinary fish, if anything.
  get targets() {
    if (this.floating && !this.floating.leaving) return [this.floating];
    if (!this.left && !this.shoals.length) return null;
    return this.shoals.filter(s=>!s.leaving).map(s=>s.fish[0]);
  }
  get fish() { return this.shoals.flatMap(s=>s.fish); }

  // `calm` is false during a warning, a breath or the first dive, and `alone`
  // is false when an animal or a diver is about. `found` hears about a pearl,
  // and `caught` about a whole group with where each fish was.
  advance(body,time,{air,score,calm,alone,singles=[]},found,caught) {
    this.#clock += step;
    this.#alone = alone ? this.#alone+step : 0;
    this.#after = Math.max(0,this.#after-step);
    if (this.floating) this.#float(body,air,found);
    else if (!this.busy && calm && this.#alone>=coming.apart && air>=coming.air
      && score>=this.#few && this.#clock>=this.#next) this.#offer(body,singles);
    if (this.left) {
      this.left = this.left-step<1e-9 ? 0 : this.left-step;
      if (!this.left) this.#end(body);
      else if (calm && (this.#check -= step)<=0) {
        this.#check = .15;
        this.#fill(body,singles);
      }
    }
    this.#school(body,time,caught);
  }

  #offer(body,singles) {
    this.#next = this.#clock+.5;
    if (body.avoid || Math.abs(body.turn)>.5 || body.depth<1.5) return;
    const random = this.#random;
    for (let i=0; i<8; i++) {
      const p = this.#point(body,body.heading+angle(coming.wide)*(2*random()-1),between(coming.away,random()),
        coming.high,coming.depth);
      if (!roomFor(p,coming.room) || !inView(body,p.x,p.depth,p.z) || !clearLine(body,p) || crowded(p,singles,2.5)) continue;
      const way = random()*2*Math.PI;
      const f = this.floating = {...p,id:'pearl/'+this.#count++,age:0,leaving:0,way};
      f.at = ()=>({x:f.x,y:-f.depth,z:f.z});
      return;
    }
  }

  #point(start,heading,away,high,[least,most]) {
    const x = start.x+Math.sin(heading)*away, z = start.z-Math.cos(heading)*away;
    const depth = clamp(start.depth+high*(2*this.#random()-1),least,Math.min(most,depthLimit(-z)-.6));
    return {x,z,depth,heading};
  }

  #float(body,air,found) {
    const p = this.floating, {ahead,away} = from(body,p);
    p.age += step;
    p.x += .16*Math.sin(p.way)*step;
    p.z += .16*Math.cos(p.way)*step;
    p.depth = Math.max(1.2,p.depth-(.04+1.3*smooth(0,1.5,p.leaving))*step);
    if (away<=coming.reach) {
      this.floating = null;
      this.left = lasts;
      this.#check = 0;
      found(p);
    } else if (p.leaving || p.age>coming.stays || ahead<-coming.behind || air<coming.low) {
      p.leaving += step;
      if (p.leaving<coming.leaving) return;
      this.floating = null;
      this.#rest(coming.missed);
    }
  }

  #rest(wait) {
    this.#after = coming.apart;
    this.#next = this.#clock+(this.#trial ? 15 : between(wait,this.#random()));
  }

  // Keep the next groups waiting ahead, each an easy swim from the one before.
  #fill(body,singles) {
    const waiting = this.shoals.filter(s=>!s.leaving), last = waiting.at(-1), random = this.#random;
    if (waiting.length>=groups.ready) return;
    const start = last ?? body;
    for (let i=0; i<18; i++) {
      // Look wider and nearer if there are reefs in the way.
      const wide = angle(groups.wide)*(1+i/14), near = 1-.3*i/18;
      const p = this.#point(start,start.heading+wide*(2*random()-1),near*between(last ? groups.gap : groups.first,random()),
        groups.high,groups.depth);
      if (from(body,p).away/body.speed>this.left+groups.late) continue;
      if (!roomFor(p,groups.room) || !clearLine(start,p) || i<12 && crowded(p,singles,groups.single)) continue;
      this.shoals.push(school('shoal/'+this.#count++,this.#size || this.#pick(),p,random));
      return;
    }
  }

  #pick() {
    let t = this.#random();
    for (const [size,chance] of groups.sizes) if ((t -= chance)<0) return size;
    return groups.sizes[0][0];
  }

  #school(body,time,caught) {
    for (const s of [...this.shoals]) {
      s.age += step;
      const {ahead,side,away} = from(body,s);
      if (away<reach+3) {
        const fish = s.fish.map(f=>({f,...f.at(time)}));
        if (fish.some(({x,y,z})=>Math.hypot(x-body.x,y+body.depth,z-body.z)<=reach)) {
          this.shoals.splice(this.shoals.indexOf(s),1);
          this.#check = 0;
          caught(fish);
          continue;
        }
      }
      // Leave one that's behind the turtle, or that it has turned away from.
      const lost = ahead<-2 || away>groups.almost && Math.abs(side)>ahead*Math.tan(angle(70));
      s.lost = lost ? s.lost+step : 0;
      if (s.leaving || s.lost>.6 || !this.left && !s.last) s.leaving += step;
      if (s.last && (s.last -= step)<=0) s.last = 0;
      if (s.leaving>=groups.leaving) this.shoals.splice(this.shoals.indexOf(s),1);
    }
  }

  #end(body) {
    for (const s of this.shoals) {
      const {ahead,away} = from(body,s);
      if (ahead>0 && away<groups.almost) s.last = 3;
    }
    this.#rest(coming.again);
  }
}

function crowded(p,fish,room) {
  return fish.some(f=>Math.hypot(f.x-p.x,f.z-p.z,f.depth-p.depth)<room);
}
