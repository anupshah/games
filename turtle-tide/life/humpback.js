import { randomSource } from '../sea/outcrops.js';
import { smooth } from '../sea/sand.js';
import { mix, sculpt, through } from '../sculpt.js';

// A humpback, 14 m long, facing -Z. Its proportions are from museum and marine science sources,
// and its head was checked against photographs from the side, above, below and close to. Its
// colours are on the corners, and creatures.js paints the grooves of its throat, the folds
// round its eye, its blowholes and its scars.
const back = [.085,.125,.165], flank = [.125,.175,.22], white = [.86,.90,.90], pale = [.62,.68,.69], deep = [.015,.022,.03];
const crust = [.96,.90,.74], bare = [.66,.60,.47];

// The body as [z, top, bottom, half width, height where it's widest]. The head is a long flat
// wedge, more than a quarter of the whole length, and the throat hangs below it.
const shape = through([
  [-7.0,-.52,-.64,.10,-.58],[-6.93,-.43,-.76,.29,-.60],[-6.75,-.34,-.91,.48,-.64],[-6.4,-.22,-1.09,.70,-.69],[-5.9,-.09,-1.28,.88,-.74],[-5.3,.05,-1.47,1.04,-.78],
  [-4.6,.21,-1.68,1.18,-.80],[-3.9,.38,-1.87,1.29,-.78],[-3.0,.62,-2.05,1.40,-.72],[-2.0,.86,-2.17,1.47,-.60],[-1.0,1.02,-2.13,1.46,-.52],
  [0,1.08,-1.96,1.36,-.42],[1,1.04,-1.67,1.16,-.30],[2,.96,-1.32,.90,-.17],[3,.85,-.94,.64,-.03],[3.9,.74,-.64,.43,.05],
  [4.7,.64,-.46,.27,.09],[5.4,.52,-.28,.185,.12],[6.0,.41,-.13,.15,.14],[6.5,.27,.03,.12,.15],[6.8,.20,.10,.06,.15]
]);
// The line of its mouth as [z, height, how wide the upper jaw is next to the lower]. It rises a
// little on its way back, then turns down to the corner, just in front of the eye.
const corner = -3.05;
const mouth = through([
  [-7.0,-.57,.80],[-6.7,-.55,.84],[-6.2,-.50,.84],[-5.5,-.43,.82],[-4.8,-.38,.81],[-4.2,-.38,.82],[-3.8,-.45,.85],[-3.45,-.64,.90],[-3.2,-.86,.96],[corner,-1.0,1],
  [-2.6,-1.02,1],[-1.6,-.80,1],[-.4,-.50,1],[1,-.30,1],[3,-.03,1],[4.7,.09,1],[6.8,.15,1]
]);
export const eye = {z:-2.78, y:-.97};

