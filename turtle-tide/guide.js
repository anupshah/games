import { guiding, reach } from './catching.js';
import { clearLine, turnRate } from './swim.js';

// Where a fish is from the turtle: ahead, to the right and below.
function from(body,f,heading=body.heading) {
  const dx = f.x-body.x, dz = f.z-body.z, sin = Math.sin(heading), cos = Math.cos(heading);
  return {ahead:dx*sin-dz*cos, side:dx*cos+dz*sin, down:f.depth-body.depth};
}

// Leave out fish the turtle would have to circle back for, or that are behind
// a reef.
function catchable(body,f) {
  const {ahead,side,down} = from(body,f), radius = body.speed/turnRate;
  return ahead>=guiding.close && Math.abs(side)<=ahead*Math.tan(guiding.wide*Math.PI/180)
    && Math.hypot(ahead,Math.abs(side)-radius)>=radius
    && Math.abs(down)-reach<=guiding.climb*ahead/body.speed
    && clearLine(body,f);
}

// Points the way to one fish at a time for a player who is still learning, or
// who hasn't caught one for a while.
export class Guide {
  way = ''; // 'up', 'down', 'left', 'right' or ''.
  clear = false;
  target = null;
  idle = 0; // Time near fish since the last catch.
  #look = 0; #wait = 0; #age = 0;

  caught() { this.idle = 0; }

  // `clear` is false whenever something else needs the player's attention.
  advance(body,shoal,learning,clear,dt) {
    this.#age += dt;
    this.#wait -= dt;
    this.clear = clear;
    if (!clear) {
      this.target = null;
      this.#point('');
      this.#wait = guiding.calm;
      return;
    }
    this.#follow(body,shoal,dt);
    if (this.target) this.idle += dt;
    if (this.idle>guiding.lost+guiding.help) this.idle = 0;
    if (!this.target || !learning && this.idle<guiding.lost) return this.#point('');
    this.#aim(body);
  }

  // Stay with one fish until it's caught, behind the turtle or out of reach.
  #follow(body,shoal,dt) {
    const f = this.target;
    if (f && (!shoal.nearby.includes(f) || from(body,f).ahead<0)) {
      this.target = null;
      this.#look = 0;
    }
    if ((this.#look -= dt)>0) return;
    this.#look = .25;
    if (this.target) {
      const {ahead,side,down} = from(body,this.target);
      if (Math.hypot(ahead,side,down)<guiding.range*1.3 && clearLine(body,this.target)) return;
      this.target = null;
    }
    const away = f=>Math.hypot(f.x-body.x,f.z-body.z,f.depth-body.depth);
    this.target = shoal.nearby.filter(f=>away(f)<guiding.range).sort((a,b)=>away(a)-away(b))
      .find(f=>catchable(body,f)) ?? null;
  }

  #aim(body) {
    const {side,down} = from(body,this.target,body.heading+body.turn*turnRate*guiding.early);
    const below = down-body.push*guiding.early, miss = Math.hypot(side,below);
    if (miss<(this.way ? guiding.lined : guiding.off)) return this.#point('');
    const across = side<0 ? 'left' : 'right', along = below<0 ? 'up' : 'down';
    // Keep to turning or to climbing until the other is clearly needed more.
    const flat = ['left','right'].includes(this.way);
    const bias = !this.way ? 1 : flat ? 1.6 : 1/1.6;
    const way = Math.abs(side)*bias>Math.abs(below) ? across : along;
    if (!this.way || this.#age>=guiding.hold) this.#point(way);
  }

  #point(way) {
    if (way===this.way || way && !this.way && this.#wait>0) return;
    if (!way) this.#wait = Math.max(this.#wait,guiding.rest);
    this.way = way;
    this.#age = 0;
  }
}
