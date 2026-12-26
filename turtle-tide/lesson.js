import { guiding, reach } from './catching.js';
import { position } from './fish.js';
import { clearLine, deepest, from, openWater, place } from './swim.js';

// "Here's how to swim", as a new player's first dive starts. One picture by the turtle shows how to turn, dive and rise, for the
// way they steer, and ticks each as they do it. A phone that tilts shows tilting and then dragging, never both at once. After
// that come a couple of gold fish, and one reminder about air. Every value is here. Distances are in metres and times in seconds.
export const links = ['learn1','learn2','learn3']; // For trying it with `try`. They're all the same.
export const finished = 4; // What's saved once it's over. Someone partway through an older, longer lesson has less, and gets this one.
export const steps = ['turn','dive','rise'];
export const teaching = {
  wait:1.2, // It comes this long after the countdown, once "Swim!" has gone.
  rest:.4, // Between tilting and dragging.
  cycle:{turn:2.2,dive:1.6,rise:1.6}, // How long the picture shows each.
  firm:.25, // Pressing less than this, from 0 to 1, doesn't count.
  does:.45, // Pressing for this long in all gets the tick.
  least:3, // It stays this long, even if the player does everything at once.
  most:7, // It goes on after this long, whatever happens,
  more:1.5, // or this much later for someone who has started.
  praise:1.2, // How long "You did it!" shows.
  fish:2,
  tries:3, // They come again if they're missed, up to this many times in all.
  away:11, // How far ahead they are,
  off:2, // and how far to the side.
  easier:.6, // Each new try is this much closer to straight ahead.
  air:55, // With this much oxygen left it says how to come up, once,
  refill:75 // unless they've already come up with less than this. Before that it's only trying it out.
};

// Each way of steering has its own words. They say what to do first, and then what happens. The start screen and the
// ocean book use the same ones.
export const words = {
  turn:{keys:'Press ← or → to turn',drag:'Slide sideways to turn',tilt:'Lean sideways to turn'},
  dive:{keys:'Press ↑ to dive',drag:'Push forward to dive',tilt:'Tilt forward to dive'},
  rise:{keys:'Press ↓ to rise for air',drag:'Pull back to rise for air',tilt:'Tilt back to rise for air'}
};
export const titles = {first:'Here’s how to swim',next:'Or use your finger',done:'You did it!'};

// The longest it can take, with someone who starts each picture and never finishes it.
export const longest = pictures=>teaching.wait+pictures*(teaching.most+teaching.more)+(pictures-1)*teaching.rest;

const none = ()=>({turn:0,dive:0,rise:0});

export class Lesson {
  step = 'turn'; // Which of `steps` the picture shows, or '' once it's over.
  way = 'drag'; // Whose picture and words to show: 'keys', 'drag' or 'tilt'.
  second = false; // Whether it's dragging, for someone who has been shown tilting.
  help = false; // Whether the picture shows.
  done = false; // Whether it says "You did it!"
  steered = false; // Whether the player has touched the controls.
  treats = []; // Gold fish that it brought.
  reminded = false; // Whether they've read about coming up for air.
  #tilts = false; #did = {keys:none(),drag:none(),tilt:none()};
  #age = -teaching.wait; #shown = 0; #showing = 0; #cheer = 0;
  #tries = 0; #count = 0; #fed = false; #aired = false; #level = Infinity; #how = 'drag';

  get on() { return !!this.step; }
  // Whether the player has done one of `steps`.
  has(step) { return this.#did[this.way][step]>=teaching.does; }
  get title() { return this.done ? titles.done : this.second ? titles.next : titles.first; }
  // What to say about air, or ''.
  get words() { return this.on || this.#aired || this.reminded || this.#level>teaching.air ? '' : words.rise[this.#how]; }

  // `across` and `down` are the steering, and `how` is the way they steer. `tilts` is false once they've turned tilting off. `air` is how much oxygen is left. `clear` is false
  // while anything matters more, such as low oxygen. `on` hears about 'catch', 'done' and 'end'.
  advance(body,{across=0,down=0,breathing=false,air=Infinity,clear=true,time=0,how='drag',tilts=true},dt,on=()=>{}) {
    this.#how = how;
    this.#aired ||= breathing && this.#level<teaching.refill;
    this.#level = breathing ? Infinity : air;
    this.steered ||= !!(across || down);
    if (this.on) {
      this.#tilts = tilts && (this.#tilts || how==='tilt');
      this.second &&= tilts;
      // It's tilting first, even if a thumb brushes the screen.
      if (!this.done) this.way = this.second ? 'drag' : how!=='keys' && this.#tilts ? 'tilt' : how;
      // It counts for the way they steer, so someone who has found dragging already isn't shown it. A breath hides the picture, but not what they do.
      if (this.#shown && !this.done) {
        const did = this.#did[how];
        if (Math.abs(across)>=teaching.firm) did.turn += dt;
        if (Math.abs(down)>=teaching.firm) did[down>0 ? 'dive' : 'rise'] += dt;
      }
      if (clear) this.#teach(dt,on);
      else this.help = this.done = false;
    } else if (clear) this.#bait(body);
    this.#feed(body,time,on);
  }

  // The player pressed Skip.
  skip() { this.#end(); }

  // The dive has carried on after a pause, so there has to be time to see the picture again.
  again() {
    this.#shown = this.#showing = 0;
    this.help = false;
  }

  #teach(dt,on) {
    if ((this.#age += dt)<0) return;
    if (this.#cheer>0) {
      this.help = false;
      this.done = true;
      if ((this.#cheer -= dt)<=0) this.#next(on);
      return;
    }
    this.help = true;
    this.#shown += dt;
    const left = steps.filter(s=>!this.has(s));
    if (!left.length) {
      if (this.#shown<teaching.least) return;
      this.#cheer = teaching.praise;
      return on('done');
    }
    if (this.#shown>=teaching.most+(left.length<steps.length ? teaching.more : 0)) return this.#next(on);
    this.#showing += dt;
    if (left.includes(this.step) && this.#showing<teaching.cycle[this.step]) return;
    // The next one that they haven't done.
    const at = steps.indexOf(this.step);
    this.step = left.find(s=>steps.indexOf(s)>at) ?? left[0];
    this.#showing = 0;
  }

  #next(on) {
    const dragged = steps.every(s=>this.#did.drag[s]>=teaching.does);
    if (this.way!=='tilt' || dragged) {
      this.#end();
      return on('end');
    }
    this.second = true;
    this.way = 'drag';
    this.step = steps[0];
    this.help = this.done = false;
    this.#age = -teaching.rest;
    this.#shown = this.#showing = this.#cheer = 0;
  }

  #end() {
    this.step = '';
    this.help = this.done = false;
  }

  // A couple of gold fish just ahead, nearer to straight ahead after each miss.
  #bait(body) {
    if (this.#fed || this.treats.length || this.#tries>=teaching.tries) return;
    const share = teaching.easier**this.#tries, at = {...body,yaw:body.heading};
    const spots = [teaching.away,teaching.away*.7].flatMap(away=>[1,-1].map(side=>place(at,away,side*teaching.off*share)));
    const middle = spots.find(p=>{
      p.depth = Math.min(Math.max(1,body.depth),deepest(p));
      return openWater(p) && clearLine(body,p);
    });
    if (!middle) return;
    this.#tries++;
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
        this.#fed = true;
        on('catch',{f,x,y,z});
        return false;
      }
      return from(body,f).ahead>-guiding.close;
    });
  }
}
