import { reach } from '../turtle/catching.js';
import { inView } from '../life/encounters.js';
import { randomSource } from '../sea/outcrops.js';
import { stayFor } from '../screen/reading.js';
import { guideBy, narrowing, routeFor } from './routes.js';
import { between, turned } from '../sea/sand.js';
import { flow } from '../sea/surge.js';
import { clamp, clearLine, deepest, from, near, roomFor, sandDepth, smooth, step, turnRate } from '../turtle/swim.js';

// Every value that sets when a rainbow fish comes and what its race is like is
// here. Distances are in metres and times in seconds.
export const windup = 3; // The "3, 2, 1" after the rainbow fish is caught.
export const lasts = 30; // The race itself. The music is written for this length.
export const pace = {
  speed:11, // Metres a second, about double the fastest ordinary swim.
  turn:1.4, // How much more sharply the turtle turns, so it can still weave about.
  start:1, // To reach full speed.
  finish:2.5, // To ease back down, before the time runs out.
  climb:9, // The turtle slows down where the seabed would lift it faster than this, in metres a second.
  // Steep coral can still lift it at up to about 12 for a moment.
  stroke:{sweep:.78, glide:.22}, // One stroke a second, which is 60 a minute.
  wider:1.38 // How much further the flippers sweep.
};
export const view = {
  wider:11, // Degrees added to the view at full speed.
  streaks:.5 // How bright the lines of bubbles rushing past are, from 0 to 1.
};
const find = 'Find big schools of fish for more points!';
const end = n=>'What a race!\n'+(n ? '+'+n+' fish :fish:\n' : '')+'Full energy! :energy:'; // It has been full all along.
export const words = {
  seen:'Catch the rainbow fish for\na boost of fish and speed!',
  race:find, // From the "3, 2, 1", so it moves out of the way as the race starts.
  read:stayFor(find,4), // How long that one stays once the race is on.
  end,
  over:stayFor(end(99),4.5) // How long the last one stays.
};
export const coming = {
  first:[50,64], // The first is due this far into a dive, picked at random. By 35 there's too little air for one.
  again:[40,65], // The wait for another once a race is over.
  missed:[20,35], // The wait for another after a miss.
  air:55, // None comes with less air than this.
  low:44, // One that's still about leaves with less than this, so a whole race fits in before the warning.
  apart:1, // How long nothing else comes after one.
  away:[21,26], // How far ahead it is.
  wide:12, // At most this many degrees to either side.
  high:1.5, // At most this far above or below the turtle.
  depth:[2.6,25],
  sand:12, // The least depth of water it comes in, so there's room for a ball of fish.
  room:3.5, // Open water around it.
  stays:16, // Then it swims off.
  behind:12, // It leaves sooner once it's this far behind.
  leaving:2, // How long that takes.
  reach:3, // It's a big fish, so it's easier to catch,
  hand:.6, // and is caught from this much further away with a finger or by tilting.
  close:16, // Once it's this near, it swims into the way of a turtle that would only just miss it,
  miss:8, // if a straight swim would pass within this of it,
  drift:2.6, // this fast, in metres a second,
  most:5 // and never further than this from where it was.
};
export const groups = {
  sizes:[[3,.45],[5,.35],[8,.2]], // How many fish, and how likely.
  first:[20,26], // How far ahead of the turtle the first one is.
  gap:[18,23], // From one to the next.
  ready:2, // How many are waiting at once.
  wide:20, // The most degrees the way turns from one to the next, so it's on an upright phone.
  high:2.4, // The most it climbs or dives.
  depth:[2.2,25],
  room:2.6, // Open water around each one.
  single:4, // Keep this far from ordinary fish where there's room.
  reach:reach+.5, // Touching one fish this close catches the whole group.
  late:1, // The last one can be up to this long past the end, at a straight swim.
  aside:9, // One further than this and well off to the side has been passed by. So has a near one
  // that's inside the turtle's turning circle, or the turtle could swim round it for ever.
  almost:17, // A group this close ahead when the time ends waits for the turtle,
  waits:4, // for this long.
  patience:.6, // One that's behind the turtle for this long swims off.
  arriving:1, // Swimming into place.
  leaving:1.6, // Swimming off.
  apart:.075 // Between one fish and the next as they're caught.
};
// What makes the groups easier to reach with a finger or by tilting. None of it
// happens with keys.
export const easier = {
  reach:.5, // A group is caught from this much further away.
  wide:14, // The most degrees the way turns, instead of `groups.wide`, on the narrowest screens,
  high:1.8, // and the most it climbs or dives.
  drift:1.6, // How fast a group swims towards a turtle that would only just miss it, in metres a second,
  miss:2, // if it would miss by up to this much more than the reach,
  close:12, // once it's this close.
  most:1.2 // It never goes further than this from its place.
};
// The big swirling tower of fish. Each of its fish is caught on its own.
export const ball = {
  fish:180,
  radius:4,
  tall:11, // Shorter where the water isn't deep enough.
  short:4, // It needs room for at least this height.
  away:[38,42], // Far enough to swim out of the haze.
  wide:14,
  every:8, // Seconds from one to the next.
  room:6.5,
  swirl:2.6, // How fast the fish swim round, in metres a second.
  part:3.6, // They part around the turtle from this close.
  reach:reach+.3,
  patience:5 // It waits this long behind the turtle, in case it turns back.
};
export const danger = {
  chance:.35, // The share of races that may have an animal. A few of those have no room for one.
  kind:'shark',
  between:[7,26], // It can only start with this much of the race left.
  scatter:.9, // The ball of fish swims off this long after the first mouthful, to make way for the animal,
  by:21, // or with this much of the race left if the turtle hasn't reached it.
  wide:8, // Until it has been passed, groups lead within this many degrees of the way
  round:9, // to a point this far behind it, so they never hide it or lead into it.
  turn:40, // It comes only when the fish ahead are within this many degrees of the way the turtle faces.
  open:[54,9], // They lead to where there's this much room, this far ahead, in at least
  deep:36, // this much water.
  notice:3, // In a race, a touch only counts once it's been in view this long.
  clear:8 // Groups of fish keep this far from where it's going.
};
// The rainbow fish swims ahead during a race, towards the next fish to catch.
const lead = {away:8.5, close:3, wide:15, high:1.4};

