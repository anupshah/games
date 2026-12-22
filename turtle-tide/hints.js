// One short line of text under the bars, shared by everything that explains
// itself in words. The low oxygen warning isn't in this list, because it always
// comes first: pass `quiet` while it shows.
export const ranks = ['guide','treat','danger']; // Later ones win.
export const least = 1.2; // Seconds a line stays, unless something more important comes.

const rank = from=>ranks.indexOf(from);

export class Hints {
  text = '';
  from = ''; // Which of `ranks` is speaking.
  #said = {}; #age = 0;

  // What this one has to say from now on, or '' for nothing.
  say(from,text) { this.#said[from] = text; }

  // `quiet` clears the line at once.
  advance(dt,quiet=false) {
    this.#age += dt;
    const from = quiet ? '' : ranks.findLast(name=>this.#said[name]) ?? '', text = from && this.#said[from];
    if (text===this.text) return;
    if (!quiet && this.text && this.#age<least && rank(from)<=rank(this.from)) return;
    this.text = text;
    this.from = from;
    this.#age = 0;
  }
}
