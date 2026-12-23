import { smooth } from './sand.js';
import { mix, sculpt, through } from './sculpt.js';

// Three sharks, facing -Z, from measured proportions where there are any. The great white
// and the tiger shark end a dive. The blacktip reef shark is harmless, and has to look
// it: small and slim, sandy brown, with black tips to its fins. The big two have a simple
// version, without `fine`, for one that's only ever seen from far off.
const dark = [.035,.05,.07], shine = [1.5,1.5,1.5];

export function eyes(s,x,y,z,size) {
  for (const side of [-1,1]) {
    s.ball([side*x,y,z],[size*.55,size,size],dark);
    s.ball([side*(x+size*.42),y+size*.36,z-size*.3],[size*.26,size*.28,size*.28],shine,6,4);
  }
}

// A big shark's mouth, from photographs of real ones. It's a slit under the head, from `front` back
// to its corners at `back`. `lip` and `low` are how high it is at each, and it bows up by `bow` in
// between. The corners are its lowest points, or the shark looks as if it's smiling. `hinge` is
// where the jaw turns. It's behind all the skin that moves, or the throat would swing up as the chin
// goes down, and above the mouth, so that the chin tucks back under the snout. The jaw turns by the
// first of `open`, in radians, as the shark cruises, and by the second as it comes near.
// creatures.js turns it on the graphics card.
export const jaws = {
  white:{front:-2.03, back:-1.62, lip:-.236, low:-.285, bow:.022, hinge:[.08,-1.20], open:[.125,.19]},
  tiger:{front:-1.955, back:-1.54, lip:-.158, low:-.188, bow:.012, hinge:[.12,-1.12], open:[.055,.10]}
};
const inside = [.17,.125,.14], gum = [.55,.46,.47], tooth = [.80,.80,.74];

// How much of the jaw's turn a point under the mouth makes. `deep` is how far down it is, from 0 at
// the lip to 1 at the bottom. The lip stays put at the corners, and the throat gives for a little way
// behind them, so the skin is all one piece.
const give = ({back},z,deep)=>smooth(0,.30,back+.42*deep-z);

