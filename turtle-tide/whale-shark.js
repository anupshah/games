import { climbs, Looking, looking, Staying } from './alongside.js';
import { near, smooth } from './sand.js';
import { clamp, from, place } from './swim.js';
import { arrival, gap, outline, roam, seen } from './visitor.js';

// A whale shark, the biggest fish there is, and harmless. It's rare. The turtle can swim along it from
// its tail to its face, and then keeps level with its face for a few seconds. Every value that sets how
// it behaves is here. Distances are in metres and times in seconds.
export const gliding = {
  some:.5, // The share of dives that have one,
  first:[60,170], // and how far into the dive it comes.
  range:46, // It comes out of the haze this far off,
  angle:[6,14], // this many degrees to the side of straight ahead.
  lower:1.5, // This much deeper than the turtle,
  depth:[4.5,13], // between these depths.
  across:[.18,.36],
  way:70, deep:34, room:9, ahead:[7,14,22,32,44], turn:.1,
  rises:.35, tips:.5,
  speed:1.1, // About as fast as a real one, and a third of the turtle's slowest.
  away:2.2, // As it leaves.
  leave:[48,57], // The haze hides it between these distances.
  stays:85,
  trial:{ahead:20,side:3.4,depth:4,turn:0}, // Where it starts from the turtle, for trying it.
  beats:.3 // Tail beats a second.
};
// How its tail swings: how far, where along it the swing starts and is widest, and how much later it
// reaches the tail. `nod` is how far its head swings the other way.
export const swimming = {swing:.62, from:-1.5, to:5, lag:.46, nod:.05};
// It takes a slow mouthful of water now and then. The lower lip drops and the upper one lifts, from the hinge forward.
export const feeding = {hinge:-3.4, drop:.34, lift:.06, every:13, lasts:6.5};
// Swimming beside it. The view swings round to show the two together from any part of it, as beside a humpback. The turtle slows down to
// look, and nothing changes the way it swims.
export const beside = {
  tail:-8, front:7, // Along the shark, from here to here,
  out:9, tall:7, // and no further than this to the side, or above and below.
  loses:2.5, // It goes on until the turtle is this much further off than that.
  same:[-.1,.5], slow:2, // Going any other way, it only slows down to this. The first two are cosines, as in face.js.
  pass:1.2, // How much faster than the shark it goes until it reaches the face.
  face:2.9, // Where it keeps level,
  looks:8, // for this long.
  waits:16, // Anywhere else along it, the turtle swims on after this long.
  eases:[.9,1.4], // How long it takes to slow down, and to speed up when it's over.
  quick:.35, // The same when the player steers firmly.
  again:6, soon:.6 // The wait before the turtle slows down for it again after a whole look, and after anything that cut one short.
};
// Its head and shoulders are much wider than they're tall, so there's a line down each side of them.
const flank = side=>[[4.35,-.03,.5,.45],[3.6,-.06,.70,.42],[2.6,-.06,.83,.33],[1.4,-.02,.87,.18],[.2,.05,.78,.08]].map(([ahead,up,radius,right])=>[ahead,up,radius,side*right]);
const body = [
  flank(1), flank(-1),
  [[.2,.05,.78],[-1,.11,.58],[-2.2,.16,.36],[-3.3,.22,.2],[-4,.25,.12]],
  [[2,-.62,.16,1.12],[1.55,-.85,.13,1.67],[1.05,-1.08,.09,2.18]],
  [[2,-.62,.16,-1.12],[1.55,-.85,.13,-1.67],[1.05,-1.08,.09,-2.18]],
  [[-.15,1,.14],[-.55,1.55,.09]],
  [[-4.1,.75,.13],[-4.6,1.5,.11],[-4.9,2,.08]]
];
const long = 5;

// Where the small fish that swim with it are: ahead, up and to the right of its middle.
const shoal = [[5.5,-.5,.3],[5.9,-.15,-.4],[5.3,-.8,-.55],[5.0,-1.05,.5],[4.2,-1.15,-.2],[3.4,-1.25,.65],[5.7,.45,.15],[1.2,-1.35,-.45],[.3,-1.25,.35]];

export class WhaleShark {
  shark = null;
  fish = []; // The striped ones round its head.
  #soon; #look = null; #rest = 0; #with = false; #staying = new Staying(); #looking = new Looking(); #share = 0; #age = 0; #over = false; // Once it has had its look, the turtle swims on. The view stays while they're close.


