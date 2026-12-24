import { shell } from './encounters.js';
import { randomSource } from './outcrops.js';
import { between, sandDepth } from './sand.js';
import { afloat } from './surge.js';
import { clamp, clearLine, clearOfRock, deepest, from, near, step } from './swim.js';

// Humans' rubbish, drifting in the sea. It takes some oxygen, and a plastic bag can catch a flipper, but it never
// ends a dive by itself. Every value about it is here. Distances are in metres and times in seconds.
export const littering = {
  // How often. Most dives have a piece or two.
  none:.25, // The share of dives with none at all. A player's first dive never has any.
  first:[30,80], // How far into a dive the first one comes,
  apart:[60,130], // how long after one the next comes,
  most:3, // and no more than this many in one dive.
  bags:.35, // The chance that each one is a bag. There's one bag a dive at most.
  soon:.5, again:6, // The first one and the next when trying it.
  nearby:16, // One that's being tried starts this near, dead ahead and at the turtle's depth, so it's swum into.
  waits:12, // Once one is due, other animals wait this long for it,
  yields:25, // and then have this long to themselves.
  retry:.5, // The wait to look for room again.
  // What it costs.
  cost:{cup:6, shoe:6}, // Seconds of oxygen, once for each piece,
  least:6, // and never below this.
  air:20, // The least oxygen for one to come.
  // A bag only comes with plenty of oxygen, and only catches a turtle that still has enough to get up
  // from anywhere with it draining twice as fast. Each pair is [for any bag, for a player's first].
  bagAir:[45,75], snagAir:[30,60],
  bagDepth:[1.2,20], // From the depth a turtle cruises at near the surface, so it isn't passed over.
  bagWaits:100, // How long a bag's turn lasts, as it's seldom that there's enough oxygen for one.
  // Where it is.
  range:30, // It starts this far ahead, which the haze mostly hides,
  side:1.2, level:.7, // and this far to a side and above or below, at most.
  drift:.14, // How fast it drifts.
  far:48, past:10, // It has gone once it's this far away, or this far behind.
  radius:{cup:.2, shoe:.24, bag:.6},
  sinks:.7, settles:[3,6], // A piece that's dropped falls this fast, to this depth.
  // The warning.
  sight:12, path:1.8, // One this near and this close to the way ahead is warned about,
  above:16, // or one that's still falling, this near.
  says:2.6 // How long the words after a bump stay.
};
export const words = {
  warning:'Watch out! Litter!',
  bumped:'Bump! Litter took\nsome oxygen',
  brushed:'Bump! That’s litter'
};

export class Litter {
  pieces = [];
  snag = null; // The bag on a flipper: which `side`, the `piece`, and how long it's been there.
  flipper = {side:1, hold:0}; // How much of a flipper's sweep the bag takes away, from 0 to 1.
  words = '';
  lost = 0; // How much oxygen the last bump took, while that's shown.
  target = null; // The piece to point at.
  #random; #clock = 0; #look = 0; #at; #since = 0; #ready = false; #left; #bag = false; #soon; #said = 0; #bagFits = false; #unmet = false; #kind = ''; #count = 0;

  // `soon` is 'litter' or 'bag' to try them. `first` is true in a player's first dive.
  constructor(seed=1,soon,first=false) {
    this.#random = randomSource(1+Math.abs(Math.round(seed)*30269%2147483646));
    for (let i=0; i<5; i++) this.#random();
    this.#soon = ['litter','bag'].includes(soon) ? soon : '';
    const none = this.#random()<littering.none, at = between(littering.first,this.#random());
    this.#left = this.#soon ? Infinity : first || none ? 0 : littering.most;
    this.#at = this.#soon ? littering.soon : this.#left ? at : Infinity;
  }

