import { Rescue } from './rescue.js';
import { stayFor } from '../screen/reading.js';
import { shell } from '../life/encounters.js';
import { randomSource } from '../sea/outcrops.js';
import { toCurrent } from '../rides/current.js';
import { between, sandDepth } from '../sea/sand.js';
import { afloat } from '../sea/surge.js';
import { clamp, clearLine, clearOfRock, deepest, from, near, roomFor, step } from '../turtle/swim.js';

// Humans' rubbish, drifting in the sea. Most of it is near people, and that's the only place for the rings from a pack of drinks. It takes
// some oxygen, a bag or the rings can catch the neck or a flipper, but it never ends a dive by itself. Every value about it is here. Distances are in metres and times in seconds.
export const words = {
  warning:'Watch out! Litter!',
  bumped:'Bump! Litter took\nsome oxygen',
  brushed:'Bump! That’s litter'
};
// The kinds that catch the turtle, and the rest, with how common each is.
export const catchers = ['bag','rings'];
const common = {bottle:3, wrapper:2, can:2, straw:2, cup:2, shoe:1};
export const littering = {
  // How often. Most dives have a few pieces out in the open sea, besides what's near people.
  none:.1, // The share of dives with none at all.
  first:[25,60], // How far into a dive the first one comes,
  apart:[35,75], // how long after one the next comes,
  most:5, // and no more than this many in one dive.
  catches:.25, // The chance that each one is a bag.
  rings:.5, // Of what can catch the turtle near people, the share that's rings and not a bag.
  each:{bag:5, rings:5}, // How many there can be in one dive.
  soon:.5, again:6, // The first one and the next when trying it,
  later:14, // or the next after this long when one has caught the turtle, once the box about it has gone.
  aside:1.6, // A turtle this far to the side of one that's being tried has steered clear of it.
  nearby:16, // One that's being tried starts this near, dead ahead and at the turtle's depth, so it's swum into.
  retry:.5, // The wait to look for room again.
  // What it costs.
  cost:{cup:6, shoe:6, bottle:6, can:6, wrapper:5, straw:4}, // Seconds of oxygen, once for each piece,
  least:6, // and never below this.
  air:20, // The least oxygen for one to come.
  // A bag or some rings only come with plenty of oxygen, and only catch a turtle that still has enough to get up
  // from anywhere with it draining faster. Each pair is [for any of them, for a player's first].
  comesAir:{bag:[50,75], rings:[50,75]}, snagAir:{bag:[36,60], rings:[36,60]},
  drains:{bag:2, rings:2}, // How many times as much again they use.
  spares:{bag:15, rings:15}, // With this much oxygen left they use no more than usual.
  neck:.45, // Bags and rings that the turtle meets this nearly head on go over its neck. Any others catch a flipper.
  // The turtle struggles for this long at least, even at the top of the water, so what has happened can be seen. It uses no oxygen there.
  holds:4,
  rests:25, // After getting free, nothing else catches it for this long.
  bagDepth:[1.2,20], // From the depth a turtle cruises at near the surface, so it isn't passed over.
  bagWaits:100, // How long they wait for enough oxygen, before something else comes instead.
  // Where it is.
  range:30, // It starts this far ahead, which the haze mostly hides,
  side:1.2, level:.7, // and this far to a side and above or below, at most.
  drift:.14, // How fast it drifts.
  far:48, past:10, // It has gone once it's this far away, or this far behind.
  clears:7, // Pieces this near make room for the turtle when one of them catches it.
  lies:74, // One that lies near people stays until it's this far away.
  busy:16, besides:4, // While one is this near, no race, visit or other animal starts. The second is for one that lies near people.
  room:2.6, // Pieces near people are this far apart, so there's a way between them.
  radius:{cup:.2, shoe:.24, bottle:.22, can:.18, wrapper:.22, straw:.16, bag:.6, rings:.5},
  sinks:.7, settles:[3,6], // A piece that's dropped falls this fast, to this depth.
  // The warning.
  sight:12, path:1.8, // One this near and this close to the way ahead is warned about,
  above:16, // or one that's still falling, this near.
  says:stayFor([words.bumped,words.brushed],2.6), // How long the words after a bump stay.
  quiet:9 // Among a lot of litter the sign points at each piece, and the words only come again after this long without them.
};
// How the turtle fights to get free. It only changes how the turtle is drawn, so it still goes where it's steered.
export const struggle = {
  thrash:1.3, // It thrashes about for this long,
  turns:.45, looks:1.9, // then turns round to look at the player, which takes this long, and stays like that.
  again:3.2, // It thrashes this long before it looks round again.
  calmer:.3 // How much it still thrashes while it looks.
};
// What drifts near a pair of divers.
export const around = {
  some:.75, // The share of pairs with any.
  pieces:[1,3],
  catches:.35, // The chance that each one can catch the turtle.
  from:[3.5,8], // How far from the divers it is, on the side away from the rock,
  hidden:24, // and never nearer to the turtle than this, so it isn't seen to appear.
  stream:9, // It's this far from the great current, which would sweep the turtle past it.
  most:120, // No more is added once there's this much about.
  look:1 // How often it looks for divers.
};

