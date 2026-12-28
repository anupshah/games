import { stayFor } from '../screen/reading.js';
import { guiding, reach } from '../turtle/catching.js';
import { clearLine, from, turnRate } from '../turtle/swim.js';

// Leave out fish the turtle would have to circle back for, or that are behind
// a reef.
function catchable(body,f) {
  const {ahead,side,down} = from(body,f), radius = body.speed/turnRate;
  return ahead>=guiding.close && Math.abs(side)<=ahead*Math.tan(guiding.wide*Math.PI/180)
    && Math.hypot(ahead,Math.abs(side)-radius)>=radius
    && Math.abs(down)-reach<=guiding.climb*ahead/body.speed
    && clearLine(body,f);
}

export const says = {arrow:'Follow the arrow to a fish!', gold:'Swim into the gold fish!'};
export const stays = stayFor(Object.values(says),guiding.words);

// Points the way to one fish at a time for a player who is still learning, or
// who hasn't caught one for a while.
export class Guide {
  way = ''; // 'up', 'down', 'left', 'right', 'ahead' once the turtle is lined up, or ''.
  words = ''; // To go with it.
  clear = false;
  target = null;
  told = false; // Whether the lesson has already said to catch the gold fish in this dive.
  idle = 0; // Time near fish since the last catch.
  #look = 0; #wait = 0; #age = 0; #pointed = false; #read = 0;

  caught() { this.idle = 0; }

  // `clear` is false whenever something else needs the player's attention.
  advance(body,shoal,learning,clear,dt) {
    this.#choose(body,shoal,learning,clear,dt);
    this.#speak(learning,dt);
  }

  // Whether it shows an arrow, and not the gold fish.
  get pointing() { return !!this.way && this.way!=='ahead'; }

  // The first arrow brings its own words, whatever was said before it.
  #speak(learning,dt) {
    if (!learning && this.idle<guiding.lost) this.#read = 0;
    if (this.pointing && !this.#pointed) {
      this.#pointed = true;
      this.#read = 0;
    }
    this.words = !this.way || this.#read>=stays ? ''
      : this.#pointed ? says.arrow : this.told ? '' : says.gold;
    if (this.words) this.#read += dt;
  }

  #choose(body,shoal,learning,clear,dt) {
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
    const away = f=>from(body,f).away;
    this.target = shoal.nearby.filter(f=>away(f)<guiding.range).sort((a,b)=>away(a)-away(b))
      .find(f=>catchable(body,f)) ?? null;
  }

  #aim(body) {
    const {side,down} = from(body,this.target,body.heading+body.turn*turnRate*guiding.early);
    const below = down-body.push*guiding.early, miss = Math.hypot(side,below);
    const {pointing} = this;
    if (miss<(pointing ? guiding.lined : guiding.off)) return this.#point('ahead');
    const across = side<0 ? 'left' : 'right', along = below<0 ? 'up' : 'down';
    // Keep to turning or to climbing until the other is clearly needed more.
    const flat = ['left','right'].includes(this.way);
    const bias = !pointing ? 1 : flat ? 1.6 : 1/1.6;
    const way = Math.abs(side)*bias>Math.abs(below) ? across : along;
    if (way===this.way || this.way && this.#age<(pointing ? guiding.hold : guiding.rest)) return;
    // A reef can come between them after the fish was chosen.
    if (clearLine(body,this.target)) return this.#point(way);
    this.target = null;
    this.#point('');
  }

  #point(way) {
    if (way===this.way || way && !this.way && this.#wait>0) return;
    if (!way) this.#wait = Math.max(this.#wait,guiding.rest);
    this.way = way;
    this.#age = 0;
  }
}
