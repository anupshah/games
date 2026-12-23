// The seabed away from the reefs, in world metres. The shore is towards +Z.
export const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
export function smooth(a, b, x) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

export function sandDepth(d) {
  return 5.2 + .031 * Math.max(0, d - 21) ** 2;
}

export function sandHeight(x, z) {
  return .1*Math.sin(x*1.3+z*.6) + .06*Math.cos(x*2-z) - sandDepth(-z);
}
