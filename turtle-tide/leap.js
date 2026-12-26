import { curve } from './flying-fish.js';
import { randomSource } from './outcrops.js';
import { between, near, turned } from './sand.js';
import { clamp, from, place, roomFor, sandDepth, smooth, step } from './swim.js';

// A humpback that leaps right out of the sea, once in a long while. It comes up well ahead of the turtle, falls back in
// with a splash and swims off the same way as the turtle but faster, so it's never near it or over it. The whale itself is the one
// in humpback.js. Every value is here. Distances are in metres and times in seconds.
export const leaping = {
  first:[80,150], // How far into a dive the first one is,
  again:[160,260], // and how long until another.
  soon:2.6, // The same when trying it.
  retry:.5,
  air:45, // The least oxygen the turtle has.
  deepest:[9,5.5], // The turtle has to be higher than this to see it, on an upright screen and on a wide one.
  meets:[34,27], // How far ahead it is as it falls back in, on a wide screen and on an upright one,
  least:20, // and it goes sooner if the turtle is ever this near its middle.
  sand:24, // How deep the sea has to be there.
  room:9,
  from:13, // How deep it starts,
  rises:2.1, // how long it takes to come up,
  high:3.4, // and how high its middle goes, which is most of its body.
  weight:6.2, // It falls like this, in metres a second each second. Less than the real thing looks heavier.
  across:3.1, // How fast it goes along,
  offs:6, // and how fast it swims off.
  dives:11, // How deep it goes after that.
  goes:5, // How long it takes to go, with the last of that spent fading out.
  steep:1.12, // How steeply it comes up, in radians,
  rolls:1.7 // and how far it turns onto its side as it falls.
};
// A wide screen shows less of what's above, so the leap is longer and lower there and isn't hidden by the top row.
const low = {high:1.7, steep:.48};
const back = .8; // How deep its middle is as its back comes through the surface.
// With reduced motion its back comes up to breathe, and that's all.
const gently = {high:-.7, steep:.3, rolls:0};

export class Leap {
  members = []; // The whale, while there is one.
  leaps = 0;
  #random; #clock = 0; #due; #look = 0; #soon; #age = 0; #way;

  // `soon` brings it early, for trying it.
  constructor(seed=1,soon=false) {
    this.#random = randomSource(1+Math.abs(Math.round(seed)*40692%2147483646));
    for (let i=0; i<4; i++) this.#random();
    this.#soon = soon;
    this.#due = soon ? leaping.soon : between(leaping.first,this.#random());
  }

  get busy() { return !!this.members.length; }
  // Whether it's time for one, and how long until it is.
  get due() { return !this.busy && this.#clock>=this.#due; }
  get wait() { return this.busy ? leaping.again[0] : Math.max(0,this.#due-this.#clock); }
  set wait(seconds) { this.#due = this.#clock+seconds; }

  // `quiet` is true when nothing else is going on, `turn` when it can look for room, `narrow` is how narrow the screen is and `calm` is for reduced motion.
  // `on` hears of its 'breath' as it comes out and its 'splash'. Call this on every step of a dive.
  advance(body,{quiet,turn=true,air=90,narrow=0,calm=false},on=()=>{}) {
    this.#clock += step;
    if (!this.busy) {
      if (!this.due || !turn || !quiet || this.#clock<this.#look) return;
      this.#look = this.#clock+leaping.retry;
      if (air>=leaping.air && body.depth<between([leaping.deepest[1],leaping.deepest[0]],narrow)) this.#begin(body,narrow,calm);
      return;
    }
    const [m] = this.members, {rises,weight,dives,goes} = leaping, {high,steep,rolls} = m.style, t = this.#age += step;
    m.beat += (t<rises ? 4.5 : 2)*step;
    const up = Math.sqrt(2*weight*(high+back)), flight = 2*up/weight;
    const since = t-rises, after = since-flight;
    if (since<0) {
      // Quicker and quicker, and at the speed of the leap as it gets there.
      m.depth = curve(t,rises,[leaping.from,-3],[back,-up]);
      m.pitch = near(m.pitch,steep,step,.5);
    } else if (after<0) {
      m.depth = back-up*since+.5*weight*since*since;
      const over = since/flight;
      m.pitch = steep*(1-1.12*smooth(.3,1,over));
      m.roll = m.side*rolls*smooth(.15,.95,over);
    } else {
      const u = clamp(after/goes,0,1);
      m.depth = back+dives*(1-Math.exp(-up*after/dives));
      m.pitch = near(m.pitch,-.5*(1-u),step,.6);
      m.roll = near(m.roll,0,step,.8);
      m.yaw += clamp(turned(this.#way+.25*m.side-m.yaw),-.9*step,.9*step);
    }
    if (!m.out && since>0) {
      m.out = true;
      on('breath',m);
    }
    if (!m.back && after>0) {
      m.back = true;
      on('splash',m);
    }
    const speed = after<0 ? leaping.across : near(m.speed,leaping.offs,step,.8);
    m.speed = speed;
    m.x += Math.sin(m.yaw)*speed*step;
    m.z -= Math.cos(m.yaw)*speed*step;
    m.distance = from(body,m).away;
    m.hurry ||= m.distance<leaping.least;
    m.shown = clamp(m.shown+step*(m.hurry && after>0 ? -1.2 : after>goes-2 ? -.5 : 1.2),0,1);
    m.clear = smooth(0,1,m.shown);
    if (after>0 && !m.shown) {
      this.members = [];
      this.#due = this.#clock+(this.#soon ? 6 : between(leaping.again,this.#random()));
    }
  }

  // Somewhere ahead that's open and deep all the way along, going across the view.
  #begin(body,narrow,calm) {
    if (Math.abs(body.turn)>.5) return;
    const style = calm ? gently : {...leaping,high:between([low.high,leaping.high],narrow),steep:between([low.steep,leaping.steep],narrow)};
    const {rises,meets,across} = leaping, lasts = rises+2*Math.sqrt(2*(style.high+back)/leaping.weight);
    const first = this.#random()<.5 ? -1 : 1, here = {...body,yaw:body.heading};
    for (const side of [first,-first]) {
      // It goes from one side to the other, and is in the middle of the screen at the top of the leap.
      const yaw = body.heading+side*1.25, half = across*(lasts-.5*(lasts-rises));
      const middle = place(here,between(meets,narrow)+body.speed*lasts,0), start = {x:middle.x-Math.sin(yaw)*half,z:middle.z+Math.cos(yaw)*half};
      const along = far=>({x:start.x+Math.sin(yaw)*far,z:start.z-Math.cos(yaw)*far});
      const open = [0,8,16,24].every(far=>{ const p = along(far); return sandDepth(-p.z)>=leaping.sand && roomFor(p,leaping.room,16); })
        && [.25,.45,.65,.85,1.4,1.7].every(t=>roomFor({x:body.x+(middle.x-body.x)*t,z:body.z+(middle.z-body.z)*t},3,t>1 ? 14 : body.depth+1));
      if (!open) continue;
      this.leaps++;
      this.#age = 0;
      this.#way = body.heading;
      this.members = [{...start,depth:leaping.from,yaw,pitch:style.steep*.7,roll:0,side,style,speed:across,beat:0,scale:1,shown:0,clear:0,distance:Infinity}];
      return;
    }
  }
}
