import { shell } from '../life/encounters.js';
import { randomSource } from '../sea/outcrops.js';
import { between, near, sandDepth, smooth, turned } from '../sea/sand.js';
import { clamp, clearLine, clearOfRock, deepest, from, place, roomFor, step } from '../turtle/swim.js';

// A fishing ship, and the net that it pulls along beside it from a long pole. The net has a hatch for turtles, as some real
// ones do. A ship or a net never ends a dive. Every value about them is here. Distances are in metres and times in seconds.
export const trawling = {
  // How often. A dive has one at most.
  some:.8, // The share of dives where one is due,
  nets:.6, // and the chance that it's pulling a net.
  first:[40,150], // How far into the dive it comes,
  soon:4, // and how long after one the next comes when trying it.
  retry:.5, again:2, // The wait to look for room again, and the wait after one that found no way through the reefs.
  back:15, // One that was still about when the dive was saved comes again this long after the dive carries on, unless its net has caught the turtle.
  air:50, // The least oxygen for one to come. The turtle is past it about 25 seconds later.
  // Where it starts: how far ahead of the turtle the front of the net, or the middle of a ship without one, is. The first is for
  // most dives, when the haze hides it, and the second is for trying it.
  range:{net:[80,50], ship:[66,56]},
  aside:{net:2.5, ship:2}, // The way the turtle's going meets it at most this far from its middle.
  turns:[0,.2,-.2,.4,-.4,.6,-.6,.8,-.8,1,-1], // The other ways it tries, in radians, when there's no room straight ahead.
  deep:30, rock:14, room:9, way:[-40,50], every:10, // It needs this much water, or this much over any rock, and this much room, all along its way.
  // How it goes.
  speed:1.9, slow:.6, // The second is while a turtle is caught.
  short:25, near:45, // It stops for a turtle with less oxygen than this, if it's this near.
  stays:70, fades:3, haze:70, // After the first, it fades from sight, but only while it's as far away as the last, where the haze hides it.
  far:85, past:72, lost:1.5, // It has gone once it's this far away, or this far behind for this long. By then the haze hides it from a turtle that turns round.
  // The warning comes this long before the turtle would reach it, and stays this long after the turtle has steered clear.
  warns:5.2, holds:.4,
  // Being caught. It costs the same as the plastic bag in litter.js: oxygen goes twice as fast.
  snagAir:30, // The least oxygen to be held at all. With less, the hatch lets the turtle straight out.
  longest:10, // It slips out by itself after this long, or as soon as the turtle is short of oxygen,
  lifts:3, // rising this fast.
  tires:.1, // How much energy it takes, on a scale of 0 to 1.
  pull:7 // How fast the netting moves a turtle aside, in metres a second.
};
// How it steers round reefs and shallow ground. It works out a course a long way ahead, made of parts that each go straight on or turn.
// The stern goes along the course, and so does the net, out to its side.
export const steering = {
  radius:45, eases:18, // The sharpest it turns, and how far it goes while the turn builds up or ends.
  part:25, parts:6, // How long each part is, and how many it needs to have ready in front of the stern.
  straight:40, // It never turns before it has gone this far, so the turtle meets it as it came.
  cell:4, // It looks for room in squares this wide, and remembers each.
  looks:3, tries:.15, // How many new squares it looks at in one step, so that no step takes long, and how much of that each part that it tries counts as.
  lead:6, every:1, // A new course starts this far in front of it, and it checks the one it has this often.
  clear:75, ahead:1.3, // Once it's past the turtle, no part of the course points within this angle of a turtle that's this near.
  away:.4, // How much it prefers to turn away from the turtle.
  brakes:14 // With no way round, it slows down over this distance and waits.
};
// The ship: from its middle to its bow or stern, half its width, and how deep it goes. The water it pushes along keeps a
// turtle this much `room` from it, which also keeps the camera out of it. The propeller is under the stern.
export const hull = {half:13, wide:3.3, deep:2.8, room:.9, screw:{back:12.3, depth:2.15, radius:1},
  line:[[-13.2,.05],[-11,1.15],[-8.5,2.15],[-5,2.95],[0,3.2],[8.5,3],[13,2.5]]}; // Half its width at the top of the water, by how far back from its middle.
