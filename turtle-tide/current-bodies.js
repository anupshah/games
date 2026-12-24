import { river, way } from './current.js';
import { between } from './sand.js';
import { most, turtleBodies } from './turtle-bodies.js';
import { swirl, vortex } from './vortex.js';

// How the great current is drawn: the same turning tunnel of water as round a fast ride, seen from outside as well as from inside, and the other
// turtles in it. Its fish are drawn with all the others.
const seen = {
  behind:46, // How far back along it it's drawn for a turtle outside. Inside it's as far as in a fast ride.
  outside:.95, inside:.62, // How bright it is.
  far:60 // It isn't drawn from further away than this.
};

export function currentBodies(scene,{solid,uniforms},player) {
  const water = vortex(scene,uniforms), drawTurtles = turtleBodies(scene,solid,player,Math.min(most,3));
  let ready = 0;
  return {
    draw(current,time,still) {
      // Drawn once as the game starts, too faint to see, so that nothing waits for it later.
      const first = ready++<2, near = current.gap<seen.far, {inside,much,s} = current;
      if (near || first) water.draw(way,s,{long:river.long,radius:river.wide,much:first && !near ? .02 : much*between([seen.outside,seen.inside],inside),
        time,still,behind:between([seen.behind,swirl.behind],inside),outside:1-inside});
      else water.hide();
      drawTurtles(current.turtles.filter(m=>m.shown>.02),time);
    }
  };
}