const angle = degrees=>degrees*Math.PI/180;
// Which way one point is from another.
const bearing = (a,b)=>Math.atan2(b.x-a.x,a.z-b.z);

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
      const swum = -4*come+9*go*go, a = along+swum, water = flow(s.x,s.z,s.depth,time);
      return {x:s.x+water.x+a*sin+across*cos, z:s.z+water.z-a*cos+across*sin,
        y:-s.depth+up+.06*Math.sin(wave+i*.9), yaw,
        size:(1-come)*smooth(1,.55,go)};
    };
    s.fish.push(f);
  }
  return s;
}

// A tower of fish, all swimming round the same way. `body` is the turtle.
function tower(id,tall,point,body,random) {
  const way = random()<.5 ? -1 : 1;
  const s = {...point,id,ball:true,tall,age:0,leaving:0,lost:0,fish:[]};
  for (let i=0; i<ball.fish; i++) {
    const level = 2*(i+.5)/ball.fish-1, start = i*2.39996, phase = random()*6.28;
    // Fuller on the outside, and narrower at the top and bottom.
    const r = ball.radius*Math.sqrt(.12+.88*random())*(1-.42*level*level), rate = way*ball.swirl/(.8+r);
    const f = {id:id+'/'+i,x:s.x,z:s.z,depth:s.depth,phase};
    f.still = time=>{
      const a = start+time*rate, wave = Math.sin(time*.8+phase), go = s.leaving/groups.leaving;
      const out = r*(1+.10*wave+2.2*go*go), y = level*tall/2;
      // The whole tower leans one way and then the other.
      const bend = .7*Math.sin(time*.55+y*.35), water = flow(s.x,s.z,s.depth,time);
      return {x:s.x+water.x+out*Math.cos(a)+bend, z:s.z+water.z+out*Math.sin(a)+.6*bend, y:-s.depth+y+.35*wave,
        yaw:-a-way*Math.PI/2+Math.PI/2, size:smooth(0,.8,s.age)*smooth(1,.4,go)};
    };
    f.at = time=>{
      const p = f.still(time), dx = p.x-body.x, dy = p.y+body.depth, dz = p.z-body.z, d = Math.hypot(dx,dy,dz);
      if (d>ball.part) return p;
      const push = 1.5*(1-d/ball.part)**2/Math.max(.3,d);
      return {...p,x:p.x+dx*push,y:p.y+dy*push,z:p.z+dz*push};
    };
    s.fish.push(f);
  }
  return s;
}

