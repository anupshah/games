import { zap, zapping } from './electricity.js';
import { lowAir } from '../turtle/heartbeat.js';
import { hz } from './instruments.js';
import { createMusic } from './music.js';
import { clamp } from '../sea/sand.js';
import { beside as besideTurtle, level as songLevel, phraseOf, rests, sing } from './whale-song.js';

const between = (low, high) => low + Math.random() * (high - low);

// Short recordings, trimmed and adjusted, except for the fish and flippers,
// which are generated. A sound that fails to load stays silent.
const names = ['count-3', 'count-2', 'count-1', 'plunge', 'dive', 'stream', 'fizz-1', 'fizz-2',
  'fish-1', 'fish-2', 'fish-3', 'nose-1', 'nose-2', 'nose-3', 'sweep-1', 'sweep-2', 'sweep-3',
  'urgent', 'breath', 'scuba-in', 'scuba-out', 'children'];
const effectsLevel = .55;
const musicLevel = .42;
const chimes = .9; // How loud a whole group of fish is, next to one fish.
const mouthfuls = .42; // How loud one mouthful of a ball of fish is, next to one fish.
const clicking = .75, whistling = .17; // How loud a dolphin's clicks and whistles are beside the turtle.
const wading = 1.1; // How loud the steps of somebody paddling are beside the turtle.
// The children playing where people paddle. `loud` is beside the turtle. Water muffles them, so little above these pitches comes through from
// far off and from close by. While the turtle's head is out for a breath, they're `out` times as loud and nearly as clear as in the air.
const children = {loud:1, muffled:[900, 1700], clear:7000, out:1.25, loop:20}; // It goes round after `loop` seconds.
const rumbling = 1, thuds = 5, swishes = 1.25, muddy = 380; // How loud a ship's engine is right beside the turtle, how many beats a second it has, how many swishes, and the highest pitch that comes through from far off.
const rushing = {inside:.38, outside:.34, swells:.16, splash:1.1}; // How loud the great current is in it and beside it, how much of that comes and goes, and how loud the splash of its side is.
const zapped = .36; // How loud the zap from a jellyfish is.
const streamLoop = 4; // Seconds before the recording repeats itself.
const idle = 5; // Seconds of silence before the browser's audio is turned off, to save the battery.

// The clicks of a pod of dolphins, as [clicks a second at the start and the end, seconds, pitch].
// They click slowly to look round, and faster as they close in on something, until it's a creak.
const trains = [[7, 15, 1.3, 1], [11, 30, 1.2, .86], [16, 62, 1.1, 1.1], [26, 130, .95, .92], [70, 210, .6, 1.05]];
// Their whistles, as [when, pitch] points. Each dolphin has one of its own and repeats it.
const whistles = [
  [[0, 2500], [.16, 4100], [.30, 3100], [.46, 4700]],
  [[0, 3600], [.12, 2700], [.34, 5000]],
  [[0, 2900], [.10, 4300], [.20, 3000], [.30, 4500], [.40, 3200], [.52, 4900]],
  [[0, 5000], [.25, 3300], [.42, 3900]],
  [[0, 2300], [.5, 4900]]
];

// A night dive is quieter. The music plays the parts for `below` metres deeper, which are slower and lower, so it's calm from the start.
const night = {sea: .62, music: .74, below: 6};

