import { reach } from '../turtle/catching.js';
import { randomSource } from '../sea/outcrops.js';
import { between, near, smooth, turned } from '../sea/sand.js';
import { clamp, step, verticalRate } from '../turtle/swim.js';
import { stroking, swimming } from '../life/turtles.js';
import { swept } from '../sound/ride-music.js';
import { level, Way } from './way.js';
import { stayFor } from '../screen/reading.js';

// The great current: a river of fast water through the open sea. It's a roller coaster: a turtle that swims into it is swept along, down and up,
// banks round its bends and is swung right round its middle in the corkscrews. It can swim out of any side of it. It's always in the same place. Nothing here draws. Every value about it is here. Distances
// are in metres and times in seconds.
export const river = {
  // Its way, as points 16 m apart: [x, z, which way it goes]. It starts near the way out from the beach, goes round through the deep, and
  // ends near the kelp forest, about 90 m from the shallows. The tests check that there's open water all round it.
  points:[[65.8,-112,.777],[77.2,-123.2,.82],[89.3,-133.7,.891],[102.1,-143.3,.956],[115.3,-152.3,.978],[128.6,-161.3,.975],[141.4,-170.8,.886],
    [154.8,-179.5,1.092],[165.5,-190.6,.313],[167.6,-206.5,.151],[175.5,-219.8,.897],[187,-230.8,.605],[196.5,-243.7,.669],[207,-255.8,.754],
    [218.4,-267,.833],[230.6,-277.3,.914],[243.5,-286.8,.933],[256.2,-296.6,.886],[268.1,-307.2,.814],[279.8,-318.1,.835],[292,-328.4,.908],
    [305.2,-337.6,1.024],[319.4,-344.9,1.167],[334.9,-347.9,1.585],[350.9,-347.4,1.512],[366.5,-350.8,1.283],[382.2,-353.6,1.58],[397.3,-349,2.151],
    [409,-338.2,2.384],[420.4,-327,2.388],[430.2,-314.3,2.587],[437.2,-300,2.788],[441.2,-284.5,2.986],[442.1,-268.6,3.186],[439.9,-252.7,3.361],
    [435.2,-237.5,3.525],[428,-223.2,3.686],[418.7,-210.2,3.856],[405,-202.3,4.357],[392.2,-193.3,3.76],[383.4,-179.9,3.852],[369.5,-173,4.665],
    [353.5,-173.3,4.593],[338.3,-168.5,4.338],[323.8,-161.8,4.215]],
  every:16,
  long:704, // How far it goes.
  // How deep its middle is at places along it: [how far along, how deep]. It drops three times, and dips in the bends.
  dips:[[0,7.6],[30,7.6],[72,17],[112,8.8],[144,11],[174,8.8],[256,8.8],[290,7.6],[298,7.6],[342,18],[388,9],[424,12],[456,8.8],[536,8.8],[552,8],[588,15.5],[626,8.8],[704,7.6]],
  screws:[[96,164],[176,256],[360,428],[458,538],[598,678]], // Where the corkscrews are.
  wide:7, // From the middle to the side, all the way round. The top of it is just under the top of the water, so a breath is always outside it.
  room:12, deep:27 // The clear water round its middle, to each side and down.
};
export const carrying = {
  water:13.4, own:3.6, // How fast the water carries the turtle, and how fast the turtle swims in it.
  falls:5, // How much faster it goes for each metre it drops in a metre along, and slower for each that it climbs.
  start:.9, resume:1.6, gently:.35, // How long it takes to reach full speed, also after a pause, and the share it has at once then.
  slows:14, // It slows down over this much of its end,
  end:.75, // to this share, and then throws the turtle out.
  after:.8, flings:6, // How long the push of it lasts once the turtle is out, and how fast it throws the turtle away from its side.
  inside:.6, // The turtle has to come this far in through the side to be taken,
  rests:1, // and at least this long after leaving.
  turns:1.7, // The most it turns the turtle to face along it, in radians a second,
  straightens:.6, // or about this long for a small turn, while the player isn't steering.
  most:.95, // The turtle can face this far across it, in radians, which is enough to swim out.
  agile:1.3, // How much more sharply it turns.
  // The turtle hangs this far below the middle, and further from it in a corkscrew. It swings up the outer side of a bend, by `banks` for each
  // radian in a metre, and at most this far round. It goes back to its place in about `settles` seconds. Steering calms all of that, so the way
  // out is always straight, and none of it pushes a climbing turtle down. The shell goes on rolling.
  hangs:1.8, swings:3.3, banks:24, over:.9, settles:1.1, steered:.8,
  lightly:[.25,.55], // Steering less than the first of these doesn't calm it, because a tilted phone is hardly ever quite level.
  lifts:.2, // Nor does pointing up by less than this, unless oxygen is low. Any more is a climb for air.
  catches:4, // The most the shell turns in radians a second as it catches up, such as after a breath.
  leans:.18, // About how long the turtle takes to roll with it.
  tips:.5, // How much of a drop or a climb the view and the turtle tip with.
  gentler:.4, // How much of each dip is left with reduced motion. There are no corkscrews then.
  shares:2 // Oxygen goes down once in this many steps, because the turtle hardly has to swim. It takes no energy at all.
};
export const beside = {
  // Everything else keeps away while the turtle is this near its side, and for this long after it lets go.
  quiet:30, after:8,
  seen:22, // The words come when the turtle is this near it.
  hears:42, // The rushing water can be heard from here.
  look:.25, // How often it's looked for from far off,
  far:75 // and how near counts as near enough to have fish and turtles in it.
};
export const riders = {
  turtles:3, few:2, shoals:3, fish:5, // How many there are, and how many turtles for a slower phone.
  // How far ahead of a turtle that's riding too they stay. The fish go more slowly than it does, so it catches up with one shoal after another.
  ahead:[7,12.5,19], drifts:2, slower:2.2,
  rolls:21, // How long one takes to go round the middle by itself.
  flows:12, // How fast they go by for a turtle outside it.
  out:[3.1,5], swims:[1.4,3.6], // How far from the middle the turtles and the fish are.
  hidden:46, // Out of sight.
  behind:9, // A shoal that's this far behind goes back to the front.
  clear:2.3, // They keep this far from the player's turtle.
  grows:1 // How long one takes to fade in or out, at the ends of the current.
};
const seen = 'A great big current!\nSwim in for a ride', on = 'Whoosh! Swim out\nwhenever you like';
export const words = {seen, on, read:stayFor([seen,on],3)};

