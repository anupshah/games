import { stayFor } from '../screen/reading.js';

// One short message, shared by everything that explains itself in words. It
// starts by the turtle and then moves up under the bars. The low oxygen warning
// isn't in this list, because it always comes first: pass `quiet` while it shows.
export const ranks = ['guide','seek','explore','play','parade','whale','friend','treat','current','ride','stars','wall','litter','ship','danger','bite']; // Later ones win.
const brief = ['explore','play','whale','stars','bite']; // These go as soon as they're out of date, even if there hasn't been time to read them.
export const least = 1.2; // Seconds before the same speaker can say something else.

// The first time a friendly animal comes to swim with the turtle, once for all of them. Distances are in metres and times in seconds.
export const befriending = {
  text:'You can swim with them!\nTurn and see what they do!',
  near:10, // One has to be this near, and in view.
  keeps:2.5 // It stays up for this long once there's been time to read it.
};

export class Invitation {
  words = '';
  #left = 0;

  // `met` is whether there's an animal to swim with, `clear` is false while anything matters more, `showing` is whether the words are
  // on the screen, and `read` is whether there's been time to read them.
  advance({met,clear,showing,read},dt) {
    if (!clear || this.words && !showing && !met || read && (this.#left -= dt)<=0) this.words = '';
    else if (!this.words && met) {
      this.words = befriending.text;
      this.#left = befriending.keeps;
    }
  }
}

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
    const stays = from===this.from ? least : stayFor(this.text);
    const over = brief.includes(this.from) && !this.#said[this.from];
    if (!quiet && !over && this.text && this.age<stays && rank(from)<=rank(this.from)) return;
    this.text = text;
    this.from = from;
    this.age = 0;
  }
}
