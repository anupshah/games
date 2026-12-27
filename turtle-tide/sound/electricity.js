import { smooth } from '../sea/sand.js';

// Electricity for a jellyfish, made the way real sparks and arcs sound. It's an effect,
// so it has no notes and keeps no beat. Mains power peaks 100 times a second, and an arc
// strikes again at each peak, never quite on time or equally hard. That gives a rough
// buzz, with noise over it from the sparks themselves. Loose snaps come in bunches with
// quiet between them, many small and a few big, and the bigger ones are longer and duller.
// Now and then there's a clear buzz as well, like a faulty neon light. It's steady where
// the rest is ragged, which is why it can be told apart from the crackle.
//
// Every value that sets how it sounds is here. Where there are two, they're for far and
// near. Nearness runs from 0 to 1, as in danger.js.
export const mains = 100; // Peaks a second.
// When each layer starts to be heard, and when it's at its full level.
export const layers = {fizz: [0, .7], snap: [0, .8], buzz: [.12, .9], arc: [.3, .95], neon: [0, .8]};
export const levels = {fizz: .038, snap: .4, buzz: .11, arc: .22, neon: .2};
export const bursts = {snap: [1, 6], arc: [.12, 1.7]}; // How many a second.
export const bunch = [1.7, 6]; // How many snaps are in a bunch, on average.
export const brightness = [3200, 7500]; // Higher than this fades, in hertz. Far away sounds duller, and nothing is ever piercing.
export const pauses = [6.5, 1.7]; // Seconds from the end of one clear buzz to the start of the next, on average.
export const lasting = [.35, 1.5]; // The shortest and longest of them, in seconds.
export const most = 14; // How many snaps and arcs can sound at once.
const faint = {fizz: .45, snap: .45, neon: .2}; // How loud a layer is when it starts to be heard, for the ones that are there from the start.
const sides = [-.75, -.4, 0, .4, .75];
const kinds = 30, slot = .1; // How many different snaps there are, smallest first, and the seconds kept for each.
const rate = 22050; // Samples a second. There's nothing here above 8 kHz, so more would only be slower to make.
const slice = 3; // Milliseconds a frame can spend making them, so the game never waits.

const between = ([far, close], near) => far * (close / far) ** near;
export const strength = (layer, near) => {
  const grown = smooth(...layers[layer], near);
  return layers[layer][0] ? grown : near && faint[layer] + (1 - faint[layer]) * grown;
};
// How much of a pause is left before the first clear buzz.
const first = () => .15 + .5 * Math.random();
const wait = () => -Math.log(1 - Math.random()); // Until something that happens at random, 1 on average.
// Many small ones and a few big ones. `rank` runs from 0 for the smallest to 1 for the biggest.
const size = (rank = Math.random()) => Math.min(1, .12 * (1 - Math.min(rank, .999)) ** -.75);
const wobble = () => Math.random() + Math.random() - 1;

// One spark is a sharp edge, then noise that dies away in a few thousandths of a second.
function spark(track, at, level, fade) {
  const length = Math.ceil(fade * 6);
  track[at % track.length] += level * (Math.random() < .5 ? -1.5 : 1.5);
  for (let i = 1; i < length; i++) track[(at + i) % track.length] += level * Math.exp(-i / fade) * (Math.random() * 2 - 1);
}
// Takes out what's below and above two pitches. It starts from the end, so a loop has no join.
function* tone(track, low, high) {
  const slow = 1 - Math.exp(-2 * Math.PI * low / rate), quick = 1 - Math.exp(-2 * Math.PI * high / rate);
  let under = 0, over = 0;
  for (let i = -Math.min(track.length, Math.round(rate / 20)); i < track.length; i++) {
    const value = i < 0 ? track[track.length + i] : track[i];
    under += slow * (value - under);
    over += quick * (value - under - over);
    if (i >= 0) track[i] = over;
    if (i % 8192 === 0) yield;
  }
  return track;
}
function average(track) {
  let sum = 0;
  for (const value of track) sum += value * value;
  return Math.sqrt(sum / track.length) || 1;
}
// Wanders between about .3 and 1 a few times a second, and ends where it began.
function flicker(seconds) {
  const points = Array.from({length: Math.round(seconds * 7)}, () => .3 + .7 * Math.random());
  return t => {
    const place = t / seconds * points.length, i = Math.floor(place);
    const from = points[i % points.length], to = points[(i + 1) % points.length];
    return from + (to - from) * smooth(0, 1, place - i);
  };
}

