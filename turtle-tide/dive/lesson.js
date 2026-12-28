import { stayFor } from '../screen/reading.js';
import { guiding, reach } from '../turtle/catching.js';
import { position } from '../life/fish.js';
import { clamp, clearLine, deepest, from, openWater, place, turnRate } from '../turtle/swim.js';

// A new player's first dive teaches turning, diving, catching a fish and coming up for a breath, with a picture by the
// turtle for each. Someone who already does them sees no pictures. A phone that tilts teaches tilting first, and then
// dragging, never both at once. Every value is here. Distances are in metres and times in seconds.
export const links = ['learn1','learn2','learn3']; // For trying it with `try`. They're all the same.
export const steps = ['turn','dive','fish','rise']; // What's saved as learnt.
export const finished = steps.length;
// The order they're taught in. The second turn and dive are by dragging, after the fish has given time to try tilting.
const order = [['turn'],['dive'],['fish'],['turn',true],['dive',true],['rise']];
export const other = 'Other way!';
export const did = {turn:'You turned!',dive:'You dived!',fish:'You caught one!',rise:'You got some air!'};
export const teaching = {
  // Turning, going down and going up this much without a picture means that the player already can.
  turn:40*Math.PI/180,
  dive:1.6,
  climb:1,
  floor:.6, // Near the sand, pressing to dive for this long is enough.
  sure:2, // Once a picture has shown, it takes this many times more diving and climbing to end the lesson early.
  wait:1.2, // The first picture comes this long after the opening dive, once "Swim!" has gone. Someone who already turns by then doesn't see it.
  next:.4, // After that they come this soon.
  find:5, // For the fish it's this long, if nothing before it needed a picture.
  able:10, // For going up it's this long, if they've already shown they can.
  cycle:{turn:2.8,dive:1.9,fish:2,rise:1.9}, // How long the movement in each picture takes.
  times:2, // A picture stays for at least this many of them,
  rate:2, // and for as long as its words take at this many a second. Older children read about 3.
  notice:.6, // This long is added to that, to notice it and look.
  does:1.2, // The player has to do it for this long, and not only start to.
  firm:.25, // Pressing less than this, from 0 to 1, doesn't count.
  wrong:.6, // After this long the wrong way it comes at once,
  other:stayFor(other,3), // and says so for this long.
  praise:stayFor(Object.values(did),1.8), // How long the tick and what the player did show for.
  rest:.4, // Between one step and the next.
  most:{turn:12,dive:12,fish:10,rise:12}, // It goes on after this long, whatever happens.
  again:8, // By dragging, after tilting, each goes on after this long. Everything still fits in before oxygen is low.
  fish:3,
  away:11, // How far ahead the fish are,
  off:2, // and how far to the side.
  easier:.6, // Each new try is this much closer to straight ahead,
  least:.3 // down to this share, so that they come to someone who does nothing.
};

// Each way of steering has its own words. They say what to do first, and then what happens. The start screen and the
// ocean book use the same ones.
export const words = {
  turn:{keys:'Press ← or → to turn',drag:'Slide sideways to turn',tilt:'Lean sideways to turn'},
  dive:{keys:'Press ↑ to dive',drag:'Push forward to dive',tilt:'Tilt forward to dive'},
  fish:{keys:'Catch the gold fish!',drag:'Catch the gold fish!',tilt:'Catch the gold fish!'},
  rise:{keys:'Press ↓ to rise for air',drag:'Pull back to rise for air',tilt:'Tilt back to rise for air'}
};
// Over the words, so that someone who has just learnt to tilt knows why it's asking again.
export const titles = {first:'Here’s how to swim',next:'Or use your finger'};

// How long a picture stays, even if the player does it at once.
export const least = (step,how)=>teaching.notice+Math.max(teaching.times*teaching.cycle[step],words[step][how].split(' ').length/teaching.rate);

