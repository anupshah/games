import { beats, bend as arching, body as bottlenose } from './dolphin.js';
import { fishAround } from './fish.js';
import { attacking, hunt, hunting } from './hunting.js';
import { cycle, rise, trail } from './jellyfish.js';
import { inKelp } from '../sea/kelp.js';
import { randomSource } from '../sea/outcrops.js';
import { cameraAngle, cameraPitch, cameraRise, clamp, from, lens, near as closer, roomFor, sandDepth, smooth, step } from '../turtle/swim.js';
import { bend, body as humpback, length, raised, rate } from './whale.js';

// Every value that sets when the animals appear and how they behave is here.
// Distances are in metres and times in seconds.
export const pacing = {
  quiet:12, // A new dive has this long without animals. A great white is the first, so it's in view soon after.
  gap:[6,4], // Open water after one has gone, at the start and later in a dive.
  missed:2, // The wait is only this long after one that the player never saw.
  build:360, // How long the gap and the groups take to reach their later values.
  begun:.6, // They start this far on.
  kinds:['jellyfish','dolphin','shark','whale'],
  risky:.5, // How much sooner than chance a dangerous one is picked over a friendly one.
  air:28, // Start nothing with less air than this.
  range:54, // How far away the front of an animal starts, which is out of sight.
  leave:62, // It's gone for good once the turtle is this far away.
  stay:14, // After this long it only has to be out of sight, so one the turtle has turned away from can't keep the others away.
  lost:1.5, // One that's out of sight goes this soon if the turtle is getting no closer,
  behind:26, // and so does one that's this far behind it.
  notice:[2.5,3.5], // A touch only counts once the animal has been in view this long. The second is while looking up.
  cross:80, // How far past the turtle's line the way is checked.
  sink:55, // From this far past the line it swims down out of sight.
  divers:7, // How far a dangerous animal keeps from a diver,
  meets:30, // for this long after it starts.
  shy:1.1 // Metres a second at most while it's nearby and out of view.
};
// For trying the whales, one that's further off than `far` hurries by up to `quick` times
// its speed and turns towards the turtle, so a player who keeps turning meets it too. It goes by
// the way the turtle has been going over the last `drift` seconds, up to `ahead` seconds on, and
// aims `aside` metres to one side. It can come in on any of these bearings.
const trying = {quick:3, far:16, drift:5, ahead:5, aside:5, turn:.3, angle:[70,95,45,120,20]};
// `speed` stays below the turtle's slowest, so nothing can chase it. `angle` is
// the bearing it comes in on, from 0 for head-on to 90 for straight across.
// `lead` is how far past the turtle's line it is as a straight swim meets it.
// `depth` is the range it keeps to. `room` is the open water it needs around it.
// `body` is a chain of spheres inside the visible animal: ahead, up, radius and,
// for a fin, how far to the right. `below` is how far it hangs down, and `long` is
// how far a big one's nose is from its middle. Only a
// `danger` ends a dive. The others nudge the turtle aside.
export const animals = {
  jellyfish:{danger:true, below:3.2, speed:.1, angle:90, lead:0, depth:[3.2,24], group:3, space:7, room:6, sight:34,
    body:[[0,0,.72],[0,-.95,.38],[0,-1.75,.32],[0,-2.45,.26],[0,-3,.2]]},
  dolphin:{below:.4, speed:2.7, angle:52, lead:1.7, depth:[1.4,22], group:3, space:3.4, room:4, sight:34, body:bottlenose},
  shark:{danger:true, below:.8, speed:1.8, angle:62, lead:1, depth:[3.5,25], group:1, space:0, room:4.5, sight:44,
    body:[[1.9,-.07,.29],[1.45,-.03,.42],[.8,-.04,.53],[.1,-.03,.52],[-.55,0,.35],[-1,.04,.14]]},
  whale:{below:2.8, speed:1.5, angle:70, lead:7.4, depth:[6.5,21], group:1, space:0, room:12.5, sight:50, long:length/2, body:humpback}
};
// Both sharks cross the turtle's way in the same way. A great white then goes for it, as hunting.js says. The body above is
// the great white's, and a tiger shark is slimmer.
const slim = {body:[[1.85,0,.17],[1.4,0,.3],[.7,0,.38],[0,0,.32],[-.7,.02,.12]]};
export const breeds = ['white','tiger'];
export const turnOf = n=>breeds[Math.abs(Math.round(n))%2]; // They take turns.
export const bodyOf = (kind,{breed}={})=>(breed==='tiger' ? slim : animals[kind]).body;
const kindOf = name=>breeds.includes(name) ? 'shark' : name==='whales' ? 'whale' : animals[name] && name;
// For more chance of room in a race, it can also cross this many degrees to either
// side of the turtle's way, and come in on these bearings.
const crossing = {turn:[0,8,-8], angle:[62,50,75]};
// There are rocks all round where a dive starts, so the first great white has more ways to come. Where it meets the turtle's way it
// needs this much room, and its own way is only checked for this far past there. By then it's out of sight.
const arriving = {turn:[0,8,-8,18,-18,30,-30], angle:[62,50,75,35,90], room:5.5, cross:56};
export const shell = .38; // The turtle's own radius.
// Hazards stay beyond the drop, and whales over much deeper water.
const sea = {whale:300, other:36};
const deep = 26; // An animal that swims below this is out of sight, so a wide reef can be in its way.
// Leave the first trail of fish alone.
const opening = {x:0,z:-33,radius:48};