// Each stops now and then, so it can be made over several frames.
const makes = {
  // A row of different snaps, each at the same peak level.
  * snaps() {
    const length = Math.round(slot * rate), track = new Float32Array(length * kinds);
    for (let n = 0; n < kinds; n++) {
      const big = size((n + .5) / kinds), snap = new Float32Array(length);
      spark(snap, 0, 1, (.0009 + .006 * big ** 1.5) * rate);
      // The big ones split into smaller sparks as they die away.
      for (let i = Math.floor(big * 7 * Math.random()); i > 0; i--) {
        spark(snap, Math.floor((.003 + .035 * Math.random()) * rate), .1 + .3 * Math.random(), .0008 * rate);
      }
      yield* tone(snap, 260 - 140 * big, 8000 - 5200 * big);
      const peak = snap.reduce((top, value) => Math.max(top, Math.abs(value)), 0) || 1;
      track.set(snap.map(value => value / peak), n * length);
    }
    return track;
  },
  // Hundreds of tiny sparks a second, thicker around each peak of the mains.
  * fizz() {
    const seconds = 7.3, track = new Float32Array(Math.round(seconds * rate)), sway = flicker(seconds);
    for (let t = wait() / 900; t < seconds; t += wait() / 900) {
      const peak = Math.abs(Math.sin(Math.PI * mains * t));
      if (Math.random() < .1 + .9 * peak ** 6) spark(track, Math.floor(t * rate), Math.min(.6, size()) * sway(t), .00025 * rate);
      if (Math.random() < .01) yield;
    }
    yield* tone(track, 900, 6500);
    const level = average(track);
    yield;
    return track.map(value => value / level);
  },
  // An arc that strikes again at every peak, over a hum with rough edges.
  * buzz(seconds = 6.1) {
    const length = Math.round(seconds * rate), bright = new Float32Array(length), body = new Float32Array(length);
    const sway = flicker(seconds);
    for (let peak = 0; peak < seconds * mains; peak++) {
      if (peak % 16 === 0) yield;
      if (Math.random() < .07) continue;
      // It strikes harder one way round than the other, so every second one is weaker.
      const level = sway(peak / mains) * (peak % 2 ? .65 : 1) * (.45 + .55 * Math.random());
      const at = (peak + .5) / mains + .0007 * wobble();
      spark(bright, Math.floor(at * rate), level, (.0006 + .0012 * Math.random()) * rate);
      spark(body, Math.floor(at * rate), level, .0022 * rate);
      // Smaller sparks follow while the voltage is still high.
      for (let i = Math.floor(4 * Math.random()); i > 0; i--) {
        spark(bright, Math.floor((at + .004 * Math.random()) * rate), level * (.15 + .4 * Math.random()), .0004 * rate);
      }
      // The push of hot air at each strike is always the same way, which is what hums.
      const push = Math.floor(at * rate), swell = .0016 * rate;
      for (let i = 0; i < swell * 5; i++) body[(push + i) % length] += level * 1.1 * (i / swell) * Math.exp(1 - i / swell);
    }
    yield* tone(bright, 1100, 6500);
    yield* tone(body, 220, 1800); // A phone's speaker can play these overtones, but not the hum itself.
    const crisp = average(bright);
    yield;
    const full = average(body);
    yield;
    // The tallest peaks are rounded off, so no strike is a bang.
    return bright.map((value, i) => 2 * Math.tanh((.73 * value / crisp + .68 * body[i] / full) / 2));
  },
  // The same shape at every peak, so its overtones are clear and stronger than its noise.
  * neon(seconds = 5) {
    const cycle = rate * 2 / mains, shape = new Float32Array(cycle);
    // It's weak below about 300 Hz, which a phone can't play, and fades above about 2000, so it doesn't pierce.
    // The odd ones come from every second peak being weaker.
    for (let n = 1; n * mains / 2 < 5000; n++) {
      const pitch = n * mains / 2, level = (n % 2 ? .3 : 1) / (1 + (300 / pitch) ** 4) / (1 + (pitch / 1900) ** 2);
      for (let i = 0; i < cycle; i++) shape[i] += level * Math.cos(2 * Math.PI * n * i / cycle + n * n * .012);
    }
    yield;
    const track = new Float32Array(seconds * rate), hiss = new Float32Array(track.length), sway = flicker(seconds);
    for (let i = 0; i < track.length; i++) {
      track[i] = shape[i % cycle] * (.8 + .2 * sway(i / rate));
      hiss[i] = (Math.random() * 2 - 1) * Math.abs(Math.cos(Math.PI * mains * i / rate)) ** 6;
      if (i % 4096 === 0) yield;
    }
    yield* tone(hiss, 1000, 4500);
    const full = average(track), rough = average(hiss);
    yield;
    return track.map((value, i) => value / full + .2 * hiss[i] / rough);
  }
};

