import { hand } from './divers.js';
import { drawn, Staying } from '../life/alongside.js';
import { inView } from '../life/encounters.js';
import { randomSource } from '../sea/outcrops.js';
import { between, turned } from '../sea/sand.js';
import { clamp, deepest, from, near, place, roomFor, sandDepth, smooth, step } from '../turtle/swim.js';

// A meeting with two friendly divers. One holds out an open hand and keeps still, and the
// other waves. The player chooses whether to swim up to the hand. No diver ever reaches for
// the turtle, holds it or follows it. Every value that sets when they come and how it goes
// is here. Distances are in metres and times in seconds.
export const meeting = {
  first:[40,65], // The first chance is this far into a dive, picked at random.
  soon:3, // The same when trying it.
  retry:.5, // The wait to look again when something else is going on, or there's no room.
  missed:4, // The wait after a pair that the turtle turned away from before they noticed it.
  lost:.5, // They're off any screen once this share of the way to them, or less, is straight ahead.
  air:[46,36], // The least oxygen for them to set out, and to notice the turtle. A whole meeting takes about 20.
  away:47, // They come out of the haze from this far ahead,
  aside:1.65, // and stop about this far to one side of the turtle's way. A turtle that swims straight on misses the hand.
  across:1.1, // They swim across its way at this angle, in radians,
  stops:.42, // and go this much further across it as they stop.
  apart:2.65, // From one of them to the other, so one stops on either side of its way,
  behind:4.3, // with the second further off, or an upright phone would only show one.
  depth:[4,17],
  room:11, // Open water round the place they meet,
  onward:[14,26], // and this far on, for swimming together.
  sand:5, // The least depth of water under them.
  speed:.75,
  notice:5.2, // They notice the turtle when it's this many seconds away,
  near:[17,25], // but never nearer or further than this.
  waits:18, // They wait this long for the turtle to make up its mind.
  gone:1.4, // It has said no once it has been going away for this long.
  touch:.95, // The turtle nuzzles the hand once its nose is this close,
  leaves:2.6, // and stops once it's this far away.
  nuzzle:4.8,
  together:6.2,
  goodbye:3.6,
  range:46 // Out of sight.
};
// How the turtle slows down for them. It only happens while it's facing the hand, and turning
// away gives it all its speed back. Nothing here changes how fast it climbs.
export const slowing = {
  from:7, // This far from the hand it starts,
  draws:4, // and from here the turtle is drawn in to it.
  pace:1.7, // and comes down to this many metres a second.
  facing:.75, // Radians to either side of the hand that count as facing it.
  close:1.5, // For each metre left between its nose and the hand, the most metres a second.
  beside:2.1, // Its speed while they swim together.
  back:.8, // How gently its speed comes back. Smaller is quicker.
  goodbye:13, // The same as it leaves them behind,
  urgent:.12 // and when it needs air.
};
const neck = [.3,1]; // How far its head turns as it waves, in radians. It always turns a little, so it's clear who the wave is for.
// Which way the turtle's head turns to someone it's waving to with one flipper. It follows them,
// but never turns away from the side it's waving on, even once they're right behind it.
export function gazeAt(body,friend,flipper) {
  const off = flipper*turned(angle(body,friend)-body.heading);
  return flipper*clamp(off<-Math.PI/2 ? Math.PI : off,...neck);
}
export const nose = .92; // From the middle of the turtle to its nose.
// They swim together this far to either side of the turtle's way.
const beside = 1.5;
// The funny one is first, then they take turns. Both say how to answer, because there's no
// button. "The hand" stays on one line on a small screen.
export const questions = ['Humans are weird.\nWant to touch?\nSwim to the\u00a0hand!','Are these friendly humans?\nSwim to the\u00a0hand\nif you think so'];

const angle = (from,to)=>Math.atan2(to.x-from.x,from.z-to.z);

// The bearing nearest to `yaw` with room to swim out of sight.
function clearWay(p,yaw) {
  for (const turn of [0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,3.1]) {
    if ([4,10,16,22,28,34,40].every(far=>{
      const to = place({...p,yaw:yaw+turn},far,0);
      return sandDepth(-to.z)>p.depth+1.5 && roomFor(to,2,p.depth+.5);
    })) return yaw+turn;
  }
  return yaw;
}

