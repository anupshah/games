// A bouncy tune in 4/4. See ../sound/tune.js for how to read the bars.
export const name = 'Little fins';
export const about = 'A quick, bouncy tune on wooden bars, with short notes and a skipping beat. Bells answer it from higher up, like small fish darting about.';
export const tempo = 104;
export const volume = 1.12;
export const chords = {
  C:    [48, 55, 60, 64, 67],
  F:    [41, 57, 60, 65, 69],
  Gsus: [43, 55, 60, 62, 67],
  Am:   [45, 57, 60, 64, 69],
  Dm:   [38, 57, 62, 65, 69]
};
export const sections = [
  {entrance: true, lead: 'wood', pulse: '1 . . 3 . . 2 .', bars: [
    ['C',    '72 . 76 72 . 79 . 76'],
    ['F',    '77 . 76 . 72 - . .'],
    ['C',    '72 . 76 72 . 79 . 76'],
    ['Gsus', '74 - . 72 74 - . .'],
    ['C',    '72 . 76 72 . 79 . 84'],
    ['F',    '81 . 79 . 77 - . .'],
    ['Gsus', '79 . 77 74 . 72 74 .'],
    ['C',    '72 - . . 67 . 72 .']
  ]},
  {entrance: true, lead: 'wood', answer: 'bell', pulse: '1 . 3 . 2 . 3 .', bars: [
    ['Am',   '69 . 72 . 76 - - .'],
    ['Am',   '. . . . . . . .', '. . 84 . 81 - . .'],
    ['F',    '69 . 72 . 77 - - .'],
    ['F',    '. . . . . . . .', '. . 84 . 81 - . .'],
    ['Dm',   '65 . 69 . 74 - - .'],
    ['Dm',   '. . . . . . . .', '. . 81 . 77 - . .'],
    ['Gsus', '67 . 69 . 74 - 76 .'],
    ['Gsus', '79 - - . . . . .']
  ]},
  {entrance: true, lead: 'wood', answer: 'bell', pulse: '1 . 4 3 . 4 2 .', bars: [
    ['C',    '72 72 76 72 . 79 . 76', '. . . . . . 84 -'],
    ['F',    '77 . 76 74 72 - . .'],
    ['C',    '84 . 79 76 . 79 . 76'],
    ['Gsus', '74 - . 76 74 - . .', '. . . . . . 79 -'],
    ['C',    '72 . 76 72 . 79 . 84'],
    ['F',    '81 . 84 81 . 77 . .'],
    ['Gsus', '79 77 74 . 72 74 . .'],
    ['C',    '72 - - . . . . .', '. . . . 84 - - -']
  ]},
  {lead: 'bell', pulse: '1 . . 3 . . . .', bars: [
    ['C',    '. . . . . . . .'],
    ['F',    '. . . . 81 . 84 -'],
    ['C',    '. . . . . . . .'],
    ['Gsus', '. . . . 79 - - -']
  ]}
];
