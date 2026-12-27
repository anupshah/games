// A slow tune in 4/4. See ../sound/tune.js for how to read the bars.
export const name = 'Big blue';
export const about = 'A very slow, dreamy tune sung by a soft flute in a minor key. The long notes and wide steps leave room for the ocean, like drifting over deep water.';
export const tempo = 60;
export const volume = .76;
export const chords = {
  Gm: [43, 58, 62, 67, 70],
  Eb: [39, 58, 63, 67, 70],
  Bb: [46, 58, 62, 65, 70],
  F:  [41, 57, 60, 65, 69],
  Cm: [36, 55, 60, 63, 67],
  Dm: [38, 57, 60, 62, 65]
};
export const sections = [
  {entrance: true, lead: 'voice', pulse: '. . . 3 . . . 4', bars: [
    ['Gm', '67 - - - 74 - - -'],
    ['Eb', '72 - - 70 67 - - -'],
    ['Bb', '65 - - - 70 - 72 -'],
    ['F',  '69 - - - - - . .'],
    ['Gm', '67 - - - 74 - - -'],
    ['Cm', '75 - - 74 72 - - -'],
    ['Dm', '69 - - - 72 - 69 -'],
    ['Gm', '67 - - - - - . .']
  ]},
  {entrance: true, lead: 'voice', answer: 'bell', pulse: '. 1 . 2 . 3 . 4', bars: [
    ['Eb', '79 - - - 77 - 75 -'],
    ['Bb', '74 - - - - - . .', '. . . . 82 - 86 -'],
    ['Cm', '75 - - - 74 - 72 -'],
    ['Gm', '70 - - - - - . .', '. . . . 79 - 82 -'],
    ['Eb', '. . 67 - 70 - 75 -'],
    ['F',  '77 - - - 72 - - -'],
    ['Dm', '74 - - - - - - -'],
    ['F',  '72 - - - . . . .', '. . . . 84 - 81 -']
  ]},
  {entrance: true, lead: 'bell', pulse: '. . 2 . . . 3 .', bars: [
    ['Gm', '79 - - - 86 - - -'],
    ['Eb', '84 - - 82 79 - - -'],
    ['Bb', '77 - - - 82 - 84 -'],
    ['F',  '81 - - - - - . .']
  ]},
  {lead: 'voice', answer: 'bell', pulse: '. . . 3 . . . 4', bars: [
    ['Gm', '67 - - - 74 - - -'],
    ['Cm', '75 - - 74 72 - - -', '. . . . . . 84 -'],
    ['Dm', '69 - - - 72 - 69 -'],
    ['Gm', '67 - - - - - . .']
  ]},
  {lead: 'bell', bars: [
    ['Eb', '. . . . . . . .'],
    ['Bb', '. . . . 77 - 74 -'],
    ['Cm', '. . . . . . . .'],
    ['Dm', '. . . . . . . .']
  ]}
];
