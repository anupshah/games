import { turned } from './sand.js';
import { clamp, from, smooth, step } from './swim.js';

// Metres in the adult's frame, seconds on the dive clock. Start just behind
// the eye so that it and the long lip are ahead of the chase camera.
const reach = 4.1, leave = 5.8, reset = 12;
const easeIn = .75, together = 7, easeOut = 1.2;
const finish = easeIn+together;
const pulse = (t,start,peak,end)=>smooth(start,peak,t)*(1-smooth(peak,end,t));

export class Face {
  #whale;
  #age = 0;
  #seen = new Set();
  #side = 0;
  #release = 0;
  #bank = 0;

  // Swing around the turtle on the side away from the whale. Keep the
  // camera on that side even if the turtle swims over the whale's back.
  view(body,narrow,still) {
    const m = this.#whale;
    if (!m) return;
    const t = this.#age;
    const blend = smooth(0,1.95,t)*(1-smooth(6.95,finish+easeOut,t))*(1-smooth(0,.85,this.#release));
    if (!blend) return;
    // Wrap only the difference in swimming directions. Wrapping the
    // orbit too would flip it across the turtle during a sharp exit.
    const angle = still ? 1.55 : 2.04;
    const yaw = body.yaw+blend*(turned(m.yaw-body.yaw)-this.#bank*angle);
    const reach = 3.45+2.5*narrow;
    return {yaw,reach,blend,m};
  }

  // Called once per swim step, even when there is no family in view.
  pace(body,speed,family,cruise,{vertical,air,urgent,race,divers,danger}) {
    if (!family.length && !this.#whale && !this.#seen.size) return speed;
    const blocked = vertical<0 || air<20 || urgent || race || divers || danger;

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
        this.#age = 0;
        this.#bank = Math.sign(side) || 1;
        this.#side = clamp(side/1.4,-1,1);
        break;
      }
    }
    if (!whale) return speed;
    const {away,side} = distance(whale);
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
      this.#side += (clamp(side/1.4,-1,1)-this.#side)*step*3;
    }
    const t = this.#age, amount = 1-smooth(0,.85,this.#release);
    // Let the view settle before the whale lifts its head and looks over.
    whale.face = {
      turn:amount*this.#side*smooth(2,3.55,t)*(1-smooth(5.45,7.4,t)),
      blink:amount*pulse(t,3.55,4.2,4.85),
      gape:amount*pulse(t,4.85,5.95,7.15)
    };
    if (this.#release) return speed;
    const share = smooth(0,easeIn,t)*(1-smooth(finish,finish+easeOut,t));
    return speed+(Math.min(speed,cruise)-speed)*share;
  }
}

// Measure the two ends of the shot from the actual camera position, after
// the usual clearance checks. Aim halfway between the shell and the snout.
export function frameFace(camera,view,body,zoom,fov) {
  const {m,blend,yaw} = view;
  const {x,y,z} = camera.position;
  const bearing = (a,b)=>turned(Math.atan2(a-x,z-b)-yaw);
  const tail = bearing(body.x-Math.sin(body.yaw),body.z+Math.cos(body.yaw));
  const tip = bearing(m.x+7*m.scale*Math.sin(m.yaw),m.z-7*m.scale*Math.cos(m.yaw));
  const span = turned(tip-tail), offset = tail+span/2;
  camera.rotation.y -= blend*offset;
  const range = Math.hypot(x-body.x,z-body.z);
  const pitch = Math.atan2(-body.depth-y,range)*.55+Math.atan2(-m.depth-.8-y,range+2)*.45;
  camera.rotation.x += blend*(pitch-camera.rotation.x);
  // Allow a margin at either end, and enough height for the two
  // animals when the turtle is swimming above or below the eye.
  const width = Math.tan(Math.min(1.2,Math.abs(span)*.59));
  const height = 1.22+.45*Math.abs(body.depth-m.depth-.95);
  const fit = Math.tan(fov*Math.PI/360)*Math.min(camera.aspect/width,range/height);
  return zoom+blend*(fit-zoom);
}
