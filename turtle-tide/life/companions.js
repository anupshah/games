import { chance } from '../sea/outcrops.js';
import { apart, around, flee, join, steer, wriggle } from './reef-fish.js';
import { between } from '../sea/sand.js';
import { flow } from '../sea/surge.js';
import { bottom, clamp, clearLine, deepest, from, obstacles, roomFor, smooth } from '../turtle/swim.js';

// Small silver fish out in open water. Some swim along beside the turtle for a while.
// Others are a school ahead, going the same way but a little slower, which bursts apart
// as the turtle reaches it. Neither can be caught. Distances are in metres and times
// in seconds.
export const joining = {
  first:[20,28], // The first come this far into a dive.
  again:[13,22], // The wait for the next once some have gone.
  soon:3, // Both of those when trying it.
  beside:.42, // The share that swim along. The rest are schools ahead.
  retry:1.5, // How long to wait if there isn't room.
  danger:25 // They keep away from a dangerous animal that's ahead, or this close.
};
export const escort = {
  fish:[7,10],
  stays:[7,11],
  ahead:[.9,2.8], // How far ahead of the turtle's middle,
  side:[1.2,1.4], // and how far to the side, so they're clear of its face.
  wider:.3, // Further out for each metre ahead, which still fits on an upright phone.
  high:.6,
  hurry:3.2, // The most they gain on the turtle.
  sharp:.8, // They leave if it turns harder than this, from 0 to 1,
  patience:1.4, // for this long.
  room:7 // They need this much open water ahead.
};
export const ahead = {
  fish:[15,24],
  away:[12,15],
  wide:12, // Degrees to either side of the way the turtle faces.
  pace:.62, // Their speed, as a share of the turtle's.
  spread:[2.2,1.5,.8], // Along, across and up.
  burst:[5.6,7.6], // How fast they go as they burst apart, on top of a little of the turtle's speed.
  course:26, // They need open water this far along their way.
  stays:15 // They swim off after this long if it never catches up.
};
const going = 2.2; // How long they take to swim out of sight.

// Swimming flat out to keep up, but at a beat that still looks smooth.
function hurry(f,dt) { f.beat += 2*Math.PI*dt*(wriggle.hurry-f.rate); }

export class Companions {
  group = null; // The ones about now: `way` is 'beside' or 'ahead'.
  #clock = 0; #next; #count = 0; #random; #was = null; #check = 0; #soon;

  constructor(seed=1,soon=false) {
    this.#random = chance(seed,4177);
    this.#soon = soon;
    this.#next = soon ? joining.soon : between(joining.first,this.#random());
  }

  // `clear` is false when nothing should be in the way, and they leave at once. `calm`
  // says whether new ones can come. They keep away from `gold`, the fish to catch.
  // `visit` hears about each one and how big it looks.
  advance(swim,dt,{clear,calm,gold,time=0},visit=()=>{}) {
    if (dt) this.#move(swim,dt,clear,calm,gold,time); // Nothing changes while the game is paused.
    const g = this.group;
    if (!g) return;
    const size = smooth(going,going*.45,g.left)*smooth(0,g.way==='ahead' ? 1.4 : .3,g.age);
    for (const f of g.fish) visit(f,size);
  }

  #move(swim,dt,clear,calm,gold,time) {
    this.#clock += dt;
    const was = this.#was ?? swim, moved = {x:swim.x-was.x,z:swim.z-was.z};
    this.#was = {x:swim.x,z:swim.z};
    if (!this.group) {
      if (clear && calm && this.#clock>=this.#next && !this.#begin(swim,gold)) this.#next = this.#clock+joining.retry;
      if (!this.group) return;
    }
    const g = this.group;
    g.age += dt;
    if (!clear) this.leave();
    if (g.way==='beside') this.#along(g,swim,moved,dt,Math.sin(swim.yaw),Math.cos(swim.yaw));
    else this.#before(g,swim,dt,time);
    const sin = Math.sin(swim.heading), cos = Math.cos(swim.heading), rocks = obstacles(swim);
    for (const f of g.fish) {
      if (g.way==='ahead' && !f.off && flee(f,swim,swim.speed,sin,cos).fear) this.#burst(f,swim);
      for (const rock of rocks) around(f,rock);
      apart(f,swim);
      f.depth = clamp(f.depth,.5,Math.max(.6,bottom(f.x,f.z)-.25));
    }
    if (g.left>going) {
      this.group = null;
      this.#next = this.#clock+(this.#soon ? joining.soon : between(joining.again,this.#random()));
    }
  }

  leave() {
    const g = this.group;
    if (g && !g.left) g.left = 1e-6;
  }

