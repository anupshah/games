import { randomSource } from './outcrops.js';
import { smooth } from './sand.js';
import { mix, sculpt } from './sculpt.js';

// A humpback, 14 m long, from the figures in museum and marine science sources. It
// faces -Z. Its colours are on the corners, and creatures.js paints the grooves of its
// throat, its scars and its tail's pattern.
const back = [.085,.125,.165], flank = [.13,.18,.225], white = [.86,.90,.90], pale = [.62,.68,.69];
const crust = [.93,.90,.80], bare = [.70,.67,.58];

// Sections as [z, y, half width, half height]. The throat hangs well below the line
// of the body, and the lower jaws bow out wider than the flat top of the head.
const trunk = [
  [-7.0,-.66,.10,.06],[-6.9,-.68,.36,.18],[-6.6,-.73,.60,.33],[-6.1,-.80,.83,.50],[-5.5,-.84,1.02,.72],[-4.8,-.82,1.17,.97],[-4.1,-.74,1.29,1.23],
  [-3.4,-.66,1.38,1.46],[-2.7,-.58,1.45,1.61],[-2.0,-.53,1.48,1.66],[-1.2,-.49,1.46,1.63],[-.4,-.43,1.39,1.53],[.5,-.33,1.25,1.36],
  [1.4,-.20,1.04,1.17],[2.3,-.08,.82,1.0],[3.1,.0,.62,.84],[3.9,.05,.43,.69],[4.7,.09,.27,.55],[5.4,.12,.185,.40],[6.0,.14,.15,.27],[6.5,.15,.12,.15],[6.8,.15,.06,.05]
];
const crown = [
  [-6.93,-.46,.10,.05],[-6.8,-.44,.30,.12],[-6.4,-.38,.47,.19],[-5.8,-.27,.60,.27],[-5.1,-.13,.74,.37],[-4.4,.02,.87,.46],[-3.7,.15,.98,.54],
  [-3.0,.25,1.02,.58],[-2.3,.28,.98,.56],[-1.6,.28,.80,.40]
];

// The point on the outside of some sections at `z`, at an angle from the right side.
function skin(sections,z,angle,out=0) {
  let k = 1;
  while (k<sections.length-1 && sections[k][0]<z) k++;
  const [a,b] = [sections[k-1],sections[k]], t = (z-a[0])/(b[0]-a[0]), [,y,w,h] = mix(a,b,t);
  return [(w+out)*Math.cos(angle),y+(h+out)*Math.sin(angle),z];
}

function paint([x,,z],v) {
  // White under the throat and belly, in patches, with a dark back.
  const patch = .10*Math.sin(z*2.1+x)+.07*Math.sin(z*5.3-2*x), low = -.62+patch-.35*smooth(.5,3.2,z);
  if (v<low) return mix(white,flank,smooth(1.6,4,z));
  return v<low+.42 ? mix(z<1.5 ? pale : flank,flank,smooth(low,low+.42,v)) : mix(flank,back,smooth(low+.42,.45,v));
}