// A rainbow fish to catch, then the "3, 2, 1" and the race that follow.
export class Race {
  floating = null; // The rainbow fish, while there's one to catch.
  seen = false; // Whether one has come in this dive.
  leader = null; // The same fish, once it's caught and swims ahead.
  windup = 0; // Seconds until the race starts.
  left = 0; // Seconds of the race left.
  shoals = []; // Groups and balls of fish.
  caught = 0; // Fish caught in this race.
  route = null; // Where this one goes, from routes.js, or null for the open sea.
  way = 0; // The bearing of the furthest group ahead, which is where the turtle is likely to go.
  #random; #clock = 0; #next; #trial; #count = 0; #check = 0; #after = 0; #look = 0;
  #hand = false; #narrow = 0;
  #vary; #ways; #ball = 0; #danger = false; #meet = null; #facing = 0; #over = 0; #last = null;

  // `trial` brings a rainbow fish early, for trying it. If it's the kind of
  // animal that comes in races, every race has one. `vary` lets them go to other places, and naming one of those starts a race
  // there by itself.
  constructor(seed=1,trial,vary=false) {
    this.#vary = vary;
    this.#ways = randomSource(1+Math.abs(Math.round(seed)*48271%2147483646));
    this.#random = randomSource(1+Math.abs(Math.round(seed)*69621%2147483646));
    for (let i=0; i<5; i++) this.#random();
    this.#trial = trial;
    this.#next = typeof vary==='string' ? .8 : trial!==undefined ? 5 : between(coming.first,this.#random());
  }

