import { spheres } from './encounters.js';
import { randomSource } from '../sea/outcrops.js';
import { stayFor } from '../screen/reading.js';
import { turned } from '../sea/sand.js';
import { bottom, clamp, from, near, place, rocksAround, roomFor, sandDepth, smooth, step } from '../turtle/swim.js';
import { rate } from './whale.js';

// The parade for finding 50 things. A family of humpbacks comes up from behind on both sides of the turtle, a pod of dolphins races in
// and other turtles join them. They all swim along with the turtle wherever it goes, and then go off ahead. pod.js and turtles.js move
// the dolphins and the turtles, and this moves the whales. Distances are in metres and times in seconds.
export const parading = {
  air:58, // The least oxygen to start with. A whole one takes up to 43.
  lasts:30, // How long they all swim together.
  counts:15, // After this long together the player has had it. One that's cut short before that comes again,
  again:12, // but not for this long.
  gathers:[5,13], // The least and the most time for them all to arrive.
  bye:6, // The turtles start to wave goodbye this long before the end.
  retry:.5, // The wait to look for room again.
  holds:45, // Nothing else starts for this long while one is due, so that the sea can clear for it.
  lost:8, // With no room for this long, the player is told where to go.
  room:7, onward:[0,12,24,36], sand:12, // It needs this much open water round the turtle's way, this far on, over sand at least this deep.
  behind:-25, // Where the whales start, which is behind the camera.
  faster:5.5, // How much faster than the turtle they can swim.
  turns:.5, // The most they turn, in radians a second.
  gone:[92,78] // They're lost in the haze between these.
};
// What's said as one starts, one after another, and when there's no room. `again` is for one that the player asked for in the book.
// `follow` waits until they're all beside the turtle, so that there's someone to follow it.
export const words = {
  first:{start:['You found 50 things and\nwon the golden shell!','Let’s celebrate!\nDon’t swim away.'],deeper:'You won the golden shell!\nSwim to deep water to celebrate!'},
  again:{start:['Let’s celebrate again!\nDon’t swim away.'],deeper:'Swim to deep water\nto celebrate again!'},
  follow:'Turn gently, dive or swim up.\nSee if they follow you!'
};
const tells = stayFor([words.first.deeper,words.again.deeper],7); // Where to go stays up for this long.
const pause = .5; // Seconds more than it takes to read each one.
// Where each whale swims: ahead, to the right and further down. The big ones are far enough out for the dolphins to fit between them.
const family = [{seat:[17,9.5,1.4],size:1},{seat:[24,1.4,-.6],size:.42},{seat:[20,-10,2.4],size:.93}];
const calf = 1;
// When each of the big ones waves a flipper, and when the calf rolls right over.
const waves = [[1,0],[8.5,2],[16,0],[23,2]], waving = 6, rolls = [5,14,22], rolling = 3;

export class Parade {
  // '' for none, then 'coming', 'together' and 'leaving'.
  state = '';
  whales = []; // Like the members of faraway.js.
  age = 0; // How long this state has lasted.
  seen = false; // Whether the last one went on for long enough to count.
  words = '';
  show = 0; // From 0 to 1 while it's on, for the view.
  singing = {loud:0,side:0};
  waiting = false; // Whether it's due, and everything else should wait for it.
  #random; #clock = 0; #look = 0; #rest = 0; #held = 0; #lost = 0; #told = 0; #yaw = 0; #rocks = []; #check = 0; #lines = []; #said = 0;

  constructor(seed=1) {
    this.#random = randomSource(1+Math.abs(Math.round(seed)*39373%2147483646));
    for (let i=0; i<5; i++) this.#random();
  }

  get busy() { return this.state==='coming' || this.state==='together'; }

