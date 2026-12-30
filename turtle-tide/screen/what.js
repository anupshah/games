import { facts, whys } from './animal-facts.js';
import { stayToTap } from './reading.js';
import { clamp, from } from '../turtle/swim.js';

// When a small box beside an animal asks "What is this?". Every value that sets how often one comes, and which
// animal it's about, is here. Distances are in metres and times in seconds.

// All that a box can ask. With reduced motion it names the animal.
const questions = f=>f.asks ?? ['What is '+f.called+'?'];
const asks = ['What is this?','What was that?',...Object.values(facts).flatMap(questions),...Object.values(whys).map(w=>w.name)];
// What the number of "Why is litter a problem?" boxes is kept as, beside those for each kind.
export const whyKey = kind=>'why/'+kind;
const keyOf = s=>s.why ? whyKey(s.kind) : s.kind;
// And all that it can ask about an animal that the turtle swims past, which the one about getting out of a net isn't.
const passing = ['What was that?',...Object.entries(facts).flatMap(([kind,f])=>kind==='hatch' ? [] : questions(f))];
export const offering = {
  times:3, // Each kind has a box this many times, and once in a dive. After that it's only in the ocean book.
  first:9, // A dive has this long without one,
  apart:24, // and there's this long between them.
  soon:.5, // Both of those when trying it, once "Swim!" has gone.
  stays:stayToTap(asks,10), // How long it waits to be opened.
  counts:2, // One that goes sooner than this, because something more important started, doesn't count,
  retry:5, // and the next can come this soon.
  rare:6, // The white coral and anything quick are easy to miss, so they can come this soon after any other.
  reef:2, // Only this many kinds at each visit to a reef,
  gone:20, // and it's a new visit after this long away.
  look:.25, // How often it looks for an animal.
  tries:4, // The most of one kind that it checks each time.
  steady:.5, // An animal has to be easy to see for this long first,
  lost:.6, // and the line to it goes once it hasn't been for this long.
  lingers:stayToTap(passing), // Once the turtle has swum past, the box asks "What was that?" for this long, however long it had before.
  // An animal that goes past quickly. This much of a clear look is enough, and its box can still come this long after that. It asks
  // "What was that?" from the start, with no line.
  glimpse:.25,
  recalls:3.5,
  tells:stayToTap(asks,10), // How long the box stays that asks about something that has just happened to the turtle.
  // Ask why litter is a problem once the turtle is free. Bags, rings and rescues each have their own question, once a dive.
  // In a dive with none of these, ask after this long among this many pieces this close. The rule for `times` is the same.
  litter:{pieces:5, near:12, long:4},
  further:1.5, // It can be this much further away than the same animal when it's taking its time.
  met:1, // An animal goes in the ocean book once it's been easy to see for this long.
  air:32, // The least oxygen. The low oxygen warning starts below this.
  danger:26, // No box while a shark or a jellyfish that stings is nearer than this,
  wall:9 // or one in a wall of jellyfish is nearer than this.
};
// Which animals come first, how big the ring round each one is, and how near it has to be. A `reef` kind counts
// towards the few at each visit. `least` is how near one that can hurt may be. The white coral and the otter are easy
// to miss, so from `holds` away, while the turtle is swimming towards one, nothing less important has a box first.
export const subjects = {
  humpback:{first:0, size:1.7, near:38},
  whaleshark:{first:0, size:1.6, near:26},
  coral:{first:1, size:1.4, near:17, holds:30},
  submarine:{first:1, size:1.2, near:24},
  sunfish:{first:1, size:1.1, near:22},
  white:{first:1, size:1.1, near:60, least:30},
  tiger:{first:1, size:1.1, near:60, least:30},
  nurse:{first:2, size:.6, near:15},
  blacktip:{first:2, size:.35, near:13},
  dolphin:{first:2, size:.5, near:16},
  ridley:{first:2, size:.65, near:14},
  wreck:{first:3, size:1.6, near:30},
  otter:{first:1, size:.8, near:14, holds:34},
  kelp:{first:4, size:1.1, near:15},
  garibaldi:{first:2, size:.4, near:11},
  urchin:{first:5, size:.25, near:8},
  octopus:{first:3, size:.5, near:15, reef:true},
  flyingfish:{first:3, size:.25, near:10},
  diver:{first:4, size:.6, near:14},
  paddler:{first:3, size:.75, near:24},
  stingray:{first:4, size:.7, near:12},
  puffer:{first:5, size:.3, near:14, reef:true},
  lionfish:{first:5, size:.3, near:14, reef:true},
  boxfish:{first:5, size:.25, near:13, reef:true},
  seahorse:{first:5, size:.25, near:12, reef:true},
  moray:{first:5, size:.3, near:13, reef:true},
  moonjelly:{first:5, size:.4, near:11},
  cup:{first:4, size:.35, near:20},
  shoe:{first:4, size:.45, near:20},
  bottle:{first:3, size:.45, near:20},
  can:{first:4, size:.32, near:20},
  wrapper:{first:4, size:.4, near:20},
  straw:{first:4, size:.4, near:18},
  rings:{first:1, size:.6, near:22},
  bag:{first:1, size:.6, near:22},
  net:{first:1, size:2.6, near:34},
  ship:{first:1, size:2.6, near:36},
  hatch:{first:0, size:.8, near:9},
  flashlight:{first:2, size:.32, near:13},
  comb:{first:3, size:.55, near:12},
  mauve:{first:6, size:.9, near:30, least:11},
  gold:{first:7, size:.3, near:8}
};
const small = {first:8, size:.26, near:12, reef:true};
const subjectOf = kind=>subjects[kind] ?? small;
const towards = (turtle,a)=>{
  const {ahead,side,away} = from(turtle,a);
  return {far:away,ahead:ahead>Math.abs(side)};
};

