import { wave } from './surge.js';
import { at, forest, inKelp, larder, swayed } from './kelp.js';
import { randomSource } from './outcrops.js';
import { clamp, near, turned } from './sand.js';
import { bottom } from './swim.js';

// The sea otter in the kelp forest. It rests on its back at the top of the kelp, dives down to the rocks for an urchin,
// brings it up and eats it on its chest. When the turtle comes near, it swims round it once to have a look. It never
// touches the turtle, and does nothing to it. Nothing here draws. Distances are in metres and times in seconds.
export const living = {
  long:2, // From nose to the ends of its feet, to match the turtle, which is larger than life too.
  bed:[-3.5,-1.5], // Where it rests, in the forest's own axes: in the open water in the middle, beside the way through.
  strays:12, // It dives if the turtle has pushed it this far from there.
  rests:[13,19], eats:[12,16], // How long it lies there, with nothing and with an urchin.
  deep:.24, // How deep its middle is as it lies there.
  feeds:3.4, // How long it looks for an urchin.
  pace:{down:2.3, up:2.1, look:2.7}, // How fast it swims.
  comes:10, // It comes to have a look at a turtle that's this near,
  shy:58, // but not again for this long.
  round:3, keep:2.1, // It swims round this far from the turtle, and never comes nearer than this.
  loops:1.15, // How many times round.
  gone:44 // It isn't worked out any further away than this.
};
const step = 1/60;

export class Otter {
  state = 'rest'; // 'rest', 'eat', 'down', 'feed', 'up' or 'look'.
  #left = 16; #wait = 11; #owed = 0; #turn = 0; #from = 0; #way = 1; #goal = null; #random = randomSource(907);
  constructor() {
    const [x,z] = living.bed;
    // `back` is 1 when it's lying on its back, and `holds` is 1 when it has an urchin.
    Object.assign(this,{kind:'otter',x:at.x+x,z:at.z+z,depth:living.deep,yaw:.6,pitch:0,roll:Math.PI,back:1,holds:0,beat:0,effort:0,aim:[0,0],vx:0,vy:0,vz:0,water:{x:0,z:0}});
  }
  get swims() { return this.state!=='rest' && this.state!=='eat'; }

  // Moves it on, if the turtle is near enough to see it. `still` is for reduced motion.
  advance(turtle,dt,time,still=false) {
    if (!inKelp(turtle.x,turtle.z,living.gone-forest.wide+10)) return false;
    // At the top it floats with the kelp round it.
    const drift = this.swims ? {x:0,z:0} : swayed({x:0,z:0},wave(at.x,at.z,time)), share = 1-Math.exp(-dt/.8);
    for (const k of ['x','z']) {
      const to = this.water[k]+(drift[k]-this.water[k])*share;
      this[k] += to-this.water[k];
      this.water[k] = to;
    }
    for (this.#owed += Math.min(dt,.1); this.#owed>=step; this.#owed -= step) this.#move(turtle,still);
    return true;
  }

  #between([a,b]) { return a+(b-a)*this.#random(); }
  #go(state,left=0) { this.state = state; this.#left = left; }
  #dive() {
    this.#goal = larder[Math.floor(this.#random()*larder.length)];
    this.#go('down');
  }

