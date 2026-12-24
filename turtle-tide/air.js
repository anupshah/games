import { lowAir } from './heartbeat.js';
import { step } from './swim.js';

export const capacity = 90; // Seconds.
const full = capacity / step;
export const exhaleDuration = .15;
const exhaleTicks = Math.round(exhaleDuration / step);
const breathTicks = Math.round(1 / step);

export class Air {
  // Count air and breath timing in simulation steps so the warning and
  // depletion boundaries are reached precisely after fixed-step updates.
  #remaining = full;
  #age = 0;
  #breathStart = full;

  constructor(level = capacity) { this.#remaining = Math.round(level/step); }

  get level() { return this.#remaining * step; }
  get breathing() { return this.#age > 0; }
  get age() { return this.#age * step; }

  get warning() {
    if (this.breathing) return '';
    if (this.#remaining <= 6 / step) return 'urgent';
    if (this.#remaining <= lowAir / step) return 'up';
    return '';
  }

  // Litter takes some, but never leaves less than `least`, and nothing in the middle of a breath. Returns how
  // many seconds it took.
  take(seconds,least) {
    if (this.breathing) return 0;
    const taken = Math.max(0,Math.min(Math.round(seconds/step),this.#remaining-Math.round(least/step)));
    this.#remaining -= taken;
    return taken*step;
  }

  // One step's worth more, while a bag has hold of a flipper.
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
        this.#remaining = full;
      } else if (this.#age > exhaleTicks) {
        this.#remaining = this.#breathStart +
          (full - this.#breathStart) * (this.#age - exhaleTicks) / (breathTicks - exhaleTicks);
      }
    } else {
      this.#age = 0;
      if (!held) this.#remaining = Math.max(0, this.#remaining - 1);
    }
  }
}