  // `due` is whether the player should have one, `quiet` is true when nothing else is going on, `urgent` when the turtle needs air,
  // `air` is how much it has and `again` is whether the player asked for it. `few`, `narrow` and `calm` are as they are for the Pod. `on` hears about the start of one, and when it
  // has been long enough to count. Call this on every step of a dive.
  advance(body,pod,mates,{due,again=false,quiet,urgent=false,air=90,few=false,narrow=0,calm=false},on=()=>{}) {
    this.#clock += step;
    this.age += step;
    const ready = due && !this.state && !urgent && air>=parading.air && this.#clock>=this.#rest;
    if (ready) this.#held += step;
    this.waiting = ready && this.#held<parading.holds;
    if (!ready || !quiet) this.words = this.busy ? this.words : '';
    else if (this.#clock>=this.#look) this.#seek(body,pod,mates,few,again ? words.again : words.first,on);
    if (this.busy && (urgent || this.age>1 && !pod.busy)) this.#leave(body,pod,mates);
    if (this.state==='coming') {
      const [least,most] = parading.gathers, arrived = this.whales.every(m=>from(body,m).ahead>m.seat[0]-8);
      if (this.age>most || this.age>least && arrived && pod.state==='playing') {
        this.#go('together');
        this.#lines.push(words.follow);
      }
    } else if (this.state==='together') {
      if (!this.seen && this.age>=parading.counts) {
        this.seen = true;
        on('seen');
      }
      if (this.age>=parading.lasts-parading.bye) mates.part();
      if (this.age>=parading.lasts) this.#leave(body,pod,mates);
    }
    if (this.busy) this.#speak();
    // There may have been no room for the turtles at first.
    if (this.busy && !mates.state && this.age<parading.gathers[1] && this.#clock>=this.#look) {
      this.#look = this.#clock+parading.retry;
      mates.call(body,few);
    }
    pod.company = this.busy ? mates.members : [];
    this.show = near(this.show,Number(this.busy),step,1.2);
    this.#yaw = near(this.#yaw,this.#yaw+turned(body.heading-this.#yaw),step,1.4);
    if (this.whales.length && (this.#check -= step)<=0) {
      this.#check = .4;
      this.#rocks = rocksAround(body,55);
    }
    for (const m of this.whales) this.#move(m,body,narrow,calm);
    if (this.state==='leaving') {
      this.whales = this.whales.filter(m=>m.clear>0);
      if (!this.whales.length) this.#go('');
    }
    this.#sing(body);
  }

  #go(state) {
    this.state = state;
    this.age = 0;
  }

  #speak() {
    const [now] = this.#lines;
    if (now && (this.#said += step)>stayFor(now,0,pause)) {
      this.#lines.shift();
      this.#said = 0;
    }
    this.words = this.#lines[0] ?? '';
  }

  #seek(body,pod,mates,few,says,on) {
    this.#look = this.#clock+parading.retry;
    if (!pod.state && !mates.state && this.#open(body) && pod.call(body,few)) {
      mates.call(body,few);
      this.#begin(body);
      this.#lines = [...says.start];
      this.#said = 0;
      return on('start');
    }
    this.#lost += parading.retry;
    this.words = this.#lost>parading.lost && (this.#told += parading.retry)<tells ? says.deeper : '';
  }
  #open(body) {
    const here = {...body,yaw:body.heading};
    return parading.onward.every(far=>{
      const p = place(here,far,0);
      return sandDepth(-p.z)>=Math.max(parading.sand,p.depth+3) && roomFor(p,parading.room,p.depth+1);
    });
  }

  #begin(body) {
    const random = this.#random, here = {...body,yaw:body.heading}, way = random()<.5 ? -1 : 1;
    this.#yaw = body.heading;
    this.#held = this.#lost = this.#told = this.#check = 0;
    this.seen = false;
    this.whales = family.map(({seat:[ahead,side,down],size},i)=>{
      const start = [parading.behind-2*i,way*(i===calf ? 6 : 1.25*side),down+2], p = place(here,...start), phase = 6.28*random();
      return {x:p.x,z:p.z,depth:Math.max(3,p.depth),yaw:body.heading,pitch:0,roll:0,scale:size,clear:0,beat:phase,phase,own:i,moved:true,distance:Infinity,visible:false,
        seat:[ahead,way*side,down],at:start,speed:body.speed,spin:0,sink:0,drift:6.28*random()};
    });
    this.#go('coming');
  }

  #leave(body,pod,mates) {
    pod.part(body);
    mates.part(body);
    for (const m of this.whales) m.exit = body.heading+Math.sign(m.own===calf ? this.whales[0].seat[1] : m.seat[1])*(m.own===calf ? .16 : .3);
    this.words = '';
    this.#rest = this.#clock+parading.again;
    this.#go('leaving');
  }

  #move(m,body,narrow,calm) {
    const {seat,scale} = m, leaving = this.state==='leaving', top = body.speed+parading.faster, here = from(body,m);
    let vx, vz, level;
    if (leaving) {
      vx = Math.sin(m.exit)*top;
      vz = -Math.cos(m.exit)*top;
      level = m.depth+1.5;
    } else {
      const goal = [seat[0]+1.2*Math.sin(.3*this.#clock+m.drift),seat[1]*(1-.2*narrow),seat[2]+.5*Math.sin(.42*this.#clock+m.drift)];
      m.at = m.at.map((n,k)=>near(n,goal[k],step,2.4));
      const spot = place({...body,yaw:this.#yaw},...m.at);
      vx = Math.sin(body.heading)*body.speed+.5*(spot.x-m.x);
      vz = -Math.cos(body.heading)*body.speed+.5*(spot.z-m.z);
      level = spot.depth;
    }
    // Under the turtle and not into it.
    const beside = smooth(8.5*scale,5.5*scale,Math.abs(here.side))*smooth(-12*scale-2,-9*scale-1,here.ahead)*smooth(12*scale+3,9*scale+2,here.ahead);
    level += Math.max(0,body.depth+5.2*scale+1.4-level)*beside;
    for (const rock of this.#rocks) {
      const dx = m.x+1.5*Math.sin(m.yaw)*m.speed-rock.x, dz = m.z-1.5*Math.cos(m.yaw)*m.speed-rock.z, d = Math.hypot(dx,dz) || 1, close = rock.radius+6.5*scale+1-d;
      if (close<=0) continue;
      vx += dx/d*close*1.6;
      vz += dz/d*close*1.6;
    }
    // It only ever swims the way it's facing, and something this big turns slowly.
    const spin = clamp(1.3*turned(Math.atan2(vx,-vz)-m.yaw),-parading.turns,parading.turns);
    m.spin = near(m.spin,spin,step,.45);
    m.yaw += m.spin*step;
    const sin = Math.sin(m.yaw), cos = Math.cos(m.yaw);
    m.speed = near(m.speed,clamp(vx*sin-vz*cos,1,top),step,.7);
    m.x += sin*m.speed*step;
    m.z -= cos*m.speed*step;
    let east = 0, south = 0;
    for (const rock of this.#rocks) {
      const dx = m.x-rock.x, dz = m.z-rock.z, d = Math.hypot(dx,dz) || 1, inside = rock.radius+2.6*scale-d;
      if (inside<=0) continue;
      east += dx/d*inside;
      south += dz/d*inside;
    }
    const out = Math.min(1,5*step/(Math.hypot(east,south) || 1));
    m.x += east*out;
    m.z += south*out;
    // Look a little way on, because a reef takes a moment to rise over.
    const floor = Math.min(...[0,.8,1.6].map(t=>bottom(m.x+t*sin*m.speed,m.z-t*cos*m.speed)))-3*scale;
    level = Math.min(Math.max(level,2.2*scale+.8),Math.max(1.5,floor));
    m.sink = near(m.sink,clamp(.8*(level-m.depth),-.35*m.speed-.4,.35*m.speed+.4),step,.5);
    m.depth += m.sink*step;
    m.pitch = near(m.pitch,Math.atan2(-m.sink,Math.max(2,m.speed)),step,.4);
    const quick = clamp(.7+.22*m.speed,1,2.3)*(m.own===calf ? 1.5 : 1);
    m.beat += quick*rate*step;
    this.#perform(m,here,calm);
    m.clear = smooth(...parading.gone,here.away)*(m.shown = Math.min(1,(m.shown ?? 0)+step));
    this.#touch(m,body,here);
    // One that has been left behind the camera can go.
    if (leaving && here.ahead<-22) m.clear = 0;
  }

  // The big ones wave with the flipper on the turtle's side, one at a time, and the calf rolls over.
  #perform(m,here,calm) {
    const together = this.state==='together', t = this.age, bank = clamp(-.45*m.spin,-.25,.25);
    let roll = 0;
    m.face = undefined;
    if (together && m.own===calf) {
      const at = rolls.find(at=>t>=at && t<at+rolling);
      if (at!==undefined) roll = calm ? .35*smooth(0,.8,t-at)*smooth(rolling,rolling-.8,t-at) : 2*Math.PI*smooth(0,rolling,t-at);
    } else if (together) {
      const wave = waves.find(([at,own])=>own===m.own && t>=at && t<at+waving);
      if (wave) {
        const since = t-wave[0], much = smooth(0,1.1,since)*smooth(waving,waving-1.1,since), hand = -Math.sign(here.side) || 1;
        m.face = {turn:.8*hand*much,blink:smooth(1.4,1.6,since)*smooth(2,1.8,since),gape:0,wave:hand*much,wag:.3*much*Math.sin(2*Math.PI*since/1.5)};
      }
    }
    m.bank = near(m.bank ?? 0,bank,step,.6);
    m.roll = m.bank+roll;
  }

  // How far its skin is from the turtle, as in faraway.js.
  #touch(m,body,here) {
    m.distance = here.away-7*m.scale;
    m.visible = here.away<34 && here.ahead>-7;
    if (here.away>=7*m.scale+14) return;
    m.distance = Infinity;
    spheres('whale',m,(x,depth,z,radius)=>{ m.distance = Math.min(m.distance,Math.hypot(x-body.x,z-body.z,depth-body.depth)-radius); });
  }

  #sing(body) {
    const {singing} = this, [m] = this.whales, wanted = m && this.busy ? .8 : 0;
    singing.loud = near(singing.loud,wanted,step,wanted ? 1.5 : 3);
    if (m) {
      const {side,away} = from(body,m);
      singing.side = side/Math.max(1,away);
    }
  }
}
