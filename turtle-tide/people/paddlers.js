import { randomSource } from '../sea/outcrops.js';
import { between, near, rise, sandbanks, sandDepth, sandHeight, turned } from '../sea/sand.js';
import { flow } from '../sea/surge.js';
import { clamp, deepest, from, roomFor, smooth, step } from '../turtle/swim.js';

// The crowds of people near the beach, seen from under the water. They stand on the sandbanks and swim round them, and a
// party of swimmers is further out, near the way out to sea. They never go near the turtle on purpose: one that's in its way stops to let
// it by. Most of them only play. Now and then one drops some litter, and now and then somebody picks a piece up. Every value
// about them is here. Distances are in metres and times in seconds.
export const paddling = {
  some:.95, // The share of sandbanks with people in one dive.
  // How many. A phone held upright sees a strip only about a third as wide as a sandbank, so a crowd there needs a lot of people.
  people:[32,40], // Standing on a sandbank,
  swimmers:[16,22], // and swimming in the deeper water round it.
  party:[26,34], // The swimmers further out.
  most:62, // Never more than this at once.
  size:1.5, // They're this much bigger than life. The turtle is nearly twice as big as a real one, so they look right beside it.
  seen:46, // They're in sight from this close to the middle of the bank,
  gone:54, // and have gone home once the turtle is this far away.
  late:36, // Nobody new appears closer than this in the middle of a dive.
  // The people spread further on a bank than out at sea. Keep the same room for a race, a visit or another animal on the way past.
  busy:11, offshore:15,
  apart:2.7, // Room between any two of them, so there's always a way through for the turtle.
  walks:[.7,4], // How far they go at a time,
  rests:[1.2,5], // and how long they stand in between.
  // How deep the water is where each likes to be, as a share of how tall they are.
  child:[.55,.72], adult:[.44,.78],
  floats:[2,4.6], beyond:[8,60], // These are in metres, for the swimmers round a bank and the ones further out.
  speed:.78, // How fast an adult walks with the water at the ankles,
  slows:.45, // and how much of that is lost with it up to the hips. Deeper water slows them a little more.
  stride:.4, // One step, as a share of the length of a leg.
  swings:.8, // The share of the time between steps that a foot is in the air.
  lift:.13, // How high a foot comes up, as a share of the length of a leg.
  yields:[3.4,2], // They stop for a turtle this close in front of them, or this close anywhere.
  floating:1.6, // How much slower somebody in a swimming ring, or treading water, goes than a swimmer.
  radius:.4, // The room one person takes up, for the turtle to slide round.
  heard:30 // They can be heard from this close.
};
// Dropping litter and picking it up.
export const dropping = {
  some:.9, // The chance that anybody on a bank drops something in one visit.
  most:16, // Nobody drops any more while this many that people have dropped are still in the water.
  // How much has drifted out round them already, how far it is from the middle of them, and how deep the water is there.
  bank:{strewn:[64,76], edge:[8,18], deep:[1.9,5]},
  party:{strewn:[44,54], edge:[1,12], deep:[8,60]},
  high:.5, low:6, // It drifts between these depths.
  lies:.85, // The chance that a few pieces were there among the feet already,
  few:[12,18], // and how many. Somebody picks the first one up.
  starts:30, sees:20, // Those are put there while the turtle is this far away, and the first is picked up once it's this near, where it can see.
  catches:.35, // The chance that it's a bag or some rings, which can catch the turtle,
  offshore:2, // At most this many bags and sets of rings each among the swimmers, leaving some for the banks.
  approach:.3, // The chance of a bag floating on the way in to a grown-up at the seaward edge.
  strews:.3, // and the same for each one at the edge.
  wait:[1.5,5], soon:1.2, // How long the turtle has been about before the first one, and the same when trying it.
  again:[2,4], // How long after one the next comes.
  from:[8,17], // How far away the turtle has to be, so there's time to see it and steer round it,
  ahead:.8, // and this much of the way to it has to be straight ahead.
  late:6, // They keep hold of it if the turtle has come nearer than this by the time they'd let go.
  arm:.62, // How far from the person it goes in.
  takes:1.5, // How long the hand is at the top of the water. The piece goes in halfway.
  picks:.75, // The chance that somebody picks it up afterwards,
  after:[4,8], // this long after it was dropped,
  far:11, // if they can get there from this close.
  reaches:.8, lifts:1.3 // How long the hand takes to go down to it, and to come up out of the water with it.
};