export class Litter {
  pieces = [];
  rescue = new Rescue();
  snag = null; // What has caught the turtle: the `piece`, whether it's `round` the 'neck' or a 'flipper', on which `side`, and how long it's been there.
  // How much of a flipper's sweep it takes away, how much the turtle shakes its head to get it off, how much the whole body thrashes, and how
  // far round it has turned to look at the player. All are from 0 to 1.
  flipper = {side:1, hold:0, neck:0, fight:0, look:0};
  words = '';
  lost = 0; // How much oxygen the last bump took, while that's shown.
  target = null; // The piece to point at.
  #random; #clock = 0; #look = 0; #at; #since = 0; #ready = false; #left; #had = {bag:0,rings:0}; #soon; #said = 0; #fits = {}; #met = {}; #kind = ''; #count = 0; #rests = 0; #pairs = new Set(); #pairing = 0; #told = 0;

  // `soon` is 'litter' to try all but the ones that catch the turtle, or one kind.
  constructor(seed=1,soon) {
    this.#random = randomSource(1+Math.abs(Math.round(seed)*30269%2147483646));
    for (let i=0; i<5; i++) this.#random();
    this.#soon = soon==='rescue' ? 'bag' : soon==='litter' || soon in littering.radius ? soon : '';
    const none = this.#random()<littering.none, at = between(littering.first,this.#random());
    this.#left = soon==='rescue' ? 1 : this.#soon ? Infinity : none ? 0 : littering.most;
    this.#at = this.#soon ? littering.soon : this.#left ? at : Infinity;
  }

