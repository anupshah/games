// Looks after the phone's screen from the countdown until the player pauses or the
// dive ends: it stays on, and where tilting works it doesn't turn round. A phone can
// refuse either one at any time, and the game carries on just the same.
export function phone(game) {
  const swimming = ()=>['countdown','playing'].includes(game.phase);
  let lit, asking = false, fixed = false;

  // `early` asks before the dive, then lets go again.
  async function stayOn(early=false) {
    if (asking) return;
    if (!swimming() && !early) {
      lit?.release().catch(()=>{});
      lit = undefined;
      return;
    }
    if (lit) return;
    asking = true;
    try {
      const got = lit = await navigator.wakeLock?.request('screen');
      // The browser lets go by itself whenever the page is hidden.
      got?.addEventListener('release',()=>{ if (lit===got) lit = undefined; });
    } catch { /* It isn't allowed, or the battery is low. */ }
    asking = false;
    if (!swimming()) stayOn();
  }

  // Chrome on Android only allows this in full screen, and Safari on an iPhone
  // doesn't at all, so steering.js copes with a screen that turns.
  async function stayPut() {
    const wanted = swimming() && game.tilt;
    if (wanted===fixed) return;
    const {orientation} = screen;
    if (!orientation?.lock) return;
    try {
      if (wanted) {
        fixed = true;
        await orientation.lock(orientation.type);
      } else {
        orientation.unlock();
        fixed = false;
      }
    } catch { /* It isn't allowed, or the page is hidden. Unlocking is tried again later. */ }
  }

  function look() {
    stayOn();
    stayPut();
  }
  game.watch('phase',look);
  game.watch('tilt',stayPut);
  document.addEventListener('visibilitychange',()=>{ if (!document.hidden) look(); });
  // An iPhone only agrees soon after a tap, so try again on the next one.
  window.addEventListener('pointerup',()=>{ if (swimming() && !lit) stayOn(); });
  return {ask:()=>stayOn(true)};
}
