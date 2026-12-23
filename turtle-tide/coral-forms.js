import { colony, forms } from './gardens.js';

// The shape of each kind of coral on a wide reef, as one mesh that fits within a
// unit sphere around its root. The gardens' four forms are used here too.
// `shades` darkens the roots and brightens the growing edges.
export function coral(kind,distant=false) {
  if (forms.includes(kind)) return colony(kind,distant);
  const points = [], indices = [], shades = [];
  const sides = n=>distant ? Math.max(3,Math.round(n*.55)) : n;
  // Join rings of points. Each is [centre, radius, height of the rim's waves, shade].
  function lathe(n,rings,wave=()=>0) {
    const start = points.length/3;
    rings.forEach(([[x,y,z],r,ruffle,light],k)=>{
      for (let i=0; i<n; i++) {
        const a = i*2*Math.PI/n, w = wave(a);
        points.push(x+r*(1+.5*ruffle*w)*Math.cos(a),y+ruffle*w,z+r*(1+.5*ruffle*w)*Math.sin(a));
        shades.push(light*1.02,light,light*1.03);
        if (!k) continue;
        const j = start+k*n+i, next = start+k*n+(i+1)%n;
        indices.push(j-n,j,next,next,next-n,j-n);
      }
    });
    const end = points.length/3-n;
    for (let i=1; i<n-1; i++) indices.push(end,end+i+1,end+i);
  }

  if (kind==='table') {
    // A wide, thin top on a short stalk, with a smaller one above it.
    const wave = a=>Math.sin(3*a+1)+.6*Math.sin(5*a+.4)+(distant ? 0 : .5*Math.sin(11*a));
    lathe(sides(6),[[[0,-.2,0],.2,0,.3],[[.02,.3,0],.13,0,.42]]);
    lathe(sides(26),[[[.02,.29,0],.14,0,.3],[[0,.38,0],.88,.035,.46],[[0,.43,0],.9,.035,1.42],[[0,.42,0],.72,.02,1.08],[[0,.39,0],.3,0,.86]],wave);
    lathe(sides(16),[[[-.3,.36,.2],.1,0,.4],[[-.34,.475,.24],.44,.03,.55],[[-.34,.505,.24],.45,.03,1.46],[[-.33,.49,.23],.2,0,.98]],a=>wave(a+2));
  } else if (kind==='brain') {
    lathe(sides(14),[[[0,-.25,0],.82,0,.42],[[0,.04,0],.94,.05,.68],[[.01,.3,0],.84,.05,.94],[[.02,.5,.01],.58,.04,1.1],[[.02,.6,.01],.24,0,1.2]],
      a=>Math.sin(2*a+.8)+.6*Math.sin(3*a));
  } else if (kind==='whorl') {
    // Ruffled cups, one inside another, like a lettuce.
    for (const [r,y,tilt,turn] of [[.9,.5,0,0],[.6,.63,.12,2],[.32,.7,-.05,4]]) {
      lathe(sides(18),[[[0,-.18,0],.12,0,.34],[[tilt*.4,y*.42,0],r*.5,.02,.62],[[tilt,y,0],r*.94,.075,1.18],[[tilt,y+.025,0],r*.92,.075,1.5],[[tilt*.5,y*.5,0],r*.42,.02,.62]],
        a=>Math.sin(4*a+turn)+.6*Math.sin(7*a+turn));
    }
  } else if (kind==='soft') {
    // Fingers that sway. The shader bends each by its height.
    const count = distant ? 9 : 19;
    for (let i=0; i<count; i++) {
      const a = i*2.4, r = .66*Math.sqrt(i/count), out = 1+.28*r, h = .62-.34*r+.07*Math.sin(i*5), wide = distant ? .12 : .078;
      const x = r*Math.cos(a), z = r*Math.sin(a);
      lathe(distant ? 3 : 4,[[[x*.8,-.12,z*.8],wide*.9,0,.42],[[x*out,h*.6,z*out],wide,0,.88],[[x*out*1.06,h,z*out*1.06],wide*.95,0,1.42]]);
    }
  } else if (kind==='sponge') {
    // Open tubes with dark insides.
    for (let i=0; i<(distant ? 4 : 6); i++) {
      const a = i*2.4, r = i ? .34+.08*Math.sin(i*3) : 0, h = i ? .5+.2*Math.sin(i*7) : .9, x = r*Math.cos(a), z = r*Math.sin(a);
      lathe(sides(8),[[[x*.6,-.15,z*.6],.1,0,.45],[[x,h*.6,z],.145,0,.9],[[x*1.15,h,z*1.15],.15,0,1.25],[[x*1.15,h+.01,z*1.15],.095,0,1.35],[[x,h*.7,z],.07,0,.14]]);
    }
  } else if (kind==='fan') {
    // A flat, slightly curved sheet. The shader cuts out its branches.
    const across = distant ? 2 : 5, up = distant ? 1 : 3;
    for (let j=0; j<=up; j++) for (let i=0; i<=across; i++) {
      const u = 2*i/across-1, v = j/up;
      points.push(u*.66,-.08+v*.8,.14*u*u-.05*v);
      const light = .75+.5*v;
      shades.push(light,light,light);
      if (!i || !j) continue;
      const k = j*(across+1)+i;
      indices.push(k-across-2,k-across-1,k,k,k-1,k-across-2);
    }
  }
  return {points,indices,shades};
}