const levels = .7; // How gently a whale levels off for a visit, and goes on afterwards.

const lerp = (a,b,t)=>a+(b-a)*t;

// Dolphins swim in arcs and take a breath at the top of each one if they reach
// the surface. A whale rises for a breath after it has crossed.
function course(kind,depth) {
  if (kind==='dolphin') {
    const high = Math.min(depth-.3,5), length = Math.max(13,4.2*high);
    return {top:length/2, length, at:u=>depth-high*(1-Math.cos(2*Math.PI*u/length))/2};
  }
  if (kind==='whale' && depth<11) {
    const high = depth-1.05;
    return {top:29, length:Infinity, at:u=>depth-high*smooth(3,27,u)*smooth(56,32,u)};
  }
  return {top:Infinity, length:Infinity, at:()=>depth};
}

function locate(group,m) {
  const {kind,x,z,sin,cos,path} = group, u = m.travel, along = u+m.along, stage = u-(m.late ?? 0);
  // Dolphins finish an arc first, so they never dive faster than they swim.
  const end = path.length<Infinity ? Math.ceil(pacing.sink/path.length)*path.length : pacing.sink;
  const level = u=>path.at(Math.min(u,end)), sunk = u=>{
    const past = Math.max(0,u-end);
    return past<10 ? .035*past*past : .7*past-3.5;
  };
  const sway = kind==='shark' && !m.hunt ? 1.1 : 0, bend = 2*Math.PI/26;
  const across = m.across+sway*Math.sin(u*bend);
  m.x = x+sin*along+cos*across;
  m.z = z-cos*along+sin*across;
  m.depth = level(stage)+sunk(u)+m.lower;
  m.yaw = group.yaw+Math.atan(sway*bend*Math.cos(u*bend));
  if (kind==='jellyfish') {
    m.beat = m.phase+m.age/cycle;
    m.depth -= rise(m.beat);
  }
  if (kind==='whale') m.beat = m.phase+m.age*rate;
  if (kind==='dolphin') m.beat = m.phase+m.age*2*Math.PI*beats(animals.dolphin.speed);
  m.pitch = kind==='jellyfish' ? 0 : -Math.atan(((level(stage+.1)-level(stage-.1))*(1-(m.stays ?? 0))+sunk(u+.1)-sunk(u-.1))/.2)+(m.hunt ? m.slope : 0);
  return m;
}

// Whether a part of a whale is in one of its flippers. The others off to the side are its tail.
export const isFlipper = (ahead,side)=>!!side && ahead>-2;

