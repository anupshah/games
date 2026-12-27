import { clamp, near, smooth, turned } from './sand.js';
import { mix, sculpt } from './sculpt.js';

// How an octopus sits, hides and gets away. It never changes size: it curls its arms in,
// changes colour to match the coral and sinks down into a gap, or pushes off and jets away
// backwards with its arms trailing. Distances are in metres and times in seconds.
export const hiding = {
  seen:30, // It's in sight from this close.
  shy:7, // It hides, or gets away, once the turtle is this close.
  hides:2.4, // How long it takes to go from sitting out to gone,
  emerges:3.2, // and to come back up.
  deep:.9, // How far down it goes, as a share of its scale, which is a little more than its height.
  hop:[4,16], // How far it can jet to another perch.
  pulse:.85, // Each squeeze of its body lasts this long,
  thrust:[7.4,2.8], // and takes it from the first of these to the second, in metres a second.
  arch:.16, // How far over the coral it rises, as a share of the way.
  touches:1.5, // While it has a box it only ducks for a turtle that's this close.
  gathers:.3 // How long its arms take to stream out behind, or to come back.
};

const dark = [.04,.06,.08], arms = 8;

export function octopus() {
  const s = sculpt(), skin = [1.0,.34,.24], pale = [1.0,.78,.66];
  // The mantle leans back over the arms.
  s.tube([[.06,.12,.10],[.18,.135,.12],[.27,.12,.11],[.36,.17,.155],[.48,.205,.19],[.60,.19,.175],[.69,.12,.11],[.73,.03,.03]]
    .map(([y,w,l])=>[[0,y,.42*Math.max(0,y-.25)],[w,0,0],[0,.16*l,-l]]),14,(p,v)=>mix(skin,[1.0,.56,.36],.5+.5*Math.sin(p[1]*30)*Math.sin(p[0]*28)));
  for (const side of [-1,1]) {
    s.ball([side*.115,.35,-.06],[.05,.055,.055],pale,8,6);
    s.ball([side*.138,.355,-.095],[.022,.014,.022],dark,6,4);
  }
  // The arms are straight here, and `sway` bends each one about its own middle line.
  for (let i=0; i<arms; i++) {
    const a = (i+.5)*2*Math.PI/arms, c = Math.cos(a), n = Math.sin(a), long = .80+.14*Math.sin(i*2.7);
    s.tube(Array.from({length:20},(_,k)=>{
      const t = k/19, w = .064*(1-t)**.8+.006, r = .05+long*t;
      const y = .11+.13*Math.sin(Math.min(1,t*2.2)*Math.PI)*(1-t)-.10*t;
      return [[r*c,y,r*n],[-w*n,0,w*c],[0,w,0]];
    }),7,(p,v)=>v<-.35 ? pale : skin);
  }
  return s.geometry();
}

// `effort` is how it's holding itself: 0 sitting out, up to 1 for hidden, and down to -1 for
// jetting. Its colour changes first, then its arms curl in. Each arm bends along its length,
// so it's always as long as it was.
export const sway = `
  mood = effort;
  float jet = max(0.,-effort), curled = smoothstep(.25,1.,effort), blend = smoothstep(0.,.45,effort);
  float high = smoothstep(.3,.55,p.y);
  float which = floor((atan(p.z,p.x)+6.2832)/.7854);
  float turn = (which+.5)*.7854, own = mod(which,8.);
  vec2 way = vec2(cos(turn),sin(turn)), across = vec2(-way.y,way.x);
  float along = dot(p.xz,way)-.15, over = dot(p.xz,across);
  if (along>0. && p.y<.29) {
    // Sideways into a coil. An arm at rest curls and uncurls slowly.
    float rest = (1.3*sin(beat*.31+own*2.1)+1.5*sin(own*4.3))*(1.-jet);
    float k = mix(rest+1.6*along*sin(beat*.43+own),(mod(own,2.)<.5 ? 5.2 : -5.2),curled)+.25*jet*sin(beat*2.+own-5.*along);
    k = abs(k)<.01 ? .01 : k;
    float a = k*along;
    vec2 middle = vec2(sin(a),1.-cos(a))/k, side = vec2(-sin(a),cos(a));
    float reach = middle.x+side.x*over;
    over = middle.y+side.y*over;
    // One arm at a time lifts off and feels about. All of them fold back when it jets.
    float lift = .75*smoothstep(.5,1.,sin(beat*.23+own*2.4))*(1.-curled)*(1.-jet)*smoothstep(0.,.5,along);
    float down = 1.36*jet-lift+.30*curled*smoothstep(0.,.3,along);
    float rise = p.y-.11+(.10*sin(beat*.7+own*3.)*along)*(1.-jet);
    p.y = .11+rise*cos(down)-reach*sin(down);
    p.xz = way*(.15-.10*jet*smoothstep(0.,.4,along)+reach*cos(down)+rise*sin(down))+across*over*(1.-.25*jet);
  }
  // It breathes, and squeezes water out hard to jet.
  float squeeze = mix(.07*sin(beat),.16*sin(beat)-.10,jet);
  p.xz = mix(p.xz,(p.xz-vec2(0.,.12))*(1.+squeeze)+vec2(0.,.12),high);
  // Its body straightens into a spindle, and pulls down among its arms to hide.
  p.z -= high*jet*.42*max(0.,p.y-.25);
  p.y -= high*curled*.10;
  // Bumps rise on its skin to look like coral.
  p += normal*.014*blend*sin(position.x*61.)*sin(position.y*53.)*sin(position.z*57.);
`;