export class Meeting {
  // '' for nobody about, then 'coming', 'greeting', 'nuzzling', 'together', 'goodbye' and
  // 'leaving'. A meeting that never starts goes from 'coming' to 'leaving'.
  state = '';
  people = [];
  age = 0; // How long this state has lasted.
  met = false; // Whether the turtle has nuzzled the hand.
  words = '';
  nuzzle = 0; // How far the turtle leans in to the hand, from 0 to 1,
  lean = [0,0,0]; // how far that moves its body, east, up and south,
  toward = 0; // and which way its head turns, in radians to the right.
  side = 1; // The side of it that the hand is on: 1 is the right and -1 is the left.
  wave = 0; // How far up its flipper is, from 0 to 1,
  flipper = 1; // which one, the same way,
  gaze = 0; // and which way its head turns to whoever it's waving to, in radians to the right.
  close = 0; // How far the camera moves in for a better look, from 0 to 1.
  #random; #clock = 0; #next; #again = 0; #staying = new Staying(); #done = false; #cap = Infinity; #least = Infinity; #apart = 0; #course = 0; #urgent = false; #swam = false; #turn = 0; #friend = null;

  // `soon` brings them early, for trying it. `turn` picks the question.
  constructor(seed=1,soon=false,turn=0) {
    this.#random = randomSource(1+Math.abs(Math.round(seed)*69621%2147483646));
    for (let i=0; i<5; i++) this.#random();
    this.#next = soon ? meeting.soon : between(meeting.first,this.#random());
    this.#turn = turn;
  }

  // From when they notice the turtle to the end of the goodbye.
  get on() { return ['greeting','nuzzling','together','goodbye'].includes(this.state); }
  // While this is true, no animal should come and no race should start.
  get busy() { return this.on || this.state==='coming'; }

  // Where the open hand is, once it's out.
  get hand() {
    const [host] = this.people;
    return host && place(host,hand.ahead,host.hand*hand.side,hand.down);
  }

  // Where each diver will be in so many seconds, so that a dangerous animal keeps away.
  later(time) { return this.people.map(p=>place({...p,yaw:p.to.yaw},p.to.speed*time,0)); }

