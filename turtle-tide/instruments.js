const hz = note => 440 * 2 ** ((note - 69) / 12);

// `sound` starts one oscillator with its own volume and keeps track of it.
export function createInstruments(context, sound) {
  const wave = levels => context.createPeriodicWave(new Float32Array(levels.length + 1), new Float32Array([0, ...levels]));
  const hum = wave([1, .2, .11, .03]), warm = wave([1, .38, .16, .07, .03]);
  const plucked = wave([1, .5, .22, .14, .06, .04]), glassy = wave([1, .04, .13, 0, .03]);
  const reed = wave([.5, 1, .72, .5, .3, .16, .1, .06, .03]);

  // Strings and voices have a fixed body, or mouth, that colours every pitch,
  // so the mix of harmonics has to be worked out for each note.
  const waves = new Map();
  function bodied(name, note, colour) {
    const key = name + note;
    if (!waves.has(key)) {
      const levels = Array.from({length: 20}, (_, k) => colour(hz(note) * (k + 1)) / (k + 1));
      const total = Math.hypot(...levels);
      waves.set(key, wave(levels.map(level => level / total)));
    }
    return waves.get(key);
  }
  const strung = f => 1 / (1 + (f / 1100) ** 2);
  const near = (f, centre, width) => Math.exp(-(((f - centre) / width) ** 2));
  const sung = f => .12 + near(f, 420, 190) + .5 * near(f, 850, 200) + .12 * near(f, 2600, 300);

  function strike(seat, note, when, level, partials, timbre) {
    for (const [ratio, amount, length] of partials) sound(seat, hz(note) * ratio, when, length, (gain, source) => {
      if (timbre) source.setPeriodicWave(timbre);
      gain.setValueAtTime(0, when);
      gain.linearRampToValueAtTime(level * amount, when + .006);
      gain.exponentialRampToValueAtTime(level * amount * .001, when + length);
    });
  }
  function swell(seat, note, when, level, attack, length, release, timbre, detune = 0) {
    return sound(seat, hz(note), when, length + release, (gain, source) => {
      source.setPeriodicWave(timbre);
      source.detune.value = detune;
      gain.setValueAtTime(0, when);
      gain.linearRampToValueAtTime(level, when + attack);
      gain.setValueAtTime(level, when + length);
      gain.linearRampToValueAtTime(0, when + length + release);
    });
  }
  // Long notes start plain, then waver.
  function waver(source, when, length, rate, amount) {
    sound(source.detune, rate, when, length, gain => {
      gain.setValueAtTime(0, when + .3);
      gain.linearRampToValueAtTime(amount, when + .9);
    });
  }
  function sing(seat, note, when, level, length, attack, release, timbre) {
    const hold = Math.max(.12, length - .06);
    const source = swell(seat, note, when, level, Math.min(attack, hold / 2), hold, release, timbre);
    if (length > .6) waver(source, when, hold + release, 4.6, 9);
  }
  return {
    chord(seat, note, when, level, length, detune) {
      swell(seat, note, when, level, length * .45, length * .8, length * .55, warm, detune);
    },
    bass(seat, note, when, level, length) {
      swell(seat, note, when, level, .09, .25, length * .8, warm);
    },
    bell(seat, note, when, level) {
      strike(seat, note, when, level, [[1, .37, 2.6], [2.003, .085, 1.5], [4.1, .04, .35]]);
    },
    // Very short and high, for a pearl.
    sparkle(seat, note, when, level) {
      strike(seat, note, when, level, [[1, .4, .7], [2.76, .05, .2]]);
    },
    wood(seat, note, when, level) {
      strike(seat, note, when, level, [[1, .42, .75], [3.98, .08, .12]]);
    },
    harp(seat, note, when, level) {
      strike(seat, note, when, level, [[1, .4, 1.5]], plucked);
    },
    voice(seat, note, when, level, length) {
      sing(seat, note, when, level * .21, length, .11, .22, hum);
    },
    oboe(seat, note, when, level, length) {
      sing(seat, note, when, level * .28, length, .08, .16, reed);
    },
    glass(seat, note, when, level, length) {
      const attack = Math.min(.22, length / 2);
      for (const detune of [-3, 3]) swell(seat, note, when, level * .115, attack, length, 1.1, glassy, detune);
    },
    // `crest` is when the note is loudest, as a share of its length.
    strings(seat, note, when, level, length, crest = .5) {
      const timbre = bodied('strings', note, strung);
      for (const detune of [-6, 5]) {
        swell(seat, note, when, level * .5, length * crest, length * crest, length * (1 - crest), timbre, detune);
      }
    },
    // Even notes overlap to a steady level, so the bass never seems to beat.
    drone(seat, note, when, level, length) {
      const timbre = bodied('strings', note, strung);
      swell(seat, note, when, level, length * .5, length, length * .5, timbre);
    },
    choir(seat, note, when, level, length) {
      const timbre = bodied('choir', note, sung);
      for (const detune of [-7, 6]) {
        const source = swell(seat, note, when, level * .5, length * .5, length, length * .5, timbre, detune);
        if (detune > 0) waver(source, when, length * 1.5, 4.2 + note % 5 * .22, 11);
      }
    }
  };
}
