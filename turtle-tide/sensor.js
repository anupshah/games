import { tilting } from './steering.js';

// How far the page is turned from the phone's usual way up. Before iOS 16.4,
// Safari only had the older of these.
const turned = ()=>screen.orientation?.angle ?? window.orientation ?? 0;

// Turns the phone's tilt sensor on and off. `game.tilt` is the player's choice, and
// `game.untilted` is why it can't be used, if it was asked for: 'insecure', 'none'
// or 'refused'. Dragging works whatever happens here.
export function sensor(game,tilt) {
  const Event = window.DeviceOrientationEvent;
  // Browsers leave the sensor out of an ordinary http page, unless it's on localhost.
  const missing = window.isSecureContext===false ? 'insecure' : Event ? '' : 'none';
  let listening = false, heard = false, quiet = 0, allowed = !Event?.requestPermission, last, lock, wanted = false;

  function hear({beta,gamma}) {
    // A computer without the sensor sends one event with nothing in it.
    if (beta==null || gamma==null) return;
    heard = true;
    tilt.read(beta,gamma,turned());
  }
  function listen(on) {
    if (on===listening) return;
    listening = on;
    heard = false;
    quiet = 0;
    tilt.clear();
    window[on ? 'addEventListener' : 'removeEventListener']('deviceorientation',hear);
  }
  function refuse(untilted) {
    listen(false);
    game.update({tilt:false,untilted});
  }

  // An iPhone asks the player, and only lets a page ask straight after a tap. Other
  // browsers may do the same. So call this first thing in a click, before waiting
  // for anything.
  async function turnOn() {
    if (missing) return refuse(missing);
    if (!allowed) {
      try { allowed = await Event.requestPermission()==='granted'; } catch { /* It wasn't allowed. */ }
      if (!allowed) return refuse('refused');
    }
    listen(true);
    game.update({tilt:true,untilted:''});
  }

  // Nobody touches the screen while tilting, so the phone would soon dim and lock.
  async function stayAwake() {
    const on = game.tilt && ['countdown','playing'].includes(game.phase);
    if (on===wanted) return;
    wanted = on;
    if (!on) {
      lock?.release().catch(()=>{});
      lock = undefined;
      return;
    }
    try {
      const got = await navigator.wakeLock?.request('screen');
      if (wanted && !lock) lock = got;
      else got?.release().catch(()=>{});
    } catch { /* A phone that's low on battery can say no. */ }
  }

  if (game.tilt && missing) game.update({tilt:false});
  else if (game.tilt && allowed) listen(true);
  game.watch('tilt',stayAwake);
  game.watch('phase',stayAwake);

  return {
    possible: missing!=='none',
    turnOn,
    turnOff() {
      listen(false);
      game.update({tilt:false,untilted:''});
    },
    // The choice was saved, but this page still has to ask.
    get asks() { return game.tilt && !allowed; },
    // Call on every frame, whether or not the turtle is swimming.
    advance(now) {
      const dt = Math.min(.1,(now-(last ?? now))/1000);
      last = now;
      if (!listening) return;
      if (!heard && (quiet += dt)>tilting.missing) return refuse('none');
      tilt.advance(dt);
    }
  };
}
