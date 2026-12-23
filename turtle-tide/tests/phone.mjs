const D = Math.PI/180;

// The beta and gamma a phone reports. Its screen leans back `hold` degrees up from
// flat, with its right side down by `right` and its top tipped away by `away`, all
// as the person sees it. `screen` is how far the page is turned on it, in degrees.
// It's worked out from the rotations in the W3C's text, not from the game's code.
export function angles({hold = 50, right = 0, away = 0, screen = 0} = {}) {
  const a = right*D, t = (hold-away)*D, s = screen*D;
  // Which way is up: to the right of the page, towards its top, and out of it.
  const across = -Math.sin(a), top = Math.cos(a)*Math.sin(t), out = Math.cos(a)*Math.cos(t);
  // The page is turned clockwise on a phone that's turned anticlockwise.
  const x = across*Math.cos(s)+top*Math.sin(s), y = top*Math.cos(s)-across*Math.sin(s);
  // Gamma stays within 90 degrees either way, so a phone facing down has a beta past 90.
  const facing = Math.sign(out) || 1, gamma = Math.atan(-x/(out || 1e-12));
  return [Math.atan2(y, facing*Math.hypot(x, out))/D, gamma/D];
}

// The same for a phone that's rolled clockwise by `round` degrees without changing
// how far its screen leans back, as when someone turns it on its side.
export function rolled(hold, round) {
  const flat = Math.sin(hold*D), out = Math.cos(hold*D);
  const x = -flat*Math.sin(round*D), y = flat*Math.cos(round*D);
  return [Math.atan2(y, Math.hypot(x, out))/D, Math.atan2(-x, out)/D];
}

// The way an Android phone turns its page: only once it's well past half way, and
// after a wait. 270 is a phone rolled clockwise.
export function page(wait = .2) {
  let angle = 0, since;
  return (round, time) => {
    const to = round > 60 ? 270 : round < -60 ? 90 : Math.abs(round) < 30 ? 0 : angle;
    if (to === angle) since = undefined;
    else if (time-(since ??= time) >= wait) { angle = to; since = undefined; }
    return angle;
  };
}
