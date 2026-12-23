import { fishAround } from './fish.js';
import { cycle, rise, trail } from './jellyfish.js';
import { randomSource } from './outcrops.js';
import { cameraReach, cameraRise, clamp, roomFor, sandDepth, smooth, step } from './swim.js';

// Every value that sets when the animals appear and how they behave is here.
// Distances are in metres and times in seconds.
export const pacing = {
  quiet:45, // A new dive has this long without animals.
  gap:[24,12], // Open water after one has gone, at the start and later in a dive.
  build:360, // How long the gap and the groups take to reach their later values.
  order:['jellyfish','dolphin','shark','whale'], // Meet one kind at a time.
  air:28, // Start nothing with less air than this.
  range:54, // How far away an animal starts, which is out of sight.
  leave:62, // It's gone for good once the turtle is this far away.
  stay:45, // After this long it only has to be out of sight, so one jellyfish can't keep the others away.
  notice:[1.5,3.5], // A touch only counts once the animal has been in view this long. The second is while looking up.
  cross:80, // How far past the turtle's line the way is checked.
  sink:55, // From this far past the line it swims down out of sight.
  shy:1.1 // Metres a second at most while it's nearby and out of view.
};
// `speed` stays below the turtle's slowest, so nothing can chase it. `angle` is
// the bearing it comes in on, from 0 for head-on to 90 for straight across.
// `lead` is how far past the turtle's line it is as a straight swim meets it.
// `depth` is the range it keeps to. `room` is the open water it needs around it.
// `body` is a chain of spheres inside the visible animal: ahead, up, radius and,
// for a fin, how far to the right. `below` is how far it hangs down. Only a
// `danger` ends a dive. The others nudge the turtle aside.
export const animals = {
  jellyfish:{danger:true, below:3.2, speed:.1, angle:90, lead:0, depth:[3.2,24], group:3, space:7, room:6, sight:34,
    body:[[0,0,.72],[0,-.95,.38],[0,-1.75,.32],[0,-2.45,.26],[0,-3,.2]]},
  dolphin:{below:.4, speed:2.7, angle:52, lead:1.7, depth:[1.4,22], group:3, space:3.4, room:4, sight:34,
    body:[[.7,0,.2],[0,0,.27],[-.65,0,.17]]},
  shark:{danger:true, below:.7, speed:1.8, angle:62, lead:1, depth:[3.5,25], group:1, space:0, room:4.5, sight:44,
    body:[[1.85,0,.17],[1.4,0,.3],[.7,0,.38],[0,0,.32],[-.7,.02,.14]]},
  whale:{below:1.8, speed:1.5, angle:70, lead:2, depth:[6,22], group:1, space:0, room:9, sight:46,
    body:[[4.3,-.1,.9],[2.4,0,1.25],[.3,0,1.3],[-1.8,0,1],[-3.6,0,.6],
      [2.3,-.85,.3,-1.8],[1.8,-1.15,.26,-2.5],[2.3,-.85,.3,1.8],[1.8,-1.15,.26,2.5]]}
};
// Both sharks swim and behave in the same way, so there's one rule to learn.
export const breeds = ['white','tiger'];
const kindOf = name=>breeds.includes(name) ? 'shark' : animals[name] && name;
// For more chance of room in a race, it can also cross this many degrees to either
// side of the turtle's way, and come in on these bearings.
const crossing = {turn:[0,8,-8], angle:[62,50,75]};
export const shell = .38; // The turtle's own radius.
// Hazards stay beyond the drop, and whales over much deeper water.
const sea = {whale:300, other:36};
const deep = 26; // An animal that swims below this is out of sight, so a wide reef can be in its way.
// Leave the first trail of fish alone.
const opening = {x:0,z:-33,radius:48};

const lerp = (a,b,t)=>a+(b-a)*t;

// Dolphins swim in arcs and take a breath at the top of each one if they reach
// the surface. A whale rises for a breath after it has crossed.
function course(kind,depth) {
  if (kind==='dolphin') {
    const high = Math.min(depth-.3,5), length = Math.max(13,4.2*high);
    return {top:length/2, length, at:u=>depth-high*(1-Math.cos(2*Math.PI*u/length))/2};
  }
  if (kind==='whale' && depth<11) {
    const high = depth-1.15;
    return {top:29, length:Infinity, at:u=>depth-high*smooth(3,27,u)*smooth(56,32,u)};
  }
  return {top:Infinity, length:Infinity, at:()=>depth};
}