// Who might be there. `tall` is in real metres. `suit` is what they wear: loose `shorts`, `tight` ones, a one-piece `swimsuit` or a
// long `suit` to the ankles, and `top` covers the chest too. `long` hair comes down to the shoulders. `wide` is how stout they are. No colour is a gold fish's.
export const folk = [
  {name:'dad', tall:1.8, wide:1.04, belly:.35, skin:[.46,.29,.19], hair:[.07,.05,.04], suit:'shorts', cloth:[.10,.30,.62], stripe:[.92,.94,.96]},
  {name:'mum', tall:1.66, wide:.98, hips:1, skin:[.93,.70,.56], hair:[.36,.20,.10], long:true, suit:'swimsuit', top:true, cloth:[.74,.13,.20], stripe:[.74,.13,.20]},
  {name:'girl with a ring', tall:1.2, wide:.95, child:true, floats:true, skin:[.34,.20,.13], hair:[.06,.04,.04], long:true, suit:'swimsuit', top:true, cloth:[.46,.22,.62], stripe:[.93,.90,.97], holds:'ring'},
  {name:'boy with a bucket', tall:1.22, wide:.98, child:true, skin:[.86,.62,.46], hair:[.62,.42,.20], suit:'shorts', cloth:[.05,.50,.40], stripe:[.80,.95,.88], holds:'bucket'},
  {name:'gran', tall:1.6, wide:1.1, hips:1, belly:.3, skin:[.62,.42,.29], hair:[.14,.09,.07], long:true, suit:'suit', top:true, cloth:[.12,.15,.36], stripe:[.12,.15,.36]},
  {name:'big brother', tall:1.62, wide:.9, skin:[.27,.16,.11], hair:[.05,.04,.04], suit:'shorts', cloth:[.80,.30,.16], stripe:[.95,.86,.78]},
  {name:'girl', tall:1.34, wide:.92, child:true, skin:[.78,.55,.39], hair:[.16,.09,.05], long:true, suit:'tight', top:true, cloth:[.08,.42,.56], stripe:[.95,.45,.52], holds:'ball'},
  {name:'grandad', tall:1.72, wide:1.08, belly:1, skin:[.96,.76,.65], hair:[.86,.86,.86], suit:'shorts', top:true, cloth:[.22,.25,.30], stripe:[.55,.60,.64]},
  {name:'aunt', tall:1.72, wide:.96, hips:1, skin:[.38,.23,.15], hair:[.08,.05,.04], long:true, suit:'tight', top:true, cloth:[.62,.16,.44], stripe:[.95,.80,.90]},
  {name:'uncle', tall:1.86, wide:1.06, belly:.6, skin:[.90,.66,.52], hair:[.44,.22,.10], suit:'shorts', cloth:[.70,.16,.14], stripe:[.96,.93,.90]},
  {name:'big sister', tall:1.6, wide:.88, skin:[.68,.45,.31], hair:[.10,.06,.05], long:true, suit:'swimsuit', top:true, cloth:[.06,.46,.44], stripe:[.06,.46,.44]},
  {name:'little brother', tall:1.26, wide:.94, child:true, skin:[.52,.33,.22], hair:[.07,.05,.04], suit:'tight', top:true, cloth:[.16,.36,.74], stripe:[.92,.94,.96]}
];
// Everybody there might be. Mix the colours and vary height and build within each family.
const swap = (i,by)=>folk[(i+by)%folk.length], pale = ([r])=>r>.7;
export const everybody = [1,1.03,.97,1.06,.94,1.01].flatMap((height,k)=>folk.map((who,i)=>{
  if (!k) return who;
  const from = swap(i,5*k), {cloth,stripe} = swap(i,7*k);
  const hair = pale(from.skin) && pale(from.hair)!==pale(who.hair) ? who.hair : from.hair;
  return {...who,name:who.name+' '+(k+1),tall:who.tall*height,wide:who.wide*(1+.04*Math.sin(i+2*k)),skin:from.skin,hair,cloth,stripe};
}));
// How the ones on top of the water keep up: in a swimming ring, upright and treading water, or lying flat to look down.
export const strokes = ['swims','treads','ring'];
// Where they all are. The party is where a turtle that swims straight out from the start goes by, over water that's clear of every reef.
// It's in sight from the start itself, too far off to be more than haze, and gone by the time a turtle comes into sight of a sandbank.
export const party = {x:5,z:-49,party:true,wide:9.5,deep:9,seen:50.5,gone:50.5};
const places = [...sandbanks.at,party];
// A body, as shares of an adult's 1.75 metres.
export const frame = {
  tall:1.75,
  hip:.94, thigh:.44, shin:.42, ankle:.08, // From the sole up.
  hips:.088, stance:.105, // From the middle to a hip, and to a foot.
  ball:.13, // From the ankle forward to the ball of the foot, which is what stays on the sand.
  toes:.105, // How far the ball of a foot is in front of the hips when they stand still.
  shoulder:[.185,.47], // From the middle of the hips to a shoulder, across and up.
  arm:[.28,.25], palm:.09
};
const angle = (a,b)=>Math.atan2(b.x-a.x,a.z-b.z);
const away = (a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const waterAt = (x,z)=>sandDepth(-z)-rise(x,z);

// How near two lines on the ground come to each other, near enough for keeping people apart.
function gap(a,b,c,d) {
  // Most paths are far apart. Don't walk along them to check, or sample the same stationary neighbour seven times.
  if (Math.max(a.x,b.x)+paddling.apart<Math.min(c.x,d.x) || Math.max(c.x,d.x)+paddling.apart<Math.min(a.x,b.x)
    || Math.max(a.z,b.z)+paddling.apart<Math.min(c.z,d.z) || Math.max(c.z,d.z)+paddling.apart<Math.min(a.z,b.z)) return Infinity;
  let least = Infinity;
  for (let i=0; i<=6; i++) for (let j=0; j<=(c===d ? 0 : 6); j++) {
    const s = i/6, t = j/6;
    least = Math.min(least,Math.hypot(a.x+(b.x-a.x)*s-c.x-(d.x-c.x)*t,a.z+(b.z-a.z)*s-c.z-(d.z-c.z)*t));
  }
  return least;
}

// One person. `feet` are the balls of their feet, left then right. One that's down doesn't move at all until it's lifted.
class Paddler {
  constructor(who,own,random) {
    Object.assign(this,who,{own,random,x:0,z:0,yaw:0,speed:0,goal:null,rest:random()*3,since:9,next:0,beat:random()*6.28,job:null,reach:0,hand:1,feet:[],water:1});
    this.size = who.tall/frame.tall*paddling.size; // Every length in `frame` is multiplied by this.
    this.high = who.tall*paddling.size;
    this.leg = (frame.thigh+frame.shin)*this.size;
    this.stroke = who.stroke ?? (who.floats ? 'ring' : '');
    this.floats = !!this.stroke;
    if (this.stroke!=='ring' && this.floats && this.holds) this.holds = undefined;
    this.range = who.offshore ? paddling.beyond : this.floats ? paddling.floats : (who.child ? paddling.child : paddling.adult).map(n=>n*this.high);
  }
  get deep() { return waterAt(this.x,this.z); }
  fits(x,z) { const deep = waterAt(x,z); return deep>=this.range[0] && deep<=this.range[1]; }

  put(x,z,yaw) {
    Object.assign(this,{x,z,yaw});
    this.feet = [-1,1].map(side=>({side,...this.under(side,0),yaw,up:0,pitch:0,down:true,t:0}));
  }
  // Where a foot goes for somebody who's `ahead` of where they are now.
  under(side,ahead,yaw=this.yaw) {
    const sin = Math.sin(yaw), cos = Math.cos(yaw), out = side*frame.stance*this.size;
    ahead += frame.toes*this.size;
    return {x:this.x+sin*ahead+cos*out,z:this.z-cos*ahead+sin*out};
  }

  // `stop` is true while they let the turtle by. `on` hears about each 'lift' and 'step'.
  advance(stop,turtle,on) {
    const {goal,size} = this;
    this.water = clamp(this.deep/(frame.hip*size),0,1.2);
    const quick = paddling.speed*Math.sqrt(this.high/(1.75*paddling.size))*(1-paddling.slows*Math.min(1.25,this.water));
    let want = 0;
    if (goal && !stop && !this.busy) {
      const left = away(this,goal), off = turned(angle(this,goal)-this.yaw);
      this.yaw += clamp(off,-1,1)*Math.min(1,left/.4)*1.5*step;
      want = quick*smooth(.7,.15,Math.abs(off))*smooth(.03,.45,left);
      if (left<.12) {
        this.goal = null;
        this.rest = between(paddling.rests,this.random());
      }
    } else if (this.face!==undefined) this.yaw += clamp(turned(this.face-this.yaw),-1,1)*1.6*step;
    if (this.floats) return this.#paddle(want);
    // They wait for a foot that's only shuffling into place, or the first step would be a lunge.
    if (!this.job && this.feet.some(f=>!f.down && f.shuffles)) want = 0;
    this.speed = near(this.speed,want,step,.6);
    this.x += Math.sin(this.yaw)*this.speed*step;
    this.z -= Math.cos(this.yaw)*this.speed*step;
    this.#walk(quick,Math.max(want,this.speed),turtle,on);
  }

  // On top of the water, kicking.
  #paddle(want) {
    this.speed = near(this.speed,this.stroke==='swims' ? want : .7*want/paddling.floating,step,.8);
    this.x += Math.sin(this.yaw)*this.speed*step;
    this.z -= Math.cos(this.yaw)*this.speed*step;
    this.beat += (this.stroke==='swims' ? 2.6+5*this.speed : this.stroke==='treads' ? 2.8+3*this.speed : 1.3+7*this.speed)*step;
  }

  // `soon` is how fast they're about to be going, which is where the first step from standing has to reach.
  #walk(quick,soon,turtle,on) {
    const {feet} = this, going = this.speed/quick, length = paddling.stride*this.leg*(.55+.45*Math.min(1,going)), every = length/Math.max(this.speed,.6*quick);
    this.since += step;
    let up = feet.find(f=>!f.down);
    if (up) {
      up.t = Math.min(1,up.t+step/up.long);
      const t = up.t, go = smooth(0,1,t)*.6+t*.4;
      up.x = up.from.x+(up.to.x-up.from.x)*go;
      up.z = up.from.z+(up.to.z-up.from.z)*go;
      up.yaw = up.from.yaw+up.turn*go;
      up.up = paddling.lift*this.leg*up.high*Math.sin(Math.PI*t)**1.2*(1+.35*(1-2*t));
      // The water bends the foot back, so the toes trail and it comes down almost flat.
      up.pitch = up.from.pitch*(1-t)**2+.85*up.high*Math.sin(Math.PI*Math.min(1,t*1.15))**1.3*(1-.55*t);
      if (t===1) {
        Object.assign(up,{down:true,up:0,pitch:0,x:up.to.x,z:up.to.z});
        on('step',this,up);
      }
      return;
    }
    // Lift whichever foot is further from where it should be, or the next one in turn while walking.
    const moving = this.speed>.05*quick, off = feet.map(f=>{ const to = this.under(f.side,0); return Math.hypot(f.x-to.x,f.z-to.z)+.35*Math.abs(turned(this.yaw-f.yaw)); });
    let i = moving ? this.next : Number(off[1]>off[0]);
    if (moving ? this.since<every : off[i]<.09*this.size) return;
    const f = feet[i], long = clamp(paddling.swings*every,.45,1.15), ahead = moving ? (.35*this.speed+.65*soon)*long+.6*length*Math.min(1,soon/quick) : 0;
    const to = this.under(f.side,ahead);
    // Never down onto the turtle, or onto where it will be by then.
    const sin = Math.sin(turtle.heading ?? 0), cos = Math.cos(turtle.heading ?? 0), dx = to.x-turtle.x, dz = to.z-turtle.z, along = clamp(dx*sin-dz*cos,0,(turtle.speed ?? 0)*(long+.2));
    if (Math.hypot(dx-sin*along,dz+cos*along)<1.05) return;
    const far = Math.hypot(to.x-f.x,to.z-f.z);
    Object.assign(f,{down:false,t:0,long,shuffles:!moving,from:{x:f.x,z:f.z,yaw:f.yaw,pitch:this.heel(f)},to,turn:turned(this.yaw-f.yaw),high:clamp(.35+far/(1.1*length),.35,1)});
    this.next = 1-i;
    this.since = 0;
    on('lift',this,f);
  }

  // How far a foot that's down has rolled onto its ball, in radians, as the body goes on ahead of it.
  heel(f) {
    const behind = (this.x-f.x)*Math.sin(this.yaw)-(this.z-f.z)*Math.cos(this.yaw);
    return .62*smooth(.12*this.leg,.36*this.leg,behind+1.1*frame.ball*this.size);
  }

  // The room they take up from the sand to the air, for `nudge`.
  parts() {
    const {x,z,yaw,stroke} = this, wide = {swims:.75,treads:.45,ring:.62}[stroke] ?? paddling.radius;
    const from = this.floats ? .25 : 0, to = stroke==='swims' ? .4 : stroke==='treads' ? .5*this.size+.9*this.leg : stroke ? .72*this.leg+.3 : this.deep;
    return [{x,z,yaw,depth:from,radius:wide,slim:true,joins:true},{x,z,yaw,depth:to,radius:wide,slim:true,joins:false}];
  }

  // Everything that's needed to draw them now. The hips drop as far as the legs need them to.
  pose(time) {
    const {size,leg} = this, water = flow(this.x,this.z,.6,time), sin = Math.sin(this.yaw), cos = Math.cos(this.yaw), at = (ahead,side,y)=>[this.x+sin*ahead+cos*side,y,this.z-cos*ahead+sin*side];
    const long = .992*leg, legs = [];
    if (this.stroke==='swims' || this.stroke==='treads') return this.#swim(time,water);
    if (this.floats) {
      const x = this.x+water.x, z = this.z+water.z, hip = [x,-.34*size,z];
      const on = (ahead,side,y)=>[x+sin*ahead+cos*side,y,z-cos*ahead+sin*side];
      for (const side of [-1,1]) {
        const kick = Math.sin(this.beat+(side>0 ? Math.PI : 0)), late = Math.sin(this.beat-.9+(side>0 ? Math.PI : 0));
        const down = .62+.1*kick, a = on(leg*(.30+.24*kick),side*.1*size,hip[1]-leg*down*1.12), point = .75+.35*late;
        legs.push(this.#limb(on(0,side*frame.hips*size,hip[1]),a,[sin,0,-cos],[sin*Math.cos(point),-Math.sin(point),-cos*Math.cos(point)],side));
      }
      return {hip,lean:-.12,sway:.05*Math.sin(this.beat*.5),legs,arms:[],float:{x,z}};
    }
    const feet = this.feet.map(f=>{
      const pitch = f.down ? this.heel(f) : f.pitch, fs = Math.sin(f.yaw), fc = Math.cos(f.yaw), back = frame.ball*size, high = frame.ankle*size;
      // From the ball of the foot back up to the ankle.
      const along = -back*Math.cos(pitch)+high*Math.sin(pitch), y = sandHeight(f.x,f.z)+f.up+back*Math.sin(pitch)+high*Math.cos(pitch);
      return {side:f.side,pitch,ankle:[f.x+fs*along,y,f.z-fc*along],toe:[fs*Math.cos(pitch),-Math.sin(pitch),-fc*Math.cos(pitch)]};
    });
    // The body moves over the foot that's holding it up, and gives a little with the water.
    const weight = this.feet.reduce((sum,f)=>sum+(f.down ? 0 : -f.side)*Math.sin(Math.PI*f.t),0)*.045*size;
    const mid = at(.02*size,weight,0), px = mid[0]+.12*water.x, pz = mid[2]+.12*water.z;
    const hipAt = side=>[px+cos*side*frame.hips*size,0,pz+sin*side*frame.hips*size];
    let y = Infinity;
    for (const f of feet) {
      const [hx,,hz] = hipAt(f.side), flat = Math.hypot(hx-f.ankle[0],hz-f.ankle[2]);
      y = Math.min(y,f.ankle[1]+Math.sqrt(Math.max(.2*long*long,long*long-flat*flat)));
    }
    y -= .004*size+this.reach*.16*leg;
    for (const f of feet) {
      const [hx,,hz] = hipAt(f.side), fs = Math.hypot(f.toe[0],f.toe[2]) || 1;
      legs.push(this.#limb([hx,y,hz],f.ankle,[f.toe[0]/fs,0,f.toe[2]/fs],f.toe,f.side));
    }
    const lean = .06+.16*this.speed+.55*this.reach, arms = this.#arms([px,y,pz],lean,time);
    return {hip:[px,y,pz],lean,sway:-.6*weight/size,legs,arms};
  }

  // With no ring: flat on top of the water with the face down, or upright with only the head out of it.
  #swim(time,water) {
    const {size,leg,beat} = this, flat = this.stroke==='swims', sin = Math.sin(this.yaw), cos = Math.cos(this.yaw), legs = [];
    const x = this.x+water.x, z = this.z+water.z, hip = [x,(flat ? -.17 : -.56+.02*Math.sin(beat*.5))*size,z], lean = flat ? 1.38 : .1;
    const on = (ahead,side,y)=>[x+sin*ahead+cos*side,y,z-cos*ahead+sin*side];
    for (const side of [-1,1]) {
      const turn = side>0 ? Math.PI : 0, kick = Math.sin(beat*(flat ? 2 : 1)+turn);
      const to = flat ? on(-.96*leg,side*.1*size,hip[1]-(.10+.13*kick)*leg) : on(leg*(.12+.3*kick),side*(.13+.05*kick)*size,hip[1]-leg*(.86+.05*kick));
      const point = flat ? Math.PI-.25-.3*kick : 1.05+.35*Math.sin(beat-.9+turn);
      legs.push(this.#limb(on(0,side*frame.hips*size,hip[1]),to,flat ? [0,-1,0] : [sin,0,-cos],[sin*Math.cos(point),-Math.sin(point),-cos*Math.cos(point)],side));
    }
    // The arms reach out in front and sweep back, or push the water from side to side.
    const pull = Math.sin(beat*.5), hand = side=>flat ? on((.93+.14*pull)*size,side*(.26-.14*pull)*size,-(.17-.05*pull)*size) : on((.24+.1*pull)*size,side*(.44+.12*Math.sin(beat*.5+1.5))*size,-.2*size);
    return {hip,lean,sway:flat ? .06*pull : .04*pull,legs,arms:this.#arms(hip,lean,time,hand)};
  }

  // The knee between a hip and an ankle, bent towards `front`.
  #limb(hip,ankle,front,toe,side,[upper,lower]=[frame.thigh,frame.shin]) {
    const a = upper*this.size, b = lower*this.size, way = ankle.map((n,k)=>n-hip[k]), far = clamp(Math.hypot(...way),.3*(a+b),a+b-.0005), one = way.map(n=>n/(Math.hypot(...way) || 1));
    const half = (a*a-b*b+far*far)/(2*far), out = Math.sqrt(Math.max(0,a*a-half*half)), dot = front.reduce((sum,n,k)=>sum+n*one[k],0);
    const bend = front.map((n,k)=>n-dot*one[k]), size = Math.hypot(...bend) || 1;
    return {from:hip,joint:hip.map((n,k)=>n+one[k]*half+bend[k]/size*out),to:hip.map((n,k)=>n+one[k]*far),end:toe,front,side};
  }

  #arms(hip,lean,time,hand) {
    const {size,yaw,speed} = this, sin = Math.sin(yaw), cos = Math.cos(yaw), [across,up] = frame.shoulder, arms = [];
    const at = (ahead,side,y)=>[hip[0]+sin*ahead+cos*side,y,hip[2]-cos*ahead+sin*side];
    for (const side of [-1,1]) {
      const high = up*size, shoulder = at(Math.sin(lean)*high,side*across*size*this.wide,hip[1]+Math.cos(lean)*high);
      // The hands swing against the legs and push the water aside. In deep water they rise to the top of it.
      const swing = (this.feet[side<0 ? 1 : 0].down ? -1 : 1)*Math.min(1,2*speed), slow = this.swing ??= [0,0], i = Number(side>0);
      slow[i] += (swing-slow[i])*.04;
      const float = smooth(.62,1.05,this.water), wave = .05*Math.sin(time*1.4+this.beat+side);
      const hang = [.14+.2*slow[i]+wave,.27+.17*float+.03*Math.sin(time*1.1+this.beat),Math.max(hip[1]-.07*size,-.16*size+.05*Math.sin(time*1.7+side+this.beat))];
      let to = hand?.(side) ?? at(hang[0]*size,side*hang[1]*size,Math.min(hang[2],hip[1]+.3*size));
      // Holding something out over the water, or reaching down for it.
      const go = side===this.hand ? this.job?.arm ?? 0 : 0;
      if (go) to = to.map((n,k)=>n+(this.job.at[k]-n)*go);
      // Reach with the palm. Include it in the forearm while solving for the elbow,
      // then put the wrist back along the same line so it never folds down sharply.
      const grip = this.job?.does==='rescue' ? go : 0, extra = frame.palm*grip;
      const point = to.map((n,k)=>n-shoulder[k]), n = Math.hypot(...point) || 1, most = .985*(frame.arm[0]+frame.arm[1]+extra)*size;
      if (n>most) to = shoulder.map((v,k)=>v+point[k]/n*most);
      const limb = this.#limb(shoulder,to,[-sin*.8+cos*side*.45,-.35-.65*grip,cos*.8+sin*side*.45],[0,-1,0],side,extra ? [frame.arm[0],frame.arm[1]+extra] : frame.arm);
      // The hand carries on from the arm, and bends up a little.
      const fore = limb.to.map((v,k)=>v-limb.joint[k]), long = Math.hypot(...fore) || 1, palm = fore.map(v=>v/long);
      limb.end = [palm[0]+.25*sin,palm[1]+.1,palm[2]-.25*cos];
      if (grip) {
        limb.to = limb.to.map((v,k)=>v-extra*size*palm[k]);
        limb.end = limb.end.map((v,k)=>v+(palm[k]-v)*grip);
        limb.curl = this.job.held ? .45+.55*smooth(0,.14,this.job.t) : .45*smooth(.83,1,go);
      }
      const e = Math.hypot(...limb.end);
      limb.end = limb.end.map(v=>v/e);
      limb.front = [sin,0,-cos];
      arms.push(limb);
    }
    return arms;
  }
}