// The net. It's open in front and above, like a chute, and narrows to a neck with bars across it. The hatch is in the roof just in front of
// the bars. `at` is how far back the front of the net is from the ship's middle, and how far to the side. Its floats are at the top of
// the water, so nothing is over a turtle that swims up from in front of the neck.
export const net = {
  at:{back:22, side:14},
  half:[[0,6],[4,4.1],[8,1.7],[9.5,1.35],[16,.75]], // How far each side is from the middle, by how far back it is,
  floor:[[0,6.2],[4,5],[8,3.7],[9.5,3.5],[16,2.6]], // and how deep the bottom of it is.
  roof:.95, neck:7.6, // How deep the roof is, and where it starts.
  bars:9.4, hold:8.6, depth:2.15, // Where the bars are, and where a turtle is held.
  tail:16
};
// The water that the propeller pushes back. It keeps the turtle off the blades, so it's there even while the ship waits.
export const washing = {long:13, wide:2.1, spreads:.2, deep:5.2, back:7, aside:2};
// The churning water behind that: a turning cone that gets wider and slower away from the stern. It throws the turtle about and can roll it over.
export const churning = {
  wide:1.8, spreads:.15, sinks:.03, // How wide it is at the stern, and how much wider and deeper it gets for each metre back.
  soft:3.2, // It gets weaker over this distance past its side, so it rocks a turtle that's only near it.
  strong:[.5,3.2,4,30], // How far behind the stern it starts and reaches full strength, and where it starts to weaken and has gone.
  // How fast it moves the turtle, in metres a second: away from the ship, round with the water, and to and fro.
  back:1.2, round:3.4, gusts:2.6,
  turns:.55, tips:.3, // How fast it swings the turtle's nose from side to side, in radians a second, and how far up and down, in radians.
  // The roll of the shell. It works like a weight on a rod: `rolls` turns it over, `rights` brings it back upright and `slows` stops it swinging.
  // It goes right over where the water is stronger than the second of `over`, and only rocks below the first.
  rolls:46, rights:15, slows:4.6, rocks:17, over:[.5,.78],
  rests:1.5, // It only rocks for this long after going over.
  upright:[.7,1.8], // It comes upright at these depths on its way to a breath.
  under:[1.3,3], // It lifts the turtle less from the second of these depths, and not above the first, or the turtle would come out at the top.
  net:[1.5,4.5], // It stops moving the turtle towards a net this far to that side of the middle, well short of the netting.
  low:.12, settles:.5, // How much is left when oxygen is low, and how long it takes to calm down.
  still:.3, // How much is left with reduced motion, when it never rolls the turtle.
  eases:.25 // How long the view takes to follow.
};
// The white water all round the ship: it's thrown up at the bow, streams back along both sides, and spreads into a wide wake. It only rocks
// the turtle and nudges it outwards, so whoever is pushed aside by the hull gets a bumpy ride.
export const waking = {
  // The foam beside the hull is this wide at the bow and at the stern. Behind the ship, each side of the wake gets this much wider for each metre back.
  beside:[.9,2.6], spreads:.17, long:44,
  crest:.33, breaks:19, // The wave from the bow goes out this far for each metre back, and its foam has gone after this long.
  reach:[1.6,6.4], // How far from the hull, or from the edge of the wake, it's at its full strength, and where it has gone.
  deep:[2.6,5.4], // The same for how deep the turtle is.
  ahead:2.5, gone:[14,40], // It starts this far in front of the bow. It gets weaker between these distances behind the stern.
  // How fast it moves the turtle, in metres a second: outwards, and up and down. It drifts back only behind the stern.
  out:.9, bobs:1.6, back:.4,
  rocks:15, turns:.2, tips:.16, // Like those of the churning water, but it never rolls the turtle over.
  rush:.7 // How much the view shows it.
};
export const words = {
  first:'A fishing net!\nSwim through carefully and see what happens!', // Until the turtle has been through one.
  net:'Watch out! A net!\nSwim around or under it',
  ship:'Watch out! A ship!\nSwim down, under it'
};

function along(line,back) {
  const k = line.findIndex(([b])=>b>back);
  if (k<1) return line.at(k)[1];
  const [a,b] = [line[k-1],line[k]];
  return a[1]+(b[1]-a[1])*(back-a[0])/(b[0]-a[0]);
}
export const halfAt = back=>along(net.half,back), floorAt = back=>along(net.floor,back);

// Where a point is from a ship: ahead of its middle and to its right.
export function aboard({x,z,yaw},p) {
  const dx = p.x-x, dz = p.z-z, sin = Math.sin(yaw), cos = Math.cos(yaw);
  return {ahead:dx*sin-dz*cos,right:dx*cos+dz*sin};
}

// The course of a ship that steers: where its stern is and which way it faces, for each metre it goes. `all` adds up all its turning so far.
function onCourse({course},gone) {
  const k = clamp(Math.floor(gone),0,course.length-2), t = gone-k, a = course[k], b = course[k+1];
  // It goes straight on past both ends.
  if (t<0 || t>1) return {...place({...t<0 ? a : b,depth:0},t<0 ? t : t-1,0),yaw:(t<0 ? a : b).yaw};
  return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,yaw:a.yaw+(b.yaw-a.yaw)*t};
}
const turnedBy = ({course},gone)=>course[clamp(Math.round(gone),0,course.length-1)].all;
// Where the middle of whatever follows the ship is, `behind` metres behind the stern, and which way it faces. The hull itself never bends.
export function following(craft,behind) {
  if (!craft.bent || behind<=0) return {...place({...craft,depth:0},-hull.half-behind,0),yaw:craft.yaw};
  return onCourse(craft,craft.went-behind);
}
// Where a point is from a ship, as in `aboard`. Behind the stern it's measured along the way the ship came, which faces `yaw` there.
export function astern(craft,p) {
  const here = aboard(craft,p);
  if (!craft.bent || here.ahead>=-hull.half) return {...here,yaw:craft.yaw};
  let behind = 0, least = Infinity;
  for (let b=0; b<=66; b+=6) {
    const at = following(craft,b), away = Math.hypot(p.x-at.x,p.z-at.z);
    if (away<least) [behind,least] = [b,away];
  }
  let at, off;
  for (let i=0; i<4; i++) {
    at = following(craft,behind);
    off = aboard(at,p);
    if (i<3) behind = Math.max(0,behind-off.ahead);
  }
  return {ahead:-hull.half-behind,right:off.right,yaw:at.yaw};
}
// In a turn, the net goes further than the ship on the outside, and less far on the inside. This is how much, so that it keeps its length.
export function stretch(craft) {
  const first = net.at.back-hull.half;
  return craft.bent ? 1-craft.side*net.at.side*(following(craft,first).yaw-following(craft,first+net.tail).yaw)/net.tail : 1;
}
// How far behind the stern a part of the net is, by how far behind the net's front it is. Its ropes come together at the ship's arm.
export const ropes = {bend:7, long:21};
export function towed(craft,back) {
  const first = net.at.back-hull.half, {bend,long} = ropes, much = stretch(craft);
  if (back>=-bend) return first+back/much;
  if (back<=-long) return first+back;
  return first-long+(back+long)*(long-bend/much)/(long-bend);
}
// Where a point is from the middle of the front of its net: how far back, and to the ship's right. The net faces `yaw` there.
export function inNet(craft,p) {
  const {ahead,right,yaw} = astern(craft,p), first = net.at.back-hull.half, {bend,long} = ropes, off = -ahead-hull.half-first, much = stretch(craft);
  const back = off>=-bend/much ? off*much : off<=-long ? off : (off+long)*(long-bend)/(long-bend/much)-long;
  return {back,side:right-craft.side*net.at.side,yaw};
}
export const netPlace = (craft,back=0,side=0,depth=net.depth)=>place({...following(craft,towed(craft,back)),depth:0},0,craft.side*net.at.side+side,depth);
// The two ways past a net: beside it, away from the ship, and under it. For the rings of a course, and for tests.
export const waysPast = craft=>({beside:netPlace(craft,0,craft.side*(net.half[0][1]+3)),under:netPlace(craft,0,0,net.floor[0][1]+2.5)});

