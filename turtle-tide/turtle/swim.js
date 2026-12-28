import { channels, channelsNear, nearestChannel, nearestPlace, onBank } from '../sea/areas.js';
import { banks, buildBank } from '../sea/banks.js';
import { forest, inKelp } from '../sea/kelp.js';
import { center, heading, outcrops } from '../sea/outcrops.js';
import { reefLimit, reefTop } from '../sea/reef-places.js';
import { clamp, near, sandDepth, sandHeight, smooth } from '../sea/sand.js';
import { flow, raise, surge } from '../sea/surge.js';

// World metres. Heading zero points along -Z, positive turns right.
// Study starts are placed at this speed, so it doesn't follow energy.
export const speed = 3.4;
export const turnRate = Math.PI/3;
export const maxDepth = 30;
export const step = 1 / 120;
export { clamp, near, sandDepth, sandHeight, smooth };

// Where a point is from the turtle: ahead, to the right, below and how far in all.
export function from(body,p,heading=body.heading) {
  const dx = p.x-body.x, dz = p.z-body.z, down = p.depth-body.depth, sin = Math.sin(heading), cos = Math.cos(heading);
  return {ahead:dx*sin-dz*cos, side:dx*cos+dz*sin, down, away:Math.hypot(dx,dz,down)};
}
// The other way round: the point that's so far ahead of something, to its right and below it.
export function place({x,z,depth,yaw},ahead,side,down=0) {
  const sin = Math.sin(yaw), cos = Math.cos(yaw);
  return {x:x+sin*ahead+cos*side,z:z-cos*ahead+sin*side,depth:depth+down};
}

// Shared with the displaced water mesh. Finer ripples only perturb its normal.
export const waves = [[.085, .63, -.44, 1.17], [.062, -.38, -.93, -1.41], [.032, 1.39, .82, 1.8]];
export function swell(x, z, time) {
  let height = raise(x,z,time);
  for (const [amp, a, b, rate] of waves) height += amp * Math.sin(a*x + b*z + rate*time);
  return height;
}
export function depthLimit(distance) {
  // Leave room above the shallowest sand under the trailing flippers.
  const floor = sandDepth(distance - 1) - .76;
  // Round the join so a returning swimmer eases onto the steep slope.
  const blend = Math.max(0, 1 - Math.abs(maxDepth-floor)/4);
  return Math.min(maxDepth, floor) - blend*blend;
}
// The deepest the turtle can be at a point, over sand or a wide reef. A fast ride can take it further down than it can swim, to `below`.
export const deepest = ({x,z,below=0}) => Math.min(Math.max(depthLimit(-z), Math.min(below,sandDepth(-z)-3)), reefLimit(x,z));
// The depth of the sand, or of the coral on a wide reef.
export const bottom = (x,z) => Math.min(sandDepth(-z), reefTop(x,z));

// Bridge narrow notches between neighbours on the same wall. A
// swimmer could nose into these but wouldn't have room to turn.
function wall(rocks) {
  const bounds = [...rocks];
  for (let i=0; i<rocks.length; i++) {
    const a = rocks[i];
    for (const b of rocks.slice(i+1)) {
      if (Math.hypot(a.x-b.x,a.z-b.z) > a.radius+b.radius+1.8) continue;
      bounds.push({x:(a.x+b.x)/2,z:(a.z+b.z)/2,radius:(a.radius+b.radius)/2});
    }
  }
  return bounds;
}
const shallows = wall(outcrops(true));
const channelWalls = channels.map(style => wall(outcrops(false,undefined,style)));
const offshore = banks.map(bank => wall(buildBank(bank)));
export const clearance = 1.25; // Between a rock and the middle of the turtle.
// A clear line can pass this far under where a wide reef lifts the turtle. That is about level
// with the top of its coral, so whatever is at the other end can still be seen.
const lift = 1;

// Bookmarks need the entire chain of overlapping spans. During a swim
// only collect rocks near the turning circle and boom.
function worldRocks(body, range = Infinity) {
  const bounds = [];
  function include(rocks, ox, oz) {
    for (const rock of rocks) {
      const rx = ox+rock.x, rz = oz+rock.z;
      if (Math.hypot(rx-body.x,rz-body.z) < rock.radius+range) bounds.push({x:rx,z:rz,radius:rock.radius});
    }
  }
  include(shallows,0,0);
  const visits = range<Infinity ? channelsNear(-body.z,60+range) : [nearestChannel(-body.z)];
  for (const {origin,kind} of visits) include(channelWalls[kind],0,-origin);
  offshore.forEach((rocks,k) => {
    const place = nearestPlace(k,body);
    if (!place) return;
    place.rocks ??= rocks.map(rock => {
      const [x,z] = onBank(place,rock.x,rock.z);
      return {x,z,radius:rock.radius};
    });
    if (Math.hypot(place.x-body.x,place.z-body.z)<place.radius+range+6) include(place.rocks,0,0);
  });
  return bounds;
}

