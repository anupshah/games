import { step } from '../turtle/swim.js';
import { turned } from '../sea/sand.js';

// Distances are in metres and times in seconds.
export const homing = {
  home:28, // The shallows are this far from the start line. The sand is about 7 deep here.
  calm:1 // The compass waits this long after anything that hides it.
};
const beach = Math.PI; // The shore is towards +Z, all the way along.
export const farOut = ({z})=>Math.max(0,-z-homing.home);

// Where the beach is as the turtle swims, for the compass.
export class Homeward {
  shown = false;
  angle = 0; // How far to turn to face it, in degrees. Left is negative.
  #hush = homing.calm;

  // `quiet` is false while something else needs the player's attention.
  advance(body,quiet) {
    this.#hush = quiet ? Math.max(0,this.#hush-step) : homing.calm;
    this.shown = !this.#hush;
    // The screen faces the way the turtle's yaw does, which is a little behind its heading in a turn.
    this.angle = turned(beach-body.yaw)*180/Math.PI;
  }
}