// One of them in the middle of a step, standing at `x` 0 and `z` 0 with their feet at `foot`, for a picture.
export function posing(name,yaw,foot) {
  const [bank] = sandbanks.at, p = new Paddler(folk.find(f=>f.name===name),0,()=>.5), far = {x:1e4,z:1e4};
  p.put(bank.x,bank.z,yaw);
  p.goal = {x:bank.x+9*Math.sin(yaw),z:bank.z-9*Math.cos(yaw)};
  for (let t=0; t<2.35; t+=step) p.advance(false,far,()=>{});
  const {x,z} = p, up = foot-sandHeight(x,z), move = v=>v.map((n,k)=>n-[x,-up,z][k]), limb = l=>({...l,from:move(l.from),joint:move(l.joint),to:move(l.to)});
  return Object.assign(p,{x:0,z:0,pose(time) {
    Object.assign(p,{x,z});
    const now = Paddler.prototype.pose.call(p,time);
    Object.assign(p,{x:0,z:0});
    return {...now,hip:move(now.hip),legs:now.legs.map(limb),arms:now.arms.map(limb)};
  }});
}

// The swimmers further out have rocks and kelp not far away.
const open = (p,at)=>!p.offshore || roomFor(at,1.6,2.5);

export class Paddlers {
  people = [];
  near = 0; // How near the closest one is, from 0 when they can't be heard to 1 beside the turtle,
  side = 0; // and which side they're on, from -1 on the left to 1.
  closest = Infinity;
  #seed; #soon; #left = []; #bank = null; #clock = 0; #drop = Infinity; #pieces = []; #again = 0; #lies = 0; #strewn = 0; #picker = null;

