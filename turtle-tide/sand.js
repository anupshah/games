// The seabed away from the reefs, in world metres. The shore is towards +Z.
export const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
export function smooth(a, b, x) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}
// Ease a value towards a target. `time` is the seconds for most of the change.
export const near = (value, target, dt, time) => value + (target - value) * (1 - Math.exp(-dt / time));

export function sandDepth(d) {
  return 5.2 + .031 * Math.max(0, d - 21) ** 2;
}

export function sandHeight(x, z) {
  return .1*Math.sin(x*1.3+z*.6) + .06*Math.cos(x*2-z) - sandDepth(-z);
}
