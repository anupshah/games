import { NurseShark } from './nurse-shark.js';
import { randomSource } from '../sea/outcrops.js';
import { between, sandDepth } from '../sea/sand.js';
import { Submarine, cruising } from '../people/submarine.js';
import { Sunfish, drifting } from './sunfish.js';
import { step } from '../turtle/swim.js';
import { WhaleShark, gliding } from './whale-shark.js';

// The gentle ones: a grey nurse shark, a whale shark, an ocean sunfish and a little submarine. Nothing here can end a
// dive or start a warning. This decides when each can come, and their own files say how they
// behave. Distances are in metres and times in seconds.
export const sharing = {
  apart:15, // The least time between two of them over deep water.
  retry:.5, // The wait to look for room again.
  back:15, // One that was still about when the dive was saved comes again this long after the dive carries on.
  air:34, // The least oxygen for one to come.
  near:13, // Nothing else comes while the turtle is this near one,
  reached:4 // and it can only touch one that's this near.
};
export const kinds = ['nurse','whaleshark','sunfish','submarine'];

export class Harmless {
  #random; #clock = 0; #look = 0; #turns; #now = null; #only; #ready = false; #shark = false;

  // `only` brings just one kind, soon, for trying it.
  constructor(seed=1,only) {
    this.#random = randomSource(1+Math.abs(Math.round(seed)*39373%2147483646));
    for (let i=0; i<5; i++) this.#random();
    this.#only = kinds.includes(only) ? only : undefined;
    this.nurse = new NurseShark(seed,only==='nurse');
    this.whale = new WhaleShark(only==='whaleshark');
    this.sunfish = new Sunfish(only==='sunfish');
    this.submarine = new Submarine(only==='submarine');
    const chances = Array.from({length:6},()=>this.#random());
    this.#turns = this.#only ? [{animal:{whaleshark:this.whale,sunfish:this.sunfish,submarine:this.submarine}[only],at:.3,deep:0}].filter(t=>t.animal)
      : [[this.whale,gliding],[this.sunfish,drifting],[this.submarine,cruising]].map(([animal,{some,first,again,deep}],i)=>({animal,deep,again,at:chances[2*i]<some ? between(first,chances[2*i+1]) : Infinity}));
  }

  // Whether it's time for one of these and the water here is deep enough.
  get due() { return !this.#now && this.#ready; }
  // Whether the whale shark is due. It comes far less often than the rest, so it goes ahead of what comes more often.
  get waiting() { return !this.#now && this.#shark; }
  // How long until each one is due, and null for one that never comes, or not again.
  get waits() { return this.#turns.map(t=>t.animal===this.#now && !this.#now.members[0]?.leaving ? sharing.back : t.at<Infinity ? Math.max(0,t.at-this.#clock) : null); }
  set waits(list) { this.#turns.forEach((t,i)=>{ t.at = list[i]===null ? Infinity : this.#clock+list[i]; }); }
  // Bring this one as soon as there's room for it.
  call(kind) {
    if (kind==='nurse') return this.nurse.call();
    const animal = {whaleshark:this.whale,sunfish:this.sunfish,submarine:this.submarine}[kind];
    if (this.#now===animal) return;
    const turn = this.#turns.find(t=>t.animal===animal);
    if (turn) turn.at = this.#clock;
  }
  // Whether the turtle is with one, so that nothing else should come. One that's leaving doesn't count, or a
  // child who followed it would have the sea to themselves for the whole dive.
  get busy() { return this.gazing || this.nearing || [this.#now?.members[0],...this.nurse.members].some(m=>m && !m.leaving && m.distance<sharing.near); }
  // Whether a harmless shark is about.
  get sharks() { return !!this.nurse.shark || !!this.whale.shark; }
  // The whale shark or the submarine, whichever the turtle could visit now.
  get #host() { return this.#now===this.submarine ? this.submarine : this.whale; }
  // Whether the game is steering the turtle in a visit to it, and whether the turtle is on its way to one.
  get gazing() { return this.#host.gazing; }
  get nearing() { return this.#host.coming; }
  // The words that lead to it, and the side of the screen for them.
  get invitation() { return this.#host.visit.invitation; }

  // The animal itself and the parts of it, for each one that's within `far` metres.
  touching(far=sharing.reached) {
    return [this.nurse,this.whale,this.sunfish,this.submarine].filter(a=>a.members[0]?.distance<far).map(a=>a.parts());
  }

  // `quiet` is true when nothing else is about, `turn` when one of these can look for room, `hurry` when something that matters more has started,
  // `alone` is false while something else is about that's as big as a whale shark, `urgent` when the turtle needs air, and `climbing` when it's on its way up.
  advance(turtle,{quiet=true,turn=true,alone=true,hurry=false,urgent=false,climbing=false,air=90}={}) {
    if (!this.#only || this.#only==='nurse') this.nurse.advance(turtle,step,{quiet:quiet && !this.#now,hurry});
    this.#clock += step;
    const now = this.#now;
    if (now) {
      if (now.advance(turtle,step,hurry,climbing || urgent)) {
        this.#now = null;
        if (this.#only) this.#turns[0].at = this.#clock+3;
        else this.#rest(sharing.apart);
      }
      return;
    }
    // Over shallow sand it waits until the turtle is back in deep water.
    const could = this.#turns.filter(t=>this.#clock>=t.at && sandDepth(-turtle.z)>=t.deep), can = could.filter(t=>alone || t.animal!==this.whale);
    this.#shark = could.some(t=>t.animal===this.whale);
    this.#ready = can.length>0;
    if (!can.length || !turn || !quiet || urgent || hurry || air<sharing.air || this.#clock<this.#look) return;
    this.#look = this.#clock+sharing.retry;
    const next = can.find(t=>t.animal.begin(turtle,this.#random));
    if (!next) return;
    this.#now = next.animal;
    this.#ready = false;
    next.at = next.again ? this.#clock+between(next.again,this.#random()) : Infinity;
  }

  // None of them comes for this long.
  #rest(time) { for (const t of this.#turns) t.at = Math.max(t.at,this.#clock+time); }

  // How fast the turtle goes in a visit to a whale shark or the submarine, how it's steered, and the view of the two. Both are always asked,
  // because the steering is still coming back for a moment after one has gone.
  pace(turtle,speed,conditions) { return this.submarine.pace(turtle,this.whale.pace(turtle,speed,conditions),conditions); }
  steer(turtle,across,down) { return this.whale.steer(turtle,across,down) ?? this.submarine.steer(turtle,across,down); }
  swimOn() {
    this.whale.swimOn();
    this.submarine.swimOn();
  }
  // What the turtle does as it waves to one, for motion.js.
  get friend() { return this.#host.visit.friend; }
  view(turtle,narrow) { return this.#host.view(turtle,narrow); }
}
