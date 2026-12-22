import { plenty, resting, short, starting } from './energy.js';
import { pace } from './race.js';
import { reading } from './reading.js';
import { clamp, smooth } from './swim.js';

// How hard the turtle is swimming, from 0 to 1. The music, the flippers and the
// tired look all follow it, and it never changes where the turtle goes. Every
// value that sets how it feels is here. Times are in seconds.
export const settling = 3; // For most of a change in effort, so one fish is a gentle change.
// How long the flippers take to sweep, then to glide, for each amount of effort.
// The middle one is a dive's starting energy.
export const strokes = {
  tired:{effort:0, sweep:2.3, glide:1.3},
  normal:{effort:(starting-resting)/(1-resting), sweep:1.9, glide:.6},
  lively:{effort:1, sweep:1.45, glide:.35}
};
export const tiring = [.22,starting]; // Fully tired at the first energy, and not at all at the second.
// The music is furthest off key at the first energy, and in tune from the
// second, where the bar turns green.
export const drifting = {
  energy:[.22,plenty/100], away:2.5, back:.4,
  plain:.6 // It's clearly off key from here. The next fish sparkles as it brings the tune back.
};
export const perking = {
  last:2.6, // A fish perks a tired turtle up for this long.
  effort:.8 // How hard it swims then, if it was fully tired.
};
export const lookingBack = {
  below:.33, // Only with less energy than this, soon after the bar turns amber.
  first:3, // The wait for the first one.
  every:[9,14], // The wait after that, picked at random.
  patience:4, // How much longer it waits for an arrow, so the arrow gets its turn.
  calm:2, // The shortest wait after a warning, a breath or an animal.
  turn:.9, // To turn the head round, and again to turn it back.
  hold:2.4, // Looking at the player.
  hurry:.3, // To turn back when something needs the player's attention.
  bubbles:4,
  apart:.42 // Between bubbles.
};
// What it says, so a new player learns why it's tired.
const plea = 'More fish, please!\nI need energy';
export const asking = {
  words:plea,
  look:2, // On this look back at red in a dive, or on the next one if that's cut short.
  hold:4.6, // It looks at the player for longer then, so there's time to read.
  read:reading(plea), // It has been said once it has been up for this long.
  dives:3 // It stops after saying it in this many dives.
};

const from = energy => clamp((energy-resting)/(1-resting),0,1);
const near = (value,target,dt,time) => value+(target-value)*(1-Math.exp(-dt/time));

export class Effort {
  level = strokes.normal.effort; // The music follows this.
  tired = 0;
  perk = 0;
  drift = 0; // How far off key the music is, from 0 to 1.
  side = 1; // 1 looks back over the right flipper, -1 over the left.
  rush = 0; // How much of a race's speed there is, from 0 to 1.
  asked = false; // True once it has asked for fish.
  puff = false; // True on the step a slow bubble leaves its mouth.
  #pull = this.level; #cheer = 0; #strength = 0;
  #wait = lookingBack.first; #turned = 0; #held = 0; #looking = false; #puffs = 0;
  #still = false; #reds = 0; #asking = false;
  #every;