// Every rock within this far of a point, for planning a way past them. It's more work
// than `obstacles`, so ask now and then and not on every step.
export const rocksAround = (point,range)=>worldRocks(point,range);

// Refresh after 8 m, leaving another 14 m for the turn, boom and padding. The
// widest turn is in a race.
let nearby, lastX = Infinity, lastZ = Infinity;
export function obstacles(body) {
  if (Math.hypot(body.x-lastX,body.z-lastZ)>=8) {
    lastX = body.x;
    lastZ = body.z;
    nearby = worldRocks(body,22);
  }
  return nearby;
}

// Shorten the boom progressively before it crosses a face. Minimise
// t + 4*max(0, gap(t) - padding) on the rear ray. The minimum is at
// the first intersection, where the gap shrinks at 1/4 of travel,
// or at an endpoint. Even a glancing turn eases the camera in.
export function cameraTrail(body, reach) {
  const sin = Math.sin(body.yaw), cos = Math.cos(body.yaw);
  let trail = reach;
  for (const rock of obstacles(body)) {
    const dx = rock.x-body.x, dz = rock.z-body.z;
    const along = dz*cos-dx*sin;
    if (along <= 0 || along > reach+rock.radius+2) continue;
    const across = Math.abs(dx*cos+dz*sin);
    const t = clamp(along-across/Math.sqrt(15),0,reach);
    const gap = Math.hypot(along-t,across)-rock.radius;
    const safe = gap < .18
      ? along-Math.sqrt((rock.radius+.18)**2-across**2)
      : t+4*(gap-.18);
    trail = Math.min(trail,safe);
  }
  return trail;
}

// Start deflecting only when the circle of a full turn away from
// the face is about to touch it. Keep the chosen side through seams.
function steer(body, input) {
  const radius = body.speed/(turnRate*body.agile);
  const sin = Math.sin(body.heading), cos = Math.cos(body.heading);
  let room = Infinity, nearest = .06, avoid = 0;
  for (const rock of obstacles(body)) {
    const dx = rock.x-body.x, dz = rock.z-body.z;
    const forward = dx*sin-dz*cos;
    const side = dx*cos+dz*sin;
    const buffer = rock.radius+clearance;
    if (forward <= 0 || forward > buffer+radius+.1 || Math.abs(side) > buffer+.1) continue;
    const gapOnTurn = Math.hypot(forward,Math.abs(side)+radius)-(radius+buffer);
    if (gapOnTurn < nearest) {
      nearest = gapOnTurn;
      avoid = side > 0 ? -1 : 1;
    }
    // In a tight corner or a close study start there may not be a
    // full turning circle. Ease off forward speed, never vertical input.
    const gap = Math.hypot(forward,side)-buffer;
    room = Math.min(room,gap*buffer/forward);
  }
  body.avoid = avoid ? body.avoid || avoid : 0;
  return {turn:body.avoid || input, pace:clamp(room/.12,0,1)};
}

// Divide the existing loose streams before the rock and merge them in blue.
export function guideOffset(distance, offset, right) {
  const {origin,kind} = nearestChannel(distance), {side} = channels[kind];
  const d = distance - origin;
  const split = smooth(106,128,d)*smooth(164,140,d);
  return offset*(1-.55*split) + side*(right ? 13 : -1.6)*split;
}

// The nose lifts as the turtle comes up for air, whatever its slope was.
function pitchAt(slope, depth) {
  const lift = smooth(.8, 0, depth);
  return slope*(1-lift) + .27*lift;
}

