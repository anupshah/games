import { extraAir, rides, ringsIn } from '../rides/rides.js';
import { shells } from '../turtle/shells.js';
import { goal } from './book.js';

// The one thing to come back for, shown when play stops.

// How far off each kind is, counted in finds for the ocean book, so that they can be compared. A ride means waiting for its
// ring and swimming to the end, and more rings mean doing that again on top of getting them.
export const effort = {ride:6, again:3};

export const words = {
  shell:(left,called)=>'Find '+left+' more for the '+called+' shell!',
  all:left=>'Find '+left+' more to have them all!',
  ride:n=>n===1 ? 'Swim through a ring to try a training ride!' : 'Training ride '+n+' is waiting! Swim through a ring.',
  rings:(more,seconds)=>more+' more ring'+(more===1 ? '' : 's')+' for '+seconds+' more second'+(seconds===1 ? '' : 's')+' of oxygen!'
};

// The next shell, or after the golden one, every page. The last shell is a surprise, so it isn't named.
export function page(count,prizes) {
  const {next} = goal(Math.max(count,prizes)), left = next-count;
  if (left<=0) return;
  const shell = shells.find(s=>s.at===next && !s.secret);
  return {kind:'shell', far:left, left, shell:shell?.name, words:shell ? words.shell(left,shell.called) : words.all(left)};
}
function ride(bests) {
  const i = rides.findIndex((_,i)=>!bests[i]?.stars);
  if (i>=0) return {kind:'ride', far:effort.ride, n:i+1, words:words.ride(i+1)};
}
// The fewest rings that add a whole second to the oxygen. They're only the ones missed on rides that have been finished,
// because a new ride is its own goal.
function rings(bests) {
  const missed = rides.reduce((n,r,i)=>n+(bests[i]?.stars ? Math.max(0,r.rings.length-bests[i].rings) : 0),0);
  const have = ringsIn(bests), seconds = n=>Math.round(extraAir(n));
  for (let more=1; more<=missed; more++) {
    const gain = seconds(have+more)-seconds(have);
    if (gain>0) return {kind:'rings', far:effort.again+more, more, words:words.rings(more,gain)};
  }
}

// `count` is how many pages the book has, `prizes` the most that a shell has been given for, and `bests` the best try of each
// fast ride. Returns nothing once it has all been done. A shell wins a tie.
export function closest(count,prizes,bests) {
  return [page(count,prizes),ride(bests),rings(bests)].filter(Boolean).sort((a,b)=>a.far-b.far)[0] ?? null;
}
