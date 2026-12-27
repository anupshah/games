import { clamp, smooth } from '../sea/sand.js';

// A jellyfish has touched the turtle: small threads of lightning run over its shell and flippers for about a second. This is when, and
// zap-body.js draws it. Every value is here, in seconds. It gets brighter once and fades once, so nothing flashes.
export const zapping = {
  lasts:1.15,
  comes:.12, goes:.35, // How long it takes to get to its brightest, and to fade.
  holds:1.05, // In an ordinary swim, the end of the dive waits this long, so the player sees what happened.
  drifts:.9 // How fast the turtle moves away meanwhile, in metres a second.
};
// How bright it is, `age` seconds after the touch.
export const charge = age=>smooth(0,zapping.comes,age)*smooth(zapping.lasts,zapping.lasts-zapping.goes,age);

export class Zap {
  age = Infinity;
  #ends = null; // What happens once the player has seen it.
  get bright() { return charge(this.age); }
  // Whether the turtle is waiting for the end of the dive. Nothing else can happen to it then.
  get holding() { return !!this.#ends; }
  // `ends` is for one that ends the dive.
  begin(ends=null) {
    this.age = 0;
    this.#ends = ends;
  }
  // Returns what `begin` was given, once it's time for it.
  advance(dt) {
    this.age += clamp(dt,0,.1);
    if (!this.#ends || this.age<zapping.holds) return null;
    const ends = this.#ends;
    this.#ends = null;
    return ends;
  }
}
