// The straightest sight line is just before the landscape repeats at 96 m.
export function nextCrossing(previous = 0) {
  const lap = Math.round(previous/96) + (previous ? 3 : 1) + Math.floor(Math.random()*3);
  return lap*96 - 8 + Math.random()*6;
}

export const scale = .78;
export const groundPause = .25;
export const recoveryTime = 3.25 + groundPause;
export const strideTime = .68;

// Seconds relative to passing the rabbit. Integrate short ramps in velocity
// so the deer can come to rest with all four feet planted.
export function travel(t) {
  const ramp = u => u < 0 ? 0 : u < .2 ? 2.5*u*u : u-.1;
  return -4.05 - 1.9*ramp(-t-2.85) + 1.92*ramp(t+2.1);
}

export function step(t, offset) {
  // Each stance holds the same world-space hoof target. Swing between
  // successive prints, staggering the hind foot just before its forefoot.
  const cycle = t/strideTime + offset;
  const phase = cycle - Math.floor(cycle);
  const mid = t + (.28-phase)*strideTime;
  const from = travel(mid), to = travel(mid+strideTime);
  const u = Math.max(0,(phase-.56)/.44);
  return {
    reach: (from + (to-from)*u*u*(3-2*u) - travel(t))/scale,
    lift: .14*(to-from)*Math.sin(Math.PI*u)**2
  };
}

export function touchesDeer(ahead, along, height) {
  // Local +X points towards the nose. Leave the ear tips forgiving.
  if (Math.abs(ahead) > .62 || along < -.98 || along > 1.55) return false;
  return height < (along < .42 ? 1.2 : 1.54);
}
