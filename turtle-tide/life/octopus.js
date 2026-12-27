import { clamp, near, smooth, turned } from '../sea/sand.js';
import { Pose, posing } from './posing.js';
import { declare, mix, sculpt } from '../sculpt.js';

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
// What it does for the camera of "Show me". The times are from when the camera gets there, which looks for as long as look-closer.js says.
export const show = {
  // It turns to face the camera first, as in posing.js. Meanwhile each of these goes over its whole skin:
  changes:[[.9,2.6], // to blue-green,
    [2.8,4.5], // from that to dark with pale blotches,
    [5.1,6.8]], // and back to its own colour.
  lag:.5, // How far behind the top of its head the tips of its arms are, as a share of how long each place takes to change.
  returns:[3,4.4], // For a challenge it goes back from blue-green instead.
  calms:1.4, // How long a change takes to go on, or back, if the camera leaves early.
  goes:4.6, // It gets away.
  hop:[3.5,10], // How far it can jet for the camera,
  strokes:2, // always in this many strokes,
  stroke:1.3, // and each one lasts this long, slow enough to follow.
  lands:.25, // It settles on the coral for this much of another one.
  clear:1.8 // How far it keeps from the turtle and the camera on its way.
};
// Each stroke for the camera, in shares of it: its body has swelled up by the first of these and squeezed the water out by the second. Then it glides.
export const stroke = {swells:.3, squeezed:.48, slows:1.5};
// How fast it goes, `u` strokes after it started. It surges with each squeeze and slows down until the next.
export function surging(u) {
  const {swells,squeezed,slows} = stroke, {strokes,lands} = show;
  let speed = 0;
  for (let k=0; k<strokes; k++) speed = Math.max(speed,smooth(swells,squeezed,u-k)*Math.exp(-slows*Math.max(0,u-k-squeezed)));
  return speed*smooth(strokes+lands,strokes-.2,u);
}
const whole = Array.from({length:500},(_,i)=>surging((i+.5)/500*(show.strokes+show.lands))).reduce((a,b)=>a+b)/500*(show.strokes+show.lands);
// Where `beat` is at some part of a stroke, so that the body is widest and narrowest at the right times.
const beating = s=>Math.PI*(s<stroke.swells ? .5*smooth(0,stroke.swells,s) : s<stroke.squeezed ? .5+smooth(stroke.swells,stroke.squeezed,s) : 1.5+.5*(s-stroke.squeezed)/(1-stroke.squeezed));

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
    float k = mix(rest+1.6*along*sin(beat*.43+own),(mod(own,2.)<.5 ? 5.2 : -5.2),curled)+.55*jet*sin(beat*2.+own*.6-6.*along);
    k = abs(k)<.01 ? .01 : k;
    float a = k*along;
    vec2 middle = vec2(sin(a),1.-cos(a))/k, side = vec2(-sin(a),cos(a));
    float reach = middle.x+side.x*over;
    over = middle.y+side.y*over;
    // One arm at a time lifts off and feels about. All of them fold back when it jets.
    float lift = .75*smoothstep(.5,1.,sin(beat*.23+own*2.4))*(1.-curled)*(1.-jet)*smoothstep(0.,.5,along);
    // They open a little as its body fills, close behind it as it squeezes, and ripple as it glides.
    float down = jet*(1.36-.42*max(0.,sin(beat))+.34*smoothstep(.05,.6,along)*sin(beat*2.-6.*along))-lift+.30*curled*smoothstep(0.,.3,along);
    float rise = p.y-.11+(.10*sin(beat*.7+own*3.)*along)*(1.-jet);
    p.y = .11+rise*cos(down)-reach*sin(down);
    p.xz = way*(.15-.10*jet*smoothstep(0.,.4,along)+reach*cos(down)+rise*sin(down))+across*over*(1.-.25*jet);
  }
  // It breathes, and squeezes water out hard to jet.
  float squeeze = mix(.07*sin(beat),.25*sin(beat)-.05,jet);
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
  // Each new colour flows from its head down its arms, in soft ripples.
  float down = clamp(.6*(.72-local.y)+.72*length(local.xz),0.,1.), eyes = 1.-smoothstep(.05,.2,dot(tint,vec3(.33)));
  eyes = max(eyes,step(length(vec3(abs(local.x)-.115,local.y-.35,local.z+.06)),.075)*step(.6,tint.g));
  float spots = smoothstep(.42,.76,texture2D(ripple,local.xz*1.3+local.yy*.9).b);
  vec3 now = clamp(vec3(tone,tone-1.,tone-2.),0.,1.), much = clamp(now*${(1+show.lag).toFixed(2)}-${show.lag.toFixed(2)}*down,0.,1.);
  much = smoothstep(0.,1.,much+.5*much*(1.-much)*sin(14.*down-12.*now));
  vec3 other = mix(skin,mix(vec3(.28,.80,.76),vec3(.74,1.,.90),spots),much.x);
  // Orange and blue-green make grey, so it goes pale between them.
  other = mix(other,vec3(1.,.86,.68),1.6*much.x*(1.-much.x));
  other = mix(mix(other,mix(vec3(.20,.06,.13),vec3(.90,.74,.60),spots),much.y),skin,much.z);
  skin = mix(skin,other,(1.-hidden)*(1.-eyes));
  colour = mix(lit(skin),skin,.4*(1.-hidden));
