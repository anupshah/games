import { guiding, reach } from './catching.js';
import { position } from './fish.js';
import { afloat } from './surge.js';
import { clamp, clearLine, deepest, from, openWater, place, roomFor, smooth, turnRate } from './swim.js';

// Three ways to teach a new player in the first minute: turn, dive, catch a fish and come up for a breath. They're for
// the player to choose from, each on its own link. To take one out, remove its line in `lessons` and what it draws in
// lesson-view.js. Distances are in metres and times in seconds.
export const lessons = {
  learn1:'show', // A picture by the turtle shows what to do with a thumb, the keys or the phone.
  learn2:'follow', // A baby turtle goes first.
  learn3:'rings' // Rings of bubbles to swim through.
};
export const steps = ['turn','dive','fish','rise'];
export const teaching = {
  turn:18*Math.PI/180, // Turning this far, going down
  dive:1.1, // this far,
  climb:1, // or up this far, is something the player meant to do.
  floor:.4, // Near the sand, pressing to dive for this long is enough.
  waits:{show:1.3, follow:6, rings:6}, // The picture comes after this long, so nobody who already knows sees it.
  find:6, // For the fish it's this long, if nothing before it needed a picture.
  able:10, // For going up it's this long, if they've already shown they can.
  wrong:.6, // It comes at once after this long the wrong way,
  other:2.2, // and says so for this long.
  enough:16, // It goes on to the next step after this long, whatever happens. All four fit in before oxygen is low.
  rest:.5, // Between one step and the next.
  fish:3,
  away:11, // How far ahead fish and rings are.
  aside:4.6, // How far to the side a ring to turn to is,
  off:2, // and the fish.
  down:2.2, // How much deeper the next ring is.
  above:.6, // The last one is this far out of the water, so that aiming for it reaches the air.
  easier:.6, // Each new try is this much closer to straight ahead,
  least:.75, // down to this share,
  gift:.3, // or this one for fish, so that they come to someone who does nothing.
  ring:1.5 // Its radius.
};
export const friend = {
  ahead:3.1,
  side:1.75, // To one side, or the player's own turtle would hide it.
  turns:31*Math.PI/180, // How far round it goes to show turning.
  down:1.15,
  size:.72,
  quick:2.2, // How fast it gets to its place. More is quicker.
  goes:3.5, // How long it takes to swim off at the end.
  says:{turn:'Follow me!',dive:'Down we go!',fish:'Yum, fish!',rise:'Up for air!',bye:'Bye-bye!'},
  talks:3
};

// Each way of steering has its own words. They say what to do first, and then what happens.
export const words = {
  turn:{keys:'Press ← or → to turn',drag:'Slide sideways to turn',tilt:'Lean sideways to turn'},
  dive:{keys:'Press ↑ to dive',drag:'Push forward to dive',tilt:'Tilt forward to dive'},
  fish:{keys:'Catch the gold fish!',drag:'Catch the gold fish!',tilt:'Catch the gold fish!'},
  rise:{keys:'Press ↓ to go up for air',drag:'Pull back to go up for air',tilt:'Tilt back to go up for air'}
};
export const other = 'Other way!';

export class Lesson {
  step = 'turn'; // One of `steps`, or '' once it's over.
  help = false; // Whether the picture shows.
  wrong = false; // Whether it also says "Other way!".
  helped = false; // Whether it has ever shown.
  treats = []; // Gold fish that it brought.
  ring = null; // {x,z,depth,yaw}
  friend = null; // The baby turtle, which has the same values as the turtle.
  says = '';
  #did = {}; #turned = 0; #dived = 0; #climbed = 0; #pressed = 0;
  #age = 0; #wrong = 0; #told = 0; #tries = 0; #side = 1; #bearing = 0; #count = 0; #begun = false;
  #offset; #off = 0; #talk = 0;

  constructor(way) { this.way = way; }