// Each transient owns its graph until onended. The three ocean loops run only
// during audible play.
//
// What plays follows `sound`, `music` and `phase` in the game's state. `unlock`
// and `mute` are for what the state doesn't hold: a tap or key press, which
// browsers ask for before any sound, and leaving the game.
export function sounds(game, theme) {
  let context, effects, music, bed, noise, ocean = [], previousStroke, stream, underneath = false;
  let clicksIn = 0, whistleIn = .6, talk, motor, motorSound, torrent, shock, shocking;
  const clicks = [];
  let whaleIn = between(14, 24), songIn = 0, closely = false, sung = 0, singer, unlocked = false, asked = false, resumed, resting;
  const voices = new Set(), clips = new Map(), loading = new Set();
  const audible = () => ['ready', 'playing', 'countdown'].includes(game.phase);
  const enabled = () => context?.state === 'running' && game.sound && audible();
  const playing = () => enabled() && game.phase === 'playing';
  const dark = () => game.night === 'night';

  async function load(name) {
    if (clips.has(name) || loading.has(name)) return;
    loading.add(name);
    try {
      // Connections do drop, and one lost file would be silent for the whole visit.
      const get = () => fetch(new URL(`../sounds/${name}.m4a`, import.meta.url));
      const response = await get().catch(get);
      if (!response.ok) return;
      const buffer = await context.decodeAudioData(await response.arrayBuffer());
      // Some browsers keep the silent padding that AAC adds at the start.
      const samples = buffer.getChannelData(0);
      let start = 0;
      while (start < samples.length && Math.abs(samples[start]) < .0004) start++;
      clips.set(name, {buffer, start: start / buffer.sampleRate});
    } catch { /* Play on without this sound. The next start or resume asks again. */ }
    finally { loading.delete(name); }
  }
  // A call or another app can stop the audio in the middle of a dive, and may not
  // start it again. Some browsers only allow it inside a tap.
  function wake() {
    if (unlocked && context && context.state !== 'running') context.resume()?.catch(() => {});
  }
  function rest() {
    unlocked = false;
    clearTimeout(resting);
    resting = setTimeout(() => context?.suspend?.()?.catch(() => {}), idle * 1000);
  }
  function unlock() {
    asked = true;
    if (!game.sound) muteEffects();
    if (!game.music) music?.stop();
    if (!window.AudioContext) return;
    if (!(game.sound || game.music)) return rest();
    unlocked = true;
    clearTimeout(resting);
    try {
      if (!context) {
        context = new window.AudioContext();
        context.onstatechange = wake;
      }
      if (game.music && !music) {
        const output = context.createGain();
        output.gain.value = musicLevel;
        output.connect(context.destination);
        music = createMusic(context, output, theme);
      }
      resumed = context.resume();
      resumed?.catch(() => {}); // Playback remains optional if the browser refuses.
      if (!game.sound) return;
      if (!effects) {
        effects = context.createGain();
        effects.gain.value = 0;
        effects.connect(context.destination);
        bed = context.createGain();
        bed.connect(effects);
        // Long, independent stereo water texture; circular overlap removes the
        // loop boundary. Filtering happens once per layer, never per frame.
        noise = context.createBuffer(2, context.sampleRate * 12, context.sampleRate);
        for (let channel = 0; channel < 2; channel++) {
          const samples = noise.getChannelData(channel);
          const overlap = Math.floor(context.sampleRate * .2);
          const raw = new Float32Array(samples.length + overlap);
          let brown = 0;
          for (let i = 0; i < raw.length; i++) {
            brown = (brown + between(-.055, .055)) / 1.025;
            raw[i] = brown * 2.8 + between(-.18, .18);
          }
          samples.set(raw.subarray(0, samples.length));
          for (let i = 0; i < overlap; i++) {
            const mix = i / overlap;
            samples[i] = raw[samples.length + i] * (1 - mix) + raw[i] * mix;
          }
        }
        motorSound = engine();
      }
      names.forEach(load);
      effects.gain.cancelScheduledValues(context.currentTime);
      effects.gain.setTargetAtTime(effectsLevel, context.currentTime, .04);
    } catch {
      // Unsupported/denied audio must never prevent a dive.
      context?.close().catch(() => {});
      context = effects = music = bed = noise = undefined;
    }
  }

  // Ease towards silence. Firefox can't hold a level that's changing, and a ramp
  // would start from the last change, which is a click when that was a while ago.
  function fade(param) {
    param.cancelScheduledValues(context.currentTime);
    param.setTargetAtTime(0, context.currentTime, .006);
  }
  const live = kind => [...voices].filter(v => v.kind === kind && !v.stopped);
  function voice(kind, limit = 1) {
    const same = live(kind);
    if (same.length >= limit) same[0].stop();
    const gain = context.createGain();
    gain.connect(effects);
    const nodes = [gain], sources = [];
    const v = {kind, gain, nodes, sources, stopped: false,
      stop() {
        if (v.stopped) return;
        v.stopped = true;
        fade(gain.gain);
        for (const source of sources) source.stop(context.currentTime + .03);
      }
    };
    voices.add(v);
    return v;
  }
  function startSource(v, source, when, duration, offset = 0) {
    v.nodes.push(source);
    v.sources.push(source);
    source.onended = () => {
      v.sources.splice(v.sources.indexOf(source), 1);
      source.disconnect();
      if (!v.sources.length) {
        for (const node of v.nodes) node.disconnect();
        voices.delete(v);
      }
    };
    source.start(when, offset);
    if (duration < Infinity) source.stop(when + duration);
  }
  function envelope(param, now, length, level, attack = .025) {
    param.setValueAtTime(0, now);
    param.linearRampToValueAtTime(level, now + Math.min(attack, length * .3));
    param.exponentialRampToValueAtTime(.0001, now + length);
  }
  function tone(v, pitch, end, when, length, level, type = 'sine', attack) {
    const source = context.createOscillator(), gain = context.createGain();
    source.type = type;
    source.frequency.setValueAtTime(pitch, when);
    source.frequency.exponentialRampToValueAtTime(end, when + length);
    envelope(gain.gain, when, length, level, attack);
    source.connect(gain).connect(v.gain);
    v.nodes.push(gain);
    startSource(v, source, when, length);
    return source;
  }
  function wash(v, from, to, when, length, level, attack = .04, q = .7) {
    const source = context.createBufferSource(), filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = noise;
    filter.type = 'bandpass';
    filter.Q.value = q;
    filter.frequency.setValueAtTime(from, when);
    filter.frequency.exponentialRampToValueAtTime(to, when + length);
    envelope(gain.gain, when, length, level, attack);
    source.connect(filter).connect(gain).connect(v.gain);
    v.nodes.push(filter, gain);
    startSource(v, source, when, length);
  }
  // The ocean drops back so a warning doesn't need to be loud.
  function hush(level, speed) {
    bed.gain.cancelScheduledValues(context.currentTime);
    bed.gain.setTargetAtTime(level, context.currentTime, speed);
  }
  function play(kind, name, limit, skip = 0) {
    const clip = clips.get(name), start = clip?.start + Math.max(0, skip);
    if (!clip || start >= clip.buffer.duration) return false;
    const v = voice(kind, limit), source = context.createBufferSource();
    source.buffer = clip.buffer;
    // The recordings were balanced at full level, without the effects gain's cut.
    v.gain.gain.value = 1 / effectsLevel;
    source.connect(v.gain);
    startSource(v, source, context.currentTime, clip.buffer.duration - start, start);
    return v;
  }
  const pick = (name, count) => `${name}-${1 + Math.floor(Math.random() * count)}`;
  function endStream() {
    if (!stream) return;
    const {v} = stream, now = context.currentTime;
    stream = undefined;
    v.gain.gain.setTargetAtTime(0, now, .1);
    for (const source of v.sources) source.stop(now + .6);
  }
  function endTalk() {
    if (!talk) return;
    const {v} = talk, now = context.currentTime;
    talk = undefined;
    v.gain.gain.setTargetAtTime(0, now, .12);
    for (const source of v.sources) source.stop(now + .7);
  }
  // Children playing above the water. `near` runs from 0 to 1. Like the pod, they're quiet while there's anything to listen for.
  function paddlers(near, side, dt, danger) {
    if (near < .01 || !playing() || game.warning || danger) return endTalk();
    if (!talk) {
      const clip = clips.get('children');
      if (!clip) return;
      const v = voice('people'), source = context.createBufferSource(), pan = context.createStereoPanner(), low = context.createBiquadFilter();
      low.type = 'lowpass';
      low.Q.value = 0;
      low.frequency.setValueAtTime(children.muffled[0], context.currentTime);
      source.buffer = clip.buffer;
      source.loop = true;
      source.loopStart = clip.start;
      source.loopEnd = clip.start + children.loop;
      v.gain.gain.value = 0;
      source.connect(low).connect(pan).connect(v.gain);
      v.nodes.push(low, pan);
      startSource(v, source, context.currentTime, Infinity, clip.start + between(0, children.loop));
      talk = {v, pan, low};
    }
    // `near` drops quickly, but a crowd can be heard from further off than one person's steps.
    const now = context.currentTime, [far, close] = children.muffled, loud = near ** .6;
    talk.v.gain.gain.setTargetAtTime(children.loud * loud * (game.breathing ? children.out : 1), now, .25);
    talk.low.frequency.setTargetAtTime(game.breathing ? children.clear : far + (close - far) * loud, now, game.breathing ? .06 : .15);
    talk.pan.pan.setTargetAtTime(side * .6, now, .25);
  }
  // Four seconds of a big, slow engine and its propeller, made once and played round and round. A phone's small speaker plays almost nothing
  // below about 450 Hz, so each beat of the engine also has a knock above that, and the propeller churns the water in time with it.
  function engine() {
    const rate = 8000, long = 4, buffer = context.createBuffer(1, rate * long, rate), samples = buffer.getChannelData(0);
    const join = rate * .2, raw = new Float32Array(rate * long + join);
    let rough = 0, dull = 0, fizz = 0;
    for (let i = 0; i < raw.length; i++) {
      const t = i / rate, beat = t * thuds % 1, thud = Math.min(1, beat * 14) * Math.exp(-4.2 * beat), swish = .5 - .5 * Math.cos(2 * Math.PI * swishes * t);
      const spray = Math.random() * 2 - 1;
      rough += .3 * (spray - rough);
      fizz += .6 * (spray - fizz);
      dull += .09 * (rough - dull);
      let hum = 0, knock = 0;
      for (const [pitch, loud] of [[44, .6], [88, .75], [132, .5], [176, .45], [264, .22]]) hum += loud * Math.sin(2 * Math.PI * pitch * t);
      for (const [pitch, loud] of [[440, 1], [572, .8], [748, .55], [968, .3]]) knock += loud * Math.sin(2 * Math.PI * pitch * t);
      raw[i] = .26 * hum * (.45 + .55 * thud) + 2.1 * dull * (.35 + .4 * thud) + .5 * knock * thud * thud + 2.2 * (fizz - rough) * (.12 + .6 * thud + .4 * swish * swish);
    }
    // What would come next is mixed into the start, so there's no click where it goes round.
    for (let i = 0; i < rate * long; i++) samples[i] = i < join ? raw[rate * long + i] * (1 - i / join) + raw[i] * i / join : raw[i];
    return buffer;
  }
  function endEngine() {
    if (!motor) return;
    const {v} = motor, now = context.currentTime;
    motor = undefined;
    v.gain.gain.setTargetAtTime(0, now, .12);
    for (const source of v.sources) source.stop(now + .7);
  }
  // A fishing ship. `near` runs from 0 to 1. The sea takes the high part of it away, so it's only a low rumble from far off. It stops for the
  // low oxygen warning.
  function rumble(near, side) {
    if (near < .01 || !playing() || game.warning) return endEngine();
    if (!motor) {
      const v = voice('engine'), source = context.createBufferSource(), pan = context.createStereoPanner(), low = context.createBiquadFilter();
      low.type = 'lowpass';
      low.Q.value = .4;
      low.frequency.setValueAtTime(muddy, context.currentTime);
      source.buffer = motorSound;
      source.loop = true;
      v.gain.gain.value = 0;
      source.connect(low).connect(pan).connect(v.gain);
      v.nodes.push(low, pan);
      startSource(v, source, context.currentTime, Infinity);
      motor = {v, pan, low};
    }
    const now = context.currentTime;
    motor.v.gain.gain.setTargetAtTime(rumbling * near * (game.breathing ? .5 : 1), now, .25);
    motor.low.frequency.setTargetAtTime(muddy + 2100 * near, now, .25);
    motor.pan.pan.setTargetAtTime(side * .7, now, .25);
  }
  function endTorrent() {
    if (!torrent) return;
    const {v} = torrent, now = context.currentTime;
    torrent = undefined;
    v.gain.gain.setTargetAtTime(0, now, .2);
    for (const source of v.sources) source.stop(now + 1);
  }
  // The great current: water rushing past, from two bands of noise. The higher one is above 450 Hz, for a phone's small speaker, and comes
  // through mostly from close by. `near` runs from 0 to 1, and so does `inside`. It drops back for the low oxygen warning and for a breath.
  function rapids(near, side, inside) {
    if (near < .01 || !playing()) return endTorrent();
    const now = context.currentTime;
    if (!torrent) {
      const v = voice('torrent'), pan = context.createStereoPanner(), high = context.createGain();
      v.gain.gain.value = 0;
      high.gain.value = 0;
      for (const [pitch, q, loud, offset, to] of [[300, .5, .55, .3, pan], [980, .55, 1, 1.1, high]]) {
        const source = context.createBufferSource(), filter = context.createBiquadFilter(), level = context.createGain(), lfo = context.createOscillator(), swell = context.createGain();
        source.buffer = noise;
        source.loop = true;
        filter.type = 'bandpass';
        filter.frequency.value = pitch;
        filter.Q.value = q;
        level.gain.value = loud;
        lfo.frequency.value = pitch > 500 ? .23 : .13;
        swell.gain.value = loud * rushing.swells;
        lfo.connect(swell).connect(level.gain);
        source.connect(filter).connect(level).connect(to);
        v.nodes.push(filter, level, swell);
        startSource(v, source, now, Infinity, offset);
        startSource(v, lfo, now, Infinity);
      }
      high.connect(pan).connect(v.gain);
      v.nodes.push(high, pan);
      torrent = {v, pan, high};
    }
    const loud = near * (rushing.outside + (rushing.inside - rushing.outside) * inside) * (game.warning ? .3 : game.breathing ? .5 : 1);
    torrent.v.gain.gain.setTargetAtTime(loud, now, .2);
    torrent.high.gain.setTargetAtTime(.25 + .75 * near, now, .2);
    torrent.pan.pan.setTargetAtTime(side * .7, now, .2);
  }
  function endBreath() {
    for (const v of live('breath')) v.stop();
  }
  function mute() {
    muteEffects();
    music?.stop();
    rest();
  }
  function muteEffects() {
    if (!effects) return;
    const now = context.currentTime;
    fade(effects.gain);
    for (const v of voices) v.stop();
    hush(1, .03);
    for (const layer of ocean) {
      layer.source.stop(now + .035);
      layer.lfo.stop(now + .035);
    }
    ocean = [];
    previousStroke = stream = talk = motor = torrent = undefined;
    underneath = false;
  }
  function layer(frequency, q, rate, offset) {
    const source = context.createBufferSource(), filter = context.createBiquadFilter();
    const gain = context.createGain(), roll = context.createGain();
    const lfo = context.createOscillator(), amount = context.createGain();
    source.buffer = noise;
    source.loop = true;
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    filter.Q.value = q;
    gain.gain.value = 0;
    roll.gain.value = .72;
    lfo.frequency.value = rate;
    amount.gain.value = .26;
    lfo.connect(amount).connect(roll.gain);
    source.connect(filter).connect(roll).connect(gain).connect(bed);
    source.onended = () => {
      for (const node of [source, filter, roll, gain, lfo, amount]) node.disconnect();
    };
    source.start(context.currentTime, offset);
    lfo.start();
    return {source, lfo, gain};
  }
  function whale() {
    const now = context.currentTime, v = voice('whale');
    const pitch = between(155, 220), length = between(3.3, 4.8);
    // Long breathy formants and a slow curved harmonic call, never an alarm.
    const call = tone(v, pitch, pitch * .68, now, length, .035, 'sine', .75);
    call.frequency.exponentialRampToValueAtTime(pitch * 1.24, now + length * .38);
    call.frequency.exponentialRampToValueAtTime(pitch * .68, now + length);
    tone(v, pitch * 2.01, pitch * 1.37, now + .18, length - .18, .009, 'sine', .8);
    wash(v, 420, 260, now, length, .035, .8, 3);
  }
  // A voice that comes from one side, from -1 on the left to 1.
  function beside(kind, limit, level, side) {
    const v = voice(kind, limit), pan = context.createStereoPanner();
    v.gain.gain.value = level;
    v.gain.disconnect();
    v.gain.connect(pan).connect(effects);
    pan.pan.value = side;
    v.nodes.push(pan);
    return v;
  }
  // One of the animals or a diver, on its own side and quieter further off. Nothing plays
  // during the low air warning.
  function animal(side, distance, kind = 'animal') {
    if (!playing() || game.warning) return;
    return beside(kind, 2, clamp(1.2 - distance / 60, .45, 1), side * .7);
  }
  // Two slow, low moans. The harmonics are there for phone speakers.
  function song(v) {
    const now = context.currentTime;
    for (const [when, pitch, bend, length] of [[0, 112, 1.3, 2.6], [2.9, 138, .74, 3.1]]) {
      for (const [harmonic, level] of [[1, .14], [2, .075], [3, .025]]) {
        const call = tone(v, pitch * harmonic, pitch * harmonic * bend, now + when, length, level, 'sine', .7);
        call.frequency.exponentialRampToValueAtTime(pitch * harmonic, now + when + length * .3);
      }
    }
  }
  // The humpbacks far off. `loud` is from 0 to 1 and gets less with distance. It stays under
  // the music, and stops for anything the player has to listen for. While one sings right beside the turtle, `close` is true, and the far one is quiet.
  function chorus(loud, side, dt, racing, danger, close = false) {
    if (!playing() || game.warning || danger || loud < .02) {
      for (const v of live('song')) {
        v.gain.gain.setTargetAtTime(0, context.currentTime, .12);
        v.stopped = true;
        for (const source of v.sources) source.stop(context.currentTime + .6);
      }
      songIn = Math.max(songIn, 1.5);
      return;
    }
    const now = context.currentTime;
    // One humpback is enough, so the call from nowhere waits.
    whaleIn = Math.max(whaleIn, 12);
    let [v] = live('song');
    if (close !== closely) {
      closely = close;
      if (v) {
        v.gain.gain.setTargetAtTime(0, now, .3);
        v.stopped = true;
        for (const source of v.sources) source.stop(now + 1.5);
        v = undefined;
      }
      songIn = close ? 0 : Math.max(songIn, 1.5);
    }
    if (!v) {
      if ((songIn -= dt) > 0) return;
      const phrase = close ? besideTurtle : phraseOf(sung++), pan = context.createStereoPanner();
      v = voice('song');
      v.gain.gain.value = 0;
      v.gain.disconnect();
      v.gain.connect(pan).connect(effects);
      v.nodes.push(pan);
      const tone = sing(context, v.gain, phrase, now + .1, (source, when, long) => startSource(v, source, when, long), v.nodes);
      singer = {tone, pan};
      songIn = between(...rests);
    }
    const share = (game.breathing ? .45 : 1) * (racing ? .5 : 1);
    v.gain.gain.setTargetAtTime(songLevel * loud * share, now, .5);
    singer.pan.pan.setTargetAtTime(clamp(side, -1, 1) * .7, now, .5);
    // The sea takes the high part of a sound away first.
    singer.tone.frequency.setTargetAtTime(500 + 2600 * loud, now, .5);
  }
  // A soft patter of clicks, then two small whistles.
  function chatter(v) {
    const now = context.currentTime;
    for (let i = 0; i < 9; i++) wash(v, 2600, 2100, now + i * (.055 + i * .004), .035, .4, .004, 2.5);
    for (const [when, from, top] of [[.85, 1150, 1900], [1.3, 1350, 2150]]) {
      const whistle = tone(v, from, from * 1.1, now + when, .34, .08, 'sine', .09);
      whistle.frequency.exponentialRampToValueAtTime(top, now + when + .2);
    }
  }
  // One run of clicks. Each is a few thousandths of a second long, so a whole run is made once and
  // played again, and not built from a sound for every click.
  function trainOf(n) {
    if (clicks[n]) return clicks[n];
    const [from, to, long, pitch] = trains[n], {sampleRate} = context, buffer = context.createBuffer(1, Math.ceil(sampleRate * long), sampleRate);
    const samples = buffer.getChannelData(0), ring = Math.ceil(sampleRate * .004);
    for (let at = 0; at < long - .005;) {
      const t = at / long, start = Math.floor(at * sampleRate), loud = Math.min(1, t * 6, (1 - t) * 5) * between(.75, 1);
      for (let i = 0; i < ring; i++) {
        const s = i / sampleRate;
        samples[start + i] += loud * Math.exp(-s * 1500) * Math.min(1, i / 3) * (.75 * Math.sin(2 * Math.PI * 4300 * pitch * s) + .35 * Math.sin(2 * Math.PI * 7100 * pitch * s));
      }
      at += 1 / (from * (to / from) ** t) * between(.94, 1.06);
    }
    return clicks[n] = buffer;
  }
  // One of the pod, somewhere round the side that most of it is on.
  const caller = (kind, limit, level, side) => beside(kind, limit, level, clamp(side + between(-.45, .45), -1, 1) * .75);
  // A pod of dolphins, all talking at once. `near` runs from 0 to 1. The nearer they are, the more
  // of them there are to hear, and the faster they click. It stops for anything the player has to
  // listen for.
  function pod(near, side, dt, danger) {
    if (near < .02) {
      clicksIn = whistleIn = 0;
      return;
    }
    if (!playing() || game.warning || danger) {
      for (const kind of ['clicks', 'whistle']) for (const v of live(kind)) v.stop();
      return;
    }
    const share = (.25 + .75 * near) * (game.breathing ? .5 : 1), now = context.currentTime;
    if ((clicksIn -= dt) <= 0) {
      clicksIn = between(.75, 1.25) * (1.15 - .85 * near);
      const n = Math.min(trains.length - 1, Math.floor(near * 3 + Math.random() * 2.2)), source = context.createBufferSource();
      const v = caller('clicks', 5, clicking * share, side);
      source.buffer = trainOf(n);
      source.playbackRate?.setValueAtTime(between(.9, 1.12), now);
      source.connect(v.gain);
      startSource(v, source, now, trains[n][2] / .88);
    }
    if ((whistleIn -= dt) <= 0) {
      whistleIn = between(.7, 1.5) * (2 - 1.35 * near);
      const line = whistles[Math.floor(Math.random() * whistles.length)], high = between(.88, 1.1), long = line.at(-1)[0] * between(.9, 1.2);
      const v = caller('whistle', 3, whistling * share, side);
      for (const [harmonic, level] of [[1, 1], [2, .16]]) {
        const source = context.createOscillator(), gain = context.createGain(), slow = long / line.at(-1)[0];
        source.frequency.setValueAtTime(line[0][1] * high * harmonic, now);
        for (const [at, pitch] of line.slice(1)) source.frequency.exponentialRampToValueAtTime(pitch * high * harmonic, now + at * slow);
        envelope(gain.gain, now, long + .05, level, .06);
        source.connect(gain).connect(v.gain);
        v.nodes.push(gain);
        startSource(v, source, now, long + .05);
      }
    }
  }
  // The zap takes about 60 ms to make, so it's made over the first frames of a dive.
  function charge() {
    const until = performance.now() + 2;
    shocking ??= zapping();
    while (!shock && performance.now() < until) {
      const {done, value} = shocking.next();
      if (!done) continue;
      shock = context.createBuffer(1, value.length, zap.rate);
      shock.getChannelData(0).set(value);
      shocking = undefined;
    }
  }
  function score(depth, effort, race, drift, danger, ride, landing, along) {
    if (!music || !unlocked || context.state !== 'running') return;
    if (game.phase === 'countdown') music.newDive();
    else if (game.music && audible()) {
      // Let the tune fall away as the whale turns on its side. It comes back as the wave passes.
      const volume = (game.warning ? .5 : game.breathing ? .6 : landing && game.sound ? .38 : 1) * (dark() ? night.music : 1), hush = !!game.warning, below = dark() ? night.below : 0;
      if (game.phase !== 'playing') music.play(volume, hush, below, effort);
      // Oxygen and a breath come first.
      else music.play(volume, hush, depth + below, effort, race, drift, hush || game.breathing ? undefined : danger, ride, along);
    }
  }
  function update(depth, stroke, dt, openWater, effort, race = -1, drift = 0, danger, ride = 0, landing = false, along = 0) {
    score(depth, effort, race, drift, danger, ride, landing, along);
    if (!enabled()) return;
    if (!shock) charge();
    if (!ocean.length) ocean = [layer(820, .55, .105, 0), layer(310, .55, .067, 3.7), layer(95, .8, .043, 7.1)];
    const welcoming = game.phase !== 'playing';
    if (welcoming) depth = 0;
    const surface = Math.exp(-Math.max(0, depth) / 3.5);
    const deep = clamp(depth / 24, 0, 1);
    const levels = [(.045 + .32 * surface) * .9, .13 + .055 * (1 - surface), .025 + .095 * deep];
    for (let i = 0; i < ocean.length; i++) ocean[i].gain.gain.setTargetAtTime(levels[i] * (dark() ? night.sea : 1), context.currentTime, .45);
    if (welcoming) { previousStroke = undefined; return; }
    // The mesh owns the accumulated stroke phase, including its slowed greeting.
    // Sound starts at the power sweep and leaves the recovery/glide quiet.
    const sweep = Math.floor(stroke - .145);
    if (previousStroke !== undefined && sweep > previousStroke && depth > .7) {
      play('stroke', pick('sweep', 3), 1);
    }
    previousStroke = sweep;
    // Rising into the bright water just below the surface.
    if (depth > 2.4) underneath = true;
    else if (underneath && depth < 1.3) {
      underneath = false;
      play('fizz', pick('fizz', 2), 1);
    }
    whaleIn -= dt;
    if (whaleIn <= 0 && openWater && depth > 4) {
      whale();
      whaleIn = between(22, 43);
    }
  }
  // A watcher runs inside the tap that changed a setting, so sound can resume
  // there. Study views never call `unlock`, so a setting starts nothing in them.
  function follow() {
    if (!asked) return;
    if (audible()) unlock();
    else mute();
  }
  game.watch('sound', follow);
  game.watch('music', follow);
  game.watch('phase', () => { if (!audible()) mute(); });

  return {
    unlock, mute, wake, endBreath, update, chorus, pod, paddlers, engine: rumble, current: rapids,
    restartMusic() { music?.restart(); },
    // The "3" comes in the same tap that starts the audio, which takes a moment.
    count(remaining = 3) {
      const say = () => { if (enabled() && game.phase === 'countdown') play('count', `count-${remaining}`, 2); };
      if (context?.state === 'running') say();
      else resumed?.then(() => { if (game.cue === String(remaining)) say(); }, () => {});
    },
    // The race's music has a drum for each number, so these are only for when
    // it's off.
    ready(remaining) { if (playing() && !game.music) play('count', `count-${remaining}`, 2); },
    // A comb jelly lights up: three soft, glassy notes. `side` is -1 on the left and 1 on the right.
    glimmer(side) {
      if (!playing()) return;
      const v = voice('glimmer', 2), pan = context.createStereoPanner(), now = context.currentTime;
      pan.pan.value = .7 * side;
      v.gain.disconnect();
      v.gain.connect(pan).connect(effects);
      v.nodes.push(pan);
      [1318.5, 1760, 2217.5].forEach((pitch, i) => tone(v, pitch, pitch * .998, now + i * .07, 1.1 - .2 * i, .05 - .012 * i, 'sine', .05));
    },
    plunge() { if (playing()) play('plunge', 'plunge', 1); },
    dive() { if (playing()) play('plunge', 'dive', 1); },
    // A group plays one chime for each fish, quieter and `apart` seconds from the
    // last, so it's a quick run rather than one loud note.
    fish(count = 1, apart = 0) {
      if (!playing()) return;
      if (count === 1) return play('fish', pick('fish', 3), 4);
      const v = voice('run', 2), now = context.currentTime;
      v.gain.gain.value = 1 / effectsLevel;
      for (let i = 0; i < count; i++) {
        const clip = clips.get(`fish-${1 + i % 3}`);
        if (!clip) continue;
        const source = context.createBufferSource(), gain = context.createGain();
        source.buffer = clip.buffer;
        gain.gain.value = chimes / Math.sqrt(count) * (i === count - 1 ? 1.3 : 1);
        source.connect(gain).connect(v.gain);
        v.nodes.push(gain);
        startSource(v, source, now + i * apart, clip.buffer.duration - clip.start, clip.start);
      }
    },
    // One mouthful of a ball of fish. These come many times a second, so each is
    // quieter, and more can overlap before one is cut short.
    mouthful() {
      const v = playing() && play('mouthful', pick('fish', 3), 6);
      if (v) v.gain.gain.value = mouthfuls / effectsLevel;
    },
    // The turtle eats a pale jellyfish: a soft, wet gulp of two round bubbles, each rising. It's a clear note
    // with no edge, so it's nothing like the crackle and buzz of one that stings.
    slurp() {
      if (!playing()) return;
      const v = voice('slurp', 3), now = context.currentTime;
      tone(v, 290, 560, now, .15, .3, 'sine', .02);
      tone(v, 380, 830, now + .1, .13, .2, 'sine', .015);
      wash(v, 500, 900, now, .16, .18, .04, 1.2);
    },
    // A few high notes that rise as the rainbow fish is caught. They fit every chord.
    rainbow() {
      if (!playing()) return;
      const v = voice('rainbow'), now = context.currentTime;
      [84, 89, 91, 96, 101].forEach((note, i) => {
        const pitch = hz(note), when = now + i * .085;
        tone(v, pitch, pitch, when, 1.1, .11, 'sine', .008);
        tone(v, pitch * 2, pitch * 2, when, .5, .025, 'sine', .008);
      });
    },
    // Climb the D minor scale for the whole streak. The octave carries the bell on a phone.
    ring(row = 1) {
      if (!playing()) return;
      const v = voice('ring', 3), now = context.currentTime, step = row - 1;
      const pitch = hz([58, 60, 62, 64, 65, 67, 69][step % 7] + 12 * Math.floor(step / 7));
      tone(v, pitch, pitch, now, 1.45, .36, 'sine', .006);
      tone(v, pitch * 2, pitch * 2, now, 1.1, .27, 'sine', .004);
      tone(v, pitch * 2.76, pitch * 2.76, now, .28, .09, 'sine', .003);
      // Fold the little bells down an octave as needed to keep the last ones bright and audible.
      let high = pitch * 4;
      while (high > 2100) high /= 2;
      [1, 1.5, 2, 1.5, 2, 3].forEach((ratio, i) => {
        const note = high * ratio, when = now + .045 + i * .06;
        tone(v, note, note, when, .58, .16 - i * .012, 'sine', .003);
        tone(v, note * 2.01, note * 2.01, when, .16, .035, 'sine', .003);
      });
    },
    // Tiny bells for the fish that brings a tired turtle's music back in tune, just
    // after its usual chime. They fit every chord too. Without music there's no
    // tune to bring back.
    sparkle() {
      if (!playing() || !game.music) return;
      const v = voice('sparkle'), now = context.currentTime+.1;
      [96, 103, 101, 108, 103, 113, 108, 115].forEach((note, i) => {
        const pitch = hz(note), when = now + i * .065;
        tone(v, pitch, pitch, when, .55, .15, 'sine', .004);
        tone(v, pitch * 2.76, pitch * 2.76, when, .12, .025, 'sine', .003);
      });
    },
    nose() { if (playing()) play('nose', pick('nose', 3), 1); },
    // `near` runs from 0 to 1 and `side` from -1 on the left to 1 on the right.
    stream(near, side) {
      if (!playing()) return;
      if (!near) return endStream();
      if (!stream) {
        const clip = clips.get('stream');
        if (!clip) return;
        const v = voice('stream'), source = context.createBufferSource(), pan = context.createStereoPanner();
        // Panning a stereo recording adds one side to the other, which is too loud.
        pan.channelCount = 1;
        pan.channelCountMode = 'explicit';
        source.buffer = clip.buffer;
        source.loop = true;
        source.loopStart = clip.start;
        source.loopEnd = clip.start + streamLoop;
        v.gain.gain.value = 0;
        source.connect(pan).connect(v.gain);
        v.nodes.push(pan);
        startSource(v, source, context.currentTime, Infinity, clip.start);
        stream = {v, pan};
      }
      stream.v.gain.gain.setTargetAtTime(near / effectsLevel, context.currentTime, .12);
      stream.pan.pan.setTargetAtTime(side * .85, context.currentTime, .12);
    },
    // Call this on every step while air is low. The heartbeat and panting build
    // to the moment air runs out, so after a pause it picks up where `left` puts it.
    urgent(left) {
      if (!playing() || live('urgent').length) return;
      // The ocean sinks slowly at first, as the heartbeat grows.
      endTalk();
      endEngine();
      for (const kind of ['animal', 'diver', 'clicks', 'whistle', 'wade']) for (const v of live(kind)) v.stop();
      if (play('urgent', 'urgent', 1, lowAir - left)) hush(.3, clamp((left - 4) / 3, .07, 2));
    },
    calm() {
      for (const v of live('urgent')) {
        v.stop();
        hush(1, .5);
      }
    },
    // An animal coming into view. Sharks and jellyfish are quiet.
    meet(kind, side = 0, distance = 30) {
      if (kind === 'whale') whaleIn = Math.max(whaleIn, 30);
      const call = {whale: song, dolphin: chatter}[kind], v = call && animal(side, distance);
      if (v) call(v);
    },
    // The turtle brushes against a friendly animal or a person: a soft, low bump
    // and a little water moving. The octave above is there for phone speakers.
    nudge(side = 0) {
      const v = animal(side, 0);
      if (!v) return;
      const now = context.currentTime;
      tone(v, 176, 98, now, .42, .2, 'sine', .035);
      tone(v, 352, 210, now, .26, .06, 'sine', .035);
      wash(v, 520, 230, now, .6, .5, .07, .8);
    },
    // The turtle knocks into litter: a short, hollow knock and a crackle of thin plastic.
    bump() {
      if (!playing()) return;
      const v = voice('bump', 2), now = context.currentTime;
      tone(v, 300, 150, now, .16, .2, 'triangle', .008);
      wash(v, 1900, 1100, now + .02, .14, .5, .01, 1.6);
    },
    // A jellyfish has stung the turtle.
    zap() {
      if (!playing() || !shock) return;
      const v = voice('zap'), source = context.createBufferSource();
      source.buffer = shock;
      v.gain.gain.value = zapped / effectsLevel;
      source.connect(v.gain);
      startSource(v, source, context.currentTime, zap.lasts);
    },
    // The turtle goes 'in' to the great current or 'out' of it. A `strong` one is through its side: water parting, and then a few bubbles.
    rush(way, strong) {
      if (!playing()) return;
      const v = voice('rush', 2), now = context.currentTime, loud = rushing.splash * (strong ? 1 : .45), into = way === 'in';
      // The thump of hitting it, the wall of water, the spray that comes down after that, and then bubbles.
      tone(v, 210, 70, now, .3, .5 * loud, 'sine', .006);
      wash(v, into ? 1900 : 800, into ? 420 : 2100, now, 1.1, loud, .012, .5);
      wash(v, 3200, 1100, now + .04, 1.3, .5 * loud, .05, .6);
      for (let i = 0; i < 5; i++) wash(v, between(1800, 3400), 1200, now + .3 + i * between(.09, .15), .16, .22 * loud, .006, 1.1);
      for (let i = 0; i < 7; i++) tone(v, between(380, 620), between(700, 1050), now + .2 + i * between(.07, .11), .12, .13 * loud, 'sine', .012);
    },
    // Two deep drums and a rush of water, just before the white water hits.
    warn() {
      if (!playing()) return;
      const v = voice('warn', 2), now = context.currentTime;
      for (const [at, loud] of [[0, .7], [.24, 1]]) {
        tone(v, 128, 52, now + at, .5, .85 * loud, 'sine', .005);
        tone(v, 256, 120, now + at, .24, .4 * loud, 'triangle', .004);
        wash(v, 900, 320, now + at, .09, .5 * loud, .003, .7);
      }
      wash(v, 500, 1700, now + .3, .8, .4, .5, .6);
    },
    // Thunder heard through the water: a soft crack, then a long, uneven roll. The higher rumble is for a phone's small speaker.
    thunder() {
      if (!playing()) return;
      const v = voice('thunder', 2), now = context.currentTime + between(.25, .5), loud = between(.75, 1);
      wash(v, 1300, 260, now, .5, .5 * loud, .02, .5);
      for (let i = 0, at = 0; i < 6; i++, at += between(.16, .42)) {
        const left = loud * (1 - i / 7);
        tone(v, between(74, 96), 38, now + at, 1, .55 * left, 'sine', .04);
        wash(v, between(240, 420), 110, now + at, 1.1, .9 * left, .06, .6);
      }
    },
    // The bag slips off a flipper: a soft swish that rises, and two small bubbles.
    slip() {
      if (!playing()) return;
      const v = voice('slip'), now = context.currentTime;
      wash(v, 500, 1900, now, .5, .5, .12, .9);
      tone(v, 420, 700, now + .2, .14, .14, 'sine', .015);
      tone(v, 560, 940, now + .34, .14, .11, 'sine', .015);
    },
    blow(kind, side = 0, distance = 30) {
      const v = animal(side, distance);
      if (!v) return;
      if (kind === 'whale') wash(v, 620, 240, context.currentTime, 1.5, .8, .07, .6);
      else wash(v, 1500, 700, context.currentTime, .45, 1.3, .02, .7);
    },
    // A whale landing on its side or a dolphin diving back in after a leap.
    splash(kind, side = 0, distance = 30) {
      const v = animal(side, distance);
      if (!v) return;
      const now = context.currentTime;
      if (kind === 'whale') {
        // The slap of the flank, then the weight behind it. Keep a higher band for small speakers.
        tone(v, 152, 43, now, .84, .55, 'sine', .012);
        wash(v, 1450, 370, now, 1.25, 1.25, .009, .6);
        wash(v, 340, 78, now + .035, 3.6, 1.65, .09, .65);
        wash(v, 640, 130, now + .16, 2.7, 1.1, .18, .55);
        // The spray falls back in several smaller crashes.
        for (let i = 0; i < 4; i++) wash(v, 2500 - 360*i, 420, now + .22 + .23*i, 1.6, .75 - .12*i, .07, .7);
        return;
      }
      wash(v, 900, 300, now, .7, 1.1, .015, .6);
      wash(v, 2600, 900, now + .05, .9, .45, .08, .7);
    },
    // A diver breathing `way`, 'in' or 'out', which is quiet until they're close.
    scuba(way, side = 0, distance = 10) {
      const clip = clips.get(`scuba-${way}`), v = clip && !game.breathing && animal(side, 0, 'diver');
      if (!v) return;
      const source = context.createBufferSource();
      source.buffer = clip.buffer;
      v.gain.gain.value = clamp(1.25 - distance / 13, 0, 1) / effectsLevel;
      source.connect(v.gain);
      startSource(v, source, context.currentTime, clip.buffer.duration - clip.start, clip.start);
    },
    // A soft burst of static from the divers' radio, with no voice in it.
    crackle(level = 1, side = 0) {
      const v = !game.breathing && animal(side, 0, 'diver');
      if (!v) return;
      const now = context.currentTime, long = between(.3, .5);
      v.gain.gain.value = 3.6 * level;
      wash(v, 1900, 2300, now, long, .16, .01, 1.1);
      for (let at = 0; at < long; at += between(.02, .07)) wash(v, between(1500, 3000), 1800, now + at, .018, between(.2, .6), .002, 2);
      tone(v, 1250, 900, now + long, .035, .03, 'triangle', .003);
    },
    // Somebody paddling: a soft swirl as a foot comes down, and a small plop when a hand goes into the water.
    wade(event, side = 0, distance = 10) {
      const near = clamp(1.1 - distance / 26, 0, 1) ** 1.5;
      if (event === 'lift' || near < .05 || !playing() || game.warning) return;
      const v = beside('wade', 3, wading * near * (game.breathing ? .5 : 1), side * .7), now = context.currentTime;
      if (event === 'step') {
        wash(v, between(520, 640), between(200, 260), now, between(.32, .46), .55, .07, .8);
        if (Math.random() < .4) tone(v, between(210, 260), between(330, 420), now + between(.12, .22), .09, .05, 'sine', .012);
      } else {
        wash(v, 900, 320, now, .4, .7, .012, .7);
        tone(v, 230, 470, now + .06, .15, .16, 'sine', .015);
        tone(v, 320, 610, now + .2, .1, .08, 'sine', .012);
      }
    },
    breath() { if (playing()) play('breath', 'breath', 1); }
  };
}
