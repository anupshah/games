// A 6/8 country dance. Each row is one bar, with MIDI pitches on eighth notes.
// A dash sustains the last note, a dot takes a breath.
const chords = {
  G:  [43, 55, 59, 62, 67],
  D:  [38, 54, 57, 62, 66],
  Em: [40, 55, 59, 64, 67],
  C:  [36, 55, 60, 64, 67],
  Am: [45, 57, 60, 64, 69],
  Bm: [47, 54, 59, 62, 66]
};
const verse = [
  ['G',  '71 - 74 79 - 78'],
  ['D',  '76 74 71 69 - .'],
  ['Em', '67 71 74 76 - 74'],
  ['C',  '72 - - 71 - 67'],
  ['G',  '69 71 74 79 - 83'],
  ['Bm', '81 79 78 74 - 71'],
  ['Am', '72 - 76 74 72 71'],
  ['D',  '69 - - . 67 69']
];
const bridge = [
  ['Em', '83 - - 81 79 76'],
  ['Bm', '78 - 79 78 74 .'],
  ['C',  '76 - - 79 - 76'],
  ['G',  '74 - - . 71 74'],
  ['Am', '72 71 69 76 - 72'],
  ['Em', '71 69 67 71 - 76'],
  ['C',  '79 - 76 72 - 71'],
  ['D',  '69 - - 74 - .']
];
const score = [
  ...verse,
  ...verse.slice(0, 4),
  ['G', '71 74 79 83 - 81'],
  ['C', '79 76 72 67 - 72'],
  ['D', '74 - 71 69 - 66'],
  ['G', '67 - - - . 74'],
  ...bridge,
  ...verse.slice(0, 5),
  ['C', '84 - 83 81 79 76'],
  ['D', '74 76 74 72 71 69'],
  ['G', '67 - - - . .']
].map(([name, line]) => [chords[name], line.split(' ')]);

// A galloping reel. The second phrase climbs into the high register
// before the descending turnaround leads back to E minor.
const chase = [
  ['Em', '76 - 71 76 79 83'],
  ['C',  '84 - 83 79 - 76'],
  ['G',  '74 79 83 86 - 83'],
  ['D',  '81 - 78 74 76 78'],
  ['Em', '79 - 76 71 76 79'],
  ['C',  '84 - 79 76 79 84'],
  ['Am', '81 79 76 72 76 81'],
  ['D',  '78 - - 74 78 81'],
  ['G',  '83 - 79 86 - 83'],
  ['D',  '81 78 74 81 - 78'],
  ['Em', '79 83 86 88 - 86'],
  ['C',  '84 - - 83 79 76'],
  ['Am', '81 - 76 84 - 81'],
  ['Em', '83 79 76 71 76 79'],
  ['C',  '84 83 79 76 74 72'],
  ['D',  '74 - 69 74 78 81']
].map(([name, line]) => [chords[name], line.split(' ')]);

// Five bars settle from the chase into G major, ready for the verse.
const ending = [
  ['C',  '84 - 83 79 76 72'],
  ['Am', '81 - 79 76 - 72'],
  ['D',  '78 81 78 74 - 69'],
  ['G',  '71 - 74 79 - -'],
  ['G',  '67 - - - - .']
].map(([name, line]) => [chords[name], line.split(' ')]);

const rate = 24000;
const tau = 2 * Math.PI;
const hz = note => 440 * 2 ** ((note - 69) / 12);
const noise = () => Math.random() * 2 - 1;

