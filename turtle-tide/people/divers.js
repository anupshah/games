import { nearestPlace } from '../sea/areas.js';
import { banks } from '../sea/banks.js';
import { along, overReef, roundPillars } from '../sea/circuits.js';
import { chance } from '../sea/outcrops.js';
import { chanceOn, reefsNear } from '../sea/reef-places.js';
import { turned } from '../sea/sand.js';
import { afloat } from '../sea/surge.js';
import { clamp, rocksAround, smooth } from '../turtle/swim.js';

// Pairs of divers who belong to a bank of pillars or a wide reef, and swim slowly round it.
// They keep so close to the rock that no race and no dangerous animal ever comes between
// them and it, so they can be there at any time. Distances are in metres.
export const diving = {
  some:.62, // The share of places with a pair of divers in one dive. A nurse shark only rests where there are none.
  second:.85, long:44, // The chance of another pair, where the way round is at least this long. They swim on the far side of it.
  seen:44, // They're in sight from this close.
  out:1.75, // How far from the pillars they swim,
  depth:[4.5,9], // and how deep.
  speed:.75,
  apart:2.3, // Between the two of a pair.
  most:12 // The most in the water at once. There are hardly ever more than 8, and leaving one out would show.
};
// What the divers do when a turtle comes by, away from a meeting: look at it, smile and wave.
export const greeting = {
  look:[13,9], // They start to turn their heads this far away, and are looking by the second.
  wave:[10,7.5],
  apart:.8 // Seconds from one waving to the other.
};
// One breath, in seconds from the start of the breath in. The bubbles and the sounds both use it.
export const breath = {
  every:5.2,
  out:1.75, // The breath out starts here,
  lasts:1.45, // and takes this long.
  apart:2.3, // From one of a pair to the other.
  bubbles:46, // A second, at the start of a breath out,
  large:3.2, // and how much bigger they are than the smallest ones in the sea.
  heard:15 // Metres. Only the nearest diver is heard.
};
export const breathing = (p,time)=>(time+p.own*breath.apart)%breath.every;
const spread = [.66,.5,.36]; // How far out over a reef they swim, if there's room for it.

// The way round a place, or null. It's always the same, so it's kept with the place.
function wayRound(place) {
  if (place.way!==undefined) return place.way;
  if (place.bank) {
    place.rocks ?? rocksAround(place,1);
    const {depths,seed} = place.bank, [high,low] = diving.depth;
    const depth = Math.min(low,Math.max(high,Math.min(...depths)+place.lower+1.5+seed%3*.8));
    return place.way = place.rocks ? roundPillars(place,diving.out,depth) : null;
  }
  for (const wide of spread) {
    const way = overReef(place,wide,-.2);
    if (way) return place.way = way;
  }
  return place.way = null;
}

// The random numbers for the pair at one place in the dive with this seed. The first says whether there is one.
const luck = (place,own)=>place.bank ? chance(own,place.k,place.i,place.j,3) : chanceOn(place,own);
export const divedAt = (place,seed)=>luck(place,seed%9973)()<=diving.some;

// Every diver in sight. Where they are depends only on the place, the dive's `seed` and the time.
export function diversNear(swim,time,seed=1) {
  const found = [], own = seed%9973;
  function visit(place) {
    if (found.length>=diving.most || Math.hypot(place.x-swim.x,place.z-swim.z)>(place.radius ?? place.reach)+diving.out+diving.seen) return;
    const random = luck(place,own);
    if (random()>diving.some) return;
    const way = wayRound(place);
    if (!way) return;
    const start = random()*way.length, back = random()<.5, pairs = way.length>=diving.long && random()<diving.second ? 2 : 1;
    for (let k=0; k<pairs; k++) for (let i=0; i<2; i++) {
      const on = along(way,start+k*way.length/2+(time*diving.speed-i*diving.apart),back), depth = on.depth+.35*i+.15*Math.sin(time*.5+i*2+start), p = afloat({...on,depth},time);
      if (Math.hypot(p.x-swim.x,p.z-swim.z)<diving.seen) found.push({...p,depth,y:-depth,pitch:p.pitch+.05,phase:time*3.1+i*2+start,own:i,home:place,...greet(p,swim,i)});
    }
  }
  banks.forEach((_,k)=>{
    const place = nearestPlace(k,swim);
    if (place) visit(place);
  });
  for (const place of reefsNear(swim,diving.seen)) visit(place);
  return found;
}

