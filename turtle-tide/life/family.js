import { near } from '../sea/sand.js';
import { clamp, from, place, smooth } from '../turtle/swim.js';

// How the calf and the third whale of a humpback family meet the turtle. The mother's meeting is in face.js, which runs all three and lets
// only one go on at a time. Every value for these two is here. Times are in seconds from when the whale notices the turtle, and
// distances in metres, for a grown whale if they're multiplied by its `scale`.
export const plans = {
  // It comes out from its mother's side to look, rolls right over with its pale belly towards the turtle, and goes back to her.
  calf:{
    reach:.7, // It notices a turtle this many times as near as its mother does, which is further than its size would have it,
    behind:12, inside:4, // and from this far behind. Until it's this close behind, one that's nearly behind its mother will do, if it's on the calf's side of her.
    aside:3.5, // The turtle is led out to at least this far from its middle, clear of its flippers as it rolls,
    apart:3.5, // and it comes this near.
    out:4.4, low:2.5, high:2.2, // The furthest it goes from its place: away from its mother, down and up.
    looks:[.2,1.1,2.4,3.1], turns:.3, // It turns its head and its body to the turtle.
    blink:[1.3,1.65,2],
    rolls:[[2.8,4.7],[6.7,8.9]], shows:1.75, // It rolls this far, in radians, stops there, and then goes the rest of the way round.
    waves:[3.9,4.6,6.6,7.3], lift:.3, wag:.3, every:1.1, // Its upper flipper waves while its belly shows.
    answer:[4.8,7.3], // The turtle waves back.
    counts:8.6, lasts:9.2,
    rests:40, // The next turtle on its side of the family sees its mother instead, until this long after a whole meeting.
    calm:.35 // With reduced motion it only leans over this far, in radians.
  },
  // It sinks until the turtle can see down on to its head, sings, and blows rings of bubbles that open out round the turtle. Humpbacks
  // have been filmed blowing rings like these beside boats and swimmers.
  escort:{
    reach:.93, aside:4.2, apart:0,
    sinks:3.4, down:[.4,3.8], back:[8.6,11.6],
    rings:[3.2,4.7,6.2],
    sings:[.3,10.3],
    counts:11.6, lasts:12,
    calm:.5 // The share of the sinking with reduced motion, and there's only one ring.
  }
};
// How the turtle is led beside one of them: from where, and how far out from there. For the calf it's from its mother's line, so a turtle
// that comes up between the two goes out behind the calf and never in towards her.
export function leading(m) {
  const {aside} = plans[m.role], out = m.role==='calf' ? spot(m)[1] : 0;
  return {from:place({...m,yaw:wayOf(m)},0,-out),aside:aside+Math.abs(out)};
}
// Which way a whale of the family is going, whatever it's doing with its body.
export const wayOf = m=>m.way ?? m.yaw;
// The side of its mother that the calf is on.
export const sideOf = m=>Math.sign(m.side*(m.over ?? 1));

// Whether one of these two would meet a turtle there. A turtle between the calf and its mother meets the mother, and so does one that's
// already past the third whale's eye on its way to her.
export function meets(m,body) {
  const {ahead,side} = from(m,body,wayOf(m));
  if (m.role!=='calf') return ahead<4*m.scale;
  return Math.abs(m.over)>.95 && !m.moved.busy && side*sideOf(m)>(ahead<-plans.calf.inside ? 1-Math.abs(m.side) : -.5);
}

const during = ([start,full,ends,over],t)=>smooth(start,full,t)*(1-smooth(ends,over,t));

// What it does with its face and flippers `t` seconds in. `hand` is the side that the turtle is on, and `amount` goes down to 0 as it ends.
export function faceAt(m,t,hand,amount,still) {
  if (m.role!=='calf') return {turn:0,blink:0,gape:0,wave:0,wag:0};
  const {looks,blink:[start,shut,end],waves,lift,wag,every} = plans.calf, share = amount*(still ? .65 : 1), up = share*during(waves,t);
  return {turn:amount*hand*during(looks,t),blink:amount*smooth(start,shut,t)*(1-smooth(shut,end,t)),gape:0,
    wave:hand*lift*up,wag:wag*up*Math.sin((t-waves[1])*2*Math.PI/every)};
}