function sample(context, seconds, synth) {
  const buffer = context.createBuffer(1, Math.ceil(rate * seconds), rate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = synth(i / rate);
  return buffer;
}

// A short noise burst excites a string. Each round trip through the string
// loses a little more treble, leaving the warmer fundamental ringing.
function string(context, note, bass) {
  const period = rate / hz(note);
  const delay = Math.floor(period);
  const fraction = period - delay;
  // Pluck away from the midpoint for a mix of even and odd harmonics.
  const position = bass ? .32 : .21;
  const ring = Float32Array.from({ length: delay + 2 }, (_, i) => {
    const x = i / period;
    const shape = x < position ? x / position : (1 - x) / (1 - position);
    return shape - .5 + (bass ? .06 : .2) * noise();
  });
  const mean = ring.reduce((sum, v) => sum + v, 0) / ring.length;
  for (let i = 0; i < ring.length; i++) ring[i] -= mean;
  let index = 0, low = 0;
  const decay = Math.exp(-(bass ? 4 : 3) / hz(note));
  return sample(context, 1.4, t => {
    // Interpolate two adjacent, symmetrically filtered delay taps.
    const a = ring[index];
    const b = ring[(index + 1) % ring.length];
    const c = ring[(index + 2) % ring.length];
    const d = ring[(index + 3) % ring.length];
    const smooth = ((a + 2*b + c) * fraction + (b + 2*c + d) * (1 - fraction)) / 4;
    ring[index] = decay * smooth;
    index = (index + 1) % ring.length;
    low += (bass ? .1 : .32) * (smooth - low);
    return low * Math.min(1, t * 300) * Math.exp(-t * 2);
  });
}

function flute(context) {
  let phase = 0, air = 0;
  return sample(context, 1.6, t => {
    const vibrato = .004 * Math.sin(tau * 5.3 * t) * Math.min(1, t * 4);
    phase += tau * hz(76) / rate * (1 + vibrato - .025 * Math.exp(-48 * t));
    air += .32 * (noise() - air);
    const breath = .035 + .22 * Math.exp(-36 * t);
    const tone = Math.sin(phase) + .23 * Math.sin(2 * phase) + .09 * Math.sin(3 * phase);
    return (tone + air * breath) * (1 - Math.exp(-65 * t)) * (.9 + .06 * Math.sin(29 * t));
  });
}

export function createMusic(context, output) {
  const room = context.createConvolver();
  const impulse = context.createBuffer(2, context.sampleRate * .65, context.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel);
    for (let i = Math.round(context.sampleRate * .016); i < data.length; i++) data[i] = noise() * Math.exp(-10 * i / context.sampleRate);
  }
  room.buffer = impulse;
  const wet = context.createGain();
  wet.gain.value = .24;
  room.connect(wet).connect(output);

  function seat(pan) {
    const node = context.createStereoPanner();
    node.pan.value = pan;
    node.connect(output);
    node.connect(room);
    return node;
  }
  const left = seat(-.36), center = seat(0), right = seat(.32);
  const pipe = flute(context);
  let last = 0;
  const shaker = sample(context, .14, t => {
    const n = noise();
    const high = n - last;
    last = n;
    return high * Math.min(1, t * 70) * Math.exp(-38 * t);
  });
  const drum = sample(context, .28, t =>
    (Math.sin(tau * 104 * t + 6 * (1 - Math.exp(-65 * t))) + .35 * noise()) * Math.exp(-21 * t));
  const strings = new Map();

  function play(buffer, seat, when, pitch, level, duration) {
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = 2 ** (pitch / 12);
    const gain = context.createGain();
    gain.gain.setValueAtTime(level, when);
    gain.gain.setTargetAtTime(0, when + duration, .035);
    source.connect(gain).connect(seat);
    source.start(when);
    source.stop(when + duration + .25);
  }

  function pick(note, seat, when, level, duration, detune = 0) {
    if (!strings.has(note)) strings.set(note, string(context, note, note < 55));
    play(strings.get(note), seat, when, detune, level, duration);
  }

  let step = 0, next = 0;
  let tune = score;
  function schedule(speedFraction, seconds = 0) {
    const boosted = seconds > 0;
    const phrase = !boosted ? score : seconds <= 5 ? ending : chase;
    if (phrase !== tune) {
      tune = phrase;
      step = 0;
    }
    const finishing = tune === ending;
    if (finishing && step === ending.length*6) return;
    if (next > context.currentTime + .12) return;
    // Three eighth notes per beat in 6/8. Change timing without shifting pitch.
    const bpm = finishing ? 144 - 1.6*step : boosted ? 144 : 104 + 20 * speedFraction;
    const eighth = 60 / (bpm * 3);
    const when = Math.max(next, context.currentTime);
    const bar = Math.floor(step / 6);
    const i = step % 6;
    const [chord, line] = tune[bar];
    const section = Math.floor(bar / 8);
    const strong = i % 3 === 0;
    const note = Number(line[i]);
    if (note) {
      let count = 1;
      while (line[i + count] === '-') count++;
      const length = count * eighth - .04;
      if (boosted || section !== 1) play(pipe, center, when, note - 76, strong ? .072 : .059, length);
      if (boosted || section === 1 || section === 3 || count >= 3) {
        // Paired, slightly detuned strings on the mandolin.
        pick(note, right, when, .19, length);
        pick(note, right, when + .009, .13, length, .07);
      }
    }
    if (finishing && bar === 4) {
      if (i === 0) {
        chord.forEach((key,j) => pick(key, left, when + .022*j, .18, .84));
        play(drum, center, when, -3, .04, .28);
      }
      step = ending.length*6;
      return;
    }
    if (strong) {
      pick(chord[0] + (i && bar % 4 !== 3 ? 7 : 0), center, when, .36, .46);
      if (section !== 2) play(drum, center, when, 0, i ? .037 : .056, .23);
    }
    if (boosted) {
      pick(chord[[1,3,4,2,4,3][i]], left, when, .19, .16);
      if (!finishing && (i === 2 || i === 5)) play(drum, center, when, 7, .034, .12);
    } else if (section === 1 || section === 3) {
      if (i === 1 || i === 4) {
        chord.slice(1).forEach((key, j) => pick(key, left, when + .012 * j, .075, .21));
      }
    } else {
      pick(chord[[1, 3, 2, 4, 3, 2][i]], left, when + .01, .16, .49);
    }
    if (!finishing && section !== 2 && (bar >= 4 || strong)) {
      play(shaker, right, when, i % 2, strong ? .019 : .009, .12);
    }
    step = (step + 1) % (tune.length * 6);
    next = when + eighth;
  }
  return { schedule, resume() { next = context.currentTime; } };
}