const dips = share=>river.dips.map(([at,deep])=>[at,0,level+(deep-level)*share]);
export const way = new Way(river.points,dips(1),river.every), calmer = new Way(river.points,dips(carrying.gentler),river.every);
// How far it banks, every 4 m along it. The bends are smoothed, so that nothing about the ride is sudden.
let banked = Array.from({length:river.long/4+1},(_,i)=>turned(way.at(i*4+10).yaw-way.at(i*4-10).yaw)/20*carrying.banks);
for (let i=0; i<3; i++) banked = banked.map((b,i)=>.25*(banked[i-1] ?? b)+.5*b+.25*(banked[i+1] ?? b));
// How far round the middle it has swung the turtle `s` along, in radians to the right, and how much of a corkscrew it's in.
function swung(s) {
  let round = 0, much = 0;
  for (const [from,to] of river.screws) {
    const t = clamp((s-from)/(to-from),0,1);
    round += 2*Math.PI*smooth(0,1,t);
    much = Math.max(much,smooth(0,.2,t)*smooth(1,.8,t));
  }
  const at = clamp(s/4,0,banked.length-1.001), i = Math.floor(at);
  return [round+clamp(between([banked[i],banked[i+1]],at-i),-carrying.over,carrying.over),much];
}
const marks = Array.from({length:Math.ceil(river.long/8)+1},(_,i)=>{ const s = Math.min(river.long,i*8); return {s,...way.at(s)}; });
function nearest(x,z) {
  let best = marks[0], least = Infinity;
  for (const m of marks) {
    const d = Math.hypot(m.x-x,m.z-z);
    if (d<least) [best,least] = [m,d];
  }
  return [best,least];
}
// How far a point is from the middle of it, as seen from above.
export const toCurrent = (x,z)=>nearest(x,z)[1];
// In front of its side and facing it, a little way along, for trying it.
export function startBeside(far=24,along=28) {
  const {x,z,yaw} = way.at(along), {x:fromX,z:fromZ} = way.point(along-14,-far-river.wide,0);
  const heading = Math.atan2(x-fromX,fromZ-z);
  return {x:fromX,z:fromZ,heading,yaw:heading,depth:5};
}