`;
// Give the material of one what both of those need. `tone` is its colour for the camera, as in `Lookout`.
export function dress(material) {
  declare(material,'varying float mood;','varying float mood; uniform float tone;');
  return material.uniforms.tone = {value:0};
}

// Where it is part of the way from one coral to another.
const arc = (a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,y:a.y+(b.y-a.y)*t+4*hiding.arch*Math.hypot(b.x-a.x,b.z-a.z)*t*(1-t)});

// Only the octopus at the nearest den is drawn, and `out` is how far out it is, from 0 to 1.
// A den can have `perches`, which are other places it can jet to and hide in.
export class Lookout {
  home = null; out = 0; jet = 0; beat = 0;
  spot = null; // Where it is when that isn't its den.
  tone = 0; // Its colour for the camera: 0 for its own, 1 for blue-green, 2 for dark and 3 for its own again.
  ink = null; // Where it has just squirted ink, until that's drawn.
  #hop = null; #turn = 0; #pose = null; #age = 0; #fled = '';

  // Whether it's out and has stopped, or is getting away from the camera, so there's something to look at.
  get there() { return !!this.#fled || !this.#hop && this.out>.9; }
  // Whether it's on its way to another coral in front of the camera.
  get flees() { return !!this.#hop?.shown; }
  // Whether it has hidden from the camera. It stays down until the camera comes again, or its box goes.
  get hidden() { return this.#fled==='hides'; }
  // Where it is once it's out, or where it's on its way to.
  get rest() {
    const {home,spot} = this, h = this.#hop;
    return h && !h.shown ? h.to : spot ?? home;
  }

  // `wants` says whether an octopus would be out at a den. `kept` is 1 while it has a box and 2 while the camera looks at it, so that
  // it stays out, or comes back up where it is. `watch` is for the camera of "Show me": its `age` is how long it has been looking, `eye` is where it is, `found` is true for a challenge,
  // and `sees` says whether it can see a place. With `still` the octopus always hides, so the camera needn't go after it.
  advance(nearest,swim,dt,wants,kept=0,watch=null) {
    const stays = kept && this.home;
    this.#perform(stays ? watch : null,dt);
    if (!stays) this.#fled = '';
    if (!stays && (!nearest || !this.home || Math.hypot(this.home.x-swim.x,this.home.z-swim.z)>=hiding.seen && !this.#hop)) {
      this.home = nearest;
      this.out = Number(!!nearest && wants(nearest));
      this.#hop = this.spot = null;
      this.jet = this.tone = this.#turn = 0;
      return;
    }
    if (this.#hop) return this.#swim(dt);
    this.beat += 1.5*dt;
    this.jet = near(this.jet,0,dt,hiding.gathers);
    // One that's out slips down before another comes up.
    if (this.out<=.02 && !stays) {
      this.home = nearest;
      this.spot = null;
      this.#turn = 0;
    }
    if (stays && !watch?.found && watch?.age>=show.goes && !this.#fled && this.out>.9) {
      this.#fled = !watch.still && this.#leave(swim,watch) ? 'hops' : 'hides';
      if (this.#hop) return;
      this.#squirt();
    }
    const want = Number(stays ? !this.hidden && (kept>1 || !this.#touched(swim)) : this.home===nearest && !this.spot && wants(this.home));
    if (!want && !stays && this.out>.9 && !this.spot && this.#startle(swim)) return;
    this.out += clamp(want-this.out,-dt/hiding.hides,dt/hiding.emerges);
  }

  #touched(swim) {
    const {x,y,z} = this.rest;
    return Math.hypot(x-swim.x,z-swim.z,y+.5+swim.depth)<hiding.touches;
  }

  // Turn to the camera and change colour twice. When it's only `found`, for a challenge, it stays where it is after the first colour, so that there's
  // something to swim to.
  #perform(watch,dt) {
    if (watch) {
      // The camera has come again.
      if (watch.age<posing.starts && !this.#hop) this.#fled = '';
      this.#age = watch.age;
    } else this.#age += dt;
    const age = this.#age, part = ([a,b])=>clamp((age-a)/(b-a),0,1);
    if (watch?.found) this.tone = part(show.changes[0])-part(show.returns);
    else if (watch || this.#fled) this.tone = show.changes.reduce((sum,c)=>sum+part(c),0);
    else if (this.tone) this.tone = this.tone<1.5 ? Math.max(0,this.tone-dt/show.calms) : Math.min(3,this.tone+dt/show.calms);
    if (this.tone===3) this.tone = 0;
    if (!watch || age<posing.starts) {
      this.#pose = null;
      return;
    }
    if (this.#fled) return;
    const at = this.spot ?? this.home;
    this.#turn += (this.#pose ??= new Pose('octopus')).turn({x:at.x,z:at.z,yaw:at.yaw+this.#turn},watch.eye,dt);
  }

  #squirt() {
    const at = this.spot ?? this.home, yaw = at.yaw+this.#turn;
    this.ink = {x:at.x+.2*at.scale*Math.sin(yaw),y:at.y+.3*at.scale,z:at.z-.2*at.scale*Math.cos(yaw),scale:at.scale};
  }

  // Jet to the perch that the camera can best see it go to, or return false.
  #leave(swim,{eye,sees}) {
    const from = this.spot ?? this.home, out = {x:from.x-eye.x,z:from.z-eye.z}, gap = Math.hypot(out.x,out.z) || 1, found = [];
    const y = -swim.depth, over = -eye.depth;
    // At a wreck only the ways between its den and the others are sure to be clear of the ship.
    for (const p of this.spot ? [this.home] : this.home.perches ?? []) {
      const x = p.x-from.x, z = p.z-from.z, long = Math.hypot(x,z);
      if (long<show.hop[0] || long>show.hop[1]) continue;
      // To the side and a little away, so its ink isn't between it and the camera.
      const away = (x*out.x+z*out.z)/long/gap;
      if (away>-.5) found.push([Math.abs(away-.35)+.05*long,p]);
    }
    const to = found.sort((a,b)=>a[0]-b[0]).find(([,p])=>[.2,.4,.6,.8,1].every(t=>{
      const at = arc(from,p,t), body = at.y+.4*from.scale;
      return Math.hypot(at.x-swim.x,at.z-swim.z,body-y)>show.clear && Math.hypot(at.x-eye.x,at.z-eye.z,body-over)>show.clear && sees(at);
    }))?.[1];
    if (to) this.#push(to,true);
    return !!to;
  }

  #push(to,shown=false) {
    const from = {...this.spot ?? this.home}, x = to.x-from.x, z = to.z-from.z;
    from.yaw += this.#turn;
    this.#turn = 0;
    this.#hop = {from,to:{x:to.x,y:to.y,z:to.z},long:Math.hypot(x,z),gone:0,age:0,yaw:Math.atan2(-x,z),shown};
    this.beat = 2*Math.PI*Math.ceil(this.beat/2/Math.PI);
    this.#hop.beat = this.beat;
    this.spot = {...from};
    this.out = 1;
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
    this.#push(to);
    return true;
  }

  // For the camera, however far it goes. It squirts its ink with the first squeeze.
  #stroke(h,dt) {
    const {spot} = this, was = h.age/show.stroke, u = was+dt/show.stroke, {strokes,lands} = show;
    h.age += dt;
    h.gone = Math.min(h.long,h.gone+h.long*surging((was+u)/2)*(u-was)/whole);
    this.beat = h.beat+2*Math.PI*Math.floor(u)+beating(u%1);
    if (was<stroke.swells && u>=stroke.swells) this.#squirt();
    this.jet = near(this.jet,smooth(.05,.4,u)*smooth(strokes+lands,strokes-.35,u),dt,.12);
    Object.assign(spot,arc(h.from,h.to,h.gone/h.long));
    spot.yaw += turned(h.yaw-spot.yaw)*(1-Math.exp(-7*smooth(0,.5,h.age)*dt));
    if (u<strokes+lands) return;
    Object.assign(spot,h.to);
    this.#hop = null;
  }

  #swim(dt) {
    const h = this.#hop, {spot} = this, [fast,slow] = hiding.thrust;
    if (h.shown) return this.#stroke(h,dt);
    h.age += dt;
    const stroke = h.age/hiding.pulse%1, left = h.long-h.gone;
    this.beat += 2*Math.PI*dt/hiding.pulse;
    // It slows down to settle on the coral.
    h.gone = Math.min(h.long,h.gone+(slow+(fast-slow)*Math.exp(-3*stroke))*Math.min(1,.25+left/2)*smooth(0,.25,h.age+.1)*dt);
    const t = h.gone/h.long, landing = smooth(1.6,.3,left);
    this.jet = near(this.jet,1-landing,dt,hiding.gathers);
    Object.assign(spot,arc(h.from,h.to,t));
    spot.yaw += turned(h.yaw-spot.yaw)*(1-Math.exp(-7*dt));
    if (left<.03) this.#hop = null;
  }

  // How to draw it, for `pool`.
  get pose() {
    const {out,jet} = this, at = this.spot ?? this.home;
    // It curls up as it starts to go, and sinks only once its arms are in.
    const hide = smooth(1,.38,out), down = smooth(.62,.02,out);
    return {x:at.x,z:at.z,y:at.y-hiding.deep*at.scale*down,yaw:at.yaw+this.#turn+.25*Math.sin(this.beat*.13)*(1-hide)*(1-jet),
      pitch:1.25*jet,phase:this.beat,effort:hide-jet*(1-hide),scale:at.scale};
  }
}