// Chooses the animal to ask about, and remembers which kinds the player has met. `known` has the number of boxes that
// each kind has had, for the kinds that have been met.
export class What {
  subject = null; // The animal with a box now: its `kind`, where it is, and `m`, the animal itself. It's `gone` once it's out of view, and from the start if it's `quick`.
  age = 0; // How long its box has shown.
  #known; #wait; #apart; #first; #asked = new Set(); #since = 0; #look = 0; #seen = new Map(); #lost = 0; #past = 0; #flash = null; #told = null; #litter = 0; #reef = {id:null,kinds:new Set(),away:0};

  constructor(known={},soon=false) {
    this.#known = known;
    this.#first = soon ? offering.soon : offering.first;
    this.#apart = soon ? offering.soon : offering.apart;
    this.begin();
  }

  // A new dive.
  begin() {
    this.drop();
    this.#wait = this.#first;
    this.#since = 0;
    this.#asked.clear();
    this.#flash = this.#told = null;
    this.#litter = 0;
    this.#reef = {id:null,kinds:new Set(),away:0};
  }

  // `find` lists the animals about as {kind,m,x,depth,z,quick}, `easy` says whether the player has a clear view of one, and
  // `reef` finds the id of the nearest reef. `quiet` is false while anything matters more, `telling` is the same for something from recall(), and `keep` for a box whose
  // animal is out of view, which only something important ends. `crowded` is true while there's no room to draw the box. Returns whether what's known
  // has changed, so that it can be saved.
  advance(turtle,dt,{find,easy,quiet,telling=quiet,keep=quiet,crowded=false,reef=()=>null}) {
    this.#wait -= dt;
    this.#since += dt;
    if (this.subject) return this.#follow(turtle,dt,find,easy,{quiet,keep,crowded});
    if (this.#told && (this.#told.left -= dt)<=0) this.#told = null;
    if (this.#told && telling) {
      this.subject = {...this.#told,gone:true};
      this.#told = this.#flash = null;
      this.age = this.#lost = this.#past = 0;
      if (keyOf(this.subject) in this.#known) return false;
      this.#known[keyOf(this.subject)] = 0;
      return true;
    }
    if (this.#flash && (this.#flash.left -= dt)<=0) this.#flash = null;
    if ((this.#look -= dt)>0) return false;
    this.#look = offering.look;
    this.#visit(reef(),offering.look);
    // The best is one that's a little way off, so there's time to press the box before the turtle has gone by.
    const early = a=>Math.abs(a.far-.8*a.near);
    const about = find().map(a=>({...a,...subjectOf(a.kind),...towards(turtle,a)})), held = about.find(a=>a.far<a.holds && a.ahead && this.#may(a.kind));
    const close = about.filter(a=>a.far<a.near*(a.quick ? offering.further : 1)).sort((a,b)=>a.first-b.first || this.#had(a.kind)-this.#had(b.kind) || early(a)-early(b));
    const kinds = new Set(), found = [], tried = new Map();
    // One of each kind is enough. Looking for a clear view takes the most time, so only try a few, and only for a kind
    // that could have a box or go in the book.
    for (const a of close) {
      const {kind} = a, times = tried.get(kind) ?? 0;
      if (kinds.has(kind) || times>=offering.tries || kind in this.#known && !this.#may(kind)) continue;
      tried.set(kind,times+1);
      if (!easy(a)) continue;
      kinds.add(kind);
      found.push(a);
    }
    let changed = false;
    for (const kind of [...this.#seen.keys()]) if (!kinds.has(kind)) this.#seen.delete(kind);
    for (const a of found) {
      const {kind} = a, time = (this.#seen.get(kind) ?? -offering.look)+offering.look;
      this.#seen.set(kind,time);
      if (time>=offering.met && !(kind in this.#known)) {
        this.#known[kind] = 0;
        changed = true;
      }
      if (a.quick && time>=offering.glimpse && this.#may(kind) && !(this.#flash?.first<a.first)) this.#flash = {...a,left:offering.recalls};
    }
    if (!quiet) return changed;
    const flash = this.#since>=offering.rare && this.#flash, room = a=>!a.reef || this.#reef.kinds.has(a.kind) || this.#reef.kinds.size<offering.reef;
    const next = found.find(a=>!a.quick && this.#may(a.kind) && (this.#wait<=0 || a.holds && this.#since>=offering.rare) && !(held && a.first>held.first)
      && a.far>=(a.least ?? 0) && room(a));
    if (flash && room(flash) && !(held?.first<flash.first) && !(next?.first<flash.first)) {
      if (!(flash.kind in this.#known)) this.#known[flash.kind] = 0;
      this.subject = {...flash,gone:true};
      this.#flash = null;
      this.age = this.#lost = this.#past = 0;
      return true;
    }
    if (!next || this.#seen.get(next.kind)<offering.steady) return changed;
    this.subject = next;
    this.age = this.#lost = this.#past = 0;
    return changed;
  }

  // The box has been opened, so this kind doesn't need another.
  open() {
    const {kind} = this.subject;
    this.#known[keyOf(this.subject)] = offering.times;
    this.#close(true);
    return kind;
  }

  // Ask about something that has just happened to the turtle, before anything else, as soon as it's quiet enough within `left` seconds.
  // `why` asks why it's a problem, and not what it was.
  recall(kind,{x,z,depth},left,why=false) {
    const told = {kind,x,z,depth,...subjectOf(kind),quick:true,told:true,left,why};
    if (this.#may(keyOf(told))) this.#told = told;
  }
  // Whether there's a box like that, or one is about to come.
  get telling() { return !!(this.#told || this.subject?.told); }
  // Whether the turtle is among so much litter that it's time to ask about that. `about` is how many pieces are near.
  among(about,dt) {
    this.#litter = about>=offering.litter.pieces ? this.#litter+dt : 0;
    return this.#litter>=offering.litter.long && !this.telling && !this.subject && this.#may(whyKey('litter')) && !Object.keys(whys).some(kind=>this.#asked.has(whyKey(kind)));
  }

  // The dive has stopped, or something more important has started, so the box goes without counting.
  drop() { if (this.subject) this.#close(false); }

  // Whether this kind can still have a box in this dive.
  #may(kind) { return this.#had(kind)<offering.times && !this.#asked.has(kind); }

  #had(kind) { return this.#known[kind] ?? 0; }

  #close(counts) {
    if (counts) this.#asked.add(keyOf(this.subject));
    if (counts && !this.subject.told && subjectOf(this.subject.kind).reef) this.#reef.kinds.add(this.subject.kind);
    // One about something that has just happened comes back if it was cut short.
    if (!counts && this.subject.told) this.#told = this.subject;
    this.subject = this.#flash = null;
    this.#since = 0;
    this.#seen.clear();
    this.#wait = counts ? this.#apart : Math.min(this.#apart,offering.retry);
  }

  // Keep to the same animal. The divers are made again each frame, so theirs is the nearest one to where it was.
  #follow(turtle,dt,find,easy,{quiet,keep,crowded}) {
    const s = this.subject;
    if (s.quick) {
      this.age += dt;
      if (!crowded) this.#past += dt;
      // A message by the turtle doesn't take away one about what has just happened. Only something important does.
      return (s.told ? keep && this.#past<offering.tells : keep && this.#past<offering.lingers) ? false : this.#end();
    }
    const same = find(s.kind).filter(a=>a.kind===s.kind), off = a=>Math.hypot(a.x-s.x,a.z-s.z,a.depth-s.depth);
    const now = same.find(a=>a.m===s.m) ?? same.filter(a=>off(a)<1.5).sort((a,b)=>off(a)-off(b))[0];
    if (now) Object.assign(s,now);
    const far = from(turtle,s).away;
    const good = now && far<s.near*1.3 && far>=(s.least ?? 0)*.9 && easy(s);
    this.#lost = good && !s.gone ? 0 : this.#lost+dt;
    if (this.#lost>=offering.lost) s.gone = true;
    this.age += dt;
    if (s.gone && !crowded) this.#past += dt;
    if (s.gone ? keep && this.#past<offering.lingers : (this.#lost ? keep : quiet) && this.age<offering.stays) return false;
    return this.#end();
  }

  #end() {
    // If danger hid a litter question before there was time to tap, try again when it is safe.
    const key = keyOf(this.subject);
    const counts = this.subject.why ? this.#past>=stayToTap(whys[this.subject.kind].name) : this.age>=offering.counts;
    if (counts) this.#known[key] = clamp(this.#had(key)+1,1,offering.times);
    this.#close(counts);
    return counts;
  }

  #visit(id,dt) {
    const reef = this.#reef;
    reef.away = id===reef.id ? 0 : reef.away+dt;
    if (id && id!==reef.id && reef.away>(reef.id ? 3 : 0) || !id && reef.away>offering.gone) this.#reef = {id,kinds:new Set(),away:0};
  }
}
