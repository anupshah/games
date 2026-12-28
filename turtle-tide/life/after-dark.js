import { center, chance } from '../sea/outcrops.js';
import { reefsNear } from '../sea/reef-places.js';
import { bottom, clamp, clearOfRock, roomFor, sandDepth, smooth } from '../turtle/swim.js';
import { pillarsNear } from './reef-fish.js';

// The animals that only come out in a night dive: flashlight fish beside the reefs, comb jellies in open water, and sea fireflies over
// the shallow sand and coral. None of them can hurt the turtle or be eaten. Distances are in metres and times in seconds.
export const torches = {
  school:26, // Flashlight fish in a school,
  most:2, // and schools at once, the nearest ones.
  seen:36, // A school this far away can be seen.
  share:.6, // How many reefs have one. The coral at the start always does.
  room:4.4, // Clear water round the middle of a school. No fish leaves it.
  depth:[3.4,8], first:[2.7,4.2], // How deep the middle of one is. The first one is where a new dive starts, near the top.
  shy:4.2, // They put their lights out and dart away from a turtle this near,
  again:.75, // and once more after this long if it's still there.
  dash:6.5, slows:2.6, // How fast they dart, and how quickly that wears off.
  out:[.22,.5], // How long the lights are out when they dart,
  blink:[1.1,2.6], shut:.16 // and how often each one blinks the rest of the time, and for how long.
};
export const combs = {
  square:46, // One group of comb jellies, or none, for each square of open water this wide.
  empty:.3, // How many squares have none.
  group:[4,7], wide:4.5, depth:[2.4,8.5],
  seen:32,
  long:[.40,.66],
  wakes:2.7, // The turtle makes one flash from this near,
  rest:1.3, // and it can flash again after this long.
  fades:1.35, // How quickly a flash fades.
  soft:1.15, // They're pushed gently out of its way from this near.
  apart:15, // They keep this far from a jellyfish that stings, so that nobody mixes the two up,
  stay:14 // except for any this near the turtle, which would have to vanish in front of the player.
};
export const fireflies = {
  ground:16, // They only live where the bottom is this shallow.
  every:2.3, // How often a few of them start,
  few:[3,5], near:[6,17], aside:1, // how many, how far ahead of the turtle, and how far to the side in radians.
  dots:[8,12], gap:.40, rise:.33, quicker:.93, // Each leaves a line of dots, going up, that come a little sooner each time.
  size:.03
};
const between = ([a,b],t)=>a+(b-a)*t;

// Clear water beside the coral for a school, or null. It's always the same for one reef in one dive.
function haunt(seed,key,{x,z},reach,ahead) {
  const random = chance(seed,...[...key].map(c=>c.charCodeAt(0)),41);
  if (!ahead && random()>torches.share) return null;
  for (let i=0; i<60; i++) {
    const a = random()*2*Math.PI, r = reach*Math.sqrt(random()), side = random()<.5 ? -1 : 1, on = -26-24*random();
    // The first one is just beside the way out through the coral, so nobody misses it.
    const at = ahead ? {x:center(-on)+side*(2.5+5*random()),z:on} : {x:x+r*Math.sin(a),z:z+r*Math.cos(a)};
    const depth = Math.min(between(ahead ? torches.first : torches.depth,random()),sandDepth(-at.z)-2.6);
    if (depth>2.4 && roomFor(at,torches.room,depth+1.7) && (ahead || !clearOfRock(at,12,depth))) return {...at,depth};
  }
  return null;
}

export class AfterDark {
  schools = []; // The schools of flashlight fish near the turtle, each with its `fish`. `light` is 1 while one's lights are on.
  jellies = []; // The comb jellies near it. `flash` is 1 as one lights up.
  dots = []; // What the sea fireflies have just left behind, since the last time.
  flashed = null; // The comb jelly that has just lit up, if any.
  #seed; #trying; #brought = []; #homes = new Map(); #squares = new Map(); #lines = []; #wait = 1.5; #last;