// Spheres that fill the hull, and one round the propeller, for `nudge`.
const spine = [[11.6,1,-.1],[8.6,2.1,.1],[4.5,2.95,-.2],[-9.5,2.95,-.2],[-12.2,2.3,0]];
export function hullParts(craft,room=0) {
  const {screw} = hull, at = (ahead,radius,depth)=>({...place({...craft,depth},ahead,0),radius:radius+room,yaw:craft.yaw});
  return [...spine.map(([ahead,radius,depth],i)=>({...at(ahead,radius,depth),joins:i+1<spine.length})),at(-screw.back,screw.radius+.8,screw.depth)];
}
// What the words shouldn't cover: the front of a hull and the middle of a net's front.
export function inView(craft) {
  const at = ({x,z,depth},radius)=>({x,y:-depth,z,radius});
  return [...craft.hull ? [at(place({...craft,depth:1},9,0),2.2)] : [],...craft.net ? [at(netPlace(craft,0,0,2.6),3.2)] : []];
}
// How far the turtle is from the hull.
function gapTo(craft,p) {
  const {ahead,right} = aboard(craft,p);
  return Math.hypot(ahead-clamp(ahead,-hull.half,hull.half),Math.max(0,Math.abs(right)-hull.wide),Math.max(0,p.depth-hull.deep));
}

// The push of the water behind the propeller at a point, in metres a second, east and south. It's away from the ship and to the
// side, and never up or down.
export function wash(craft,p) {
  const {long,wide,spreads,deep,back,aside} = washing, {ahead,right,yaw} = astern(craft,p), behind = -ahead-hull.half+1.5;
  if (!craft.hull || behind<-1 || behind>long || p.depth>deep) return {x:0,z:0};
  const edge = wide+spreads*Math.max(0,behind), much = smooth(edge+1.2,edge-.6,Math.abs(right))*smooth(long,2,behind)*smooth(-1,.2,behind)*smooth(deep,deep-1.4,p.depth);
  const sin = Math.sin(yaw), cos = Math.cos(yaw), off = (Math.sign(right) || 1)*aside*much*(craft.net ? smooth(churning.net[1],churning.net[0],right*craft.side) : 1);
  return {x:-sin*back*much+cos*off,z:cos*back*much+sin*off};
}

// The middle of the churning water, `back` metres behind the stern: how deep it is, and how wide the water is there.
export const churnAt = back=>({depth:hull.screw.depth+churning.sinks*back,wide:churning.wide+churning.spreads*back});
// How hard a ship's propeller is working, from 0 to 1. It stops with the ship.
export const working = c=>c.hull ? clamp((c.speed ?? 0)/1.2,0,1)*(c.shown ?? 1) : 0;
// How strong the churning water is at a point, from 0 to 1, and where the point is from its middle, to the ship's right and down.
export function churn(craft,p) {
  const {ahead,right,yaw} = astern(craft,p), back = -ahead-hull.half, [starts,full,weakens,gone] = churning.strong, work = working(craft);
  if (!work || back<starts || back>gone) return {much:0,right,down:0,wide:1,back,yaw};
  const {depth,wide} = churnAt(back), down = p.depth-depth;
  return {much:work*smooth(wide+churning.soft,.55*wide,Math.hypot(right,down))*smooth(starts,full,back)*smooth(gone,weakens,back),right,down,wide,back,yaw};
}
// How far the edge of the hull is from its middle at the top of the water, or the edge of the wake behind it, `back` metres behind the ship's middle.
export const edgeAt = back=>along(hull.line,back)+waking.spreads*Math.max(0,back-hull.half);
// How strong the white water round a ship is at a point, from 0 to 1, how far behind the stern that is, and which side it's on.
export function rough(craft,p) {
  const {ahead,right,yaw} = astern(craft,p), back = -ahead-hull.half, work = working(craft), {reach:[full,none],deep,gone} = waking, side = Math.sign(right) || 1;
  if (!work || ahead>hull.half+waking.ahead || back>gone[1]) return {much:0,back,side,yaw};
  const off = Math.max(0,Math.abs(right)-edgeAt(-ahead));
  return {much:work*smooth(none,full,off)*smooth(deep[1],deep[0],p.depth)*smooth(hull.half+waking.ahead,hull.half-1,ahead)*smooth(gone[1],gone[0],back),back,side,yaw};
}
// Uneven to-and-fro movement, from -1 to 1. Each `own` number has a different one.
const uneven = (time,own)=>(Math.sin(5.3*time+own)+.7*Math.sin(8.9*time+2.3*own)+.5*Math.sin(2.7*time+4.1*own))/2.2;

// Move the turtle, but never closer to rock.
function shift(turtle,x,z) {
  const to = {x:turtle.x+x,z:turtle.z+z};
  if (clearOfRock(to,1.15)) Object.assign(turtle,to);
}
// The same, by the ship's own directions.
const shove = (craft,turtle,back,right)=>{
  const sin = Math.sin(craft.yaw), cos = Math.cos(craft.yaw);
  shift(turtle,-sin*back+cos*right,cos*back+sin*right);
};

