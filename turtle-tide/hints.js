import { reading, timing } from './reading.js';

// One short message, shared by everything that explains itself in words. It
// starts by the turtle and then moves up under the bars. The low oxygen warning
// isn't in this list, because it always comes first: pass `quiet` while it shows.
export const ranks = ['guide','air','whale','friend','treat','current','ride','stars','wall','litter','ship','danger','bite']; // Later ones win.
const brief = ['whale','bite']; // These go as soon as they're out of date, even if there hasn't been time to read them.
export const least = 1.2; // Seconds before the same speaker can say something else.

const rank = from=>ranks.indexOf(from);

export class Hints {
  text = '';
  from = ''; // Which of `ranks` is speaking.
  age = 0; // How long the text has been up.
  #said = {};

  // What this one has to say from now on, or '' for nothing.
  say(from,text) { this.#said[from] = text; }

  // `quiet` clears the message at once. Otherwise only something more important
  // ends one before there's been time to read it.
  advance(dt,quiet=false) {
    this.age += dt;
    const from = quiet ? '' : ranks.findLast(name=>this.#said[name]) ?? '', text = from && this.#said[from];
    if (text===this.text) return;
    const stays = from===this.from ? least : timing.arrive+reading(this.text);
    const over = brief.includes(this.from) && !this.#said[this.from];
    if (!quiet && !over && this.text && this.age<stays && rank(from)<=rank(this.from)) return;
    this.text = text;
    this.from = from;
    this.age = 0;
  }
}
