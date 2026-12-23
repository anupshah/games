import { Vector3 } from 'three';

export const headroom = .27; // Metres from the turtle's mouth to just above its head.

// Turns a place in the water into pixels from the top left of the screen, with how
// far in front of the camera it is and how many pixels a metre covers there. `right`
// and `up` are metres from the middle, which still make sense behind the camera.
export function screen(camera) {
  const spot = new Vector3();
  return function(x,y,z) {
    spot.set(x,y,z).applyMatrix4(camera.matrixWorldInverse);
    const near = -spot.z, scale = camera.projectionMatrix.elements[5]*innerHeight/2/Math.max(.05,near);
    return {near,scale,right:spot.x,up:spot.y,x:innerWidth/2+spot.x*scale,y:innerHeight/2-spot.y*scale};
  };
}
