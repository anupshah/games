import { bodyOf, isFlipper, shell, spheres } from '../life/encounters.js';
import { clamp, deepest, clearOfRock, smooth, turnRate } from './swim.js';

// How a friendly animal or a person moves the turtle aside. Distances are in
// metres and times in seconds.
export const nudging = {
  soft:.5, // It starts to push this far before they touch,
  push:1.3, // at up to this many metres a second.
  most:14, // Nothing is ever pushed faster than this, which is faster than a race.
  aside:.45, // At least this share of a push goes sideways, so the turtle always slides off.
  turn:1.5, // It turns the turtle away this many times faster than the player can turn it back.
  slim:.7, // The same for somebody's legs, which are quick to get past.
  room:1.15, // It never pushes the turtle closer than this to a reef.
  again:1.2 // It has to be clear for this long before the next sound.
};
// How the camera keeps out of a whale: how far it stays from its skin, how soon it starts to come
// in, and the closest it comes to the turtle.
const boom = {skin:.4, ease:6, least:.9, steps:14};
// A diver swimming level, as spheres: ahead, up, radius.
export const person = {body:[[.8,.05,.16],[.4,.04,.24],[0,.02,.22],[-.5,0,.17],[-1,0,.14]]};

// The parts of one animal or person, for `nudge`.
export function parts(kind,m,like) {
  const found = [];
  spheres(kind,m,(x,depth,z,radius)=>found.push({x,depth,z,radius,yaw:m.yaw}),like);
  // The body is one smooth shape from end to end, and so is each long fin. A fin stands apart
  // from the body and from the fins behind it.
  (like?.body ?? bodyOf(kind,m)).forEach(([ahead,,,side=0],i,all)=>{
    const [next,,,over=0] = all[i+1] ?? [];
    found[i].joins = i+1<all.length && Math.sign(side)===Math.sign(over) && (!side || ahead-next<2);
    // A flipper that a whale is waving with never pushes the turtle.
    found[i].waving = kind==='whale' && side*(m.face?.wave ?? 0)>0 && isFlipper(ahead,side);
  });
  return found;
}

// The nearest point to the turtle along the line from one part to the next.
function along(body,p,q) {
  const way = [q.x-p.x,q.depth-p.depth,q.z-p.z], length = way[0]**2+way[1]**2+way[2]**2 || 1;
  const t = clamp(((body.x-p.x)*way[0]+(body.depth-p.depth)*way[1]+(body.z-p.z)*way[2])/length,0,1);
  return {x:p.x+t*way[0],depth:p.depth+t*way[1],z:p.z+t*way[2],radius:p.radius+t*(q.radius-p.radius),yaw:p.yaw,slim:p.slim};
}

// How far behind the turtle the camera can be without going into a big animal: up to `trail`
// metres along a line that rises `slope` for each metre. As in cameraTrail, it comes in
// little by little as something gets near that line.
export function clearTrail(body,found,trail,slope) {
  const sin = Math.sin(body.yaw), cos = Math.cos(body.yaw), {skin,ease,least,steps} = boom;
  const safe = t=>{
    const eye = {x:body.x-sin*t,z:body.z+cos*t,depth:body.depth-slope*t};
    let gap = Infinity;
    for (const [i,part] of found.entries()) {
      const p = part.joins ? along(eye,part,found[i+1]) : part;
      gap = Math.min(gap,Math.hypot(eye.x-p.x,eye.depth-p.depth,eye.z-p.z)-p.radius);
    }
    return t+ease*Math.max(0,gap-skin);
  };
  let best = trail, at = trail;
  for (let i=0; i<=steps; i++) {
    const t = trail*i/steps, s = safe(t);
    if (s<best) [best,at] = [s,t];
  }
  // Look closer round the best one, so the camera moves smoothly.
  for (let wide=trail/steps; wide>.004; wide*=.5) for (const t of [at-wide,at+wide]) {
    if (t<0 || t>trail) continue;
    const s = safe(t);
    if (s<best) [best,at] = [s,t];
  }
  return Math.min(trail,Math.max(least,best));
}

// Pushes `body` away from the nearest of `found`, and turns it to slide past.
// `climbing` is true when the turtle needs air, and then nothing pushes it down.
// Returns how hard they press together, from 0 to 1, and where, or undefined
// when they're apart.
export function nudge(body,found,climbing,dt) {
  let nearest, over = 0;
  for (const [i,part] of found.entries()) {
    if (part.waving) continue;
    const p = part.joins ? along(body,part,found[i+1]) : part;
    const v = [body.x-p.x,p.depth-body.depth,body.z-p.z], d = Math.hypot(...v), deep = p.radius+shell+nudging.soft-d;
    if (deep>over) [nearest,over] = [{p,v,d},deep];
  }
  if (!nearest) return;
  const {p,v,d} = nearest, sin = Math.sin(p.yaw), cos = Math.cos(p.yaw);
  let [x,y,z] = d>.01 ? v.map(n=>n/d) : [0,0,0];
  if (climbing && y<0) y = 0;
  // Straight above or below it, slide off to whichever side is nearer.
  if (Math.hypot(x,z)<nudging.aside) {
    const side = x*cos+z*sin<0 ? -1 : 1;
    x += side*cos*nudging.aside;
    z += side*sin*nudging.aside;
  }
  const size = Math.hypot(x,y,z);
  [x,y,z] = [x/size,y/size,z/size];
  const inside = Math.max(0,p.radius+shell-d), press = smooth(0,nudging.soft,over);
  const far = Math.min(nudging.most*dt,inside+nudging.push*press*dt);
  const to = {x:body.x+x*far,z:body.z+z*far};
  if (clearOfRock(to,nudging.room)) Object.assign(body,to);
  body.depth = clamp(body.depth-y*far,0,deepest(body));
  // Turn along its side, or towards its tail when they meet head-on.
  const ahead = [Math.sin(body.heading),-Math.cos(body.heading)], into = -(ahead[0]*x+ahead[1]*z);
  if (into>0) {
    const across = ahead[0]*z-ahead[1]*x, tail = ahead[0]*cos+ahead[1]*sin;
    const way = Math.abs(across)>.2 ? Math.sign(across) : tail<0 ? -1 : 1;
    body.heading += way*Math.min(1,2*into)*press*(p.slim ? nudging.slim : nudging.turn)*turnRate*body.agile*dt;
  }
  return {press,x:body.x-x*shell,y:y*-shell-body.depth,z:body.z-z*shell};
}
