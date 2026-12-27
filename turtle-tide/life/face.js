import { climbs, guided, Looking, looking, reaches, Staying } from './alongside.js';
import { gazeAt } from '../people/meeting.js';
import { near, turned } from '../sea/sand.js';
import { clamp, from, place, smooth, step } from '../turtle/swim.js';
import { raised } from './whale.js';

// Metres in the adult's frame, seconds on the dive clock.
const easeIn = .75, together = 7, easeOut = 1.2;
const shuts = 7.15; // The mouth has closed by here, and the goodbye begins.
const goodbye = 5.8; // How much longer the view and the slow swim last for it.
const finish = easeIn+together+goodbye;
// A turtle anywhere beside a grown whale, going any way, sees the two of them together. It slows down to have time to look, and if
// nobody is steering it's led to beside the whale's eye. The whale looks at it, blinks and waves once it's near enough to the face. These are for the
// largest, from its middle: how far back and forward, to the side, and above or below.
export const watching = {
  back:-10, front:9, side:10, tall:8,
  loses:2.5, // It goes on until the turtle is this much further off than that.
  face:[-2.5,8], beside:9, // The whale notices a turtle between these, along it, and this far to the side.
  round:.5, // The view has to be at least this far round first, or nobody would see it.
  ahead:2.2, // Where the turtle slows right down, just in front of the whale's middle.
  same:[-.1,.5], // The cosine of the angle between them. Below the first, the turtle isn't going the whale's way at all, and by the second it is.
  slow:2.2, // How fast it goes then.
  gains:3, // How much faster than the whale it goes on the way to the face, at most.
  eases:[.9,.35], // How long it takes to slow down, and to get its speed back when the player steers firmly.
  waits:16, // It swims on at its own speed if the whale hasn't noticed it in this long. The view stays as it is.
  rests:6, soon:.6, // The wait before the next one after a whole look, and after anything else. Until then the view stays with a turtle that does.
  aside:4.2, lower:.9, // A turtle that nobody is steering is led out to at least this far from the whale's middle, and to the height of its eye.
  under:2.2, // The whale doesn't look at a turtle that's nearer to its middle line than this, because it's still under or over it.
  room:{body:[-8,7.5],wide:3.2,at:[2.5,5,7.5]} // Another whale is in the way of the view if any of it is this near to these places on the way to the camera.
};
// The goodbye, on the same clock. The turtle draws ahead to just past the eye first, so the
// flipper comes up behind it.
export const waving = {
  drift:1.6, // It goes this much faster than the whale at most,
  eye:3.5, // until it's this far ahead of the whale's middle.
  up:[8.4,9.8], down:[11.4,12.75], // When the whale's flipper goes up and comes down.
  wag:.24, every:1.35, // How far its tip swings, in radians, and how long a swing takes.
  answer:[9,12.1], // When the turtle waves back.
  still:.65 // How much of both there is with reduced motion.
};
// The words that lead a player to a whale, and that say how to watch it if they go on steering beside it. They come each time until
// the player has had the whole look `enough` times.
export const inviting = {
  text:'Swim close to the whale\nto see what it does!',
  lets:'Stop steering\nto watch the whale!',
  after:.5, // The second ones come once the player has steered firmly for this long.
  enough:3,
  from:24, lost:30, // How near the face has to be for them to come, and how far off they go.
  ahead:.5, // The least share of the way there that's straight ahead when they come.
  same:.1, // They only come if the turtle is going much the same way, because then it has time to get there.
  says:20, rests:8, // The longest they stay, and the wait before they come again.
  gap:2 // The wait after they went for any other reason.
};
// Where a whale's eye and the corner of its mouth are.
const size = m=>m.scale ?? 1, shown = m=>m.clear ?? 1; // One that only crosses has neither, because it's always a grown one.
const faceOf = m=>place(m,2.8*size(m),0,.95*size(m));
const pulse = (t,start,peak,end)=>smooth(start,peak,t)*(1-smooth(peak,end,t));

export class Face {
  #whale;
  #age = 0; // How long the whale has been looking at the turtle.
  #rests = new Map(); // The whales that aren't ready for another look yet, and how long each has left.
  #side = 0;
  #release = 0;
  #slow = 0; // How much the turtle has slowed down, from 0 to 1.
  #arm = 0; // The side of the whale the turtle is on for the wave.
  #said = 0; #rest = 0; #firm = 0;
  #staying = new Staying(); #coming = 0; // How long the turtle has been beside it without being noticed.
  #looking = new Looking();
  words = '';
  corner = ''; // The side of the screen for them, away from the whale: 'left' or 'right'.
  looks = 0; // How many whole looks there have been.
  // What the turtle does as it waves back, in the same terms as a Meeting. `motion.js` uses either.
  nuzzle = 0; toward = 0; side = 1;
  wave = 0;
  flipper = 1;
  gaze = 0;

