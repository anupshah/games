import { clearance, near, rocksAround, step } from './swim.js';
import { turned } from './sand.js';

// Every value that sets how the turtle finds its way back to the shallows is here.
// Distances are in metres, angles in degrees and times in seconds.
export const homing = {
  home:28, // The shallows are this far from the start line. The sand is about 7 deep here.
  away:52, // The compass appears once the turtle is this far out, over deep water.
  look:75, // How far ahead it checks for reefs and pillars.
  room:1.3, // It leaves this much more space beside them than the turtle needs.
  fan:5, // It tries a way every this many degrees.
  change:35, // It only goes round the other side of something if that's this much straighter.
  every:.25, // How often it looks for a way.
  fresh:8, // It looks up the rocks again after swimming this far.
  ease:.5, // For most of a change of way, so the picture slides and doesn't jump.
  over:35, // Once the shallows are behind, the picture stays on its side until the other is this much nearer.
  calm:1 // It waits this long after anything that hides it.
};
const degrees = 180/Math.PI, beach = Math.PI; // The shore is towards +Z, all the way along.
export const farOut = ({z})=>Math.max(0,-z-homing.home);

// How far the turtle can go one way before a rock is too close, up to `most`.
function open(body,rocks,way,most) {
  const sin = Math.sin(way), cos = Math.cos(way);
  let free = most;
  for (const {x,z,radius} of rocks) {
    const dx = x-body.x, dz = z-body.z, along = dx*sin-dz*cos;
    if (along<=0) continue;
    // The turtle may already be closer than it would choose to go.
    const reach = Math.min(radius+clearance+homing.room,Math.hypot(dx,dz)-.05), across = dx*cos+dz*sin;
    if (Math.abs(across)<reach) free = Math.min(free,Math.max(0,along-Math.sqrt(reach*reach-across*across)));
  }
  return free;
}

// The way to swim for the shallows from here, past any rocks. `last` is the way chosen
// before, so that it keeps to one side of a reef.
export function wayHome(body,rocks,last = beach) {
  const was = turned(last-beach)*degrees;
  let best = beach, least = Infinity;
  for (let off=0; off<180; off+=homing.fan) for (const side of off ? [1,-1] : [1]) {
    const by = side*off, way = beach+by/degrees, most = off<90 ? Math.min(homing.look,farOut(body)/Math.cos(by/degrees)) : homing.look;
    const short = 1-open(body,rocks,way,most)/Math.max(1,most);
    const cost = off+300*short+(by*was<0 ? homing.change : 0);
    if (cost<least) [best,least] = [way,cost];
  }
  return best;
}

// Where the shallows are as the turtle swims, for the compass.
export class Homeward {
  shown = false;
  // How far to turn to face the way home, in degrees. Left is negative. It can go a
  // little past 180, so that the picture doesn't jump about while they're behind.
  angle = 0;
  #out = false; #hush = homing.calm; #wait = 0;
  #way = beach; #eased = beach; #rocks = []; #from = {x:Infinity,z:Infinity};

  // `quiet` is false while something else needs the player's attention.
  advance(body,quiet) {
    const was = this.#out;
    this.#out = farOut(body)>(was ? 0 : homing.away-homing.home);
    this.#hush = quiet ? Math.max(0,this.#hush-step) : homing.calm;
    this.shown = this.#out && !this.#hush;
    if (!this.#out) return;
    if ((this.#wait -= step)<=0) {
      this.#wait = homing.every;
      if (Math.hypot(body.x-this.#from.x,body.z-this.#from.z)>=homing.fresh) {
        this.#from = {x:body.x,z:body.z};
        this.#rocks = rocksAround(body,homing.look);
      }
      this.#way = wayHome(body,this.#rocks,this.#way);
      if (!was) this.#eased = this.#way;
    }
    this.#eased = near(this.#eased,this.#eased+turned(this.#way-this.#eased),step,homing.ease);
    const angle = turned(this.#eased-body.yaw)*degrees, round = angle+(angle<0 ? 360 : -360);
    this.angle = was && Math.abs(this.angle)>90 && this.angle*angle<0 && Math.abs(round)<180+homing.over ? round : angle;
  }
}
