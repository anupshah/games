import { animals } from './encounters.js';
import { attacking, hunting } from './hunting.js';
import { clamp, from, near, step } from './swim.js';

// Every value that sets when the player hears about a dangerous animal, and how
// near it counts as, is here. Distances are in metres and times in seconds.
export const warning = {
  soon:6.5, // It warns about an animal in view that's this far away at the turtle's speed.
  close:14, // Nearer than this it warns even when the animal is off the screen.
  above:28, // An animal above a turtle on its way up counts from as far off as this, because the turtle gets there so soon.
  passed:1.5, // It ends once the animal is this far behind the turtle.
  grace:.6, // It carries on this long after the animal goes out of view.
  heard:54, // The music for a shark starts from this far off, quietly, so it has time to build. That's as soon as one comes, before it's in view.
  touching:1.1, // `near` is 1 from here in.
  rise:.25, // How quickly `near` follows a danger that's coming closer,
  fall:.7, // and how quickly it clears.
  attack:[.55,.35], // `near` goes at least this much of the way to 1 once a great white goes for the turtle. `biting` takes this long to follow it.
  crowd:10, // In a wall of jellyfish it only hears about the ones that are close, and the music builds from this near.
  lessons:3 // Each kind is explained in words this many times, over any number of dives. After that the sign is enough.
};
// None of these mentions a key or a finger, because any way of steering will do.
export const words = {
  jellyfish:'Jellyfish sting!\nSwim around it',
  bunch:'Jellyfish sting!\nSwim around them',
  shark:'Watch out! A shark!\nSwim around it',
  white:'A great white shark!', // What to do comes as it turns to bite, a moment later.
  bite:'Watch out!\nSwerve away!', // This shows every time, however many have been explained.
  race:'Watch out! A shark!' // There's less time to read in a race.
};

// Watches the current group of animals for one the player should steer around.
export class Danger {
  near = 0; // How near the danger is: 0 for none, and up to 1 as it reaches the turtle.
  coming = 0; // How near a shark is to being warned about, from 0 to 1, for its music.
  kind = ''; // 'shark' or 'jellyfish' from when it warns until `near` is back to 0.
  target = null; // The animal to point at, while the warning lasts.
  words = '';
  biting = 0; // From 0 to 1 as a great white goes for the turtle.
  alarm = ''; // The words for that, while it lasts.
  #group = null; #said = ''; #unseen = 0; #was; #climb = 0;

  // `learnt` is how many times each kind has been explained before.
  advance(body,group,learnt) {
    const risky = group && animals[group.kind].danger;
    if (group!==this.#group) {
      this.#group = group;
      this.target = null;
      this.#said = '';
    }
    // How fast the turtle is going up, in metres a second.
    this.#climb += (((this.#was ?? body.depth)-body.depth)/step-this.#climb)*(1-Math.exp(-6*step));
    this.#was = body.depth;
    const reach = group?.crowd ? warning.crowd : risky ? Math.min(animals[group.kind].sight,warning.soon*body.speed) : 0;
    this.#choose(body,risky ? group.members : [],reach);
    const {target} = this;
    if (target && !this.#said) {
      this.#said = group.crowd || learnt[group.kind]>=warning.lessons ? '-' // A wall has its own words.
        : group.racing ? words.race : group.breed===hunting.breed ? words.white : group.kind==='jellyfish' && group.members.length>1 ? words.bunch : words[group.kind];
    }
    // Only for one that's swimming closer and hasn't been warned about, so it never starts again behind the turtle.
    const next = risky && group.kind==='shark' && !group.racing && !this.#said ? group.members.filter(m=>m.closing && from(body,m).ahead>0) : [];
    const early = target ? (this.coming>0 ? 1 : 0) : clamp((warning.heard-Math.min(...next.map(m=>m.distance)))/(warning.heard-reach),0,1);
    this.coming = near(this.coming,early,step,early>this.coming ? warning.rise : warning.fall);
    if (!early && this.coming<.01) this.coming = 0;
    if (target) this.kind = group.kind;
    const attacks = !!target && attacking(target), [least,takes] = warning.attack;
    this.alarm = attacks ? words.bite : '';
    if (attacks) this.#said = '-'; // Its name doesn't come back once it has missed.
    this.words = target && this.#said!=='-' ? this.#said : '';
    this.biting = near(this.biting,attacks ? 1 : 0,step,attacks ? takes : warning.fall);
    if (!attacks && this.biting<.004) this.biting = 0;
    const close = target ? clamp((reach-target.distance)/(reach-warning.touching),0,1) : 0, wanted = target ? close+(1-close)*least*this.biting : 0;
    this.near = near(this.near,wanted,step,wanted>this.near ? warning.rise : warning.fall);
    if (!target && this.near<.004) {
      this.near = 0;
      this.kind = '';
    }
  }

  // Stay with one animal unless another is clearly nearer, so the sign doesn't jump about.
  #choose(body,members,reach) {
    const was = this.target;
    this.#unseen = was && !was.visible ? this.#unseen+step : 0;
    const stays = m=>m===was && m.distance<reach*1.15 && (this.#unseen<warning.grace || m.distance<warning.close*1.15);
    const soon = clamp(warning.close*Math.hypot(body.speed,Math.max(0,this.#climb))/body.speed,warning.close,warning.above);
    let least = Infinity;
    this.target = null;
    for (const m of members) {
      const {ahead,side} = from(body,m);
      if (ahead<-warning.passed) continue;
      const close = m.depth<body.depth-2 && Math.abs(side)<ahead ? soon : warning.close;
      if (!stays(m) && !(m.distance<=reach && (m.visible || m.distance<=close))) continue;
      const cost = m.distance-(m===was ? 3 : 0);
      if (cost<least) [this.target,least] = [m,cost];
    }
  }
}