// Someone who's swimming past looks at a turtle in front of them or beside them.
export function greet(p,swim,i) {
  const away = Math.hypot(p.x-swim.x,p.z-swim.z,p.depth-(swim.depth ?? p.depth));
  const off = Math.cos(Math.atan2(swim.x-p.x,p.z-swim.z)-p.yaw), front = smooth(-.55,.1,off), look = front*smooth(...greeting.look,away);
  const late = i*greeting.apart;
  return {look,smile:.35+.65*look,wave:front*smooth(greeting.wave[0]-late,greeting.wave[1]-late,away),hold:0,hand:1};
}

// Which way a head turns to look at the turtle: right, then up. Both are in radians from
// the way the body faces.
const turns = {side:1.25,up:.75,down:-.6};
export function lookAt(p,to) {
  const {look=0,pitch=0} = p, dx = to.x-p.x, dz = to.z-p.z, side = turned(Math.atan2(dx,-dz)-p.yaw);
  const up = Math.atan2(p.depth-to.depth,Math.hypot(dx,dz) || .01);
  return [look*clamp(side,-turns.side,turns.side),look*clamp(up-pitch*Math.cos(side),turns.down,turns.up)];
}

// The arms, in the diver's own directions: right, up and back. Distances are in metres.
const shoulder = [.19,0,-.46], lean = (v,pitch)=>[v[0],v[1]*Math.cos(pitch)+v[2]*Math.sin(pitch),v[2]*Math.cos(pitch)-v[1]*Math.sin(pitch)];
const unit = v=>{ const n = Math.hypot(...v) || 1; return v.map(a=>a/n); };
export const hand = {ahead:.98, side:.36, down:.12}; // The middle of an open hand that's held out, from the middle of the diver.
export const arms = {
  upper:.27,
  lower:.27,
  palm:.065, // From the wrist to the middle of the palm.
  // The joints of one arm, the way its hand points and the way its palm faces. `side` is 1 for the
  // right arm. A level body and one that leans back both hold the hand in the same place.
  // With `torch`, the hand that isn't held out points one ahead.
  reach(p,side,time,torch=false) {
    const {pitch=0} = p, used = p.hand===side, hold = used ? p.hold ?? 0 : 0, wave = used ? p.wave ?? 0 : 0, rest = Math.max(0,1-hold-wave);
    const level = v=>lean(v,pitch), all = hold+wave+rest, swing = .42*Math.sin(time*8.2);
    const poses = [
      [torch && !used ? rest : 0,level([.27+.02*Math.sin(time*.9),-.20,-.40]),level([-.10+.10*Math.sin(time*.45),-.10+.05*Math.sin(time*.6),-1]),level([-.3,1,-.1])],
      [torch && !used ? 0 : rest,[.215,-.15,-.02],[-.2,-.12,.95],[-.5,.6,.1]],
      [hold,level([hand.side,-hand.down-.01,-hand.ahead+this.palm]),level([.02,.02,-1]),level([-.1,1,-.35])],
      [wave,level([.42+.05*swing,.27,-.62]),level([.1+swing,1,-.12]),level([0,.12,-1])]
    ];
    const add = n=>[0,1,2].map(k=>poses.reduce((sum,[share,...pose])=>sum+share/all*pose[n][k],0));
    const from = shoulder.slice(), to = add(0), way = to.map((n,k)=>n-from[k]), long = Math.hypot(...way);
    const far = Math.min(long,this.upper+this.lower-.004), along = way.map(n=>n/long);
    const wrist = from.map((n,k)=>n+along[k]*far);
    // The elbow bends down and out.
    const half = (this.upper**2-this.lower**2+far*far)/(2*far), bend = Math.sqrt(Math.max(0,this.upper**2-half**2));
    const pole = [.55,-.8,.25], dot = pole.reduce((sum,n,k)=>sum+n*along[k],0), out = unit(pole.map((n,k)=>n-dot*along[k]));
    const elbow = from.map((n,k)=>n+along[k]*half+out[k]*bend), mirror = ([x,y,z])=>[side*x,y,z];
    return {shoulder:mirror(from),elbow:mirror(elbow),wrist:mirror(wrist),point:mirror(unit(add(1))),up:mirror(unit(add(2)))};
  }
};
