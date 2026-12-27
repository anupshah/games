import { curve } from './flying-fish.js';
import { randomSource } from '../sea/outcrops.js';
import { between, near, turned } from '../sea/sand.js';
import { clamp, clearOfRock, deepest, from, place, roomFor, sandDepth, smooth, step } from '../turtle/swim.js';

// A humpback that leaps right out of the sea, once in a long while. It comes up ahead of the turtle, crashes back in and swims
// off the same way as the turtle but faster, so its body never touches the turtle. A wave spreads out from where it lands, and
// rolls a turtle that's near right over. The whale itself is the one in humpback.js. Every value is here. Distances are in metres
// and times in seconds.
export const leaping = {
  first:[80,150], // How far into a dive the first one is,
  again:[160,260], // and how long until another.
  soon:2.6, // The same when trying it.
  retry:.5,
  air:45, // The least oxygen the turtle has.
  deepest:[9,5.5], // The turtle has to be higher than this to see it, on an upright screen and on a wide one.
  // How far ahead its middle is as it lands, on a wide screen and on an upright one. It's anywhere between the two, and
  // always at the first of them when trying it.
  meets:{wide:[18.5,25], upright:[15,21]},
  follows:1.7, // If the turtle speeds up or slows down before then, the whale does too, by up to this much, so it still lands as far away.
  least:10, // It goes sooner if the turtle is ever this near its middle.
  sand:24, // How deep the sea has to be there.
  room:9,
  from:13, // How deep it starts,
  rises:2.1, // how long it takes to come up,
  high:4.8, // and how high its middle goes. All but its tail is out by then.
  scale:1.3, // How big it is beside the others, so that it looks enormous from this far off.
  nose:7, // How far its nose is from its middle, before that.
  weight:3.9, // It falls like this, in metres a second each second. Less than the real thing looks heavier.
  across:1.95, // How fast it goes along,
  offs:6, // and how fast it swims off.
  dives:9, // How deep it goes after that.
  goes:4, // How long it takes to go, with the last of that spent fading out.
  steep:1.12, // How steeply it comes up, in radians,
  rolls:1.7 // and how far it turns onto its side as it falls.
};
// The wave from the landing. It only pushes and rolls the turtle: it never costs energy or ends a dive.
export const wave = {
  from:4, speed:11, // It starts this far from the whale's middle, and goes out this fast.
  strong:[13,40], // It's at full strength up to the first of these distances, and has gone by the second.
  hits:.14, lasts:1.1, draws:.3, // How long it takes to reach its full push, how long it pushes, and how much of that it draws back afterwards.
  out:6.5, lifts:2.6, // How fast it moves the turtle away and up, in metres a second,
  turns:.5, tips:.35, // how fast it swings the turtle's nose from side to side, in radians a second, and how far up and down.
  rough:2.8, // How long the water is rough after it.
  // The roll of the shell. It works like the one behind a ship, in trawler.js: a weight on a rod. It goes right over once, where the wave
  // is stronger than the second of `over`, and only rocks below the first.
  rolls:46, rights:15, slows:4.6, rocks:19, over:[.72,.92],
  upright:[.7,1.6], // It comes upright at these depths on its way to a breath.
  under:[.9,2.4], // It lifts the turtle less from the second of these depths, and not above the first, or the turtle would come out at the top.
  low:.12 // How much is left when oxygen is low.
};
// The split view looks along the surface, but the camera is still below it. Seen from
// there a nearby shell can sit entirely above the horizon. Draw it from the higher
// viewpoint too, leaving room for the top of the shell below the lip. Ease back to
// its usual height with depth, so diving never makes the shell move up.
export function shellHeight(y,surface) {
  const depth = 1.7; // Below here the usual view already keeps the shell clear.
  if (!surface || y<=-depth) return y;
  const shown = -depth/2-Math.min(0,y)**2/(2*depth);
  return (1-surface)*y+surface*shown;
}

