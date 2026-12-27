import { wave } from '../sea/surge.js';
import { at, forest, inKelp, larder, swayed, ways } from '../sea/kelp.js';
import { doing, towards, worldly } from './otter-pose.js';
import { randomSource } from '../sea/outcrops.js';
import { clamp, near, smooth, turned } from '../sea/sand.js';
import { bottom, from, place } from '../turtle/swim.js';

// The sea otter in the kelp forest. At home it rests on its back at the top of the kelp, rubs its face, dives down to the rocks for an
// urchin and cracks it open on its chest. When the turtle comes into the forest it swims over to say hello, and then they play. It
// stays where the player is looking, so nothing has to turn the view. It never touches the turtle or changes how it swims, and it
// moves aside when the turtle climbs. Nothing here draws. Distances are in metres and times in seconds.
export const living = {
  long:2.5, // From nose to the ends of its feet, to match the turtle, which is larger than life too.
  bed:[-3.5,-1.5], // Where it rests, in the forest's own axes: in the open water in the middle, beside the way through.
  strays:12, // It dives if the turtle has pushed it this far from there.
  rests:[10,15], eats:[14,18], // How long it lies there, with nothing and with an urchin.
  deep:.42, // How deep its middle is as it lies there.
  feeds:2.6, // How long it looks for an urchin.
  pace:{down:3.4, up:3.2}, // How fast it swims when it's alone.
  keep:2.3, never:1.9, // It moves away from the turtle inside the first of these, and is never nearer than the second.
  gone:66 // It isn't worked out while the turtle is further than this from the middle, which leaves time to wave goodbye.
};
export const playing = {
  sees:27, // It comes to a turtle in the forest that's this near.
  notices:.8, // It looks for this long before it sets off,
  gives:9, // and goes home if it can't reach the turtle in this long.
  quick:8.8, // The fastest it swims. A turtle can climb at 9 metres a second.
  again:14, soon:5, // How long it's at home once they've played everything, and after the turtle has left the forest.
  games:['spin','offer','race','copy'], // Every visit has all of them. The order changes with what the turtle is doing.
  hello:5, back:1.7, // How long it faces the turtle to say hello, and before each game.
  front:[2.95,.7,-.3], // Where it is then: ahead of the turtle, to one side, and down.
  spin:{high:2.6, wide:1.8, turns:2.25, fast:2.7, ahead:2.1}, // How far out it circles, how many times, how fast in radians a second, and how far in front. A phone's screen is narrow, so the circle is too.
  copy:{lasts:12, at:[3.2,1.45,-.15], enough:4, turn:.42, rate:1.3, shows:3.2}, // It copies a turn, dive or climb that's at least this strong. If nothing happens for a while, it shows the turtle a roll.
  race:{ready:1.3, lead:6.5, long:[16,34], lets:.62, lost:15, lasts:15}, // It lets the turtle catch up after this share of the way.
  offer:{pocket:1.5, from:[4.4,1.5], to:2.4, closes:4, near:3, lasts:10, flies:.85, stays:5}, // It finds a shell in its pocket, holds it out, and lets the turtle come close.
  trick:1, // How long a roll or a somersault takes.
  joy:2.7, waves:[2.4,2], // How long it's pleased after a game, and waves goodbye: beside the turtle, and then as the turtle swims on.
  edge:10, // It finishes a game this far outside the forest. Otherwise it says goodbye at the edge.
  waits:9, // It goes home once the turtle has been busy with something else for this long.
  aside:[5.4,2.5] // Where it floats while the turtle breathes: well ahead and to the side, where a phone still shows it.
};
const step = 1/60, whole = 2*Math.PI;
const home = ['rest','eat','down','feed','up'];
// The same angle as `a`, on whichever turn is nearest to `b`.
const same = (a,b)=>a+whole*Math.round((b-a)/whole);