function locate(group,m) {
  const {kind,x,z,sin,cos,path} = group, u = m.travel;
  const level = u=>{
    // Dolphins finish an arc first, so they never dive faster than they swim.
    const end = path.length<Infinity ? Math.ceil(pacing.sink/path.length)*path.length : pacing.sink;
    const past = Math.max(0,u-end);
    return path.at(Math.min(u,end))+(past<10 ? .035*past*past : .7*past-3.5);
  };
  const sway = kind==='shark' ? 1.1 : 0, bend = 2*Math.PI/26;
  const across = m.across+sway*Math.sin(u*bend), along = u+m.along;
  m.x = x+sin*along+cos*across;
  m.z = z-cos*along+sin*across;
  m.depth = level(u)+m.lower;
  m.yaw = group.yaw+Math.atan(sway*bend*Math.cos(u*bend));
  if (kind==='jellyfish') {
    m.beat = m.phase+m.age/cycle;
    m.depth -= rise(m.beat);
  }
  m.pitch = kind==='jellyfish' ? 0 : -Math.atan((level(u+.1)-level(u-.1))/.2);
  return m;
}

// The world position of each sphere in an animal, or in any `body` like theirs.
export function spheres(kind,m,visit,{body}=animals[kind]) {
  const sin = Math.sin(m.yaw), cos = Math.cos(m.yaw), climb = Math.sin(m.pitch), flat = Math.cos(m.pitch);
  body.forEach(([ahead,up,radius,side=0],i)=>{
    if (kind==='jellyfish') {
      const move = trail(m.beat ?? 0,up);
      ahead -= move.back;
      side += move.right;
      up += move.up;
      radius *= move.width;
    }
    const far = ahead*flat-up*climb;
    visit(m.x+sin*far+cos*side,m.depth-ahead*climb-up*flat,m.z-cos*far+sin*side,radius,i);
  });
}

// The camera on an upright phone and a sideways one, as place() in main.js sets
// it with no rocks nearby. An animal only counts as seen when both show it.
const screens = [390/844,844/390].map(aspect=>{
  const narrow = smooth(1.08,.43,aspect);
  return {aspect,narrow,back:2.32+(cameraReach-2.32)*narrow,half:Math.tan((59+22*narrow)*Math.PI/360)};
});
const edge = .92; // Leave out the edge of the screen.
export function inView(body,x,depth,z,sight=Infinity,tilt=0) {
  const sin = Math.sin(body.yaw), cos = Math.cos(body.yaw), dx = x-body.x, dz = z-body.z;
  const across = Math.abs(dx*cos+dz*sin), along = dx*sin-dz*cos;
  if (Math.hypot(dx,dz,depth-body.depth)>sight || along<-2) return false;
  return screens.every(({aspect,narrow,back,half})=>{
    const angle = -.41+1.18*tilt, trail = back*Math.cos(angle);
    const rise = cameraRise(body.z+cos*trail,-body.depth,-Math.tan(angle)*trail,body.x-sin*trail);
    const zoom = Math.min(1,Math.hypot(trail,rise)/back);
    const pitch = Math.atan2(-rise,trail)+.19+.103*narrow+(.046+.075*narrow-.11*smooth(0,-.4,body.pitch))*tilt;
    const forward = along+trail, up = body.depth-depth-rise;
    const ahead = forward*Math.cos(pitch)+up*Math.sin(pitch), above = up*Math.cos(pitch)-forward*Math.sin(pitch);
    const reach = edge*half*ahead/zoom;
    return ahead>2 && across<reach*aspect && Math.abs(above)<reach;
  });
}

export class Encounters {
  current = null;
  met = 0;
  clock = 0;
  hold = false; // Set while something else needs the player's attention.
  tilt = 0; // 1 while the player is looking up.
  #random; #next = 0; #retry = 0; #last; #only; #breed; #sharks;

  // `only` limits a dive to one kind of animal, or one breed of shark, and starts
  // early, for trying it.
  constructor(seed=1,only) {
    this.seed = seed;
    this.#random = randomSource(1+Math.abs(Math.round(seed)*48271%2147483646));
    for (let i=0; i<5; i++) this.#random();
    this.#only = kindOf(only);
    this.#breed = breeds.includes(only) ? only : '';
    this.#sharks = seed;
    this.#next = this.#only ? 12 : pacing.quiet;
  }

  get progress() { return clamp((this.clock-pacing.quiet)/pacing.build,0,1); }

