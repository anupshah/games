import { guiding } from '../turtle/catching.js';
import { facts, whys } from '../screen/animal-facts.js';
import { whyKey } from '../screen/what.js';
import { add } from './dives.js';
import { warning } from '../life/danger.js';
import { inviting } from '../life/face.js';
import { beside } from '../life/whale-shark.js';
import { hailing } from '../people/submarine.js';
import { crowding } from '../life/jelly-wall.js';
import { finished } from './lesson.js';
import { shells } from '../turtle/shells.js';
import { rides as ways, versions } from '../rides/rides.js';
import { decode, encode } from '../rides/ghost.js';

// What's saved for each value in the game's state.
const keys = {best:'turtleTideBest', sound:'turtleTideSound', music:'turtleTideMusic', practice:'turtleTidePractice',
  jellyfish:'turtleTideJellyfish', shark:'turtleTideSharks', friends:'turtleTideFriends', faces:'turtleTideFaces', hellos:'turtleTideHellos', giants:'turtleTideGiants', walls:'turtleTideWalls', bags:'turtleTideBags', snares:'turtleTideSnares', nets:'turtleTideNets', learnt:'turtleTideLearnt', welcomed:'turtleTideWelcomed', joined:'turtleTideJoined', coached:'turtleTideCoached', mapped:'turtleTideMapped',
  tilting:'turtleTideTilting', shell:'turtleTideShell', night:'turtleTideNight', prizes:'turtleTidePrizes', paraded:'turtleTideParaded', lastRide:'turtleTideLastRide'}; // An older version saved another choice as turtleTideTilt.
const placesKey = 'turtleTidePlaces', animalsKey = 'turtleTideAnimals', ridesKey = 'turtleTideFastRides';
const ghostKey = i=>'turtleTideGhost'+(i+1); // One for each ride, so writing one never risks the others.
const explainedKey = 'turtleTideGhostExplained';

const caught = value=>Number.isSafeInteger(value) && value>0;
function list(text) {
  try { return JSON.parse(text).filter(caught).reduce(add,[]); } catch { return []; }
}

// Storage can be blocked, so every read and write is optional. `open` is the score of a saved dive that
// hasn't ended yet, if there is one. It joins the list when it ends.
export function preferences(storage = () => localStorage, open) {
  const values = {best:0, practice:0, jellyfish:0, shark:0, friends:0, faces:0, hellos:0, giants:0, walls:0, bags:0, snares:0, nets:0, learnt:0, welcomed:0, joined:0, coached:0, mapped:0, sound:true, music:true, tilting:true, shell:shells[0].name, night:'', prizes:0, paraded:0, lastRide:0};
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
  // How many "What is this?" boxes each kind of animal has had, for the kinds that the player has met.
  function animals() {
    try {
      const saved = JSON.parse(storage().getItem(animalsKey));
      return Object.fromEntries([...Object.keys(facts),...Object.keys(whys).map(whyKey)].filter(kind=>Number.isSafeInteger(saved[kind]) && saved[kind]>=0).map(kind=>[kind,saved[kind]]));
    } catch { return {}; }
  }
  const keepAnimals = known=>save(animalsKey,JSON.stringify({...animals(),...known}));
  // The best score, the most stars and the most rings in each fast ride. One that hasn't been finished has none of them, and neither
  // has the ring count of one from before rings were counted.
  function rides() {
    let saved;
    try { saved = JSON.parse(storage().getItem(ridesKey)); } catch { /* There aren't any. */ }
    return ways.map((_,i)=>{
      const {best,stars,rings} = saved?.[i] ?? {};
      return caught(best) && caught(stars) && stars<=3 ? {best,stars,rings:caught(rings) && rings<=ways[i].rings.length ? rings : 0} : {best:0,stars:0,rings:0};
    });
  }
  const keepRides = bests=>save(ridesKey,JSON.stringify(rides().map((r,i)=>({best:Math.max(r.best,bests[i]?.best ?? 0),stars:Math.max(r.stars,bests[i]?.stars ?? 0),rings:Math.max(r.rings,bests[i]?.rings ?? 0)}))));
  // The best run of one ride, or null. ghost.js says what a run is.
  function ghost(i) {
    try { return decode(storage().getItem(ghostKey(i)),versions[i]); } catch { return null; }
  }
  // Another tab may have saved a better one.
  const keepGhost = (i,run)=>{ if (!(ghost(i)?.score>=run.score)) save(ghostKey(i),encode(run,versions[i])); };
  // Whether the player has had time to read what the see-through turtle is.
  function explained() {
    try { return !!storage().getItem(explainedKey); } catch { return false; }
  }
  const keepExplained = ()=>save(explainedKey,1);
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
    values.hellos = count('hellos',hailing.enough);
    values.giants = count('giants',beside.enough);
    values.walls = count('walls',crowding.lessons);
    values.bags = count('bags',1);
    values.snares = count('snares',1);
    values.nets = count('nets',1);
    // Someone who played before there was a lesson doesn't need one. It's saved now, so that a player who leaves in the middle of
    // their first dive isn't taken for one of those.
    if (storage().getItem(keys.learnt)===null) {
      const played = open!==undefined || dives.length || Object.keys(values).some(name=>typeof values[name]==='number' && count(name,Infinity)) || places().length || Object.keys(animals()).length;
      save(keys.learnt,values.learnt = played ? finished : 0);
    } else values.learnt = count('learnt',finished);
    // Someone who has started learning to swim doesn't need the welcome.
    values.welcomed = values.learnt || values.practice || values.best || open!==undefined ? 1 : count('welcomed',1);
    values.joined = count('joined',1);
    values.coached = count('coached',1);
    // Someone who learnt to catch fish before there were words about the map doesn't need them. It's saved now, for the same reason as `learnt`.
    if (storage().getItem(keys.mapped)===null) save(keys.mapped,values.mapped = Number(values.practice>=guiding.enough));
    else values.mapped = count('mapped',1);
    values.prizes = count('prizes',shells.at(-1).at);
    // The whole book had 55 pages at first. Nobody who won the star for that loses it.
    if (values.prizes>=55) values.prizes = shells.at(-1).at;
    values.paraded = count('paraded',1);
    values.lastRide = count('lastRide',ways.length);
    values.shell = (shells.find(s=>s.name===storage().getItem(keys.shell)) ?? shells[0]).name;
    const night = storage().getItem(keys.night);
    values.night = ['day','night'].includes(night) ? night : '';
    values.tilting = storage().getItem(keys.tilting)!=='false';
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
  return {values,dives,latest,save,remember,places,keepPlaces,animals,keepAnimals,rides,keepRides,ghost,keepGhost,explained,keepExplained};
}