  #move(turtle,still) {
    const dx = turtle.x-this.x, dz = turtle.z-this.z, away = Math.hypot(dx,dz,turtle.depth-this.depth), [bx,bz] = living.bed;
    this.#wait -= step;
    this.#left -= step;
    let goal, pace = 0;
    if (!this.swims) {
      if (!still && this.state==='rest' && away<living.comes && this.#wait<=0) this.#look(turtle);
      else if (Math.hypot(at.x+bx-this.x,at.z+bz-this.z)>living.strays) {
        this.holds = 0;
        this.#dive();
      } else if (this.#left<=0 && this.holds) {
        this.holds = 0;
        this.#go('rest',this.#between(living.rests));
      } else if (this.#left<=0) this.#dive();
    } else if (this.state==='look') {
      this.#turn += this.#way*living.pace.look/living.round*step;
      const a = this.#turn, gone = Math.abs(a-this.#from);
      goal = {x:turtle.x+living.round*Math.sin(a),z:turtle.z-living.round*Math.cos(a),depth:clamp(turtle.depth-.5+.7*Math.sin(gone*1.4),.7,bottom(this.x,this.z)-.9)};
      pace = turtle.speed+living.pace.look;
      if (gone>2*Math.PI*living.loops || this.#left<0 || !inKelp(turtle.x,turtle.z,2)) this.#dive();
    } else if (this.state==='down') {
      goal = this.#goal;
      pace = living.pace.down;
      if (Math.hypot(goal.x-this.x,goal.z-this.z)<.7 && Math.abs(goal.depth-this.depth)<.7) this.#go('feed',living.feeds);
    } else if (this.state==='feed') {
      goal = {...this.#goal,x:this.#goal.x+.25*Math.sin(this.#left*2.2)};
      pace = .5;
      if (this.#left<=0) {
        this.holds = 1;
        this.#go('up');
      }
    } else {
      goal = {x:at.x+bx,z:at.z+bz,depth:living.deep};
      pace = living.pace.up;
      if (this.depth<living.deep+.5 && Math.hypot(goal.x-this.x,goal.z-this.z)<1.6) this.#go(this.holds ? 'eat' : 'rest',this.#between(this.holds ? living.eats : living.rests));
    }
    let vx = 0, vy = 0, vz = 0;
    if (goal) {
      const x = goal.x-this.x, y = goal.depth-this.depth, z = goal.z-this.z, far = Math.hypot(x,y,z) || 1, quick = Math.min(pace,2.6*far)/far;
      [vx,vy,vz] = [x*quick,y*quick,z*quick];
    } else vy = 1.6*(living.deep-this.depth);
    // Round the turtle, never through it.
    if (away<living.keep+.9) {
      const push = 3.4*(living.keep+.9-away)/away;
      vx -= dx*push;
      vz -= dz*push;
      vy -= (turtle.depth-this.depth)*push*.4;
    }
    this.vx = near(this.vx,vx,step,.28);
    this.vy = near(this.vy,vy,step,.28);
    this.vz = near(this.vz,vz,step,.28);
    this.x += this.vx*step;
    this.z += this.vz*step;
    this.depth = clamp(this.depth+this.vy*step,living.deep,Math.max(living.deep,bottom(this.x,this.z)-.35));
    const flat = Math.hypot(this.vx,this.vz), quick = Math.hypot(flat,this.vy), swims = this.swims;
    const yaw = swims && flat>.25 ? Math.atan2(this.vx,-this.vz) : this.yaw+(swims ? 0 : .05*Math.sin(this.beat*.05));
    this.yaw += clamp(turned(yaw-this.yaw)*4,-3.4,3.4)*step;
    const pitch = this.state==='feed' ? -1 : swims && quick>.3 ? Math.atan2(-this.vy,Math.max(.35,flat)) : 0;
    this.pitch = near(this.pitch,pitch,step,.3);
    this.back = near(this.back,swims && !(this.state==='up' && this.depth<1.4) ? 0 : 1,step,.35);
    this.roll = Math.PI*this.back;
    this.effort = near(this.effort,swims ? clamp(quick/2.2,.25,1) : 0,step,.3);
    this.beat += step*2*Math.PI*(still ? .5 : 1)*(.35+1.35*this.effort);
    // Its head turns towards the turtle. On its back, left and right are the other way round.
    const side = turned(Math.atan2(dx,-dz)-this.yaw), sees = away<13 && Math.abs(side)<2.2;
    this.aim = [near(this.aim[0],sees ? clamp(side,-.9,.9)*(this.back>.5 ? -1 : 1) : 0,step,.35),near(this.aim[1],this.holds,step,.2)];
    this.away = away;
  }

  #look(turtle) {
    this.#wait = living.shy;
    this.#turn = this.#from = Math.atan2(this.x-turtle.x,turtle.z-this.z);
    this.#way = this.#random()<.5 ? -1 : 1;
    this.holds = 0;
    this.#go('look',12);
  }
}