export class Lesson {
  step = ''; // One of `steps`, or '' once it's over.
  drag = false; // Whether it's teaching dragging to someone who has been shown tilting.
  way = 'drag'; // Whose picture and words to show: 'keys', 'drag' or 'tilt'.
  help = false; // Whether the picture shows,
  wrong = false; // and also says "Other way!".
  done = false; // Whether it shows that the player has done it.
  helped = false; // Whether a picture has ever shown.
  steered = false; // Whether the player has touched the controls.
  treats = []; // Gold fish that it brought.
  #done = {}; #seen = {}; #turned = 0; #dived = 0; #climbed = 0; #pressed = 0; #fed = false; #all; #high = false;
  #at = 0; #how = 'drag'; #tilts = false; #tilted = false; #dragged = {turn:0,dive:0};
  #age = 0; #shown = 0; #doing = 0; #deep = 0; #cheer = 0; #wrong = 0; #told = 0; #tries = 0; #count = 0; #was;

  // `from` is how many steps the player finished in an earlier dive. With `all`, every picture shows, even to someone who can play.
  constructor({from=0,all=false}={}) {
    this.#all = all;
    this.#at = from<steps.length ? order.findIndex(([s])=>s===steps[from]) : order.length;
    this.step = steps[from] ?? '';
    this.#age = -(from ? teaching.rest : 0);
  }