// A point on its side at `z`. `round` goes from -1 along the back to 0 at the lip and 1 underneath.
function skin(z,round,side=1) {
  const [top,bottom,wide,middle] = shape(z), [lip,share] = mouth(z), open = smooth(corner,corner-.55,z);
  const across = y=>wide*Math.sqrt(Math.max(0,1-((y-middle)/(y>middle ? top-middle : middle-bottom))**2));
  const edge = across(lip)*share;
  if (round>=0) {
    // The lower lip stands up round the outside of the upper jaw.
    const a = round*Math.PI/2, y = bottom+(lip-bottom)*Math.cos(a), ledge = smooth(.09,0,round)*open;
    return [side*(across(y)*(1-ledge)+(edge+.03)*ledge),y+.045*ledge,z];
  }
  const a = (1+round)*Math.PI/2, y = lip+(top-lip)*Math.cos(a), flat = edge*Math.sin(a)**.86, x = across(y)*(1-open)+flat*open;
  // A ridge runs along the middle of the snout to a raised guard in front of the blowholes.
  const guard = .13*smooth(-4.75,-3.95,z)*smooth(-3.0,-3.6,z)*Math.exp(-((x/.34)**2)), ridge = .05*smooth(-6.8,-6.2,z)*smooth(-3.6,-4.2,z)*Math.exp(-((x/.13)**2));
  return [side*x,y+guard+ridge,z];
}
// Which way the skin faces there.
function facing(z,round,side) {
  const at = (dz,dr)=>skin(z+dz,Math.max(-1,Math.min(1,round+dr)),side), [a,b,c,d] = [at(-.05,0),at(.05,0),at(0,-.04),at(0,.04)];
  const u = b.map((n,k)=>n-a[k]), v = d.map((n,k)=>n-c[k]), way = [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  const [x,y] = skin(z,round,side), out = way[0]*x+way[1]*(y-shape(z)[3]), size = Math.hypot(...way)*(out<0 ? -1 : 1) || 1;
  return way.map(n=>n/size);
}

function paint([x,,z],round) {
  // White under the throat and belly, in patches, with a dark back and jaw.
  const patch = .06*Math.sin(z*2.1+x)+.05*Math.sin(z*5.3-2*x), low = .50+.19*smooth(-2.2,-3.6,z)+patch+.4*smooth(.6,3.2,z);
  const side = mix(back,flank,smooth(-.7,-.05,round));
  return mix(side,mix(pale,white,smooth(low+.05,low+.25,round)),smooth(low-.10,low+.10,round)*smooth(4,1.8,z));
}

// Extra marks for the vertex shader. Keep the skin coordinate unchanged so
// the throat grooves and scars travel with it. The recessed strip between
// the lips becomes the inside of the mouth when the jaw drops. An arm is a flipper.
const jaw = 2, iris = 3, lid = 4, roof = 5, floor = 6, arm = 7;

export function humpback() {
  const s = sculpt(), random = randomSource(71), upper = 10, lower = 14;
  // Closer together along the head, where a player comes near.
  const stations = [-7,-6.98,-6.93,-6.85,-6.72];
  for (let z=-6.55; z<6.8; z+=z<-2.5 ? .13 : .3) stations.push(z);
  stations.push(6.8);
  // Up one side from the lip to the back, down the other, and round underneath. Two points
  // tucked in at the lip make the dark line of the mouth.
  const half = [
    ...Array.from({length:upper},(_,i)=>-1+i/(upper-1)).map(r=>r>-.001 ? -.0001 : r),'in','out',
    ...[0,.03,.07,.13],...Array.from({length:lower-4},(_,i)=>.2+.8*i/(lower-5))
  ];
  const around = [...half.map(r=>[r,1]),...half.slice(1,-1).toReversed().map(r=>[r,-1])];
  s.loft(stations.map(z=>around.map(([r,side])=>{
    if (typeof r==='number') return skin(z,r,side);
    const [x,y] = skin(z,r==='in' ? -.0001 : 0,side), deep = smooth(corner,corner-.3,z)*smooth(-7,-6.8,z);
    return [x-side*.10*deep,y-(r==='in' ? .015 : .03)*deep,z];
  })),(p,k,i)=>{
    const [r] = around[i];
    if (typeof r==='number') return [...paint(p,r),r,0];
    return [...mix(paint(p,0),deep,smooth(corner+.05,corner-.12,p[2])),0,p[2]<corner ? (r==='in' ? roof : floor) : 0];
  });

  // The small fin on its low hump.
  s.ball([0,.80,2.35],[.17,.24,.95],back,10,6);
  s.fin([0,.80,2.35],[0,1.27,3.05],1.35,.22,.10,back,.16,6);

  const chord = (from,tip,t)=>(from+(tip-from)*t)*Math.sqrt(Math.max(.04,1-t**5));
  const flipper = (side,t)=>[side*(1.12+3.05*t),-1.22-1.15*t,-1.95+1.75*t+.95*t*t], fluke = (side,t)=>[side*(.04+2.22*t),.15+.04*t,6.05+.5*t+.62*t*t];
  // Knobs along the front edge of a flipper. The first and fourth are the biggest.
  const bumps = [.17,.10,.12,.17,.11,.12,.10,.10,.08,.07].map((r,i)=>[.07+.095*i,r]);
  const front = t=>-.5*chord(1.22,.62,t)-bumps.reduce((n,[at,r])=>n+r*Math.exp(-(((t-at)/.031)**2)),0);
  const behind = t=>.5*chord(1.22,.62,t)-.035*smooth(.4,.7,t)*Math.sin(t*61);
  for (const side of [-1,1]) {
    // White underneath, along the front and towards the tip, and dark on top.
    const steps = 48, round = 12;
    s.loft(Array.from({length:steps+1},(_,i)=>{
      const t = i/steps, [x,y,z] = flipper(side,t), thick = .15*(1-.72*t);
      return Array.from({length:round},(_,k)=>{
        const a = k*2*Math.PI/round, u = Math.cos(a), v = Math.sin(a), at = u<0 ? -u*front(t) : u*behind(t);
        return [x+side*.38*v*thick,y+.92*v*thick,z+at];
      });
    }),(p,i,k)=>{
      const t = i/steps, u = Math.cos(k*2*Math.PI/round), v = Math.sin(k*2*Math.PI/round);
      const fair = Math.max(smooth(-.45,-.95,u)*smooth(.06,.3,t),smooth(.45,1,t+.12*Math.sin(p[2]*6+p[0]*4))*.8);
      return [...(v<-.1 ? white : mix(flank,white,fair*.85)),0,arm];
    });
    s.fin(fluke(side,0),[side*2.26,.19,6.55],1.5,.16,.09,(p,v)=>[...(v*side<0 ? mix(flank,white,smooth(.5,1.1,Math.abs(p[0])+.25*Math.sin(p[2]*7))) : back),0,1],.62,12);
    // A ragged edge along the back of the tail.
    for (let i=0; i<9; i++) {
      const t = .1+.095*i, [x,y,z] = fluke(side,t);
      s.ball([x,y,z+chord(1.5,.16,t)/2-.05],[.15,.035,.075+.03*(i%3)],[...back,0,1],6,4);
    }
  }

  // Something round stuck on the skin: rings of points as [how far out, how wide].
  function stud(p,way,rings,sides,look) {
    const across = Math.abs(way[1])>.9 ? [1,0,0] : [way[2],0,-way[0]].map(n=>n/Math.hypot(way[0],way[2]));
    const up = [way[1]*across[2]-way[2]*across[1],way[2]*across[0]-way[0]*across[2],way[0]*across[1]-way[1]*across[0]];
    s.tube(rings.map(([h,w])=>[p.map((n,k)=>n+way[k]*h),across.map(n=>n*w),up.map(n=>n*w)]),sides,look);
  }
  // Knobs on its head, each with a hair in life. They're in rows: a few along the middle of the
  // snout, two rows each side of it, one along the lower lip, and a bunch at the tip and chin.
  const knob = (z,r,side,size)=>stud(skin(z,r,side),facing(z,r,side),[[-.05,1.5],[0,1.28],[.030,.92],[.058,.54],[.068,.14]].map(([h,w])=>[h*size/.08,w*size]),8,
    (p,v,t)=>[...mix(mix(back,flank,.5),pale,.42*smooth(.35,1,t)),0,r>0 ? jaw : 1]);
  for (const [i,z] of [-6.45,-5.85,-5.2,-4.5].entries()) knob(z,-.999,1,.078+.008*(i%2));
  for (const side of [-1,1]) {
    for (let i=0; i<5; i++) knob(-6.45+.56*i+.12*random(),-.60+.07*(random()-.5),side,.078+.018*random());
    for (let i=0; i<6; i++) knob(-6.60+.50*i+.14*random(),-.27+.09*(random()-.5),side,.078+.02*random());
    for (let i=0; i<6; i++) knob(-6.55+.52*i+.12*random(),.19+.05*(random()-.5),side,.072+.02*random());
    knob(-6.86,-.45,side,.07);
    knob(-6.84,.30,side,.08);
    knob(-6.80,.62,side,.08);
  }

  // Barnacles: a crusty patch on the chin, a band along each side of the jaw, a line under the
  // throat, a few on the snout and the front edges, and almost none on the back and sides.
  const barnacle = (p,way,r,part=1)=>stud(p,way,[[-.4,1.05],[.35,.9],[.8,.5],[.55,.28]].map(([h,w])=>[h*r,w*r]),8,
    (p,v,t)=>[...(t>.9 ? [.16,.13,.10] : mix(bare,crust,t+.2*Math.sin(v*9))),0,part]);
  function scatter(count,z,round,long,wide,size,sides=[-1,1]) {
    for (const side of sides) for (let i=0; i<count; i++) {
      const a = i*2.4+random(), r = Math.sqrt((i+.4)/count), q = Math.max(-6.96,z+long*r*Math.cos(a)), t = Math.min(.999,round+wide*r*Math.sin(a));
      barnacle(skin(q,t,side),facing(q,t,side),size*(1.2-.5*r)*(.75+.5*random()),t>0 ? jaw : 1);
    }
  }
  scatter(15,-6.72,.80,.24,.22,.062);
  scatter(10,-6.2,.40,.30,.12,.058);
  scatter(12,-5.35,.34,.55,.10,.056);
  scatter(9,-4.3,.36,.45,.10,.056);
  scatter(10,-5.6,.93,.55,.07,.060);
  scatter(7,-4.2,.92,.6,.08,.056);
  scatter(4,-2.6,.86,.5,.10,.054);
  scatter(4,-6.35,-.42,.22,.10,.056);
  scatter(3,-3.25,-.45,.25,.12,.056);
  for (const side of [-1,1]) {
    for (const [i,[t,r]] of bumps.entries()) for (let k=0; k<[4,0,1,3,0,2,0,1,2,4][i]; k++) {
      const at = t+.05*(random()-.5), [x,y,z] = flipper(side,at);
      barnacle([x+.05*(random()-.5),y+.05*(random()-.4),z+front(at)+.02],[side*.2,.5*(random()-.3),-.9],.036+.12*r,arm);
    }
    for (let i=0; i<7; i++) {
      const t = .90+.09*random(), [x,y,z] = fluke(side,t);
      barnacle([x,y+.02*(random()-.5),z-chord(1.5,.16,t)/2+.03],[side*.4,.5*(random()-.5),-.85],.055);
    }
    // The eye, in a low mound of skin.
    const spot = Array.from({length:41},(_,i)=>i/40).map(r=>skin(eye.z,r,side)).reduce((a,b)=>Math.abs(a[1]-eye.y)<Math.abs(b[1]-eye.y) ? a : b), [x,y,z] = spot;
    s.ball([x-side*.055,y,z],[.13,.185,.25],[...mix(back,flank,.7),0,1],14,10);
    s.ball([x+side*.035,y-.005,z-.01],[.055,.085,.115],[.13,.075,.045,0,iris],12,8);
    s.ball([x+side*.066,y-.005,z-.018],[.028,.052,.060],[.012,.014,.02,0,iris],10,7);
    s.ball([x+side*.088,y+.028,z-.040],[.012,.017,.017],[1.5,1.5,1.5,0,iris],6,4);
    // Its upper lid comes down over the top of the eye.
    s.ball([x+side*.030,y+.062,z-.005],[.068,.045,.135],[...flank,0,lid],12,6);
  }
  // The loft normally closes the tip with a fan from the crown. Join
  // matching heights across the snout instead, so no skin spans the gap
  // between the two jaws. Preserve the winding and the far end of the loft.
  const geometry = s.geometry(), count = around.length;
  const tip = [0,count-1,1];
  for (let i=1; i<count/2-1; i++) {
    tip.push(i,count-i,count-i-1, i,count-i-1,i+1);
  }
  tip.push(count/2-1,count/2+1,count/2);
  let at = 0;
  const index = geometry.index?.array ?? geometry.faces; // The headless mesh stores the same indices directly.
  for (let i=0; i<index.length && at<tip.length; i+=3) {
    if (index[i]<count && index[i+1]<count && index[i+2]<count) {
      for (let j=0; j<3; j++) index[i+j] = tip[at++];
    }
  }
  geometry.computeVertexNormals();
  return geometry;
}