export class Current {
  on = false; // Whether it's carrying the turtle.
  words = '';
  rush = 0; // How much of its speed there is, from 0 to 1.
  much = 1; // How strongly it flows. It's faint while something else is going on, and then it doesn't take the turtle.
  gap = Infinity; // How far the turtle is from its side. It's less than nothing inside it.
  side = 0; // Which side of the turtle it's on, from -1 on the left to 1 on the right.
  inside = 0; // 1 in it and 0 outside, with a moment in between.
  lean = 0; // How far the turtle rolls with it, in radians to the left.
  #angle; // Where the shell is rolling to.
  tips = 0; // How steeply it goes down, for the view.
  way = way;
  burst = null; // Where the turtle has just broken through the side: how far along, how far round, how long ago and whether it's on the way in.
  s = 0; // How far along it the nearest part is.
  fish = [];
  turtles = [];
  #random; #look = 0; #age = 0; #resumed = Infinity; #left = Infinity; #push = 0; #own = 0; #out = 0; #told = {}; #telling = 0; #saying = ''; #count = 0; #steps = 0; #shoals = [];

  constructor(seed=1) {
    this.#random = randomSource(1+Math.abs(Math.round(seed)*52361%2147483646));
    for (let i=0; i<5; i++) this.#random();
  }