  get on() { return !!this.step; }
  get title() { return this.drag ? titles.next : titles.first; }
  // How far the player has got with this step, from 0 to 1.
  get progress() {
    if (this.#done[this.#key]) return 1;
    if (this.step==='rise') return this.#deep ? clamp(1-this.#was/this.#deep,0,1) : 0;
    return Math.min(1,this.#doing/teaching.does);
  }

  // `across` and `down` are the steering, and `entering` is the dive after the countdown, which steers itself. `caught` is
  // how many fish the player has just caught. `clear` is false while anything matters more, such as low oxygen. `how` is the
  // way they steer, and `tilts` is false once they've turned tilting off. `on` hears about 'catch', 'step', 'done' and 'end'.
  advance(body,{across=0,down=0,entering=false,caught=0,breathing=false,clear=true,time=0,how='drag',tilts=true},dt,on=()=>{}) {
    if (this.on) {
      this.#how = how;
      this.#tilts = tilts && (this.#tilts || how==='tilt');
      // The rest of the pictures are of dragging by then, so there's no need for a second lesson.
      if (!tilts) this.#tilted = false;
      // Turning and diving are taught by tilting first, even if a thumb brushes the screen. The rest goes with the steering.
      const first = this.step==='turn' || this.step==='dive';
      this.way = this.drag ? 'drag' : first && how!=='keys' && this.#tilts ? 'tilt' : how;
      this.#notice(body,across,down,entering,caught,breathing,dt);
      if (!clear || entering) this.#hush();
      else if (this.#cheer>0) this.#praise(body,dt,on);
      else this.#teach(body,across,down,dt,on);
    }
    this.#feed(body,time,on);
  }

  // The player pressed Skip.
  skip() {
    this.#start(order.length);
    this.treats = [];
  }

  // The dive has carried on after a pause, so there has to be time to see the picture again.
  again() { this.#hush(); }

  #notice(body,across,down,entering,caught,breathing,dt) {
    const sank = body.depth-(this.#was ?? body.depth), {step} = this, pressed = Math.abs(down)>=teaching.firm;
    this.#was = body.depth;
    this.#high = body.depth<.3;
    this.steered ||= !!(across || down);
    // What they do without a picture for it, in any order.
    if (!this.#seen.turn) this.#turned += Math.abs(across)*turnRate*dt;
    if (!entering && down>0 && !this.#seen.dive) {
      this.#dived += Math.max(0,sank);
      this.#pressed = deepest(body)-body.depth<.15 ? this.#pressed+dt : 0;
    }
    // Going up before the first dive may be a mistake.
    if (down<0 && !this.#seen.rise && (this.#sank || this.#done.dive)) this.#climbed += Math.max(0,-sank);
    this.#fed ||= caught>0 && this.#turned>=teaching.turn && this.#sank; // The first ones are straight ahead of someone who does nothing.
    if (this.#how==='drag') {
      this.#dragged.turn += Math.abs(across)*turnRate*dt;
      if (!entering && down>0) this.#dragged.dive += Math.max(0,sank);
    }
    // And what they do with one. Tilting doesn't count for a picture of dragging.
    if (!this.help || !this.#counts) return;
    if (step==='turn' && Math.abs(across)>=teaching.firm || step==='dive' && down>0 && pressed) this.#doing += dt;
    if (this.#doing>=teaching.does || step==='fish' && caught>0 || step==='rise' && breathing) this.#done[this.#key] = true;
  }

  get #key() { return this.drag ? this.step+' drag' : this.step; }
  get #counts() { return !this.drag || this.#how==='drag'; }
  get #sank() { return this.#dived>=teaching.dive || this.#pressed>=teaching.floor; }
  // Whether they've gone up by themselves before any picture showed. One then comes later.
  get #able() { return !this.helped && !this.#all && this.#climbed>=teaching.climb; }

  #knows(step,drag) {
    // Only after a picture of tilting, and not to someone who has found dragging for themselves.
    if (drag) return !this.#tilted || this.#how==='keys' || !this.#all && this.#dragged[step]>=teaching[step];
    if (step==='rise' && this.#high) return true; // They're there already.
    if (this.#all) return false;
    if (this.helped) return this.#dived>=teaching.sure*teaching.dive && this.#climbed>=teaching.sure*teaching.climb;
    return {turn:this.#turned>=teaching.turn,dive:this.#sank,fish:this.#fed,rise:this.#able && this.step!=='rise'}[step];
  }

  // Whatever has come first ends the picture, which then starts again from the beginning. A breath in the last step is what it asked for.
  #hush() {
    this.help = this.wrong = this.done = false;
    this.#told = this.#wrong = 0;
    if (!this.#done[this.#key]) this.#shown = this.#doing = 0;
  }

  #teach(body,across,down,dt,on) {
    const {step,way} = this, enough = least(step,way), key = this.#key, most = this.drag ? teaching.again : teaching.most[step];
    this.#age += dt;
    if (this.#age<0) return;
    const done = this.#done[key];
    if (done && (!this.help || this.#shown>=enough)) {
      this.#cheer = Math.max(teaching.praise,enough-this.#shown);
      on('done');
      return this.#praise(body,0,on);
    }
    if (!this.#seen[key] && this.#knows(step,this.drag)) return this.#next(on);
    if (this.#age>most && !done && (!this.help || this.#shown>=enough) && !(step==='rise' && down<0)) return this.#next(on);
    if (step==='fish' && !done) this.#bait(body);
    const away = !done && this.#counts && (step==='dive' ? down<0 : step==='rise' && down>0);
    this.#wrong = away ? this.#wrong+dt : 0;
    if (this.#wrong>teaching.wrong) this.#told = teaching.other;
    this.#told = done ? 0 : Math.max(0,this.#told-dt);
    this.wrong = this.#told>0;
    const wait = this.helped || this.#all ? teaching.next : step==='rise' && this.#able ? teaching.able : step==='fish' ? teaching.find : teaching.wait;
    if (!this.help && (this.wrong || this.#age>=wait)) {
      this.help = this.helped = this.#seen[key] = true;
      this.#tilted ||= way==='tilt';
      this.#deep = body.depth;
    }
    if (this.help) this.#shown += dt;
    this.#deep = Math.max(this.#deep,body.depth);
  }

  #praise(body,dt,on) {
    this.help = this.wrong = false;
    this.done = true;
    if ((this.#cheer -= dt)<=0) this.#next(on);
  }

  #start(at) {
    this.#at = at;
    [this.step = '',this.drag = false] = order[at] ?? [];
    this.help = this.wrong = this.done = false;
    this.#wrong = this.#told = this.#tries = this.#pressed = this.#shown = this.#doing = this.#deep = this.#cheer = 0;
    this.#age = -teaching.rest;
  }

  #next(on) {
    let at = this.#at+1;
    while (at<order.length && this.#knows(...order[at])) at++;
    this.#start(at);
    on(this.on ? 'step' : 'end');
  }

  // A few gold fish just ahead, so that there's always one to catch. They're nearer to straight ahead after each miss.
  #bait(body) {
    if (this.treats.some(f=>from(body,f).ahead>0)) return;
    const share = Math.max(teaching.least,teaching.easier**this.#tries++), at = {...body,yaw:body.heading};
    const spots = [teaching.away,teaching.away*.7].flatMap(away=>[1,-1].map(side=>place(at,away,side*teaching.off*share)));
    const middle = spots.find(p=>{
      p.depth = Math.min(body.depth,deepest(p));
      return openWater(p) && clearLine(body,p);
    });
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
}