// Where it goes from its place in the family, as `wanted` on each step of its meeting: to the side, up, and turned and rolled in radians.
export function aim(m,body,t,hand,still) {
  const plan = plans[m.role], {moved} = m;
  if (m.role==='calf') {
    const {side,down} = from(m,body,wayOf(m)), out = hand*(side-hand*plan.apart), rolls = plan.rolls.map(r=>smooth(...r,t));
    const turning = still ? plan.calm*(rolls[0]-rolls[1]) : plan.shows*rolls[0]+(2*Math.PI-plan.shows)*rolls[1];
    // It stays higher than its mother's flippers until it's out beyond them.
    const clear = smooth(1.2,2,hand*moved.side);
    moved.wanted = {side:hand*clamp(hand*moved.side+out,0,plan.out),up:clamp(moved.up-down+.95*m.scale,-1-(plan.low-1)*clear,plan.high),
      yaw:hand*plan.turns*during(plan.looks,t),roll:hand*turning};
  } else moved.wanted = {side:0,up:-plan.sinks*(still ? plan.calm : 1)*smooth(...plan.down,t)*(1-smooth(...plan.back,t)),yaw:0,roll:0};
}

export const placed = ()=>({side:0,up:0,yaw:0,roll:0,across:0,rise:0,busy:false});
const pace = {most:2.2, eases:1, starts:.45, crosses:.3, over:1.7, spins:1.8, gap:[.5,1.6]};
// Move a whale of the family towards where it's wanted for one step. It goes back to its place by itself, however its meeting ended. The
// calf goes over its mother's back to the side that `hand` says, out of the way of the turtle's view of her. It never swims into the turtle.
export function settle(m,body,dt,hand) {
  const {moved} = m, to = moved.wanted ?? {side:0,up:0,yaw:0,roll:Math.abs(moved.roll)>Math.PI ? 2*Math.PI*Math.sign(moved.roll) : 0};
  const {most,eases,starts,spins,gap} = pace, speed = (now,then)=>clamp((then-now)/eases,-most,most), room = smooth(...gap,m.distance);
  moved.across = near(moved.across,speed(moved.side,to.side),dt,starts);
  moved.rise = near(moved.rise,speed(moved.up,to.up),dt,starts);
  const {side,down} = from(m,body,wayOf(m)), ease = (v,off)=>v*off>0 ? room : 1;
  moved.side += moved.across*ease(moved.across,side)*dt;
  moved.up += moved.rise*ease(moved.rise,-down)*dt;
  moved.roll += clamp((to.roll-moved.roll)/.25,-spins,spins)*dt;
  if (!moved.wanted && Math.abs(moved.roll)>2*Math.PI-.02) moved.roll -= 2*Math.PI*Math.sign(moved.roll);
  let turn = to.yaw;
  if (m.role==='calf') {
    const was = m.over;
    if (hand && !moved.wanted) m.hand = hand*Math.sign(m.side);
    m.pass = near(m.pass,clamp(2*(m.hand-m.over),-pace.crosses,pace.crosses),dt,.6);
    m.over = clamp(m.over+m.pass*room*dt,-1,1);
    // It turns a little the way it's swimming.
    turn += clamp(.28*(moved.across+m.side*(m.over-was)/dt),-.45,.45);
  }
  moved.yaw = near(moved.yaw,turn,dt,.5);
  moved.busy = Math.abs(moved.side)>1 || Math.abs(moved.roll)>.1;
  m.roll = moved.roll;
}
// Where it is from the middle of the family: ahead, to the right and up.
export const spot = m=>[m.ahead,m.side*(m.over ?? 1)+m.moved.side,m.up+m.moved.up+(m.role==='calf' ? pace.over*(1-m.over**2) : 0)];

// What has to be in the picture with the turtle: the calf with its flippers out, or the front of the third whale and a ring round the turtle.
const shown = {calf:[[6.8,-.5],[-5.6,0],[.4,4.2],[.4,-4.2]], escort:[[7,-.6],[3.4,.9],[-.5,1.2],[2,-1.9]]};
export const holds = (m,body)=>[...shown[m.role].map(([ahead,up])=>place({...m,yaw:wayOf(m)},ahead*m.scale,0,-up*m.scale)),
  ...m.role==='escort' ? [-1,1].flatMap(way=>[place(body,0,0,1.6*way),place(body,1.75*way,0)]) : []];

