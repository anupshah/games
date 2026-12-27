import { near, smooth, turned } from '../sea/sand.js';
import { clamp, from, roomFor, sandDepth, step } from '../turtle/swim.js';

// How a great white goes for the turtle. It swims in as any other shark does. Once it's close and in view it turns towards the turtle,
// speeds up and opens its jaws. Just before the bite it all but stops turning, so a swerve, a dive or a climb gets the turtle clear. It only
// ever tries once, and then swims off. A tiger shark goes straight past, and so does any shark that crosses a race. Every value is
// here. Distances are in metres and times in seconds.
export const hunting = {
  breed:'white',
  from:19, seen:1.4, // It starts from this near, once it has been in view this long,
  facing:.2, // if the turtle is ahead of it: the cosine of the angle.
  turn:.8, rises:1.1, // The most it turns in a second, in radians, and how fast it goes up or down.
  gathers:.5, // How long it takes to get up to those.
  speed:3.1, builds:.7, // Always slower than the slowest turtle, so one that swims away can't be caught.
  leads:2.2, // It makes for where the turtle will be when they meet, up to this long from now.
  commits:.85, // It all but stops turning this long before the bite,
  close:2.3, // or once it's this near.
  corrects:.16, // The most it turns in a second after that. It hits a turtle that swims straight on, and one that swerves gets clear.
  lasts:7,
  air:12, people:16, // It leaves a turtle alone with less oxygen than this, or with a diver this near the shark.
  high:1.5, // It never comes nearer to the surface than this, so a turtle at the top is out of reach.
  shows:.35, opens:[9,4], // Its jaws open this far as it starts, and all the way between these distances.
  gapes:.22, shuts:.12, // How quickly they open and snap shut.
  thrash:5, // How many more radians its tail beats in each second.
  room:3.5, ahead:[4,9], // The open water that it needs as it turns.
  away:.4, looks:.5, ways:[0,.4,-.4,.8,-.8,1.3,-1.3,2,-2,2.8,-2.8], far:[7,14,22,31,40], deep:36 // How it finds open water afterwards.
};

// Whether it's going for the turtle now.
export const attacking = m=>m.hunt==='after' || m.hunt==='bites';

const open = (m,yaw,far,room=hunting.room)=>{
  const x = m.x+Math.sin(yaw)*far, z = m.z-Math.cos(yaw)*far;
  return sandDepth(-z)>=hunting.deep && roomFor({x,z},room,m.depth+1);
};

// One step for a great white, `m`. `ready` is false when the player has something else to deal with, and then it doesn't try, or gives up. `pace` is
// how fast it cruises. Returns whether it's swimming in its own way now. If not, it's still on its way across.
export function hunt(m,body,pace,ready) {
  const {ahead,side,away} = from(m,body,m.yaw);
  if (!m.hunt) {
    if (!ready || !m.visible || m.seen<hunting.seen || m.distance>hunting.from || ahead<hunting.facing*away || from(body,m).ahead<0) return false;
    Object.assign(m,{hunt:'after',chased:0,rush:pace*m.pace,spin:0,rise:0,bite:0,apart:away,look:0,wanted:m.yaw});
  }
  m.chased += step;
  const closing = Math.max(.1,(m.apart-away)/step), {turn,rises,gathers} = hunting;
  m.apart = away;
  let spin = 0, rise = 0, speed = pace;
  if (attacking(m)) {
    // Where the turtle will be if it swims straight on. Anything else that it does makes the shark turn again.
    const time = clamp((m.distance-.8)/(m.chased>.2 ? closing : body.speed+m.rush),0,hunting.leads);
    const x = body.x+Math.sin(body.heading)*body.speed*time-m.x, z = body.z-Math.cos(body.heading)*body.speed*time-m.z;
    const yaw = Math.atan2(x,-z), off = turned(yaw-m.yaw);
    spin = clamp(3*off,-turn,turn);
    rise = clamp(1.6*(m.depth-Math.max(hunting.high,body.depth)),-rises,rises);
    speed = hunting.speed;
    if (m.hunt==='bites') {
      spin = clamp(spin,-hunting.corrects,hunting.corrects);
      rise = 0;
      // It snaps at the water where the turtle was.
      if (ahead<.8 || closing<=.1 && m.chased>1 || m.chased>hunting.lasts) m.hunt = 'done';
    } else {
      const blocked = !hunting.ahead.every(far=>open(m,m.yaw+clamp(off,-.5,.5),far));
      if (!ready || !m.visible || blocked || m.chased>hunting.lasts || ahead<0) m.hunt = 'done';
      else if (m.chased>.3 && (m.distance<hunting.close || time<hunting.commits)) m.hunt = 'bites';
    }
  } else {
    if ((m.look -= step)<=0) {
      m.look = hunting.looks;
      const free = way=>{ const i = hunting.far.findIndex(far=>!open(m,m.yaw+way,far,4.5)); return i<0 ? hunting.far.length : i; };
      m.wanted = m.yaw+hunting.ways.reduce((best,way)=>free(way)>free(best) ? way : best);
    }
    spin = clamp(2*turned(m.wanted-m.yaw),-hunting.away,hunting.away);
  }
  const tries = attacking(m), settles = m.hunt==='bites';
  m.rush = near(m.rush,speed,step,tries ? hunting.builds : 1.5);
  m.spin = near(m.spin,spin,step,settles ? .12 : gathers);
  m.rise = near(m.rise,rise,step,settles ? .2 : gathers);
  const jaws = tries ? Math.max(hunting.shows,smooth(...hunting.opens,m.distance)) : 0;
  m.bite = near(m.bite,jaws,step,tries ? hunting.gapes : hunting.shuts);
  m.phase += hunting.thrash*m.bite*step;
  m.yaw += m.spin*step;
  m.lower -= m.rise*step;
  m.slope = Math.atan(m.rise/Math.max(1,m.rush));
  return true;
}
