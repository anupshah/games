import { guiding } from './catching.js';
import { add } from './dives.js';
import { warning } from './danger.js';
import { inviting } from './face.js';
import { crowding } from './jelly-wall.js';

// What's saved for each value in the game's state.
const keys = {best:'turtleTideBest', sound:'turtleTideSound', music:'turtleTideMusic', practice:'turtleTidePractice',
  jellyfish:'turtleTideJellyfish', shark:'turtleTideSharks', friends:'turtleTideFriends', faces:'turtleTideFaces', walls:'turtleTideWalls'};
const placesKey = 'turtleTidePlaces';

const caught = value=>Number.isSafeInteger(value) && value>0;
function list(text) {
  try { return JSON.parse(text).filter(caught).reduce(add,[]); } catch { return []; }
}

// Storage can be blocked, so every read and write is optional. `open` is the score of a saved dive that
// hasn't ended yet, if there is one. It joins the list when it ends.
export function preferences(storage = () => localStorage, open) {
  const values = {best:0, practice:0, jellyfish:0, shark:0, friends:0, faces:0, walls:0, sound:true, music:true};
  let dives = [];
  function save(key,value) {
    try {
      storage().setItem(key,String(value));
      return true;
    } catch { /* Keep it for this visit. */ }
  }
  // Another tab may have added a dive since this one was opened.
  const latest = ()=>{ try { return list(storage().getItem('turtleTideDives')); } catch { return []; } };
  // The ids of the places found, for the map. chart.js leaves out any that make no sense.
  function places() {
    try { return JSON.parse(storage().getItem(placesKey)).filter(id=>typeof id==='string'); } catch { return []; }
  }
  const keepPlaces = ids=>save(placesKey,JSON.stringify(ids));
  // Anything that isn't a proper count is 0.
  function count(name,most) {
    const saved = Number(storage().getItem(keys[name]));
    return caught(saved) ? Math.min(most,saved) : 0;
  }
  try {
    const best = count('best',Infinity);
    dives = latest();
    // The best is saved during a dive and the list at the end. Add a best from
    // before the list existed, or from a dive cut short by closing the tab.
    if (best && best!==open && !(dives[0]>=best)) {
      dives = add(dives,best);
      save('turtleTideDives',JSON.stringify(dives));
    }
    values.best = Math.max(dives[0] ?? 0,best);
    // Someone who caught plenty before there was a guide doesn't need one.
    values.practice = storage().getItem(keys.practice)===null && values.best>=guiding.enough ? guiding.enough
      : count('practice',guiding.enough);
    for (const name of ['jellyfish','shark']) values[name] = count(name,warning.lessons);
    values.friends = count('friends',Infinity);
    values.faces = count('faces',inviting.enough);
    values.walls = count('walls',crowding.lessons);
    values.sound = storage().getItem(keys.sound)!=='false';
    const music = storage().getItem(keys.music);
    // A player who muted the game before it had music starts with music off.
    values.music = music===null ? values.sound : music!=='false';
    // Save it now, so changing Sound later leaves Music alone.
    if (music===null) save(keys.music,values.music);
  } catch { /* Keep the defaults. */ }
  // Save a setting however it gets changed. Call this once `values` is in the
  // game's state.
  function remember(game) {
    for (const [name,key] of Object.entries(keys)) {
      let first = true;
      game.watch(name,on=>{
        if (!first) save(key,on);
        first = false;
      });
    }
  }
  return {values,dives,latest,save,remember,places,keepPlaces};
}