export class Trawler {
  crafts = [];
  snag = null; // While a turtle is held: which `craft`'s net it's in, and how long it's been there.
  flipper = {side:1, hold:0}; // How much of a flipper's sweep the net takes away, from 0 to 1.
  words = '';
  target = null; // What to point the sign at: `at`, and its `kind`.
  near = 0; side = 0; // How loud the engine is, from 0 to 1, and which side it's on.
  lean = 0; // How far the churning water has rolled the turtle, in radians to the left.
  rush = 0; // How strong that water is round the turtle, from 0 to 1, for the view.
  flows = [0,0,-1]; // Which way it goes there.
  #random; #clock = 0; #look = 0; #at; #kind; #ready = false; #soon; #warned = 0; #slips = null; #spin = 0; #calm = 1; #rested = Infinity; #way = 1; #blocked = [];

  // `soon` is 'net' or 'ship' to try one.
  constructor(seed=1,soon) {
    this.#random = randomSource(1+Math.abs(Math.round(seed)*61681%2147483646));
    for (let i=0; i<5; i++) this.#random();
    this.#soon = ['net','ship'].includes(soon) ? soon : '';
    const some = this.#random(), which = this.#random(), at = between(trawling.first,this.#random());
    this.#kind = this.#soon || (which<trawling.nets ? 'net' : 'ship');
    this.#at = this.#soon ? 0 : some>=trawling.some ? Infinity : at;
  }

