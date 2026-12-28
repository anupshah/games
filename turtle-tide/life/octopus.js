import * as THREE from 'three';
import { inKelp } from '../sea/kelp.js';
import { clamp, near, smooth, turned } from '../sea/sand.js';
import { Pose, posing } from './posing.js';
import { pillarsNear } from './reef-fish.js';
import { declare, sculpt, through } from '../sculpt.js';
import { bottom } from '../turtle/swim.js';

// How an octopus sits, hides and gets away. It never sinks out of sight, and never vanishes where the player could see it. It curls up
// and changes colour to match the coral, pushes off for another coral, or jets away backwards with its arms trailing until it's too far
// away to see. Distances are in metres and times in seconds.
export const hiding = {
  seen:52, // The water hides it from any further off than this.
  asked:30, // It can have a box or be found from this close,
  most:6, // and this many can be in sight at once.
  shy:7, // It gets away to another coral, or curls up, once the turtle is this close,
  bolts:3.6, // and leaves for good at this.
  touches:1.5, // While it has a box it only leaves for a turtle that's this close.
  hides:2.4, // How long it takes to curl up,
  emerges:3.2, // and to come out of it.
  hop:[4,16], // How far it can jet to another perch.
  pulse:.85, // Each squeeze of its body lasts this long,
  thrust:[7.4,2.8], // and takes it from the first of these to the second, in metres a second.
  arch:.16, // How far over the coral it rises, as a share of the way.
  gathers:.3 // How long its arms take to stream out behind, or to come back.
};
// How it swims away until it's out of sight.
export const leaving = {
  // How long each stroke lasts, how fast it takes the octopus, and how slow that gets before the next. The camera's are slow enough to follow.
  shown:{long:1.3, pace:[6.4,2]},
  scared:{long:1, pace:[8.2,2.2]},
  over:1.15, // How far it stays above coral, rock and sand,
  room:.9, // how far round it that has to be so,
  top:1.3, // and how deep it stays.
  climbs:.6, // The most that it goes up, as a share of how far it goes along.
  ahead:18, // How far ahead it looks for a clear way,
  looks:.25, // and how often.
  turns:1.3, // The fastest it turns, in radians a second.
  clear:1.8 // How far it keeps from the turtle and the camera.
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
  goes:4.6 // It squirts its ink and swims away.
};
// Each stroke, in shares of it: its body has swelled up by the first of these and squeezed the water out by the second. Then it glides.
export const stroke = {swells:.3, squeezed:.48, slows:1.5};
// How fast it goes, from 0 to 1, `u` strokes after it started. It surges with each squeeze and slows down until the next.
export function surging(u) {
  const {swells,squeezed,slows} = stroke, s = u%1, glide = far=>Math.exp(-slows*Math.max(0,far-squeezed));
  return Math.max(smooth(swells,squeezed,s)*glide(s),u>1 ? glide(s+1) : 0);
}
// Where `beat` is at some part of a stroke, so that the body is widest and narrowest at the right times.
const beating = s=>Math.PI*(s<stroke.swells ? .5*smooth(0,stroke.swells,s) : s<stroke.squeezed ? .5+smooth(stroke.swells,stroke.squeezed,s) : 1.5+.5*(s-stroke.squeezed)/(1-stroke.squeezed));

// The shape is modelled on a day octopus, which lives on reefs: a soft, round body behind a narrow neck, eyes on two bumps, skin
// stretched between the tops of its arms, and two rows of suckers under each one. The numbers are shares of its scale.
const arms = 8, web = .56, eye = {at:[.088,.392,-.072], way:[.74,.30,-.60], wide:.036};
const armLong = own=>.94+.08*Math.sin(own*2.7), armWide = t=>(.060*(1-t)**.9+.004)*(.3+.7*smooth(0,.26,t));
// The arms get thinner towards the tip, and the suckers and white spots get closer together with them. This is where the nth one is.
const spaced = n=>(1-Math.exp(-n/7.5))/.93;

