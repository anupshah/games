// The ten best dives, highest first. Equal scores rank oldest first, so a dive
// has to beat another one to take its place.
const kept = 10;
const near = 3; // Mention the next place only when it's this many fish away.

const place = (dives,score)=>1+dives.filter(other=>other>=score).length;
export const add = (dives,score)=>[...dives,score].sort((a,b)=>b-a).slice(0,kept);

// Each begin() allows one record, so no dive is counted twice. `latest` reads the
// saved list again, and is only right while every dive here has been saved.
export function diveLog(dives,save,latest = ()=>dives) {
  let swimming = false, saved = true;
  return {
    get best() { return dives[0] ?? 0; },
    begin() { swimming = true; },
    // Returns the place in the top 10, or 0 if there isn't one.
    end(score) {
      const counts = swimming && score>0;
      swimming = false;
      if (counts && saved) dives = latest();
      const rank = place(dives,score);
      if (!counts || rank>kept) return 0;
      dives = add(dives,score);
      saved = !!save('turtleTideDives',JSON.stringify(dives));
      return rank;
    },
    next(score) {
      const above = dives.findLast(other=>other>=score);
      if (!score || !above || above+1-score>near) return null;
      return {more:above+1-score,place:place(dives,above+1)};
    }
  };
}
