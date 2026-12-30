// The seabed away from the reefs, in world metres. The shore is towards +Z.
export const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
export function smooth(a, b, x) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}
// Ease a value towards a target. `time` is the seconds for most of the change.
export const near = (value, target, dt, time) => value + (target - value) * (1 - Math.exp(-dt / time));
// Part of the way through a range, by a share from 0 to 1.
export const between = ([a, b], t) => a + (b - a) * t;
// The same angle, from -PI to PI.
export const turned = a => Math.atan2(Math.sin(a), Math.cos(a));

// How much of anything the water hides, by how many metres away it is and by that squared.
export const hides = [.034,.00144];

export function sandDepth(d) {
  return 5.2 + .031 * Math.max(0, d - 21) ** 2;
}

// Low banks of sand near the beach, where people can stand. Everywhere else the sand is too deep for that. They're clear of every
// reef and gold fish. Each is long from side to side, highest in the middle, and slopes down to the sand round it.
export const sandbanks = {
  at:[{x:-44,z:18},{x:50,z:18}],
  top:1.15, rim:1.9, // How deep the water is over the middle, and round the edge of the flat part.
  flat:[13.4,9.8], // How far the flat part goes from the middle, along the beach and out from it,
  foot:[25,18] // and the same for the foot of the slope.
};
// How much higher the sand is because of one of them.
export function rise(x, z) {
  const {at,top,rim,flat,foot} = sandbanks;
  for (const bank of at) {
    const dx = x-bank.x, dz = z-bank.z;
    if (Math.abs(dx)>=foot[0] || Math.abs(dz)>=foot[1]) continue;
    const out = Math.hypot(dx/foot[0],dz/foot[1]);
    if (out >= 1) continue;
    const from = Math.hypot(dx/flat[0],dz/flat[1])*(1+.07*Math.sin(3*Math.atan2(dz,dx)+bank.x));
    const depth = from < 1 ? top+(rim-top)*smooth(0,1,from) : rim+(sandDepth(0)-rim)*smooth(0,1,(from-1)/(from-out));
    return sandDepth(0)-depth;
  }
  return 0;
}

export function sandHeight(x, z) {
  return .1*Math.sin(x*1.3+z*.6) + .06*Math.cos(x*2-z) - sandDepth(-z) + rise(x,z);
}