  // `soon` is 'people' or 'dropped' to try them, 'rings' for the rings that drift among them, or 'rescue' for a helping hand.
  constructor(seed=1,soon) {
    this.#seed = Math.abs(Math.round(seed));
    this.#soon = ['people','dropped','rings','rescue'].includes(soon) ? soon : '';
  }
  get trying() { return !!this.#soon; }
  get busy() { return this.closest<(this.#bank?.party ? paddling.offshore : paddling.busy); }
  due = false;
  // Somebody who's dropping something or picking it up.
  get worker() { return this.people.find(p=>p.job); }

  // Banks with people on them, or with people ready to come out when the turtle is in sight.
  get destinations() {
    // Not the party, which is in deep water and not paddling.
    return sandbanks.at.filter((bank,i)=>this.#bank===bank || !this.#left[i] && (this.#soon || this.#random(i)()<paddling.some));
  }

  #random(i) {
    const random = randomSource(1+(this.#seed*48271+i*7919)%2147483646);
    for (let n=0; n<5; n++) random();
    return random;
  }

  // Put the people there at once, for a dive that starts in sight of them.
  settle(turtle,welcome) {
    this.#look(turtle,welcome,true);
    this.#measure(turtle);
  }

  // `welcome` is false when they shouldn't come: in a first lesson, a race, a danger or another visit. `calm` is whether one can drop something.
  // `litter` is the one in litter.js. `on` hears about 'lift', 'step', 'drop' and 'pick'.
  advance(turtle,{welcome=true,calm=true,litter}={},on=()=>{}) {
    this.#look(turtle,welcome,false);
    if (!this.people.length) return;
    this.#clock += step;
    for (const p of this.people) {
      const far = away(p,turtle);
      const front = Math.cos(angle(p,turtle)-p.yaw), stop = far<paddling.yields[front>.2 ? 0 : 1];
      p.advance(stop,turtle,(event,who,foot)=>on(event,who,{x:foot.x,z:foot.z,depth:-sandHeight(foot.x,foot.z)}));
      if (!p.goal && !p.busy && !p.job && (p.rest -= step)<=0) {
        p.rest = .4;
        this.#roam(p,turtle);
      }
    }
    if (litter) {
      if (this.#strewn) this.#strew(turtle,litter);
      this.#litter(turtle,calm,litter,on);
      this.#tidy(turtle,litter,on);
    }
    this.#measure(turtle);
  }

  #measure(turtle) {
    let close = null, least = Infinity;
    for (const p of this.people) {
      const far = away(p,turtle);
      if (far<least) [close,least] = [p,far];
    }
    this.closest = least;
    this.near = clamp(1-(least-1.5)/(paddling.heard-1.5),0,1)**1.6;
    if (close) this.side = clamp(from({...turtle,depth:0},{x:close.x,z:close.z,depth:0}).side/Math.max(3,least),-1,1);
  }

  // Whether to put people on a bank that has come into sight, or take them away.
  #look(turtle,welcome,now) {
    if (this.#bank) {
      if (away(this.#bank,turtle)<=(this.#bank.gone ?? paddling.gone)) return;
      this.#bank = null;
      this.people = [];
      this.closest = Infinity;
      this.near = 0;
      this.#pieces = [];
      return;
    }
    if (!now && (this.#again -= step)>0) return;
    this.#again = .25;
    if (!this.#bank) places.forEach((bank,i)=>{
      const far = away(bank,turtle);
      if (far>(bank.gone ?? paddling.gone)) this.#left[i] = false;
      if (far>(bank.seen ?? paddling.seen) || this.#left[i] || this.#bank) return;
      // They wait for whatever else is on, until the turtle is close enough to see somebody appear out of nothing. There's one chance
      // each time it comes into sight.
      const hidden = now || far>paddling.late || this.#soon;
      if (hidden && !welcome) return;
      this.#left[i] = true;
      if (hidden) this.#fill(bank,i);
    });
  }

  #fill(bank,i) {
    const random = this.#random(i);
    if (!this.#soon && random()>paddling.some) return;
    const pick = ([least,most])=>least+Math.floor(random()*(most-least+1)), found = [], who = [...everybody], order = [];
    const many = bank.party ? 0 : pick(paddling.people), afloat = pick(bank.party ? paddling.party : paddling.swimmers);
    while (who.length) order.push(who.splice(Math.floor(random()*who.length),1)[0]);
    const [wide,deep] = sandbanks.flat;
    // On the rescue link, leave a clear swim up to a grown-up at the edge of the bank.
    const rescue = this.#soon==='rescue' && !bank.party;
    if (rescue) {
      const helper = new Paddler(folk[0],0,random);
      helper.put(bank.x+1.15,bank.z-deep,-1.32);
      helper.busy = helper.helper = true;
      found.push(helper);
    }
    const stand = order.filter(p=>!p.floats && p.name!==found[0]?.name);
    // Somebody grown up is always there with the children.
    const chosen = [stand.find(p=>!p.child),...stand.filter(p=>p.child).slice(0,Math.floor(many/3))];
    chosen.push(...stand.filter(p=>!p.child && p!==chosen[0]).slice(0,many-chosen.length));
    const put = (one,wide,deep)=>{
      const p = new Paddler(one,found.length,random);
      for (let tries=0; tries<200; tries++) {
        const x = bank.x+wide*(2*random()-1), z = bank.z+deep*(2*random()-1);
        if (rescue && Math.abs(x-bank.x)<1.35 && z<found[0].z+2) continue;
        if (!p.fits(x,z) || found.some(o=>away(o,{x,z})<paddling.apart) || !open(p,{x,z})) continue;
        p.put(x,z,random()*6.28);
        return void found.push(p);
      }
    };
    // The rest are there in case there's no room for all the children, who can only stand near the top.
    if (many) for (const one of [...chosen,...stand.filter(p=>!p.child && !chosen.includes(p))]) {
      if (found.length===many) break;
      put(one,1.6*wide,1.8*deep);
    }
    const waders = found.length, spare = order.filter(p=>!found.some(f=>f.name===p.name));
    for (const one of spare) {
      if (found.length===waders+afloat) break;
      const stroke = one.floats ? 'ring' : strokes[found.length%strokes.length];
      if (bank.party) put({...one,stroke,offshore:true},bank.wide,bank.deep);
      else put({...one,stroke},2*wide,3*deep);
    }
    this.people = found;
    this.#bank = bank;
    this.#clock = 0;
    this.#pieces = [];
    this.#picker = null;
    if (this.#soon==='rescue') return;
    const chance = random(), at = between(dropping.wait,random());
    this.#drop = this.#soon ? this.#soon==='dropped' ? dropping.soon : dropping.again[0] : chance<dropping.some ? at : Infinity;
    this.#strewn = Math.round(between(dropping[bank.party ? 'party' : 'bank'].strewn,random()));
    this.#lies = bank.party ? 0 : this.#soon==='people' || random()<dropping.lies ? Math.round(between(dropping.few,random())) : 0;
    if (this.#soon==='dropped') this.#lies = 0; // Somebody would go to pick one up before anything is dropped.
    this.random = random;
  }

  // Somewhere else to walk to, with room for the turtle to get past everybody all the way there.
  #roam(p,turtle) {
    for (let tries=0; tries<6; tries++) {
      const a = p.yaw+(2*p.random()-1)*(tries<3 ? 1.4 : 3.1), far = between(paddling.walks,p.random()), to = {x:p.x+Math.sin(a)*far,z:p.z-Math.cos(a)*far};
      if (this.#clear(p,to) && gap(p,to,turtle,turtle)>2.2) {
        p.face = undefined;
        return void (p.goal = to);
      }
    }
    // With no room to walk, they turn round a little on the spot.
    p.face = p.yaw+1.6*p.random()-.8;
    p.rest = 1+2*p.random();
  }
  #clear(p,to) {
    if (this.people[0].helper && Math.min(p.z,to.z)<this.people[0].z+2 &&
      Math.min(p.x,to.x)<this.#bank.x+1.35 && Math.max(p.x,to.x)>this.#bank.x-1.35) return false;
    return [.33,.66,1].every(t=>p.fits(p.x+(to.x-p.x)*t,p.z+(to.z-p.z)*t))
      && this.people.every(o=>o===p || gap(p,to,o,o.goal ?? o)>paddling.apart)
      && [.33,.66,1].every(t=>open(p,{x:p.x+(to.x-p.x)*t,z:p.z+(to.z-p.z)*t}));
  }

  // Somebody drops something, well ahead of the turtle and only where it can see it.
  #litter(turtle,calm,litter,on) {
    const now = this.people.find(p=>p.job?.does==='drop');
    if (now) {
      const {job} = now;
      if (!job.t && now.speed>.12) return;
      if (!job.t) job.at = this.#hand(now);
      job.t += step;
      const t = job.t/dropping.takes;
      job.arm = smooth(0,.35,t)*smooth(1,.62,t);
      if (!job.done && t>=.5) {
        job.done = true;
        const at = {x:job.at[0],z:job.at[2]};
        const piece = calm && away(turtle,at)>dropping.late && (litter.drop(job.kind,at) ?? litter.drop('cup',at));
        if (piece) {
          on('drop',now,{...at,depth:0});
          this.#mine(piece,this.#later());
        }
      }
      if (t>=1) {
        now.job = null;
        now.busy = false;
      }
      return;
    }
    if (!calm || this.#clock<this.#drop || litter.snag || this.#pieces.length>=dropping.most || this.closest>dropping.from[1]) return;
    const [least,most] = dropping.from, found = this.people.filter(p=>{
      const [x,,z] = this.#hand(p), {ahead,away:far} = from({...turtle,depth:0},{x,z,depth:0});
      return !p.floats && !p.holds && !p.job && far>least && far<most && ahead>dropping.ahead*far && litter.apart({x,z});
    });
    if (!found.length) return;
    // Whoever is most nearly straight ahead, so that it's in view on a tall screen too.
    const aside = p=>Math.abs(turned(angle(turtle,p)-turtle.heading)), [p] = found.sort((a,b)=>aside(a)-aside(b));
    this.#drop = this.#clock+between(dropping.again,this.random());
    p.goal = null;
    p.busy = true;
    p.hand = 1;
    p.job = {does:'drop',t:0,arm:0,at:this.#hand(p),kind:litter.any(dropping.catches,this.random)};
  }

  #mine(piece,pick) {
    piece.pick = pick; // When somebody goes to pick it up.
    this.#pieces.push(piece);
  }
  #later() { return this.#soon || this.random()<dropping.picks ? this.#clock+between(dropping.after,this.random()) : Infinity; }
  // What has drifted out to the edge of the bank, where the water is deeper. It's there before the turtle can see it.
  #strew(turtle,litter) {
    const bank = this.#bank, {random} = this, {edge,deep:[least,most]} = dropping[bank.party ? 'party' : 'bank'], {high,low} = dropping;
    const left = {bag:dropping.offshore,rings:dropping.offshore};
    if (!bank.party && !this.#soon && random()<dropping.approach) {
      // Beside a grown-up facing across the bank, far enough out for them to see a turtle in trouble.
      const adult = this.people.find(p=>!p.floats && !p.child && !p.holds && p.z<bank.z-.7*sandbanks.flat[1] && Math.abs(Math.sin(p.yaw))>.75);
      if (adult) {
        const at = {x:adult.x+1.15*Math.sign(Math.sin(adult.yaw)),z:adult.z-7.5,depth:1.45};
        if (away(at,turtle)>=dropping.from[0] && litter.apart(at) && at.depth<=deepest(at) && litter.lay('bag',at)) this.#strewn--;
      }
    }
    for (let tries=0; tries<1100 && this.#strewn; tries++) {
      const a = 2*Math.PI*random(), far = between(edge,random()), at = {x:bank.x+1.4*far*Math.sin(a),z:bank.z-far*Math.cos(a)}, deep = waterAt(at.x,at.z);
      if (deep<least || deep>most || away(at,turtle)<dropping.from[0] || !litter.apart(at) || bank.party && !roomFor(at,.8)) continue;
      const depth = between([high,Math.max(high,Math.min(low,deep-.9))],random());
      if (depth>deepest(at)) continue;
      let kind = litter.any(dropping.strews,random);
      if (bank.party && kind in left && left[kind]--<=0) kind = litter.any(0,random);
      if (litter.lay(kind,{...at,depth})) this.#strewn--;
    }
    this.#strewn = 0;
  }

  // Where a hand is when it's held out over the water.
  #hand(p) {
    const sin = Math.sin(p.yaw), cos = Math.cos(p.yaw), out = dropping.arm*p.size;
    return [p.x+sin*out+cos*.3*out,-.02,p.z-cos*out+sin*.3*out];
  }

  // A piece that was there before the turtle came, a step or two from somebody who's about to see it.
  #lie(litter) {
    const near = this.people.filter(p=>!p.floats && !p.holds && !p.job).sort(()=>this.random()-.5);
    for (const p of near) for (let i=0; i<8; i++) {
      const a = p.yaw+(i%2 ? -1 : 1)*.5*i, far = .72*p.size+.5, x = p.x+far*Math.sin(a), z = p.z-far*Math.cos(a);
      if (!p.fits(x,z) || this.people.some(o=>away(o,{x,z})<1) || !litter.apart({x,z})) continue;
      const piece = litter.drop(litter.any(0,this.random),{x,z});
      if (!piece) return;
      Object.assign(piece,{depth:piece.falls,falls:undefined,lies:true,east:0,south:0});
      this.#mine(piece,this.#pieces.length ? this.#later() : 0);
      this.#picker ??= p;
      return;
    }
  }

  // Somebody goes and picks it up.
  #tidy(turtle,litter,on) {
    this.#pieces = this.#pieces.filter(p=>!p.spent && litter.pieces.includes(p));
    const now = this.people.find(p=>p.job?.does==='pick');
    if (now) {
      const {job} = now, {piece} = job;
      if (!job.held && !this.#pieces.includes(piece)) return this.#free(now);
      if (job.held) {
        // Up out of the water with it.
        job.t += step;
        const t = clamp(job.t/dropping.lifts,0,1), go = smooth(0,1,t);
        job.at = job.from.map((n,k)=>n+(job.top[k]-n)*go);
        now.reach = 1-smooth(0,.7,t);
        Object.assign(piece.at,{x:job.at[0],z:job.at[2],depth:-job.at[1]});
        if (t===1) {
          litter.gone(piece);
          this.#free(now);
        }
        return;
      }
      const reach = .72*now.size, far = away(now,piece.at);
      if (far<reach+.22 && now.speed<.2) {
        now.goal = null;
        now.busy = true;
        now.face = angle(now,piece.at)-.35;
        job.t += step/dropping.reaches;
        job.at = [piece.at.x,-piece.at.depth+.12,piece.at.z];
        job.arm = smooth(0,1,job.t);
        now.reach = job.arm;
        if (job.t>=1) {
          litter.take(piece);
          const sin = Math.sin(now.yaw), cos = Math.cos(now.yaw), out = .5*now.size;
          Object.assign(job,{held:true,t:0,from:[...job.at],top:[now.x+sin*out,.75,now.z-cos*out]});
          on('pick',now,{x:piece.at.x,z:piece.at.z,depth:piece.at.depth});
        }
      } else if ((job.wait -= step)<=0) this.#free(now); // Something's in the way, so they leave it.
      else {
        const way = angle(piece.at,now);
        now.busy = false;
        now.goal = {x:piece.at.x+.7*Math.sin(way)*reach,z:piece.at.z-.7*Math.cos(way)*reach};
      }
      return;
    }
    if (this.#lies && this.closest<dropping.starts) for (; this.#lies; this.#lies--) this.#lie(litter);
    // Not while the turtle is right beside it.
    for (const piece of this.#pieces) if (this.#clock>=piece.pick && away(piece.at,turtle)>=3 && piece.falls===undefined) {
      if (this.#picker && this.closest>dropping.sees) return;
      piece.pick = this.#clock+1;
      const reach = p=>{ const way = angle(piece.at,p); return {x:piece.at.x+Math.sin(way)*.72*p.size,z:piece.at.z-Math.cos(way)*.72*p.size}; };
      const deep = p=>{ const to = reach(p); return waterAt(to.x,to.z)<.8*p.high; };
      const [p] = this.#picker ? [this.#picker] : this.people.filter(p=>!p.job && !p.floats && !p.holds && away(p,piece.at)<dropping.far && deep(p)
        && this.people.every(o=>o===p || gap(p,reach(p),o,o)>1.7)).sort((a,b)=>away(a,piece.at)-away(b,piece.at));
      this.#picker = null;
      if (!p || p.job) continue;
      return void (p.job = {does:'pick',piece,t:0,arm:0,at:[piece.at.x,-piece.at.depth,piece.at.z],wait:14});
    }
  }
  #free(p) {
    Object.assign(p,{job:null,busy:false,reach:0,face:undefined,goal:null,rest:1});
  }

  // Everybody near enough to push the turtle aside.
  touching(turtle,reached=3) { return this.people.filter(p=>away(p,turtle)<reached).map(p=>p.parts()); }
}
