import { inView } from './encounters.js';
import { between, near as closer, smooth, turned } from '../sea/sand.js';
import { cameraReach, clamp, clearLine, deepest, from, place, roomFor, sandDepth } from '../turtle/swim.js';

// What a whale shark and a sunfish have in common. Each comes out of the haze over deep water, keeps
// to open water while it's about, and swims off and down until the haze hides it. Their own files say
// where and how fast, in metres and seconds.
export const shared = {
  fades:3, // The longest one takes to show or to go, wherever it is.
  look:.5, // How often it looks for the way with the most room,
  turns:[.25,-.25,.5,-.5,.8,-.8,1.2,-1.2,1.8,-1.8,2.6,-2.6], // and the turns it tries, in radians.
  behind:34, // It has gone once it's this far behind the turtle,
  lost:2, // for this long.
  sinks:1.1 // How fast it dives as it goes.
};

// Whether it could swim there: deep sand, and no rock or reef within `room`.
export const free = (p,depth,{deep,room})=>sandDepth(-p.z)>=deep && roomFor(p,room,depth+2);
const onward = ({x,z},yaw,far)=>({x:x+Math.sin(yaw)*far,z:z-Math.cos(yaw)*far});

// Somewhere in the haze ahead for one to come from, or undefined. `way` in `how` is how far it needs
// room for, and `across` is how far its way is turned from the turtle's, towards the turtle's line.
export function arrival(body,how,random,soon) {
  if (soon) {
    // Near the turtle straight away, for trying it, if there's room.
    const {ahead,side,depth,turn} = how.trial, p = place({...body,yaw:body.heading},ahead,side);
    if (free(p,depth,how)) return visitor({...p,depth,yaw:body.heading+turn},random());
  }
  const side = random()<.5 ? -1 : 1;
  for (const s of [side,-side]) {
    const angle = body.heading+s*between(how.angle,random())*Math.PI/180, p = onward(body,angle,how.range);
    const depth = clamp(body.depth+how.lower,...how.depth), yaw = body.heading-s*between(how.across,random());
    if (![-.2,0,.25,.5,.75,1].every(t=>free(onward(p,yaw,how.way*t),depth,how))) continue;
    if (!clearLine(body,{...p,depth}) || !inView(body,p.x,depth,p.z)) continue;
    return visitor({...p,depth,yaw},random());
  }
}
const visitor = (p,own)=>({pitch:0,roll:0,phase:own*6.28,beat:0,act:0,own,...p,cruise:p.depth,wanted:p.yaw,look:0,age:0,shown:0,clear:0,unseen:0,leaving:false,distance:Infinity});

// Swim on for one step at `speed`, keeping to open water. `depth` is where it would like to be, and `along`
// is the way it would like to go, if there's one.
export function roam(m,body,how,speed,depth,dt,along) {
  m.age += dt;
  if ((m.look -= dt)<=0) {
    m.look = shared.look;
    // How far each way is open. The nearest thing in the way is what counts.
    const count = yaw=>{ const i = how.ahead.findIndex(far=>!free(onward(m,yaw,far),m.depth,how)); return i<0 ? how.ahead.length : i; };
    // One that's leaving turns away from the turtle.
    const way = m.leaving ? Math.atan2(m.x-body.x,body.z-m.z) : along ?? m.yaw;
    let best = count(way);
    m.wanted = way;
    for (const a of best<how.ahead.length ? shared.turns : []) {
      const found = count(way+a);
      if (found>best) [best,m.wanted] = [found,way+a];
    }
    m.tight = count(m.yaw)<2;
  }
  const turn = how.turn*(m.tight ? 2.2 : 1)*dt;
  m.yaw += clamp(turned(m.wanted-m.yaw),-turn,turn);
  m.speed = closer(m.speed ?? speed,speed,dt,1.2);
  Object.assign(m,onward(m,m.yaw,m.speed*dt));
  const was = m.depth, most = m.leaving ? shared.sinks : how.rises;
  m.depth = Math.min(m.depth+clamp((depth-m.depth)*.5,-most,most)*dt,deepest(m));
  m.pitch = closer(m.pitch,clamp(Math.atan2(was-m.depth,m.speed*dt),-.5,.5)*how.tips,dt,.8);
}

// How much of it shows, and whether the turtle has lost it. `hurry` is true when something that
// matters more has started. Returns true once it has gone.
export function seen(m,body,how,hurry,dt) {
  const {ahead,away} = from(body,m), [faint,lost] = how.leave;
  m.leaving ||= hurry || m.age>how.stays;
  m.shown = clamp(m.shown+(hurry || m.fading ? -dt : dt)/shared.fades,0,1);
  m.fading ||= hurry;
  m.clear = smooth(lost,faint,away)*smooth(0,1,m.shown);
  m.unseen = ahead<-shared.behind-cameraReach ? m.unseen+dt : 0;
  return m.unseen>shared.lost || m.age>1 && !m.clear;
}

// An animal's shape for `nudge`: spheres in the world, in the order that `parts` in nudge.js gives them.
// Each line of [ahead, up, radius, right] in `lines` is one smooth shape. `sway` is how far to the
// right a point has swung.
export function outline(m,lines,sway=()=>0) {
  const [sin,cos,climb,flat,roll,level] = [m.yaw,m.pitch ?? 0,m.roll ?? 0].flatMap(a=>[Math.sin(a),Math.cos(a)]);
  return lines.flatMap(line=>line.map(([ahead,up,radius,right=0],i)=>{
    const x = right+sway(ahead), across = x*level-up*roll, high = x*roll+up*level;
    const on = ahead*flat-high*climb;
    return {x:m.x+sin*on+cos*across,z:m.z-cos*on+sin*across,depth:m.depth-ahead*climb-high*flat,radius,yaw:m.yaw,joins:i+1<line.length};
  }));
}
// How far the turtle is from the nearest part.
export const gap = (body,found)=>Math.min(...found.map(p=>Math.hypot(p.x-body.x,p.z-body.z,p.depth-body.depth)-p.radius));
