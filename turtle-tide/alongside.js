import { turned } from './sand.js';
import { clamp, step } from './swim.js';

// How the turtle meets someone alongside while the player goes on steering. It's drawn gently into place, and steering only moves it
// a little. Nobody knows that they'd have to let go to see what happens. A hard turn away that's held, or a real climb, ends it.
// Climbing always works at once. Every value is here. Distances are in metres and times in seconds.
export const staying = {
  hard:.7, // Steering away at least this hard, from 0 to 1,
  holds:1.7, // for this long. Someone who only wants to look round lets go of a key sooner.
  climb:.4, // Steering up at least this hard is a climb. A phone that's held a little off level is less.
  lasts:.8, // The turtle goes up at once, and the meeting is over after this long. So a tap doesn't end it.
  share:.25, // How much of the player's own steering is left.
  turns:1.8, across:.35, most:.6, // How firmly it's turned, how far for each metre it's out of place, and the furthest, in radians.
  dives:.5, deepest:.6 // The same for up and down, as a share of full speed.
};

export const climbs = down=>down<=-staying.climb;

export class Staying {
  #turned = 0; #climbed = 0;
  begin() { this.#turned = this.#climbed = 0; }

  // Whether the player would rather go. `out` is the way that leads away: 1 is right, -1 is left and 0 is either.
  leaves(across,down,out=0) {
    this.#turned = (out ? across*out : Math.abs(across))>=staying.hard ? this.#turned+step : 0;
    this.#climbed = climbs(down) ? this.#climbed+step : 0;
    return this.#turned>=staying.holds || this.#climbed>=staying.lasts;
  }
}

// What to steer instead of `across` and `down`, for a turtle that should face `yaw`, `aside` metres further right and `lower` metres down.
export function drawn(body,{yaw,aside=0,lower=0},across,down) {
  if (climbs(down)) return [across,down];
  const {share,turns,most,dives,deepest} = staying, way = yaw+clamp(staying.across*aside,-most,most);
  return [clamp(turns*turned(way-body.heading)+share*across,-1,1),clamp(clamp(dives*lower,-deepest,deepest)+share*down,-1,1)];
}