  // How fast the turtle swims, given how fast it would without them.
  pace(speed) {
    if (this.#cap>speed) this.#cap = Infinity;
    return Math.min(speed,this.#cap);
  }

  // The water near the beach moves them as it does the turtle, so the hand stays where the turtle can reach it.
  drift(east,south) {
    for (const p of this.people) {
      p.x += east;
      p.z += south;
    }
  }

  // Whether it's time for them, and how long until it is, or null once they've been.
  get due() { return !this.state && !this.#done && this.#clock>=this.#next; }
  get wait() { return this.#done ? null : Math.max(0,this.#next-this.#clock); }
  set wait(seconds) {
    this.#done = seconds===null;
    this.#next = this.#clock+(seconds ?? 0);
  }

  // `quiet` is true when nothing else is going on, `turn` when they can look for room, `urgent` when the turtle needs air or is
  // breathing, `air` is how much it has, and `across` and `down` are what the player steers. Call this on every step of a dive.
  advance(body,{quiet,turn=true,urgent,air,across=0,down=0}) {
    this.#clock += step;
    this.age += step;
    this.#urgent = urgent;
    if (urgent && this.busy) this.#go('leaving');
    if (!this.state) {
      if (this.due && turn && quiet && !urgent && air>=meeting.air[0] && this.#clock>=this.#again) {
        this.#again = this.#clock+meeting.retry;
        this.#begin(body);
      }
      return this.#settle(body);
    }
    // Steering on beside them is fine. A hard turn or a climb means that the player would rather go.
    if (this.#joined(body) && this.#staying.leaves(across,down)) this.#go('goodbye');
    if (this.state==='coming') this.#coming(body,quiet && air>=meeting.air[1]);
    else if (this.state==='greeting') this.#greeting(body);
    else if (this.state==='nuzzling') this.#nuzzling(body);
    else if (this.state==='together') this.#together(body);
    else if (this.state==='goodbye' && this.age>=meeting.goodbye) this.#go('leaving');
    else if (this.state==='leaving' && this.people.every(p=>Math.hypot(p.x-body.x,p.z-body.z)>meeting.range)) {
      this.people = [];
      this.#go('');
    }
    for (const p of this.people) this.#move(p,body);
    this.#settle(body);
  }

  #go(state) {
    this.state = state;
    this.age = 0;
    this.#least = Infinity;
    this.#apart = 0;
    if (state!=='greeting') this.words = '';
    this.#staying.begin();
  }

  // Two divers swimming across the way ahead, where there's room for all of it.
  #begin(body) {
    if (Math.abs(body.turn)>.3 || body.avoid) return false;
    const {heading} = body, depth = clamp(body.depth,...meeting.depth), first = this.#random()<.5 ? -1 : 1;
    const ahead = (far,side=0)=>place({...body,yaw:heading},far,side);
    const spot = ahead(meeting.away-6);
    const open = (p,room)=>sandDepth(-p.z)>=depth+meeting.sand && roomFor(p,room,depth+2);
    if (!open(spot,meeting.room) || ![12,24].every(far=>open(ahead(far),4)) || !meeting.onward.every(far=>open(ahead(meeting.away-6+far),5))) return false;
    // They reach the turtle's way about when it gets close enough for them to notice it.
    const {across,speed} = meeting, closing = Math.max(.5,body.speed-speed*Math.cos(across));
    const time = (meeting.away-clamp(meeting.notice*body.speed,...meeting.near))/closing;
    const side = first*(meeting.aside+meeting.stops+speed*Math.sin(across)*time), yaw = heading-first*across;
    this.people = [0,1].map(i=>({...ahead(meeting.away+i*meeting.behind,side-first*i*meeting.apart),depth:depth+i*.2,y:-depth-i*.2,yaw,pitch:.05,roll:0,own:i,
      speed:meeting.speed,to:{yaw,speed:meeting.speed,pitch:.05,drift:0},drift:0,look:0,wave:0,hold:0,smile:.35,hand:1,kick:1,glow:0,beat:i*2,phase:i*2}));
    this.#go('coming');
    return true;
  }

  #coming(body,ready) {
    const far = p=>Math.hypot(p.x-body.x,p.z-body.z), host = this.people.reduce((a,b)=>far(b)<far(a) ? b : a), away = far(host);
    const seen = inView(body,host.x,host.depth,host.z,meeting.near[1]+1);
    if (ready && seen && away<clamp(meeting.notice*body.speed,...meeting.near)) return this.#greet(body);
    // Once the turtle has turned so far that neither is on the screen, they can try again.
    if (this.people.every(p=>from(body,p).ahead<meeting.lost*far(p))) {
      this.people = [];
      this.#next = this.#clock+meeting.retry;
      return this.#go('');
    }
    if (this.age>4 && (away>meeting.away+6 || from(body,host).ahead<4)) {
      this.#go('leaving');
      this.#next = this.#clock+meeting.missed;
    }
  }

  // They stop and turn to face the turtle. The nearer one holds out the hand on the side that
  // the turtle is coming from, so the diver isn't in the way.
  #greet(body) {
    const away = p=>Math.hypot(p.x-body.x,p.z-body.z);
    this.people.sort((a,b)=>away(a)-away(b));
    this.people.forEach((p,i)=>{
      p.way = p.yaw;
      p.to = {yaw:angle(p,body),speed:0,pitch:.3,drift:0};
      p.hand = from(body,p).side<0 ? -1 : 1;
      p.host = !i;
    });
    this.side = this.people[0].hand;
    this.words = questions[this.#turn%questions.length];
    this.#done = true;
    this.#go('greeting');
  }

  // Whether the turtle is with them, so that it's drawn along: at the hand, or as good as there and facing it, or swimming beside them.
  #joined(body) {
    if (this.state==='greeting') {
      const {far,off} = this.#reach(body);
      return far<slowing.draws && Math.abs(off)<slowing.facing;
    }
    return this.state==='nuzzling' || this.state==='together';
  }
  // What to steer to stay with them, or undefined.
  steer(body,across,down) {
    if (this.#urgent || !this.#joined(body)) return;
    if (this.state==='together') return drawn(body,{yaw:this.#course},across,down);
    return drawn(body,{yaw:body.heading+this.#reach(body).off,lower:this.hand.depth-body.depth},across,down);
  }

  // How far its nose is from the hand: east, up and south, and in all.
  #reach(body) {
    const {x,z,depth} = this.hand, tip = place({...body,yaw:body.heading},nose,0), lean = [x-tip.x,body.depth-depth,z-tip.z];
    return {lean, away:Math.hypot(...lean), off:turned(angle(body,this.hand)-body.heading), far:Math.hypot(x-body.x,z-body.z,depth-body.depth)};
  }

  #greeting(body) {
    const {away,far} = this.#reach(body);
    if (away<meeting.touch && this.age>1) {
      this.met = true;
      return this.#go('nuzzling');
    }
    this.#apart = far>this.#least+.02 ? this.#apart+step : 0;
    if (!this.#apart) this.#least = Math.min(this.#least,far);
    if (this.#apart>meeting.gone || this.age>meeting.waits) this.#go('goodbye');
  }

  #nuzzling(body) {
    if (this.#reach(body).away>meeting.leaves) return this.#go('goodbye');
    if (this.age<meeting.nuzzle) return;
    this.#course = body.heading;
    const depth = body.depth+2;
    if (![6,12,18,24].every(far=>roomFor(place({...body,yaw:body.heading},far,0),3.5,Math.min(depth,deepest(body))))) return this.#go('goodbye');
    for (const p of this.people) {
      const {side} = from(body,p), way = Math.sign(side) || p.hand;
      p.side = way;
      // They swim half on their sides, turned towards the turtle, so they can look back at it.
      p.to = {yaw:this.#course-way*.6,speed:slowing.beside+.1,pitch:.05,drift:way*Math.max(0,beside-Math.abs(side))};
      p.turns = way; // Away from the turtle, so nobody's fins sweep past its face.
    }
    this.#swam = true;
    this.#go('together');
  }

  // They swim the same way as the turtle was going, and don't turn to stay with it.
  #together(body) {
    // They get tired before it's over, and start to fall behind.
    const tired = smooth(meeting.together*.55,meeting.together,this.age);
    for (const p of this.people) p.to.speed = slowing.beside+.1-.75*tired;
    if (Math.abs(turned(body.heading-this.#course))>slowing.facing || this.people.every(p=>Math.abs(p.depth-body.depth)>3) || this.age>=meeting.together) this.#go('goodbye');
  }

  #move(p,body) {
    const {state} = this;
    if (state==='goodbye') p.to = {...p.to,yaw:angle(p,body),speed:this.#swam ? 1.3*smooth(2.6,.4,this.age) : 0,pitch:.2,drift:0};
    if (state==='leaving' && !p.leaving) {
      // Off to the side, and never after the turtle.
      const away = this.met ? body.heading+(p.side ?? p.hand)*1.5 : p.yaw+(p.host===undefined ? 0 : p.hand*1.2);
      p.leaving = true;
      p.to = {yaw:clearWay(p,away),speed:meeting.speed,pitch:.05,drift:0};
    }
    p.speed = near(p.speed,p.to.speed,step,.7);
    p.pitch = near(p.pitch,p.to.pitch,step,.5);
    let turn = turned(p.to.yaw-p.yaw);
    if (p.turns && Math.abs(turn)>2) turn = p.turns*Math.abs(turn);
    else p.turns = 0;
    p.spin = near(p.spin ?? 0,clamp(2*turn,-1.7,1.7),step,.25);
    p.yaw += p.spin*step;
    // They glide on the way they were going as they turn to face the turtle, never towards it.
    // While they swim together they start moving before they've turned right round.
    const way = state==='together' || state==='goodbye' && this.#swam ? this.#course : state==='leaving' ? p.yaw : p.way ?? p.yaw, far = p.speed*step;
    const slide = clamp(p.to.drift,-.9*step,.9*step)*smooth(0,.6,this.age);
    p.to.drift -= slide;
    p.x += Math.sin(way)*far+Math.cos(way)*slide;
    p.z += -Math.cos(way)*far+Math.sin(way)*slide;
    const wants = {coming:[0,0,0,.35], greeting:[1,p.host ? 0 : 1,p.host ? 1 : 0,1], nuzzling:[1,0,p.host ? 1 : 0,1], together:[1,0,0,1],
      goodbye:[1,1,0,1], leaving:[0,0,0,.6]}[state] ?? [0,0,0,.35];
    ['look','wave','hold','smile'].forEach((name,i)=>{ p[name] = near(p[name],wants[i],step,.32); });
    // The open hand glows until the turtle has made up its mind.
    p.glow = near(p.glow,Number(state==='greeting' && p.host),step,this.#urgent ? .12 : .32);
    p.kick = near(p.kick,.25+.9*clamp(p.speed/slowing.beside,0,1),step,.5);
    p.beat += step*(1.7+1.9*p.speed);
    p.y = -p.depth;
    p.phase = p.beat;
  }

  // The turtle waves to whoever the player can see best: the nearest diver on the screen, or
  // the nearest one if neither is. By then they may be on either side of it.
  #choose(body) {
    const far = p=>from(body,p).away, best = list=>list.reduce((a,b)=>far(b)<far(a) ? b : a);
    const seen = this.people.filter(p=>inView(body,p.x,p.depth,p.z)), about = this.people.filter(p=>from(body,p,body.yaw).ahead>meeting.lost*far(p));
    this.#friend = best(seen.length ? seen : about.length ? about : this.people);
    // The screen faces the way the turtle's yaw does, which is a little behind its heading.
    this.flipper = from(body,this.#friend,body.yaw).side<0 ? -1 : 1;
    this.gaze = this.#look(body);
  }

  #look(body) { return gazeAt(body,this.#friend,this.flipper); }

  // Everything about the turtle that eases in and out, whatever has just happened.
  #settle(body) {
    const {state} = this, touching = state==='nuzzling';
    this.nuzzle = near(this.nuzzle,Number(touching),step,touching ? .45 : this.#urgent ? .12 : .3);
    if (this.nuzzle<.001) this.nuzzle = 0;
    if (touching) {
      const {lean,away,off} = this.#reach(body), most = Math.min(1,.8/(away || 1));
      this.lean = this.lean.map((n,i)=>near(n,lean[i]*most,step,.2));
      this.toward = near(this.toward,clamp(off,-.6,.6),step,.2);
    }
    if (state==='goodbye' && !this.#friend) this.#choose(body);
    if (this.#friend) this.gaze = near(this.gaze,this.#look(body),step,.25);
    const waving = state==='goodbye' && this.age<meeting.goodbye-.7;
    this.wave = near(this.wave,Number(waving),step,this.#urgent ? .12 : .28);
    if (this.wave<.001) this.wave = 0;
    const looking = ['greeting','nuzzling','together'].includes(state);
    this.close = near(this.close,looking ? smooth(9,3,this.people.length ? Math.hypot(this.people[0].x-body.x,this.people[0].z-body.z) : 99) : 0,step,this.#urgent ? .25 : .9);
    this.#slow(body);
  }

  #slow(body) {
    let cap = Infinity;
    if (['greeting','nuzzling'].includes(this.state)) {
      const {away,off,far} = this.#reach(body);
      // It stops with its nose at the hand.
      if (Math.abs(off)<slowing.facing && far<slowing.from) {
        const left = Math.max(0,far-nose);
        cap = Math.max(away<meeting.touch*1.4 || this.state==='nuzzling' ? 0 : slowing.pace,slowing.close*left);
      }
    } else if (this.state==='together') cap = slowing.beside*smooth(0,1.8,this.age);
    if (cap<Infinity) {
      const now = Math.min(this.#cap,body.speed);
      this.#cap = near(now,cap,step,cap<now ? .3 : .15);
    } else if (this.#cap<Infinity) {
      // In the goodbye it draws away slowly, unless the player has turned away.
      const slowly = this.state==='goodbye' && this.#swam && Math.abs(turned(body.heading-this.#course))<slowing.facing;
      this.#cap = near(this.#cap,7,step,this.#urgent ? slowing.urgent : slowly ? slowing.goodbye : slowing.back);
      if (this.#cap>6.5) this.#cap = Infinity;
    }
  }
}
