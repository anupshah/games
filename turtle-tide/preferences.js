// Storage can be blocked, so every read and write is optional.
export function preferences(storage = () => localStorage) {
  const values = {best:0, sound:true, music:true};
  function save(key,value) {
    try { storage().setItem(key,String(value)); } catch { /* Keep it for this visit. */ }
  }
  try {
    values.best = Number(storage().getItem('turtleTideBest')) || 0;
    values.sound = storage().getItem('turtleTideSound')!=='false';
    const music = storage().getItem('turtleTideMusic');
    // A player who muted the game before it had music starts with music off.
    values.music = music===null ? values.sound : music!=='false';
    // Save it now, so changing Sound later leaves Music alone.
    if (music===null) save('turtleTideMusic',values.music);
  } catch { /* Keep the defaults. */ }
  return {values,save};
}
