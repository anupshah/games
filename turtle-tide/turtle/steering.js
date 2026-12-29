import { clamp } from './swim.js';

// Every value that sets how dragging and tilting feel is here. `still` is how far
// to go before anything happens and `full` is how far for full steering, in pixels
// for a finger and degrees for a phone. `slant` ignores the smaller of the two
// directions until it's this share of the larger, because a thumb moves in an arc
// and nobody tilts a phone perfectly squarely.
export const dragging = {
  still:5,
  full:68, // At most. A small screen needs less.
  share:.14, // Of the screen's width or height, whichever is smaller.
  slant:.35,
  far:12, // A finger that goes this far is dragging. Less may be a resting thumb that slipped.
  leash:1.6 // The middle follows a finger that goes further than this times `full`.
};
export const tilting = {
  still:3,
  full:17,
  slant:.3,
  smooth:.07, // Seconds. Longer is steadier and slower to answer.
  steady:3, // The phone is being held still if it stays within this many degrees.
  settle:.25, // It's level once it's been still for this long, in seconds.
  wait:1, // Or after this long, if it's never still.
  square:12, // The phone has followed the page round once it's within this many degrees of square to it.
  nearer:1, // Or once it's been nearer to that than to the old way up for this long, in seconds.
  blend:.3, // Seconds to change over from steering one way up to the other.
  again:2, // For this long after that, level can still change if the phone is leaned back differently.
  sure:.6, // But only once it's been still for this long. A pause half way is shorter.
  // After a drag, tilting rests, so that hands moving about don't steer. A clear tilt wakes it.
  wake:10, // How far that is, in degrees. Half as far is enough to rise with little air left.
  held:.15, // It has to last this long, in seconds.
  creep:1.5, // Until then, level follows the phone, in about this many seconds.
  missing:2 // Seconds without a reading before deciding there's no sensor.
};
export const hurry = 2; // With little air left, a drag or tilt to rise counts for this much more.

// Both ways of steering give [across, down], each from -1 to 1. Right and diving
// are positive, as with the keys.
function pull(x,y,{still,slant},full) {
  const axis = (a,b)=>{
    const start = Math.max(still,slant*Math.min(full,Math.abs(b)));
    return Math.sign(a)*clamp((Math.abs(a)-start)/(full-start),0,1);
  };
  return [axis(x,y),axis(y,x)];
}

export const reach = (width,height)=>clamp(dragging.share*Math.min(width,height),2*dragging.still,dragging.full);

// From how far a finger has moved, in pixels right and down. Up the screen dives.
export function drag(dx,dy,full) {
  return pull(dx,-dy,dragging,full);
}

// The finger that touched last steers. A thumb that only rests on the screen,
// as when holding a phone in both hands, doesn't get in the way of another.
export class Finger {
  #down = new Map();

