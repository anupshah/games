import { gazeAt } from './meeting.js';
import { near, turned } from './sand.js';
import { clamp, from, smooth, step } from './swim.js';
import { raised } from './whale.js';

// Metres in the adult's frame, seconds on the dive clock. Start just behind
// the eye so that it and the long lip are ahead of the chase camera.
const reach = 4.1, leave = 5.8, reset = 12;
const easeIn = .75, together = 7, easeOut = 1.2;
const shuts = 7.15; // The mouth has closed by here, and the goodbye begins.
const goodbye = 5.8; // How much longer the view and the slow swim last for it.
const finish = easeIn+together+goodbye;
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
// The words that lead a player to the face. They come each time until the player has had the
// whole look `enough` times.
export const inviting = {
  text:'Swim up to the whale’s face\nand see what happens!',
  enough:3,
  from:24, lost:30, // How near the face has to be for them to come, and how far off they go.
  ahead:.5, // The least share of the way there that's straight ahead when they come.
  same:.1, // They only come if the turtle is going much the same way. The look needs that.
  says:20, rests:8, // The longest they stay, and the wait before they come again.
  gap:2 // The wait after they went for any other reason.
};
// Where a whale's eye and the corner of its mouth are.
const faceOf = ({x,z,depth,yaw,scale})=>({x:x+2.8*scale*Math.sin(yaw),z:z-2.8*scale*Math.cos(yaw),depth:depth+.95*scale});
const pulse = (t,start,peak,end)=>smooth(start,peak,t)*(1-smooth(peak,end,t));

export class Face {
  #whale;
  #age = 0;
  #seen = new Set();
  #side = 0;
  #release = 0;
  #bank = 0;
  #arm = 0; // The side of the whale the turtle is on for the wave.
  #said = 0; #rest = 0;
  words = '';
  corner = ''; // The side of the screen for them, away from the whale: 'left' or 'right'.
  looks = 0; // How many whole looks there have been.
  // What the turtle does as it waves back, in the same terms as a Meeting. `motion.js` uses either.
  nuzzle = 0; toward = 0; side = 1;
  wave = 0;
  flipper = 1;
  gaze = 0;