// The rings of bubbles. Each comes from the blowholes, opens out as it goes and has the turtle in the middle of it when it gets there. Then it
// rises and breaks up. It keeps up with the whales, as a ring that's blown on the move does, and it only bends its way a little for a turtle
// that swims off.
export const rings = {
  from:[3.5,.62], // Where the blowholes are: ahead and up.
  takes:2.7, most:2.6, // How long it takes to the turtle, and the fastest it goes, past the whale's own speed.
  wide:[.3,1.6,2.3], // How far the bubbles are from its middle at first, round the turtle and at the end.
  rises:.9, breaks:[3.5,5.3], // How fast it rises after that, and when it breaks up.
  many:80, spins:.35,
  cut:.4 // How long it takes to go when the meeting is cut short.
};
const dice = (i,k)=>((i+1)*[.618034,.754878,.569840,.327][k]+.13*k)%1;
export class Rings {
  #all = [];
  get any() { return this.#all.length>0; }

  blow(m) {
    const [ahead,up] = rings.from, at = place({...m,yaw:wayOf(m)},ahead*m.scale,0,-up*m.scale);
    this.#all.push({...at,age:0,left:1,cut:false,v:[0,.6,0],way:undefined});
  }
  cut() { for (const ring of this.#all) ring.cut = true; }
  clear() { this.#all = []; }

  // `yaw` and `speed` are the family's.
  advance(body,yaw,speed,dt) {
    const {takes,most,rises,breaks} = rings;
    for (const r of this.#all) {
      r.age += dt;
      if (r.cut) r.left -= dt/rings.cut;
      const to = [body.x-r.x,r.depth-body.depth,body.z-r.z], far = Math.hypot(...to) || 1, fast = Math.min(most,far/Math.max(.35,takes-r.age));
      r.way ??= to.map(n=>n/far);
      const wanted = r.age<takes ? to.map(n=>n/far*fast) : [0,rises,0];
      r.v = r.v.map((n,k)=>near(n,wanted[k],dt,.25));
      r.x += (r.v[0]+speed*Math.sin(yaw))*dt;
      r.z += (r.v[2]-speed*Math.cos(yaw))*dt;
      r.depth -= r.v[1]*dt;
    }
    this.#all = this.#all.filter(r=>r.age<breaks[1] && r.left>0 && r.depth>0);
  }

  // As effects.js draws them, with `star` 0 for a bubble.
  drawn(body) {
    const {takes,wide,breaks,many,spins} = rings;
    return this.#all.flatMap(r=>{
      const {way:[a,b,c],age,left} = r, flat = Math.hypot(a,c) || 1, across = [c/flat,0,-a/flat], up = [b*across[2],c*across[0]-a*across[2],-b*across[0]];
      const loose = smooth(takes,breaks[1],age), out = wide[0]+(wide[1]-wide[0])*smooth(0,takes,age)+(wide[2]-wide[1])*loose;
      const alpha = left*smooth(0,.35,age)*(1-smooth(...breaks,age));
      return Array.from({length:many},(_,i)=>{
        const [p,q,s,u] = [0,1,2,3].map(k=>dice(i,k)), turn = 2*Math.PI*i/many+spins*age+.12*p, thick = .08+.10*smooth(0,takes,age)+.5*loose;
        const far = out+thick*(2*q-1), along = thick*(2*s-1), cos = Math.cos(turn)*far, sin = Math.sin(turn)*far;
        const [x,y,z] = [0,1,2].map(k=>across[k]*cos+up[k]*sin+[a,b,c][k]*along), at = {x:r.x+x,y:-r.depth+y+.5*loose*p,z:r.z+z};
        const past = smooth(.5,.9,Math.hypot(at.x-body.x,at.y+body.depth,at.z-body.z));
        return {...at,size:(.055+.06*u*u)*(.6+.4*smooth(0,1.5,age)),alpha:at.y<-.05 ? alpha*past : 0,star:0};
      });
    });
  }
}