  get #last() { return [...this.#down.values()].at(-1); }
  // It takes over from tilting once it has moved, until it's lifted.
  get dragging() { return !!this.#last?.moved; }
  // It has gone far enough that it can't be a resting thumb.
  get far() { return !!this.#last?.far; }
  get axes() { return this.#last?.axes ?? [0,0]; }

  press(id,x,y) {
    this.#down.delete(id);
    this.#down.set(id,{x,y,at:[x,y],axes:[0,0],moved:false,far:false});
  }
  move(id,x,y,full) {
    const f = this.#down.get(id);
    if (!f) return;
    const [wasX,wasY] = f.at;
    f.at = [x,y];
    // Only the newest finger steers. A thumb that creeps along meanwhile mustn't
    // steer by that much once it's the only one left.
    if (f!==this.#last) {
      f.x += x-wasX;
      f.y += y-wasY;
      return;
    }
    // Going back never takes longer than this, however far the finger went.
    const most = dragging.leash*full;
    f.x = clamp(f.x,x-most,x+most);
    f.y = clamp(f.y,y-most,y+most);
    f.axes = drag(x-f.x,y-f.y,full);
    f.moved ||= f.axes.some(Boolean);
    f.far ||= Math.hypot(x-f.x,y-f.y)>dragging.far;
  }
  lift(id) { this.#down.delete(id); }
  // Count wherever each finger is now as the middle, so one that's held down doesn't steer until it moves again.
  level() {
    for (const f of this.#down.values()) Object.assign(f,{x:f.at[0],y:f.at[1],axes:[0,0],moved:false,far:false});
  }
  clear() { this.#down.clear(); }
}

const degrees = 180/Math.PI;
const turn = angle=>angle-360*Math.round(angle/360);

// Which way is up, as the phone sees it: right, towards its top, and out of the
// screen. It comes from the two angles of a deviceorientation event that don't
// depend on the compass.
function upright(beta,gamma) {
  const b = beta/degrees, g = gamma/degrees;
  return [-Math.cos(b)*Math.sin(g),Math.sin(b),Math.cos(b)*Math.cos(g)];
}

// Steers by how far the phone is from the angle it was held at. The right side
// down turns right, the top away dives and the top nearer rises.
export class Tilt {
  #reading; #smooth; #level; #rest; #still = 0; #waited = 0;
  // How far the page is turned, and how far it was when the steering last followed it.
  #screen = 0; #followed = 0;
  #from = [0,0]; #blend = 1;
  // How much the player was diving or climbing before the phone went round, and how
  // much longer level can change afterwards if they weren't.
  #busy = 0; #again = 0;
  // Resting after a drag, how long it's been tilted clearly since, and how much
  // longer the phone going round would mean that wasn't a tilt after all.
  #resting = false; #clear = 0; #woke = 0;
  short = false; // Set this while there's little air left.

  get resting() { return this.#resting; }

  // `screen` is how far the page is turned from the phone's usual way up, in
  // degrees. The sensor's axes stay with the phone, so the page has to allow for it.
  read(beta,gamma,screen = 0) {
    this.#reading = upright(beta,gamma);
    this.#smooth ??= this.#reading;
    if (screen===this.#screen) return;
    this.#waited = 0;
    // Turning the phone round isn't a clear tilt, though it starts like one.
    if (this.#woke>0) this.rest();
    if (this.#resting) {
      this.#screen = screen;
      return this.level();
    }
    if (this.#level) {
      this.#from = this.axes;
      this.#blend = 0;
    } else this.#followed = screen;
    this.#screen = screen;
  }

  // Count however it's held next as level, once it's being held still.
  level() {
    this.#level = undefined;
    this.#followed = this.#screen;
    this.#waited = this.#again = this.#busy = 0;
    this.#blend = 1;
  }

  // Steer straight until the next clear tilt, because the player is dragging.
  rest() {
    this.#resting = true;
    this.#clear = this.#woke = 0;
  }

  // The finger has lifted, so however the phone is held now is level. With little
  // air left, a phone that's already tilted to rise carries on rising.
  lifted() {
    this.rest();
    if (!this.#level) return;
    const now = this.#held(this.#screen);
    if (this.short && this.#between(this.#level,now)[1]>tilting.still) {
      now[1] = this.#level[1];
      this.#resting = false;
    } else if (this.#followed!==this.#screen) return this.level();
    this.#level = now;
    this.#followed = this.#screen;
    this.#blend = 1;
    this.#again = this.#busy = 0;
  }

  // Forget the last reading and any drag, for when tilting is turned off or on.
  clear() {
    this.#resting = false;
    this.#clear = this.#woke = 0;
    this.#reading = this.#smooth = this.#rest = undefined;
    this.#still = 0;
    this.level();
  }

  advance(dt) {
    if (!this.#reading) return;
    const rate = 1-Math.exp(-dt/tilting.smooth);
    this.#smooth = this.#smooth.map((v,i)=>v+(this.#reading[i]-v)*rate);
    this.#blend = Math.min(1,this.#blend+dt/tilting.blend);
    this.#settle(dt);
    this.#woke = Math.max(0,this.#woke-dt);
    if (this.#level && this.#resting) this.#doze(dt);
    if (this.#level) return this.#follow(dt);
    this.#waited += dt;
    if (this.#still>=tilting.settle || this.#waited>=tilting.wait) this.#level = this.#held(this.#screen);
  }

  #doze(dt) {
    const by = this.#between(this.#level,this.#held(this.#screen));
    const rising = this.short && by[1]>tilting.wake/2;
    if (rising || by.some(a=>Math.abs(a)>tilting.wake)) {
      if ((this.#clear += dt)<tilting.held && !rising) return;
      this.#resting = false;
      this.#woke = tilting.again;
      this.#from = [0,0];
      this.#blend = 0;
      return;
    }
    this.#clear = 0;
    // Never lose any of a tilt to rise while air is short.
    if (this.short && by[1]>0) by[1] = 0;
    this.#level = this.#level.map((v,i)=>v+by[i]*(1-Math.exp(-dt/tilting.creep)));
  }

  #settle(dt) {
    const now = this.#held(this.#screen);
    if (!this.#rest || this.#between(this.#rest,now).some(a=>Math.abs(a)>tilting.steady)) {
      this.#rest = now;
      this.#still = 0;
    } else this.#still += dt;
  }

  // The page can turn because someone leaned the phone a long way to steer, or
  // because they're turning it round. So steer as before until the phone has gone
  // round too, and then keep how far back it leans as level. Someone who was
  // swimming level may lean it back differently that way up, so that's measured
  // again, but never while they're diving or climbing for air.
  #follow(dt) {
    const crooked = Math.abs(Math.atan2(...this.#across(this.#screen)))*degrees;
    if (this.#followed===this.#screen) {
      if (this.#again>0) {
        this.#again -= dt;
        const now = this.#held(this.#screen), [side,raised] = this.#between(this.#level,now);
        // Leaned this far to one side they're turning, and this far towards them
        // they're climbing. Nothing may get in the way of reaching air.
        if (this.short || this.#still<tilting.sure || Math.abs(side)>tilting.square || raised>tilting.full) return;
        this.#again = 0;
        this.#change(now);
      } else if (crooked<tilting.square) this.#busy += (Math.abs(this.axes[1])-this.#busy)*(1-Math.exp(-dt/tilting.sure));
      return;
    }
    this.#waited = crooked<45 ? this.#waited+dt : 0;
    if (crooked>tilting.square && this.#waited<tilting.nearer) return;
    this.#change([0,this.#level[1]],this.#screen);
    this.#rest = undefined;
    this.#still = 0;
    this.#again = this.#busy>.3 ? 0 : tilting.again;
  }

  // Ease from how it's steering now into a new level, or a page that's turned.
  #change(level,followed = this.#followed) {
    this.#from = this.axes;
    this.#blend = 0;
    this.#level = level;
    this.#followed = followed;
  }

  // Which way is up, to the right of the page and towards its top.
  #across(screen) {
    const [x,y] = this.#smooth, s = screen/degrees, sin = Math.sin(s), cos = Math.cos(s);
    return [x*cos-y*sin,x*sin+y*cos];
  }
  // How far the right side is down, and how far the top is raised.
  #held(screen) {
    const [right,top] = this.#across(screen);
    return [-Math.asin(clamp(right/Math.hypot(...this.#smooth),-1,1))*degrees,Math.atan2(top,this.#smooth[2])*degrees];
  }
  #between(a,b) { return [b[0]-a[0],turn(b[1]-a[1])]; }

  get axes() {
    if (!this.#level || !this.#smooth || this.#resting) return [0,0];
    let [side,raised] = this.#between(this.#level,this.#held(this.#followed));
    if (this.#followed!==this.#screen) {
      // Rolling a phone round lowers its top without leaning it away, so only count
      // what's left when it's measured both ways.
      const [x,y,z] = this.#smooth, leant = turn(Math.atan2(Math.hypot(x,y),z)*degrees-this.#level[1]);
      raised = raised*leant<0 ? 0 : Math.sign(raised)*Math.min(Math.abs(raised),Math.abs(leant));
    }
    const now = pull(side,-raised,tilting,tilting.full);
    return now.map((v,i)=>this.#from[i]+(v-this.#from[i])*this.#blend);
  }
}