// Course time and offset only locate study starts. Once underway the guide
// has no influence on the turtle or camera.
export function swimmer(distance = 0, offset = 0, depth = startDepth, bearing = heading(distance,6)) {
  depth = clamp(depth, 0, depthLimit(distance));
  const start = center(distance)+offset;
  // A bookmark can be inside a rock. Find the nearer open interval
  // at this station once, without imposing a limit on subsequent travel.
  const z = -distance;
  const spans = [];
  for (const rock of worldRocks({x:start,z})) {
    const r = rock.radius+clearance;
    if (Math.abs(z-rock.z) >= r) continue;
    const width = Math.sqrt(r*r-(z-rock.z)**2);
    spans.push([rock.x-width,rock.x+width]);
  }
  let left = start, right = start;
  for (const [a,b] of spans.sort((u,v)=>u[0]-v[0])) {
    if (a < right && right < b) right = b;
  }
  for (const [a,b] of spans.sort((u,v)=>v[1]-u[1])) {
    if (a < left && left < b) left = a;
  }
  const x = start-left < right-start ? left : right;
  depth = Math.min(depth,deepest({x,z}));
  // `agile` is how many times more sharply it turns, for a race.
  return { x, z:-distance, depth, speed, agile:1, heading:bearing, yaw:bearing,
    turn:0, avoid:0, push:0, pitch:pitchAt(0,depth) };
}
// The full rate up or down, in metres a second.
export function verticalRate(depth, vertical) {
  // Keep fine control near the surface.
  return vertical < 0
    ? 3.15 + 5.85*smooth(0,4,depth)
    : 3.15 + 1.45*smooth(4,10,depth);
}
export function advance(body, horizontal, vertical, dt) {
  if (!dt) return;
  const {turn,pace} = steer(body,horizontal);
  const angle = turn*turnRate*body.agile*dt;
  const mid = body.heading+angle/2;
  body.x += body.speed*pace*dt*Math.sin(mid);
  body.z -= body.speed*pace*dt*Math.cos(mid);
  body.heading += angle;
  body.turn += (turn-body.turn)*(1-Math.exp(-7*dt));
  // Keep both angles continuous through north, even on repeated loops.
  body.yaw += (body.heading-body.yaw)*(1-Math.exp(-5*dt));

  const limit = deepest(body);
  const room = limit - body.depth;
  const dive = vertical > 0 ? Math.min(1, Math.max(0,room) / .52) : 1;
  // Turning never dilutes a full climb.
  const change = vertical * dive * verticalRate(body.depth,vertical) * dt;
  // Settle the last millimetre instead of approaching the limit forever.
  const depth = change > 0 && room < .001 ? limit : clamp(body.depth + change, 0, limit);
  const incline = clamp((body.depth - depth) / dt * .135,-.5,.56);
  body.pitch += (pitchAt(incline,depth) - body.pitch) * (1 - Math.exp(-8*dt));
  body.depth = depth;
}

// The water near the beach carries the turtle a little way back and forth. It only moves where it is, and never its heading,
// its speed or its depth. Next to a rock it can move the turtle along or away, but no closer. Call it before `advance`, which
// lifts the turtle over the coral and the sand.
const beside = [.15,.5]; // It pushes less towards a rock from the second of these, and not at all by the first.
export function carry(body, time) {
  const now = flow(body.x,body.z,body.depth,time), was = body.water ?? now;
  // Wherever a dive starts, the turtle is already part of the way through a wave.
  const carried = body.carried ??= {x:now.x,z:now.z};
  body.water = now;
  let x = now.x-was.x, z = now.z-was.z;
  const rocks = x || z ? obstacles(body) : [], gap = (rock,x,z)=>Math.hypot(body.x+x-rock.x,body.z+z-rock.z)-rock.radius-clearance;
  for (const rock of rocks) {
    const left = gap(rock,x,z);
    if (left>beside[1]) continue;
    const dx = body.x-rock.x, dz = body.z-rock.z, away = Math.hypot(dx,dz) || 1, into = -(x*dx+z*dz)/away;
    if (into<=0) continue;
    const less = into*smooth(beside[1],beside[0],left)/away;
    x += dx*less;
    z += dz*less;
  }
  // Between two rocks, sliding off one can lead into the other.
  if (rocks.some(rock=>gap(rock,x,z)<Math.min(beside[0],gap(rock,0,0)-1e-6))) x = z = 0;
  body.x += x;
  body.z += z;
  // Whatever a rock has stopped, the camera forgets little by little.
  carried.x = now.x+(carried.x+x-now.x)*settling;
  carried.z = now.z+(carried.z+z-now.z)*settling;
}
const settling = Math.exp(-step/2);
// The same for a turtle that's waiting, when there's no `advance` to lift it.
export function hover(body, time) {
  carry(body,time);
  body.depth = Math.min(body.depth,deepest(body));
}
// Where the turtle would be in still water, for judging the way to a fish by its middle.
export const stilled = body=>body.water ? {...body,x:body.x-body.water.x,z:body.z-body.water.z} : body;
// What the camera follows. It moves less than the turtle does, to be easy on the eyes. As reduced motion is turned on, its
// share goes down along with the waves, so the view doesn't jump.
export function steadied(body, follow = surge.camera*smooth(surge.calm,1,surge.much)) {
  if (!body.carried) return body;
  const less = 1-follow;
  return {...body,x:body.x-less*body.carried.x,z:body.z-less*body.carried.z};
}

