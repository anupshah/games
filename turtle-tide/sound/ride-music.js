import { bar, score as race } from './race-music.js';

// An original piece for the fast rides, for the same players as the race's, whose instruments and drums in race-music.js it uses. It's in the
// same key, so it fits Golden trail and the fish too, and it's quicker: a bar takes less than a second, and less again in each harder ride.
// There's no countdown, and nobody knows how long a ride will take, so it goes round until the turtle comes out of the far end.
const quick = n => (97 - 5*n) / 100; // How many seconds a bar lasts in ride `n`.

// The rows are like the ones in race-music.js: a chord, the tune in sixteenth notes, and how much is playing.
export const score = [
  // The horns have a short, jumping tune.
  ['Dm', '62 . 62 65 - 69 - -', 1],
  ['C',  '67 - 64 - 60 - . .', 1],
  ['Dm', '62 . 62 65 - 69 - 74', 1],
  ['Bb', '70 - - 69 - - 65 -', 1],
  ['Gm', '67 . 67 70 - 74 - -', 1],
  ['Dm', '69 - 65 - 62 - . .', 1],
  ['Bb', '65 . 65 70 - 74 - 77', 1],
  ['C',  '76 - - 72 - - 67 -', 1],
  // The violins run with it.
  ['Dm', '74 - 69 - 74 - 77 -', 2],
  ['F',  '77 - 76 - 72 - 69 -', 2],
  ['Bb', '70 - 74 - 77 - 74 -', 2],
  ['C',  '72 - - 76 - - 79 -', 2],
  ['Dm', '77 - 74 - 69 - 74 -', 2],
  ['Gm', '70 - 74 - 79 - 77 -', 2],
  ['Am', '76 - 72 - 69 - 72 -', 2],
  ['C',  '76 - - - 79 - - -', 2],
  // A held breath, which climbs.
  ['Dm', '. . . . 62 - 65 -', 0],
  ['Bb', '70 - - - 69 - 65 -', 0],
  ['Gm', '67 - - - 70 - 74 -', 0],
  ['C',  '72 - 74 - 76 - 79 -', 0],
  // Everyone.
  ['Dm', '74 . 74 77 - 74 - 69', 3],
  ['Dm', '74 - 77 - 76 - 74 -', 3],
  ['Bb', '77 . 77 74 - 70 - 74', 3],
  ['F',  '72 - - 77 - - 76 -', 3],
  ['Gm', '74 . 74 79 - 77 - 74', 3],
  ['Dm', '77 - - 74 - - 69 -', 3],
  ['Bb', '70 - 74 - 77 - 79 -', 3],
  ['C',  '79 - - 76 - - 72 -', 3],
  ['Dm', '77 . 77 74 - 77 - 81', 3],
  ['F',  '72 - 77 - 76 - 72 -', 3],
  ['Bb', '74 - - 77 - - 74 -', 3],
  ['C',  '76 - - 79 - - 76 -', 3]
];
export const round = 8; // After the last row it goes back to this one.
const louder = {horn: .19, violins: .12, run: .12, shiver: .12}; // A phone's small speaker plays these players but hardly any of the drums, so they're louder than in a race.

// The great current has the race's own piece, which goes round in the same way.
export const swept = 'swept'; // Never a number, because each ride has one.

// `n` is which ride it's for, from 1, or `swept`.
export const piece = n => n === swept ? {bar, windup: 0, lasts: Infinity, score: race, round} : ({bar: quick(n), windup: 0, lasts: Infinity, score, round, louder});
