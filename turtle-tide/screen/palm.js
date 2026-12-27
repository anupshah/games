import { sculpt } from '../sculpt.js';

// The palm tree that stands for the beach, on the map and in the compass. It's about 2 tall,
// with its foot at the origin. In the compass there's no beach under it, so it stands on a mound.
export function palmTree(mound) {
  const s = sculpt(), rings = 13, fronds = 11;
  const trunk = t=>[.5*t*t-.05,1.85*t-.05,.05*t];
  if (mound) s.tube([[1.2,-.3],[1.08,-.1],[.92,0],[.68,.09],[.36,.15],[.02,.165]].map(([r,y])=>[[.04,y,.05],[r,0,0],[0,0,.8*r]]),20,[.90,.78,.56]);
  // Each ring is a little wider at its top, like the scars that old leaves leave behind.
  s.tube(Array.from({length:2*rings},(_,i)=>{
    const t = (Math.floor(i/2)+i%2)/rings, r = .15-.065*t+.09*Math.exp(-14*t)+(i%2 ? .014 : 0);
    return [trunk(t),[r,0,0],[0,0,r]];
  }),9,(p,up,t)=>[.80,.61,.42].map(n=>n*(.72+.4*t+.12*Math.sin(p[1]*39))));
  const [x,y,z] = trunk(1);
  for (let i=0; i<fronds; i++) {
    const a = i*2.4, out = [Math.cos(a),Math.sin(a)], young = i/fronds, long = 1.05-.2*young, rise = .25+.75*young, drop = .95-.35*young;
    const along = t=>[x+out[0]*long*t,y+rise*t-(rise+drop)*.62*t*t,z+out[1]*long*t], leaf = [.24+.20*young,.60+.20*young,.22+.06*young];
    // Narrow leaflets down both sides, which hang more towards the tip.
    for (let k=1; k<=11; k++) for (const side of [-1,1]) {
      const t = k/11.5, size = .44*Math.sin(Math.PI*(.12+.8*t))*(1-.25*t), from = along(t-.055), to = along(t+.045), light = .72+.5*t;
      const tip = along(t+.13);
      s.patch([from,to,[tip[0]-side*out[1]*size,tip[1]-.42*size,tip[2]+side*out[0]*size]],leaf.map(n=>n*light*(side>0 ? 1.08 : .92)),side>0 ? [0,2,1] : [0,1,2]);
    }
    s.tube([0,.35,.7,1].map(t=>[along(t),[-.022*out[1]*(1.2-t),0,.022*out[0]*(1.2-t)],[0,.02*(1.2-t),0]]),5,leaf.map(n=>n*1.25));
  }
  for (const [a,b] of [[.1,.07],[-.09,.09],[.0,-.11]]) s.ball([x+a,y-.09,z+b],[.085,.095,.085],[.40,.25,.13],10,8);
  return s.geometry();
}