// The zap when a jellyfish touches the turtle: a snap, then the clear buzz with a few arcs jumping over it, which dies away. It's made from
// the same pieces, a little at a time like them, and it's an effect, so it's heard with the music off too.
export const zap = {lasts: .95, arcs: [[0, .16], [.21, .13], [.38, .2], [.64, .12]], neon: .42, buzz: .5, snap: .8, peak: .8, rate};
export function* zapping() {
  const length = Math.round(zap.lasts * rate), track = new Float32Array(length), at = seconds => Math.round(seconds * rate);
  const neon = yield* makes.neon(1), buzz = yield* makes.buzz(1), snaps = yield* makes.snaps();
  yield;
  for (let i = 0; i < length; i++) {
    const t = i / rate, dying = 1 - smooth(.55, zap.lasts, t);
    let arc = 0;
    for (const [from, long] of zap.arcs) arc = Math.max(arc, smooth(from - .004, from, t) * (1 - smooth(from + long - .008, from + long, t)));
    track[i] = dying * smooth(0, .003, t) * (zap.neon * neon[i % neon.length] * (.55 + .45 * arc) + zap.buzz * arc * buzz[i % buzz.length]);
  }
  yield;
  // A big snap at the start, and a small one as each arc breaks off.
  const crack = (when, rank, level) => {
    const from = Math.floor(rank * kinds) * at(slot), start = at(when);
    for (let i = 0; i < at(slot) && start + i < length; i++) track[start + i] += level * snaps[from + i];
  };
  crack(0, .97, zap.snap);
  for (const [from, long] of zap.arcs.slice(1)) crack(from + long, .6, zap.snap * .5);
  let most = 0;
  for (let i = 0; i < length; i++) most = Math.max(most, Math.abs(track[i] = Math.tanh(track[i] * .9)));
  // The last few samples go to nothing, so it never ends in a click.
  for (let i = 0; i < length; i++) track[i] *= zap.peak / most * Math.min(1, (length - 1 - i) / 200);
  return track;
}

