// The last ten seconds of air. The sound file and the warning panel both use
// these beats, so the panel throbs with the heartbeat.
export const lowAir = 10;
export const beats = [];
for (let at = 0; at < lowAir;) {
  const gap = at < 4 ? 1.2 * (1 / 1.2) ** (at / 4) : .4 ** ((at - 4) / 6);
  beats.push({at, gap});
  at += gap;
}

// How far through the warning we are, from 0 to 1.
export const alarm = left => Math.min(1, Math.max(0, 1 - left / lowAir));

// The panel's throb, from 0 to 1: a quick swell on each beat, then a slower fade.
export function throb(left) {
  const since = lowAir - left, beat = beats.findLast(b => b.at <= since + 1e-9);
  if (!beat || left <= 0) return 0;
  const x = (since - beat.at) / beat.gap;
  return x < .15 ? Math.sin(Math.PI / 2 * Math.max(0, x) / .15) : ((1 - x) / .85) ** 2;
}
