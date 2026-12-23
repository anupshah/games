import { animals } from './encounters.js';
import { clamp, step } from './swim.js';

// Every value that sets when the player hears about a dangerous animal, and how
// near it counts as, is here. Distances are in metres and times in seconds.
export const warning = {
  soon:6.5, // It warns about an animal in view that's this far away at the turtle's speed.
  close:14, // Nearer than this it warns even when the animal is off the screen.
  passed:1.5, // It ends once the animal is this far behind the turtle.
  grace:.6, // It carries on this long after the animal goes out of view.
  touching:1.1, // `near` is 1 from here in.
  rise:.25, // How quickly `near` follows a danger that's coming closer,
  fall:.7, // and how quickly it clears.
  lessons:3 // Each kind is explained in words this many times, over any number of dives. After that the sign is enough.
};
// None of these mentions a key or a finger, because any way of steering will do.
export const words = {
  jellyfish:'Jellyfish sting!\nSwim around it',
  bunch:'Jellyfish sting!\nSwim around them',
  shark:'Watch out! A shark!\nSwim around it',
  race:'Watch out! A shark!' // There's less time to read in a race.
};

const ahead = (body,m)=>(m.x-body.x)*Math.sin(body.heading)-(m.z-body.z)*Math.cos(body.heading);

// Watches the current group of animals for one the player should steer around.
export class Danger {
  near = 0; // How near the danger is: 0 for none, and up to 1 as it reaches the turtle.
  kind = ''; // 'shark' or 'jellyfish' from when it warns until `near` is back to 0.
  target = null; // The animal to point at, while the warning lasts.
  words = '';
  #group = null; #said = ''; #unseen = 0;

  // `learnt` is how many times each kind has been explained before.
  advance(body,group,learnt) {
    const risky = group && animals[group.kind].danger;
    if (group!==this.#group) {
      this.#group = group;
      this.target = null;
      this.#said = '';
    }
    const reach = risky ? Math.min(animals[group.kind].sight,warning.soon*body.speed) : 0;
    this.#choose(body,risky ? group.members : [],reach);
    const {target} = this;
    if (target && !this.#said) {
      this.#said = learnt[group.kind]>=warning.lessons ? '-'
        : group.racing ? words.race : group.kind==='jellyfish' && group.members.length>1 ? words.bunch : words[group.kind];
    }
    this.words = target && this.#said!=='-' ? this.#said : '';
    if (target) this.kind = group.kind;
    const wanted = target ? clamp((reach-target.distance)/(reach-warning.touching),0,1) : 0;
    this.near += (wanted-this.near)*(1-Math.exp(-step/(wanted>this.near ? warning.rise : warning.fall)));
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
    let least = Infinity;
    this.target = null;
    for (const m of members) {
      if (ahead(body,m)<-warning.passed) continue;
      if (!stays(m) && !(m.distance<=reach && (m.visible || m.distance<=warning.close))) continue;
      const cost = m.distance-(m===was ? 3 : 0);
      if (cost<least) [this.target,least] = [m,cost];
    }
  }
}
