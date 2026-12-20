// Metres. Distance increases along -Z. Depth is independent of the seabed.
export const speed = 3.4;
export const edge = 4.4;
export const reefPeriod = 216;
export const cameraReach = 3.44;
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
// The seeded reef returns every 216 m. Leave the extra room through blue
// water, tapering only on approach to the next reef.
function rightEdge(distance, d) {
  const extra = distance >= reefPeriod && d < 94 ? smooth(94,66,d) : smooth(108,126,d);
  return edge + 11.1*extra;
}

// A rounded, full-depth buffer around the pillar, including the exposed
// branches. Keep the trailing camera boom clear before allowing a crossover.
const pillar = 5.6;
function steer(distance, previous, desired, wide) {
  if (!wide) return clamp(desired,-edge,edge);
  const d = distance % reefPeriod;
  const radius = 5.25*smooth(123,131.5,d)*smooth(147.5,139,d);
  if (radius > 0) {
    desired = previous <= pillar ? Math.min(desired,pillar-radius) : Math.max(desired,pillar+radius);
  }
  return clamp(desired,-edge,rightEdge(distance,d));
}

// Divide the existing loose streams before the rock and merge them in blue.
export function guideOffset(distance, offset, right) {
  const d = distance % reefPeriod;
  const split = smooth(106,128,d)*smooth(164,140,d);
  return offset*(1-.55*split) + (right ? 13 : -1.6)*split;
}

export function swimmer(distance = 0, offset = 0, depth = 1.65, wide = true) {
  depth = clamp(depth, 0, depthLimit(distance));
  return { distance, wide, offset: steer(distance,offset,offset,wide), depth,
    turn: 0, pitch: .27*smooth(.8, 0, depth), yaw: heading(distance, 6) };
}
export function advance(body, horizontal, vertical, dt) {
  body.distance += speed * dt;
  const limit = depthLimit(body.distance);
  const room = limit - body.depth;
  const dive = vertical > 0 ? Math.min(1, room / .52) : 1;
  const previous = body.offset;
  body.offset = steer(body.distance,previous,previous + horizontal * 3.3 * dt,body.wide);
  const change = vertical * dive * 3.15 * dt;
  // Settle the last millimetre instead of approaching the limit forever.
  const depth = change > 0 && room < .001 ? limit : clamp(body.depth + change, 0, limit);
  const lift = smooth(.8, 0, depth);
  const incline = (body.depth - depth) / dt * .135;
  body.pitch += ((incline * (1 - lift) + lift * .27) - body.pitch) * (1 - Math.exp(-8*dt));
  body.depth = depth;
  // Follow actual movement through the split, including glancing off a
  // ledge. Holding against a limit shouldn't aim the camera into the rock.
  const d = body.distance % reefPeriod;
  const moving = clamp((body.offset-previous)/(3.3*dt),-1,1);
  const follow = body.wide ? smooth(104,114,d)*smooth(164,150,d) : 0;
  const turn = horizontal + (moving-horizontal)*follow;
  body.turn += (turn - body.turn) * (1 - Math.exp(-7*dt));
  const aim = heading(body.distance, 6) + .095*follow*moving;
  body.yaw += (aim - body.yaw) * (1 - Math.exp(-4*dt));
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