  // Whether a link is trying it. It then comes whatever else is about, straight at a turtle that isn't steering.
  get trying() { return !!this.#soon; }
  // Whether other animals should wait, because there's a piece about or it's time for one.
  get busy() { return !!this.snag || this.pieces.some(p=>!p.spent); }
  // A bag that's waiting for more oxygen holds nothing else back.
  get due() { return !this.busy && this.#ready && (this.#kind!=='bag' || this.#bagFits); }

  // `calm` is true when nothing else is about, so a cup or a shoe can come. `open` is true when a bag can come, or
  // catch the turtle. `air` is the turtle's. `met` is whether a player has met a bag before. `on` hears about
  // 'met', 'bump', 'snag' and 'free'.
  advance(turtle,{calm=true,open=true,air,met=true,time=0},on=()=>{}) {
    this.#clock += step;
    this.#unmet = !met;
    this.#bagFits = open && !air.breathing
      && air.level>=(this.#soon ? littering.snagAir[0] : littering.bagAir[Number(!met)]);
    this.#said = Math.max(0,this.#said-step);
    if (!this.#said) this.lost = 0;
    if (this.snag) this.#caught(turtle,air,on);
    this.flipper.hold = near(this.flipper.hold,this.snag ? 1 : 0,step,this.snag ? .25 : .6);
    if (this.flipper.hold<.002 && !this.snag) this.flipper.hold = 0;
    this.#move(turtle,time);
    if (!this.snag) for (const p of this.pieces) if (!p.spent && this.#touches(turtle,p)) this.#bump(turtle,p,air,open && air.level>=littering.snagAir[Number(p.first && !this.#soon)],on);
    this.#warn(turtle,on);
    this.#come(turtle,calm,air);
  }

  // Add a piece at a chosen place, falling from the surface. Returns it, or null if now isn't the time: nothing
  // comes to a turtle that's caught, and a bag only when it could come on its own.
  drop(kind,{x,z},{depth=between(littering.settles,this.#random())}={}) {
    if (this.snag || kind==='bag' && (!this.#bagFits || this.#bag && !this.#soon)) return null;
    const to = clamp(depth,.6,Math.max(.6,deepest({x,z})-.5)), piece = this.#add(kind,x,z,.15);
    piece.falls = to;
    return piece;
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
      down:0,spin:1,turned:random()*6.28,size:1,age:0,spent:false,gone:0,first:this.#unmet,met:false};
    if (kind==='bag') {
      this.#bag = true;
      this.#kind = ''; // One that was still to come would be a second.
    }
    this.pieces.push(piece);
    return piece;
  }

  #come(turtle,calm,air) {
    if ((this.#look -= step)>0) return;
    this.#look = littering.retry;
    const turn = !this.busy && this.#left>0 && this.#clock>=this.#at;
    if (!this.#ready) this.#since = this.#clock;
    this.#ready = turn;
    if (!turn) return;
    // A bag waits longer, for a moment just after a breath.
    if (this.#clock>this.#since+(this.#kind==='bag' ? littering.bagWaits : littering.waits)) {
      this.#at = this.#clock+(this.#soon ? 1 : littering.yields);
      this.#ready = false;
      this.#kind = '';
      return;
    }
    if (!calm || air.breathing || air.level<littering.air || Math.abs(turtle.turn)>.5) return;
    this.#kind ||= this.#soon==='bag' ? 'bag' : !this.#soon && !this.#bag && this.#random()<littering.bags ? 'bag'
      : this.#random()<.5 ? 'cup' : 'shoe';
    if (this.#soon==='litter') this.#kind = this.#count%2 ? 'shoe' : 'cup';
    if (this.#kind==='bag' && !this.#bagFits || !this.begin(turtle,this.#kind)) return;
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
    const [least,most] = kind==='bag' ? bagDepth : [1.2,24];
    const bottom = Math.min(most,deepest({x,z})-.8,sandDepth(-z)-1);
    const depth = clamp(turtle.depth+(trying ? 0 : level*(2*random()-1)),least,Math.max(least,bottom));
    if (bottom<least || !clearOfRock({x,z},kind==='bag' ? 8 : 3) || !clearLine(turtle,{x,z,depth})) return false;
    const piece = this.#add(kind,x,z,depth);
    if (trying) piece.east = piece.south = 0;
    return true;
  }

  #move(turtle,time) {
    for (const p of this.pieces) {
      if (p.held) continue;
      p.age += step;
      p.turned += p.spin*step;
      p.x += p.east*step;
      p.z += p.south*step;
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
      p.depth = Math.min(p.depth,Math.max(.15,deepest(p)));
      const {x,z} = afloat(p,time);
      Object.assign(p.at,{x,z,depth:p.depth});
    }
    this.pieces = this.pieces.filter(p=>{
      if (p===this.snag?.piece) return true;
      const {ahead,away} = from(turtle,p.at);
      if (p.held) return away<littering.far; // Whoever has it may be gone too, and then nobody would take it away.
      if (p.spent) return p.size>0;
      return away<littering.far && ahead>-littering.past;
    });
  }

  // Whether the turtle's shell or head is in it.
  #touches(turtle,{kind,at}) {
    const reach = littering.radius[kind]+shell, sin = Math.sin(turtle.heading), cos = Math.cos(turtle.heading), pitch = turtle.pitch ?? 0;
    return [0,.6].some(ahead=>Math.hypot(at.x-turtle.x-sin*ahead,at.z-turtle.z+cos*ahead,at.depth-turtle.depth+pitch*ahead)<reach);
  }

  #bump(turtle,p,air,catches,on) {
    const side = Math.sign(from(turtle,p.at).side) || 1;
    if (p.kind==='bag' && catches && !air.breathing && turtle.depth>1) {
      this.snag = {side,piece:p,age:0};
      this.flipper.side = side;
      p.spent = true;
      p.gone = 0;
      this.words = '';
      this.target = null;
      this.lost = this.#said = 0;
      // Anything else that's about gives way.
      for (const other of this.pieces) if (other!==p) this.#away(turtle,other,Math.sign(from(turtle,other.at).side) || -side);
      return on('snag',p);
    }
    this.#away(turtle,p,side);
    p.spin = 5;
    const taken = p.kind==='bag' ? 0 : air.take(littering.cost[p.kind],littering.least);
    this.lost = (this.#said ? this.lost : 0)+taken; // Two at once are shown as one amount.
    this.words = this.lost ? words.bumped : words.brushed;
    this.#said = littering.says;
    on('bump',p);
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
    if (!air.breathing) return air.drain();
    // At the surface it slips off. It drifts on a little way with the turtle, so it's seen to go, and sinks.
    const {side} = this.snag, sin = Math.sin(turtle.heading), cos = Math.cos(turtle.heading), carried = .75*turtle.speed;
    Object.assign(piece,{x:turtle.x+cos*side*.9,z:turtle.z+sin*side*.9,depth:turtle.depth+.35,
      east:cos*side*.3+sin*carried,south:sin*side*.3-cos*carried,down:.5,spin:2,slipped:true});
    this.snag = null;
    on('free',piece);
  }

  #warn(turtle,on) {
    const {sight,path,above} = littering;
    let best = null, least = Infinity;
    if (!this.snag) for (const p of this.pieces) {
      if (p.spent) continue;
      const {ahead,side,down,away} = from(turtle,p.at);
      if (p.kind==='bag' && away<sight+4 && !p.met) {
        p.met = true;
        on('met',p);
      }
      const coming = p.falls!==undefined ? ahead>-1 && away<above : ahead>0 && ahead<sight && Math.abs(side)<path && Math.abs(down)<path;
      if (coming && away<least) [best,least] = [p,away];
    }
    this.target = best;
    if (this.#said) return;
    this.words = best ? words.warning : '';
  }

  // Let them drift on after the dive has stopped.
  coast(turtle,time=0) { this.#move(turtle,time); }
}