  // While this is true, nothing else starts.
  get busy() { return this.on || this.gap<beside.quiet || this.#left<beside.after; }
  // Whether this step takes no oxygen.
  get spares() { return this.on && this.#steps%carrying.shares>0; }
  // Which way the water goes here, for the streaks that rush past.
  get flows() {
    const {yaw} = way.at(this.s);
    return [Math.sin(yaw),-this.tips/carrying.tips,-Math.cos(yaw)];
  }
  // How long this ride has been going, for its music, and which piece that is. It's made ready while the turtle is near.
  get since() { return this.on ? this.#age : -1; }
  get number() { return this.on || this.gap<beside.quiet ? swept : 0; }
  get agility() { return this.on ? carrying.agile : 1; }
  // How loud it is, from 0 to 1.
  get near() { return this.on ? 1 : .75*this.much*smooth(beside.hears,0,this.gap)**1.6; }

  // The turtle's own speed in the water, from what its energy gives it.
  speed(normal) {
    if (this.on) return this.#own = near(this.#own || normal,carrying.own,step,.25);
    if (!this.#own) return normal;
    this.#own = near(this.#own,normal,step,.15);
    return Math.abs(this.#own-normal)<.02 ? (this.#own = 0,normal) : this.#own;
  }
  // The dive has just carried on after a pause, so the water builds up again.
  again() { if (this.on) this.#resumed = 0; }

  // Call it after the turtle has swum its own step. `open` is false while something else is going on. `across` and `down` are what the player
  // is doing, and `warned` is for low oxygen. `still` is for reduced motion. `on` hears 'in', 'out' and 'end', with whether it's a big
  // splash, and 'fish' with the ones caught.
  advance(turtle,{open=true,across=0,down=0,warned=false,still=false,few=false,hand=false,time=0},on=()=>{}) {
    this.#steps++;
    this.#left += step;
    if (this.burst) this.burst.age += step;
    this.much = near(this.much,this.on || open ? 1 : .3,step,.8);
    const previous = this.way;
    this.way = still ? calmer : way;
    if (this.#push>0) this.#release(turtle);
    if (!this.on && (this.#look -= step)<=0) {
      const [mark,far] = nearest(turtle.x,turtle.z);
      if (far>beside.far) {
        this.#look = beside.look;
        this.gap = far-river.wide;
        this.side = 0;
        if (this.turtles.length) this.fish = this.turtles = this.#shoals = [];
      } else if (Math.abs(mark.s-this.s)>24) this.s = mark.s;
    }
    if (this.on || this.#look<=0) {
      const at = way.find(turtle,this.s);
      if (this.on) this.#carry(turtle,at,{across,down,warned,still},on,previous);
      else this.#beside(turtle,at,open,still,on);
      this.#company(turtle,few,still);
      this.#eat(turtle,hand,time,on);
    }
    this.rush = near(this.rush,this.on ? this.#flow() : 0,step,.4);
    this.inside = near(this.inside,Number(this.on),step,.4);
    if (!this.on) {
      this.#roll(0);
      this.tips = near(this.tips,0,step,.3);
    }
    this.#tell(open);
  }

  // How fast the water is here, as a share of its full speed.
  #flow() {
    return smooth(0,carrying.start,this.#age)*between([carrying.gently,1],smooth(0,carrying.resume,this.#resumed))
      *between([carrying.end,1],smooth(river.long,river.long-carrying.slows,this.s));
  }

  // Outside it: whether the turtle comes in through the side, or at the start.
  #beside(turtle,at,open,still,on) {
    const s = clamp(at.s,0,river.long), over = at.s-s, down = turtle.depth-this.way.level(s), here = way.at(s);
    this.s = s;
    this.gap = Math.hypot(Math.max(0,Math.hypot(at.x,down)-river.wide),over);
    if (Math.hypot(at.x,down)<river.wide && !over) this.gap = Math.hypot(at.x,down)-river.wide;
    const dx = here.x-turtle.x, dz = here.z-turtle.z;
    this.side = clamp((dx*Math.cos(turtle.heading)+dz*Math.sin(turtle.heading))/8,-1,1);
    if (!open || this.gap>-carrying.inside || this.#left<carrying.rests || s>river.long-carrying.slows) return;
    this.on = true;
    this.#age = 0;
    this.#angle = null;
    this.#resumed = Infinity;
    this.#own = turtle.speed;
    this.#push = 0;
    this.#break(at.x,down,true,!still);
    on('in',!still);
  }

  #carry(turtle,at,{across,down,warned,still},on,previous) {
    const {x} = at, here = way.at(this.s), c = carrying;
    this.#age += step;
    this.#resumed += step;
    const deep = this.way, much = this.#flow(), slope = (deep.level(this.s+2)-deep.level(this.s-2))/4, s = at.s+(c.water+c.falls*slope)*much*step;
    // It turns the turtle to face along it, and round its bends.
    turtle.heading += turned(way.at(s).yaw-here.yaw);
    const off = turned(turtle.heading-way.at(s).yaw), over = Math.abs(off)-c.most, most = c.turns*step;
    turtle.heading -= clamp(over>0 ? Math.sign(off)*over : off*(1-Math.exp(-step*(1-Math.min(1,Math.abs(across)))/c.straightens)),-most,most);
    // It swings the turtle round its middle.
    const steers = smooth(...c.lightly,Math.max(Math.abs(across),Math.abs(down))), was = previous.level(this.s), calm = still || warned;
    const least = warned ? 0 : c.lifts, climbs = down<-least || turtle.push<-least*verticalRate(turtle.depth,-1);
    const [from] = swung(this.s), [round,screw] = swung(s), y = turtle.depth-was, turn = calm ? 0 : (round-from)*(1-c.steered*steers);
    const goes = calm ? 0 : (1-steers)*(1-Math.exp(-step/c.settles))*smooth(0,1.2,this.#age), hangs = between([c.hangs,c.swings],screw);
    const swing = x*Math.cos(turn)-y*Math.sin(turn), rises = x*Math.sin(turn)+y*Math.cos(turn);
    const dx = swing+(-hangs*Math.sin(round)-swing)*goes, sinks = rises+(hangs*Math.cos(round)-rises)*goes, dy = climbs ? Math.min(y,sinks) : sinks;
    // The shell rolls however the player steers, because only its path has to be straight. It's upright when oxygen is low.
    if (calm) this.#angle = 0;
    else {
      this.#angle ??= this.lean;
      const target = -turned(round), change = turned(target-this.#angle), limit = c.catches*step;
      this.#angle = Math.abs(change)<=limit ? target : turned(this.#angle+Math.sign(change)*limit);
    }
    this.#roll(this.#angle);
    this.tips = near(this.tips,still ? 0 : c.tips*slope*much,step,.25);
    turtle.pitch -= (1-Math.exp(-8*step))*this.tips*(climbs ? 0 : 1.4);
    // It never takes a turtle further down that's on its way up, or that's low on oxygen.
    // Keep the same offset from the middle when reduced motion changes the depth of the ride.
    const falls = deep.level(s)-was;
    this.s = s;
    turtle.depth = Math.max(0,was+(climbs || warned ? Math.min(0,falls) : falls)+dy);
    const p = way.point(s,dx,0);
    turtle.x = p.x;
    turtle.z = p.z;
    const below = turtle.depth-deep.level(s);
    this.gap = Math.hypot(dx,below)-river.wide;
    this.side = 0;
    if (this.gap<=0 && s<river.long) return;
    this.on = false;
    this.#left = 0;
    this.#push = much;
    this.#out = s<river.long ? dx/Math.max(1,Math.hypot(dx,below)) : 0;
    this.#break(dx,below,false,!still);
    on(s<river.long ? 'out' : 'end',!still);
  }

  #break(x,down,into,strong) { this.burst = {s:this.s,x,down,side:Math.hypot(x,down)>river.wide-1.5,into,strong,age:0,id:(this.burst?.id ?? 0)+1}; }

  // The shorter way round to a new lean.
  #roll(to) { this.lean = turned(this.lean+turned(to-this.lean)*(1-Math.exp(-step/carrying.leans))); }

  // What's left of the push just after the turtle comes out. It's thrown on along the current and away from its side.
  #release(turtle) {
    const {yaw} = way.at(this.s), left = this.#push*Math.max(0,1-this.#left/carrying.after)**2*step, far = carrying.water*left, aside = carrying.flings*this.#out*left;
    turtle.x += Math.sin(yaw)*far+Math.cos(yaw)*aside;
    turtle.z += Math.sin(yaw)*aside-Math.cos(yaw)*far;
    if (this.#left>=carrying.after) this.#push = 0;
  }

  // The words come once in each dive, when it's first near and when the turtle is first in it.
  #tell(open) {
    const now = this.on ? 'on' : open && this.gap<beside.seen ? 'seen' : '';
    if (now && !this.#told[now]) {
      this.#told[now] = this.#told.seen = true;
      this.#saying = now;
      this.#telling = words.read;
    }
    this.#telling = Math.max(0,this.#telling-step);
    this.words = this.#telling && (this.#saying==='on' ? this.on : now==='seen') ? words[this.#saying] : '';
  }

  // Other turtles and little shoals of fish that ride it.
  #company(turtle,few,still) {
    const random = this.#random, r = riders;
    if (!this.turtles.length) {
      const spot = (i,many)=>clamp(this.s-r.hidden+2*r.hidden*(i+random())/many,3,river.long-3);
      this.turtles = Array.from({length:few ? r.few : r.turtles},(_,i)=>{
        const s = spot(i,r.turtles), p = way.point(s,0,this.way.level(s));
        return {...swimming(i+1,random,p,way.at(s).yaw,3.4),s,rate:r.flows,ahead:r.ahead[i],angle:random()*6.283,out:between(r.out,random()),shown:0,start:6.283*random()};
      });
      for (const m of this.turtles) m.size = m.scale;
      this.#shoals = Array.from({length:r.shoals},(_,i)=>this.#shoal(spot(i,r.shoals)));
    }
    const mine = this.on ? carrying.water*this.#flow()+carrying.own : 0, me = {x:0,y:turtle.depth-this.way.level(this.s)};
    if (this.on) me.x = way.find(turtle,this.s).x;
    for (const m of [...this.turtles,...this.#shoals]) {
      const isTurtle = !m.fish, off = m.s-this.s;
      let rate = r.flows;
      if (this.on) rate = isTurtle ? clamp(mine+.4*(m.ahead+r.drifts*Math.sin(m.start+.35*this.#age)-off),.45*mine,mine+4) : Math.max(2,mine-r.slower);
      m.rate = near(m.rate,rate,step,.6);
      const before = swung(m.s)[0];
      m.s += m.rate*step;
      const [round] = swung(m.s);
      if (!still) m.angle += 2*Math.PI/r.rolls*step+round-before;
      // Once it's out of sight, or has gone past, it comes back somewhere else that's out of sight.
      const away = m.s-this.s, gone = this.on && !isTurtle ? away<-r.behind : Math.abs(away)>r.hidden+4 || m.s>river.long;
      if (gone) m.fading = true;
      m.shown = clamp(m.shown+(m.fading ? -1 : 1)*step/r.grows,0,1);
      if (m.fading && !m.shown) {
        const to = this.on ? this.s+r.hidden : this.s-r.hidden;
        m.fading = false;
        m.s = clamp(to,2,river.long-2);
        if (this.on && to>river.long-20) m.fading = true;
        else if (!isTurtle) {
          this.#shoals[this.#shoals.indexOf(m)] = this.#shoal(m.s);
          continue;
        }
      }
      let x = m.out*Math.cos(m.angle), y = m.out*Math.sin(m.angle);
      if (this.on && isTurtle) {
        // It makes way for the player's turtle.
        const close = Math.hypot(x-me.x,y-me.y), room = r.clear*smooth(4.5,2.5,Math.abs(m.s-this.s));
        if (close<room) {
          const way = close>.05 ? [(x-me.x)/close,(y-me.y)/close] : [1,0];
          x = me.x+way[0]*room;
          y = me.y+way[1]*room;
        }
      }
      m.dx = near(m.dx ?? x,x,step,.25);
      m.dy = near(m.dy ?? y,y,step,.25);
      const p = way.point(m.s,m.dx,0), depth = Math.max(.7,this.way.level(m.s)+m.dy);
      if (isTurtle) {
        // It's mostly the water that moves it, so its strokes are slow.
        const {yaw} = way.at(m.s), speed = 2.6;
        m.sink = clamp((depth-m.depth)/step,-1,1);
        Object.assign(m,{x:p.x,z:p.z,depth,vx:Math.sin(yaw)*speed,vz:-Math.cos(yaw)*speed,scale:m.size*smooth(0,1,m.shown),roll:still ? 0 : -turned(round)});
        stroking(m,step);
        m.distance = Math.hypot(m.x-turtle.x,m.z-turtle.z,m.depth-turtle.depth);
      } else {
        Object.assign(m,{x:p.x,z:p.z,depth,yaw:way.at(m.s).yaw});
        for (const f of m.fish) Object.assign(f,{x:p.x,z:p.z,depth});
      }
    }
    this.fish = this.#shoals.flatMap(g=>g.fish);
  }

  #shoal(s) {
    const random = this.#random, id = this.#count++, shoal = {s,rate:riders.flows,angle:random()*6.283,out:between(riders.swims,random()),shown:0,x:0,z:0,depth:level,yaw:0};
    shoal.fish = Array.from({length:riders.fish},(_,i)=>{
      const phase = i*1.7+id, along = (i-2)*.8, across = 1.1*Math.sin(i*2.4), up = .8*Math.cos(i*2.4);
      return {id:'gift/current/'+id+'/'+i,phase,startled:-Infinity,x:0,z:0,depth:level,at:time=>{
        const {x,z,depth,yaw,shown} = shoal, sin = Math.sin(yaw), cos = Math.cos(yaw), side = across+.12*Math.sin(time*1.7+phase);
        return {x:x+sin*along+cos*side,y:-depth-up+.1*Math.sin(time*2.1+phase),z:z-cos*along+sin*side,yaw:Math.PI-yaw-.5+.12*Math.sin(time*2+phase),size:1.15*smooth(0,1,shown)};
      }};
    });
    return shoal;
  }

  #eat(turtle,hand,time,on) {
    const eaten = [];
    for (const g of this.#shoals) for (const f of g.fish) {
      if (g.shown<.6 || Math.abs(g.s-this.s)>5) continue;
      const p = f.at(time);
      if (Math.hypot(p.x-turtle.x,p.y+turtle.depth,p.z-turtle.z)<=reach+(hand ? .3 : 0)) eaten.push({f,...p});
    }
    if (!eaten.length) return;
    for (const g of this.#shoals) g.fish = g.fish.filter(f=>!eaten.some(e=>e.f===f));
    this.fish = this.#shoals.flatMap(g=>g.fish);
    on('fish',eaten);
  }
}
