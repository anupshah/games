// The "Show me" button of a box or a challenge. `show` is called when it's pressed, which takes the camera to the animal or back.
// Returns a function that draws it, and that says whether anything has changed.
export function showButton(button,show) {
  const words = button.querySelector('span');
  let lifted = -Infinity, was = 'false';
  // As the finger lifts, because a phone sends no click while another finger is steering. A click that follows it is the same press.
  button.addEventListener('pointerup',event=>{
    if (event.button!==0) return;
    lifted = event.timeStamp;
    button.blur(); // Enter still opens the box.
    show();
  });
  button.addEventListener('click',event=>{ if (event.timeStamp-lifted>600) show(); });
  return function(shows,looking=false,called='it') {
    const now = shows ? looking+called : 'false';
    if (now===was) return false;
    was = now;
    button.hidden = !shows;
    button.setAttribute('aria-pressed',looking);
    button.setAttribute('aria-label',looking ? 'Go back to the turtle' : 'Show me '+called);
    words.textContent = looking ? 'Go back' : 'Show me';
    return true;
  };
}