  // Swing around the turtle on the side away from the whale. Keep the
  // camera on that side even if the turtle swims over the whale's back.
  view(body,narrow,still) {
    const m = this.#whale;
    if (!m) return;
    const t = this.#age;
    const blend = smooth(0,1.95,t)*(1-smooth(6.95+goodbye,finish+easeOut,t))*(1-smooth(0,.85,this.#release));
    if (!blend) return;
    // Wrap only the difference in swimming directions. Wrapping the
    // orbit too would flip it across the turtle during a sharp exit.
    const angle = still ? 1.55 : 2.04;
    const yaw = body.yaw+blend*(turned(m.yaw-body.yaw)-this.#bank*angle);
    const reach = 3.45+2.5*narrow;
    const bye = smooth(shuts,9,t);
    return {yaw,reach,blend,m,bye,arm:this.#arm || this.#bank};
  }

  // Called once per swim step, even when there is no family in view.
  pace(body,speed,family,cruise,{vertical,air,urgent,race,divers,danger,still=false}) {
    if (!family.length && !this.#whale && !this.#seen.size && !this.wave && !this.words) return speed;
    const busy = air<20 || urgent || race || divers || danger, blocked = vertical<0 || busy;
    const now = this.#look(body,speed,family,cruise,blocked,still);
    this.#answer(body,still);
    this.#invite(body,family,busy);
    return now;
  }

  // Lead the player to the nearest face they haven't just seen.
  #invite(body,family,busy) {
    const on = !!this.words;
    this.#rest -= step;
    let best, least = on ? inviting.lost : inviting.from;
    if (!busy && !this.#whale && (on || this.#rest<=0)) for (const m of family) {
      if (m.scale<.9 || m.clear<.5 || this.#seen.has(m) || Math.cos(body.heading-m.yaw)<(on ? 0 : inviting.same)) continue;
      const f = from(body,faceOf(m),body.yaw);
      if (f.away>=least || f.ahead<(on ? 0 : inviting.ahead*f.away) || from(m,body,m.yaw).ahead>4*m.scale) continue;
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

  #look(body,speed,family,cruise,blocked,still) {
    const distance = m=>{
      const {ahead,side,down} = from(m,body,m.yaw);
      return {ahead,side,away:Math.hypot(ahead-2.8*m.scale,side,down-.95*m.scale)};
    };
    for (const m of this.#seen) {
      if (!family.includes(m) || distance(m).away>reset) this.#seen.delete(m);
    }
    let whale = this.#whale;
    if (!whale && !blocked) {
      for (const m of family) {
        if (m.scale<.9 || !m.clear || this.#seen.has(m) || Math.cos(body.heading-m.yaw)<.85) continue;
        const {ahead,side,away} = distance(m);
        if (away>reach || ahead<.4*m.scale || ahead>4*m.scale || side*Math.sin(body.heading-m.yaw)>.65) continue;
        this.#seen.add(m);
        this.#whale = whale = m;
        this.#age = this.#arm = 0;
        this.#bank = Math.sign(side) || 1;
        this.#side = clamp(side/1.4,-1,1);
        break;
      }
    }
    if (!whale) return speed;
    const {away,side,ahead} = distance(whale);
    // Give back full speed immediately. Let the whale finish settling
    // instead of snapping its jaw shut when the player heads for air.
    const angle = body.heading-whale.yaw;
    if (blocked || away>leave || Math.cos(angle)<.75 || side*Math.sin(angle)>.8 || this.#release) {
      this.#release += step;
    }
    if (!family.includes(whale) || !whale.clear || this.#release>=.85 || this.#age>=finish+easeOut) {
      this.#release = 0;
      whale.face = undefined;
      this.#whale = undefined;
      return speed;
    }
    if (!this.#release) {
      this.#age += step;
      if (this.#age>=shuts) this.#arm ||= Math.sign(side) || this.#bank;
      if (this.#age>=waving.down[1] && this.#age-step<waving.down[1]) this.looks++;
      this.#side += (clamp(side/1.4,-1,1)-this.#side)*step*3;
    }
    const t = this.#age, amount = 1-smooth(0,.85,this.#release);
    const lifted = amount*(still ? waving.still : 1)*smooth(...waving.up,t)*(1-smooth(...waving.down,t));
    // Let the view settle before the whale lifts its head and looks over.
    whale.face = {
      turn:amount*this.#side*smooth(2,3.55,t)*(1-smooth(5.45,7.4,t)),
      blink:amount*pulse(t,3.55,4.2,4.85),
      gape:amount*pulse(t,4.85,5.95,shuts),
      wave:lifted*this.#arm,
      wag:waving.wag*lifted*Math.sin((t-waving.up[1])*2*Math.PI/waving.every)*smooth(waving.up[1]-.4,waving.up[1]+.2,t)*(1-smooth(waving.down[0]-.3,waving.down[0]+.3,t))
    };
    if (this.#release) return speed;
    const share = smooth(0,easeIn,t)*(1-smooth(finish,finish+easeOut,t));
    const drift = clamp(1.6*(waving.eye*whale.scale-ahead),0,waving.drift)*smooth(shuts,shuts+.5,t);
    return speed+(Math.min(speed,cruise+drift)-speed)*share;
  }
}

// Measure the two ends of the shot from the actual camera position, after
// the usual clearance checks. Aim halfway between the shell and the snout.
// For the goodbye, make room for the lifted flipper instead of the end of the snout.
export function frameFace(camera,view,body,zoom,fov) {
  const {m,blend,yaw,bye=0,arm=1} = view;
  const {x,y,z} = camera.position;
  const beside = (ahead,side)=>[m.x+m.scale*(ahead*Math.sin(m.yaw)+side*Math.cos(m.yaw)),m.z+m.scale*(side*Math.sin(m.yaw)-ahead*Math.cos(m.yaw))];
  const bearing = (a,b)=>turned(Math.atan2(a-x,z-b)-yaw);
  // The tip of the flipper, from halfway up.
  const [out,above] = raised(4.1*arm,-2.35,{wave:arm*Math.max(.5,Math.abs(m.face?.wave ?? 0))}), hand = beside(-.8,out);
  const shell = ahead=>bearing(body.x+ahead*Math.sin(body.yaw),body.z-ahead*Math.cos(body.yaw));
  let tail = shell(-1), tip = bearing(...beside(7-2.6*bye,0));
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
  const width = Math.tan(Math.min(1.2,Math.abs(span)*.59));
  let tall = (1.22+.45*Math.abs(body.depth-m.depth-.95))/range;
  tall += bye*(Math.tan((high-low)*.55)-tall);
  const fit = Math.tan(fov*Math.PI/360)*Math.min(camera.aspect/width,1/tall);
  return zoom+blend*(fit-zoom);
}