// `fine` is for one that comes close. From far off, a simple one looks the same.
export function humpback(fine=true) {
  const s = sculpt(), random = randomSource(71), sides = fine ? 34 : 10;
  const some = list=>fine ? list : list.filter((_,i)=>i%2===0 || i===list.length-1);
  s.body(some(trunk),sides,paint);
  s.body(some(crown),fine ? 22 : 8,(p,v)=>mix(flank,back,smooth(-.2,.5,v)));
  // The small fin on its low hump.
  if (fine) s.ball([0,.80,2.35],[.17,.24,.95],back,10,6);
  s.fin([0,.80,2.35],[0,1.27,3.05],1.35,.22,.10,back,.16,fine ? 6 : 2);

  const steps = fine ? 14 : 4, tail = fine ? 12 : 4;
  // The front edge of a flipper and of the tail, a share of the way to the tip.
  const chord = (from,tip,t)=>(from+(tip-from)*t)*Math.sqrt(Math.max(.04,1-t**5));
  const flipper = (side,t)=>[side*(1.12+3.05*t),-1.12-1.25*t,-2.55+1.75*t+.95*t*t], fluke = (side,t)=>[side*(.04+2.22*t),.15+.04*t,6.05+.5*t+.62*t*t];
  for (const side of [-1,1]) {
    // White underneath and along the front, dark on top.
    s.fin(flipper(side,0),[side*4.17,-2.37,-.8],1.12,.34,.15,(p,v)=>{
      return v*side<0 ? white : mix(flank,white,.55*smooth(2.6,4.2,Math.abs(p[0])));
    },.95,steps);
    s.fin(fluke(side,0),[side*2.26,.19,6.55],1.5,.16,.09,(p,v)=>v*side<0 ? mix(flank,white,smooth(.5,1.1,Math.abs(p[0])+.25*Math.sin(p[2]*7))) : back,.62,tail);
  }
  if (!fine) return s.geometry();

  // A ragged edge along the back of the tail.
  for (const side of [-1,1]) for (let i=0; i<9; i++) {
    const t = .1+.095*i, [x,y,z] = fluke(side,t);
    s.ball([x,y,z+chord(1.5,.16,t)/2-.05],[.15,.035,.075+.03*(i%3)],back,6,4);
  }
  // Knobs on the head, each with a hair in life: down the middle, along both sides of the
  // top and along the lower jaws.
  const knobs = [];
  for (let i=0; i<7; i++) knobs.push([...skin(crown,-6.5+.52*i,Math.PI/2),.075+.012*(i%3)]);
  for (const side of [-1,1]) {
    for (let i=0; i<8; i++) knobs.push([...skin(crown,-6.55+.47*i,Math.PI/2-side*(.95+.14*(i%2))),.08+.014*(i%3)]);
    for (let i=0; i<9; i++) knobs.push([...skin(trunk,-6.65+.42*i,Math.PI/2-side*(1.42+.16*(i%2)+.03*i)),.075+.014*(i%3)]);
  }
  for (const [x,y,z,r] of knobs) s.ball([x,y,z],[r,r*.8,r],mix(flank,pale,.12),7,5);

  // Barnacles grow in crusty clusters on the chin, the knobs and the front edges, and
  // the back and sides are almost bare.
  function barnacle([x,y,z],[a,b,c],r) {
    const size = Math.hypot(a,b,c) || 1, way = [a/size,b/size,c/size];
    const across = Math.abs(way[1])>.9 ? [1,0,0] : [way[2],0,-way[0]].map(n=>n/Math.hypot(way[0],way[2]));
    const up = [way[1]*across[2]-way[2]*across[1],way[2]*across[0]-way[0]*across[2],way[0]*across[1]-way[1]*across[0]];
    s.tube([[-.4,1.05],[.35,.9],[.95,.5],[.7,.28]].map(([h,w])=>[[x,y,z].map((n,k)=>n+way[k]*h*r),across.map(n=>n*w*r),up.map(n=>n*w*r)]),6,
      (p,v,t)=>t>.9 ? [.24,.23,.22] : mix(bare,crust,t+.2*Math.sin(v*9)));
  }
  function cluster(count,wide,at) {
    for (let i=0; i<count; i++) {
      const a = i*2.4+random(), r = Math.sqrt((i+.3)/count), p = at(r*Math.cos(a),r*Math.sin(a));
      barnacle(p.at,p.way,(.115-.055*r)*(.8+.4*random())*wide);
    }
  }
  const on = (sections,z,angle,long,round)=>(u,v)=>{
    const q = Math.min(sections.at(-1)[0]-.01,Math.max(sections[0][0]+.03,z+long*u)), a = angle+round*v, p = skin(sections,q,a,-.01);
    return {at:p,way:[Math.cos(a),Math.sin(a),q<-6.4 ? -.8 : 0]};
  };
  const under = -Math.PI/2;
  cluster(26,1.05,on(trunk,-6.72,under,.22,.75));
  cluster(16,1,on(trunk,-6.15,under+.75,.30,.24));
  cluster(18,1,on(trunk,-5.85,under-.6,.34,.26));
  cluster(12,.9,on(trunk,-4.7,under+.35,.34,.16));
  cluster(10,.9,on(trunk,-3.5,under-.45,.3,.13));
  cluster(8,.8,on(trunk,-2.1,under+.9,.25,.10));
  cluster(9,.85,on(crown,-6.55,Math.PI/2,.16,.5));
  for (const side of [-1,1]) {
    cluster(8,.8,on(crown,-5.35,Math.PI/2-side,.2,.16));
    cluster(9,.85,on(trunk,-5.2,Math.PI/2-side*1.55,.26,.14));
    // Knobs on the front edge of the flipper. The first and fourth are the biggest.
    for (let i=0; i<10; i++) {
      const t = .06+.095*i, [x,y,z] = flipper(side,t), r = [.19,.12,.13,.18,.12,.12,.11,.11,.09,.08][i], edge = z-chord(1.12,.34,t)/2+.03;
      s.ball([x,y,edge+r*.35],[r*1.5,r*.72,r*1.1],(p,v)=>v<-.1 ? white : mix(flank,white,.55*smooth(2.6,4.2,Math.abs(p[0]))),8,6);
      const many = [5,2,3,6,2,4,3,4,4,5][i];
      cluster(many,.72,(u,v)=>({at:[x+.13*u*side,y+.08*v,edge-r*.6],way:[0,.5*v,-1]}));
    }
    cluster(9,.75,(u,v)=>{
      const t = .93+.05*u, [x,y,z] = fluke(side,t);
      return {at:[x,y+.02*v,z-chord(1.5,.16,t)/2+.03],way:[side*.4,.6*v,-1]};
    });
  }
  for (const side of [-1,1]) {
    const [x,y] = skin(trunk,-3.3,Math.PI/2-side*1.72);
    s.ball([x-side*.05,y,-3.3],[.10,.13,.17],back,10,7);
    s.ball([x+side*.012,y-.005,-3.32],[.05,.075,.085],[.03,.04,.055],9,7);
    s.ball([x+side*.05,y+.03,-3.36],[.016,.02,.02],[1.4,1.4,1.4],6,4);
  }
  return s.geometry();
}
