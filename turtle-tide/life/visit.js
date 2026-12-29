import { Looking } from './alongside.js';
import { Invitation } from './face.js';
import { Approach, begins, busier, Pilot, piloting } from './pilot.js';
import { gazeAt } from '../people/meeting.js';
import { near, smooth, turned } from '../sea/sand.js';
import { from, step } from '../turtle/swim.js';

// A guided visit to one thing: a whale shark or the submarine. The words ask the player to swim close, and then pilot.js takes the turtle to
// its place beside it and keeps it there, while the view swings round to show the two together. Each one is only visited once.
//
// `how` says where and how long:
//   text, further   the words, and how much further off than usual they come
//   eye, past, same where its face is ahead of its middle, how far ahead is past it, and how much the same way the turtle has to go
//   close           how near the turtle has to be for a visit to start once the words have stopped, if that isn't as usual
//   tail, front     the view swings round once the turtle is between these, along it,
//   out, tall       and no further than this to the side, or above and below
//   face, aside, lower   where the turtle stops: ahead of its middle, out from its middle and below it
//   round           the places to go round it by, ahead of its middle and to the right
//   starts, looks   how far round the view has to be before anything happens, and how long the turtle stays then
export class Visit {
  invitation = new Invitation();
  age = -1; // How long the turtle has been in its place, or less than 0.
  done = true; // Whether this one's visit is over.
  count = 0; // How many whole visits there have been.
  still = false; // Whether motion is reduced.
  // What the turtle does as it waves, in the same terms as a Meeting. `motion.js` uses either.
  friend = {nuzzle:0,toward:0,side:1,wave:0,flipper:1,gaze:0};
  #how; #looking; #pilot = new Pilot(); #approach;

  // `angles` are how far round the view goes, as `looking` in alongside.js has them.
  constructor(how,angles) {
    this.#how = how;
    this.#looking = new Looking(angles);
  }

  // A new one has come,
  begin() {
    this.#approach = new Approach();
    this.done = false;
  }
  // or gone.
  drop() {
    this.done = true;
    this.age = -1;
    this.friend.wave = this.#looking.amount = 0;
    this.invitation.drop();
  }

  // Whether the game is steering the turtle.
  get on() { return this.#pilot.on; }
  // Whether the turtle is on its way to it and hasn't visited it yet. Anything else that came would send it away unseen.
  get coming() { return !this.done && this.#approach.on; }
  // The side of it that the turtle is on: 1 is the right.
  get side() { return this.#looking.side; }
  // How far round the view is, from 0 to 1.
  get amount() { return this.#looking.amount; }
  // Which way the view faces, for a turtle that's `along` metres in front of its middle.
  yaw(turtle,m,along) { return this.#looking.yaw(turtle,m,along,this.still); }

  // Call it in each step while there's one about.
  approach(turtle,m,dt) { this.#approach.advance(turtle,[m],dt,!this.done && !this.on); }

  // The turtle waves the flipper on the side of `eye`, and looks at it.
  wave(turtle,eye,on,dt) {
    const {friend} = this, resting = friend.wave<.001;
    if (on && resting) friend.flipper = from(turtle,eye,turtle.yaw).side<0 ? -1 : 1;
    if (on || !resting) friend.gaze = resting ? gazeAt(turtle,eye,friend.flipper) : near(friend.gaze,gazeAt(turtle,eye,friend.flipper),dt,.25);
    friend.wave = near(friend.wave,on ? this.still ? .65 : 1 : 0,dt,on || this.on ? .28 : .12);
    if (!on && friend.wave<.001) friend.wave = 0;
  }

  // The turtle's speed. `m` is the one to visit, if there is one, and `parts` gives the spheres that fill it. `across` and `vertical` are what
  // the player steers, `ready` is whether a visit can start, `asks` is whether the words can come, and the rest is as in `busier`.
  pace(turtle,speed,m,parts,{across=0,vertical=0,ready=true,still=false,asks=true,...needs}) {
    this.still = still;
    const {invitation} = this, pilot = this.#pilot, how = this.#how;
    const busy = busier(needs), about = !!m && !m.leaving && m.clear>.5, owed = about && !this.done;
    pilot.release(turtle,across,vertical,busy);
    if (pilot.on && (busy || !about)) pilot.end();
    if (owed && ready && !busy && !pilot.on && begins(turtle,{called:invitation.called,distance:m.distance,close:asks ? piloting.close : how.close,air:needs.air,vertical})) this.#start(turtle,m);
    this.#looking.advance(pilot.on && (this.age>=0 || this.#close(turtle,m)),step);
    if (pilot.on) this.#guide(turtle,m,parts);
    else this.age = -1;
    if (pilot.on) invitation.finish(this.age>=0);
    else {
      const {eye,past,further,same} = how, face = m && {x:m.x+eye*Math.sin(m.yaw),z:m.z-eye*Math.cos(m.yaw),depth:m.depth};
      invitation.advance(turtle,how.text,owed && asks && !busy ? [{m,face,front:past,further,same}] : []);
    }
    return pilot.on ? pilot.speed : pilot.eased(speed);
  }
  #close(turtle,m) {
    const {ahead,side,down} = from(m,turtle,m.yaw), {tail,front,out,tall} = this.#how;
    return ahead>tail && ahead<front && Math.abs(side)<out && Math.abs(down)<tall;
  }
  #start(turtle,m) {
    const {side} = from(m,turtle,m.yaw), pilot = this.#pilot;
    // One that's in line with it goes to the side that it's already turned to.
    pilot.hand = Math.sign(Math.abs(side)>1 ? side : turned(turtle.heading-m.yaw)) || 1;
    pilot.start(turtle);
    this.#looking.begin(pilot.hand);
    this.age = -1;
  }
  #guide(turtle,{x,z,depth,yaw},parts) {
    const pilot = this.#pilot, {face,aside,lower,round,starts,looks} = this.#how;
    const flies = pilot.fly(turtle,{x,z,depth,yaw},()=>({stops:piloting.wider.map(wider=>[face,pilot.hand*(aside+wider),lower]),parts:parts(),round}),this.age>=0);
    if (this.age>=0) this.age += step;
    else if (pilot.there && this.#looking.amount>starts) this.age = 0;
    const whole = this.age>looks;
    if (whole) this.count++;
    if (!flies || whole) this.swimOn();
  }
  // The visit is over, or the player would rather swim.
  swimOn() {
    if (!this.on) return;
    this.done = true;
    this.age = -1;
    this.#pilot.finish();
    this.invitation.drop();
  }
  // What to steer instead of `across` and `down`, or undefined.
  steer(turtle,across,down) { return this.#pilot.steer(turtle,across,down); }
  // How far the view has swung round, eased.
  get blend() { return smooth(0,1,this.#looking.amount); }
}