// It matches the coral when it hides, and goes pale when it jets.
export const paint = `
  float blotch = texture2D(ripple,local.xz*.8+local.y).b;
  float hidden = smoothstep(0.,.45,mood), jet = max(0.,-mood);
  float patches = texture2D(ripple,local.xz*1.7+local.yy*1.3).b;
  vec3 coral = mix(vec3(.30,.25,.20),vec3(.42,.47,.36),smoothstep(.35,.65,patches));
  coral = mix(coral,vec3(.62,.50,.42),.7*smoothstep(.62,.80,blotch));
  vec3 skin = mix(tint,vec3(.98,.80,.72)*(.75+.25*tint),.45*jet)*(.72+.56*blotch);
  skin = mix(skin,coral*(.35+.65*smoothstep(.0,.3,dot(tint,vec3(.33)))),hidden);
  colour = mix(lit(skin),skin,.4*(1.-hidden));
`;

// Only the octopus at the nearest den is drawn, and `out` is how far out it is, from 0 to 1.
// A den can have `perches`, which are other places it can jet to and hide in.
export class Lookout {
  home = null; out = 0; jet = 0; beat = 0;
  spot = null; // Where it is when that isn't its den.
  #hop = null;

  // Whether it's out and has stopped, so there's something to look at.
  get there() { return !this.#hop && this.out>.9; }
  // Where it is once it's out, or where it's on its way to.
  get rest() {
    const {home,spot} = this, h = this.#hop;
    return h ? {x:home.x+h.x,y:home.y+h.y,z:home.z+h.z} : spot ?? home;
  }

  // `wants` says whether an octopus would be out at a den. `kept` is 1 while it has a box and 2 while the camera looks at it, so that
  // it stays out, or comes back up where it is.
  advance(nearest,swim,dt,wants,kept=0) {
    const stays = kept && this.home;
    if (!stays && (!nearest || !this.home || Math.hypot(this.home.x-swim.x,this.home.z-swim.z)>=hiding.seen && !this.#hop)) {
      this.home = nearest;
      this.out = Number(!!nearest && wants(nearest));
      this.#hop = this.spot = null;
      this.jet = 0;
      return;
    }
    if (this.#hop) return this.#swim(dt);
    this.beat += 1.5*dt;
    this.jet = near(this.jet,0,dt,hiding.gathers);
    // One that's out slips down before another comes up.
    if (this.out<=.02 && !stays) {
      this.home = nearest;
      this.spot = null;
    }
    const want = Number(stays ? kept>1 || !this.#touched(swim) : this.home===nearest && !this.spot && wants(this.home));
    if (!want && !stays && this.out>.9 && !this.spot && this.#startle(swim)) return;
    this.out += clamp(want-this.out,-dt/hiding.hides,dt/hiding.emerges);
  }

  #touched(swim) {
    const {x,y,z} = this.rest;
    return Math.hypot(x-swim.x,z-swim.z,y+.5+swim.depth)<hiding.touches;
  }

  // Push off for a perch that's away from the turtle and off to one side, where a player can see it go.
  #startle(swim) {
    const {home} = this, toward = {x:home.x-swim.x,z:home.z-swim.z}, gap = Math.hypot(toward.x,toward.z);
    if (gap>hiding.shy+.5) return false;
    let to, best = .5;
    for (const p of home.perches ?? []) {
      const x = p.x-home.x, z = p.z-home.z, long = Math.hypot(x,z);
      if (long<hiding.hop[0] || long>hiding.hop[1]) continue;
      const away = (x*toward.x+z*toward.z)/long/Math.max(.01,gap), fits = 1-Math.abs(away-.7);
      if (fits>best) [to,best] = [p,fits];
    }
    if (!to) return false;
    const x = to.x-home.x, y = to.y-home.y, z = to.z-home.z;
    this.#hop = {x,y,z,long:Math.hypot(x,z),gone:0,age:0,yaw:Math.atan2(-x,z)};
    this.beat = 2*Math.PI*Math.ceil(this.beat/2/Math.PI);
    this.spot = {...home};
    this.out = 1;
    return true;
  }

  #swim(dt) {
    const h = this.#hop, {home,spot} = this, [fast,slow] = hiding.thrust;
    h.age += dt;
    const stroke = h.age/hiding.pulse%1, left = h.long-h.gone;
    this.beat += 2*Math.PI*dt/hiding.pulse;
    // It slows down to settle on the coral.
    h.gone = Math.min(h.long,h.gone+(slow+(fast-slow)*Math.exp(-3*stroke))*Math.min(1,.25+left/2)*smooth(0,.25,h.age+.1)*dt);
    const t = h.gone/h.long, landing = smooth(1.6,.3,left);
    this.jet = near(this.jet,1-landing,dt,hiding.gathers);
    Object.assign(spot,{x:home.x+h.x*t,z:home.z+h.z*t,y:home.y+h.y*t+4*hiding.arch*h.long*t*(1-t)});
    spot.yaw += turned(h.yaw-spot.yaw)*(1-Math.exp(-7*dt));
    if (left<.03) this.#hop = null;
  }

  // How to draw it, for `pool`.
  get pose() {
    const {out,jet} = this, at = this.spot ?? this.home;
    // It curls up as it starts to go, and sinks only once its arms are in.
    const hide = smooth(1,.38,out), down = smooth(.62,.02,out);
    return {x:at.x,z:at.z,y:at.y-hiding.deep*at.scale*down,yaw:at.yaw+.25*Math.sin(this.beat*.13)*(1-hide)*(1-jet),
      pitch:1.25*jet,phase:this.beat,effort:hide-jet*(1-hide),scale:at.scale};
  }
}