  // `trying` is 'flashlight' or 'comb' for a link that brings some straight away.
  constructor(seed,trying) {
    this.#seed = seed;
    this.#trying = trying;
  }

  // `stings` has the jellyfish that sting. With reduced motion (`still`) nothing blinks or darts.
  advance(swim,time,{few=false,still=false,stings=[]}={}) {
    const dt = this.#last===undefined ? 0 : clamp(time-this.#last,0,.1);
    this.#last = time;
    this.dots = [];
    this.flashed = null;
    if (['flashlight','comb'].includes(this.#trying)) this.#bring(swim);
    this.#fish(swim,time,dt,few,still);
    this.#combs(swim,time,dt,stings);
    this.#fireflies(swim,time,dt,few);
  }

  // The lights that stay on: where each is, its size and its colour.
  lights() {
    const fish = this.schools.flatMap(s=>s.fish).filter(f=>f.light>.02)
      .map(f=>({x:f.x+.13*Math.sin(f.yaw),y:-f.depth,z:f.z-.13*Math.cos(f.yaw),size:.20,colour:[.42*f.light,1.25*f.light,1.3*f.light]}));
    return [...fish,...this.jellies.map(m=>{
      const bright = m.shown*(.20+1.5*m.flash);
      return {x:m.x,y:-m.depth,z:m.z,size:(1.2+.5*m.flash)*m.scale,colour:[.10*bright,.52*bright,.50*bright]};
    })];
  }

  #bring({x,z,depth,heading}) {
    const at = {x:x+15*Math.sin(heading),z:z-15*Math.cos(heading),depth:Math.max(3,depth+.6)};
    if (this.#trying==='flashlight') this.#brought.push({at,fish:null,startled:0});
    else this.#squares.set(Math.round(x/combs.square)+'/'+Math.round(z/combs.square),this.#group(chance(this.#seed,5),at,combs.group[1]));
    this.#trying = '';
  }

  #haunts(swim) {
    const homes = [...reefsNear(swim,24).map(p=>[p.id,p,p.reach+5]),...pillarsNear(swim).filter(p=>p.n===undefined).map(p=>[p.key,p.place ?? {x:0,z:-23},(p.place?.radius ?? 0)+7])];
    return [...this.#brought,...homes.map(([key,place,reach])=>{
      if (!this.#homes.has(key)) this.#homes.set(key,{at:haunt(this.#seed,key,place,reach,key==='opening'),fish:null,startled:0});
      return this.#homes.get(key);
    })];
  }