  // `on` hears about an animal coming into view and taking a breath. Returns the
  // kind of dangerous animal the turtle has touched, or undefined.
  advance(body,air,fish=[],on=()=>{}) {
    this.clock += step;
    const group = this.current;
    if (!group) {
      if (this.clock>=this.#next && this.clock>=this.#retry && !this.begin(body,air,fish)) this.#retry = this.clock+.5;
      return;
    }
    const {kind} = group, {speed,sight,danger} = animals[kind];
    let near = Infinity, touched;
    for (const m of group.members) {
      const was = m.offsets, away = m.distance;
      let visible = false, distance = Infinity;
      // Slow down for a turtle that can't see it, so nothing swims in from the side.
      const calm = !m.visible && m.distance<20 && m.closing ? Math.min(1,pacing.shy/speed) : 1;
      m.pace += (calm-m.pace)*(1-Math.exp(-2.5*step));
      const before = m.travel;
      m.travel += speed*m.pace*step;
      m.age += step;
      locate(group,m);
      m.offsets = [];
      spheres(kind,m,(x,depth,z,radius,i)=>{
        const now = [x-body.x,body.depth-depth,z-body.z], from = was?.[i] ?? now;
        m.offsets.push(now);
        visible ||= inView(body,x,depth,z,sight,this.tilt);
        distance = Math.min(distance,Math.hypot(...now));
        // Check the whole path since the last step, not only where it ended.
        const move = now.map((v,k)=>v-from[k]), length = move[0]**2+move[1]**2+move[2]**2;
        const t = length ? clamp(-(from[0]*move[0]+from[1]*move[1]+from[2]*move[2])/length,0,1) : 0;
        if (Math.hypot(...from.map((v,k)=>v+t*move[k]))<radius+shell) m.touching = true;
      });
      m.visible = visible;
      m.distance = distance;
      m.closing = !(distance>away);
      m.seen = visible ? Math.min(4,m.seen+step) : Math.max(0,m.seen-.5*step);
      near = Math.min(near,distance);
      if (visible && !group.seen) {
        group.seen = true;
        on('seen',m,kind);
      }
      const {top,length} = group.path;
      if (length<Infinity ? Math.floor((m.travel-top)/length)>Math.floor((before-top)/length) && m.depth<1.4
        : before<top && m.travel>=top) on('breath',m,kind);
      if (danger && m.touching && m.seen>=Math.max(group.notice,lerp(...pacing.notice,this.tilt))) touched = kind;
      m.touching = false;
    }
    // A race's animal crosses once, so the turtle never comes back to it later.
    const done = group.racing && group.seen || group.members[0].age>pacing.stay;
    const hidden = near>sight+6 && done && !group.members.some(m=>m.visible);
    if (near>pacing.leave || hidden) {
      this.current = null;
      this.#next = this.clock+lerp(...pacing.gap,this.progress);
    }
    return touched;
  }

  // Start one if there is room. Try each side, then the other kinds the player
  // has already met, and leave the water open if nothing fits.
  begin(body,air,fish=[]) {
    if (this.hold || this.tilt>.1 || air.level<pacing.air || air.breathing || body.avoid || Math.abs(body.turn)>.7) return false;
    const {order} = pacing, fresh = order[this.met], random = this.#random;
    const known = order.slice(0,this.met).filter(kind=>kind!==this.#last)
      .map(kind=>[random(),kind]).sort(([a],[b])=>a-b).map(([,kind])=>kind);
    const kinds = this.#only ? [this.#only] : [fresh,...known].filter(Boolean);
    const side = random()<.5 ? -1 : 1;
    for (const kind of kinds) for (const from of [side,-side]) {
      const group = this.plan(kind,body,from,fish);
      if (!group) continue;
      this.#bring(group);
      this.#last = kind;
      if (kind===fresh) this.met++;
      return true;
    }
    return false;
  }

  // Bring one kind across the way ahead straight away, for a race. A touch only
  // counts once it has been in view for `notice` seconds. `way` is the bearing the
  // turtle is likely to take. Returns where it will cross that way and
  // its bearing, or false.
  enter(kind,body,air,fish,notice,way=body.heading) {
    if (this.current || this.tilt>.1 || air.level<pacing.air || air.breathing || body.avoid || Math.abs(body.turn)>.7) return false;
    const side = this.#random()<.5 ? -1 : 1;
    let group;
    for (const turn of crossing.turn) for (const angle of crossing.angle) for (const from of [side,-side]) {
      group ??= this.plan(kind,{...body,heading:way+turn*Math.PI/180},from,fish,angle);
    }
    if (!group) return false;
    this.#bring(Object.assign(group,{racing:true,notice}));
    return {x:group.x,z:group.z,yaw:group.yaw};
  }

  // The two sharks take turns.
  #bring(group) {
    if (group.kind==='shark') group.breed = this.#breed || breeds[Math.abs(Math.round(this.#sharks++))%2];
    this.current = group;
  }

  plan(kind,body,side,fish=[],angle=animals[kind].angle) {
    const a = animals[kind], random = this.#random;
    const depth = clamp(body.depth+(kind==='whale' ? 1 : kind==='jellyfish' ? random()-.5 : 0),...a.depth);
    // Bearing 0 meets the turtle head-on. `side` is where it comes from.
    const yaw = body.heading+Math.PI+side*angle*Math.PI/180;
    const sin = Math.sin(yaw), cos = Math.cos(yaw);
    const ahead = [Math.sin(body.heading),-Math.cos(body.heading)];
    const closing = Math.hypot(body.speed*ahead[0]-a.speed*sin,body.speed*ahead[1]+a.speed*cos);
    const time = pacing.range/closing, reach = body.speed*time;
    const group = {kind,side,yaw,sin,cos,path:course(kind,depth),seen:false,racing:false,notice:0,
      x:body.x+ahead[0]*reach,z:body.z+ahead[1]*reach,members:[]};
    const count = this.#only ? a.group : 1+Math.floor((a.group-.01)*this.progress*(.5+.5*random()));
    for (let i=0; i<count; i++) {
      const m = {travel:a.lead-a.speed*time,along:0,across:0,lower:0,phase:random()*6.28,
        pace:1,age:0,seen:0,visible:false,distance:Infinity,closing:true,offsets:null,touching:false};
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
    const {room,speed,below} = animals[kind];
    const from = kind==='whale' ? sea.whale : sea.other;
    const open = (x,z,space,depth)=>sandDepth(-z)>=from && roomFor({x,z},space,Math.min(depth,deep)+below)
      && Math.hypot(x-opening.x,z-opening.z)>opening.radius;
    if (!open(group.x,group.z,Math.max(9,room),group.path.at(0))) return false;
    for (let t=0; t<1; t+=.08) {
      if (!roomFor({x:lerp(body.x,group.x,t),z:lerp(body.z,group.z,t)},4.5,body.depth)) return false;
    }
    for (const m of group.members) {
      const start = m.travel, end = speed>.5 ? pacing.cross : start;
      for (let u=start; u<=end; u+=3.5) {
        const p = locate(group,{...m,travel:u});
        if (!open(p.x,p.z,room,p.depth)) return false;
      }
      for (const t of [0,.35,.7]) {
        const x = lerp(body.x,group.x,t), z = lerp(body.z,group.z,t), p = locate(group,{...m,travel:start*(1-t)});
        for (let k=.15; k<1; k+=.14) if (!roomFor({x:lerp(x,p.x,k),z:lerp(z,p.z,k)},1.8,Math.min(deep,lerp(body.depth,p.depth,k)))) return false;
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
const loops = {jellyfish:[.5,.8,2.8],dolphin:[1.9,3.4,5.6],shark:[2.3,4,6.6],whale:[4.6,8,15]};
export function display(name,body,time) {
  const kind = kindOf(name);
  if (!kind) return null;
  const [wide,long,out] = loops[kind], count = kind==='dolphin' ? 2 : 1;
  const sin = Math.sin(body.heading), cos = Math.cos(body.heading);
  const rate = Math.max(.25,animals[kind].speed*.7)/long;
  return {kind,breed:kind==='shark' && kind!==name ? name : breeds[0],members:Array.from({length:count},(_,i)=>{
    const a = time*rate-i*.75, wave = kind==='dolphin' ? Math.sin(a*2) : 0;
    const side = wide*Math.sin(a), ahead = out+long*Math.cos(a), turn = wide*Math.cos(a), away = -long*Math.sin(a);
    return {x:body.x+sin*ahead+cos*side,z:body.z-cos*ahead+sin*side,
      yaw:Math.atan2(sin*away+cos*turn,cos*away-sin*turn),phase:i*2,beat:time/cycle,
      depth:body.depth-(kind==='jellyfish' ? 1.2+rise(time/cycle) : 0)+wave*.9,pitch:-.35*(kind==='dolphin' ? Math.cos(a*2) : 0),distance:9};
  })};
}
