import { guiding } from './catching.js';
import { add } from './dives.js';
import { warning } from './danger.js';
import { asking } from './effort.js';

const caught = value=>Number.isSafeInteger(value) && value>0;
function list(text) {
  try { return JSON.parse(text).filter(caught).reduce(add,[]); } catch { return []; }
}

// Storage can be blocked, so every read and write is optional.
export function preferences(storage = () => localStorage) {
  const values = {best:0, practice:0, asked:0, jellyfish:0, shark:0, sound:true, music:true};
  let dives = [];
  function save(key,value) {
    try {
      storage().setItem(key,String(value));
      return true;
    } catch { /* Keep it for this visit. */ }
  }
  // Another tab may have added a dive since this one was opened.
  const latest = ()=>{ try { return list(storage().getItem('turtleTideDives')); } catch { return []; } };
  try {
    const best = Number(storage().getItem('turtleTideBest'));
    dives = latest();
    // The best is saved during a dive and the list at the end. Add a best from
    // before the list existed, or from a dive cut short by closing the tab.
    if (caught(best) && !(dives[0]>=best)) {
      dives = add(dives,best);
      save('turtleTideDives',JSON.stringify(dives));
    }
    values.best = dives[0] ?? 0;
    // Someone who caught plenty before there was a guide doesn't need one.
    const practice = storage().getItem('turtleTidePractice');
    values.practice = practice===null ? (values.best>=guiding.enough ? guiding.enough : 0)
      : caught(Number(practice)) ? Math.min(guiding.enough,Number(practice)) : 0;
    const asked = Number(storage().getItem('turtleTideAsked'));
    values.asked = caught(asked) ? Math.min(asking.dives,asked) : 0;
    for (const [name,key] of [['jellyfish','turtleTideJellyfish'],['shark','turtleTideSharks']]) {
      const met = Number(storage().getItem(key));
      values[name] = caught(met) ? Math.min(warning.lessons,met) : 0;
    }
    values.sound = storage().getItem('turtleTideSound')!=='false';
    const music = storage().getItem('turtleTideMusic');
    // A player who muted the game before it had music starts with music off.
    values.music = music===null ? values.sound : music!=='false';
    // Save it now, so changing Sound later leaves Music alone.
    if (music===null) save('turtleTideMusic',values.music);
  } catch { /* Keep the defaults. */ }
  // Save a setting however it gets changed. Call this once `values` is in the
  // game's state.
  function remember(game) {
    for (const [name,key] of [['sound','turtleTideSound'],['music','turtleTideMusic'],['practice','turtleTidePractice'],['asked','turtleTideAsked'],
      ['jellyfish','turtleTideJellyfish'],['shark','turtleTideSharks']]) {
      let first = true;
      game.watch(name,on=>{
        if (!first) save(key,on);
        first = false;
      });
    }
  }
  return {values,dives,latest,save,remember};
}
