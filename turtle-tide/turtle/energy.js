import { clamp, near } from './swim.js';

// Energy runs from 0 to 1. Every value that sets how it feels is here.
export const starting = .4;
export const reward = .05; // For each fish.
export const snack = .02; // For each pale jellyfish, which is mostly water.
export const resting = .2; // It never falls below this.
export const fade = 45; // Seconds for the energy above resting to fall by about two thirds.
export const slowest = 3.4; // Metres a second, at resting energy.
export const fastest = 5; // At full energy.
export const curve = 1; // Below 1, the first fish add the most speed. Above 1, the last ones do.
export const settling = 1; // Seconds for most of a change in speed.
// The bar is green from here up, on its scale of 0 to 100. It's below the
// starting energy, or the bar would throb from the first second of a dive.
export const plenty = 35;
export const short = 25; // Amber from here, and soft red below it.

// How far above resting a level is, from 0 to 1.
export const above = level => clamp((level-resting)/(1-resting),0,1);
export function pace(level) {
  return slowest + (fastest-slowest)*above(level)**curve;
}

export class Energy {
  // `lasts` is how many times as long it takes to fade, which rides.js works out from the rings.
  constructor(level=starting,lasts=1) {
    this.level = level;
    this.lasts = lasts;
    this.speed = pace(level);
  }

  feed(amount=reward) { this.level = Math.min(1,this.level+amount); }
  tire(amount) { this.level = Math.max(resting,this.level-amount); }

  // `full` holds it at the top, for a race.
  advance(dt,full=false) {
    this.level = full ? 1 : resting + (this.level-resting)*Math.exp(-dt/(fade*this.lasts));
    this.speed = near(this.speed,pace(this.level),dt,settling);
    return this.speed;
  }
}
