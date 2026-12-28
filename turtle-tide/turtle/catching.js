import { stayFor } from '../screen/reading.js';
import { verticalRate } from './swim.js';

// Every value that sets how easy fish are to catch, and when the guide helps,
// is here. Distances are in metres and times in seconds.
export const gentle = 1.5; // How fast a new press climbs or dives, in metres a second.
export const build = 8; // Holding adds this much each second, up to the full rate.
export const reach = 1.4; // The turtle catches a fish this close to its middle.
export const gulp = .18; // A caught fish takes this long to reach the turtle's mouth.
const cheer = 'You’ve got it!';
export const guiding = {
  enough:20, // Fish to catch, over any number of dives, before the guide stops.
  lost:60, // It comes back after this long near fish without a catch.
  help:20, // Then it helps for this long, or until a catch, and waits again.
  range:24, // It points to fish up to this far away.
  close:3, // It starts on a fish at least this far ahead, so there's time to steer.
  wide:65, // It starts on a fish at most this many degrees to either side.
  climb:2.6, // The steepest a fish can be to reach it calmly, in metres a second.
  off:1.1, // The arrow points when a straight swim would miss by this much.
  lined:.5, // It turns into a fish once it would miss by less than this.
  early:.25, // It does that this much sooner, as it takes a moment to let go.
  hold:.5, // An arrow points one way for at least this long before pointing another.
  rest:.8, // The shortest time without an arrow, so it never flickers.
  words:8, // How long guide.js's words stay, in each dive and each time it comes back.
  calm:1, // How long it waits after a warning, a breath or an animal.
  animal:28, // It hides while an animal is in view or this close.
  cheer,
  praise:stayFor(cheer,1.8) // How long it shows.
};

// Ease a new press in, so a tap is a small move. Letting go stops at once.
// With little air left, a climb goes straight to the full rate.
export function ease(body,vertical,urgent,dt) {
  if (!vertical) return body.push = 0;
  const way = Math.sign(vertical), rate = verticalRate(body.depth,way), wanted = Math.abs(vertical)*rate;
  const pushed = Math.max(0,way*body.push);
  const now = urgent && way<0 ? wanted : Math.min(wanted,Math.max(gentle,pushed+build*dt));
  body.push = way*now;
  return way*now/rate;
}
