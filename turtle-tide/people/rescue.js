import { from, smooth, step } from '../turtle/swim.js';
import { dropping, frame } from './paddlers.js';

// One handle each side, above the shell. The renderer hangs the same handle from the hand after contact.
export const bag = {size:.8, scale:1.2, height:.075, ahead:.69, tilt:Math.PI/2, grip:[.225,.57,-.62], pull:.88};
function handle(turtle,side) {
  const [x,y,z] = bag.grip, c = Math.cos(bag.tilt), s = Math.sin(bag.tilt);
  const size = bag.size*bag.scale, across = side*x*size, ahead = bag.ahead-(y*s+z*c)*size;
  const sin = Math.sin(turtle.yaw), cos = Math.cos(turtle.yaw);
  return [turtle.x+cos*across+sin*ahead,bag.height-turtle.depth+(y*c-z*s)*size,turtle.z+sin*across-cos*ahead];
}

export class Rescue {
  // The same wave as when leaving a diver.
  wave = 0; nuzzle = 0; toward = 0; gaze = 0;
  #person;
  // Look across the shell during the pull so the player can see the nose come free.
  get view() {
    if (!this.#person) return 0;
    const {held,t} = this.#person.job;
    return this.side*.58*(held ? smooth(2.25,1.15,t) : this.#person.job.arm);
  }
  get helping() { return !!this.#person && !this.#person.job.back; }

  // Tread water while the hand comes down. Steering still works, including a full climb.
  pace(horizontal,vertical) {
    if (!this.helping) return 1;
    const {t,held} = this.#person.job;
    return Math.max(smooth(.12,.6,Math.max(Math.abs(horizontal),Math.abs(vertical))),
      held ? smooth(1.4+bag.pull,2.15+bag.pull,t) : 1-smooth(0,.23,t));
  }

  advance(turtle,people,litter,air,time,on) {
    const {snag} = litter;
    if (!this.#person) {
      if (!snag || snag.tried || snag.breathed || snag.age<1.65 || snag.round!=='neck' || snag.piece.kind!=='bag' || turtle.depth>1.6 || air.warning) return;
      for (const p of people) {
        if (p.floats || p.child || p.holds || p.job || p.busy && !p.helper || p.speed>.12 || !p.feet.every(f=>f.down)) continue;
        const {ahead,side} = from(turtle,p);
        if (ahead<.45 || ahead>1 || Math.abs(side)<.91 || Math.abs(side)>1.39) continue;
        const way = Math.atan2(turtle.x-p.x,p.z-turtle.z);
        if (Math.cos(way-p.yaw)<.45) continue;
        snag.tried = true;
        this.#person = p;
        this.side = Math.sign(side);
        this.flipper = -this.side;
        this.gaze = .55*this.side;
        p.busy = true;
        p.goal = null;
        // Use the arm on the side the bag will move towards.
        p.hand = Math.sign(Math.sin(turtle.yaw-p.yaw)) || 1;
        p.job = {does:'rescue',piece:snag.piece,t:0,arm:0};
        break;
      }
    }
    const p = this.#person;
    if (!p) return;
    const {job} = p, {piece} = job;
    job.t += step;
    if (job.held) {
      // Pull the open end past the nose before lifting or letting the bag hang down.
      const pull = smooth(.14,bag.pull,job.t), up = job.t-bag.pull;
      const lift = smooth(0,dropping.lifts,up);
      p.reach = 1.25*(1-lift);
      job.at = job.from.map((v,k)=>v+(job.clear[k]-v)*pull+(job.top[k]-job.clear[k])*lift);
      piece.lift = lift;
      this.wave = smooth(.8,1.1,up)*smooth(2.25,1.92,up);
      if (up>=2.25) this.#person = null;
      return;
    }
    if (!job.back && (Math.hypot(p.x-turtle.x,p.z-turtle.z)>1.85 || snag?.piece!==piece || snag.breathed || turtle.depth<.75 || air.warning || !people.includes(p))) job.back = true;
    if (job.back) {
      job.arm = Math.max(0,job.arm-step/.6);
      p.reach = 1.25*job.arm;
      if (snag?.piece===piece) snag.steady = job.arm;
      if (!job.arm) {
        Object.assign(p,{job:null,busy:false,rest:1});
        this.#person = null;
      }
      return;
    }
    job.at = handle(turtle,this.side);
    job.arm = smooth(0,dropping.reaches,job.t);
    p.reach = 1.25*job.arm;
    snag.steady = job.arm;
    if (job.arm<1) return;
    // The elbow solver limits the wrist's reach. Only take the bag if the palm actually got there.
    const arm = p.pose(time).arms[Number(p.hand>0)];
    if (Math.hypot(...arm.to.map((v,k)=>v+arm.end[k]*frame.palm*p.size-job.at[k]))>.018) {
      job.back = true;
      return;
    }
    const clear = [job.at[0]+.95*Math.sin(turtle.yaw),job.at[1]+.06,job.at[2]-.95*Math.cos(turtle.yaw)];
    // The shoulder stays in place until the pull is over, so both ends must be within arm's reach.
    if (Math.hypot(...arm.from.map((v,k)=>v-clear[k]))>.985*(frame.arm[0]+frame.arm[1]+frame.palm)*p.size) {
      job.back = true;
      return;
    }
    const out = .22*p.size, across = p.hand*.36*p.size, sin = Math.sin(p.yaw), cos = Math.cos(p.yaw);
    Object.assign(job,{held:true,t:0,from:job.at,clear,top:[p.x+sin*out+cos*across,-.1,p.z-cos*out+sin*across]});
    Object.assign(piece,{grip:this.side,yaw:turtle.yaw,lift:0});
    litter.take(piece);
    litter.release(on);
  }
}