// The countdown ends on a splash. Reach the air early enough for one unhurried
// breath, then leave the surface exactly on zero.
export const startDepth = 1.65;
const surfaced = 1.4;
export function ascend(body, countdown) {
  const start = 2.9, t = clamp((countdown-surfaced)/(start-surfaced),0,1);
  body.depth = startDepth*smooth(0,1,t);
  const climb = startDepth*6*t*(1-t)/(start-surfaced);
  body.pitch = pitchAt(climb*.135,body.depth);
  return clamp(surfaced-countdown,0,1);
}

// Vertical input for the dive after the countdown. The player can go deeper
// at once, and rising ends it. Returns undefined when the dive is over.
export function plunge(body, vertical) {
  const room = startDepth-body.depth;
  if (vertical < 0 || room < .01) return;
  return Math.max(vertical,Math.min(1,room*1.9));
}

// At the surface, keep the nostrils a little above the local swell even
// when a bank, stroke or head turn changes their distance from the shell.
export function bodyHeight(depth, time, nose, bob = 0) {
  const lift = smooth(1, 0, depth);
  const breath = lift ? swell(nose.x, nose.z, time) + .062 - nose.y : 0;
  return -depth + lift*breath + (1-lift)*bob;
}

// What the camera shows depends on how narrow the screen is, from 0 on a sideways
// phone to 1 on an upright one. `view` is its height in degrees, and `back` is how far
// behind the turtle the camera is.
export const cameraReach = 3.44;
export function lens(aspect) {
  const narrow = smooth(1.08,.43,aspect);
  return {narrow, view:59+22*narrow, back:2.32+(cameraReach-2.32)*narrow};
}
// `tilt` runs from 0 to 1 as the player looks up.
export const cameraAngle = tilt => -.41+1.18*tilt;
export function cameraPitch(narrow, rise, trail, tilt, pitch, greeting = 0) {
  // Looking up during a steep dive brings the nose close to the bottom edge.
  const dive = smooth(0,-.4,pitch);
  return Math.atan2(-rise,trail) + (.19+.103*narrow)*(1-greeting)-.038*greeting
    + (.046+.075*narrow-.11*dive)*tilt;
}
export function cameraRise(cameraZ, y, desired, cameraX) {
  // Leave room for dunes and the curvature of the slope along the boom.
  const floor = cameraX===undefined ? sandDepth(-cameraZ) : bottom(cameraX,cameraZ);
  return clamp(desired, .4-floor-y, -.57-y);
}

// Check a proposed world anchor once, including room to swim through it.
// Never use the moving camera's nearby-rock cache to seed a school.
export function openWater(point) {
  return point.depth <= deepest(point) && roomFor(point, clearance + .55);
}
// Whether the turtle could swim straight from one point to the other. It keeps to
// the depth of `a` if `b` has none.
export function clearLine(a, b) {
  const dx = b.x-a.x, dz = b.z-a.z, length = Math.hypot(dx,dz) || 1, down = (b.depth ?? a.depth)-a.depth;
  for (let d=1.5; d<length; d+=1.5) {
    if (a.depth+down*d/length > reefLimit(a.x+dx*d/length,a.z+dz*d/length)+lift) return false;
  }
  return worldRocks(a,length+1).every(rock => {
    const t = clamp(((rock.x-a.x)*dx+(rock.z-a.z)*dz)/length**2,0,1);
    return Math.hypot(a.x+t*dx-rock.x,a.z+t*dz-rock.z) > rock.radius+1;
  });
}
// Whether there are no rocks this close. With a depth, there's no wide reef that
// comes up that far either. Every animal, race and diver asks here for open water, so none of them comes into the kelp,
// where its leaves could hide a danger.
export function roomFor(point, room, depth) {
  return !inKelp(point.x,point.z,room+forest.keep) && clearOfRock(point,room,depth);
}
export function clearOfRock(point, room, depth) {
  if (worldRocks(point,room).length) return false;
  if (depth===undefined) return true;
  for (let i=0; i<8; i++) {
    const a = i*Math.PI/4;
    if (reefLimit(point.x+room*Math.sin(a),point.z-room*Math.cos(a)) < depth) return false;
  }
  return reefLimit(point.x,point.z) >= depth;
}