  // Bring this kind next, and soon.
  call(kind) {
    this.#kind = kind;
    this.#at = Math.min(this.#at,this.#clock+1);
  }
  // Whether a link is trying it. It then comes whatever else is about, straight at a turtle that isn't steering.
  get trying() { return !!this.#soon; }
  get busy() { return this.crafts.length>0; }
  // Whether it's time for one, and how long until it is, or null for never.
  get due() { return !this.busy && this.#ready; }
  get wait() { return this.crafts.some(c=>!c.placed && !c.spent) ? trawling.back : this.#at<Infinity ? Math.max(0,this.#at-this.#clock) : null; }
  set wait(seconds) { this.#at = seconds===null ? Infinity : this.#clock+seconds; }

  // `quiet` is true when nothing else is about, and `turn` when it can look for room. `up` is true while the player holds up. `still` is for reduced motion.
  // `met` is whether the player has been through a net before. `reef` finds the reef at a place, if there is one. `on` hears about 'snag', 'free' and 'over', when the churning water starts to roll the turtle over.
  advance(turtle,{quiet=true,turn=true,air,up=false,still=false,met=true,reef=()=>null},on=()=>{}) {
    this.#clock += step;
    this.#come(turtle,quiet && turn,air,reef);
    const low = air.level<trawling.short;
    for (const c of this.crafts) this.#sail(c,turtle,low);
    this.crafts = this.crafts.filter(c=>!c.gone);
    if (this.snag && !this.crafts.includes(this.snag.craft)) this.#free(on);
    if (this.#slips && !this.crafts.includes(this.#slips.craft)) this.#slips = null;
    for (const c of this.crafts) {
      const {x,z} = wash(c,turtle);
      if (x || z) shift(turtle,x*step,z*step);
      if (c.net) this.#tangle(c,turtle,air,up,on);
    }
    this.#toss(turtle,air,up,still,on);
    this.flipper.hold = near(this.flipper.hold,this.snag ? .8 : 0,step,this.snag ? .25 : .6);
    if (this.flipper.hold<.002 && !this.snag) this.flipper.hold = 0;
    this.#hear(turtle);
    this.#warn(turtle,met);
  }

  // Put one at a chosen place: `net` with a ship beside it or without one, by the middle of its front, or a `ship` by its middle. A net faces
  // the way of `yaw`, so a turtle swimming the other way goes into it. It stays until it's taken away with `clear`, or for `stays`.
  put(kind,{x,z,yaw},{speed=trawling.speed,side=1,ship=true,stays=Infinity}={}) {
    const craft = {kind,net:kind==='net',hull:kind==='ship' || ship,side,yaw,x,z,depth:0,speed,cruise:speed,age:0,beat:0,shown:1,unseen:0,within:false,was:null,spent:false,stays,placed:true};
    if (craft.net) Object.assign(craft,netFrom(craft));
    this.crafts.push(craft);
    return craft;
  }
  clear() {
    this.crafts = [];
    this.snag = this.#slips = this.target = null;
    this.words = '';
    this.near = 0;
  }
  // For trying it: put it there before the dive starts.
  settle(turtle) { if (this.#soon && !this.busy) this.begin(turtle,this.#soon,undefined,true); }

  #come(turtle,quiet,air,reef) {
    this.#ready = !this.busy && this.#clock>=this.#at && sandDepth(-turtle.z)>=trawling.deep;
    if (!this.#ready || !quiet || this.#clock<this.#look) return;
    this.#look = this.#clock+trawling.retry;
    if (!air.breathing && air.level>=trawling.air && Math.abs(turtle.turn)<=.5 && this.begin(turtle,this.#kind,reef)) {
      this.#ready = false;
      this.#at = Infinity;
    }
  }

  // Bring one towards the turtle, if there's room all along its way. `stays` is for one that's there from the start, whatever way on it finds.
  begin(turtle,kind,reef=()=>null,stays=false) {
    const random = this.#random, trying = Number(this.trying), first = random()<.5 ? -1 : 1, aside = trying ? 0 : trawling.aside[kind]*(2*random()-1);
    const at = place({...turtle,yaw:turtle.heading},trawling.range[kind][trying],aside);
    for (const turn of trawling.turns) for (const side of kind==='net' ? [first,-first] : [first]) {
      // It turns about the place where they'd meet, so it still comes across the turtle's way.
      const meet = place({...turtle,yaw:turtle.heading},.62*trawling.range[kind][trying],aside), yaw = turtle.heading+Math.PI+turn;
      const back = Math.hypot(at.x-meet.x,at.z-meet.z), p = {x:meet.x-Math.sin(yaw)*back,z:meet.z+Math.cos(yaw)*back};
      // The ways that led nowhere just before.
      if (this.#blocked.some(was=>Math.abs(turned(was-yaw))<.15)) continue;
      const craft = {side,yaw,...p};
      if (kind==='net') Object.assign(craft,netFrom(craft));
      if (!sails(craft,kind,reef) || !clearLine(turtle,{...p,depth:turtle.depth})) continue;
      const made = this.put(kind,{...p,yaw},{side,stays:trawling.stays});
      const stern = place({...made,depth:0},-hull.half,0), {yaw:facing} = made;
      Object.assign(made,{placed:false,went:0,bent:false,ready:false,check:0,limit:steering.straight,starts:[],search:null,squares:new Map(),
        course:Array.from({length:steering.straight+1},(_,i)=>({...place({...stern,yaw:facing},i,0),yaw:facing,bend:0,all:0}))});
      made.shown = Number(stays);
      made.sure = stays;
      return true;
    }
    return false;
  }

  #sail(c,turtle,low) {
    c.age += step;
    const {ahead,away} = from(turtle,c), netted = c.net ? from(turtle,netPlace(c)) : {ahead,away};
    // It waits for a turtle that has to come up. A turtle that's already past it has nothing to wait for.
    const stops = low && Math.min(away,netted.away)<trawling.near && !this.#passed(c,turtle);
    c.speed = near(c.speed,stops ? 0 : (this.snag?.craft===c ? Math.min(c.cruise,trawling.slow) : c.cruise)*(c.course ? clamp((c.limit-c.went)/steering.brakes,0,1) : 1),step,.7);
    if (c.course) this.#steer(c,turtle);
    else {
      c.x += Math.sin(c.yaw)*c.speed*step;
      c.z -= Math.cos(c.yaw)*c.speed*step;
    }
    c.beat += step*(1.2+2.2*c.speed/trawling.speed);
    const least = Math.min(away,netted.away), over = c.age>c.stays && this.snag?.craft!==c && (c.placed || least>trawling.haze);
    // It isn't seen until it has found its way.
    if (!c.course || c.ready) c.shown = clamp(c.shown+(over ? -step : step)/trawling.fades,0,1);
    if (c.placed) return;
    const behind = Math.max(ahead+hull.half,netted.ahead+(c.net ? 0 : hull.half))<-trawling.past+hull.half;
    c.unseen = behind ? c.unseen+step : 0;
    c.gone ||= over && !c.shown || c.unseen>trawling.lost || least>trawling.far;
    if (c.gone && this.#soon && c.ready) this.#at = this.#clock+trawling.soon;
  }
  // Go on along its course, and look for a new one when that's needed, a little in each step.
  #steer(c,turtle) {
    const {straight,parts,part,looks,lead,every} = steering;
    c.went = Math.min(c.went+c.speed*step,c.course.length-1);
    const at = onCourse(c,c.went), middle = place({...at,depth:0},hull.half,0);
    Object.assign(c,{x:middle.x,z:middle.z,yaw:at.yaw});
    c.bent = turnedBy(c,c.went+15)-turnedBy(c,c.went-75)>1e-9;
    if (!c.search && (c.check -= step)<=0) {
      c.check = every;
      c.limit = clearTo(c,turtle);
      const need = Math.max(straight,c.went)+part*(parts-1);
      if (!c.ready || c.limit<need) {
        // From a little way ahead if it can, or by going on from the end of the course that it has.
        c.starts = c.ready ? [Math.max(straight,Math.ceil(c.went)+lead),Infinity] : [0];
        c.search = findWay(c,turtle,c.starts.shift());
      }
    }
    for (let spent=0; c.search && spent<looks;) {
      const {done,value} = c.search.next();
      if (!done) {
        spent += value;
        continue;
      }
      const {from,course,whole} = value;
      c.search = null;
      // It has gone past where the new one starts. The first starts with the straight part that it's already on.
      if (c.ready && from<c.went) break;
      const was = c.course, now = {...c,course:[...was.slice(0,from),...course]}, ends = clearTo(now,turtle);
      if (whole || ends>c.limit) [c.course,c.limit] = [now.course,ends];
      if (!whole && c.starts.length) c.search = findWay(c,turtle,c.starts.shift());
      else if (!c.ready) {
        // Nobody has seen it yet, so it can try again somewhere else.
        if (!whole && !c.sure) {
          c.gone = true;
          this.#at = this.#clock+trawling.again;
          this.#blocked = [...this.#blocked.slice(-4),c.yaw];
          return;
        }
        c.ready = true;
        // Someone who's trying it doesn't wait for it to come into sight.
        if (this.#soon) c.shown = 1;
      }
    }
  }
  #passed(c,turtle) {
    const {ahead} = aboard(c,turtle);
    return ahead<(c.net ? -net.at.back-net.tail-1 : -hull.half-washing.long);
  }

  // The water behind the propeller throws the turtle about. It never pushes it down on its way up, and steering works as usual.
  #toss(turtle,air,up,still,on) {
    const k = churning, low = !!air.warning || air.level<trawling.short;
    this.#calm = near(this.#calm,low ? k.low : 1,step,k.settles);
    let best = null, power = 0;
    if (!this.snag) for (const c of this.crafts) {
      const here = churn(c,turtle);
      if (here.much>power) [best,power] = [{c,...here},here.much];
    }
    const full = power*this.#calm, much = full*(still ? k.still : 1), {depth} = turtle, sunk = air.breathing ? 0 : smooth(...k.upright,depth);
    if (best) {
      const {c,right,down,wide,yaw} = best, time = c.age, far = Math.hypot(right,down) || 1, round = k.round*Math.min(1,far/(.5*wide))/far;
      // From behind, the water goes round to the left over the top, as the propeller does.
      let aside = round*down+k.gusts*uneven(time,0), sinks = -round*right+k.gusts*uneven(time,2);
      if (c.net && aside*c.side>0) aside *= smooth(k.net[1],k.net[0],right*c.side);
      if (up || low || air.breathing) sinks = Math.min(0,sinks);
      else if (sinks<0) sinks *= smooth(...k.under,depth);
      shove(best,turtle,k.back*much*step,aside*much*step);
      turtle.depth = clamp(turtle.depth+sinks*much*step,0,Math.max(depth,deepest(turtle)));
      const facing = Math.cos(turtle.heading-yaw);
      // Straight across it, either way would do, so it doesn't change.
      if (Math.abs(facing)>.25) this.#way = Math.sign(facing);
      if (!still) {
        turtle.heading += k.turns*uneven(time,4)*much*step;
        turtle.pitch += k.tips*uneven(time,1)*much*sunk*(1-Math.exp(-8*step));
      }
      this.flows = [-Math.sin(yaw),0,Math.cos(yaw)];
    }
    const rocked = this.#rock(turtle,power,air,up,still,sunk);
    this.rush = near(this.rush,still ? 0 : Math.max(full,waking.rush*rocked*this.#calm),step,k.eases);
    if (this.rush<.002) this.rush = 0;
    this.#roll(much,still,sunk,best?.c.age ?? 0,on,rocked*this.#calm*(still ? k.still : 1));
  }
  // The gentler water round the rest of the ship. It gives way to the churning water, whose strength is `power`, and returns how strong it is.
  #rock(turtle,power,air,up,still,sunk) {
    const k = waking, low = !!air.warning || air.level<trawling.short;
    let best = null, most = 0;
    if (!this.snag) for (const c of this.crafts) {
      const here = rough(c,turtle);
      if (here.much>most) [best,most] = [{c,...here},here.much];
    }
    if (!best) return 0;
    const {c,back,side,yaw} = best, time = c.age, {depth} = turtle, rocked = most*(1-power), much = rocked*this.#calm*(still ? churning.still : 1);
    let sinks = k.bobs*uneven(time,6);
    if (up || low || air.breathing) sinks = Math.min(0,sinks);
    else if (sinks<0) sinks *= smooth(...churning.under,depth);
    // Never up into the hull from below, or up or down towards the propeller.
    if (back<0 && depth>hull.deep || back<4 && back>-4 && (depth-hull.screw.depth)*sinks<0) sinks = 0;
    // The net is out on one side, so nothing pushes the turtle that way.
    const out = c.net && side===c.side ? 0 : side*k.out*(.65+.35*uneven(time,7));
    shove(best,turtle,k.back*smooth(0,3,back)*much*step,out*much*step);
    turtle.depth = clamp(depth+sinks*much*step,0,Math.max(depth,deepest(turtle)));
    if (!still) {
      turtle.heading += k.turns*uneven(time,8)*much*step;
      turtle.pitch += k.tips*uneven(time,9)*much*sunk*(1-Math.exp(-8*step));
    }
    if (!power) this.flows = [-Math.sin(yaw),0,Math.cos(yaw)];
    return rocked;
  }
  #roll(much,still,sunk,time,on,rocked=0) {
    const k = churning, over = still || this.#rested<k.rests ? 0 : smooth(...k.over,much)*sunk, hurry = 1+3*(1-sunk), was = this.lean;
    this.#rested += step;
    const push = this.#way*k.rolls*over*(1+.25*uneven(time,3))+(k.rocks*much+waking.rocks*rocked)*sunk*uneven(time,5);
    // Once it's on its side it goes on over, unless it has to be upright soon.
    const onwards = Math.abs(was)>Math.PI/2 && was*this.#spin>0 && !still && this.#calm>.6 && sunk>.5;
    this.#spin += (push-(onwards ? -.25 : hurry)*2*k.rights*Math.sin(was/2)-hurry*k.slows*this.#spin)*step;
    this.lean += this.#spin*step;
    if (Math.abs(was)<Math.PI/2 && Math.abs(this.lean)>=Math.PI/2) on('over');
    if (Math.abs(this.lean)<=Math.PI) return;
    this.lean = turned(this.lean);
    this.#rested = 0;
  }

  // The turtle and one net.
  #tangle(c,turtle,air,up,on) {
    if (c.shown<.5 && this.snag?.craft!==c) return void (c.within = false);
    const here = inNet(c,turtle), {back,side} = here, was = c.was;
    c.was = {back,side,depth:turtle.depth};
    if (this.snag?.craft===c || this.#slips?.craft===c) return this.#held(c,turtle,air,up,on);
    const most = trawling.pull*step;
    if (back<0 || back>net.tail+1) c.within = false;
    // It has come in through the front.
    else if (was?.back<0 && Math.abs(side)<net.half[0][1]-.1 && turtle.depth<net.floor[0][1]) c.within = true;
    if (c.within) {
      // Over the roof, in place of under it.
      if (back>net.neck && turtle.depth<net.roof-.35) return void (c.within = false);
      const room = Math.max(.2,halfAt(back)-shell-.15), low = floorAt(back)-shell-.1;
      if (Math.abs(side)>room) shove(here,turtle,0,-Math.sign(side)*Math.min(4*most,Math.abs(side)-room));
      if (turtle.depth>low) turtle.depth = Math.max(low,turtle.depth-4*most);
      if (back>net.neck && turtle.depth<net.roof+shell) turtle.depth = Math.min(net.roof+shell,turtle.depth+most);
      if (back<net.hold-.5) return;
      c.within = false;
      // Once is enough for each net, and never without plenty of oxygen or in the middle of a breath.
      if (c.spent || air.level<trawling.snagAir || air.breathing || up) this.#slips = {craft:c,age:0};
      else {
        this.snag = {craft:c,age:0};
        this.flipper.side = Math.sign(side) || 1;
        this.words = '';
        this.target = null;
        on('snag',c);
      }
      c.spent = true;
      return;
    }
    this.#outside(here,turtle,up || !!air.warning || air.breathing);
  }

  // The outside of the netting is soft, but the turtle can't go through it.
  #outside(here,turtle,climbing) {
    const {back,side} = here;
    const margin = shell+.12;
    if (back<-margin || back>net.tail+margin) return;
    const half = halfAt(clamp(back,0,net.tail)), low = floorAt(clamp(back,0,net.tail)), edge = half+margin-Math.abs(side);
    if (edge<=0) return;
    const way = Math.sign(side) || 1, roofed = back>net.neck, under = turtle.depth-low;
    // One that's on its way up from under it goes round it, whichever way is shortest, and starts in good time.
    if (under>-.6 && climbing) {
      if (under>9) return;
      const out = [[edge,0,way],[back+margin,-1,0],[net.tail+margin-back,1,0]].sort((a,b)=>a[0]-b[0])[0];
      const quick = Math.min(out[0],clamp(out[0]*10/Math.max(.6,under),under<2 ? trawling.pull : 0,12)*step);
      shove(here,turtle,out[1]*quick,out[2]*quick);
      if (under<margin && out[0]>.3) turtle.depth = Math.max(turtle.depth,low+margin);
      return;
    }
    const down = low+margin-turtle.depth;
    if (down<=0) return;
    const ways = [[edge,()=>shove(here,turtle,0,way*Math.min(2*step*trawling.pull,edge))]];
    if (!climbing) ways.push([down,()=>{ turtle.depth += Math.min(step*trawling.pull,down); }]);
    if (roofed) ways.push([turtle.depth-net.roof+margin,()=>{ turtle.depth -= clamp(turtle.depth-net.roof+margin,0,step*trawling.pull); }]);
    ways.push([net.tail+margin-back,()=>shove(here,turtle,Math.min(2*step*trawling.pull,net.tail+margin-back),0)]);
    ways.sort((a,b)=>a[0]-b[0])[0][1]();
  }

  // Under the hatch, against the bars. Swimming up goes straight out through the hatch.
  #held(c,turtle,air,up,on) {
    const held = this.snag ?? this.#slips, at = netPlace(c,net.hold);
    held.age += step;
    // It's drawn there in a moment, from where it was.
    const off = held.off ??= {x:turtle.x-at.x,z:turtle.z-at.z}, less = Math.exp(-step/.14);
    off.x *= less;
    off.z *= less;
    shift(turtle,at.x+off.x-turtle.x,at.z+off.z-turtle.z);
    // It can look about, but always has the bars and the hatch in view.
    const aside = turned(turtle.heading-following(c,towed(c,net.hold)).yaw-Math.PI);
    if (Math.abs(aside)>.45) turtle.heading -= Math.sign(aside)*(Math.abs(aside)-.45)*(1-Math.exp(-6*step));
    if (this.snag && !air.breathing) air.drain();
    const slips = !this.snag || held.age>trawling.longest || air.level<trawling.short;
    // From where it was after the last step, or a player who holds dive would keep it there.
    if (slips) turtle.depth = Math.max(0,Math.min(turtle.depth,held.depth ?? turtle.depth)-trawling.lifts*step);
    else if (!up) turtle.depth = near(turtle.depth,net.depth,step,.35);
    held.depth = turtle.depth = Math.min(turtle.depth,floorAt(net.hold)-shell-.1);
    c.flap = near(c.flap ?? 0,up || slips ? 1 : 0,step,.12);
    if (turtle.depth>net.roof-shell-.05 && !air.breathing) return;
    if (this.snag) this.#free(on);
    this.#slips = null;
  }

  #free(on) {
    const {craft} = this.snag;
    this.snag = null;
    on('free',craft);
  }

  #hear(turtle) {
    let loud = 0, best = null;
    for (const c of this.crafts) if (c.hull) {
      const now = smooth(70,4,gapTo(c,turtle))**1.5*c.shown;
      if (now>=loud) [loud,best] = [now,c];
    }
    this.near = near(this.near,loud,step,.3);
    if (this.near<.002) this.near = 0;
    if (!best) return;
    const {ahead,side,away} = from(turtle,{...best,depth:0});
    this.side = near(this.side,clamp(side/Math.max(8,Math.hypot(ahead,side)),-1,1)*smooth(0,6,away),step,.3);
  }

  // Warn about one that the turtle would swim into, going as it is now.
  #warn(turtle,met) {
    let best = null, soonest = trawling.warns;
    if (!this.snag && !this.#slips) for (const c of this.crafts) {
      if (c.shown<.3) continue;
      for (const kind of c.net && !c.spent ? ['net','ship'] : ['ship']) {
        const time = kind==='net' ? meetsNet(c,turtle) : meetsHull(c,turtle);
        if (time<soonest) [best,soonest] = [{kind,craft:c,at:kind==='net' ? netPlace(c,.5,0,2.4) : place({...c,depth:1},hull.half-2,0)},time];
      }
    }
    if (best) {
      this.#warned = trawling.holds;
      this.target = best;
    } else if ((this.#warned -= step)<=0 || this.snag) this.target = null;
    this.words = !this.target ? '' : this.target.kind==='net' && !met ? words.first : words[this.target.kind];
  }
}

const isOpen = p=>sandDepth(-p.z)>=trawling.deep && roomFor(p,trawling.room,trawling.rock);
// The ship beside a net whose front is at (x,z).
const netFrom = ({x,z,yaw,side})=>place({x,z,yaw,depth:0},net.at.back,-side*net.at.side);
// Whether there's deep, open water all along its way, for the ship and for the net, and no reef or wreck near it.
function sails(craft,kind,reef) {
  const {way:[from,to],every} = trawling;
  for (let ahead=kind==='net' ? from : -hull.half; ahead<=to; ahead+=every) for (const side of kind==='net' ? [0,craft.side*net.at.side] : [0]) {
    const p = place({...craft,depth:0},ahead,side);
    if (!isOpen(p) || reef(p)) return false;
  }
  return true;
}
// Which square of water a place is in.
const squareOf = n=>Math.round(n/steering.cell);
// How far a ship can go before it runs out of course, or would turn towards a turtle that it has passed.
function clearTo(c,turtle) {
  const {course,went} = c;
  if (passing(c,turtle)) for (let i=Math.ceil(went); i<course.length; i+=3) if (turnsBack(c,course[i],turtle)) return i;
  return course.length-1;
}
const facing = (at,turtle)=>{ const {ahead,right} = aboard(at,turtle); return Math.abs(Math.atan2(right,ahead)); };
// Whether the turtle is beside it or behind it. One that swims in front is in its way already.
const passing = (c,turtle)=>facing(c,turtle)>steering.ahead+.2;
// Going straight on is never turning back. `at` is a place on its course, which is where the stern would be.
const turnsBack = (c,at,turtle)=>{
  if (Math.abs(at.yaw-c.yaw)<.05) return false;
  const middle = {...place({...at,depth:0},hull.half,0),yaw:at.yaw};
  return Math.hypot(middle.x-turtle.x,middle.z-turtle.z)<steering.clear && facing(middle,turtle)<steering.ahead;
};
// Find the easiest way on from a place on a ship's course, with the least turning. It stops now and then, and gives how much work it has done, as in `looks`. `whole` is
// whether it goes as far as it should. If not, it's the longest there is.
function *findWay(c,turtle,from) {
  from = Math.min(from,c.course.length-1);
  const {radius,eases,part,parts,straight,cell,away} = steering, start = c.course[from], {squares} = c;
  const far = Math.max(straight,c.went)+part*parts, count = Math.max(1,Math.ceil((far-from)/part));
  const behind = passing(c,turtle), towards = Math.sign(aboard(c,turtle).right);
  const ways = [{cost:0,n:0,at:start,path:null}];
  let longest = ways[0];
  while (ways.length) {
    let k = 0;
    for (let i=1; i<ways.length; i++) if (ways[i].cost<ways[k].cost || ways[i].cost===ways[k].cost && ways[i].n>ways[k].n) k = i;
    const [way] = ways.splice(k,1);
    if (way.n>longest.n) longest = way;
    if (way.n===count) break;
    yield steering.tries;
    for (const turn of from+way.n*part<straight ? [0] : [0,1,-1]) {
      const path = [];
      let at = way.at, fits = true;
      for (let i=1; fits && i<=part; i++) {
        const bend = at.bend+clamp(turn/radius-at.bend,-1/radius/eases,1/radius/eases), mid = at.yaw+(at.bend+bend)/4;
        at = {x:at.x+Math.sin(mid),z:at.z-Math.cos(mid),yaw:at.yaw+(at.bend+bend)/2,bend,all:at.all+Math.abs(bend)};
        path.push(at);
        if (i%3!==1) continue;
        if (behind && turnsBack(c,at,turtle)) { fits = false; break; }
        const on = {...at,depth:0};
        for (const p of [place(on,0,0),place(on,hull.half,0),place(on,2*hull.half+3,0),...c.net ? [place(on,0,c.side*net.at.side)] : []]) {
          const i = squareOf(p.x), j = squareOf(p.z), key = i*1e5+j;
          if (!squares.has(key)) {
            squares.set(key,isOpen({x:i*cell,z:j*cell}));
            yield 1;
          }
          if (!squares.get(key)) { fits = false; break; }
        }
      }
      // It turns early and not at the last moment, where both would do.
      if (fits) ways.push({cost:way.cost+Math.abs(turn)*(1+.04*way.n)+(turn && turn===towards ? away : 0)+.1*Math.abs(turn-(way.turn ?? 0)),n:way.n+1,turn,at,path:{path,before:way.path}});
    }
  }
  const course = [];
  for (let p=longest.path; p; p=p.before) course.unshift(...p.path);
  return {from,course:[start,...course],whole:longest.n===count};
}
// The same as the two below for a ship that's turning: when `hits` is true, trying one moment after another.
function meets(c,turtle,hits,shallow=true) {
  let was = NaN;
  for (let time=0; shallow && time<=trawling.warns; time+=.25) {
    const went = Math.min(c.went+c.speed*time,c.course.length-1), at = onCourse(c,went), {x,z} = place({...at,depth:0},hull.half,0);
    const far = turtle.speed*time, p = {x:turtle.x+Math.sin(turtle.heading)*far,z:turtle.z-Math.cos(turtle.heading)*far,depth:turtle.depth};
    const now = hits({...c,x,z,yaw:at.yaw,went},p,was);
    if (now===true) return time;
    was = now;
  }
  return Infinity;
}
// How soon the turtle would swim into the front of a net or into a hull, going straight on. It's Infinity if it would miss.
function meetsNet(c,turtle) {
  if (c.bent) return meets(c,turtle,(now,p,was)=>{
    const {back,side} = inNet(now,p);
    return back>0 && was<=0 && Math.abs(side)<net.half[0][1]+.8 || (back<=0 ? back : NaN);
  },turtle.depth<=net.floor[0][1]+.6);
  const {back,side} = inNet(c,turtle), turn = turtle.heading-c.yaw, closing = -Math.cos(turn)*turtle.speed+c.speed;
  if (back>0 || closing<=0 || turtle.depth>net.floor[0][1]+.6) return Infinity;
  const time = -back/closing;
  return Math.abs(side+Math.sin(turn)*turtle.speed*time)<net.half[0][1]+.8 ? time : Infinity;
}
function meetsHull(c,turtle) {
  if (!c.hull || turtle.depth>hull.deep+.7) return Infinity;
  if (c.bent) return meets(c,turtle,(now,p)=>{
    const {ahead,right} = aboard(now,p);
    return Math.abs(ahead)<hull.half+1 && Math.abs(right)<hull.wide+.9;
  });
  const {ahead,right} = aboard(c,turtle), turn = turtle.heading-c.yaw, along = Math.cos(turn)*turtle.speed-c.speed, across = Math.sin(turn)*turtle.speed;
  for (let time=0; time<=trawling.warns; time+=.25) {
    if (Math.abs(ahead+along*time)<hull.half+1 && Math.abs(right+across*time)<hull.wide+.9) return time;
  }
  return Infinity;
}