// How hard the wave pushes this long after it gets to the turtle. It's below 0 as the water draws back.
export function shove(t) {
  const {hits,lasts,draws} = wave;
  return t<lasts ? smooth(0,hits,t)*smooth(lasts,hits,t) : -draws*Math.sin(Math.PI*clamp((t-lasts)/lasts,0,1));
}
const uneven = (time,own)=>(Math.sin(5.3*time+own)+.7*Math.sin(8.9*time+2.3*own)+.5*Math.sin(2.7*time+4.1*own))/2.2;
// A wide screen shows less of what's above, so the leap is longer and lower there and isn't hidden by the top row.
const low = {high:3, steep:.8};
// The view tips up by this many radians while it's out, on a wide screen and on an upright one, or its nose would be out of the picture.
const tips = [.22,.15];
const looks = {up:.52, down:.65}; // How long the view takes to tip up, and to come back.
const back = .8; // How deep its middle is as its back comes through the surface.
// With reduced motion its back comes up to breathe, and that's all.
const gently = {high:-.7, steep:.3, rolls:0};

export class Leap {
  members = []; // The whale, while there is one.
  leaps = 0;
  look = 0; // How far the view tips up to watch it, in radians.
  focus = 0; // How far the view has turned towards the leap.
  crossing = null; // Where its body goes through the surface, while it does.
  lean = 0; // How far the wave has rolled the turtle, in radians to the left.
  rush = 0; // How strong it is round the turtle, from 0 to 1, for the view.
  flows = [0,0,-1]; // Which way it goes there.
  #random; #clock = 0; #due; #look = 0; #soon; #age = 0; #way; #wave = null; #spin = 0; #high = false;

  // `soon` brings it early, for trying it.
  constructor(seed=1,soon=false) {
    this.#random = randomSource(1+Math.abs(Math.round(seed)*40692%2147483646));
    for (let i=0; i<4; i++) this.#random();
    this.#soon = soon;
    this.#due = soon ? leaping.soon : between(leaping.first,this.#random());
  }

