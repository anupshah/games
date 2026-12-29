import { at as grove, inKelp, kelpBed } from '../sea/kelp.js';
import { fishes, pillarsNear } from '../life/reef-fish.js';
import { bottom, clamp, from, near, smooth } from '../turtle/swim.js';
import { turned } from '../sea/sand.js';

// "Show me": the dive waits while the camera glides to a small animal, looks at it for a few seconds and glides back.
// Every value about it is here. Distances are in metres and times in seconds.
export const closeup = {
  stays:4, // How long the camera looks,
  longer:{octopus:10}, // except at one that has more to show. octopus.js has what it does. A challenge looks for as long as at any other,
  creeps:.1, // and how much bigger the animal grows meanwhile.
  glide:[1,.055,.25], // The way there takes this long, and this much more for each metre and for each radian that it turns,
  most:3, // up to this.
  back:.85, // The way back is this share of that,
  leaves:[.8,1.3], // and between these when the player has seen enough.
  fades:.5, // With reduced motion, how long it takes to fade to the look, and back.
  fills:.76, // How much of the smaller side of the screen the animal fills,
  wide:.42, // through a view this wide from its middle to that side, as a tangent.
  tall:.95, // The most from the middle to the top or bottom, on a tall screen.
  zooms:.07, // The most that it zooms in when there's no room for the camera, as the same tangent.
  ranges:[1,.78,1.35,1.8], // How far off it looks from, as shares of the best distance.
  heights:[14,28,44,62], // Degrees above the animal, best first.
  round:16, // How many ways round it are tried.
  room:.35, // The least between the camera and anything solid, or the turtle's shell and more,
  shell:1,
  top:.62, // and how deep it stays.
  arcs:[0,1.5,3,5], // How far over whatever is in the way it can go,
  sides:[0,3,-3,7,-7], // and how far round it.
  tries:8, // How many places it looks for a way to.
  follows:[.22,.9], // How soon the view follows an animal that moves, and the camera itself,
  chases:[.05,.6], // one that's swimming away,
  goes:4.5, // which it goes along with no further than this, so that the animal gets smaller and smaller,
  darts:[.1,.3], // and a small fish of the reef, which can be quick until it stops for the camera.
  far:29, // The furthest off that an animal can be. A few metres further on they shrink away in the haze.
  waits:6, // The longest it looks at a place for an animal that's still coming out.
  steers:[.7,.15], // Steering changed by this much, for this long, brings the camera back.
  steady:2.5, // For one that has just been found, steering only counts once it's been looked at this long, because the player was busy getting there.
  asks:3, // A challenge's button comes this long after its words,
  checks:1.5 // and is checked this often, because the turtle swims on.
};
// Half the size of each animal that's hard to find, and how far its middle is above and in front of where it is, and to the
// side as it turns its head. The rest are big, or everywhere.
const sizes = {
  octopus:[.95,.3], seahorse:[.75,.7], moray:[.58,.18,.8,.6], puffer:[.72,0], lionfish:[.72,.05], boxfish:[.62,0], garibaldi:[.55,0],
  stingray:[1,0], urchin:[.4,.1], otter:[1.15,0]
};
// The small fish of a reef never keep still, so they're shown from a little further off.
const sizeOf = kind=>sizes[kind] ?? (kind!=='silver' && fishes[kind] ? [Math.max(.42,fishes[kind].long[1]*.8),0] : null);
// Whether an animal, as in nearby.js, is one that a child could need help to find. One that only dashes past isn't, but an octopus
// that jets away stops at another coral, or takes long enough to swim off.
export const showable = a=>!!a && (!a.quick || a.kind==='octopus') && !!sizeOf(a.kind);

const glide = t=>{ t = clamp(t,0,1); return t*t*t*(t*(6*t-15)+10); };
// The way that one with a place of its own looks out, or undefined.
const facing = a=>a.fixed ? a.yaw : a.m?.home?.fixed ? a.m.home.yaw : undefined;
const middle = a=>{
  const [,up,ahead=0,turns=0] = sizeOf(a.kind), yaw = facing(a) ?? 0, side = turns && turns*(a.m?.look ?? 0), sin = Math.sin(yaw), cos = Math.cos(yaw);
  return {x:a.x+ahead*sin+side*cos,z:a.z-ahead*cos+side*sin,depth:a.depth-up};
};
const apart = (a,b)=>Math.hypot(a.x-b.x,a.z-b.z,a.depth-b.depth);