  // The "3, 2, 1" or the race.
  get on() { return this.windup>0 || this.left>0; }
  // Seconds since it was caught, for the music, or -1.
  get since() { return this.windup ? windup-this.windup : this.left ? windup+lasts-this.left : -1; }
  // Whether dolphins race with the turtle.
  get together() { return this.on && this.route?.kind==='dolphins'; }
  // While this is true no new animal should start, unless the race asks for one.
  get busy() { return !!this.floating || this.on || this.shoals.length>0 || this.#after>0; }
  // Whether it's time for a rainbow fish, and how long until it is.
  get due() { return !this.busy && this.#clock>=this.#next; }
  get wait() { return this.busy ? coming.again[0] : Math.max(0,this.#next-this.#clock); }
  set wait(seconds) { this.#next = this.#clock+seconds; }
  // How much of the extra speed there is, from 0 to 1.
  get rush() { return this.left ? smooth(0,pace.start,lasts-this.left)*smooth(0,pace.finish,this.left) : 0; }

  // How much more sharply the turtle turns.
  get agility() { return 1+(pace.turn-1)*this.rush; }

  // True while an animal could cross the way ahead. A ball of fish would hide it.
  get daring() {
    return this.#danger && this.rush===1 && this.left>=danger.between[0] && this.left<=danger.between[1]
      && Math.abs(turned(this.way-this.#facing))<=angle(danger.turn) && !this.shoals.some(s=>!s.leaving && (s.ball ? !s.lost : s.lost));
  }
  // Given where it will cross the turtle's way, and its own bearing.
  met({x,z,yaw}) {
    this.#danger = false;
    this.#meet = {x:x-danger.round*Math.sin(yaw),z:z+danger.round*Math.cos(yaw)};
  }

  // What the guide should point to instead of ordinary fish, if anything.
  get targets() {
    if (this.floating && !this.floating.leaving) return [this.floating];
    if (!this.on && !this.shoals.length) return null;
    return this.shoals.filter(s=>!s.leaving).map(s=>s.fish[0]);
  }
  get fish() { return this.shoals.flatMap(s=>s.fish); }

  get words() {
    if (this.floating && !this.floating.leaving && this.floating.age>.6) return words.seen;
    if (this.windup || this.left && lasts-this.left<words.read) return words.race;
    if (this.left) return '';
    return this.#over>0 ? words.end(this.caught) : '';
  }

  // The turtle's speed, from what its energy gives it.
  speed(body,normal) {
    const wanted = normal+(pace.speed-normal)*this.rush;
    if (wanted<=normal) return normal;
    // Racing up a slope or a reef would throw the turtle upwards, so ease off for it.
    const rise = Math.max(...[.03,.08,.15,.25,.4,.6].map(time=>
      (body.depth-deepest({x:body.x+Math.sin(body.heading)*wanted*time,z:body.z-Math.cos(body.heading)*wanted*time}))/time));
    return rise>pace.climb ? Math.max(normal,wanted*pace.climb/rise) : wanted;
  }

  // `calm` is false during a warning, a breath or the first dive, and `alone`
  // is false when an animal or a diver is about. `turn` is true when a rainbow fish can look for room. `animals` are the ones in this
  // race. `on` hears 'found', then 'start', and 'fish' with what was
  // caught and whether it was one mouthful of a ball.
  // `hand` is true for a finger or tilting, and `narrow` is how narrow the screen is,
  // from 0 to 1. `riding` is true while there's a fast ride or its ring, and nothing here starts then.
  advance(body,time,{air,calm,alone,riding=false,turn=true,singles=[],animals=[],hand=false,narrow=0},on) {
    this.#hand = hand;
    this.#narrow = hand ? narrow : 0;
    if (hand && calm && this.rush) this.#drift(body,animals);
    this.#clock += step;
    this.#after = Math.max(0,this.#after-step);
    this.#over = Math.max(0,this.#over-step);
    if (this.floating) this.#float(body,air,time,on);
    else if (this.due && turn && calm && alone && !riding && air>=coming.air && this.#clock>=this.#look) this.#offer(body,singles);
    if (typeof this.#vary==='string' && !this.on && calm && !riding && this.#clock>=this.#next && air>=coming.air) {
      this.floating = null;
      this.#catch(body,air,{x:body.x+4*Math.sin(body.heading),z:body.z-4*Math.cos(body.heading),depth:body.depth,yaw:body.heading},on);
    }
    if (this.windup) {
      this.windup = this.windup-step<1e-9 ? 0 : this.windup-step;
      if (!this.windup) {
        this.left = lasts;
        this.#ball = 0;
        on('start');
      }
    } else if (this.left) {
      this.left = this.left-step<1e-9 ? 0 : this.left-step;
      if (!this.left) this.#end(body);
    }
    this.#ball -= step;
    if (this.on && calm && (this.#check -= step)<=0) {
      this.#check = .15;
      if (this.left && this.#ball<=0) this.#gather(body,animals);
      this.#fill(body,singles,animals);
    }
    this.#school(body,time,on);
    const last = this.shoals.findLast(s=>!s.ball && !s.leaving && !s.lost);
    this.#facing = body.heading;
    this.way = last ? bearing(body,last) : body.heading;
    this.#lead(body,animals);
  }

  #offer(body,singles) {
    this.#look = this.#clock+.5;
    if (body.avoid || Math.abs(body.turn)>.5 || body.depth<1.5) return;
    const random = this.#random;
    for (let i=0; i<8; i++) {
      const p = this.#point(body,body.heading+angle(coming.wide)*(2*random()-1),between(coming.away,random()),
        coming.high,coming.depth);
      if (sandDepth(-p.z)<coming.sand || !roomFor(p,coming.room,p.depth) || !inView(body,p.x,p.depth,p.z)
        || !clearLine(body,p) || crowded(p,singles,2.5)) continue;
      this.floating = {...p,radius:1.6,id:'rainbow/'+this.#count++,age:0,leaving:0,phase:random()*6.28,yaw:p.heading+Math.PI/2,
        home:{x:p.x,z:p.z},across:p.heading+Math.PI/2};
      this.seen = true;
      const f = this.floating;
      f.at = ()=>({x:f.x,y:-f.depth,z:f.z,yaw:Math.PI-f.yaw});
      return;
    }
  }

  #point(start,heading,away,high,[least,most]) {
    const x = start.x+Math.sin(heading)*away, z = start.z-Math.cos(heading)*away;
    const depth = clamp(start.depth+high*(2*this.#random()-1),least,Math.min(most,deepest({x,z})-.6));
    return {x,z,depth,heading};
  }

  // It swims to and fro across the way ahead, side on, so its shape is clear.
  #float(body,air,time,on) {
    const p = this.floating, {ahead,away} = from(body,p), was = {x:p.x,z:p.z};
    p.age += step;
    if (!p.leaving) this.#meetTurtle(body,p);
    const a = p.age*.62+p.phase, sin = Math.sin(p.across), cos = Math.cos(p.across), go = p.leaving/coming.leaving;
    const along = 1.5*Math.sin(a), over = .5*Math.sin(2*a)-7*go*go;
    const water = flow(p.home.x,p.home.z,p.depth,time);
    p.x = p.home.x+water.x+sin*along+cos*over;
    p.z = p.home.z+water.z-cos*along+sin*over;
    if (p.age>step) p.yaw += turned(bearing(was,p)-p.yaw)*(1-Math.exp(-6*step));
    // One that's leaving can be too late for a whole race before the warning.
    if (away<=coming.reach+(this.#hand ? coming.hand : 0) && air>=coming.low-1) {
      this.floating = null;
      this.#catch(body,air,p,on);
    } else if (p.leaving || p.age>coming.stays || ahead<-coming.behind || air<coming.low) {
      p.leaving += step;
      if (p.leaving<coming.leaving) return;
      this.floating = null;
      this.#rest(coming.missed);
    }
  }

  // Bring it nearer to where a straight swim would pass it.
  #meetTurtle(body,p) {
    const {ahead,side,down,away} = from(body,p), miss = Math.hypot(side,down);
    if (ahead<1 || away>coming.close || miss<.5 || miss>coming.miss) return;
    p.first ??= {x:p.home.x,z:p.home.z,depth:p.depth};
    const by = -coming.drift*step/miss, cos = Math.cos(body.heading), sin = Math.sin(body.heading);
    const home = {x:p.home.x+by*side*cos,z:p.home.z+by*side*sin}, depth = p.depth+by*down;
    if (Math.hypot(home.x-p.first.x,home.z-p.first.z,depth-p.first.depth)>coming.most) return;
    if (depth<coming.depth[0] || depth>deepest(home)-.6 || !roomFor(home,coming.room,depth)) return;
    Object.assign(p,{home,depth});
  }

  #catch(body,air,p,on) {
    this.windup = windup;
    this.caught = this.#check = this.#over = 0;
    this.#meet = null;
    this.#danger = this.#random()<danger.chance || this.#trial===danger.kind;
    this.route = this.#vary ? routeFor(body,air,this.#ways,typeof this.#vary==='string' ? this.#vary : undefined) : null;
    if (this.route) this.#danger = false; // One thing at a time.
    this.leader = {turn:0,away:Math.max(1.2,from(body,p).ahead),high:body.depth-p.depth,x:p.x,z:p.z,depth:p.depth,yaw:p.yaw,age:0,leaving:0};
    on('found',p);
  }

  // Keep it on screen in front of the turtle, whichever way the turtle turns.
  #lead(body,animals) {
    const f = this.leader;
    if (!f) return;
    f.age += step;
    if (!this.on) f.leaving += step;
    if (f.leaving>=coming.leaving) {
      this.leader = null;
      return;
    }
    const [next] = this.shoals.filter(s=>!s.leaving && from(body,s).ahead>3);
    const aside = p=>turned(bearing(body,p)-body.heading);
    let to = next ? clamp(aside(next),-angle(lead.wide),angle(lead.wide)) : 0;
    // Never hide an animal behind it.
    const shown = animals.find(m=>m.visible && from(body,m).ahead>0), beside = shown && aside(shown);
    if (shown && Math.abs(to-beside)<angle(lead.wide)) to = beside+(beside>0 ? -1 : 1)*angle(lead.wide);
    f.turn = near(f.turn,to,step,.45);
    // Come in close where a reef is in the way.
    if ((f.look = (f.look ?? 0)-step)<=0) {
      f.look = .15;
      f.blocked = !clearLine(body,{x:body.x+Math.sin(body.heading+f.turn)*lead.away,z:body.z-Math.cos(body.heading+f.turn)*lead.away});
    }
    f.away = near(f.away,(f.blocked ? lead.close : lead.away)+22*(f.leaving/coming.leaving)**2,step,f.blocked ? .2 : .5);
    f.high = near(f.high,(next ? clamp(body.depth-next.depth,-lead.high,lead.high) : 0)+.5,step,.6);
    const heading = body.heading+f.turn+.05*Math.sin(f.age*2.3), was = {x:f.x,z:f.z};
    f.x = body.x+Math.sin(heading)*f.away;
    f.z = body.z-Math.cos(heading)*f.away;
    f.depth = clamp(body.depth-f.high+.12*Math.sin(f.age*3.1),.8,deepest(f));
    f.yaw += turned(bearing(was,f)-f.yaw)*(1-Math.exp(-7*step));
  }

  #rest(wait) {
    this.#after = coming.apart;
    this.#next = this.#clock+(this.#trial!==undefined ? 15 : between(wait,this.#random()));
  }

  // Bring a ball of fish to swim through, unless it would hide an animal.
  #gather(body,animals) {
    if (narrowing(this.route) || animals.some(m=>from(body,m).ahead>-3) || this.shoals.some(s=>s.ball && !s.leaving && !s.lost)) return;
    // After the first ball, an animal goes next if there's one to come.
    if (this.#danger && this.left<lasts-2 && this.left>danger.between[0]) return;
    const random = this.#random;
    for (let i=0; i<14; i++) {
      const heading = body.heading+angle(ball.wide)*(1+i/5)*(2*random()-1), away = between(ball.away,random());
      const x = body.x+Math.sin(heading)*away, z = body.z-Math.cos(heading)*away;
      if (away/pace.speed>this.left-.5) return;
      const floor = deepest({x,z}), tall = Math.min(ball.tall,floor-1.4);
      const p = {x,z,heading,depth:clamp(body.depth,1.2+tall/2,floor-tall/2)};
      if (tall<ball.short || !roomFor(p,ball.room,p.depth+tall/2) || !clearLine(body,p)) continue;
      this.shoals.push(tower('ball/'+this.#count++,tall,p,body,random));
      this.#ball = ball.every;
      return;
    }
  }

  // The smallest turn that leads to room for an animal to cross. Of two the same,
  // take the one towards the open sea.
  #open(start) {
    const [away,room] = danger.open, sea = turned(start.heading)>0 ? -1 : 1;
    for (const turn of [0,20,-20,40,-40,60,-60,90,-90,130,-130,180]) {
      const heading = start.heading+sea*angle(turn);
      const p = {x:start.x+Math.sin(heading)*away,z:start.z-Math.cos(heading)*away};
      if (sandDepth(-p.z)>=danger.deep && roomFor(p,room,start.depth) && clearLine(start,p)) return sea*angle(turn);
    }
    return 0;
  }

  // Keep the next groups waiting ahead, each an easy swim from the one before.
  #fill(body,singles,animals) {
    const waiting = this.shoals.filter(s=>!s.leaving && !s.ball), random = this.#random;
    // Only one until an animal that's due has come, so none are in front of it.
    const due = this.#danger && this.left>0 && this.left<=danger.between[1];
    if (waiting.length>=(due ? 1 : groups.ready)) return;
    // Go on from the last group only while the turtle is still heading for it.
    const last = waiting.findLast(s=>{
      const {ahead,away} = from(body,s);
      return ahead>.6*away;
    });
    const start = last ?? body;
    const time = this.windup+(this.left || lasts), crossing = animals.filter(m=>from(body,m).ahead>-3);
    const to = crossing.length && this.#meet ? turned(bearing(start,this.#meet)-start.heading)
      : due ? this.#open(start) : 0;
    const limit = (usual,least)=>usual+(least-usual)*this.#narrow;
    const guide = this.route && guideBy(this.route,body,start,1-(time-from(body,start).away/pace.speed)/lasts,this.#narrow);
    if (guide?.stop) return void this.shoals.push(school('shoal/'+this.#count++,this.#pick(),guide.stop,random));
    const most = due || crossing.length || guide ? danger.wide : limit(groups.wide,easier.wide);
    const towards = guide ? clamp(guide.turn,-angle(groups.wide),angle(groups.wide)) : Math.abs(to)>Math.PI/2 && crossing.length ? 0 : clamp(to,-angle(groups.wide),angle(groups.wide));
    for (let i=0; i<18; i++) {
      // Look wider and nearer if there are reefs in the way.
      const wide = angle(most)*(1+i/14), closer = 1-.3*i/18;
      const p = this.#point(start,start.heading+towards+wide*(2*random()-1),closer*between(last ? groups.gap : groups.first,random()),
        limit(groups.high,easier.high),groups.depth);
      if (guide) p.depth = clamp(guide.depth,groups.depth[0],Math.min(groups.depth[1],deepest(p)-.6));
      if (from(body,p).away/pace.speed>time+groups.late) continue;
      if (!roomFor(p,groups.room,p.depth) || !clearLine(start,p) || i<12 && crowded(p,singles,groups.single)) continue;
      if (crossing.some(m=>crosses(m,p)) || this.shoals.some(s=>s.ball && Math.hypot(s.x-p.x,s.z-p.z)<ball.radius+3)) continue;
      this.shoals.push(school('shoal/'+this.#count++,this.#pick(),p,random));
      return;
    }
  }

  #pick() {
    let t = this.#random();
    for (const [size,chance] of groups.sizes) if ((t -= chance)<0) return size;
    return groups.sizes[0][0];
  }

  // Bring the next group a little nearer to where a straight swim would pass it.
  #drift(body,animals) {
    for (const s of this.shoals) {
      const {ahead,side,down,away} = from(body,s);
      if (s.ball || s.leaving || ahead<1 || away>easier.close) continue;
      const miss = Math.hypot(side,down);
      if (miss<groups.reach*.5 || miss>groups.reach+easier.reach+easier.miss) continue;
      s.home ??= {x:s.x,z:s.z,depth:s.depth};
      const by = -easier.drift*step/miss, cos = Math.cos(body.heading), sin = Math.sin(body.heading);
      const p = {x:s.x+by*side*cos,z:s.z+by*side*sin,depth:s.depth+by*down};
      if (Math.hypot(p.x-s.home.x,p.z-s.home.z,p.depth-s.home.depth)>easier.most) continue;
      if (p.depth<groups.depth[0] || p.depth>deepest(p)-.6 || !roomFor(p,groups.room,p.depth) || animals.some(m=>crosses(m,p))) continue;
      for (const moved of [s,...s.fish]) Object.assign(moved,p);
    }
  }

  #school(body,time,on) {
    const reached = groups.reach+(this.#hand ? easier.reach : 0);
    // Look along the whole way since the last mouthful, not only where it ended.
    const bite = this.#bite(body);
    for (const s of [...this.shoals]) {
      s.age += step;
      const {ahead,side,away} = from(body,s);
      if (s.ball) {
        if (bite && Math.hypot(s.x-body.x,s.z-body.z)<ball.radius*3) this.#eat(s,bite,time,on);
      } else if (away<reached+3) {
        const fish = s.fish.map(f=>({f,...f.at(time)}));
        if (fish.some(({x,y,z})=>Math.hypot(x-body.x,y+body.depth,z-body.z)<=reached)) {
          this.shoals.splice(this.shoals.indexOf(s),1);
          this.#check = 0;
          this.#take(fish,false,on);
          continue;
        }
      }
      // Leave one that's behind the turtle, or that it has turned away from.
      const circle = body.speed/(turnRate*body.agile);
      const missed = away>groups.aside || Math.hypot(ahead,Math.abs(side)-circle)<circle-reached;
      const lost = ahead<-2 || !s.ball && missed && Math.abs(side)>ahead*Math.tan(angle(60));
      s.lost = lost ? s.lost+step : 0;
      if (s.bitten) s.bitten += step;
      // A turtle that keeps turning back to a ball never swims straight enough to be shown an animal fairly.
      const scatter = s.ball && this.#danger && (s.bitten>danger.scatter || this.left<danger.by);
      if (s.leaving || scatter || s.lost>(s.ball ? ball : groups).patience || !this.on && !s.last) s.leaving += step;
      if (s.last && (s.last -= step)<=0) s.last = 0;
      if (s.leaving>=groups.leaving) this.shoals = this.shoals.filter(o=>o!==s); // It may have been eaten just now.
    }
  }

  // Once every few steps, so a ball of fish isn't one long blur of chimes.
  #bite(body) {
    const p = {x:body.x,y:-body.depth,z:body.z}, last = this.#last;
    if (last && this.#clock-last.clock<groups.apart) return;
    this.#last = {...p,clock:this.#clock};
    return last && this.#clock-last.clock<.2 && {from:last,to:p};
  }

  #eat(s,{from:a,to:b},time,on) {
    const way = [b.x-a.x,b.y-a.y,b.z-a.z], length = way[0]**2+way[1]**2+way[2]**2 || 1, fish = [];
    for (const f of s.fish) {
      const p = f.still(time), t = clamp(((p.x-a.x)*way[0]+(p.y-a.y)*way[1]+(p.z-a.z)*way[2])/length,0,1);
      if (Math.hypot(p.x-a.x-t*way[0],p.y-a.y-t*way[1],p.z-a.z-t*way[2])<=ball.reach) fish.push({f,...f.at(time)});
    }
    if (!fish.length) return;
    s.bitten ||= step;
    const gone = new Set(fish.map(({f})=>f));
    s.fish = s.fish.filter(f=>!gone.has(f));
    if (!s.fish.length) this.shoals.splice(this.shoals.indexOf(s),1);
    this.#take(fish,true,on);
  }

  #take(fish,mouthful,on) {
    this.caught += fish.length;
    on('fish',fish,mouthful);
  }

  #end(body) {
    for (const s of this.shoals) {
      const {ahead,away} = from(body,s);
      if (ahead>0 && away<groups.almost) s.last = groups.waits;
    }
    this.#over = words.over;
    this.#rest(coming.again);
  }
}

function crowded(p,fish,room) {
  return fish.some(f=>Math.hypot(f.x-p.x,f.z-p.z,f.depth-p.depth)<room);
}
// Whether a point is close to where an animal is, or will be in a few seconds.
function crosses(m,p) {
  const sin = Math.sin(m.yaw), cos = Math.cos(m.yaw);
  const t = clamp((p.x-m.x)*sin-(p.z-m.z)*cos,0,14);
  return Math.hypot(m.x+sin*t-p.x,m.z-cos*t-p.z)<danger.clear;
}