export function octopus() {
  const s = sculpt(), skin = [0,0,0], pale = [1,0,0], turn = i=>(i+.5)*2*Math.PI/arms;
  // The colours only say which part this is: how pale it is, whether it's an eye, and how dark it is inside. `paint` has the real ones.
  const mark = (colour,own=0,t=0)=>[...colour,own,t];
  const wide = through([[.15,.05,.05],[.18,.080,.078],[.22,.099,.096],[.27,.110,.106],[.33,.113,.107],[.37,.109,.103],[.41,.099,.093],[.445,.088,.083],[.475,.092,.088],
    [.52,.132,.126],[.58,.166,.156],[.65,.180,.168],[.72,.172,.160],[.78,.142,.132],[.825,.092,.086],[.847,.048,.045],[.855,.010,.010]]);
  s.tube(Array.from({length:27},(_,i)=>{
    const y = .15+.705*i/26, [w,l] = wide(y);
    return [[0,y,0],[w,0,0],[0,0,-l]];
  }),20,()=>mark(skin,0,1));
  for (const side of [-1,1]) {
    const [x,y,z] = eye.at, out = (far,size,colour)=>s.ball([side*(x+far*eye.way[0]),y+far*eye.way[1],z+far*eye.way[2]],[size,size,size],mark(colour),12,8);
    out(-.026,.056,skin);
    out(0,eye.wide,[0,1,0]);
  }
  // It breathes out through this, and squirts water and ink from it.
  s.tube(Array.from({length:6},(_,i)=>{
    const t = i/5, r = i===5 ? .010 : .024-.006*t;
    return [[.062+.036*t,.418-.060*t*t,.070+.020*t],[r*.55,0,-r*.83],[r*.5,r*.8,r*.3]];
  }),8,(p,v,t)=>mark(t>.95 ? [0,0,1] : [.1+.4*t,0,0]));
  // Every arm is straight here, out from the middle, and `sway` bends it.
  for (let i=0; i<arms; i++) {
    const c = Math.cos(turn(i)), n = Math.sin(turn(i)), long = armLong(i), at = (t,over,up)=>[c*long*t-n*over,up,n*long*t+c*over];
    s.tube(Array.from({length:27},(_,k)=>{
      const t = k/26, w = armWide(t);
      return [at(t,0,0),[-n*w,0,c*w],[0,.88*w,0]];
    }),9,(p,v,t)=>mark(v<-.4 ? pale : skin,i+1,t));
    for (let k=1; k<17; k++) for (const side of [-1,1]) {
      const t = spaced(k+(side>0 ? .5 : 0)), w = armWide(t), r = .40*w;
      const ring = (r,up)=>Array.from({length:5},(_,j)=>at(t+r*Math.cos(j*1.2566)/long,side*.46*w+r*Math.sin(j*1.2566),up*w));
      const joins = [0,1,2,3,4].flatMap(j=>{ const q = (j+1)%5; return [j,q,j+5,q,q+5,j+5,j+5,q+5,10]; });
      s.patch([...ring(r,-.62),...ring(.78*r,-1.0),at(t,side*.46*w,-.88*w)],[...Array(10).fill(mark(pale,i+1,t)),mark([1,0,.55],i+1,t)],joins);
    }
  }
  // The skin between each arm and the next. It reaches less far down in the middle.
  const across = 8, down = 8;
  for (let i=0; i<arms; i++) {
    const corners = [], colours = [], joins = [];
    for (let k=0; k<=down; k++) for (let j=0; j<=across; j++) {
      const f = j/across, t = k/down*web*(1-.40*Math.sin(Math.PI*f)**.8), a = turn(i+f), long = armLong(i)*(1-f)+armLong((i+1)%arms)*f;
      corners.push([Math.cos(a)*long*t,0,Math.sin(a)*long*t]);
      // The last one is between arm 8 and arm 1.
      colours.push(mark(skin,i+1+.998*f+.001,t));
      if (k && j) { const q = k*(across+1)+j; joins.push(q,q-1,q-across-1,q-1,q-across-2,q-across-1); }
    }
    s.patch(corners,colours,joins);
  }
  return s.geometry();
}

