const slip = 12; // A finger that goes this many pixels is steering, as on the lesson's Skip.
const quick = 600; // Milliseconds. A thumb that rests longer than this isn't asking for the map.

// The compass is also a button for the map. A thumb may start a drag on it, so only a short tap that hardly moves calls `open`,
// and a drag steers. `hand` has main.js's own functions for a finger on the water.
export function mapButton(element,hand,open) {
  let from = null, tap = false;
  element.addEventListener('pointerdown',({pointerId:id,clientX:x,clientY:y,button,timeStamp:at})=>{
    if (button || from) return;
    from = {id,x,y,at,far:false};
    tap = !(element.style.opacity<1); // A tap that was on its way as the compass faded in wasn't meant for it.
    element.setPointerCapture(id);
  });
  element.addEventListener('pointermove',({pointerId:id,clientX:x,clientY:y})=>{
    if (from?.id!==id) return;
    if (!from.far && Math.hypot(x-from.x,y-from.y)>slip) {
      from.far = true;
      tap = false;
      element.blur(); // Or Enter would open the map, after steering with a mouse.
      hand.press(id,from.x,from.y);
    }
    if (from.far) hand.slide(id,x,y);
  });
  for (const name of ['pointerup','pointercancel','lostpointercapture']) element.addEventListener(name,({pointerId:id,timeStamp})=>{
    if (from?.id!==id) return;
    if (from.far) hand.lift(id);
    if (name!=='pointerup' || timeStamp-from.at>quick) tap = false;
    from = null;
  });
  // A key press has no pointer to judge.
  element.addEventListener('click',({detail})=>{ if (tap || !detail) open(); });
}