export function createElectricity(context, output, room) {
  const filter = context.createBiquadFilter(), send = context.createGain();
  filter.type = 'lowpass';
  filter.frequency.value = brightness[0];
  filter.Q.value = .5;
  send.gain.value = .35;
  filter.connect(output);
  filter.connect(send).connect(room);
  const seats = sides.map(side => {
    const pan = context.createStereoPanner();
    pan.pan.value = side;
    pan.connect(filter);
    return pan;
  });
  // The clear buzz comes from one place at a time. Its level follows how near the
  // jellyfish is even partway through, because it can last longer than the jellyfish stays.
  const tube = context.createGain(), place = context.createStereoPanner();
  tube.gain.value = 0;
  tube.connect(place).connect(filter);
  const buffers = {}, sources = new Set(), charge = {snap: 0, arc: 0};
  let making, loops = {}, busy = [], side = 0, mood = 1, changes = 0, pause = first(), idle = false;

  // Called on every frame until they're all made, which starts in the countdown. The snaps and the fizz are first, because they're heard first.
  function prepare() {
    const until = performance.now() + slice;
    while (performance.now() < until) {
      const name = Object.keys(makes).find(name => !buffers[name]);
      if (!name) return;
      making ??= makes[name]();
      const {done, value} = making.next();
      if (!done) continue;
      making = undefined;
      buffers[name] = context.createBuffer(1, value.length, rate);
      buffers[name].getChannelData(0).set(value);
    }
  }
  function begin(name, seat, when, offset, length) {
    const source = context.createBufferSource(), gain = context.createGain();
    source.buffer = buffers[name];
    source.connect(gain).connect(seat);
    sources.add(source);
    source.onended = () => {
      sources.delete(source);
      source.disconnect();
      gain.disconnect();
    };
    source.loop = name !== 'snaps';
    source.start(when, offset);
    if (length) source.stop(when + length);
    return gain.gain;
  }
  // Bunches are planned ahead and overlap, so it counts what else will be sounding then.
  const book = (when, length) => {
    busy = busy.filter(([, end]) => end > context.currentTime);
    if (busy.filter(([start, end]) => start < when + length && end > when).length >= most) return false;
    busy.push([when, when + length]);
    return true;
  };
  function snap(when, level, rank, seat) {
    const length = slot * (.22 + .6 * size(rank));
    if (!book(when, length)) return;
    const gain = begin('snaps', seat, when, Math.floor(rank * kinds) * slot, length);
    gain.value = level * size(rank);
  }
  // Mostly at peaks of the mains, some of them missed. The rest are loose.
  const gap = () => Math.random() < .7 ? (1 + Math.floor(wait() * 1.6)) / mains + .0012 * wobble() : .003 + .04 * wait();
  function burst(when, level, near) {
    const seat = seats[Math.floor(Math.random() * seats.length)];
    let count = Math.min(12, 1 + Math.floor(wait() * (between(bunch, near) - .5)));
    for (; count > 0; count--) {
      snap(when, level, Math.random(), seat);
      when += gap();
    }
  }
  // It crackles on for up to two thirds of a second, jumping from side to side, and gets
  // stronger until it breaks off with a snap.
  function arc(when, level) {
    const jumps = 2 + Math.floor(4 * Math.random());
    snap(when, level, .6 + .3 * Math.random(), seats[side ? 4 : 0]);
    for (let i = 0; i < jumps; i++) {
      const length = .05 + .1 * Math.random(), loud = level * (.55 + .45 * (i + 1) / jumps) * (.75 + .25 * Math.random());
      if (!book(when, length + .01)) return;
      side = 1 - side;
      const gain = begin('buzz', seats[side ? 4 - i % 2 : i % 2], when, Math.random() * 4, length + .01);
      gain.setValueAtTime(0, when);
      gain.linearRampToValueAtTime(loud, when + .002);
      gain.setValueAtTime(loud, when + length);
      gain.linearRampToValueAtTime(0, when + length + .008);
      when += length;
    }
    snap(when, level * 1.3, .8 + .2 * Math.random(), seats[side ? 4 : 0]);
  }
  // A clear buzz comes on quickly but not at once, and cuts off. About half of them
  // stutter, as a neon light does when it can't quite stay on. Returns how long it lasts.
  function neon(when) {
    const length = lasting[0] + (lasting[1] - lasting[0]) * Math.random() ** 1.4, end = when + length;
    const gain = begin('neon', tube, when, Math.random() * 4, length);
    place.pan.setValueAtTime(sides[1 + Math.floor(3 * Math.random())], when);
    let cuts = Math.random() < .5 ? 1 + Math.floor(3 * Math.random()) : 0;
    let at = when + .03, level = .7 + .3 * Math.random();
    gain.setValueAtTime(0, when);
    gain.linearRampToValueAtTime(level, at);
    while (at < end - .25) {
      at += .07 + .16 * Math.random();
      gain.linearRampToValueAtTime(level, at);
      level = .7 + .3 * Math.random();
      if (cuts && at < end - .2) {
        cuts--;
        const back = at + .035 + .06 * Math.random();
        gain.linearRampToValueAtTime(0, at + .008);
        gain.setValueAtTime(0, back);
        gain.linearRampToValueAtTime(level, at = back + .01);
      }
    }
    gain.linearRampToValueAtTime(level, end - .015);
    gain.linearRampToValueAtTime(0, end - .001);
    return length;
  }
  // The two sides of the fizz are different parts of the same loop.
  const places = {fizz: [1, 3], buzz: [2]};
  function hold(name, near, when) {
    const level = levels[name] * strength(name, near) * (.45 + .55 * Math.min(1, mood));
    if (!buffers[name] || !level && !loops[name]) return;
    if (!loops[name]) {
      loops[name] = {level, gains: places[name].map(seat => {
        const gain = begin(name, seats[seat], when, Math.random() * 4);
        gain.value = level;
        return gain;
      })};
    } else if (Math.abs(level - loops[name].level) > .01 * levels[name]) {
      loops[name].level = level;
      for (const gain of loops[name].gains) gain.setTargetAtTime(level, context.currentTime, .06);
    }
  }
  return {
    prepare,
    // The electricity between two times, for a jellyfish this near.
    play(near, from, to) {
      idle = false;
      prepare();
      filter.frequency.setTargetAtTime(between(brightness, near), context.currentTime, .1);
      // It flares up and dies down, so there are pauses even when it's very near.
      if (from >= changes) {
        mood = 3 * Math.random() ** 2; // 1 on average.
        changes = from + .15 + .5 * wait();
      }
      hold('fizz', near, from);
      hold('buzz', near, from);
      tube.gain.setTargetAtTime(levels.neon * strength('neon', near), context.currentTime, .06);
      if (near && buffers.neon) {
        const usual = between(pauses, near);
        pause -= (to - from) / usual;
        if (pause < 0) pause = neon(from) / usual + .45 + .55 * Math.min(3, wait());
      }
      for (const [name, needs, make] of [['snap', 'snaps', burst], ['arc', 'buzz', arc]]) {
        const level = levels[name] * strength(name, near);
        if (!level || !buffers[needs] || !buffers.snaps) continue;
        charge[name] -= between(bursts[name], near) * mood * (to - from);
        for (; charge[name] < 0; charge[name] += wait()) make(from + Math.random() * (to - from), level, near);
      }
    },
    stop(when) {
      if (idle) return; // The other music asks on every frame.
      idle = true;
      for (const {gains} of Object.values(loops)) for (const gain of gains) gain.setTargetAtTime(0, context.currentTime, .012);
      tube.gain.setTargetAtTime(0, context.currentTime, .012);
      for (const source of sources) source.stop(when);
      sources.clear(); // So that asking again never puts it off.
      loops = {};
      busy = [];
      charge.snap = charge.arc = changes = 0;
      pause = first();
    }
  };
}
