import { stayFor, stayToTap } from '../screen/reading.js';

// What a new player reads once they've learnt to catch fish: where to go next, and then how to find the way back. It's said once.
export const exploring = {
  deeper:'Go deeper to find more creatures!',
  map:'Tap the map :map:\nto see the way to shore',
  keeps:1.2 // Seconds that each one stays up for after there's been time to read it.
};

export class Explore {
  words = '';
  #next = 'deeper';

  // Whether the button for the map should stand out.
  get calls() { return !!this.words && this.#next==='map'; }
  // The player has opened the map, so they needn't be asked to. Returns whether that was the end of it.
  opened() {
    if (!this.calls) return false;
    this.words = '';
    return true;
  }
  // `ready` is whether nothing else is about, for one to come up, `clear` is false while anything matters more, `map` is whether the button for the
  // map shows, and `age` is how long the words have been on the screen. Returns true once both have been read.
  advance({ready,clear,map,age}) {
    if (!clear) this.words = '';
    else if (this.words && age>=(this.calls ? stayToTap : stayFor)(this.words)+exploring.keeps) {
      this.words = '';
      if (this.#next==='map') return true;
      this.#next = 'map';
    }
    if (!this.words && clear && ready && (map || this.#next==='deeper')) this.words = exploring[this.#next];
    return false;
  }
}