// `effort` is how it's holding itself: 0 sitting out, up to 1 for curled up in disguise, and down to -1 for jetting.
const limbs = `
  attribute vec2 marks;
  attribute float tone;
  varying float mood, shade;
  varying vec3 limb;
  // Where an arm is, t being how far along it, and which way it goes there, to its side and up from it.
  void arm(float own, float t, float beat, float effort, out vec3 at, out vec3 on, out vec3 side, out vec3 up) {
    float jet = max(0.,-effort), curled = smoothstep(.25,1.,effort), turn = (own+.5)*.785398;
    vec3 way = vec3(cos(turn),0.,sin(turn)), across = vec3(-way.z,0.,way.x);
    float odd = mod(own,2.)<.5 ? 1. : -1., each = fract(own*.618+.2), reach = .94+.08*sin(own*2.7);
    // One arm at a time lifts off and feels about.
    float lift = smoothstep(.35,1.,sin(beat*.23+own*2.4));
    float open = max(0.,sin(beat));
    at = way*mix(.074,.066,jet)+vec3(0.,.315-.150*curled,0.);
    float part = t*reach/12.;
    float tilt = 0., bend = 0.;
    for (int i=0; i<13; i++) {
      // The last time round is only for which way it goes at the end.
      float q = i<12 ? t*(float(i)+.5)/12. : t, tip = q*q*q;
      // It comes down from the head, lies along the coral, and curls up at the tip.
      float rests = -1.20*(1.-smoothstep(.12,.54,q))-.06-.16*q+lift*(1.15*smoothstep(.12,.55,q)-1.5*tip)+(each>.45 ? 3.4*each*tip*q : -.3*tip)+.10*sin(beat*.7+own*3.-5.*q)*q;
      float winds = odd*(.35+.9*each)*q+(2.8*sin(own*4.3)+.8*sin(beat*.31+own*2.1))*q*q+.4*sin(beat*.43+own-5.*q)*q;
      // They open as its body fills, close behind it as it squeezes, and ripple as it glides.
      float trails = -1.50+open*(.62*smoothstep(0.,.25,q)-.35*q)+.34*(1.-smoothstep(0.,.35,q))-.16*smoothstep(.3,.7,q)+.30*smoothstep(.15,.9,q)*sin(beat*2.-7.*q+own*.5);
      tilt = mix(mix(rests,-1.05*(1.-smoothstep(.06,.30,q))-.02+.5*each*q*q,curled),trails,jet);
      bend = mix(mix(winds,odd*(.2+1.6*each+(3.2+2.6*each)*q),curled),.22*sin(beat*2.+own*1.3-6.*q)*q,jet);
      on = cos(tilt)*(cos(bend)*way+sin(bend)*across)+vec3(0.,sin(tilt),0.);
      if (i<12) at += part*on;
    }
    side = cos(bend)*across-sin(bend)*way;
    up = cross(side,on);
    // It rolls over towards the tip, so that some of the suckers show.
    float roll = odd*(1.-jet)*(.2+1.1*each)*smoothstep(.15,.8,t);
    vec3 was = side;
    side = cos(roll)*side+sin(roll)*up;
    up = cos(roll)*up-sin(roll)*was;
  }
`;
export const sway = `
  mood = effort;
  shade = tone;
  limb = vec3(0.,0.,-1.);
  vec3 faced = normal;
  float jet = max(0.,-effort), curled = smoothstep(.25,1.,effort), blend = smoothstep(0.,.45,effort);
  if (marks.x>.5) {
    float own = floor(marks.x)-1., between = fract(marks.x), t = marks.y, turn = (own+.5)*.785398;
    vec3 at, on, side, up;
    arm(own,t,beat,effort,at,on,side,up);
    if (between<.0005) {
      vec2 way = vec2(cos(turn),sin(turn)), over = vec2(-way.y,way.x);
      float w = (.060*pow(1.-t,.9)+.004)*(.3+.7*smoothstep(0.,.26,t)), x = dot(p.xz,over), along = dot(p.xz,way)-t*(.94+.08*sin(own*2.7));
      limb = vec3(x/w,p.y/w,t);
      p = at+on*along+side*x+up*p.y;
      faced = on*dot(normal.xz,way)+side*dot(normal.xz,over)+up*normal.y;
    } else {
      vec3 to, onto, beside, above;
      arm(mod(own+1.,8.),t,beat,effort,to,onto,beside,above);
      float w = .060*pow(1.-t,.9);
      p = mix(at+up*w*.35,to+above*w*.35,between);
      // It fills with water like an umbrella as the arms open, and hangs in a little when they rest.
      vec3 outer = normalize(mix(up,above,between));
      p += outer*sin(3.14159*between)*t*mix(-.03,.16*max(0.,sin(beat))-.05,jet);
      faced = normalize(outer+.35*(side*(between-.5)));
      limb = vec3(0.,1.,-.5);
    }
  } else {
    // It breathes, and squeezes water out hard to jet.
    float high = smoothstep(.45,.58,p.y)*marks.y, squeeze = mix(.055*sin(beat),.24*sin(beat)-.02,jet);
    p.xz *= 1.+squeeze*high;
    p.y -= .150*curled;
    // Its soft body leans back behind its head, and straightens out to jet.
    float from = .40-.150*curled, a = mix(.92+.05*sin(beat*.5)+.42*curled,-.05,jet)*marks.y, far = p.y-from, soft = .17;
    if (far>0. && marks.y>.5) {
      a = abs(a)<.01 ? .01 : a;
      float turned = a*min(1.,far/soft), rest = max(0.,far-soft), s = sin(turned), c = cos(turned);
      vec2 on = vec2(from+soft/a*s,soft/a*(1.-c))+rest*vec2(c,s);
      p = vec3(p.x,on.x-p.z*s,on.y+p.z*c);
      faced = vec3(normal.x,normal.y*c-normal.z*s,normal.y*s+normal.z*c);
    }
  }
  // Points of skin rise all over it to look like coral.
  float lumps = sin(position.x*47.+position.z*23.)*sin(position.y*41.+position.x*31.)*sin(position.z*43.+1.);
  p += faced*blend*(1.-color.g)*(.015*max(0.,lumps)+.004*lumps)*(marks.x>.5 ? .45 : 1.);
`;