// Everything solid between two points. The kelp only counts as in the way of seeing, because its leaves fold back.
function solids(a,b) {
  const rocks = [...new Set([a,b].flatMap(pillarsNear))].flatMap(p=>p.rocks);
  const stems = inKelp(b.x,b.z,2) ? kelpBed().plants.map(p=>({x:grove.x+p.x,z:grove.z+p.z,depth:p.depth})) : [];
  return {rocks:rocks.filter(r=>[a,b].some(p=>Math.hypot(r.x-p.x,r.z-p.z)<r.radius+apart(a,b)+9)),stems:stems.filter(s=>Math.hypot(s.x-b.x,s.z-b.z)<9)};
}
const solid = ({x,z,depth},{rocks},room)=>depth>bottom(x,z)-room || rocks.some(r=>depth>r.top-room && Math.hypot(r.x-x,r.z-z)<r.radius+room);
function roomy(p,things) {
  const {room,top} = closeup;
  if (p.depth<top || solid(p,things,room)) return false;
  return [[1,0],[-1,0],[0,1],[0,-1]].every(([a,b])=>p.depth<bottom(p.x+room*a,p.z+room*b)-.1);
}
// Whether the middle and the top of an animal can be seen. The last part of the way can be among the coral it sits on.
function seen(eye,at,half,things) {
  return [0,.6*half].every(up=>{
    const p = {...at,depth:at.depth-up}, long = apart(eye,p), n = Math.ceil(long/.3);
    for (let i=1; i<n; i++) {
      const t = i/n;
      if (long*(1-t)<.75*half) break;
      if (solid(along(eye,p,t),things,0)) return false;
    }
    return true;
  });
}
// Whether an animal of a kind would be in sight at `at`.
export const visible = (eye,at,kind)=>seen(eye,middle({kind,...at}),sizeOf(kind)[0],solids(eye,at));
const along = (a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,depth:a.depth+(b.depth-a.depth)*t});
// A smooth way from one point to the other that goes `over` and to the `side` of the straight line half way along.
function onWay(a,b,{over,side},t) {
  const p = along(a,b,t), bow = 4*t*(1-t), dx = b.x-a.x, dz = b.z-a.z, flat = Math.hypot(dx,dz) || 1;
  return {x:p.x-side*bow*dz/flat,z:p.z+side*bow*dx/flat,depth:Math.max(Math.min(closeup.top,a.depth),p.depth-over*bow)};
}
function wayTo(eye,to,turtle,things) {
  const {arcs,sides,room,shell} = closeup, long = apart(eye,to), n = Math.ceil(long/.1);
  const bends = arcs.flatMap(over=>sides.map(side=>({over,side}))).filter(b=>Math.abs(b.side)<long && b.over<long).sort((a,b)=>a.over+Math.abs(a.side)*.7-b.over-Math.abs(b.side)*.7);
  return bends.find(bend=>{
    for (let i=1; i<n; i++) {
      const p = onWay(eye,to,bend,i/n);
      // The camera starts close to the coral behind the turtle.
      if (solid(p,things,Math.min(room,.25*apart(p,eye))) || apart(p,turtle)<shell) return false;
    }
    return true;
  }) ?? null;
}

// The best view of an animal for a camera that's at `eye`: a clear place near it as {eye, tight, way}, where `way` is null if there's
// no clear way to it. Without a place, `eye` is null and it zooms in from where it is, if it can `see` it from there. Or null.
export function viewOf(eye,turtle,a,aspect,see=false) {
  const {fills,wide,tall,zooms,ranges,heights,round,tries} = closeup, [half] = sizeOf(a.kind), at = middle(a), things = solids(eye,at), degrees = Math.PI/180;
  const lens = Math.min(tall,wide*Math.max(1,1/aspect)), side = lens*Math.min(1,aspect), best = half/(fills*side);
  const home = Math.atan2(eye.x-at.x,at.z-eye.z), front = facing(a), found = [];
  for (let i=0; i<round; i++) {
    const way = i*2*Math.PI/round;
    // From the turtle's side, so that it's plain which way it is, and from the front and a little to the side of one that looks out of its own spot.
    const turn = .45*Math.abs(turned(way-home))+(front===undefined ? 0 : .9*Math.max(0,Math.abs(Math.abs(turned(way-front))-.75)-.35));
    ranges.forEach((share,r)=>heights.forEach((high,h)=>{
      const far = best*share, flat = far*Math.cos(high*degrees);
      found.push({x:at.x+flat*Math.sin(way),z:at.z-flat*Math.cos(way),depth:at.depth-far*Math.sin(high*degrees),share,cost:turn+.35*r+.22*h});
    }));
  }
  let spare = null, left = tries;
  for (const {share,cost,...p} of found.sort((a,b)=>a.cost-b.cost)) {
    if (!roomy(p,things) || !seen(p,at,half,things)) continue;
    if (things.stems.some(s=>crosses(p,at,s))) continue;
    const way = wayTo(eye,p,turtle,things), view = {eye:p,tight:lens/share,way};
    if (way) return view;
    spare ??= view;
    if (--left<=0) break;
  }
  if (see && (!spare || seen(eye,at,half,things))) return {eye:null,tight:clamp(half/(apart(eye,at)*.8*fills)*lens/side,zooms,lens),way:null};
  return spare;
}
// Whether a stem of kelp is right across the view.
function crosses(eye,at,s) {
  const dx = at.x-eye.x, dz = at.z-eye.z, long = Math.hypot(dx,dz) || 1, on = ((s.x-eye.x)*dx+(s.z-eye.z)*dz)/long;
  return on>.6 && on<long-.3 && Math.max(eye.depth,at.depth)>s.depth && Math.abs((s.x-eye.x)*dz-(s.z-eye.z)*dx)/long<.4;
}