// A shark's body with its mouth cut into the underside of its head. The far-off version has the jaw
// already open, because its shader doesn't move it.
function bite(s,sections,sides,paint,mouth,{rows,count,tall},fine) {
  const {front,back,lip,low,bow,hinge,open} = mouth, at = through(sections);
  const cut = z=>{ const t = Math.min(1,Math.max(0,(z-front)/(back-front))); return lip+(low-lip)*t**3+bow*Math.sin(Math.PI*t); };
  // How far round the body the lip is. In front of the mouth, the head goes all the way round.
  const edge = z=>{ const [y,,h] = at(z); return z<=front ? -Math.PI/2 : Math.asin(Math.max(z<back ? -1 : -.96,Math.min(-.05,(cut(z)-y)/h))); };
  const on = (z,a)=>{ const [y,w,h] = at(z); return [w*Math.cos(a),y+h*Math.sin(a),z]; };
  const turn = ([x,y,z],share)=>{
    if (fine || !share) return [x,y,z];
    const c = Math.cos(open[0]*share), q = Math.sin(open[0]*share), up = y-hinge[0], far = z-hinge[1];
    return [x,hinge[0]+up*c+far*q,hinge[1]+far*c-up*q];
  };
  const half = Math.round(sides/2), steps = fine ? 16 : 5;
  const along = Array.from({length:steps+1},(_,i)=>front+(back-front)*(i/steps)**1.5);
  const zs = sections.map(q=>q[0]), rings = [...zs.filter(z=>z<front-.03),...along,...[.07,.15,.25,.36,.48].map(n=>back+n),...zs.filter(z=>z>back+.53)];
  const corners = [], colours = [], joins = [];
  const add = (p,colour)=>corners.push(p)&&colours.push(colour)&&corners.length-1;
  const coat = (p,z)=>{ const [y,,h] = at(z); return typeof paint==='function' ? paint(p,(p[1]-y)/h) : paint; };
  const face = (a,b,c)=>{ if (a!==b && b!==c && c!==a) joins.push(a,b,c); };
  // Over the head from one lip to the other, and then under the jaw. The two share their edges
  // except along the mouth. Points keep to the same lines along the body, and stop at the lip.
  const grid = rings.map(z=>{
    const e = edge(z), bottom = at(z)[0]-at(z)[2], top = [], under = [];
    const place = (list,a,was,share)=>{ const p = on(z,a); list.push(a===was ? list.at(-1) : add(turn(p,share),[...coat(p,z),fine ? share : 0,0])); };
    let was;
    for (let i=0; i<=2*half; i++) {
      const a = Math.min(Math.PI-e,Math.max(e,(i/half-.5)*Math.PI));
      if (i===2*half && z<=front) top.push(top[0]);
      else place(top,a,was,0);
      was = a;
    }
    was = undefined;
    if (z>=front) for (let i=0; i<=half; i++) {
      const a = Math.max(Math.PI-e,Math.min(2*Math.PI+e,(1+i/half)*Math.PI)), down = cut(z)-on(z,a)[1];
      if (z>=back && a===Math.PI-e) under.push(top.at(-1));
      else if (z>=back && a===2*Math.PI+e) under.push(top[0]);
      else place(under,a,was,give(mouth,z,Math.min(1,Math.max(0,down/Math.max(.001,cut(z)-bottom)))));
      was = a;
    }
    return {top,under};
  });
  grid.forEach((ring,k)=>{
    if (!k) return;
    for (const side of ['top','under']) for (let i=1; i<ring[side].length && grid[k-1][side].length; i++) {
      const [a,b,c,d] = [grid[k-1][side][i-1],grid[k-1][side][i],ring[side][i-1],ring[side][i]];
      face(a,b,c);
      face(b,d,c);
    }
  });
  const nose = grid[0].top, end = [...grid.at(-1).top,...grid.at(-1).under.slice(1)];
  for (let i=2; i<nose.length; i++) face(nose[0],nose[i],nose[i-1]);
  for (let i=2; i<end.length; i++) face(end[0],end[i-1],end[i]);
  s.patch(corners,colours,joins);

  // Round the lip, from one corner to the other.
  const halfway = Array.from({length:25},(_,i)=>back+(front+.004-back)*(1-(1-i/24)**2));
  const line = [...halfway.map(z=>[1,z]),...halfway.toReversed().map(z=>[-1,z])].map(([side,z])=>[side*on(z,edge(z))[0],cut(z),z]), far = [0];
  for (let i=1; i<line.length; i++) far.push(far[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][2]-line[i-1][2]));
  // Each place has the way along the lip and the way into the mouth.
  const total = far.at(-1), place = d=>{
    const k = Math.min(line.length-1,Math.max(1,far.findIndex(f=>f>=d))), t = (d-far[k-1])/(far[k]-far[k-1]);
    const p = mix(line[k-1],line[k],t), way = line[k].map((n,j)=>(n-line[k-1][j])/(far[k]-far[k-1]));
    const inner = Math.sign(way[2]*-p[0]-way[0]*(back-p[2])) || 1;
    return {p,way,into:[way[2]*inner,0,-way[0]*inner]};
  };
  // Inside, pale gums run back from each lip to something dark, so nobody can see out of the
  // other side.
  const within = [[0,0,0],[0,.04,.012],[0,.06,.0],[1,.06,.0],[1,.04,-.008],[1,0,0]], pale = [.45,.75,0,0,.9,1], around = 40;
  const wet = Array.from({length:around+1},(_,i)=>place(total*i/around)), pocket = [];
  for (let i=1; i<=around; i++) for (let k=1; k<within.length; k++) {
    const a = (i-1)*within.length+k-1, b = a+within.length;
    pocket.push(a,a+1,b,a+1,b+1,b);
  }
  s.patch(wet.flatMap(({p,into})=>within.map(([moves,deep,up])=>turn(p.map((n,k)=>n+into[k]*deep+(k===1 ? up : 0)),moves*give(mouth,p[2],0)))),
    wet.flatMap(({p})=>within.map(([moves],k)=>[...mix(inside,gum,pale[k]),fine ? moves*give(mouth,p[2],0) : 0,1])),pocket);
  for (const moves of [0,1]) for (let row=0; row<rows; row++) for (let i=0; i<count; i++) {
    const t = (i+.5+(moves+row)%2*.5)/count;
    if (Math.abs(2*t-1)>.94) continue;
    // The lower ones are narrower, and lean out a little. The upper ones are in the lip's shadow.
    const {p,way,into} = place(t*total), wide = total/count*(moves ? .34 : .46), share = moves*give(mouth,p[2],0);
    const long = tall*(1-.6*Math.abs(2*t-1)**2)*(row ? .8 : 1)*(1+.14*Math.sin(i*2.4+moves)), sign = moves ? 1 : -1;
    const set = (along,rise,deep)=>{
      const q = p.map((n,k)=>n+way[k]*along+into[k]*(deep+.014+.026*row));
      q[1] += rise*sign;
      return turn(q,share);
    };
    s.patch([set(-wide,.001,0),set(wide,.001,0),set(0,long,(moves ? -.12 : .15)*long),set(0,long*.3,-.008)],[.72,.72,1,.88].map(lit=>[...tooth.map(n=>n*lit*(row ? .82 : 1)*(moves ? 1 : .84)),fine ? share : 0,1]),[0,3,2,3,1,2,0,1,3]);
  }
}