export class Otter {
  state = 'rest'; // One of `home`, or 'notice', 'come', 'face', 'joy', 'wait' or 'bye', or a game in `playing.games`.
  trail = 0; // How many bubbles it leaves, from 0 to 1.
  gift = null; // The shell once it has let go of it: where it is, how big from 0 to 1, and how it's turned.
  given = null; // Where the shell has just reached the turtle, for whoever draws it. They set it back to null.
  copied = 0; // How many things it has copied in this game.
  #left = 12; #wait = 0; #owed = 0; #age = 0; #side = 1; #goal = null; #random = randomSource(907);
  #games = []; #heading = 0; #turn = 0; #spun = 0; #trick = null; #rested = 0; #shown = 0; #clear = 0; #blink = 3; #hello = false; #cheered = false;
  #route = null; #was = null; #going = {x:0,z:0,y:0}; #base = Math.PI; #pitch = .2; #held = null;
  constructor() {
    const [x,z] = living.bed;
    Object.assign(this,{kind:'otter',x:at.x+x,z:at.z+z,depth:living.deep,yaw:.6,pitch:.2,roll:Math.PI,beat:0,effort:0,curl:.2,sway:0,feet:1,look:[0,0],tilt:0,blink:0,mouth:0,
      urchin:0,stone:0,shell:0,paws:Object.fromEntries(doing.map(name=>[name,0])),vx:0,vy:0,vz:0,water:{x:0,z:0}});
  }
  get swims() { return this.state!=='rest' && this.state!=='eat'; }
  get plays() { return !home.includes(this.state); }