  #fish(swim,time,dt,few,still) {
    const away = ({at})=>Math.hypot(at.x-swim.x,at.z-swim.z);
    this.schools = this.#haunts(swim).filter(s=>s.at && away(s)<torches.seen).sort((a,b)=>away(a)-away(b)).slice(0,torches.most);
    for (const s of this.schools) {
      const {at} = s;
      s.fish ??= Array.from({length:torches.school},(_,i)=>{
        const random = chance(this.#seed,i,Math.round(at.x),Math.round(at.z)), a = 2*Math.PI*(i/torches.school+.12*random());
        return {a,r:.9+1.7*random(),up:1.1*(random()+random()-1),own:random(),next:3*random(),shut:0,vx:0,vy:0,vz:0,yaw:a,pitch:0,beat:random()*9,light:1,long:.8+.4*random(),shown:0};
      });
      s.startled = Math.max(0,s.startled-dt);
      const close = !still && !s.startled && s.fish.some(f=>f.x!==undefined && Math.hypot(f.x-swim.x,f.z-swim.z,f.depth-swim.depth)<torches.shy);
      if (close) s.startled = torches.again;
      s.fish.forEach((f,i)=>{
        // They all go round together, each at its own distance.
        const a = f.a+time*.34, r = f.r+.2*Math.sin(time*.7+f.own*9);
        let gx = at.x+r*Math.sin(a), gz = at.z-r*Math.cos(a), gd = at.depth+f.up+.18*Math.sin(time*.9+f.own*20);
        if (f.x===undefined) Object.assign(f,{x:gx,z:gz,depth:gd,yaw:a+Math.PI/2});
        const dx = f.x-swim.x, dz = f.z-swim.z, dy = f.depth-swim.depth, d = Math.hypot(dx,dy,dz) || 1;
        // While the turtle is in the way, they stay round it and not where it is.
        const near = Math.hypot(gx-swim.x,gz-swim.z,gd-swim.depth) || 1;
        if (near<3.2) {
          const k = 3.2/near;
          gx = swim.x+(gx-swim.x)*k;
          gz = swim.z+(gz-swim.z)*k;
          gd = swim.depth+(gd-swim.depth)*k;
        }
        if (close && d<torches.shy*1.7) {
          const turn = 1.5*(Math.random()-.5), cos = Math.cos(turn), sin = Math.sin(turn), quick = torches.dash*(.6+.6*Math.random());
          f.vx = quick*(dx*cos-dz*sin)/d;
          f.vz = quick*(dx*sin+dz*cos)/d;
          f.vy = quick*.5*(dy/d+Math.random()-.5);
          f.shut = between(torches.out,Math.random());
        }
        const slow = Math.exp(-torches.slows*dt), pull = 1-Math.exp(-(s.startled ? .5 : 1.3)*dt), was = [f.x,f.depth,f.z];
        for (const n of ['vx','vy','vz']) f[n] *= slow;
        f.x += f.vx*dt+(gx-f.x)*pull;
        f.z += f.vz*dt+(gz-f.z)*pull;
        f.depth = clamp(f.depth+f.vy*dt+(gd-f.depth)*pull,Math.max(1,at.depth-3),at.depth+1.5);
        const out = Math.hypot(f.x-at.x,f.z-at.z), most = torches.room-.3;
        if (out>most) {
          f.x = at.x+(f.x-at.x)*most/out;
          f.z = at.z+(f.z-at.z)*most/out;
        }
        if (dt) {
          const mx = (f.x-was[0])/dt, md = (f.depth-was[1])/dt, mz = (f.z-was[2])/dt, pace = Math.hypot(mx,mz);
          if (pace>.12) {
            const turn = Math.atan2(mx,-mz)-f.yaw;
            f.yaw += Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-9*dt));
          }
          f.pitch += (clamp(Math.atan2(-md,Math.max(.6,pace)),-.6,.6)-f.pitch)*(1-Math.exp(-6*dt));
          f.beat += dt*(4+3.2*Math.min(4,pace));
        }
        f.next -= dt;
        if (f.next<0 && !still) {
          f.next = between(torches.blink,Math.random());
          f.shut = Math.max(f.shut,torches.shut);
        }
        f.shut = Math.max(0,f.shut-dt);
        f.light += ((f.shut>0 ? 0 : 1)-f.light)*(1-Math.exp(-26*dt));
        f.shown = few && i%2 ? 0 : smooth(torches.seen,torches.seen-7,Math.hypot(f.x-swim.x,f.z-swim.z));
        f.light = Math.min(f.light,f.shown);
      });
    }
  }

  #group(random,{x,z,depth},many) {
    return Array.from({length:many},(_,k)=>{
      const a = 2*Math.PI*(k+.6*random())/many, r = combs.wide*(.35+.65*random());
      return {hx:x+r*Math.sin(a),hz:z+r*Math.cos(a),hd:Math.max(1.6,depth+3*(random()-.5)),own:random(),scale:between(combs.long,random()),yaw:random()*6.28,ox:0,oz:0,od:0,flash:0,rest:0,shown:0,clear:0};
    });
  }

  #square(i,j) {
    const key = i+'/'+j;
    if (this.#squares.has(key)) return this.#squares.get(key);
    const random = chance(this.#seed,i,j,67);
    const x = (i+.5*(random()-.5))*combs.square, z = (j+.5*(random()-.5))*combs.square, depth = between(combs.depth,random()), many = Math.round(between(combs.group,random()));
    const made = random()>combs.empty && sandDepth(-z)>depth+4 && roomFor({x,z},combs.wide+1.5,depth+2.5) ? this.#group(random,{x,z,depth},many) : [];
    if (this.#squares.size>60) this.#squares.clear();
    this.#squares.set(key,made);
    return made;
  }

  #combs(swim,time,dt,stings) {
    const i = Math.round(swim.x/combs.square), j = Math.round(swim.z/combs.square);
    this.jellies = [];
    for (let a=i-1; a<=i+1; a++) for (let b=j-1; b<=j+1; b++) for (const m of this.#square(a,b)) {
      const w = time*.13+m.own*40, still = Math.exp(-.35*dt);
      m.x = m.hx+m.ox+.7*Math.sin(w);
      m.z = m.hz+m.oz+.7*Math.cos(w*.8);
      m.depth = Math.max(1.2,m.hd+m.od+.45*Math.sin(w*1.3));
      const dx = m.x-swim.x, dz = m.z-swim.z, dy = m.depth-swim.depth, d = Math.hypot(dx,dz,dy) || 1;
      if (Math.hypot(dx,dz)>combs.seen) continue;
      const push = Math.max(0,combs.soft-d)*3*dt/d;
      m.ox = m.ox*still+dx*push;
      m.oz = m.oz*still+dz*push;
      m.od = m.od*still+dy*push;
      m.turn = m.yaw+.5*Math.sin(w*.6);
      m.pitch = .35*Math.sin(w*.9+1);
      m.roll = time*.10+m.own*6;
      m.rest = Math.max(0,m.rest-dt);
      m.flash *= Math.exp(-combs.fades*dt);
      if (d<combs.wakes && !m.rest && m.shown>.5) {
        m.flash = 1;
        m.rest = combs.rest*(1+.6*Math.random());
        this.flashed = m;
      }
      const sting = d>combs.stay && stings.some(s=>Math.hypot(s.x-m.x,s.z-m.z)<combs.apart);
      m.clear = clamp((m.clear ?? 0)+(sting ? -dt : dt)/1.2,0,1);
      m.shown = m.clear*smooth(combs.seen,combs.seen-8,Math.hypot(dx,dz));
      if (m.shown>.01) this.jellies.push(m);
    }
  }

  #fireflies(swim,time,dt,few) {
    if (!dt) return;
    this.#wait -= dt;
    if (this.#wait<0) {
      this.#wait = fireflies.every*(.6+.8*Math.random())*(few ? 1.8 : 1);
      const a = swim.heading+2*fireflies.aside*(Math.random()-.5), far = between(fireflies.near,Math.random()), x = swim.x+far*Math.sin(a), z = swim.z-far*Math.cos(a);
      for (let i=Math.round(between(fireflies.few,Math.random())); i--;) {
        const px = x+3.2*(Math.random()-.5), pz = z+3.2*(Math.random()-.5), ground = bottom(px,pz);
        if (ground<2 || sandDepth(-pz)>fireflies.ground) continue;
        this.#lines.push({x:px,z:pz,depth:ground-.25,left:Math.round(between(fireflies.dots,Math.random())),next:.9*Math.random(),gap:fireflies.gap,rise:fireflies.rise*(.8+.4*Math.random())});
      }
    }
    for (const l of this.#lines) {
      l.next -= dt;
      if (l.next>0) continue;
      this.dots.push({x:l.x+.05*(Math.random()-.5),y:-l.depth,z:l.z+.05*(Math.random()-.5),size:fireflies.size});
      l.gap *= fireflies.quicker;
      l.next = l.gap;
      l.depth -= l.rise;
      l.left--;
    }
    this.#lines = this.#lines.filter(l=>l.left>0 && l.depth>.7);
  }
}
