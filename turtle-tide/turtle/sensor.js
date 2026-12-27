import { tilting } from './steering.js';

// How far the page is turned from the phone's usual way up. Before iOS 16.4,
// Safari only had the older of these.
const turned = ()=>screen.orientation?.angle ?? window.orientation ?? 0;

// Reads the phone's tilt sensor. `game.tiltable` is whether the phone can feel tilting, as far
// as anyone can tell so far. `game.tilt` is whether it steers, which the player can turn
// off with `game.tilting`. Dragging works whatever happens here.
export function sensor(game,tilt) {
  const Event = window.DeviceOrientationEvent;
  // Browsers leave the sensor out of an ordinary http page, unless it's on localhost.
  // A computer without a touchscreen may have one, but nobody tilts that to steer.
  const usable = !!Event && window.isSecureContext!==false && matchMedia('(any-pointer: coarse)').matches;
  let asks = usable && !!Event.requestPermission, allowed = usable && !asks, listening = false, heard = false, quiet = 0, last;
  // A phone that has to ask probably has the sensor, so offer tilting until it's known.
  let can = asks;

  function hear({beta,gamma}) {
    // A computer without the sensor sends one event with nothing in it.
    if (beta==null || gamma==null) return;
    heard = true;
    if (game.tilting) tilt.read(beta,gamma,turned());
    if (!can) tell(true);
    listen();
  }
  function tell(now=can) {
    can = now;
    game.update({tiltable:can,tilt:can && game.tilting});
  }
  // While it's turned off, listen only until it's clear that the phone has the sensor.
  function listen() {
    const wanted = allowed && (game.tilting || !heard);
    if (wanted===listening) return;
    listening = wanted;
    if (wanted) window.addEventListener('deviceorientation',hear);
    else window.removeEventListener('deviceorientation',hear);
  }
  game.watch('tilting',()=>{
    tilt.clear();
    listen();
    tell();
  });

  return {
    // An iPhone asks the player, and only lets a page ask straight after a tap. Other
    // browsers may do the same. So call this first thing in a click, before waiting
    // for anything. It's only asked once, and not while the player has tilting turned off.
    get asks() { return asks && game.tilting; },
    async ask() {
      asks = false;
      try { allowed = await Event.requestPermission()==='granted'; } catch { /* It wasn't allowed. */ }
      if (allowed) listen();
      else tell(false);
    },
    // Call on every frame, whether or not the turtle is swimming.
    advance(now) {
      const dt = Math.min(.1,(now-(last ?? now))/1000);
      last = now;
      if (!listening) return;
      if (!heard && can && (quiet += dt)>tilting.missing) tell(false);
      tilt.advance(dt);
    }
  };
}