  get busy() { return !!(this.members.length || this.#wave); }
  // Whether it's time for one, and how long until it is.
  get due() { return !this.busy && this.#clock>=this.#due; }
  get wait() { return this.busy ? leaping.again[0] : Math.max(0,this.#due-this.#clock); }
  set wait(seconds) { this.#due = this.#clock+seconds; }

  // `quiet` is true when nothing else is going on, `turn` when it can look for room, `narrow` is how narrow the screen is and `calm` is for reduced motion.
  // `up` is true while the player holds up, `low` when oxygen is low and `breathing` while the turtle takes a breath.
  // `on` hears of its 'breach' as its nose comes through the surface, its 'breath' once its back is out, its 'splash', and the 'wave' as it gets to the turtle. Call this on every step of a dive.
  advance(body,{quiet,turn=true,air=90,narrow=0,up=false,low=false,breathing=false,calm=false},on=()=>{}) {
    this.#clock += step;
    this.focus = calm ? 0 : near(this.focus,this.#high ? 1 : 0,step,this.#high ? looks.up : looks.down);
    if (this.focus<.001) this.focus = 0;
    this.look = this.focus*between(tips,narrow);
    if (this.#wave) this.#toss(body,{up,low,breathing,calm},on);
    if (!this.members.length) {
      if (!this.due || !turn || !quiet || this.#clock<this.#look) return;
      this.#look = this.#clock+leaping.retry;
      if (air>=leaping.air && body.depth<between([leaping.deepest[1],leaping.deepest[0]],narrow)) this.#begin(body,narrow,calm);
      return;
    }
    const [m] = this.members, {rises,weight,dives,goes} = leaping, {high,steep,rolls} = m.style, t = this.#age += step;
    m.beat += (t<rises ? 4.5 : 2)*step;
    const upward = Math.sqrt(2*weight*(high+back)), flight = 2*upward/weight;
    const since = t-rises, after = since-flight;
    if (since<0) {
      // Quicker and quicker, and at the speed of the leap as it gets there.
      m.depth = curve(t,rises,[leaping.from,-3],[back,-upward]);
      m.pitch = near(m.pitch,steep,step,.5);
    } else if (after<0) {
      m.depth = back-upward*since+.5*weight*since*since;
      const over = since/flight;
      m.pitch = steep*(1-1.12*smooth(.3,1,over));
      m.roll = m.side*rolls*smooth(.15,.95,over);
    } else {
      const u = clamp(after/goes,0,1);
      m.depth = back+dives*(1-Math.exp(-upward*after/dives));
      m.pitch = near(m.pitch,-.5*(1-u),step,.6);
      m.roll = near(m.roll,0,step,.8);
      m.yaw += clamp(turned(this.#way+.5*m.side-m.yaw),-.9*step,.9*step);
    }
    this.#high = m.style!==gently && t>.55 && after<-.35;
    // The mirror starts to buckle just before the nose comes through. Keep it open even when the tail clears the water.
    const nose = leaping.nose*m.scale*Math.sin(m.pitch)-m.depth;
    m.breach = m.style===gently ? 0 : smooth(-2,1,Math.max(nose,back-m.depth))*smooth(.55,0,after);
    this.crossing = this.#across(m);
    // Both sets of waves stay where they started, even as the whale swims away.
    if (m.breach && !m.swell) {
      const ahead = leaping.nose*m.scale*Math.cos(m.pitch);
      m.swell = {x:m.x+ahead*Math.sin(m.yaw),z:m.z-ahead*Math.cos(m.yaw),age:0};
    }
    if (m.swell) m.swell.age += step;
    if (m.crash) m.crash.age += step;
    // Let the top of the lens clear the water as the whale comes up, then let the splash cover it again.
    const watching = smooth(1.12,.52,Math.abs(turned(body.yaw-this.#way)));
    const emerging = m.up ? 1 : smooth(-6.4,-1,nose);
    m.surface = m.style===gently || calm ? 0 : watching*emerging*smooth(1.24,.22,after);
    m.landing = m.style!==gently && after>-.85 && after<1.3;
    if (!m.up && this.crossing && m.style!==gently) {
      m.up = true;
      on('breach',m);
    }
    if (!m.out && since>0) {
      m.out = true;
      on('breath',m);
    }
    if (!m.back && after>0) {
      m.back = true;
      if (m.style!==gently) {
        m.crash = {x:m.x,z:m.z,age:0};
        on('splash',m);
        this.#wave = {x:m.x,z:m.z,age:0,since:0,strong:null,side:0,over:false};
      }
    }
    const speed = after<0 ? leaping.across : near(m.speed,leaping.offs,step,.8);
    m.speed = speed;
    if (after<0) {
      const more = clamp(body.speed-m.paced,-leaping.follows,leaping.follows)*step;
      m.x += Math.sin(this.#way)*more;
      m.z -= Math.cos(this.#way)*more;
    }
    m.x += Math.sin(m.yaw)*speed*step;
    m.z -= Math.cos(m.yaw)*speed*step;
    m.distance = from(body,m).away;
    m.hurry ||= m.distance<leaping.least;
    m.shown = clamp(m.shown+step*(m.hurry && after>0 ? -1.2 : after>goes-1.4 ? -.72 : 1.2),0,1);
    m.clear = smooth(0,1,m.shown);
    if (after>0 && !m.shown) {
      this.members = [];
      this.crossing = null;
      this.#due = this.#clock+(this.#soon ? 6 : between(leaping.again,this.#random()));
    }
  }

  // Where the line from its tail to its nose goes through the surface, or null.
  #across(m) {
    const long = leaping.nose*m.scale, rise = Math.sin(m.pitch), along = Math.abs(rise)>.02 ? m.depth/rise : Infinity;
    return Math.abs(along)<=long ? {x:m.x+Math.sin(m.yaw)*Math.cos(m.pitch)*along,z:m.z-Math.cos(m.yaw)*Math.cos(m.pitch)*along,yaw:m.yaw} : null;
  }

  // The wave spreads out, and then moves the turtle about. It never pushes it down on its way up, and steering works as usual.
  #toss(body,{up,low,breathing,calm},on) {
    const w = this.#wave, k = wave, dx = body.x-w.x, dz = body.z-w.z, away = Math.hypot(dx,dz) || 1;
    const share = calm ? 0 : low ? k.low : 1; // How much of the wave is left.
    w.age += step;
    if (w.strong===null) {
      const reached = k.from+k.speed*w.age;
      if (reached<Math.hypot(away,body.depth)) {
        if (reached>k.strong[1]) this.#wave = null;
        return;
      }
      w.less = share;
      w.strong = smooth(k.strong[1],k.strong[0],away);
      // It rolls the turtle away from where the whale landed.
      w.side = from(body,{...w,depth:0}).side<0 ? -1 : 1;
      this.flows = [dx/away,.1,dz/away];
      if (w.strong*share>.15) on('wave',w);
    }
    const t = w.since += step, sunk = breathing ? 0 : smooth(...k.upright,body.depth);
    w.less = near(w.less,share,step,.25);
    const much = w.strong*w.less, push = shove(t)*much, rough = much*smooth(k.rough,.3,t)*smooth(0,k.hits,t);
    const to = {x:body.x+dx/away*k.out*push*step,z:body.z+dz/away*k.out*push*step};
    if (clearOfRock(to,1.15)) Object.assign(body,to);
    let rises = k.lifts*push+.8*rough*uneven(t,2);
    if (rises>0) rises *= smooth(...k.under,body.depth);
    else if (up || low || breathing) rises = 0;
    body.depth = clamp(body.depth-rises*step,0,Math.max(body.depth,deepest(body)));
    body.heading += k.turns*uneven(t,4)*rough*step;
    body.pitch += k.tips*uneven(t,1)*rough*sunk*(1-Math.exp(-8*step));
    this.rush = Math.max(0,push,.5*rough);
    this.#roll(w,much,rough,sunk);
    if (t>2*k.lasts && t>k.rough && Math.abs(this.lean)<.01 && Math.abs(this.#spin)<.02) {
      this.#wave = null;
      this.lean = this.rush = this.#spin = 0;
    }
  }
  #roll(w,much,rough,sunk) {
    const k = wave, was = this.lean, hurry = 1+3*(1-sunk);
    const over = w.over || w.since>k.lasts ? 0 : smooth(...k.over,much)*sunk, push = w.side*k.rolls*over+k.rocks*rough*sunk*uneven(w.since,5);
    // Once it's on its side it goes on over, unless it has to be upright soon.
    const onwards = Math.abs(was)>Math.PI/2 && was*this.#spin>0 && w.less>.6 && sunk>.5;
    this.#spin += (push-(onwards ? -.25 : hurry)*2*k.rights*Math.sin(was/2)-hurry*k.slows*this.#spin)*step;
    this.lean += this.#spin*step;
    if (Math.abs(this.lean)<=Math.PI) return;
    this.lean = turned(this.lean);
    w.over = true;
  }

  // Somewhere ahead that's open and deep all the way along, going across the view.
  #begin(body,narrow,calm) {
    if (Math.abs(body.turn)>.5) return;
    const style = calm ? gently : {...leaping,high:between([low.high,leaping.high],narrow),steep:between([low.steep,leaping.steep],narrow)};
    const {rises,meets,across} = leaping, far = this.#soon ? 0 : this.#random(), lasts = rises+2*Math.sqrt(2*(style.high+back)/leaping.weight);
    const first = this.#random()<.5 ? -1 : 1, here = {...body,yaw:body.heading};
    for (const side of [first,-first]) {
      // It goes from one side to the other, and is in the middle of the screen as it lands.
      const yaw = body.heading+side*1.25, half = across*lasts;
      const middle = place(here,between([between(meets.wide,far),between(meets.upright,far)],narrow)+body.speed*lasts,0), start = {x:middle.x-Math.sin(yaw)*half,z:middle.z+Math.cos(yaw)*half};
      const along = far=>({x:start.x+Math.sin(yaw)*far,z:start.z-Math.cos(yaw)*far});
      const open = [0,8,16,24].every(far=>{ const p = along(far); return sandDepth(-p.z)>=leaping.sand && roomFor(p,leaping.room,16); })
        && [.25,.45,.65,.85,1.4,1.7].every(t=>roomFor({x:body.x+(middle.x-body.x)*t,z:body.z+(middle.z-body.z)*t},3,t>1 ? 14 : body.depth+1));
      if (!open) continue;
      this.leaps++;
      this.#age = 0;
      this.#way = body.heading;
      this.members = [{...start,depth:leaping.from,yaw,pitch:style.steep*.7,roll:0,side,style,speed:across,paced:body.speed,beat:0,scale:leaping.scale,shown:0,clear:0,distance:Infinity}];
      return;
    }
  }
}
