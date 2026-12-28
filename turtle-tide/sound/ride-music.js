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

// The fourth ride has a piece of its own, whose parts start as the turtle gets to these places along the ride, in metres. Each has its rows, and
// the one it goes back to if the turtle takes longer than that. A word in place of how much is playing is one of the quiet kinds in race-music.js.
const early = 3; // A bar is written a moment before it's heard.
const sinking = [
  // In the sunlight, the violins run up towards the crest.
  {from:0, back:4, rows:[
    ['Dm', '62 - 69 - 74 - 69 -', 2],
    ['Dm', '74 - 72 - 69 - 65 -', 2],
    ['Bb', '65 - 70 - 74 - 70 -', 2],
    ['C',  '67 - 72 - 76 - 72 -', 2],
    ['Dm', '69 - 74 - 77 - 74 -', 2],
    ['F',  '72 - 77 - 76 - 72 -', 2]
  ]},
  // Everyone holds their breath at the top.
  {from:62, back:2, rows:[
    ['Gm', '74 - - - 79 - - -', 0],
    ['Am', '76 - - - - - - -', 0],
    ['Am', '81 - - - - - - -', 0]
  ]},
  // The drop. The horns play low, and keep leaning on a note a half step up.
  {from:88, back:0, rows:[
    ['Dm', '62 . 62 65 - 62 . 60', 1],
    ['Dm', '57 - - 58 - - 57 -', 1],
    ['Bb', '58 . 58 62 - 58 . 57', 1],
    ['Gm', '62 - - 58 - - 57 -', 1],
    ['Dm', '62 . 62 65 - 62 . 60', 1],
    ['Am', '57 - - 60 - - 64 -', 1]
  ]},
  // Between the pillars, in the dark. It creeps, and then climbs.
  {from:158, back:8, rows:[
    ['Dm', '. . 57 - 58 - 57 -', 1],
    ['Dm', '62 - - - 60 - - -', 1],
    ['Gm', '. . 58 - 62 - 58 -', 1],
    ['Am', '57 - - - - - . .', 1],
    ['Bb', '. . 62 - 65 - 62 -', 1],
    ['F',  '60 - - - 57 - - -', 1],
    ['Gm', '62 - 67 - 65 - 62 -', 1],
    ['Am', '64 - - - - - . .', 1],
    ['Dm', '69 - 70 - 69 - 65 -', 2],
    ['Bb', '70 - 74 - 70 - 69 -', 2],
    ['Gm', '70 - - 67 - - 70 -', 2],
    ['Am', '72 - 69 - 64 - - -', 2],
    ['Dm', '74 - 76 - 77 - 76 -', 2],
    ['Bb', '77 - - 74 - - 70 -', 2]
  ]},
  // It's black, and there's almost nothing.
  {from:313, back:0, rows:[
    ['Dm', '. . . . . . . .', 'still']
  ]},
  // The whale's lights, far off.
  {from:334, back:0, rows:[
    ['Dm', '57 - - 69 - - - -', 'call'],
    ['Dm', '69 - - 65 - - 62 -', 'call']
  ]},
  // It goes over.
  {from:351, back:2, rows:[
    ['Bb', '74 - - - 77 - - -', 'awe'],
    ['F',  '77 - - - 81 - - -', 'awe'],
    ['C',  '76 - - - 79 - - -', 'awe']
  ]},
  // Everyone at once, up into the light, and then the tune from the other rides.
  {from:378, back:8, rows:[
    ['Dm', '62 - 65 - 69 - 74 -', 3],
    ['F',  '65 - 69 - 72 - 77 -', 3],
    ['Gm', '67 - 70 - 74 - 79 -', 3],
    ['Bb', '70 - 74 - 77 - 81 -', 3],
    ['Dm', '77 . 77 81 - 77 - 74', 3],
    ['C',  '79 - - 76 - - 79 -', 3],
    ['Bb', '77 . 77 74 - 77 - 81', 3],
    ['C',  '79 - - - 76 - - -', 3],
    ...score.slice(20)
  ]}
];
// The fifth ride's piece is a storm. It holds back at the top of each climb, and everyone comes in for the drop after it.
const falling = [
  ['Dm', '81 - 77 - 74 77 74 -', 3],
  ['Dm', '69 - 74 - 77 - 74 -', 3],
  ['Bb', '70 - 77 - 74 77 74 -', 3],
  ['C',  '79 - 76 - 72 - 76 -', 3],
  ['Gm', '79 - 74 - 70 74 70 -', 3],
  ['Dm', '77 - 74 - 69 - 74 -', 3],
  ['Bb', '74 - 77 - 74 - 70 -', 3],
  ['Am', '76 - 72 - 69 - 72 -', 3]
];
const climbing = [
  ['Dm', '62 - - 65 - - 69 -', 1],
  ['Gm', '67 - - 70 - - 74 -', 1],
  ['Bb', '70 - - 74 - - 77 -', 2],
  ['C',  '72 - - 76 - - 79 -', 2]
];
const holding = [
  ['Bb', '70 - - - 74 - - -', 0],
  ['C',  '72 - 76 - 79 - 76 -', 0]
];
const storming = [
  {from:0, back:2, rows:[
    ['Dm', '62 - - - 69 - - -', 1],
    ['Bb', '65 - - - 70 - - -', 1],
    ['Gm', '67 - 70 - 74 - 70 -', 2],
    ['C',  '72 - 76 - 79 - 76 -', 2]
  ]},
  {from:62, back:0, rows:falling},
  {from:150, back:0, rows:climbing},
  {from:200, back:0, rows:holding},
  {from:222, back:0, rows:falling},
  {from:345, back:0, rows:climbing},
  {from:388, back:0, rows:holding},
  {from:410, back:0, rows:falling},
  {from:520, back:0, rows:climbing},
  {from:560, back:0, rows:holding},
  {from:580, back:0, rows:falling},
  {from:700, back:0, rows:climbing},
  {from:742, back:0, rows:holding},
  // The last drop, and the horns' tune from the race to finish on.
  {from:764, back:0, rows:[...falling.slice(0, 4), ...score.slice(-8)]}
];
// Each part's first row, and the row it goes back to, are places in the whole score.
const placed = parts => ({score: parts.flatMap(part => part.rows), parts: parts.map(({from, back}, i) => {
  const first = parts.slice(0, i).reduce((n, {rows}) => n + rows.length, 0);
  return [Math.max(0, from - early), first, first + back];
})});
const own = {4: placed(sinking), 5: placed(storming)};

// `n` is which ride it's for, from 1, or `swept`.
export const piece = n => {
  if (n === swept) return {bar, windup: 0, lasts: Infinity, score: race, round};
  return {bar: quick(n), windup: 0, lasts: Infinity, round, louder, ...own[n] ?? {score}};
};
