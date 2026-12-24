import { NurseShark } from './nurse-shark.js';
import { randomSource } from './outcrops.js';
import { between, sandDepth } from './sand.js';
import { Submarine, cruising } from './submarine.js';
import { Sunfish, drifting } from './sunfish.js';
import { step } from './swim.js';
import { WhaleShark, gliding } from './whale-shark.js';

// The gentle ones: a grey nurse shark, a whale shark, an ocean sunfish and a little submarine. Nothing here can end a
// dive or start a warning. This decides when each can come, and their own files say how they
// behave. Distances are in metres and times in seconds.
export const sharing = {
  apart:45, // The least time between two of them over deep water.
  waits:12, // Once one is due over deep water, other animals wait this long for it,
  yields:45, // and then have this long to themselves.
  retry:.5, // The wait to look for room again.
  air:34, // The least oxygen for one to come.
  near:26, // Nothing else comes while the turtle is this near a grey nurse shark,
  reached:4 // and it can only touch one that's this near.
};
export const kinds = ['nurse','whaleshark','sunfish','submarine'];

export class Harmless {
  #random; #clock = 0; #look = 0; #turns; #since = 0; #now = null; #only; #ready = false;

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
      : [[this.whale,gliding],[this.sunfish,drifting],[this.submarine,cruising]].map(([animal,{some,first,deep}],i)=>({animal,deep,at:chances[2*i]<some ? between(first,chances[2*i+1]) : Infinity}));
  }

  // Whether other animals should wait, because it's time for one of these and the water here is deep enough.
  get due() { return !this.#now && this.#ready; }
  // Whether the turtle is with one, so that nothing else should come. One that's leaving doesn't count, or a
  // child who followed it would have the sea to themselves for the whole dive.
  get busy() { return this.#now?.members[0]?.leaving===false || this.nurse.members.some(m=>m.distance<sharing.near); }
  // Whether a harmless shark is about.
  get sharks() { return !!this.nurse.shark || !!this.whale.shark; }
  get gazing() { return this.whale.gazing; }

  // The animal itself and the parts of it, for each one that's within `far` metres.
  touching(far=sharing.reached) {
    return [this.nurse,this.whale,this.sunfish,this.submarine].filter(a=>a.members[0]?.distance<far).map(a=>a.parts());
  }

  // `quiet` is true when nothing else is about, `hurry` when something that matters more has started,
  // `urgent` when the turtle needs air, and `climbing` when it's on its way up.
  advance(turtle,{quiet=true,hurry=false,urgent=false,climbing=false,air=90}={}) {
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
    if ((this.#look -= step)>0) return;
    this.#look = sharing.retry;
    // Over shallow sand it waits until the turtle is back in deep water.
    const turn = this.#turns.find(t=>this.#clock>=t.at && sandDepth(-turtle.z)>=t.deep);
    if (!this.#ready) this.#since = this.#clock;
    this.#ready = !!turn;
    if (!turn) return;
    if (this.#clock>this.#since+sharing.waits) {
      this.#rest(sharing.yields);
      this.#ready = false;
    } else if (quiet && !urgent && !hurry && air>=sharing.air && turn.animal.begin(turtle,this.#random)) {
      this.#now = turn.animal;
      this.#ready = false;
      turn.at = Infinity;
    }
  }

  // None of them comes for this long.
  #rest(time) { for (const t of this.#turns) t.at = Math.max(t.at,this.#clock+time); }

  // How fast the turtle goes beside a whale shark.
  pace(turtle,speed,blocked) { return this.whale.pace(turtle,speed,blocked,step); }
  view(turtle,narrow,still,dt) { return this.whale.view(turtle,narrow,still,dt); }
}
