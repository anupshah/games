import { smooth } from '../turtle/swim.js';

// How long any message stays by the turtle, and how it gets there and away
// again. Every message uses this, whatever draws it. Times are in seconds.
export const timing = {
  rate:3, // Words a child reads each second.
  least:1.5, // Even one word stays this long.
  arrive:.2, // To appear.
  leave:.6, // To move from the turtle up to its usual place.
  bigger:1.35 // The most it grows while it's by the turtle.
};

// Long enough to read the text once.
export function reading(text) {
  const words = text.split(/\s+/).filter(word=>/[\p{L}\p{N}]/u.test(word)).length;
  return Math.max(timing.least,words/timing.rate);
}

// How long something that goes away by itself has to stay, so that what's on it can be read. `text` can be a list of
// what it might say, for a time that suits them all. `least` is for one with a reason to stay longer, and `pause` is
// added to the time it takes to read.
export function stayFor(text,least=0,pause=0) {
  return Math.max(least,timing.arrive+Math.max(...[].concat(text).map(reading))+pause);
}

// Where a message is once it has been up for `age` seconds. `home` runs from 0,
// by the turtle, to 1, in its usual place. With `still` it fades out of one and
// into the other. With `up` it appears in its usual place and stays there.
export function stage(text,age,still,up=false) {
  const settled = stayFor(text);
  const home = smooth(settled,settled+timing.leave,age), arrived = smooth(0,timing.arrive,age);
  if (up) return {home:1, alpha:arrived, size:1};
  if (still) return {home:Number(home>=.5), alpha:arrived*Math.abs(1-2*home), size:1};
  return {home, alpha:arrived, size:.7+.3*arrived};
}