  #begin(swim,gold) {
    const random = this.#random;
    if (Math.abs(swim.turn)>.35 || swim.depth<1.5 || swim.avoid) return false;
    // Trying it shows one of each in turn.
    const beside = this.#soon ? this.#count%2===0 : random()<joining.beside;
    return beside ? this.#join(swim) : this.#lead(swim,gold);
  }

  #make(way,count,place) {
    const fish = join({kind:'silver',count,seed:++this.#count*17+Math.floor(this.#random()*900)},0,place);
    this.group = {way,fish,age:0,left:0,turning:0,stays:between(escort.stays,this.#random())};
    return true;
  }

  // They come up from behind on both sides.
  #join(swim) {
    if (!this.#open(swim)) return false;
    const random = this.#random, sin = Math.sin(swim.heading), cos = Math.cos(swim.heading), first = random()<.5 ? -1 : 1;
    return this.#make('beside',Math.round(between(escort.fish,random())),f=>{
      const side = first*(f.n%3===2 ? -1 : 1);
      const fore = between(escort.ahead,(f.n*.38+f.a*.3)%1);
      f.station = [fore,side*(between(escort.side,f.b)+escort.wider*(fore-escort.ahead[0])),escort.high*(2*f.c-1)-.1];
      const back = -4.2-1.6*f.a, out = side*(1.9+1.2*f.b);
      Object.assign(f,{x:swim.x+sin*back+cos*out,z:swim.z-cos*back+sin*out,depth:Math.max(.8,swim.depth+f.station[2]),
        yaw:swim.heading,vx:sin*(swim.speed+1.5),vz:-cos*(swim.speed+1.5)});
    });
  }
  #open(swim) {
    return [-.12,.12].every(turn=>clearLine(swim,{x:swim.x+escort.room*Math.sin(swim.heading+turn),z:swim.z-escort.room*Math.cos(swim.heading+turn)}));
  }

  #along(g,swim,moved,dt,sin,cos) {
    g.turning = Math.abs(swim.turn)>escort.sharp ? g.turning+dt : 0;
    if ((this.#check -= dt)<=0) {
      this.#check = .25;
      if (!this.#open(swim)) this.leave();
    }
    if (g.age>g.stays || g.turning>escort.patience || swim.depth<1.1) this.leave();
    const vx = moved.x/dt, vz = moved.z/dt;
    if (g.left) {
      g.left += dt;
      for (const f of g.fish) {
        // Away to its own side, a little ahead and down.
        const side = Math.sign(f.station[1]), go = 5.2+1.6*f.a;
        steer(f,go*(.72*side*cos+.72*sin),.22*go*(f.c-.3),go*(.72*side*sin-.72*cos),dt,6);
      }
      return;
    }
    for (const f of g.fish) {
      const [fore,side,down] = f.station, wave = g.age*1.3+f.n*1.9;
      const a = fore+.16*Math.sin(wave), b = side+.10*Math.sin(wave*.8+1);
      const dx = swim.x+sin*a+cos*b-f.x, dz = swim.z-cos*a+sin*b-f.z, dy = swim.depth+down+.07*Math.sin(wave*1.4)-f.depth;
      const d = Math.hypot(dx,dy,dz)+1e-6, pace = Math.min(escort.hurry,2.4*d)/d;
      f.drift ??= [0,0];
      const k = 1-Math.exp(-7*dt);
      f.drift[0] += (dx*pace-f.drift[0])*k;
      f.drift[1] += (dz*pace-f.drift[1])*k;
      steer(f,vx+f.drift[0]*.5,dy*pace,vz+f.drift[1]*.5,dt,12);
      // Move with the turtle's own steps, or they'd tremble beside it.
      f.x += moved.x+(f.drift[0]-f.vx)*dt;
      f.z += moved.z+(f.drift[1]-f.vz)*dt;
      hurry(f,dt);
    }
  }

  #lead(swim,gold) {
    const random = this.#random, heading = swim.heading+ahead.wide*(2*random()-1)*Math.PI/180, away = between(ahead.away,random());
    const at = t=>({x:swim.x+Math.sin(heading)*t,z:swim.z-Math.cos(heading)*t}), start = at(away);
    const depth = clamp(swim.depth+1.4*(random()-.5),1.3,deepest(start)-1);
    if (depth<1.2 || !clearLine(swim,{...start,depth}) || gold.some(f=>Math.hypot(f.x-start.x,f.z-start.z)<5)) return false;
    for (let t=away; t<=away+ahead.course; t+=6) if (!roomFor(at(t),3.4,depth+1)) return false;
    const sin = Math.sin(heading), cos = Math.cos(heading), pace = ahead.pace*swim.speed, [long,wide,high] = ahead.spread;
    this.#make('ahead',Math.round(between(ahead.fish,random())),f=>{
      const along = long*(2*f.a-1), across = wide*(2*f.b-1), up = high*(2*f.c-1);
      Object.assign(f,{x:start.x+sin*along+cos*across,z:start.z-cos*along+sin*across,depth:depth+up,yaw:heading,
        vx:sin*pace,vz:-cos*pace,level:depth+up});
    });
    this.group.heading = heading;
    return true;
  }

  #before(g,swim,dt,time) {
    const sin = Math.sin(g.heading), cos = Math.cos(g.heading), pace = ahead.pace*swim.speed, off = g.fish.some(f=>f.off);
    if (off || g.age>ahead.stays || g.fish.every(f=>from(swim,f).ahead<-3)) this.leave();
    if (g.left) g.left += dt;
    const water = flow(swim.x,swim.z,swim.depth,time), was = g.water ?? water; // The same as the turtle, which moves the others too.
    g.water = water;
    for (const f of g.fish) {
      f.x += water.x-was.x;
      f.z += water.z-was.z;
      if (f.off) {
        const [vx,vy,vz] = f.off;
        steer(f,vx,vy,vz,dt,14);
        continue;
      }
      // The rest of a school follows the first to go, a moment later.
      if (g.left>.12+.25*f.b) this.#burst(f,swim);
      const wave = g.age*1.5+f.n*2.3, sideways = .22*Math.sin(wave);
      steer(f,sin*pace+cos*sideways,(f.level-f.depth)*1.5+.10*Math.cos(wave*1.2),-cos*pace+sin*sideways,dt,5);
      hurry(f,dt);
    }
  }

  // Out to the side it's already on, and never back at the player.
  #burst(f,swim) {
    const across = from(swim,f).side;
    const side = Math.abs(across)>.2 ? Math.sign(across) : f.n%2 ? 1 : -1, turn = side*(.75+.55*f.a), go = between(ahead.burst,f.b)+.25*swim.speed;
    f.off = [go*Math.sin(swim.heading+turn),go*(f.c-.5)*.8,-go*Math.cos(swim.heading+turn)];
  }
}
