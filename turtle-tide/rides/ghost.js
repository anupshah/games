// A ghost is the best run of a training ride: where the turtle was in the stream every so often, as how far along, how far to the right and how
// deep, in metres. A stream is laid somewhere new each time, so places in the sea would be no use. A run is {score, points}, with three
// numbers in `points` for each time.
export const every = .125; // Seconds between them.
const scale = 10; // They're saved in tenths of a metre, each as the change from the one before, which keeps them short.
const longest = 1440; // There are never more than this many, which is three minutes.
const limits = [[-20,1200],[-30,30],[-1,80]]; // Anything saved outside these is damaged.

// A short number that changes when anything in `value` does.
export function fingerprint(value) {
  let n = 2166136261;
  for (const letter of JSON.stringify(value)) n = Math.imul(n^letter.charCodeAt(0),16777619);
  return n>>>0;
}

// Takes down a run. `note` is called every step, with how long the ride has been going.
export class Tape {
  points = [];
  #was = null;
  note(clock,s,x,y) {
    const now = [clock,s,x,y], was = this.#was ?? now;
    for (let at; this.points.length<3*longest && (at = this.points.length/3*every)<=clock+1e-9;) {
      const t = clock>was[0] ? (at-was[0])/(clock-was[0]) : 1;
      for (let i=1; i<4; i++) this.points.push(was[i]+(now[i]-was[i])*t);
    }
    this.#was = now;
  }
}

export function encode({score,points},version) {
  const last = [0,0,0];
  return JSON.stringify({v:version,score,d:points.map((value,i)=>{
    const next = Math.round(value*scale), change = next-last[i%3];
    last[i%3] = next;
    return change;
  })});
}
// Null for one that's missing, damaged or from a ride that has changed since.
export function decode(text,version) {
  try {
    const {v,score,d} = JSON.parse(text), sum = [0,0,0];
    if (v!==version || !Number.isSafeInteger(score) || score<0 || !Array.isArray(d) || d.length%3 || d.length<6 || d.length>3*longest) return null;
    const points = d.map((change,i)=>{
      const value = (sum[i%3] += change)/scale, [low,high] = limits[i%3];
      return Number.isSafeInteger(change) && value>=low && value<=high ? value : NaN;
    });
    return points.some(Number.isNaN) ? null : {score,points};
  } catch { return null; }
}

// Where a run was `clock` seconds in, how fast each of those was changing, and how long ago it ran out.
export function replay({points},clock) {
  const n = points.length/3;
  if (n<2) return null;
  const k = Math.max(0,Math.min(n-2,Math.floor(clock/every))), t = Math.max(0,Math.min(1,clock/every-k));
  const [s,x,y] = [0,1,2].map(i=>points[3*k+i]+(points[3*k+3+i]-points[3*k+i])*t);
  const [ds,dx,dy] = [0,1,2].map(i=>(points[3*k+3+i]-points[3*k+i])/every);
  return {s,x,y,ds,dx,dy,past:Math.max(0,clock-(n-1)*every)};
}
