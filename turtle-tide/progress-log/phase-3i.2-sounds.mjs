// Makes the divers' breathing in turtle-tide/sounds from two clips in turtle-tide/listening/clips.
// Both clips are from Pixabay 429804, by spinopel. Needs macOS for afconvert.
// Run: node turtle-tide/progress-log/phase-3i.2-sounds.mjs
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const rate = 44100, here = fileURLToPath(new URL('..', import.meta.url)), work = mkdtempSync(join(tmpdir(), 'turtle-divers-'));
const smooth = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
// `length` leaves out the valve's loud click at the end of the breath in. `loud` is the average level.
const clips = {'scuba-in': {length: 1.36, rise: .3, fall: .22, loud: .05}, 'scuba-out': {length: 1.45, rise: .05, fall: .7, loud: .075}};

// Keep what's between two frequencies, which takes out the rumble and the harshest hiss.
function between(samples, low, high) {
  for (const [pitch, keep] of [[low, 'high'], [low, 'high'], [high, 'low']]) {
    const a = 1 - Math.exp(-2 * Math.PI * pitch / rate);
    let slow = 0;
    samples = samples.map(v => { slow += a * (v - slow); return keep === 'high' ? v - slow : slow; });
  }
  return samples;
}

for (const [name, {length, rise, fall, loud}] of Object.entries(clips)) {
  const file = readFileSync(join(here, 'listening/clips', `${name}.wav`)), channels = file.readUInt16LE(22), data = file.subarray(44);
  const size = Math.min(Math.floor(data.length / 2 / channels), Math.round(length * rate));
  // One channel, so the game can place it to one side.
  let samples = Float64Array.from({length: size}, (_, i) => {
    let sum = 0;
    for (let c = 0; c < channels; c++) sum += data.readInt16LE((i * channels + c) * 2) / 32768 / channels;
    return sum;
  });
  samples = between(samples, 300, 3600).map((v, i) => v * smooth(i / rate / rise) * smooth((size - 1 - i) / rate / fall));
  const level = loud / Math.sqrt(samples.reduce((sum, v) => sum + v * v, 0) / size), wav = Buffer.alloc(44 + size * 2);
  wav.write('RIFF');
  wav.writeUInt32LE(36 + size * 2, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(size * 2, 40);
  samples.forEach((v, i) => wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v * level)) * 32767), 44 + i * 2));
  writeFileSync(join(work, `${name}.wav`), wav);
  execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '64000', join(work, `${name}.wav`), join(here, 'sounds', `${name}.m4a`)]);
}
rmSync(work, {recursive: true});
