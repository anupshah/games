import { step } from '../turtle/swim.js';

// What comes next. Each animal, race and ride keeps its own time and knows what room it needs. Once its time has come it's due, and
// then it's asked here in turn whether it can start: the one that has waited longest first. One that finds no room just waits for its
// next turn, so nothing that's only due ever holds up the rest.
export const every = .6; // How often each one has a turn, in seconds.
export const keeps = 6; // How long the sea is kept for one that only needs a moment, such as for some small fish to leave.
export const lead = 30; // How long each one that a dive starts with has the sea to itself, while it could come.

export class Turns {
  next = ''; // Whose turn it is in this step.
  #since = new Map(); #alone = {}; #kept = ''; #until = 0; #queue = []; #clock = 0; #again = 0;

  // Keep the sea for a moment for one that would nearly start now. It only gets this once, until it has come.
  keep(name) {
    if (this.#kept===name) return;
    this.#kept = name;
    this.#until = this.#clock+keeps;
  }

  // `due` names the ones that are due. Those in `first` go ahead of the rest, in that order, and for a while the rest wait for each. That
  // only counts while `open` is true, when nothing else is going on. Call this once in every step of a dive.
  advance(due,first=[],open=true) {
    this.#clock += step;
    for (const name of this.#since.keys()) if (!due.includes(name)) {
      this.#since.delete(name);
      if (this.#kept===name) this.#kept = '';
    }
    for (const name of due) if (!this.#since.has(name)) this.#since.set(name,this.#clock);
    const kept = this.#clock<this.#until && this.#kept;
    const alone = first.find(name=>due.includes(name) && !(this.#alone[name]>=lead));
    if (alone && open) this.#alone[alone] = (this.#alone[alone] ?? 0)+step;
    if (!this.#queue.length && this.#clock>=this.#again) {
      this.#again = this.#clock+every;
      const early = name=>first.includes(name) ? first.indexOf(name) : first.length;
      this.#queue = alone ? [alone] : kept ? [kept] : [...due].sort((a,b)=>early(a)-early(b) || this.#since.get(a)-this.#since.get(b));
    }
    this.next = this.#queue.shift() ?? '';
  }
}