// It matches the coral when it hides, and goes paler when it jets.
export const paint = `
  float hidden = smoothstep(0.,.45,mood), jet = max(0.,-mood), eyeball = step(.5,tint.g);
  // Its arms have the pattern from above, and its body from the front and the side, so that it isn't stretched.
  vec2 on = limb.z>-.9 ? local.xz : local.xy;
  vec3 grain = vec3(texture2D(ripple,on*.9).b,texture2D(ripple,on*2.1+.3).b,texture2D(ripple,on*4.3).b);
  if (limb.z<-.9) {
    vec2 by = local.zy+.37;
    grain = mix(grain,vec3(texture2D(ripple,by*.9).b,texture2D(ripple,by*2.1+.3).b,texture2D(ripple,by*4.3).b),smoothstep(.3,.7,abs(local.x)/(abs(local.x)+abs(local.z)+.001)));
  }
  float blotch = grain.x, patches = grain.y, fine = grain.z;
  // Rusty red with darker clouds and cream patches, and fine dark lines like creased leather.
  vec3 skin = mix(vec3(.66,.17,.10),vec3(1.,.42,.21),smoothstep(.30,.60,blotch));
  skin = mix(skin,vec3(1.,.78,.54),.45*smoothstep(.50,.72,patches));
  float creases = smoothstep(-.02,.07,abs(fine-.5));
  skin *= .89+.14*creases;
  float under = tint.r;
  if (limb.z>=0.) {
    // Two rows of white spots along each arm, as many as the suckers.
    float n = -7.5*log(max(.02,1.-.93*limb.z)), side = limb.x>0. ? .5 : 0.;
    vec2 spot = vec2((fract(n+side)-.5)*1.15,(abs(limb.x)-.54)*1.25)+.5*(patches-.5);
    skin = mix(skin,vec3(1.,.93,.82),.85*smoothstep(.25,.15,length(spot))*step(.1,limb.y)*smoothstep(.10,.24,limb.z));
    skin *= 1.-.35*smoothstep(.45,1.,limb.z)*step(-.2,limb.y);
  }
  vec3 cream = mix(vec3(.93,.80,.74),vec3(.98,.90,.80),patches);
  bool back = limb.z>-.7 && limb.z<-.3 && !gl_FrontFacing;
  if (back) under = .8;
  skin = mix(skin,cream,under);
  vec3 coral = mix(vec3(.30,.25,.20),vec3(.42,.47,.36),smoothstep(.40,.60,patches));
  coral = mix(coral,vec3(.62,.50,.42),.7*smoothstep(.54,.68,blotch))*(.8+.25*creases);
  skin = mix(skin,vec3(1.,.80,.66)*(.8+.2*creases),.32*jet*(1.-under));
  skin = mix(skin,mix(coral,cream*.8,.5*under),hidden);
  // Each new colour flows from its head down its arms, in soft ripples.
  float down = clamp(.6*(.80-local.y)*step(limb.z,-.9)+(.45+.55*length(local.xz))*step(-.9,limb.z),0.,1.);
  float spots = smoothstep(.42,.70,texture2D(ripple,on*1.3+.6).b);
  vec3 now = clamp(vec3(shade,shade-1.,shade-2.),0.,1.), much = clamp(now*${(1+show.lag).toFixed(2)}-${show.lag.toFixed(2)}*down,0.,1.);
  much = smoothstep(0.,1.,much+.5*much*(1.-much)*sin(14.*down-12.*now));
  vec3 other = mix(skin,mix(vec3(.16,.72,.70),vec3(.70,1.,.90),spots)*(.78+.26*creases),much.x);
  // Orange and blue-green make grey, so it goes pale between them.
  other = mix(other,vec3(1.,.86,.68),1.6*much.x*(1.-much.x));
  other = mix(mix(other,mix(vec3(.20,.06,.13),vec3(.90,.74,.60),spots),much.y),skin,much.z);
  skin = mix(skin,other,(1.-hidden)*(1.-.75*under));
  skin *= 1.-.85*tint.b;
  if (eyeball>.5) {
    // Gold, with a dark pupil that's a wide slit, always level.
    vec3 q = vec3(abs(local.x),local.yz)-vec3(${eye.at.join(',')}), way = normalize(vec3(${eye.way.join(',')}));
    vec3 level = normalize(cross(vec3(0.,1.,0.),way)), high = cross(way,level);
    vec2 e = vec2(dot(q,level),dot(q,high))/${eye.wide.toFixed(3)};
    float roll = 1.45*jet*sign(local.x);
    e = mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*e;
    vec3 lid = skin*.8;
    skin = mix(vec3(.96,.82,.50),vec3(.72,.40,.12),smoothstep(.25,.85,length(e)));
    skin = mix(vec3(.02,.02,.03),skin,smoothstep(.0,.07,length(vec2(max(0.,abs(e.x)-.38),e.y))-.17));
    skin = mix(skin,vec3(.34,.12,.07),smoothstep(.70,.92,length(e)));
    skin = mix(skin,vec3(1.),smoothstep(.13,.07,length(e-vec2(-.24,.26))));
    skin = mix(skin,lid,smoothstep(.40,.50,e.y+.22*e.x*e.x));
  }
  colour = lit(skin)*(back ? .9 : 1.25);
`;
// Give the material of a pool what both of those need. Returns what sets the colour of each one for the camera, as in `Lookout`.
export function dress({geometry,material},most) {
  declare(material,limbs,'varying float mood, shade; varying vec3 limb;');
  material.vertexShader = material.vertexShader.replace('(normal/','(faced/');
  const tone = new THREE.InstancedBufferAttribute(new Float32Array(most),1);
  geometry.setAttribute('tone',tone);
  return tone;
}