  // Swing round the turtle to the side away from the whale, so that the two are in the picture together.
  view(body,narrow,still) {
    const m = this.#whale;
    if (!m) return;
    const t = this.#age, {amount} = this.#looking;
    const blend = smooth(0,1,amount)*(1-smooth(0,.85,this.#release));
    if (!blend) return;
    const k = size(m), ahead = from(m,body,m.yaw).ahead/k, bye = smooth(shuts,9,t)*(1-smooth(6.95+goodbye,finish+easeOut,t));
    return {yaw:this.#looking.yaw(body,m,ahead,still,blend),reach:3.45+2.5*narrow,blend,m:{...m,scale:k},bye,ahead,arm:this.#arm || this.#looking.side};
  }

  // Called once per swim step, even when there is no family in view. `across` and `vertical` are what the player steers.
  pace(body,speed,family,cruise,{across=0,vertical,air,urgent,race,divers,danger,still=false}) {
    if (!family.length && !this.#whale && !this.#rests.size && !this.wave && !this.words) return speed;
    const busy = air<20 || urgent || race || divers || danger;
    const now = this.#look(body,speed,family,cruise,busy,across,vertical,still);
    this.#answer(body,still);
    this.#invite(body,family,busy);
    return now;
  }

  // What to steer instead of `across` and `down` close to a whale, or undefined.
  steer(body,across,down) {
    const m = this.#whale, {aside,lower} = watching;
    if (!m || this.#release || this.#looking.ahead) return;
    const share = smooth(0,1,this.#slow)*(1-smooth(finish,finish+easeOut,this.#age));
    return guided(body,m,{aside:aside*size(m),lower:lower*size(m),hand:this.#looking.side,share},across,down);
  }

  // Whether the turtle is close beside a whale.
  get with() { return !!this.#whale && !this.#release; }
  // The same, while the player isn't steering firmly.
  get watching() { return this.with && !this.#looking.ahead; }

  // Lead the player to the nearest whale they haven't just seen.
  #invite(body,family,busy) {
    this.#rest -= step;
    this.#firm = this.with && this.#looking.ahead && !busy ? this.#firm+step : 0;
    if (this.#firm>=inviting.after) {
      if (this.words!==inviting.lets) this.corner = from(body,faceOf(this.#whale),body.yaw).side<0 ? 'right' : 'left';
      this.words = inviting.lets;
      return;
    }
    if (this.words===inviting.lets) this.words = '';
    const on = !!this.words;
    let best, least = on ? inviting.lost : inviting.from;
    if (!busy && !this.#whale && (on || this.#rest<=0)) for (const m of family) {
      if (size(m)<.9 || shown(m)<.5 || this.#rests.has(m) || Math.cos(body.heading-m.yaw)<(on ? 0 : inviting.same)) continue;
      const f = from(body,faceOf(m),body.yaw);
      if (f.away>=least || f.ahead<(on ? 0 : inviting.ahead*f.away) || from(m,body,m.yaw).ahead>4*size(m)) continue;
      [best,least] = [f,f.away];
    }
    this.#said += step;
    if (on && (!best || this.#said>inviting.says)) {
      this.words = '';
      this.#rest = best ? inviting.rests : inviting.gap;
    } else if (!on && best) {
      this.words = inviting.text;
      this.corner = best.side<0 ? 'right' : 'left';
      this.#said = 0;
    }
  }

  // The turtle waves the flipper on the whale's side, and looks at its eye.
  #answer(body,still) {
    const m = this.#whale, t = this.#age, [start,end] = waving.answer;
    const on = !!m && !this.#release && t>start && t<end, resting = this.wave<.001;
    if (on && resting) this.flipper = from(body,faceOf(m),body.yaw).side<0 ? -1 : 1;
    if (m && (on || !resting)) {
      const wanted = gazeAt(body,faceOf(m),this.flipper);
      this.gaze = resting ? wanted : near(this.gaze,wanted,step,.25);
    }
    this.wave = near(this.wave,on ? still ? waving.still : 1 : 0,step,on || !this.#release && m ? .28 : .12);
    if (!on && this.wave<.001) this.wave = 0;
  }

  // Whether the turtle is close to a whale, or at most `more` metres further off than that.
  #close(m,body,more=0) {
    const {ahead,side,down} = from(m,body,m.yaw), k = size(m), {back,front,side:wide,tall} = watching;
    return ahead>back*k-more && ahead<front*k+more && Math.abs(side)<wide*k+more && Math.abs(down)<tall*k+more;
  }

  // Whether another whale would be between the turtle and the camera.
  #hidden(body,whale,family,still) {
    const {body:[back,front],wide,at} = watching.room, others = family.filter(m=>m!==whale && shown(m)>.3);
    if (!others.length) return false;
    const yaw = this.#looking.faces(whale,from(whale,body,whale.yaw).ahead/size(whale),still);
    return others.some(m=>at.some(far=>{
      const p = from(m,{x:body.x-far*Math.sin(yaw),z:body.z+far*Math.cos(yaw),depth:body.depth-.15*far},m.yaw), k = size(m);
      return p.ahead>back*k && p.ahead<front*k && Math.hypot(p.side,p.down)<wide*k;
    }));
  }

  #look(body,speed,family,cruise,busy,across,down,still) {
    for (const [m,left] of this.#rests) {
      if (left<=step || !family.includes(m)) this.#rests.delete(m);
      else this.#rests.set(m,left-step);
    }
    if (!this.#whale && !busy && !climbs(down)) {
      const wide = m=>Math.abs(from(m,body,m.yaw).side);
      this.#whale = family.filter(m=>size(m)>=.9 && shown(m)>.5 && !this.#rests.has(m) && this.#close(m,body)).sort((a,b)=>wide(a)-wide(b))[0];
      if (this.#whale) {
        this.#age = this.#arm = this.#coming = this.#slow = this.#side = 0;
        this.#looking.begin(Math.sign(from(this.#whale,body,this.#whale.yaw).side) || 1);
        this.#staying.begin();
      }
    }
    const whale = this.#whale, view = this.#looking;
    if (!whale) {
      view.advance(false,across,step);
      return speed;
    }
    const k = size(whale), {ahead,side} = from(whale,body,whale.yaw), there = this.#age>0;
    const lost = !family.includes(whale) || !shown(whale), over = side*view.side<-looking.over*k;
    // Give back full speed immediately. Let the whale finish settling
    // instead of snapping its jaw shut when the player heads for air.
    const goes = this.#staying.leaves(0,down) || over || !this.#close(whale,body,watching.loses), whole = this.#age>=finish;
    if (busy || goes || this.#release) this.#release += step;
    view.advance(!this.#release && !this.#hidden(body,whale,family,still),across,step);
    if (lost || this.#release>=.85) {
      this.#rests.set(whale,whole ? watching.rests : watching.soon);
      this.#release = view.amount = 0;
      whale.face = undefined;
      this.#whale = undefined;
      return speed;
    }
    if (!this.#release) {
      const {face:[first,last],beside,round,under} = watching;
      if (!there && !(view.amount>=round && ahead>first*k && ahead<last*k && Math.abs(side)<beside*k && Math.abs(side)>under*k)) this.#coming += step;
      else if (this.#age>=finish+easeOut+watching.rests) this.#age = this.#arm = this.#coming = 0;
      else {
        this.#age += step;
        if (this.#age>=shuts) this.#arm ||= Math.sign(side) || view.side;
        if (this.#age>=waving.down[1] && this.#age-step<waving.down[1] && view.amount>=round) this.looks++;
        this.#side += (clamp(side/1.4,-1,1)-this.#side)*step*3;
      }
    }
    const t = this.#age, amount = 1-smooth(0,.85,this.#release);
    const lifted = amount*(still ? waving.still : 1)*smooth(...waving.up,t)*(1-smooth(...waving.down,t));
    // Let the view settle before the whale lifts its head and looks over.
    if (t) whale.face = {
      turn:amount*this.#side*smooth(2,3.55,t)*(1-smooth(5.45,7.4,t)),
      blink:amount*pulse(t,3.55,4.2,4.85),
      gape:amount*pulse(t,4.85,5.95,shuts),
      wave:lifted*this.#arm,
      wag:waving.wag*lifted*Math.sin((t-waving.up[1])*2*Math.PI/waving.every)*smooth(waving.up[1]-.4,waving.up[1]+.2,t)*(1-smooth(waving.down[0]-.3,waving.down[0]+.3,t))
    };
    const [slows,quickens] = watching.eases;
    this.#slow = clamp(this.#slow+(view.ahead || !t && this.#coming>watching.waits ? -step/quickens : step/slows),0,1);
    if (this.#release || climbs(down)) return speed;
    const share = smooth(0,1,this.#slow)*(1-smooth(finish,finish+easeOut,t));
    const place = watching.ahead*k-ahead, bye = smooth(shuts,shuts+.5,t);
    const drift = clamp(1.6*(waving.eye*k-ahead),0,waving.drift)*bye+clamp(place,-.8,watching.gains)*(1-bye);
    const same = smooth(...watching.same,Math.cos(body.heading-whale.yaw)), wanted = watching.slow+(cruise+drift-watching.slow)*same;
    return speed+(Math.min(speed,wanted)-speed)*share;
  }
}

const least = .3; // Never closer in than this, in radians from the middle to the side. From behind, the whale's snout is almost in line with the turtle.

// Measure the two ends of the shot from the actual camera position, after
// the usual clearance checks. Aim halfway between the shell and the snout, or the nearest part of the whale from further back.
// For the goodbye, make room for the lifted flipper instead of the end of the snout.
export function frameFace(camera,view,body,zoom,fov) {
  if (view.holds) return frameAll(camera,view,body,zoom,fov);
  const {m,blend,yaw,bye=0,arm=1,ahead=0} = view;
  const {x,y,z} = camera.position;
  const beside = (ahead,side)=>[m.x+m.scale*(ahead*Math.sin(m.yaw)+side*Math.cos(m.yaw)),m.z+m.scale*(side*Math.sin(m.yaw)-ahead*Math.cos(m.yaw))];
  const bearing = (a,b)=>turned(Math.atan2(a-x,z-b)-yaw);
  // The tip of the flipper, from halfway up.
  const [out,above] = raised(4.1*arm,-2.35,{wave:arm*Math.max(.5,Math.abs(m.face?.wave ?? 0))}), hand = beside(-.8,out);
  const shell = ahead=>bearing(body.x+ahead*Math.sin(body.yaw),body.z-ahead*Math.cos(body.yaw));
  // A turtle that's going another way has its tail nearer to the whale's snout, so it's whichever end is further from there.
  let tip = bearing(...beside(reaches(ahead)+(4.4-reaches(ahead))*bye,0)), tail = [-1,1.2].map(shell).reduce((a,b)=>Math.abs(turned(tip-b))>Math.abs(turned(tip-a)) ? b : a);
  const way = Math.sign(turned(tip-tail)), past = way*turned(tail-bearing(...hand)), front = way*turned(shell(1.2)-tip);
  tail -= way*bye*Math.max(0,past);
  tip += way*bye*Math.max(0,front);
  const span = turned(tip-tail), offset = tail+span/2;
  camera.rotation.y -= blend*offset;
  const range = Math.hypot(x-body.x,z-body.z);
  const high = Math.atan2((above+.8)*m.scale-m.depth-y,Math.hypot(hand[0]-x,hand[1]-z));
  const low = Math.min(Math.atan2(-body.depth-.6-y,range),Math.atan2(-m.depth-1.4*m.scale-y,range+2));
  let pitch = Math.atan2(-body.depth-y,range)*.55+Math.atan2(-m.depth-.8-y,range+2)*.45;
  pitch += bye*((high+low)/2-pitch);
  camera.rotation.x += blend*(pitch-camera.rotation.x);
  // Allow a margin at either end, and enough height for the two
  // animals when the turtle is swimming above or below the eye.
  const width = Math.tan(clamp(Math.abs(span)*.59,least,1.2));
  let tall = (1.22+.45*Math.abs(body.depth-m.depth-.95))/range;
  tall += bye*(Math.tan((high-low)*.55)-tall);
  const fit = Math.tan(fov*Math.PI/360)*Math.min(camera.aspect/width,1/tall);
  return zoom+blend*(fit-zoom);
}

// Aim at the middle of the turtle and every place in `holds`, and zoom until they all fit with a margin.
function frameAll(camera,{holds,blend,yaw},body,zoom,fov) {
  const {x,y,z} = camera.position, margin = {across:1.14,up:1.3};
  const all = [...holds,...[-1,1.1].map(ahead=>place(body,ahead,0,.35)),place(body,0,.9,-.3),place(body,0,-.9,-.3)].map(p=>[p.x-x,-p.depth-y,p.z-z]);
  const middle = list=>(Math.min(...list)+Math.max(...list))/2;
  const way = yaw+middle(all.map(([a,,c])=>turned(Math.atan2(a,-c)-yaw))), sin = Math.sin(way), cos = Math.cos(way);
  const level = all.map(([a,b,c])=>[a*cos+c*sin,b,a*sin-c*cos]);
  const pitch = middle(level.map(([,b,far])=>Math.atan2(b,far))), climb = Math.sin(pitch), flat = Math.cos(pitch);
  let wide = least, tall = least/2;
  for (const [across,up,far] of level) {
    const off = Math.max(.3,far*flat+up*climb);
    wide = Math.max(wide,margin.across*Math.abs(across)/off);
    tall = Math.max(tall,margin.up*Math.abs(up*flat-far*climb)/off);
  }
  camera.rotation.y -= blend*(way-yaw);
  camera.rotation.x += blend*(pitch-camera.rotation.x);
  return zoom+blend*(Math.tan(fov*Math.PI/360)*Math.min(camera.aspect/wide,1/tall)-zoom);
}
