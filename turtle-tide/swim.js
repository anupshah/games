// Metres. Distance increases along -Z. Depth is independent of the seabed.
export const speed = 3.4;
export const edge = 4.4;
export const maxDepth = 11;
export const step = 1 / 120;
export const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
export function smooth(a, b, x) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

// Integrate a changing slope. Straight approaches give the eye time to see
// the following arc before the chase camera starts turning.
function ramp(x) {
  return x <= 0 ? 0 : x >= 24 ? x - 12 : x * x / 48;
}
export function center(d) {
  if (d < 75) return .46 * ramp(d - 51);
  const p = (d - 75) % 108;
  return .46 * (12 + p - 2 * ramp(p - 30) + 2 * ramp(p - 84));
}
export function heading(d, ahead = .5) {
  return Math.atan((center(d + ahead) - center(d - .5)) / (ahead + .5));
}
export function sandDepth(d) {
  return 5.2 + .031 * Math.max(0, d - 21) ** 2;
}

// Shared with the displaced water mesh. Finer ripples only perturb its normal.
export const waves = [[.085, .63, -.44, 1.17], [.062, -.38, -.93, -1.41], [.032, 1.39, .82, 1.8]];
export function swell(x, z, time) {
  let height = 0;
  for (const [amp, a, b, rate] of waves) height += amp * Math.sin(a*x + b*z + rate*time);
  return height;
}
export function depthLimit(distance) {
  // Leave room above the shallowest sand under the trailing flippers.
  return Math.min(maxDepth, sandDepth(distance - 1) - .76);
}
export function swimmer(distance = 0, offset = 0, depth = 1.65) {
  depth = clamp(depth, 0, depthLimit(distance));
  return { distance, offset: clamp(offset, -edge, edge), depth,
    turn: 0, pitch: .27*smooth(.8, 0, depth), yaw: heading(distance, 6) };
}
export function advance(body, horizontal, vertical, dt) {
  body.distance += speed * dt;
  const limit = depthLimit(body.distance);
  const room = limit - body.depth;
  const dive = vertical > 0 ? Math.min(1, room / .52) : 1;
  body.offset = clamp(body.offset + horizontal * 3.3 * dt, -edge, edge);
  const change = vertical * dive * 3.15 * dt;
  // Settle the last millimetre instead of approaching the limit forever.
  const depth = change > 0 && room < .001 ? limit : clamp(body.depth + change, 0, limit);
  const lift = smooth(.8, 0, depth);
  const incline = (body.depth - depth) / dt * .135;
  body.pitch += ((incline * (1 - lift) + lift * .27) - body.pitch) * (1 - Math.exp(-8*dt));
  body.depth = depth;
  body.turn += (horizontal - body.turn) * (1 - Math.exp(-7*dt));
  body.yaw += (heading(body.distance, 6) - body.yaw) * (1 - Math.exp(-4*dt));
}

export function drag(dx, dy, radius) {
  const axis = delta => Math.sign(delta) * clamp((Math.abs(delta) - 4) / radius, 0, 1);
  return [axis(dx), axis(dy)];
}

// At the surface, keep the nostrils a little above the local swell even
// when a bank, stroke or head turn changes their distance from the shell.
export function bodyHeight(depth, time, nose) {
  const lift = smooth(1, 0, depth);
  const bob = .026*Math.sin(time*3.35);
  const breath = lift ? swell(nose.x, nose.z, time) + .062 - nose.y : 0;
  return -depth + lift*breath + (1-lift)*bob;
}

export function cameraRise(distance, y, desired) {
  // Allow for the full camera boom over the slope, and stay below troughs.
  return clamp(desired, -sandDepth(distance-4)+.36-y, -.57-y);
}
