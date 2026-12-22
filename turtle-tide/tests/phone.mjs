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
