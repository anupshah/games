import { lowAir } from './heartbeat.js';
import { step } from './swim.js';

export const capacity = 90; // Seconds, for a turtle that has no rings yet.
export const exhaleDuration = .15;
const exhaleTicks = Math.round(exhaleDuration / step);
const breathTicks = Math.round(1 / step);

export class Air {
  // Count air and breath timing in simulation steps so the warning and
  // depletion boundaries are reached precisely after fixed-step updates.
  #full;
  #remaining;
  #age = 0;
  #breathStart;

  // `full` is the most this turtle can hold.
  constructor(level = capacity,full = Math.max(capacity,level)) {
    this.#full = Math.round(full/step);
    this.#remaining = this.#breathStart = Math.min(this.#full,Math.round(level/step));
  }

  get level() { return this.#remaining * step; }
  get full() { return this.#full * step; }
  get breathing() { return this.#age > 0; }
  get age() { return this.#age * step; }

  get warning() {
    if (this.breathing) return '';
    if (this.#remaining <= 6 / step) return 'urgent';
    if (this.#remaining <= lowAir / step) return 'up';
    return '';
  }

  // The turtle can hold more from now on, and it has that much more at once.
  grow(full) {
    const more = Math.max(0,Math.round(full/step)-this.#full);
    this.#full += more;
    this.#breathStart += more;
    if (this.#remaining) this.#remaining += more;
  }

  // Litter takes some, but never leaves less than `least`, and nothing in the middle of a breath. Returns how
  // many seconds it took.
  take(seconds,least) {
    if (this.breathing) return 0;
    const taken = Math.max(0,Math.min(Math.round(seconds/step),this.#remaining-Math.round(least/step)));
    this.#remaining -= taken;
    return taken*step;
  }

  // One step's worth more, while a bag or some rings have hold of the turtle.
  drain() {
    if (!this.breathing) this.#remaining = Math.max(0,this.#remaining-1);
  }

  // `held` is for a fast ride, which takes no oxygen.
  advance(clearance,held=false) {
    if (this.#remaining === 0) return;

    // Enter on actual surface contact. A small tolerance on exit lets a
    // passing ripple or the turtle's head motion leave a breath intact.
    if (clearance >= 0 || (this.breathing && clearance >= -.04)) {
      if (!this.breathing) this.#breathStart = this.#remaining;
      this.#age++;
      if (this.#age >= breathTicks) {
        this.#remaining = this.#full;
      } else if (this.#age > exhaleTicks) {
        this.#remaining = this.#breathStart +
          (this.#full - this.#breathStart) * (this.#age - exhaleTicks) / (breathTicks - exhaleTicks);
      }
    } else {
      this.#age = 0;
      if (!held) this.#remaining = Math.max(0, this.#remaining - 1);
    }
  }
}