// The world position of each sphere in an animal, or in any `body` like theirs.
export function spheres(kind,m,visit,like) {
  const body = like?.body ?? bodyOf(kind,m);
  const sin = Math.sin(m.yaw), cos = Math.cos(m.yaw), climb = Math.sin(m.pitch), flat = Math.cos(m.pitch), size = m.scale ?? 1;
  body.forEach(([ahead,up,radius,side=0],i)=>{
    if (kind==='jellyfish') {
      const move = trail(m.beat ?? 0,up);
      ahead -= move.back;
      side += move.right;
      up += move.up;
      radius *= move.width;
    }
    if (kind==='whale') {
      if (isFlipper(ahead,side)) [side,up] = raised(side,up,m.face);
      up += bend(ahead,m.beat ?? 0);
      if (m.moved) [side,up] = [side*Math.cos(m.roll)-up*Math.sin(m.roll),side*Math.sin(m.roll)+up*Math.cos(m.roll)];
    }
    if (kind==='dolphin') up += arching(ahead,m.beat ?? 0,m.effort ?? 1,m.arch ?? 0);
    const far = size*(ahead*flat-up*climb);
    side *= size;
    visit(m.x+sin*far+cos*side,m.depth-size*(ahead*climb+up*flat),m.z-cos*far+sin*side,radius*size,i);
  });
}

// The camera on an upright phone and a sideways one, with no rocks nearby. An animal
// only counts as seen when both show it.
const screens = [390/844,844/390].map(aspect=>{
  const {narrow,view,back} = lens(aspect);
  return {aspect,narrow,back,half:Math.tan(view*Math.PI/360)};
});
const edge = .92; // Leave out the edge of the screen.
export function inView(body,x,depth,z,sight=Infinity,tilt=0) {
  const sin = Math.sin(body.yaw), cos = Math.cos(body.yaw), dx = x-body.x, dz = z-body.z;
  const across = Math.abs(dx*cos+dz*sin), along = dx*sin-dz*cos;
  if (Math.hypot(dx,dz,depth-body.depth)>sight || along<-2) return false;
  return screens.every(({aspect,narrow,back,half})=>{
    const angle = cameraAngle(tilt), trail = back*Math.cos(angle);
    const rise = cameraRise(body.z+cos*trail,-body.depth,-Math.tan(angle)*trail,body.x-sin*trail);
    const zoom = Math.min(1,Math.hypot(trail,rise)/back);
    const pitch = cameraPitch(narrow,rise,trail,tilt,body.pitch);
    const forward = along+trail, up = body.depth-depth-rise;
    const ahead = forward*Math.cos(pitch)+up*Math.sin(pitch), above = up*Math.cos(pitch)-forward*Math.sin(pitch);
    const reach = edge*half*ahead/zoom;
    return ahead>2 && across<reach*aspect && Math.abs(above)<reach;
  });
}

// How near a part of an animal came to the turtle on its way from one place to the next. This is the
// whole path since the last step, not only where it ended.
export function swept([a,b,c],now) {
  const x = now[0]-a, y = now[1]-b, z = now[2]-c, length = x**2+y**2+z**2;
  const t = length ? clamp(-(a*x+b*y+c*z)/length,0,1) : 0;
  return Math.hypot(a+t*x,b+t*y,c+t*z);
}

export class Encounters {
  current = null;
  clock = 0;
  white = false; // Whether a great white has been in view in this dive. Until then it's what comes.

  hold = false; // Set while something else needs the player's attention.
  tilt = 0; // 1 while the player is looking up.
  divers = ()=>[]; // Set to where the divers near a place will be in so many seconds, so that a dangerous animal keeps away from them.
  whales = false; // Set while other whales are about, because there's only ever one group of them.
  pod = false; // Set when a whole pod of dolphins has its own visits, so that two or three never cross as well.
  friend = false; // Set while a harmless shark is about, so that a dangerous one never joins it.
  #random; #next = 0; #retry = 0; #last; #only; #breed; #sharks; #soon; #drift; #wanted;

  // `only` limits a dive to one kind of animal, or one breed of shark, and starts
  // early, for trying it. `whales` brings one soon however the turtle swims.
  constructor(seed=1,only) {
    this.seed = seed;
    this.#random = randomSource(1+Math.abs(Math.round(seed)*48271%2147483646));
    for (let i=0; i<5; i++) this.#random();
    this.#only = kindOf(only);
    this.#breed = breeds.includes(only) ? only : '';
    this.#sharks = seed;
    this.#soon = only==='whales';
    this.#next = this.#soon ? 3 : this.#only ? 12 : pacing.quiet;
  }