// A thick, heavy body, 4.8 m long, with a cone for a nose, an upright fin and a tail like a
// half moon. Its fins are small next to its body, which is most of what makes it look bulky.
export function whiteShark(fine=true) {
  const s = sculpt(), grey = [.23,.28,.33], tip = [.09,.12,.16], white = [.95,.97,.96], sides = fine ? 30 : 10;
  bite(s,[
    [-2.4,.03,.02,.02],[-2.35,.025,.085,.075],[-2.24,.015,.16,.14],[-2.08,.0,.245,.215],[-1.86,-.015,.33,.31],[-1.55,-.03,.42,.41],
    [-1.2,-.04,.485,.50],[-.85,-.045,.52,.55],[-.45,-.04,.525,.555],[-.05,-.03,.505,.535],[.35,-.01,.44,.475],[.75,.02,.335,.37],
    [1.1,.045,.225,.25],[1.4,.06,.15,.145],[1.62,.07,.125,.085],[1.8,.075,.085,.07],[1.95,.08,.04,.05]
  ],sides,fine ? grey : (p,v)=>v<-.15 ? white : grey,jaws.white,{rows:fine ? 2 : 1,count:fine ? 26 : 14,tall:.046},fine);
  s.fin([0,.40,-.40],[0,1.01,.06],.66,.13,.075,grey,.12,fine ? 8 : 3);
  s.fin([0,.26,1.0],[0,.40,1.14],.17,.05,.02,grey,.02,3);
  s.fin([0,-.17,1.06],[0,-.30,1.2],.16,.05,.02,grey,.02,3);
  s.fin([0,.08,1.80],[0,.87,2.24],.46,.075,.04,grey,.18,fine ? 8 : 3);
  s.fin([0,.07,1.80],[0,-.60,2.10],.42,.07,.04,grey,.14,fine ? 8 : 3);
  for (const side of [-1,1]) {
    if (fine) s.ball([side*.115,.07,1.62],[.075,.016,.3],grey,8,6); // The keel on each side of its tail.
    s.fin([side*.38,-.24,-1.0],[side*1.28,-.76,-.58],.60,.11,.055,(p,v)=>v*side<0 ? mix(white,tip,smooth(1.0,1.16,Math.abs(p[0]))) : mix(grey,tip,.4*smooth(1.0,1.2,Math.abs(p[0]))),.20,fine ? 9 : 3);
    s.fin([side*.2,-.33,.72],[side*.40,-.47,.94],.26,.06,.022,(p,v)=>v*side<0 ? white : grey,.05,3);
  }
  if (fine) eyes(s,.292,.09,-1.90,.036);
  return s.geometry();
}

