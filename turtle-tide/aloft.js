// What's above the water and can be seen from under it: the tops of ships, and people from the waist up. The surface is a mirror at a
// low angle, so real water would hide them. They're drawn into a picture of their own, and water.js puts it on the surface.
export const aloft = {
  far:75, // Farther off than this there's nothing left to see through the water.
  ship:{radius:15,y:6}, person:{radius:1.6,y:.7}, // A ball round each one.
  taller:1.33, // Water makes whatever is above it look taller by about this much, and it shows more of a ship over the side of its deck.
  bend:.085, still:.2, // How far the ripples move the picture, as a part of the screen's height, and how much of that is left with reduced motion.
  steady:.8, least:.12, // It's bent less when it looks small, or nobody could tell what it is.
  fine:.6, coarse:.45, most:900 // How sharp the picture is beside the screen, on a fast and a slow phone, and its longest side in pixels.
};

// How big the one that looks biggest is: its radius over how far off it is, or 0 if there's nothing to draw. `sees` says whether any
// of a ball is on the screen.
export function looming(crafts,people,eye,sees) {
  let size = 0;
  for (const [things,{radius,y}] of [[crafts,aloft.ship],[people,aloft.person]]) for (const t of things) {
    if (t.hull===false || t.shown===0) continue;
    const off = Math.hypot(t.x-eye.x,t.z-eye.z), looks = radius/Math.max(radius,off);
    if (off-radius<aloft.far && looks>size && sees(t.x,y,t.z,radius)) size = looks;
  }
  return size;
}
export const bending = (size,calm)=>aloft.bend*Math.min(1,Math.max(aloft.least,aloft.steady*size))*(calm ? aloft.still : 1);
// The picture's size for a screen this many pixels across and down.
export function sizeFor(wide,tall,economy) {
  const scale = Math.min(economy ? aloft.coarse : aloft.fine,aloft.most/Math.max(wide,tall));
  return [wide,tall].map(n=>Math.max(1,Math.round(n*scale)));
}