  constructor(every=lookingBack.every) { this.#every = every; }

  // How far round it has turned to look back, from 0 to 1.
  get look() { return this.#still ? 0 : smooth(0,1,this.#turned); }

  // True while its words should show.
  get asks() { return this.#asking && this.#turned===1; }

  // How far its eyelids are down, with one slow blink while it looks back. They
  // lift a little then, so its eyes can be seen.
  get lids() {
    const blink = smooth(.9,1.25,this.#held)*smooth(1.75,1.35,this.#held);
    return Math.min(1,.62*this.tired*(1-this.perk)*(1-.45*this.look)+.55*blink*this.look);
  }

  // Seconds to sweep and to glide at the moment.
  get stroke() {
    const {tired,normal,lively} = strokes, e = this.#pull;
    const [a,b] = e<normal.effort ? [tired,normal] : [normal,lively];
    const t = (e-a.effort)/(b.effort-a.effort);
    const at = name=>{
      const usual = a[name]+(b[name]-a[name])*t;
      return usual+(pace.stroke[name]-usual)*this.rush;
    };
    return {sweep:at('sweep'), glide:at('glide')};
  }

  // A fish perks up a tired turtle straight away. This returns true if it also
  // brings back a tune that had gone clearly off key.
  cheer() {
    const rescue = this.#cheer<=0 && this.drift>=drifting.plain;
    this.#strength = Math.max(this.tired,this.#cheer>0 ? this.#strength : 0);
    this.#cheer = perking.last;
    return rescue;
  }

  // `brisk` is for a climb, a breath or a warning, which never look tired.
  // `urgent` is for a warning alone, which has music that's in tune. `clear` is
  // false when it shouldn't look back, and `pointing` is true while an arrow
  // shows the way. `turn` is the steering, and `rush` is a race's. `chatty` is true if it may ask
  // for fish, and with `still` it asks without turning round. Pass `wanted` for an
  // effort that doesn't come from energy.
  advance(energy,dt,{brisk=false,urgent=false,clear=false,pointing=false,turn=0,rush=0,chatty=false,still=false,wanted=from(energy)}={}) {
    this.rush = rush;
    this.#still = still;
    if (!chatty) this.#asking = false;
    this.level = near(this.level,wanted,dt,settling);
    const tired = brisk ? 0 : 1-smooth(...tiring,energy);
    this.tired = near(this.tired,tired,dt,tired<this.tired ? .3 : 1.2);
    this.#cheer -= dt;
    const cheering = this.#cheer>0;
    this.perk = near(this.perk,cheering ? this.#strength : 0,dt,cheering ? .15 : .7);
    const drift = urgent || cheering ? 0 : 1-smooth(...drifting.energy,energy);
    this.drift = near(this.drift,drift,dt,drift<this.drift ? drifting.back : drifting.away);
    const {normal} = strokes, least = brisk ? normal.effort : 0;
    const boost = cheering ? normal.effort+(perking.effort-normal.effort)*this.#strength : 0;
    const pull = Math.max(this.level,least,boost);
    this.#pull = near(this.#pull,pull,dt,pull>this.#pull ? .25 : 1);
    this.#lookBack(clear && !brisk && !cheering,energy,pointing,turn,chatty,dt);
  }

  #lookBack(clear,energy,pointing,turn,chatty,dt) {
    const {first,calm,patience,turn:time,hold,hurry,bubbles,apart} = lookingBack;
    this.puff = false;
    if (!clear) this.#stop();
    if (this.#looking) {
      this.#turned = Math.min(1,this.#turned+dt/time);
      if (this.#turned<1) return;
      this.#held += dt;
      if (this.#puffs<bubbles && this.#held>=.3+this.#puffs*apart) {
        this.#puffs++;
        this.puff = !this.#still;
      }
      if (this.#held>=(this.#asking ? asking.hold : hold)) this.#stop();
      return;
    }
    if (this.#turned) {
      this.#turned = Math.max(0,this.#turned-dt/(clear ? time : hurry));
      return;
    }
    if (energy>=lookingBack.below) this.#wait = Math.max(this.#wait,first);
    else if (!clear) this.#wait = Math.max(this.#wait,calm);
    else if ((this.#wait -= dt)<=(pointing ? -patience : 0)) {
      const [least,most] = this.#every;
      this.#wait = least+(most-least)*Math.random();
      this.side = Math.abs(turn)>.2 ? Math.sign(turn) : Math.random()<.5 ? -1 : 1;
      this.#looking = true;
      this.#held = this.#puffs = 0;
      const red = Math.round(energy*100)<short;
      if (red) this.#reds++;
      this.#asking = chatty && red && !this.asked && this.#reds>=asking.look;
    }
  }

  #stop() {
    if (this.#asking && this.#held>=asking.read) this.asked = true;
    this.#looking = this.#asking = false;
  }
}
