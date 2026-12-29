import { near, smooth, turned } from '../sea/sand.js';
import { clamp, from, step } from '../turtle/swim.js';

// How the turtle meets someone alongside while the player goes on steering. A real climb ends any meeting, and works at once. The two
// divers draw the turtle into place, for the last few metres to the hand. A hard turn that's held ends that. Beside a whale
// that crosses, `Looking` below moves the view, and `guided` leads a turtle that nobody is steering out to its side. In a visit to a family of
// whales or a whale shark pilot.js does all the steering. Every value is here. Distances are in metres and times in seconds.
export const staying = {
  hard:.7, // Steering away at least this hard, from 0 to 1,
  holds:1.7, // for this long. Someone who only wants to look round lets go of a key sooner.
  climb:.4, // Steering up at least this hard is a climb. A phone that's held a little off level is less.
  lasts:.8, // The turtle goes up at once, and the meeting is over after this long. So a tap doesn't end it.
  share:.25, // How much of the player's own steering is left.
  turns:1.8, across:.35, most:.6, // How firmly it's turned, how far for each metre it's out of place, and the furthest, in radians.
  dives:.5, deepest:.6 // The same for up and down, as a share of full speed.
};

export const climbs = down=>down<=-staying.climb;

export class Staying {
  #turned = 0; #climbed = 0;
  begin() { this.#turned = this.#climbed = 0; }

  // Whether the player would rather go. `out` is the way that leads away: 1 is right, -1 is left and 0 is either.
  leaves(across,down,out=0) {
    this.#turned = (out ? across*out : Math.abs(across))>=staying.hard ? this.#turned+step : 0;
    this.#climbed = climbs(down) ? this.#climbed+step : 0;
    return this.#turned>=staying.holds || this.#climbed>=staying.lasts;
  }
}

// What to steer instead of `across` and `down`, for a turtle that should face `yaw`, `aside` metres further right and `lower` metres down.
export function drawn(body,{yaw,aside=0,lower=0},across,down) {
  if (climbs(down)) return [across,down];
  const {share,turns,most,dives,deepest} = staying, way = yaw+clamp(staying.across*aside,-most,most);
  return [clamp(turns*turned(way-body.heading)+share*across,-1,1),clamp(clamp(dives*lower,-deepest,deepest)+share*down,-1,1)];
}

// Beside a whale that crosses, the turtle is led out from under or over it to level with its eye, where the view is best. It's never
// drawn any closer to its side. Any real steering has the turtle to itself.
export const guiding = {
  yields:[.2,.6], // The turtle is led less from the first of these, as a share of full steering, and not at all from the second.
  middle:.8, // This far from the animal's middle line, it's led to the side that it's already on.
  same:.1, against:-.5 // The cosines of the angle between them. Above the first it swims the animal's way, below the second it goes straight past, and in between it isn't turned.
};
// What to steer instead of `across` and `down`. `aside` is how far out from the middle of `m` it should be, on `hand` if it's right under or over it, `lower` is how far
// below the middle its eye is, and `share` is how much the turtle is led, from 0 to 1.
export function guided(body,m,{aside,lower,hand,share},across,down) {
  const {yields,same,against,middle} = guiding, {side} = from(m,body,m.yaw), way = Math.cos(body.heading-m.yaw), back = way<against;
  const leads = steered=>share*(1-smooth(...yields,Math.abs(steered)));
  const which = Math.abs(side)>middle ? Math.sign(side) : hand, out = which*Math.max(0,aside-which*side);
  const to = drawn(body,{yaw:m.yaw+(back ? Math.PI : 0),aside:back ? -out : out,lower:m.depth+lower-body.depth},across,down);
  return [back || way>same ? across+(to[0]-across)*leads(across) : across,down+(to[1]-down)*leads(down)];
}

// The view swings round to show the turtle and a big animal together whenever they're close. Someone who steers firmly sees the way
// ahead again, and it swings back once they stop. Distances along the animal are for a humpback, and get smaller with its `scale`.
export const looking = {
  firm:.65, lets:.3, // The view goes ahead once the steering has been this hard one way, from 0 to 1, and comes back below the second.
  evens:1, // It's evened out over this long, so a few taps, or left and right in turn, leave the view where it is.
  comes:1.9, goes:.8, // How long it takes to swing round, and back.
  tail:1.0, face:2.04, front:2.5, // How far round it goes from the way the animal swims, in radians, by where the turtle is along it.
  calm:.76, // The share of that with reduced motion.
  along:[-6,1.2,4.5,8], // The turtle is by its tail before the first of these, by its face between the middle two, and in front of it by the last.
  over:2 // The view changes sides once the turtle is this far past its middle.
};
// How much of the animal is in the picture: as far forward as this, from its middle.
export const reaches = ahead=>ahead>4.4 ? Math.max(2.5,7-1.1*(ahead-4.4)) : Math.min(7,ahead+6);

export class Looking {
  amount = 0; // How far round the view is, from 0 to 1.
  ahead = false; // Whether the player is steering so firmly that they need to see the way ahead.
  side = 1; // The side of the animal that the turtle is on: 1 is the right.
  #steered = 0; #swing; #angles;

  // `angles` has another animal's own in place of the ones in `looking`.
  constructor(angles=looking) { this.#angles = angles; }

  begin(side) {
    this.side = side;
    this.ahead = false;
    this.#steered = 0;
    this.#swing = undefined;
  }

  // `on` is true while the animal is close enough to look at.
  advance(on,across,dt) {
    this.#steered = near(this.#steered,across,dt,looking.evens);
    const firm = Math.abs(this.#steered);
    this.ahead = firm>(this.ahead ? looking.lets : looking.firm);
    this.amount = clamp(this.amount+(on && !this.ahead ? dt/looking.comes : -dt/looking.goes),0,1);
  }

  // Which way the view faces once it's all the way round, for a turtle that's `along` metres in front of the animal's middle.
  faces(m,along,still) {
    const angles = this.#angles, [tail,beside,past,front] = angles.along;
    const round = angles.tail+(angles.face-angles.tail)*smooth(tail,beside,along)+(angles.front-angles.face)*smooth(past,front,along);
    return m.yaw-this.side*round*(still ? angles.calm : 1);
  }

  // The same with only `share` of the way round from straight ahead.
  yaw(body,m,along,still,share=smooth(0,1,this.amount)) {
    // The shortest way round at first. After that it never jumps to the other way, however the turtle turns.
    const swing = turned(this.faces(m,along,still)-body.yaw);
    this.#swing = this.#swing===undefined ? swing : swing+2*Math.PI*Math.round((this.#swing-swing)/(2*Math.PI));
    return body.yaw+share*this.#swing;
  }
}
