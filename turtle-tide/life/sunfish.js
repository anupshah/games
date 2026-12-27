import { between, near, smooth } from '../sea/sand.js';
import { from } from '../turtle/swim.js';
import { arrival, gap, outline, roam, seen } from './visitor.js';

// An ocean sunfish, which is harmless and drifts slowly in open water. Now and then it comes up and
// lies on its side in the sun. The turtle can swim round it. Every value that sets how it behaves is
// here. Distances are in metres and times in seconds.
export const drifting = {
  some:.6, // The share of dives that have one,
  first:[50,150], // and how far into the dive it comes.
  range:38, angle:[4,15], lower:.5, depth:[3,9],
  across:[1.1,1.9], // It goes across the turtle's way, so its whole outline shows.
  way:40, deep:24, room:6, ahead:[4,8,14,22], turn:.22,
  rises:.5, tips:.8,
  speed:.5, away:1.3,
  leave:[38,46], // The haze hides it between these distances.
  stays:100,
  trial:{ahead:15,side:3.4,depth:2.6,turn:-1.3}, // Where it starts from the turtle, for trying it.
  strokes:.4 // How many times a second it rows.
};
// Lying in the sun: how long from one time to the next, how long it takes to come up, how long
// it lies there, how deep its middle is, and how fast it turns over.
export const basking = {every:52, up:12, lies:16, depth:.75, turns:3.5};
export const reach = 1.5; // From its middle to the tip of each of its tall fins.
// How the fins swing. Both go to the same side together.
export const flapping = {root:.6, lag:1.1, swing:.55};

// It's as flat as a plate, so two rows of small spheres fill it better than one of big ones.
const body = [
  [[.95,0,.13],[.55,.26,.19],[.1,.42,.22],[-.4,.40,.15],[-.85,.25,.09]],
  [[.95,0,.13],[.55,-.26,.19],[.1,-.42,.22],[-.4,-.40,.15],[-.85,-.25,.09]],
  [[.6,0,.21],[.1,0,.25],[-.4,0,.17],[-.9,0,.09]],
  [[-.38,.8,.09],[-.55,1.35,.06]],
  [[-.38,-.8,.09],[-.55,-1.35,.06]]
];

export class Sunfish {
  fish = null;
  #soon; #side = 1;

  constructor(soon=false) { this.#soon = soon; }

  get members() { return this.fish ? [this.fish] : []; }

  begin(turtle,random) {
    this.fish = arrival(turtle,drifting,random,this.#soon) ?? null;
    if (this.fish) this.fish.sun = this.#soon ? 12 : between([14,30],this.fish.own);
    return !!this.fish;
  }

  parts() { return outline(this.fish,body); }

  // Returns true once it has gone. `hurry` sends it off early, and `climbing` is true when the turtle
  // is on its way up for air.
  advance(turtle,dt,hurry=false,climbing=false) {
    const m = this.fish;
    if (this.#soon && !hurry && m.age>drifting.stays-1 && m.distance<25) m.age = drifting.stays-1;
    if (seen(m,turtle,drifting,hurry,dt)) {
      this.fish = null;
      return true;
    }
    // When the turtle needs the way up, it stands on edge again and comes no lower.
    const p = from(turtle,m), above = climbing && p.down<.5 && Math.hypot(p.ahead,p.side)<5;
    m.sun -= dt;
    if (m.leaving || above) m.sun = Math.max(m.sun,basking.every*.4);
    const rising = m.sun<basking.up, lying = m.sun<0 && m.depth<basking.depth+.35;
    if (m.sun<-basking.lies) m.sun = basking.every;
    if (lying && !m.lying) this.#side = p.side>0 ? 1 : -1;
    m.lying = lying;
    const down = m.leaving ? m.cruise+14 : above ? m.depth : rising ? basking.depth-.2 : m.cruise;
    roam(m,turtle,drifting,m.leaving ? drifting.away : drifting.speed*(lying ? .35 : 1),down,dt);
    m.over = near(m.over ?? 0,lying ? 1 : 0,dt,basking.turns/3);
    m.roll = this.#side*1.42*smooth(0,1,m.over)+.05*Math.sin(m.age*.7);
    // Its fins hardly move while it lies there.
    m.act = near(m.act,m.leaving ? 1 : lying ? .16 : .62,dt,1);
    m.beat += dt*2*Math.PI*drifting.strokes*(m.leaving ? 1.6 : lying ? .5 : 1);
    m.distance = p.away>8 ? p.away-reach : gap(turtle,this.parts());
  }
}