// A slimmer body with a wide, blunt head, a small fin and a long top to its tail.
export function tigerShark(fine=true) {
  const s = sculpt(), olive = [.43,.49,.40];
  bite(s,[
    [-2.06,.0,.15,.07],[-2.02,.0,.27,.13],[-1.9,.0,.36,.205],[-1.68,.0,.405,.275],[-1.35,.0,.415,.335],
    [-.95,.0,.41,.385],[-.45,.0,.385,.39],[.05,.01,.33,.345],[.55,.03,.245,.265],[1.0,.05,.17,.19],
    [1.4,.07,.11,.13],[1.75,.09,.08,.095],[2.05,.12,.045,.065]
  ],fine ? 26 : 10,fine ? olive : (p,v)=>v<-.35 ? [.95,.93,.82] : Math.sin(p[2]*13.2)>.3 ? [.2,.24,.2] : olive,jaws.tiger,{rows:1,count:fine ? 28 : 14,tall:.026},fine);
  s.fin([0,.31,-.28],[0,.74,.12],.62,.15,.045,olive,.10,fine ? 5 : 3);
  s.fin([0,.17,1.0],[0,.36,1.2],.3,.08,.02,olive,.04,3);
  s.fin([0,-.08,1.06],[0,-.26,1.26],.26,.07,.02,olive,.04,3);
  s.fin([0,.12,1.74],[0,1.08,3.0],.44,.10,.032,olive,.16,fine ? 7 : 3);
  s.fin([0,.06,1.78],[0,-.42,2.1],.36,.08,.028,olive,.06,fine ? 5 : 3);
  for (const side of [-1,1]) {
    s.fin([side*.3,-.16,-.82],[side*1.24,-.66,-.08],.64,.13,.045,olive,.18,fine ? 6 : 3);
    s.fin([side*.15,-.24,.52],[side*.38,-.38,.8],.3,.07,.022,olive,.05,3);
  }
  if (fine) eyes(s,.372,.075,-1.74,.05);
  return s.geometry();
}

// A small, slim one, 1.7 m long. Everything about it is in the colours of its corners.
export function reefShark() {
  const s = sculpt(), tan = [.66,.53,.37], pale = [.93,.87,.74], white = [1.0,.99,.94], black = [.045,.04,.045];
  s.body([
    [-.86,.0,.018,.014],[-.845,.0,.05,.034],[-.80,.0,.078,.055],[-.70,.0,.098,.08],[-.56,-.002,.108,.105],[-.38,-.002,.112,.128],
    [-.18,.0,.110,.135],[.02,.004,.096,.118],[.20,.01,.074,.092],[.36,.018,.05,.064],[.50,.024,.034,.042],[.60,.03,.026,.032],[.66,.034,.012,.018]
  ],20,(p,v)=>{
    // White below, a pale band along the side that runs up at the back, and tan above.
    const band = smooth(-.35,.35,p[2])*smooth(.62,.3,p[2]);
    return v<-.18 ? white : v<.12+.30*band ? mix(white,pale,smooth(-.18,.05,v)*(1-band)) : mix(pale,tan,smooth(.1+.3*band,.36+.3*band,v));
  });
  // Every fin ends in black, with a pale patch below it.
  const tipped = (root,tip,black1=.62)=>p=>{
    const long = Math.hypot(...tip.map((n,k)=>n-root[k])), t = Math.hypot(...p.map((n,k)=>n-root[k]))/long;
    return t>black1 ? black : mix(tan,white,smooth(.12,black1-.12,t));
  };
  const fin = (root,tip,from,to,thick,sweep,steps,black1)=>s.fin(root,tip,from,to,thick,tipped(root,tip,black1),sweep,steps);
  fin([0,.10,-.16],[0,.315,.03],.23,.045,.016,.05,12,.60);
  fin([0,.055,.36],[0,.155,.46],.12,.03,.009,.02,8,.60);
  fin([0,-.045,.36],[0,-.14,.46],.11,.03,.009,.02,8,.60);
  fin([0,.035,.60],[0,.275,.88],.15,.03,.012,.05,12,.74);
  fin([0,.03,.60],[0,-.15,.70],.14,.03,.012,.03,9,.52);
  for (const side of [-1,1]) {
    fin([side*.085,-.045,-.36],[side*.345,-.155,-.17],.17,.032,.014,.05,12,.70);
    fin([side*.045,-.085,.14],[side*.115,-.135,.23],.085,.02,.008,.01,6,.66);
  }
  eyes(s,.095,.018,-.70,.019);
  return s.geometry();
}
