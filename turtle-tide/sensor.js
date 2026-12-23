import { tilting } from './steering.js';

// How far the page is turned from the phone's usual way up. Before iOS 16.4,
// Safari only had the older of these.
const turned = ()=>screen.orientation?.angle ?? window.orientation ?? 0;

// Reads the phone's tilt sensor. `game.tilt` is whether tilting can be used, as far
// as anyone can tell so far. Dragging works whatever happens here.
export function sensor(game,tilt) {
  const Event = window.DeviceOrientationEvent;
  // Browsers leave the sensor out of an ordinary http page, unless it's on localhost.
  // A computer without a touchscreen may have one, but nobody tilts that to steer.
  const usable = !!Event && window.isSecureContext!==false && matchMedia('(any-pointer: coarse)').matches;
  let asks = usable && !!Event.requestPermission, listening = false, heard = false, quiet = 0, last;

  function hear({beta,gamma}) {
    // A computer without the sensor sends one event with nothing in it.
    if (beta==null || gamma==null) return;
    heard = true;
    tilt.read(beta,gamma,turned());
    if (!game.tilt) game.update({tilt:true});
  }
  function listen() {
    listening = true;
    window.addEventListener('deviceorientation',hear);
  }
  if (usable && !asks) listen();
  // A phone that has to ask probably has the sensor, so offer tilting until it's known.
  game.update({tilt:asks});

  return {
    // An iPhone asks the player, and only lets a page ask straight after a tap. Other
    // browsers may do the same. So call this first thing in a click, before waiting
    // for anything. It's only asked once.
    get asks() { return asks; },
    async ask() {
      asks = false;
      try {
        if (await Event.requestPermission()==='granted') return listen();
      } catch { /* It wasn't allowed. */ }
      game.update({tilt:false});
    },
    // Call on every frame, whether or not the turtle is swimming.
    advance(now) {
      const dt = Math.min(.1,(now-(last ?? now))/1000);
      last = now;
      if (!listening) return;
      if (!heard && game.tilt && (quiet += dt)>tilting.missing) game.update({tilt:false});
      tilt.advance(dt);
    }
  };
}
