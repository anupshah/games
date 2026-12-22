// The tune the game plays, in 3/4. Each row is one bar: a chord, the melody in
// eighth notes, then sometimes an answer. Numbers are MIDI pitches, a dash holds
// the last note and a dot rests. Golden fish ring on C, which fits every chord.
export const name = 'Golden trail';
export const about = 'A slow, swaying tune that changes as you dive. Harp and bells near the surface, strings and an oboe in the open blue, then low strings, a soft choir and pieces of the tune on glass in the deep.';
export const tempo = 84; // Beats a minute with the least effort.
export const lively = 92; // And with the most.
export const volume = 1; // Matches the loudness of the other tunes in themes/.
export const deepens = true; // The instruments change with depth.
// Bass first, then the notes for the pad and the plucked pulse.
export const chords = {
  F:    [41, 57, 60, 65, 69],
  Bb:   [46, 58, 62, 65, 70],
  Gm7:  [43, 58, 62, 65, 67],
  Dm7:  [38, 57, 60, 62, 65],
  C:    [48, 55, 60, 64, 67],
  Csus: [48, 55, 60, 65, 67],
  Eb:   [39, 58, 63, 67, 70],
  Am7:  [45, 55, 60, 64, 69]
};
// The music can only come in at a section marked `entrance`.
export const sections = [
  {entrance: true, lead: 'bell', pulse: '. 1 3 . 2 .', bars: [
    ['F',    '. . 72 - 77 -'],
    ['F',    '84 - - - 81 -'],
    ['Bb',   '82 - 81 - 77 -'],
    ['Gm7',  '74 - - - . .'],
    ['Dm7',  '. . 72 - 77 -'],
    ['Bb',   '86 - - - 82 -'],
    ['C',    '84 - 79 - 76 -'],
    ['F',    '77 - - - . .']
  ]},
  {entrance: true, lead: 'bell', pulse: '1 . 3 2 . 3', bars: [
    ['F',    '. . 72 - 77 -'],
    ['F',    '84 - - - 81 -'],
    ['Eb',   '82 - 79 - 75 -'],
    ['Bb',   '77 - - - 74 -'],
    ['Gm7',  '. . 74 - 77 -'],
    ['Am7',  '84 - - 81 79 -'],
    ['Bb',   '77 - 79 - 74 -'],
    ['Csus', '79 - - - . .']
  ]},
  {entrance: true, lead: 'voice', answer: 'bell', pulse: '1 2 3 4 3 2', bars: [
    ['Dm7',  '81 79 77 - 74 -'],
    ['Am7',  '76 - - - 72 -'],
    ['Bb',   '74 77 79 - 77 -'],
    ['F',    '72 - - - . .', '. . 81 - 84 -'],
    ['Gm7',  '79 77 74 - 70 -'],
    ['Dm7',  '72 74 77 - 81 -'],
    ['Bb',   '82 - 81 79 77 -'],
    ['Csus', '79 - - - . .', '. . 84 - 79 -']
  ]},
  {entrance: true, lead: 'voice', answer: 'bell', pulse: '. . 3 . 4 .', bars: [
    ['F',    '. . 60 - 65 -'],
    ['F',    '72 - - - 69 -', '. . 84 - 81 -'],
    ['Bb',   '70 - 69 - 65 -'],
    ['Gm7',  '62 - - - . .', '. . 82 - 86 -']
  ]},
  {lead: 'bell', answer: 'voice', pulse: '1 . 3 4 . 3', bars: [
    ['Dm7',  '. . 72 - 77 -'],
    ['Bb',   '86 - - - 82 -', '. . 65 - 70 -'],
    ['C',    '84 - 82 79 76 -', '67 - - - - -'],
    ['F',    '77 - - - . .', '69 - - - . .']
  ]},
  // Mostly ocean, with a few notes left over from the tune.
  {lead: 'bell', bars: [
    ['F',    '. . . . . .'],
    ['Eb',   '. . 79 - 82 -'],
    ['Bb',   '77 - - - . .'],
    ['F',    '. . . . . .'],
    ['Dm7',  '. . . . . .'],
    ['Bb',   '. . 74 - 77 -'],
    ['Gm7',  '82 - - - . .'],
    ['Csus', '. . . . . .']
  ]}
];