  constructor(soon=false) { this.#soon = soon; }

  get members() { return this.shark ? [this.shark] : []; }

  // Bring it, if there's room. Returns whether it came.
  begin(turtle,random) {
    this.shark = arrival(turtle,gliding,random,this.#soon) ?? null;
    return !!this.shark;
  }

  // The parts that push the turtle aside, and that the camera keeps out of.
  parts() {
    const m = this.shark, {swing,from:start,to,lag} = swimming;
    return outline(m,body,ahead=>swing*smooth(start,to,-ahead)*Math.sin(m.phase+m.beat+lag*ahead));
  }

  // Returns true once it has gone. `hurry` sends it off early.
  advance(turtle,dt,hurry=false) {
    const m = this.shark;
    // It never leaves in the middle of a look, and a trial keeps it for longer.
    if (!hurry && m.age>gliding.stays-1 && (this.#look || this.#soon && m.distance<30)) m.age = gliding.stays-1;
    const gone = seen(m,turtle,gliding,hurry,dt);
    if (gone) {
      this.shark = this.#look = null;
      this.fish = [];
      this.#with = false;
      this.#share = this.#rest = this.#looking.amount = 0;
      return true;
    }
    roam(m,turtle,gliding,m.leaving ? gliding.away : gliding.speed,m.leaving ? m.cruise+16 : m.cruise,dt);
    m.beat += dt*2*Math.PI*gliding.beats*Math.min(1.6,.4+.6*m.speed/gliding.speed);
    const t = (m.age+m.own*feeding.every)%feeding.every/feeding.lasts;
    m.act = .10+.75*smooth(0,.3,t)*smooth(1,.6,t);
    const away = from(turtle,m).away;
    m.distance = away>long+8 ? away-long : gap(turtle,this.parts());
    this.#school(m,turtle,dt);
  }

  #school(m,turtle,dt) {
    this.fish = shoal.map(([ahead,up,right],i)=>{
      const old = this.fish[i], t = m.age*.9+i*2.1;
      const p = place(m,ahead+.22*Math.sin(t*.7),right+.16*Math.sin(t),-up+.10*Math.sin(t*1.3));
      // They make way for the turtle.
      const v = [p.x-turtle.x,p.z-turtle.z,p.depth-turtle.depth], d = Math.hypot(...v) || 1, push = 1.1*smooth(1.7,.4,d)/d;
      const shift = v.map((n,k)=>near(old?.shift[k] ?? 0,n*push,dt,.35));
      return {x:p.x+shift[0],z:p.z+shift[1],depth:Math.max(.4,p.depth+shift[2]),shift,yaw:m.yaw+.12*Math.cos(t),pitch:m.pitch,phase:i*1.9,beat:m.age*9,clear:m.clear,scale:.85+.3*((i*.37)%1)};
    });
  }

  // The turtle's speed. `blocked` is true when something else matters more, and `across` and `down` are what the player steers. A
  // turtle that climbs away or is needed elsewhere has its full speed straight away.
  pace(turtle,speed,blocked,dt,across=0,down=0) {
    const m = this.shark, view = this.#looking;
    if (!m) return speed;
    const {ahead,side,down:deeper} = from(m,turtle,m.yaw), {tail,front,out,tall,loses} = beside;
    const close = more=>ahead>tail-more && ahead<front+more && Math.abs(side)<out+more && Math.abs(deeper)<tall+more;
    const can = !blocked && !m.leaving && m.clear>.5;
    this.#rest -= dt;
    if (!this.#with && can && this.#rest<=0 && !climbs(down) && close(0)) {
      this.#with = true;
      this.#over = false;
      this.#age = 0;
      view.begin(Math.sign(side) || 1);
      this.#staying.begin();
    }
    if (this.#with) {
      this.#age += dt;
      if (!this.#over && !this.#look && ahead>beside.face-.8 && Math.abs(side)<4.6 && view.amount>.5) this.#look = {age:0};
      if (this.#look) this.#look.age += dt;
      if (this.#look?.age>beside.looks || !this.#look && this.#age>beside.waits) {
        this.#over = true;
        this.#look = null;
      }
      if (!can || this.#staying.leaves(0,down) || !close(loses) || side*view.side<-looking.over) {
        this.#with = false;
        this.#look = null;
        this.#rest = this.#over ? beside.again : beside.soon;
      }
    }
    view.advance(this.#with,across,dt);
    if (blocked || climbs(down)) this.#share = 0;
    else this.#share = clamp(this.#share+(!this.#with || this.#over ? -dt/beside.eases[1] : view.ahead ? -dt/beside.quick : dt/beside.eases[0]),0,1);
    if (!this.#share) return speed;
    const same = smooth(...beside.same,Math.cos(turtle.heading-m.yaw)), along = (m.speed ?? gliding.speed)+clamp(1.4*(beside.face-ahead),-.5,beside.pass);
    return speed+(Math.min(speed,beside.slow+(along-beside.slow)*same)-speed)*smooth(0,1,this.#share);
  }

  // The view of the two together, as `view` in face.js has it for a humpback. `frameFace` uses
  // it, with this shark's length as a share of a whale's.
  view(turtle,narrow,still) {
    const m = this.shark, view = this.#looking, blend = smooth(0,1,view.amount), scale = .72;
    if (!m || !blend) return;
    const ahead = from(m,turtle,m.yaw).ahead/scale;
    return {yaw:view.yaw(turtle,m,ahead,still),reach:3.6+2.6*narrow,blend,m:{...m,scale},bye:0,ahead,arm:view.side};
  }
  // Whether the turtle is swimming beside it.
  get gazing() { return this.#with; }
}
