import { capacity } from './turtle/air.js';
import { starting } from './turtle/energy.js';

export class GameState {
  #values = {
    phase:'ready', score:0, best:0, beat:null, air:capacity, full:capacity, energy:starting, rings:0, lastRide:0, loops:null, extra:0, stamina:0, race:0, racing:'', riding:'', ride:0, top:0, along:0, stars:0, retry:false, warning:'', breathing:false,
    seconds:600, cue:'', hint:'', hinting:'', reason:'', place:0, next:null, aim:null, map:null, practice:0, jellyfish:0, shark:0, friends:0, faces:0, hellos:0, giants:0, walls:0, bags:0, snares:0, nets:0, learnt:4, welcomed:1, joined:1, coached:1, mapped:1, shell:'olive', prizes:0, night:'', paraded:0, snag:'', lost:0, visiting:'', asking:false, learning:'', novice:false, sound:true, music:true,
    tilting:true, tiltable:false, tilt:false, steering:'keys'
  };
  #watchers = new Map();

  get phase() { return this.#values.phase; }
  get sound() { return this.#values.sound; }
  get music() { return this.#values.music; }
  // Whether the player has left tilting on, and whether it can be used now. `tiltable` is whether the phone can feel it at all.
  get tilting() { return this.#values.tilting; }
  get tiltable() { return this.#values.tiltable; }
  get tilt() { return this.#values.tilt; }
  get steering() { return this.#values.steering; }
  get breathing() { return this.#values.breathing; }
  get cue() { return this.#values.cue; }
  get air() { return this.#values.air; }
  // The most oxygen the turtle can have.
  get full() { return this.#values.full; }
  // The number of the last fast ride that the turtle started, or 0.
  get lastRide() { return this.#values.lastRide; }
  // The most rings in one try of each fast ride, as [rings, of], or null before the first one. `extra` is the seconds of oxygen they give, and `stamina` of energy.
  get loops() { return this.#values.loops; }
  get extra() { return this.#values.extra; }
  get stamina() { return this.#values.stamina; }
  get score() { return this.#values.score; }
  get best() { return this.#values.best; }
  // The best score before a dive that's being carried on with, or null for a new one.
  get beat() { return this.#values.beat; }
  get reason() { return this.#values.reason; }
  get place() { return this.#values.place; }
  get practice() { return this.#values.practice; }
  get novice() { return this.#values.novice; }
  // How many times each danger has been explained.
  get jellyfish() { return this.#values.jellyfish; }
  get shark() { return this.#values.shark; }
  // How many times divers have asked the turtle over.
  get friends() { return this.#values.friends; }
  // How many times a humpback has looked at the turtle and waved goodbye.
  get faces() { return this.#values.faces; }
  // How many whole visits to the submarine there have been, up to as many as its words come for.
  get hellos() { return this.#values.hellos; }
  // The same for a whale shark.
  get giants() { return this.#values.giants; }
  // How many walls of jellyfish have been explained.
  get walls() { return this.#values.walls; }
  // Whether the player has met a plastic bag before.
  get bags() { return this.#values.bags; }
  // The same for the rings from a pack of drinks.
  get snares() { return this.#values.snares; }
  // Whether the turtle has been through a fishing net before.
  get nets() { return this.#values.nets; }
  // How many steps of "Here's how to swim" are finished.
  get learnt() { return this.#values.learnt; }
  // Whether the player has had the welcome.
  get welcomed() { return this.#values.welcomed; }
  // Whether the player has read that they can swim with the friendly animals.
  get joined() { return this.#values.joined; }
  // Whether the player has read what fast rides are for.
  get coached() { return this.#values.coached; }
  // Whether the player has read where to go next and what the map is for.
  get mapped() { return this.#values.mapped; }
  // The shell the player last put on or won, and the most pages in the ocean book that one has been given for.
  get shell() { return this.#values.shell; }
  get prizes() { return this.#values.prizes; }
  // 'day' or 'night', or '' for a player who hasn't chosen yet and so dives by day.
  get night() { return this.#values.night; }
  // Whether the player has had the parade for the golden shell.
  get paraded() { return this.#values.paraded; }
  // The animal in the "What is this?" panel, while a dive is paused for it.
  get learning() { return this.#values.learning; }
  get asking() { return this.#values.asking; }
  get map() { return this.#values.map; }
  get next() { return this.#values.next; }
  // The one thing to come back for, from next-goal.js, while play is stopped.
  get aim() { return this.#values.aim; }
  get warning() { return this.#values.warning; }
  get snag() { return this.#values.snag; }
  // Whether the game is steering the turtle round a family of whales.
  get visiting() { return this.#values.visiting; }
  get seconds() { return this.#values.seconds; }

  watch(key,render) {
    if (!this.#watchers.has(key)) this.#watchers.set(key,[]);
    this.#watchers.get(key).push(render);
    render(this.#values[key]);
  }

  update(changes) {
    const keys = Object.keys(changes).filter(key=>changes[key]!==this.#values[key]);
    Object.assign(this.#values,changes);
    for (const key of keys) {
      for (const render of this.#watchers.get(key) ?? []) render(this.#values[key]);
    }
  }
}