// Where the camera is and what it looks at, from one frame to the next. A place on the screen's side has its depth as `y`, upwards.
export class Closer {
  subject = null; // The animal it's looking at.
  leaving = false; // The camera is on its way back, or there.
  seeking = false; // It's for a challenge.
  veil = 0; // How much the picture is hidden, with reduced motion.
  sought = null; // What a challenge asks for, once there's a way to show it.
  offered = false; // Whether the animal with a box can be shown now.
  #view; #at; #eye; #first; #still; #part = 0; #rate = 0; #times; #held = 0; #stays = 0; #turn = 0; #was; #firm = 0; #since = 0; #asked = null; #past = false; #again = 0; #waited = 0; #steady = 0;

  // The dive waits for as long as this is true.
  get on() { return !!this.subject; }
  // The animal's middle and half its size while the camera is looking or on its way there, for the ring.
  get frame() { return this.on && !this.leaving ? {...this.#at,half:sizeOf(this.subject.kind)[0]} : null; }

  // How long the camera has been looking, or null once it's leaving.
  get watched() { return this.on && !this.leaving ? this.#held : null; }

  // `eye` is where the camera is now, and `steering` what the player's hand is doing. `see` is as for viewOf().
  begin(subject,{eye,yaw=0},turtle,aspect,{still=false,see=false,steering=[0,0],seeking=false,stays,steady=0}={}) {
    const view = viewOf(eye,turtle,subject,aspect,see);
    if (!view) return false;
    const {glide:[least,each,turning],most,back,leaves,fades} = closeup, at = middle(subject);
    const long = view.eye ? apart(eye,view.eye) : 0, turn = Math.abs(turned(Math.atan2(at.x-eye.x,eye.z-at.z)-yaw)), there = Math.min(most,least+each*long+turning*turn);
    this.#still = still || !!view.eye && !view.way;
    Object.assign(this,{subject,seeking,leaving:false,sought:null});
    this.#view = view;
    this.#steady = steady;
    this.#stays = stays ?? (!seeking && closeup.longer[subject.kind] || closeup.stays);
    this.#at = at;
    this.#eye = this.#first = {...at};
    this.#times = this.#still ? {there:fades,back:fades,soon:fades} : {there,back:back*there,soon:clamp(.5*there,...leaves)};
    this.#waited = this.#part = this.#rate = this.#held = this.#turn = this.#firm = 0;
    this.#was = steering;
    return true;
  }

  leave() { if (this.on) this.leaving = true; }

  // The dive has ended, or another has begun.
  stop() {
    this.subject = this.sought = null;
    this.leaving = this.seeking = false;
    this.veil = 0;
  }

  // Light steering, or a finger that has been steering all along, doesn't bring the camera back.
  steer(across,down,dt) {
    if (this.#held<this.#steady) {
      [this.#was,this.#firm] = [[across,down],0];
      return;
    }
    const [much,long] = closeup.steers, less = (was,now)=>clamp(was,Math.min(0,now),Math.max(0,now));
    // Once the hand has let go, anything firm is new.
    this.#was = [less(this.#was[0],across),less(this.#was[1],down)];
    this.#firm = Math.hypot(across-this.#was[0],down-this.#was[1])>much ? this.#firm+dt : 0;
    if (this.#firm>=long) this.leave();
  }

  // `now` is where the animal is, or null while it can't be seen.
  advance(dt,now) {
    if (!this.on) return;
    if (now) Object.assign(this.subject,now);
    const [view,camera] = this.subject.m?.flees ? closeup.chases : fishes[this.subject.kind] ? closeup.darts : closeup.follows, stays = this.#stays, at = middle(this.subject), {there,back,soon} = this.#times;
    for (const k of ['x','z','depth']) this.#at[k] = near(this.#at[k],at[k],dt,view);
    // It slows to a stop behind one that leaves, and keeps still for that with reduced motion.
    const lags = this.subject.m?.flees ? (this.#still ? Infinity : camera/Math.max(1e-3,1-apart(this.#eye,this.#first)/closeup.goes)) : camera;
    if (this.#view.eye) this.#follow(at,dt,lags);
    const want = this.leaving ? -1/(this.#held>=stays ? back : soon) : 1/there;
    this.#rate = this.#still ? want : near(this.#rate,want,dt,.1);
    this.#part = clamp(this.#part+this.#rate*dt,0,1);
    if (this.#part===1 && !this.leaving) {
      this.#rate = 0;
      // One that hides says when it's out, and the look only counts from then.
      if (this.subject.m?.there!==false || (this.#waited += dt)>closeup.waits) this.#held += dt;
      if (this.#held>=stays) this.leaving = true;
    }
    this.veil = this.#still ? smooth(1,.1,Math.abs(2*this.#part-1)) : 0;
    if (this.leaving && this.#part===0) this.stop();
  }

  // The camera goes along with an animal that swims off, for as long as there's room.
  #follow(at,dt,slow) {
    const next = {...this.#eye};
    for (const k of ['x','z','depth']) next[k] = near(next[k],at[k],dt,slow);
    if (apart(next,this.#eye)<1e-4) return;
    const p = this.#place(next);
    if (roomy(p,solids(p,at))) this.#eye = next;
  }
  #place(eye) {
    const {eye:p} = this.#view;
    return {x:p.x+eye.x-this.#first.x,z:p.z+eye.z-this.#first.z,depth:p.depth+eye.depth-this.#first.depth};
  }

  // The picture now, from the one that the game has without this: {x, y, z, yaw, pitch, roll, tight}, where `tight` is the tangent
  // from the middle to the top. It's just the same at both ends, so nothing jumps.
  picture(home) {
    const t = this.#still ? Number(this.#part>=.5) : this.#part, go = glide((t-.06)/.94), turn = glide(t/.55), eye = {x:home.x,z:home.z,depth:-home.y}, {creeps} = closeup;
    const p = this.#view.eye ? onWay(eye,this.#place(this.#eye),this.#view.way ?? {over:0,side:0},go) : eye, at = this.#at;
    // Always on round the same way, even past straight behind.
    this.#turn += turned(Math.atan2(at.x-p.x,p.z-at.z)-home.yaw-this.#turn);
    const pitch = Math.atan2(p.depth-at.depth,Math.hypot(at.x-p.x,at.z-p.z)), tight = this.#view.tight*(1-creeps*smooth(0,1,this.#held/this.#stays));
    return {x:p.x,y:-p.depth,z:p.z,yaw:home.yaw+turn*this.#turn,pitch:home.pitch+turn*(pitch-home.pitch),roll:home.roll*(1-turn),tight:home.tight*(tight/home.tight)**go};
  }

  // Put the game's camera there, after it's been placed as usual.
  place(camera) {
    if (!this.on) return;
    const {position:p,rotation:r} = camera, half = Math.tan(camera.fov*Math.PI/360);
    const {x,y,z,yaw,pitch,roll,tight} = this.picture({x:p.x,y:p.y,z:p.z,yaw:-r.y,pitch:r.x,roll:r.z,tight:half/camera.zoom});
    p.set(x,y,z);
    Object.assign(r,{x:pitch,y:-yaw,z:roll});
    camera.zoom = half/tight;
    camera.updateProjectionMatrix();
  }

  // Where an animal is, if it's there to be shown. `find` says where any of its kind is now, or null.
  #there(a,find,turtle) {
    const now = find(a);
    return now && from(turtle,now).away<closeup.far ? {...a,...now} : null;
  }

  // Whether the button of a box can show now. The animal has to be there and not on its way out of sight, and once the turtle has gone past, there has to be a clear way
  // back to it. That's checked now and then.
  offer(a,find,turtle,eye,aspect,dt) {
    if (!showable(a) || a.m?.flees) {
      this.#asked = null;
      return this.offered = false;
    }
    if (this.#asked===a && this.#past===!!a.gone && (this.#again -= dt)>0) return this.offered;
    [this.#asked,this.#past,this.#again] = [a,!!a.gone,closeup.checks];
    const there = this.#there(a,find,turtle);
    return this.offered = !!there && (!a.gone || !!viewOf(eye,turtle,there,aspect));
  }

  // Whether the button of a challenge can show now. It stays away until there's a clear way to what the challenge is about.
  seek({now,done,shown,age},find,turtle,eye,aspect,dt) {
    if (!now?.at || done || !shown || age<closeup.asks || !sizeOf(now.kind)) return void (this.sought = null);
    if ((this.#since -= dt)>0) {
      if (this.sought && now.at.m) Object.assign(this.sought,now.at);
      return;
    }
    this.#since = closeup.checks;
    // A challenge can start from where an animal lives, before that animal is out.
    const a = this.#there({...now.at,kind:now.kind},find,turtle);
    this.sought = showable(a) && !a.m?.flees && from(turtle,a).away>3 && viewOf(eye,turtle,a,aspect) ? a : null;
  }
}