// Where it is part of the way from one coral to another.
const arc = (a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,y:a.y+(b.y-a.y)*t+4*hiding.arch*Math.hypot(b.x-a.x,b.z-a.z)*t*(1-t)});

// The depth of the highest coral, rock, ship or sand under it or close beside it. In the kelp there's no way through at any depth.
export function groundAt(x,z) {
  const {room} = leaving;
  if (inKelp(x,z,2)) return 0;
  let least = Math.min(bottom(x,z),bottom(x+room,z),bottom(x-room,z),bottom(x,z+room),bottom(x,z-room));
  for (const {rocks} of pillarsNear({x,z})) for (const r of rocks) if (r.top<least && Math.hypot(r.x-x,r.z-z)<r.radius+room) least = r.top;
  return least;
}

// The octopus of one den, which can have `perches`: other places it can jet to. `out` is 1 when it's sitting out and 0 when it's curled up
// in disguise, where it can still be seen.
export class Lookout {
  out = 1; jet = 0; beat = 0;
  gone = false; // It has swum out of sight. It comes back once the turtle has been too far from its den to see it.
  spot = null; // Where it is when that isn't its den.
  tone = 0; // Its colour for the camera: 0 for its own, 1 for blue-green, 2 for dark and 3 for its own again.
  ink = null; // Where it has just squirted ink, until that's drawn.
  #ground; #hop = null; #away = null; #turn = 0; #pose = null; #age = 0; #new = true;