  // Bring this kind next, and soon, even in a dive that has had all it was going to.
  call(kind) {
    this.#kind = kind;
    this.#left ||= 1;
    this.#at = Math.min(this.#at,this.#clock+1);
  }
  // Whether a link is trying it. It then comes whatever else is about, straight at a turtle that isn't steering.
  get trying() { return !!this.#soon; }
  // Whether there's a piece close by.
  get busy() { return !!this.snag || this.pieces.some(p=>!p.spent && p.away<(p.lies ? littering.besides : littering.busy)); }
  // Whether one that came by itself is still about.
  get #drifting() { return !!this.snag || this.pieces.some(p=>!p.spent && !p.lies); }
  // Whether it's time for one, how long until it is, and how many are left.
  get due() { return !this.#drifting && this.#ready; }
  get waits() { return [this.#left ? Math.max(0,this.#at-this.#clock) : null,this.#left]; }
  set waits([wait,left]) {
    this.#at = wait===null ? Infinity : this.#clock+wait;
    this.#left = left;
  }

  // `calm` is true when nothing else is about, so a cup or a shoe can come, and `turn` when it can look for room. `open` is true when a bag or
  // some rings can come, or catch the turtle. `spared` is true while nothing touches it, in a ride or a visit. `air` is the turtle's. `met` is
  // whether a player has met a bag before, and rings. `hush` is true while the player finds out what has just caught the turtle, when
  // nothing new comes, and a piece that's touched only floats away. `divers` finds the divers about, for what drifts near them. `on` hears about
  // 'met', 'bump', 'snag' and 'free'.
  advance(turtle,{calm=true,turn=true,open=true,spared=false,hush=false,air,met={bag:true,rings:true},divers,people=[],time=0},on=()=>{}) {
    this.#clock += step;
    this.#met = met;
    for (const kind of catchers) this.#fits[kind] = open && !air.breathing
      && air.level>=(this.#soon ? littering.snagAir[kind][0] : littering.comesAir[kind][Number(!met[kind])]);
    this.#said = Math.max(0,this.#said-step);
    if (!this.#said) this.lost = 0;
    this.rescue.advance(turtle,people,this,air,time,on);
    if (this.snag) this.#caught(turtle,air,on);
    this.#fight();
    for (const [name,round] of [['hold','flipper'],['neck','neck']]) {
      this.flipper[name] = near(this.flipper[name],Number(this.snag?.round===round),step,this.snag ? .25 : .6);
      if (this.flipper[name]<.002 && !this.snag) this.flipper[name] = 0;
    }
    this.#move(turtle,time);
    if (divers && !spared && this.#clock>=this.#pairing) {
      this.#pairing = this.#clock+around.look;
      this.#scatter(turtle,divers());
    }
    if (!this.snag && !spared) for (const p of this.pieces) if (!p.spent && this.#touches(turtle,p)) this.#bump(turtle,p,air,open,on,hush);
    this.#warn(turtle,on,spared || hush);
    this.#come(turtle,calm && turn && !hush,air);
  }

  // Add a piece at a chosen place, falling from the surface. Returns it, or null if now isn't the time: nothing
  // comes to a turtle that's caught, and a bag or some rings only when they could come on their own.
  drop(kind,{x,z},{depth=between(littering.settles,this.#random())}={}) {
    if (this.snag || catchers.includes(kind) && !(this.#fits[kind] && this.#may(kind))) return null;
    const to = clamp(depth,.6,Math.max(.6,deepest({x,z})-.5)), piece = this.#add(kind,x,z,.15);
    piece.falls = to;
    return piece;
  }

  // Put a piece somewhere that the turtle can't see, as if it had been there for a while. It can't catch a turtle that has too little oxygen,
  // so it doesn't matter how much there is now.
  lay(kind,{x,z,depth}) {
    if (!this.#may(kind)) return null;
    return Object.assign(this.#add(kind,x,z,depth),{lies:true,east:0,south:0,age:1});
  }
  // One of the kinds, picked at random. `catches` is the chance that it's one that can catch the turtle, and `rings` that it's the rings.
  any(catches=0,random=this.#random,rings=littering.rings) {
    const catching = random()<catches, kind = random()<rings ? 'rings' : 'bag', at = random();
    if (catching && this.#may(kind)) return kind;
    const all = Object.entries(common), sum = all.reduce((n,[,share])=>n+share,0);
    let left = at*sum;
    return (all.find(([,share])=>(left -= share)<0) ?? all[0])[0];
  }
  #may(kind) { return !catchers.includes(kind) || !!this.#soon || this.#had[kind]<littering.each[kind]; }
  // Whether there's a way for the turtle between this place and every piece.
  apart(at) { return this.pieces.every(p=>p.spent || Math.hypot(p.x-at.x,p.z-at.z)>littering.room); }

  // A few pieces near each pair of divers that comes into sight. `home` is the place the two swim round.
  #scatter(turtle,divers) {
    const random = this.#random;
    for (const d of divers) {
      if (d.own || !d.home || this.#pairs.has(d.home)) continue;
      this.#pairs.add(d.home);
      if (random()>=around.some) continue;
      const out = Math.atan2(d.x-d.home.x,d.home.z-d.z);
      let many = Math.round(between(around.pieces,random()));
      for (let tries=0; tries<12 && many; tries++) {
        const a = out+2.4*(random()-.5), far = between(around.from,random()), x = d.x+far*Math.sin(a), z = d.z-far*Math.cos(a);
        const depth = clamp(d.depth+3*random()-2,1.4,Math.max(1.4,Math.min(deepest({x,z}),sandDepth(-z)-1)-.6));
        if (this.pieces.length>=around.most || Math.hypot(x-turtle.x,z-turtle.z)<around.hidden || !roomFor({x,z},1.6,depth) || !this.apart({x,z}) || toCurrent(x,z)<around.stream) continue;
        if (this.lay(this.any(around.catches),{x,z,depth})) many--;
      }
    }
  }

  // Somebody picks a piece up. It can't be touched any more, and stays where its `at` is put until it has `gone` for good.
  take(piece) {
    piece.spent = piece.held = true;
    piece.falls = undefined;
  }
  gone(piece) { this.pieces = this.pieces.filter(p=>p!==piece); }

  #add(kind,x,z,depth) {
    const random = this.#random, angle = random()*2*Math.PI;
    const piece = {kind,x,z,depth,at:{x,z,depth},phase:random()*6.28,east:littering.drift*Math.sin(angle),south:littering.drift*Math.cos(angle),
      down:0,spin:1,turned:random()*6.28,size:1,age:0,away:Infinity,spent:false,gone:0,first:this.#met[kind]===false,met:false};
    if (catchers.includes(kind)) {
      this.#had[kind]++;
      if (!this.#may(this.#kind)) this.#kind = ''; // One that was still to come would be too many.
    }
    this.pieces.push(piece);
    return piece;
  }

  #come(turtle,calm,air) {
    this.#ready = !this.#drifting && this.#left>0 && this.#clock>=this.#at;
    if (!this.#ready) this.#since = this.#clock;
    if (!this.#ready || !calm || this.#clock<this.#look) return;
    this.#look = this.#clock+littering.retry;
    // One that catches the turtle waits for a moment just after a breath.
    const catches = kind=>catchers.includes(kind);
    if (catches(this.#kind) && !this.#soon && this.#clock>this.#since+littering.bagWaits) this.#kind = this.any();
    if (air.breathing || air.level<littering.air || Math.abs(turtle.turn)>.5) return;
    const each = Object.keys(common);
    this.#kind ||= this.#soon==='litter' ? each[this.#count%each.length] : this.#soon || this.any(littering.catches,undefined,0);
    if (catches(this.#kind) && !this.#fits[this.#kind] || !this.begin(turtle,this.#kind)) return;
    this.#kind = '';
    this.#count++;
    this.#ready = false;
    this.#left--;
    this.#at = this.#clock+(this.#soon ? littering.again : between(littering.apart,this.#random()));
  }

  // Put a piece across the way ahead, if there's room.
  begin(turtle,kind) {
    const {range,side,level,bagDepth} = littering, random = this.#random, sin = Math.sin(turtle.heading), cos = Math.cos(turtle.heading);
    const trying = this.trying, ahead = trying ? littering.nearby : range, across = trying ? 0 : side*(2*random()-1);
    const x = turtle.x+sin*ahead+cos*across, z = turtle.z-cos*ahead+sin*across;
    const catches = catchers.includes(kind), [least,most] = catches ? bagDepth : [1.2,24];
    const bottom = Math.min(most,deepest({x,z})-.8,sandDepth(-z)-1);
    const depth = clamp(turtle.depth+(trying ? 0 : level*(2*random()-1)),least,Math.max(least,bottom));
    if (bottom<least || !clearOfRock({x,z},catches ? 8 : 3) || !clearLine(turtle,{x,z,depth})) return false;
    const piece = this.#add(kind,x,z,depth);
    if (trying) Object.assign(piece,{east:0,south:0,aimed:true});
    return true;
  }

  #move(turtle,time) {
    for (const p of this.pieces) {
      if (p.held) continue;
      p.age += step;
      p.turned += p.spin*step;
      p.x += p.east*step;
      p.z += p.south*step;
      if (p.aimed && !p.spent) {
        // The swell near the beach would take it out of the way of a turtle that nobody steers. One that has steered aside is left alone.
        const {ahead,side} = from(turtle,p.at), back = ahead>1 && Math.abs(side)<littering.aside ? clamp(-side,-1,1)*.9*step : 0;
        p.x += Math.cos(turtle.heading)*back;
        p.z += Math.sin(turtle.heading)*back;
      }
      p.depth = Math.max(.15,p.depth+p.down*step);
      if (p.falls!==undefined && !p.spent) {
        p.depth = Math.min(p.falls,p.depth+littering.sinks*step);
        if (p.depth===p.falls) p.falls = undefined;
      }
      if (p.spent) {
        // It tumbles away, slows down and goes from sight.
        const slow = Math.exp(-1.2*step);
        p.east *= slow;
        p.south *= slow;
        p.spin = near(p.spin,1,step,1);
        p.gone += step;
        p.size = clamp(3.5-p.gone,0,1);
      } else p.size = Math.min(1,p.age*1.5);
      if (!p.lies || p.spent || p.east || p.south || p.age<=1+step) p.depth = Math.min(p.depth,Math.max(.15,deepest(p)));
      const {x,z} = afloat(p,time);
      Object.assign(p.at,{x,z,depth:p.depth});
    }
    this.pieces = this.pieces.filter(p=>{
      if (p===this.snag?.piece) return true;
      const {ahead,away} = from(turtle,p.at);
      p.away = away;
      if (p.held) return away<littering.far; // Whoever has it may be gone too, and then nobody would take it away.
      if (p.spent) return p.size>0;
      if (p.lies) return away<littering.lies;
      return away<littering.far && ahead>-littering.past;
    });
  }

  // Whether the turtle's shell or head is in it.
  #touches(turtle,{kind,at}) {
    const reach = littering.radius[kind]+shell, sin = Math.sin(turtle.heading), cos = Math.cos(turtle.heading), pitch = turtle.pitch ?? 0;
    return [0,.6].some(ahead=>Math.hypot(at.x-turtle.x-sin*ahead,at.z-turtle.z+cos*ahead,at.depth-turtle.depth+pitch*ahead)<reach);
  }

  #bump(turtle,p,air,open,on,hush) {
    const across = from(turtle,p.at).side, side = Math.sign(across) || 1, catches = catchers.includes(p.kind);
    if (catches && open && !hush && this.#clock>=this.#rests && air.level>=littering.snagAir[p.kind][Number(p.first && !this.#soon)] && !air.breathing && turtle.depth>1) {
      const round = Math.abs(across)<littering.neck ? 'neck' : 'flipper';
      this.snag = {side,round,piece:p,age:0};
      if (this.#soon) this.#at = Math.max(this.#at,this.#clock+littering.later);
      this.flipper.side = side;
      p.spent = true;
      p.gone = 0;
      this.words = '';
      this.target = null;
      this.lost = this.#said = 0;
      // Anything else close by gives way.
      for (const other of this.pieces) if (other!==p && other.away<littering.clears) this.#away(turtle,other,Math.sign(from(turtle,other.at).side) || -side);
      return on('snag',p);
    }
    this.#away(turtle,p,side);
    p.spin = 5;
    if (hush) return;
    const taken = catches ? 0 : air.take(littering.cost[p.kind],littering.least);
    this.lost = (this.#said ? this.lost : 0)+taken; // Two at once are shown as one amount.
    this.words = this.lost ? words.bumped : words.brushed;
    this.#said = littering.says;
    on('bump',p);
  }

  #fight() {
    const {thrash,turns,looks,again,calmer} = struggle, {flipper,snag} = this;
    let looking = false;
    if (snag) {
      const round = again+2*turns+looks;
      looking = !snag.steady && snag.age>thrash && (snag.age-thrash)%round<turns+looks;
    }
    flipper.look = clamp(flipper.look+(looking ? step : -step)/turns,0,1);
    flipper.fight = near(flipper.fight,snag ? (looking ? calmer : 1)*(1-(snag.steady ?? 0)) : 0,step,snag ? .12 : .3);
    if (flipper.fight<.002 && !snag) flipper.fight = 0;
  }

  // Off to one side and down, out of the turtle's way. It can't be touched again.
  #away(turtle,p,side) {
    p.spent = true;
    p.falls = undefined;
    p.east = Math.cos(turtle.heading)*side*2.2;
    p.south = Math.sin(turtle.heading)*side*2.2;
    p.down = .5;
  }

  #caught(turtle,air,on) {
    const {piece} = this.snag;
    this.snag.age += step;
    Object.assign(piece,{x:turtle.x,z:turtle.z,depth:turtle.depth,size:1,gone:0,age:piece.age});
    this.snag.breathed ||= air.breathing;
    if (this.snag.breathed && this.snag.age<littering.holds) return;
    if (!this.snag.breathed) {
      if (this.rescue.helping) return;
      for (let i=0; i<littering.drains[piece.kind] && air.level>littering.spares[piece.kind]; i++) air.drain();
      return;
    }
    // At the surface it slips off. It drifts on a little way with the turtle, so it's seen to go, and sinks.
    const {side} = this.snag, sin = Math.sin(turtle.heading), cos = Math.cos(turtle.heading), carried = .75*turtle.speed;
    Object.assign(piece,{x:turtle.x+cos*side*.9,z:turtle.z+sin*side*.9,depth:turtle.depth+.35,
      east:cos*side*.3+sin*carried,south:sin*side*.3-cos*carried,down:.5,spin:2,slipped:true});
    this.release(on);
  }

  release(on) {
    const {piece} = this.snag;
    this.snag = null;
    this.#rests = this.#clock+(this.#soon ? 0 : littering.rests);
    on('free',piece);
  }

  #warn(turtle,on,spared) {
    const {sight,path,above} = littering;
    let best = null, least = Infinity;
    if (!this.snag && !spared) for (const p of this.pieces) {
      if (p.spent) continue;
      const {ahead,side,down,away} = from(turtle,p.at);
      if (catchers.includes(p.kind) && away<sight+4 && !p.met) {
        p.met = true;
        on('met',p);
      }
      const coming = p.falls!==undefined ? ahead>-1 && away<above : ahead>0 && ahead<sight && Math.abs(side)<path && Math.abs(down)<path;
      if (coming && away<least) [best,least] = [p,away];
    }
    this.target = best;
    if (this.#said) return;
    const shown = this.words===words.warning, waits = best?.lies && !catchers.includes(best.kind) && !this.#soon && !shown && this.#clock<this.#told;
    if (best && !waits) this.#told = this.#clock+littering.quiet;
    this.words = best && !waits ? words.warning : '';
  }

  // Let them drift on after the dive has stopped.
  coast(turtle,time=0) { this.#move(turtle,time); }
}