  get on() { return !!this.step; }
  // How long it takes to go.
  get leaving() { return this.#off/friend.goes; }

  // `across` and `down` are the steering, and `entering` is the dive after the countdown, which steers itself. `caught` is
  // how many fish the player has just caught. `clear` is false while anything matters more, such as low oxygen.
  // `on` hears about 'catch', 'ring', 'step' and 'end'.
  advance(body,{across=0,down=0,entering=false,caught=0,breathing=false,clear=true,time=0},dt,on=()=>{}) {
    if (!this.#begun) this.#start(body,'turn');
    if (this.on) {
      this.#notice(body,across,down,entering,caught,breathing,dt);
      // The turtle may stay at the surface, so a breath ends the last step at once.
      if (this.step==='rise' && this.#did.rise) this.#next(body,on);
      else if (!clear || entering) this.#hush();
      else this.#teach(body,across,down,time,dt,on);
    }
    this.#feed(body,time,on);
    if (this.way==='follow') this.#lead(body,clear,dt);
  }

  // What the player has done so far, in any order. Someone who can already play does it all without help.
  #notice(body,across,down,entering,caught,breathing,dt) {
    if (across) this.#turned += across*turnRate*dt;
    const sank = body.depth-(this.was ?? body.depth);
    this.was = body.depth;
    if (!entering && down>0) {
      this.#dived += Math.max(0,sank);
      this.#pressed = deepest(body)-body.depth<.15 ? this.#pressed+dt : 0;
    }
    // Going up before the first dive may be a mistake.
    if (down<0 && this.#did.dive) this.#climbed += Math.max(0,-sank);
    const did = this.#did;
    did.turn ||= Math.abs(this.#turned)>=teaching.turn;
    did.dive ||= this.#dived>=teaching.dive || this.#pressed>=teaching.floor;
    did.fish ||= did.turn && did.dive && caught>0; // The first ones are straight ahead of someone who does nothing.
    did.rise ||= did.dive && breathing || this.way==='show' && this.#able && this.step!=='rise';
  }

  // Whether they've gone up by themselves before any picture showed. Following someone up isn't the same, so the other two
  // still go up for a breath, but the picture waits longer.
  get #able() { return !this.helped && this.#climbed>=teaching.climb; }

  #hush() {
    this.help = this.wrong = false;
    this.#told = this.#wrong = 0;
    this.ring = null;
  }

  #teach(body,across,down,time,dt,on) {
    const {step} = this;
    this.#age += dt;
    if (this.way==='rings') this.#hoop(body,time,on);
    // Let the player swim through a ring that's still ahead.
    const nearly = this.ring && step!=='rise';
    if (this.#did[step] && !nearly || this.#age>teaching.enough) return this.#next(body,on);
    if (this.#age<0) return;
    if (step==='fish') this.#bait(body);
    const away = step==='dive' ? down<0 : step==='rise' && down>0;
    this.#wrong = away ? this.#wrong+dt : 0;
    if (this.#wrong>teaching.wrong) this.#told = teaching.other;
    this.#told = Math.max(0,this.#told-dt);
    this.wrong = this.#told>0;
    this.help ||= this.wrong || this.#age>=(step==='rise' && this.#able ? teaching.able : step==='fish' && !this.helped ? teaching.find : teaching.waits[this.way]);
    this.helped ||= this.help;
  }

  #start(body,step) {
    this.#begun = true;
    this.step = step;
    this.help = this.wrong = false;
    this.#wrong = this.#told = this.#tries = this.#pressed = 0;
    this.#age = step==='turn' ? 0 : -teaching.rest;
    this.ring = null;
    this.#side = [1,-1].find(side=>clearLine(body,place({...body,yaw:body.heading},teaching.away,side*teaching.aside))) ?? 1;
    this.#bearing = body.heading+this.#side*friend.turns;
    this.#talk = friend.talks;
    this.says = this.way==='follow' ? friend.says[step] ?? friend.says.bye : '';
  }

  #next(body,on) {
    // Someone who gave up on a step may still do it later, so only look for the ones after it.
    const step = steps.slice(steps.indexOf(this.step)+1).find(s=>!this.#did[s]) ?? '';
    this.#start(body,step);
    on(step ? 'step' : 'end');
  }

  // Somewhere ahead with room, nearer to straight ahead after each miss.
  #spot(body,side,down,least=teaching.least) {
    const share = Math.max(least,teaching.easier**this.#tries++), at = {...body,yaw:body.heading};
    for (const away of [teaching.away,teaching.away*.7]) for (const across of down ? [side,1,-1] : [side,-side]) {
      const p = place(at,away,across*share);
      p.depth = clamp(body.depth+down*share,0,deepest(p));
      if (openWater(p) && clearLine(body,p)) return p;
    }
  }

  #hoop(body,time,on) {
    const {step,ring} = this;
    if (ring) {
      const {ahead,side,down} = from(body,afloat(ring,time));
      if (ahead>.3) return;
      this.ring = null;
      if (Math.hypot(side,down)<teaching.ring) {
        on('ring',ring);
        // Someone who swims through without steering hasn't learnt it yet.
        if (step==='turn') this.#did.turn ||= Math.abs(this.#turned)>teaching.turn/2;
        if (step==='dive') this.#did.dive ||= this.#dived>teaching.dive/2;
      }
    }
    if (this.#did[step] || step==='fish') return;
    const p = this.#spot(body,step==='turn' ? this.#side*teaching.aside : 0,{dive:teaching.down,rise:-body.depth/teaching.least}[step] ?? 0);
    if (p && step==='rise') p.depth = -teaching.above;
    if (p) this.ring = {...p,yaw:Math.atan2(p.x-body.x,body.z-p.z)};
  }

  // A few gold fish just ahead, so that there's always one to catch.
  #bait(body) {
    if (this.treats.some(f=>from(body,f).ahead>0)) return;
    const middle = this.#spot(body,this.#side*teaching.off,0,teaching.gift);
    if (!middle) return;
    const row = {...middle,yaw:Math.atan2(middle.x-body.x,body.z-middle.z)};
    for (let i=0; i<teaching.fish; i++) {
      const p = place(row,i*1.3,0);
      this.treats.push({id:'lesson/'+this.#count++,...p,depth:Math.min(p.depth,deepest(p)),phase:i*2.4,startled:-Infinity});
    }
  }

  #feed(body,time,on) {
    if (!this.treats.length) return;
    this.treats = this.treats.filter(f=>{
      const {x,y,z} = position(f,time);
      if (Math.hypot(x-body.x,y+body.depth,z-body.z)<=reach) {
        on('catch',{f,x,y,z});
        return false;
      }
      return from(body,f).ahead>-guiding.close;
    });
  }

  // The baby turtle keeps its place in front, and goes where the player should.
  #lead(body,clear,dt) {
    if (this.leaving>=1) return void (this.friend = null);
    const f = this.friend ??= {...body,heading:body.heading,yaw:body.heading,turn:0,pitch:0,size:friend.size};
    this.#offset ??= {ahead:-1.5,side:this.#side*1.2,down:.2};
    let way = body.heading, ahead = friend.ahead, side = -this.#side*friend.side, down = 0;
    const fish = this.treats.find(t=>from(body,t).ahead>2);
    if (!this.on) {
      this.#off += dt;
      ahead += 9*this.leaving**2*friend.goes;
      f.size = friend.size*smooth(1,.6,this.leaving);
    } else if (!clear || this.step==='rise') down = -friend.down;
    else if (this.step==='turn') [way,side] = [this.#bearing,0];
    else if (this.step==='dive') down = friend.down;
    else if (fish) {
      way = Math.atan2(fish.x-body.x,body.z-fish.z);
      down = fish.depth-body.depth;
    }
    if (this.#talk>0 && (this.#talk -= dt)<=0) this.says = '';
    let goal = place({...body,yaw:way},ahead,side,down);
    if (!roomFor(goal,.7)) goal = place({...body,yaw:way},ahead*.55,side*.5,down);
    goal.depth = clamp(goal.depth,0,deepest(goal));
    // It's held to the turtle, so it never drops behind when the turtle speeds up.
    const {ahead:a,side:s,down:d} = from(body,goal), o = this.#offset, pace = 1-Math.exp(-friend.quick*dt);
    o.ahead += (a-o.ahead)*pace;
    o.side += (s-o.side)*pace;
    o.down += (d-o.down)*pace;
    const at = place({...body,yaw:body.heading},o.ahead,o.side,o.down), moved = [at.x-f.x,at.z-f.z], far = Math.hypot(...moved);
    const depth = clamp(at.depth,0,deepest(at)), rate = 1-Math.exp(-6*dt);
    if (far>.2*dt) {
      const by = Math.atan2(moved[0],-moved[1])-f.heading, change = Math.atan2(Math.sin(by),Math.cos(by));
      f.heading += change*rate;
      f.turn += (clamp(change*1.6,-1,1)-f.turn)*rate;
      f.yaw = f.heading;
    }
    f.pitch += (clamp((f.depth-depth)/dt*.3,-.6,.6)-f.pitch)*rate;
    Object.assign(f,{x:at.x,z:at.z,depth});
  }
}