  constructor(home,ground=groundAt) {
    this.home = home;
    this.#ground = ground;
  }

  // Whether there's something to look at: it's out and has stopped, or it's swimming away.
  get there() { return !!this.#away || !this.#hop && this.out>.9; }
  // Whether it's swimming away for good.
  get flees() { return !!this.#away; }
  // Where it is once it's out, or where it's on its way to.
  get rest() { return this.#hop?.to ?? this.spot ?? this.home; }

  // `wants` says whether an octopus would be out at a den. `kept` is 1 while it has a box and 2 while the camera looks at it, so that
  // it stays out. `watch` is for the camera of "Show me": its `age` is how long it has been looking, `eye` is where it is, `found` is true
  // for a challenge, and `sees` says whether it can see a place.
  advance(swim,dt,wants,kept=0,watch=null) {
    if (this.gone) return;
    const want = Number(kept ? true : !this.spot && wants(this.home));
    if (this.#new) this.out = want;
    this.#new = false;
    this.#perform(watch,dt);
    if (this.#away) return this.#swim(swim,dt,watch?.eye);
    if (this.#hop) return this.#cross(dt);
    this.beat += 1.5*dt;
    this.jet = near(this.jet,0,dt,hiding.gathers);
    if (watch && !watch.found && watch.age>=show.goes && this.out>.9 || kept<2 && this.#off(swim)<(kept ? hiding.touches : hiding.bolts)) return this.#leave(swim,watch);
    if (!want && !kept && this.out>.9 && !this.spot && this.#startle(swim)) return;
    this.out += clamp(want-this.out,-dt/hiding.hides,dt/hiding.emerges);
  }

  #off(swim) {
    const {x,y,z} = this.rest;
    return Math.hypot(x-swim.x,z-swim.z,y+.5+swim.depth);
  }

  // Turn to the camera and change colour twice. When it's only `found`, for a challenge, it stays where it is after the first colour, so that there's
  // something to swim to.
  #perform(watch,dt) {
    if (watch) this.#age = watch.age;
    else this.#age += dt;
    const age = this.#age, part = ([a,b])=>clamp((age-a)/(b-a),0,1);
    if (watch?.found) this.tone = part(show.changes[0])-part(show.returns);
    else if (watch || this.#away?.shown) this.tone = show.changes.reduce((sum,c)=>sum+part(c),0);
    else if (this.tone) this.tone = this.tone<1.5 ? Math.max(0,this.tone-dt/show.calms) : Math.min(3,this.tone+dt/show.calms);
    if (this.tone===3) this.tone = 0;
    if (!watch || age<posing.starts) {
      this.#pose = null;
      return;
    }
    if (this.#away || this.#hop) return;
    const at = this.spot ?? this.home;
    this.#turn += (this.#pose ??= new Pose('octopus')).turn({x:at.x,z:at.z,yaw:at.yaw+this.#turn},watch.eye,dt);
  }

  #squirt() {
    const at = this.spot ?? this.home, yaw = at.yaw+this.#turn;
    this.ink = {x:at.x+.2*at.scale*Math.sin(yaw),y:at.y+.3*at.scale,z:at.z-.2*at.scale*Math.cos(yaw),scale:at.scale};
  }

  // Start from where it is, facing the way it faces.
  #start() {
    const from = {...this.spot ?? this.home};
    from.yaw += this.#turn;
    this.#turn = 0;
    this.spot = {...from};
    this.beat = 2*Math.PI*Math.ceil(this.beat/2/Math.PI);
    return from;
  }

  // Swim away for good. In front of the camera it goes to the side and away, so that its ink isn't in between and there's time to see it go.
  #leave(swim,watch) {
    const {scale} = this.#start(), eye = watch?.eye ?? {x:swim.x,z:swim.z,depth:swim.depth}, {x,y,z} = this.spot, best = watch ? .7 : .9;
    const out = Math.atan2(x-eye.x,eye.z-z), turtle = {x:swim.x,y:-swim.depth,z:swim.z}, camera = {x:eye.x,y:-eye.depth,z:eye.z};
    let least = Infinity, way = out;
    for (let i=0; i<24; i++) {
      const to = out+i*Math.PI/12, sin = Math.sin(to), cos = Math.cos(to);
      let cost = this.#blocked(to)+3*Math.abs(Math.cos(to-out)-best);
      for (const far of [1,2,3,4,6,10,15,20]) {
        const at = {x:x+sin*far,y:y+Math.min(1.5,.35*far),z:z-cos*far};
        if (watch && !watch.sees(at)) cost += .7;
        if (far<8) for (const p of [turtle,camera]) cost += 9*Math.max(0,leaving.clear-Math.hypot(at.x-p.x,at.z-p.z,at.y+.4*scale-p.y));
      }
      if (cost<least) [least,way] = [cost,to];
    }
    this.#away = {way,goal:way,age:0,look:leaving.looks,beat:this.beat,climb:0,shown:!!watch};
  }

  // How much there is in the way in some direction: 0 for nothing.
  #blocked(way) {
    const {over,top,climbs,ahead} = leaving, {x,y,z} = this.spot;
    let most = 0;
    for (let far=2; far<=ahead; far+=2) {
      const needs = over-this.#ground(x+Math.sin(way)*far,z-Math.cos(way)*far), short = Math.max(needs+top,needs-y-climbs*far);
      if (short>0) most = Math.max(most,(1+Math.min(1,short))*(1-far/(ahead+2)));
    }
    return 8*most;
  }

  #swim(swim,dt,eye) {
    const a = this.#away, {spot} = this, {over,top,climbs,looks,turns} = leaving, {long,pace:[fast,slow]} = leaving[a.shown ? 'shown' : 'scared'];
    const was = a.age/long, u = was+dt/long;
    a.age += dt;
    this.beat = a.beat+2*Math.PI*Math.floor(u)+beating(u%1);
    if (was<stroke.swells && u>=stroke.swells) this.#squirt();
    this.jet = near(this.jet,smooth(.05,.4,u),dt,.12);
    this.out = near(this.out,1,dt,.15);
    if ((a.look -= dt)<0) {
      a.look = looks;
      // Round whatever is in the way, and never back towards the turtle.
      const toward = Math.atan2(swim.x-spot.x,spot.z-swim.z), close = smooth(16,5,Math.hypot(swim.x-spot.x,swim.z-spot.z));
      let least = Infinity;
      for (const turn of [0,.25,-.25,.5,-.5,.8,-.8,1.2,-1.2,1.8,-1.8,2.6,-2.6]) {
        const to = a.way+turn, cost = this.#blocked(to)+.5*Math.abs(turn)+3*close*Math.max(0,Math.cos(to-toward)+.2);
        if (cost<least) [least,a.goal] = [cost,to];
      }
    }
    // It slows down for a sharp turn.
    const left = turned(a.goal-a.way), sharp = smooth(2.4,.6,Math.abs(left)), start = smooth(0,1,was);
    a.way += clamp(left*2,-turns,turns)*dt;
    const pace = (slow*start+(fast-slow)*surging((was+u)/2))*(.35+.65*sharp), sin = Math.sin(a.way), cos = Math.cos(a.way);
    let high = -Infinity, room = Infinity;
    for (let far=0; far<=10; far++) {
      const needs = over-this.#ground(spot.x+sin*far,spot.z-cos*far);
      high = Math.max(high,needs-.7*climbs*far);
      if (far<4 && a.age>.5) room = Math.min(room,spot.y-needs+.25*far);
    }
    // It waits to get over whatever is close in front.
    const speed = pace*smooth(-1.1,-.2,room);
    // It lifts off the coral that it sat on as it goes.
    const climb = clamp((Math.min(high,-top)-spot.y)*3,-.25*speed,.7*pace+.6*start);
    a.climb = near(a.climb,climb,dt,.12);
    spot.x += sin*speed*dt;
    spot.z -= cos*speed*dt;
    spot.y += a.climb*dt;
    a.tip = near(a.tip ?? 0,clamp(Math.atan2(a.climb,Math.max(1,speed)),-.4,.6),dt,.3);
    spot.yaw += turned(a.way+Math.PI-spot.yaw)*(1-Math.exp(-7*smooth(0,.5,a.age)*dt));
    const far = p=>Math.hypot(p.x-spot.x,p.z-spot.z);
    this.gone = far(swim)>hiding.seen && (!eye || far(eye)>hiding.seen);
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
    const from = this.#start(), x = to.x-from.x, z = to.z-from.z;
    this.#hop = {from,to:{x:to.x,y:to.y,z:to.z},long:Math.hypot(x,z),gone:0,age:0,yaw:Math.atan2(-x,z)};
    this.out = 1;
    return true;
  }

  // On its way to a perch.
  #cross(dt) {
    const h = this.#hop, {spot} = this, [fast,slow] = hiding.thrust;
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
    const {out,jet} = this, at = this.spot ?? this.home, hide = smooth(1,0,out);
    return {x:at.x,z:at.z,y:at.y,yaw:at.yaw+this.#turn+.25*Math.sin(this.beat*.13)*(1-hide)*(1-jet),
      pitch:(1.42-(this.#away?.tip ?? 0))*jet,phase:this.beat,effort:hide*(1-jet)-jet*(1-hide),scale:at.scale};
  }
}
