import { clamp, near, smooth, turned } from '../sea/sand.js';

// How an animal turns so that the camera of "Show me" can see its face. Everything that the camera goes to does this, in its own way.
// Angles are in radians, distances in metres and times in seconds.
export const posing = {
  starts:.2, // It begins this long after the camera gets there.
  rises:.6, // A small fish that's down in the coral comes up this far above it to be seen.
  // `off` is how far from head-on it stops, so that its own shape shows too. `most` is the fastest it turns, and `swims` is how fast it
  // goes meanwhile, so that it comes round in a small curve. Without that it turns on the spot.
  fish:{off:.8, most:3.4, swims:.24}, // Any small fish of the reef.
  octopus:{off:0, most:3.2},
  seahorse:{off:.85, most:3},
  puffer:{off:.45, most:2.8, swims:.35},
  lionfish:{off:.7, most:2.6, swims:.4},
  boxfish:{off:.75, most:3, swims:.3},
  garibaldi:{off:.75, most:3, swims:.45},
  stingray:{off:.5, most:2.2, swims:.6}
  // The otter and the moray eel turn to the camera the way they turn to the turtle, in otter.js and curious-fish.js.
};

// One turn to the camera. `spin` is how fast it's turning now, and `speed` how fast it should be going, the way it faces.
export class Pose {
  speed = 0;
  left = Math.PI; // How far it still has to turn.
  #how; #side = 0;
  constructor(kind,spin=0) {
    this.#how = posing[kind] ?? posing.fish;
    this.spin = spin;
  }
  // `eye` is the camera. Returns how much to turn by now.
  turn({x,z,yaw},eye,dt) {
    const {off,most,swims=0} = this.#how, to = Math.atan2(eye.x-x,z-eye.z)-yaw;
    // It stops on whichever side it gets to first.
    this.#side ||= Math.abs(turned(to-off))<Math.abs(turned(to+off)) ? -1 : 1;
    this.left = turned(to+this.#side*off);
    this.spin = near(this.spin,clamp(this.left*3.2,-most,most),dt,.12);
    this.speed = swims*smooth(.1,.9,Math.abs(this.left));
    return this.spin*dt;
  }
}