  // Carry on with a dive that has lasted this long.
  resume(lasted,white) {
    this.#next += lasted-this.clock;
    this.clock = lasted;
    this.white = white;
  }

  get progress() { return clamp(pacing.begun+(this.clock-pacing.quiet)/pacing.build,0,1); }
  // Whether it's time for one, and how long until it is.
  get due() { return !this.current && this.clock>=this.#next; }
  get wait() { return this.current ? 0 : Math.max(0,this.#next-this.clock); }
  set wait(seconds) { this.#next = this.clock+seconds; }
  get trying() { return !!this.#only || this.#soon; }
  // Make this kind, or breed of shark, the next one to cross, and soon.
  call(kind) {
    this.#wanted = kind;
    this.wait = Math.min(this.wait,2);
  }
  // Whether the great white that every dive starts with is still to come.
  get early() { return !this.white && !this.#only && !this.#soon; }

  // `on` hears about an animal coming into view and taking a breath. Returns the
  // kind of dangerous animal the turtle has touched, or undefined.
  advance(body,air,fish=[],on=()=>{}) {
    this.clock += step;
    if (this.#soon) this.#follow(body);
    const group = this.current;
    if (!group) {
      if (this.due && !this.hold && this.clock>=this.#retry && !this.begin(body,air,fish)) this.#retry = this.clock+.4;
      return;
    }
    // Well inside the kelp the leaves hide them. None comes near it, so the turtle has time to see one again on its way out.
    const {kind} = group, {speed,sight,danger} = animals[kind], hides = inKelp(body.x,body.z,-3);
    let near = Infinity, touched;
    for (const m of group.members) {
      const was = m.offsets, away = m.distance;
      let visible = false, distance = Infinity, touching = false;
      // Slow down for a turtle that can't see it, so nothing swims in from the side.
      const calm = !m.visible && m.distance<20 && m.closing ? Math.min(1,pacing.shy/speed)
        : this.#soon && m.distance>trying.far && this.#seek(group,m,body) ? trying.quick : 1;
      m.pace += (calm-m.pace)*(1-Math.exp(-2.5*step));
      const before = m.travel-(m.late ?? 0);
      // The parts of it from the last step say how near it is, so a great white can't start before it has any.
      const hunts = m.offsets && group.breed===hunting.breed && !group.racing && hunt(m,body,speed*m.pace,!hides && !this.#minded(group,air));
      const last = {x:m.x,z:m.z};
      m.travel += (hunts ? m.rush : speed*m.pace)*step;
      if (kind==='whale') {
        // It stays level for as long as the turtle is visiting it, and goes on up for its breath afterwards.
        m.stays = closer(m.stays ?? 0,Number(!!m.visited),step,levels);
        m.late = (m.late ?? 0)+m.stays*speed*m.pace*step;
      }
      m.age += step;
      // Its own way from here on, instead of the group's.
      if (hunts) {
        const sin = Math.sin(m.yaw), cos = Math.cos(m.yaw), back = m.travel-m.rush*step+m.along;
        Object.assign(group,{yaw:m.yaw,sin,cos,x:last.x-sin*back-cos*m.across,z:last.z+cos*back-sin*m.across});
      }
      locate(group,m);
      m.offsets = [];
      spheres(kind,m,(x,depth,z,radius,i)=>{
        const now = [x-body.x,body.depth-depth,z-body.z], old = was?.[i] ?? now;
        m.offsets.push(now);
        visible ||= !hides && inView(body,x,depth,z,sight,this.tilt);
        distance = Math.min(distance,Math.hypot(...now));
        if (swept(old,now)<radius+shell) touching = true;
      });
      m.visible = visible;
      m.distance = distance;
      m.closing = !(distance>away);
      m.seen = visible ? Math.min(4,m.seen+step) : Math.max(0,m.seen-.5*step);
      near = Math.min(near,distance);
      if (visible && !group.seen) {
        group.seen = true;
        this.white ||= group.breed==='white';
        on('seen',m,kind);
      }
      const {top,length} = group.path;
      if (length<Infinity ? Math.floor((m.travel-top)/length)>Math.floor((before-top)/length) && m.depth<1.4
        : before<top && m.travel-(m.late ?? 0)>=top) on('breath',m,kind);
      if (danger && touching && m.seen>=Math.max(group.notice,lerp(...pacing.notice,this.tilt))) touched = kind;
    }
    group.apart = group.members.some(m=>m.closing) ? 0 : group.apart+step;
    // A race's animal crosses once, so the turtle never comes back to it later.
    const done = group.racing && group.seen || !this.#soon && group.members[0].age>pacing.stay || group.apart>pacing.lost;
    const gone = near>sight+6 || near>pacing.behind && group.members.every(m=>from(body,m).ahead<-pacing.behind);
    const hidden = gone && done && !group.members.some(m=>m.visible);
    if (near>pacing.leave || hidden) {
      this.current = null;
      this.#next = this.clock+(group.seen ? lerp(...pacing.gap,this.progress) : pacing.missed);
    }
    return touched;
  }

  // Whether a great white should leave the turtle alone: it's short of air or breathing, or there are divers close by.
  #minded(group,air) {
    return !!air.warning || air.breathing || air.level<hunting.air || this.divers(group,0).some(d=>group.members.some(m=>Math.hypot(d.x-m.x,d.z-m.z,d.depth-m.depth)<hunting.people));
  }

  // The great white that's going for the turtle, if there's one.
  get hunter() { return this.current?.members.find(attacking); }

  // Whether the player could deal with an animal now.
  #settled(body,air) {
    const ready = air.level>=pacing.air && !air.breathing;
    return ready && (this.#soon || this.tilt<=.1 && !body.avoid && Math.abs(body.turn)<=.7);
  }

  // Which way the turtle is going overall, and how fast.
  #follow({x,z,heading,speed}) {
    const d = this.#drift ??= {x,z,east:Math.sin(heading)*speed,south:-Math.cos(heading)*speed}, share = 1-Math.exp(-step/trying.drift);
    d.east += ((x-d.x)/step-d.east)*share;
    d.south += ((z-d.z)/step-d.south)*share;
    Object.assign(d,{x,z});
  }

  // Turn a whale that's being tried a little towards the turtle, where there's room. Returns
  // false once it's going away.
  #seek(group,m,body) {
    if (m.travel>0 && !m.closing || !this.#drift) return false;
    const {east,south} = this.#drift, on = Math.min(trying.ahead,m.distance/animals.whale.speed/trying.quick);
    const x = body.x+east*on+group.cos*trying.aside*group.side-m.x, z = body.z+south*on+group.sin*trying.aside*group.side-m.z;
    const turn = Math.atan2(x*group.cos+z*group.sin,x*group.sin-z*group.cos);
    const yaw = group.yaw+clamp(turn,-trying.turn*step,trying.turn*step), sin = Math.sin(yaw), cos = Math.cos(yaw);
    if (![8,16,24,32].every(far=>roomFor({x:m.x+sin*far,z:m.z-cos*far},animals.whale.room,m.depth+animals.whale.below))) return true;
    m.travel = Math.min(m.travel,-4); // It stays level until it's met the turtle.
    Object.assign(group,{yaw,sin,cos,x:m.x-sin*m.travel,z:m.z+cos*m.travel});
    return true;
  }

  // Start one if there is room. Try each side, then the other kinds, and leave the water open
  // if nothing fits. Nothing else crosses before the first great white.
  begin(body,air,fish=[]) {
    if (this.hold || !this.#settled(body,air)) return false;
    const random = this.#random, {early} = this;
    const known = pacing.kinds.filter(kind=>kind!==this.#last && !(this.pod && kind==='dolphin'))
      .map(kind=>[random()-(animals[kind].danger ? pacing.risky : 0),kind]).sort(([a],[b])=>a-b).map(([,kind])=>kind);
    const wanted = !early && kindOf(this.#wanted);
    const kinds = (this.#only ? [this.#only] : early ? ['shark'] : wanted ? [wanted] : known).filter(kind=>!(this.friend && kind==='shark') && !(this.whales && kind==='whale'));
    const side = random()<.5 ? -1 : 1, {east,south} = this.#drift ?? {};
    const mover = this.#soon ? {...body,heading:Math.atan2(east,-south),speed:Math.hypot(east,south)} : body;
    for (const kind of kinds) for (const turn of early ? arriving.turn : [0]) for (const angle of this.#soon ? trying.angle : early ? arriving.angle : [animals[kind].angle]) for (const way of [side,-side]) {
      const group = this.plan(kind,turn ? {...mover,heading:mover.heading+turn*Math.PI/180} : mover,way,fish,angle);
      if (!group) continue;
      this.#bring(group);
      this.#last = kind;
      return true;
    }
    return false;
  }

  // Bring one kind across the way ahead straight away, for a race. A touch only
  // counts once it has been in view for `notice` seconds. `way` is the bearing the
  // turtle is likely to take. Returns where it will cross that way and
  // its bearing, or false.
  enter(kind,body,air,fish,notice,way=body.heading) {
    if (this.current || this.friend || this.#soon || !this.#settled(body,air)) return false;
    const side = this.#random()<.5 ? -1 : 1;
    let group;
    for (const turn of crossing.turn) for (const angle of crossing.angle) for (const start of [side,-side]) {
      group ??= this.plan(kind,{...body,heading:way+turn*Math.PI/180},start,fish,angle);
    }
    if (!group) return false;
    this.#bring(Object.assign(group,{racing:true,notice}));
    return {x:group.x,z:group.z,yaw:group.yaw};
  }

  #bring(group) {
    if (group.kind==='shark') {
      group.breed = this.#breed || (this.early ? 'white' : breeds.includes(this.#wanted) ? this.#wanted : turnOf(this.#sharks++));
      for (const m of group.members) m.breed = group.breed;
    }
    if (group.kind===kindOf(this.#wanted) && (group.kind!=='shark' || group.breed===this.#wanted)) this.#wanted = undefined;
    this.current = group;
  }

  plan(kind,body,side,fish=[],angle=animals[kind].angle) {
    const a = animals[kind], random = this.#random;
    const depth = clamp(body.depth+(kind==='whale' ? 1 : kind==='jellyfish' ? random()-.5 : 0),...a.depth);
    // Bearing 0 meets the turtle head-on. `side` is where it comes from.
    const yaw = body.heading+Math.PI+side*angle*Math.PI/180;
    const sin = Math.sin(yaw), cos = Math.cos(yaw);
    const ahead = [Math.sin(body.heading),-Math.cos(body.heading)];
    const pace = a.speed*(this.#soon ? trying.quick : 1);
    const closing = Math.hypot(body.speed*ahead[0]-pace*sin,body.speed*ahead[1]+pace*cos);
    const time = (pacing.range+(a.long ?? 0))/closing, reach = body.speed*time;
    const group = {kind,side,yaw,sin,cos,path:course(kind,depth),seen:false,racing:false,notice:0,apart:0,
      x:body.x+ahead[0]*reach,z:body.z+ahead[1]*reach,members:[]};
    const count = this.#only ? a.group : 1+Math.floor((a.group-.01)*this.progress*(.5+.5*random()));
    for (let i=0; i<count; i++) {
      const m = {travel:a.lead-pace*time,along:0,across:0,lower:0,phase:random()*6.28,
        pace:1,age:0,seen:0,visible:false,distance:Infinity,closing:true,offsets:null};
      if (kind==='jellyfish') {
        // Spread a group across the way ahead, with wide gaps between them.
        const place = i ? (i%2 ? 1 : -1)*side : 0;
        m.along = place*(a.space+1.5*random())+(i ? 0 : 1.2*(random()-.5));
        m.across = i ? 5*(random()-.5) : 0;
        m.lower = i ? 3*(random()-.5) : 0;
      } else if (i) {
        m.travel -= i*(a.space+random()*.7);
        m.across = (i%2 ? 1 : -1)*(.7+.5*random());
        m.lower = .5*random();
      }
      group.members.push(locate(group,m));
    }
    return this.clear(kind,group,body,fish) ? group : undefined;
  }

  // Check the whole crossing, the way there and the view of it.
  clear(kind,group,body,fish) {
    const {room,speed,below,danger} = animals[kind];
    const from = kind==='whale' ? sea.whale : sea.other;
    const open = (x,z,space,depth)=>sandDepth(-z)>=from && roomFor({x,z},space,Math.min(depth,deep)+below)
      && Math.hypot(x-opening.x,z-opening.z)>opening.radius;
    if (!open(group.x,group.z,Math.max(this.early ? arriving.room : 9,room),group.path.at(0))) return false;
    for (let t=0; t<1; t+=.08) {
      if (!roomFor({x:lerp(body.x,group.x,t),z:lerp(body.z,group.z,t)},4.5,body.depth)) return false;
    }
    for (const m of group.members) {
      const start = m.travel, end = speed>.5 ? this.early ? arriving.cross : pacing.cross : start;
      for (let u=start; u<=end; u+=3.5) {
        const p = locate(group,{...m,travel:u});
        if (!open(p.x,p.z,room,p.depth)) return false;
      }
      for (const t of [0,.35,.7]) {
        const x = lerp(body.x,group.x,t), z = lerp(body.z,group.z,t), p = locate(group,{...m,travel:start*(1-t)});
        for (let k=.15; k<1; k+=.14) if (!roomFor({x:lerp(x,p.x,k),z:lerp(z,p.z,k)},1.8,Math.min(deep,lerp(body.depth,p.depth,k)))) return false;
      }
    }
    if (danger) for (let t=0; t<=pacing.meets; t+=3) {
      const divers = this.divers(group,t);
      for (const m of divers.length ? group.members : []) {
        const p = locate(group,{...m,travel:m.travel+speed*t});
        if (divers.some(d=>Math.hypot(d.x-p.x,d.z-p.z,d.depth-p.depth)<pacing.divers)) return false;
      }
    }
    // `fish` only goes as far as the turtle can see, and it may start further off.
    if (kind==='jellyfish') for (const f of [...fish,...fishAround(group)]) {
      if (group.members.some(m=>Math.hypot(f.x-m.x,f.z-m.z)<2.6 && Math.abs(f.depth-m.depth-1)<3.4)) return false;
    }
    return true;
  }

  // Let everyone swim on after a touch, without looking for another.
  coast(dt) {
    const group = this.current;
    for (const m of group?.members ?? []) {
      m.travel += animals[group.kind].speed*dt;
      m.age += dt;
      locate(group,m);
    }
  }

  // The direction from the nearest part of an animal to the turtle.
  away() {
    let best = [0,0,1], distance = Infinity;
    for (const {offsets} of this.current?.members ?? []) for (const offset of offsets ?? []) {
      const d = Math.hypot(...offset);
      if (d<distance) [best,distance] = [offset.map(v=>-v/Math.max(.01,d)),d];
    }
    return best;
  }
}

// For study views, one group in front of a turtle that stays still. The loop is
// longer than it is wide, so it fits on an upright phone.
const loops = {jellyfish:[.5,.8,2.8],dolphin:[1.9,3.4,5.6],shark:[2.3,4,6.6],whale:[9,14,24]};
export function display(name,body,time) {
  const kind = kindOf(name);
  if (!kind) return null;
  const [wide,long,out] = loops[kind], count = kind==='dolphin' ? 2 : 1;
  const sin = Math.sin(body.heading), cos = Math.cos(body.heading);
  const pace = Math.max(.25,animals[kind].speed*.7)/long;
  return {kind,breed:kind==='shark' && kind!==name ? name : breeds[0],members:Array.from({length:count},(_,i)=>{
    const a = time*pace-i*.75, wave = kind==='dolphin' ? Math.sin(a*2) : 0;
    const side = wide*Math.sin(a), ahead = out+long*Math.cos(a), turn = wide*Math.cos(a), away = -long*Math.sin(a);
    return {x:body.x+sin*ahead+cos*side,z:body.z-cos*ahead+sin*side,
      yaw:Math.atan2(sin*away+cos*turn,cos*away-sin*turn),phase:i*2,beat:kind==='jellyfish' ? time/cycle : kind==='whale' ? time*rate : undefined,
      depth:body.depth-(kind==='jellyfish' ? 1.2+rise(time/cycle) : 0)+wave*.9,pitch:-.35*(kind==='dolphin' ? Math.cos(a*2) : 0),distance:9};
  })};
}