  // Moves it on, if the turtle is near enough to see it. `still` is for reduced motion. `free` is false while the turtle is short of
  // oxygen, breathing or busy with something that matters more. For the camera of "Show me", at `eye`, it stops whatever it's doing and turns to that.
  advance(turtle,dt,time,still=false,free=true,eye=null) {
    this.#held = eye && {eye,at:this.#held?.at ?? {x:this.x,z:this.z,depth:clamp(this.depth,1.5,Math.max(1.5,bottom(this.x,this.z)-1.2))}};
    if (!inKelp(turtle.x,turtle.z,living.gone-forest.wide)) {
      this.#was = null;
      return false;
    }
    // At the top it floats with the kelp round it.
    const drift = this.swims ? {x:0,z:0} : swayed({x:0,z:0},wave(at.x,at.z,time)), share = 1-Math.exp(-dt/.8);
    for (const k of ['x','z']) {
      const to = this.water[k]+(drift[k]-this.water[k])*share;
      this[k] += to-this.water[k];
      this.water[k] = to;
    }
    if (dt) {
      const was = this.#was, going = was ? {x:(turtle.x-was.x)/dt,z:(turtle.z-was.z)/dt,y:(turtle.depth-was.depth)/dt} : {x:0,z:0,y:0};
      if (Math.hypot(going.x,going.z)<14) for (const k of ['x','z','y']) this.#going[k] = near(this.#going[k],going[k],dt,.12);
      this.#was = {x:turtle.x,z:turtle.z,depth:turtle.depth};
    }
    this.#send(turtle,dt);
    for (this.#owed += Math.min(dt,.1); this.#owed>=step; this.#owed -= step) this.#move(turtle,still,free);
    return true;
  }

  #between([a,b]) { return a+(b-a)*this.#random(); }
  #go(state,left=0) {
    this.state = state;
    this.#left = left;
    this.#age = 0;
  }
  #dive() {
    this.#goal = larder[Math.floor(this.#random()*larder.length)];
    this.#go('down');
  }
  #home(soon=playing.again) {
    this.#wait = soon;
    this.#go('up');
  }
  // A roll to one side, or a somersault. `way` is 1 for a roll to the right or backwards.
  #do(kind,way) {
    if (this.#trick) return;
    this.#trick = {kind,way,age:0};
    this.#rested = 0;
  }
  // The point that's this far from the turtle, never out of the water or in the rock.
  #by(turtle,[ahead,side,down],yaw=turtle.yaw) {
    const p = place({...turtle,yaw},ahead,side,down);
    return {...p,depth:clamp(p.depth,.62,bottom(p.x,p.z)-.9)};
  }

  #leaves(turtle) { return !inKelp(turtle.x,turtle.z,1.5); }
  #part(away) {
    this.#keep();
    if (away<16) this.#go('bye',playing.waves[0]+playing.waves[1]);
    else this.#home();
  }

  #begin(turtle,still) {
    this.#side = Math.sign(from(turtle,this,turtle.yaw).side) || 1;
    // A turtle that comes back carries on with whatever they haven't played yet.
    if (!this.#games.length) this.#games = [...playing.games];
    if (still) this.#games = ['offer'];
    this.#hello = true;
    this.#go('notice',playing.notices);
  }
  #next(turtle) {
    const list = this.#games, prefers = Math.abs(turtle.turn ?? 0)>.45 ? 'copy' : 'race';
    if (!list.length) {
      this.#wait = playing.again;
      return this.#dive();
    }
    // The first is always the spin, and after that it's whatever suits how the turtle is swimming.
    const game = list.length<playing.games.length && list.includes(prefers) ? prefers : list[0];
    this.#games = list.filter(name=>name!==game);
    const {side,down} = from(turtle,this,turtle.yaw);
    this.#turn = Math.atan2(side,-down);
    this.#heading = turtle.yaw;
    this.copied = this.#spun = this.#shown = 0;
    if (game==='race') this.#route = this.#plan(turtle);
    this.#go(game);
  }
  // The way for a race: along a path if the turtle is on one, or straight ahead, bending back before the edge.
  #plan(turtle) {
    const {long:[least,most]} = playing.race, start = place(turtle,3,0), x = start.x-at.x, z = start.z-at.z, points = [[turtle.x,turtle.z]];
    let best = null, away = 4.5;
    for (const way of ways) way.forEach(([a,b],i)=>{
      const d = Math.hypot(a-x,b-z);
      if (d>=away) return;
      const [[p,q],[r,s]] = [way[Math.max(0,i-1)],way[Math.min(way.length-1,i+1)]], along = ((r-p)*Math.sin(turtle.yaw)-(s-q)*Math.cos(turtle.yaw))/(Math.hypot(r-p,s-q) || 1);
      if (Math.abs(along)>.6) [best,away] = [{way,i,by:Math.sign(along)},d];
    });
    let length = 3, [lx,lz] = [turtle.x,turtle.z], yaw = turtle.yaw;
    for (let i=best?.i; best && best.way[i] && length<most; i += best.by) {
      const p = [at.x+best.way[i][0],at.z+best.way[i][1]];
      if (!inKelp(...p,-3)) break;
      length += Math.hypot(p[0]-lx,p[1]-lz);
      points.push([lx,lz] = p);
    }
    if (length<least) {
      points.length = 1;
      [lx,lz,length] = [turtle.x,turtle.z,0];
      while (length<24) {
        const out = Math.hypot(lx-at.x,lz-at.z), back = Math.atan2(at.x-lx,lz-at.z);
        if (out>forest.wide-11) yaw += clamp(turned(back-yaw),-.16,.16);
        lx += Math.sin(yaw);
        lz -= Math.cos(yaw);
        length++;
        points.push([lx,lz]);
      }
    }
    const far = [0];
    for (let i=1; i<points.length; i++) far.push(far[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
    return {points,far,at:4,turtle:0,length:far.at(-1)};
  }

  #move(turtle,still,free) {
    const away = Math.hypot(turtle.x-this.x,turtle.z-this.z,turtle.depth-this.depth), climbs = this.#going.y<-1.2;
    if (this.#held) {
      const {eye,at} = this.#held, has = Number(this.urchin>.5);
      this.trail = 0;
      const now = {goal:at, pace:1.6, follows:false, faces:true, back:false, looks:true, eye, paws:has ? {hold:1} : {wave:1}, urchin:has, stone:0, mouth:0, tilt:0};
      this.#swim(turtle,now,away,false,still);
      return this.#pose(turtle,now,still);
    }
    this.#wait -= step;
    this.#left -= step;
    this.#age += step;
    this.#rested += step;
    this.#clear = free ? this.#clear+step : 0;
    this.trail = 0;
    if (!this.plays) {
      const near = this.#clear>.6 && this.#wait<=0 && !climbs && away<playing.sees && inKelp(turtle.x,turtle.z,-.5);
      if (near && this.state!=='eat' && !this.urchin) this.#begin(turtle,still);
    } else if (this.state!=='bye') {
      if (!inKelp(turtle.x,turtle.z,playing.edge) || this.state==='notice' && this.#leaves(turtle)) this.#part(away); else if (!free && this.state!=='wait') {
        this.#keep();
        this.#go('wait',playing.waits);
      }
    }
    // What it should be doing now. A goal is where it's going, and it goes along with the turtle if it `follows`.
    const now = {goal:null, pace:playing.quick, follows:this.plays, faces:false, back:false, looks:away<17, paws:{}, urchin:0, stone:0, mouth:0, tilt:0};
    if (this.plays) this.#play(turtle,now,away,climbs,still);
    else this.#rest(now,away,still);
    this.#swim(turtle,now,away,climbs,still);
    this.#pose(turtle,now,still);
    this.away = away;
  }

  #rest(now,away,still) {
    const {state} = this, age = this.#age, [bx,bz] = living.bed;
    if (state==='rest' || state==='eat') {
      now.back = true;
      if (Math.hypot(at.x+bx-this.x,at.z+bz-this.z)>living.strays) {
        if (this.urchin>.5) this.#go('up'); // It takes its urchin back with it.
        else this.#dive();
      }
      else if (this.#left<=0) {
        if (state==='eat') this.#go('rest',this.#between(living.rests));
        else this.#dive();
      }
      if (state==='eat') {
        // It bangs the urchin with a stone, and then has a few mouthfuls.
        const bangs = age%4.6<2.5 && this.#left>2;
        now.urchin = Number(this.#left>.5);
        now.stone = Number(bangs);
        now.paws = {[bangs ? 'bang' : 'hold']:1};
        now.mouth = bangs ? 0 : .5+.5*Math.sin(age*13);
        now.looks = !bangs && away<9;
      } else if (state==='rest') {
        if (age%7<3.6) now.paws.rub = 1;
        if (!still && age%7>4.6 && this.#rested>5 && away>4) this.#do('roll',this.#random()<.5 ? 1 : -1);
      }
    } else if (state==='down') {
      now.goal = this.#goal;
      now.pace = living.pace.down;
      if (Math.hypot(now.goal.x-this.x,now.goal.z-this.z)<.7 && Math.abs(now.goal.depth-this.depth)<.7) this.#go('feed',living.feeds);
    } else if (state==='feed') {
      now.goal = {...this.#goal,x:this.#goal.x+.25*Math.sin(this.#left*2.2)};
      now.pace = .5;
      now.paws.hold = 1;
      now.looks = false;
      if (this.#left<=0) {
        this.urchin = 1;
        this.#go('up');
      }
    } else {
      now.goal = {x:at.x+bx,z:at.z+bz,depth:living.deep};
      now.pace = living.pace.up;
      now.back = this.depth<1.6;
      const has = this.urchin>.5;
      if (has) now.urchin = now.paws.hold = 1;
      if (this.depth<living.deep+.5 && Math.hypot(now.goal.x-this.x,now.goal.z-this.z)<1.6) this.#go(has ? 'eat' : 'rest',this.#between(has ? living.eats : living.rests));
    }
  }

  #play(turtle,now,away,climbs,still) {
    const {state} = this, age = this.#age, [ahead,side,down] = playing.front, done = this.#left<=0;
    if (state==='notice') {
      now.back = this.depth<1.2;
      now.follows = false;
      if (done) this.#go('come',playing.gives);
    } else if (state==='come') {
      now.goal = this.#by(turtle,[ahead+.6,this.#side*side,down]);
      now.pace = still ? 6 : playing.quick;
      this.trail = .5;
      if (Math.hypot(now.goal.x-this.x,now.goal.z-this.z,now.goal.depth-this.depth)<1.5) this.#go('face',this.#hello ? playing.hello : playing.back);
      else if (done) this.#home();
    } else if (state==='face') {
      now.goal = this.#by(turtle,[ahead,this.#side*side,down]);
      now.faces = true;
      if (this.#hello) {
        if (age>.4) now.paws = {[age<2.9 ? 'wave' : 'rub']:1};
        if (age>.5 && age<1.5) now.mouth = .7;
        if (age<2.9) now.tilt = .22*Math.sin(age*2.8);
      } else if (age>.3 && age<1) now.mouth = .6;
      if (done) {
        this.#hello = false;
        if (this.#leaves(turtle)) this.#part(away);
        else this.#next(turtle);
      }
    } else if (state==='joy') {
      now.goal = this.#by(turtle,[ahead,this.#side*1.2,down]);
      if (!still && !this.#cheered) this.#do('flip',1);
      this.#cheered = true;
      now.faces = age>.7;
      if (age>1) now.paws.rub = 1;
      now.mouth = age>1 && age<2 ? .7 : 0;
      if (done) this.#go('face',playing.back);
    } else if (state==='wait') {
      // While the turtle breathes, the otter floats on its back well out of the way and has a breath too.
      now.goal = this.#by(turtle,[playing.aside[0],this.#side*playing.aside[1],0]);
      if (turtle.depth<4) now.goal.depth = living.deep;
      now.back = this.depth<1.5;
      if (this.#clear>.8) this.#go('come',playing.gives);
      else if (done) this.#home();
    } else if (state==='bye') {
      now.follows = age<playing.waves[0];
      if (now.follows) now.goal = this.#by(turtle,[ahead,this.#side*side,down]);
      now.faces = true;
      now.paws.wave = 1;
      now.mouth = age>.4 && age<1.4 ? .6 : 0;
      if (done) this.#home(playing.soon);
    } else this.#game(turtle,now,away);
  }

  #game(turtle,now,away) {
    const {state} = this, age = this.#age;
    if (state==='spin') {
      // Round and round the way the turtle is going, with its belly towards the turtle.
      const {high:round,wide,turns,fast,ahead} = playing.spin, speed = fast*smooth(-.2,.6,age)*(.3+.7*smooth(turns*whole,turns*whole-1.2,this.#spun));
      this.#turn += this.#side*speed*step;
      this.#spun += speed*step;
      const high = round*Math.cos(this.#turn), up = Math.min(high,turtle.depth-.62);
      now.goal = this.#by(turtle,[ahead+1.3*(high-up),wide*Math.sin(this.#turn),-up]);
      now.spun = -this.#turn;
      this.trail = 1;
      if (this.#spun>=turns*whole) this.#win();
    } else if (state==='copy') {
      const {lasts,at:[ahead,side,down],enough,turn,rate,shows} = playing.copy, turns = turtle.turn ?? 0, up = -this.#going.y;
      now.goal = this.#by(turtle,[ahead,this.#side*side,down]);
      this.#shown += step;
      const does = Math.abs(turns)>turn ? ['roll',Math.sign(turns)] : up>rate ? ['flip',1] : up<-rate ? ['flip',-1] : null;
      if (!this.#trick && this.#rested>.35) {
        if (does) {
          this.#do(...does);
          this.copied++;
          this.#shown = 0;
        } else if (this.#shown>shows) {
          this.#do('roll',this.#side);
          this.#shown = 0;
        }
      }
      if (this.#trick) this.trail = .8;
      else if (this.#rested<.8) now.mouth = .6;
      if (age>lasts || this.copied>=enough && !this.#trick) this.#win();
    } else if (state==='race') this.#race(turtle,now,away);
    else if (state==='offer') this.#offer(turtle,now,away);
  }

  // It gets well ahead, looks back, and lets the turtle catch up by the end.
  #race(turtle,now,away) {
    const {ready,lead,lets,lost,lasts} = playing.race, age = this.#age, r = this.#route, [front,,down] = playing.front;
    if (age<ready) {
      now.goal = this.#by(turtle,[front+1.5*smooth(.5,ready,age),this.#side*.8,down]);
      now.tilt = .3*Math.sin(age*9);
      return;
    }
    while (r.turtle<r.points.length-1 && Math.hypot(...[0,1].map(k=>r.points[r.turtle+1][k]-[turtle.x,turtle.z][k]))<=Math.hypot(...[0,1].map(k=>r.points[r.turtle][k]-[turtle.x,turtle.z][k]))+.05) r.turtle++;
    const gone = r.far[r.turtle], share = gone/r.length, ahead = lead+(2.2-lead)*smooth(lets-.2,.95,share), want = gone+ahead;
    r.at = clamp(r.at+clamp(3.4+2*(want-r.at),1,playing.quick)*step,0,r.length+3);
    let i = r.far.findIndex(far=>far>r.at);
    if (i<1) i = r.far.length-1;
    const t = (r.at-r.far[i-1])/(r.far[i]-r.far[i-1] || 1), [a,b] = [r.points[i-1],r.points[i]], x = a[0]+(b[0]-a[0])*t, z = a[1]+(b[1]-a[1])*t;
    // It weaves from side to side, and moves over at the end so that the turtle can go past.
    const dx = b[0]-a[0], dz = b[1]-a[1], long = Math.hypot(dx,dz) || 1, over = .7*Math.sin(age*2.3)*(1-share)+this.#side*2.3*smooth(lets,.9,share);
    now.goal = {x:x-dz/long*over,z:z+dx/long*over,depth:clamp(turtle.depth-.45+.5*Math.sin(age*1.7),.62,bottom(x,z)-.9)};
    now.follows = false;
    now.dart = true;
    now.looks = age%2.4<.9;
    this.trail = .9;
    if (share>.93) this.#win();
    else if (away>lost || age>lasts) this.#go('come',playing.gives);
  }

  // It finds a pretty shell in the loose skin under its arm and holds it out. The turtle gets it by coming close.
  #offer(turtle,now,away) {
    const {pocket,from:[ahead,side],to,closes,near:close,lasts} = playing.offer, age = this.#age;
    if (!this.gift) {
      // It only turns slowly, so the turtle can steer towards it or away. But it stays in view in a tight turn.
      this.#heading = turtle.yaw-clamp(turned(turtle.yaw-this.#heading)*(1-step/1.3),-.32,.32);
      const t = smooth(pocket,pocket+closes,age);
      now.goal = this.#by(turtle,[ahead+(to-ahead)*t,this.#side*side*(1-.75*t),-.35],this.#heading);
      now.faces = true;
      now.paws = {[age<pocket ? 'pocket' : 'offer']:1};
      now.shell = smooth(pocket-.25,pocket+.35,age);
      now.mouth = age>pocket+.3 && age<pocket+1.3 ? .6 : 0;
      if (age>pocket+1.1 && away<close) {
        const p = worldly(this,[0,-.232,-.142],living.long);
        this.gift = {...p,from:p,size:1,turn:0,age:0,on:false};
        this.shell = 0;
      } else if (age>lasts) this.#go('joy',playing.joy);
      return;
    }
    now.goal = this.#by(turtle,[playing.front[0],this.#side*playing.front[1],playing.front[2]]);
    now.faces = true;
    now.paws.rub = 1;
    if (this.gift.on) this.#win();
  }

  // The shell floats over to the turtle, rides on its back for a while, and then goes.
  #send(turtle,dt) {
    const g = this.gift, {flies,stays} = playing.offer;
    if (!g) return;
    g.age += dt;
    const t = Math.min(1,g.age/flies), back = place(turtle,-.42,0,-.37), k = smooth(0,1,t);
    for (const n of ['x','z']) g[n] = g.from[n]+(back[n]-g.from[n])*k;
    g.depth = g.from.depth+(back.depth-g.from.depth)*k-.7*Math.sin(Math.PI*t)*(1-.5*t);
    g.turn = 3*Math.PI*(1-k);
    g.yaw = turtle.yaw;
    g.size = smooth(stays+flies,stays+flies-.5,g.age);
    if (t===1 && !g.on) {
      g.on = true;
      this.given = {x:g.x,z:g.z,depth:g.depth};
    }
    if (g.age>stays+flies) this.gift = null;
  }

  #win() {
    this.#cheered = false;
    this.#go('joy',playing.joy);
  }
  // A game that's cut short is played again after the others, so a turtle that often goes up for air sees them all.
  #keep() {
    if (playing.games.includes(this.state) && !this.gift) this.#games.push(this.state);
  }

  #swim(turtle,now,away,climbs,still) {
    const going = this.#going, {goal} = now;
    let vx = 0, vy = 0, vz = 0;
    if (goal) {
      const x = goal.x-this.x, y = goal.depth-this.depth, z = goal.z-this.z;
      [vx,vy,vz] = now.follows || now.dart ? [x*2.6,y*2.6,z*2.6] : [x,y,z].map(n=>n*Math.min(now.pace/(Math.hypot(x,y,z) || 1),2.6));
      if (now.follows) [vx,vy,vz] = [vx+going.x,vy+going.y,vz+going.z];
      if (now.dart) [vx,vz] = [vx+2.6*going.x/Math.max(1,Math.hypot(going.x,going.z)),vz+2.6*going.z/Math.max(1,Math.hypot(going.x,going.z))];
      const most = Math.min(1,now.pace/(Math.hypot(vx,vy,vz) || 1));
      [vx,vy,vz] = [vx*most,vy*most,vz*most];
    } else if (now.back) vy = 1.6*(living.deep-this.depth);
    // Round the turtle, never through it.
    if (away<living.keep) {
      const push = 5*(living.keep-away)/(away || 1);
      vx -= (turtle.x-this.x)*push;
      vz -= (turtle.z-this.z)*push;
      vy -= (turtle.depth-this.depth)*push*.4;
    }
    // Out of the way of a climb, and of the place where the turtle will come up.
    if (climbs && this.depth<turtle.depth+.6) {
      const time = turtle.depth/Math.max(1.2,-going.y), long = time*Math.hypot(going.x,going.z)+1, {ahead,side} = from(turtle,this,turtle.yaw);
      if (ahead>-1 && ahead<long+1.5 && Math.abs(side)<2.7) {
        const way = Math.sign(side) || this.#side, push = 7*(1-Math.abs(side)/3);
        vx += way*push*Math.cos(turtle.yaw);
        vz += way*push*Math.sin(turtle.yaw);
      }
    }
    const ease = this.plays ? .17 : .28;
    this.vx = near(this.vx,vx,step,ease);
    this.vy = near(this.vy,vy,step,ease);
    this.vz = near(this.vz,vz,step,ease);
    this.x += this.vx*step;
    this.z += this.vz*step;
    this.depth += this.vy*step;
    const dx = this.x-turtle.x, dy = this.depth-turtle.depth, dz = this.z-turtle.z, d = Math.hypot(dx,dy,dz) || 1;
    if (d<living.never) {
      const out = Math.min(living.never-d,.14)/d;
      this.x += dx*out;
      this.z += dz*out;
      this.depth += dy*out;
    }
    this.depth = clamp(this.depth,living.deep-.1,Math.max(living.deep,bottom(this.x,this.z)-.35));
  }

  #pose(turtle,now,still) {
    const flat = Math.hypot(this.vx,this.vz), quick = Math.hypot(flat,this.vy), {faces,back} = now, resting = back && !now.goal, slow = still ? 1.8 : 1;
    // Facing the turtle, it's upright on its back with its head up, so its belly and its face are towards the player.
    const to = now.eye ?? turtle, away = Math.atan2(this.x-to.x,to.z-this.z), yaw = faces ? away : flat>.3 && !resting ? Math.atan2(this.vx,-this.vz) : this.yaw;
    const by = clamp(turned(yaw-this.yaw)*(faces ? 7 : 5),-5,5)*step;
    this.yaw += by;
    this.sway = near(this.sway,clamp(-by/step*.16,-.5,.5),step,.2);
    const climb = Math.atan2(-this.vy,Math.max(.8,flat));
    this.#pitch = near(this.#pitch,faces ? 1.22 : back ? .22 : this.state==='feed' ? -1 : quick>.3 ? climb : 0,step,.24*slow);
    const roll = now.spun ?? (faces || back ? Math.PI : -clamp(by/step*.22,-.7,.7));
    this.#base = near(this.#base,same(roll,this.#base),step,now.spun===undefined ? .22*slow : .1);
    let twist = 0, flip = 0;
    if (this.#trick) {
      const {kind,way} = this.#trick, t = (this.#trick.age += step)/playing.trick, round = whole*smooth(0,1,t);
      if (kind==='roll') twist = -way*round;
      else flip = way*round;
      this.#rested = 0;
      if (t>=1) this.#trick = null;
    }
    const over = this.#trick?.kind==='flip';
    this.pitch = this.#pitch+flip;
    this.roll = this.#base+twist;
    this.curl = near(this.curl,over ? 1.15 : faces ? .6 : resting ? .24 : 0,step,.16*slow);
    this.feet = near(this.feet,resting ? 1 : faces ? .35 : 0,step,.3);
    this.effort = near(this.effort,resting ? 0 : faces ? .30 : clamp(quick/4.5,.25,1),step,.3);
    this.beat += step*whole*(still ? .55 : 1)*(.42+1.5*this.effort);
    // It looks at the player a little more than at the turtle, by looking just over the turtle's shell.
    let look = [0,0];
    if (now.looks && !this.#trick && now.spun===undefined) {
      const behind = now.eye ?? place(turtle,faces ? -2 : 0,0,faces ? -.8 : 0), [side,up] = towards(this,behind,living.long);
      if (Math.abs(side)<1.5) look = [clamp(side,-1,1),clamp(up,-1.35,.7)];
      if (up<-2.4 || up>1.9) look = [0,0]; // Right behind it.
    } else if (this.state==='eat' || this.state==='feed') look = [0,-.85];
    this.look = this.look.map((n,k)=>near(n,look[k],step,.16));
    this.tilt = near(this.tilt,now.tilt,step,.1);
    this.mouth = near(this.mouth,now.mouth,step,.05);
    for (const name of doing) this.paws[name] = near(this.paws[name],now.paws[name] ?? 0,step,.13);
    this.urchin = near(this.urchin,now.urchin || (this.state==='up' && this.urchin>.5 ? 1 : 0),step,.12);
    this.stone = near(this.stone,now.stone,step,.1);
    this.shell = this.gift ? 0 : near(this.shell,now.shell ?? 0,step,.1);
    if ((this.#blink -= step)<-.16) this.#blink = 1.8+3*this.#random();
    this.blink = near(this.blink,Number(this.#blink<0 || this.paws.rub>.6),step,.035);
  }
}
