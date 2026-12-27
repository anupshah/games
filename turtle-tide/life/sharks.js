import { smooth } from '../sea/sand.js';
import { mix, sculpt, through } from '../sculpt.js';

// Four sharks, facing -Z, from measured proportions where there are any. The great white
// and the tiger shark end a dive. The blacktip reef shark is harmless, and has to look
// it: small and slim, sandy brown, with black tips to its fins. So is the grey nurse shark, which
// has to look like nothing but itself. The big two have a simple version, without `fine`, for
// one that's only ever seen from far off.
const dark = [.035,.05,.07], shine = [1.5,1.5,1.5];

export function eyes(s,x,y,z,size,share=0) {
  for (const side of [-1,1]) {
    s.ball([side*x,y,z],[size*.55,size,size],[...dark,share]);
    s.ball([side*(x+size*.42),y+size*.36,z-size*.3],[size*.26,size*.28,size*.28],[...shine,share],6,4);
  }
}

// A big shark's mouth, from photographs of real ones. It's a slit under the head, from `front` back
// to its corners at `back`. `lip` and `low` are how high it is at each, and it bows up by `bow` in
// between. The corners are its lowest points, or the shark looks as if it's smiling. `hinge` is
// where the jaw turns. It's behind all the skin that moves, or the throat would swing up as the chin
// goes down, and above the mouth, so that the chin tucks back under the snout. The jaw turns by the
// first of `open`, in radians, as the shark cruises, by the second as it comes near, and by the third as it bites.
// creatures.js turns it on the graphics card.
//
// A great white that bites also tips its snout up, by `lift` in radians, and pushes its gums and top teeth out of the lip, by `gums`
// down and forwards. If only the chin dropped, the top lip would be flat and the bottom one round, which looks like a laugh. Lifting
// the middle of the top lip makes it an arch, with the corners lowest.
export const jaws = {
  white:{front:-2.03, back:-1.62, lip:-.236, low:-.285, bow:.022, hinge:[.08,-1.20], open:[.125,.19,.46], lift:.46, gums:[.085,.05]},
  tiger:{front:-1.955, back:-1.54, lip:-.158, low:-.205, bow:.012, hinge:[.12,-1.12], open:[.03,.085]},
  nurse:{front:-2.37, back:-1.86, lip:-.325, low:-.318, bow:.022, hinge:[.02,-1.52], open:[.07,.07]}
};
const inside = [.17,.125,.14], gum = [.55,.46,.47], throat = [.05,.02,.03], pink = [.62,.33,.35], tooth = [.80,.80,.74];

// How much of the jaw's turn a point under the mouth makes. `deep` is how far down it is, from 0 at
// the lip to 1 at the bottom. The lip stays put at the corners, and the throat gives for a little way
// behind them, so the skin is all one piece.
const give = ({back},z,deep)=>smooth(0,.30,back+.42*deep-z);
// How much of the snout's lift a point over the mouth makes. `high` is how far up it is, from 0 at the lip to 1 at the top of the head.
const raised = ({front,back,lift},z,high)=>lift ? smooth(back+.55*high,front,z) : 0;

// A shark's body with its mouth cut into the underside of its head. The far-off version has the jaw
// already open, because its shader doesn't move it. `thin` is how wide a tooth is next to the usual,
// and `wild` is how far the teeth lean every which way.
function bite(s,sections,sides,paint,mouth,{rows,count,tall,thin=1,wild=0},fine) {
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
    const over = a=>fine ? -raised(mouth,z,Math.min(1,Math.max(0,(on(z,a)[1]-cut(z))/(at(z)[0]+at(z)[2]-cut(z))))) : 0;
    const place = (list,a,was,share)=>{ const p = on(z,a); list.push(a===was ? list.at(-1) : add(turn(p,share),[...coat(p,z),fine ? share : 0,0])); };
    let was;
    for (let i=0; i<=2*half; i++) {
      const a = Math.min(Math.PI-e,Math.max(e,(i/half-.5)*Math.PI));
      if (i===2*half && z<=front) top.push(top[0]);
      else place(top,a,was,over(a));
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
  // A great white's come down to the roots of its teeth.
  const bites = fine && mouth.lift, [deepest,flesh] = bites ? [throat,pink] : [inside,gum];
  const within = [[0,0,0],bites ? [0,.012,.004] : [0,.04,.012],[0,.06,.0],[1,.06,.0],[1,.04,-.008],[1,0,0]], pale = bites ? [.6,.9,0,0,.5,.55] : [.45,.75,0,0,.9,1], around = 40;
  // How much of the snout's lift, or of the jaw's turn, each side of the mouth makes, and how far out the gums come. Both fade out at the corners.
  const goes = (moves,p)=>moves ? give(mouth,p[2],0) : bites ? -raised(mouth,p[2],0) : 0, out = d=>bites ? 1-Math.abs(2*d/total-1)**4 : 0;
  const wet = Array.from({length:around+1},(_,i)=>place(total*i/around)), pocket = [];
  for (let i=1; i<=around; i++) for (let k=1; k<within.length; k++) {
    const a = (i-1)*within.length+k-1, b = a+within.length;
    pocket.push(a,a+1,b,a+1,b+1,b);
  }
  s.patch(wet.flatMap(({p,into})=>within.map(([moves,deep,up])=>turn(p.map((n,k)=>n+into[k]*deep+(k===1 ? up : 0)),goes(moves,p)))),
    wet.flatMap(({p},i)=>within.map(([moves,deep],k)=>[...mix(deepest,flesh,pale[k]),fine ? goes(moves,p) : 0,1+(!moves && deep ? out(total*i/around) : 0)])),pocket);
  for (const moves of [0,1]) for (let row=0; row<rows; row++) for (let i=0; i<count; i++) {
    const t = (i+.5+(moves+row)%2*.5)/count;
    if (Math.abs(2*t-1)>.94) continue;
    // The lower ones are narrower, and lean out a little. The upper ones are in the lip's shadow.
    const {p,way,into} = place(t*total), wide = thin*total/count*(moves ? .34 : .46), share = goes(moves,p);
    const long = tall*(1-.6*Math.abs(2*t-1)**2)*(row ? .8 : 1)*(1+(.14+.3*wild)*Math.sin(i*2.4+moves)), sign = moves ? 1 : -1;
    const lean = (moves ? -.12 : .15)+wild*(.3*Math.sin(i*3.7+row*2)-.35), slant = wild*.45*Math.sin(i*5.3+row);
    const set = (along,rise,deep)=>{
      const q = p.map((n,k)=>n+way[k]*along+into[k]*(deep+.014+.026*row));
      q[1] += rise*sign;
      return turn(q,share);
    };
    s.patch([set(-wide,.001,0),set(wide,.001,0),set(slant*long,long,lean*long),set(0,long*.3,-.008)],[.72,.72,1,.88].map((lit,k)=>[...tooth.map(n=>n*lit*(row ? .82 : 1)*(moves || bites ? 1 : .84)),fine ? share : 0,1+(moves ? 0 : out(t*total)*(k===2 ? 1.45 : 1))]),[0,3,2,3,1,2,0,1,3]);
  }
}

// A thick, heavy body, 4.8 m long, with a cone for a nose, an upright fin and a tail like a
// half moon. Its fins are small next to its body, which is most of what makes it look bulky.
export function whiteShark(fine=true) {
  const s = sculpt(), grey = [.23,.28,.33], tip = [.09,.12,.16], white = [.95,.97,.96], sides = fine ? 30 : 10;
  bite(s,[
    [-2.4,.03,.022,.02],[-2.35,.025,.09,.075],[-2.24,.015,.175,.14],[-2.08,.0,.275,.215],[-1.86,-.015,.385,.31],[-1.55,-.03,.495,.425],
    [-1.2,-.04,.57,.55],[-.85,-.045,.605,.62],[-.45,-.04,.60,.62],[-.05,-.03,.565,.585],[.35,-.01,.48,.505],[.75,.02,.355,.385],
    [1.1,.045,.23,.25],[1.4,.06,.15,.145],[1.62,.07,.125,.085],[1.8,.075,.085,.07],[1.95,.08,.04,.05]
  ],sides,fine ? grey : (p,v)=>v<-.15 ? white : grey,jaws.white,{rows:fine ? 2 : 1,count:fine ? 21 : 14,tall:.054},fine);
  s.fin([0,.44,-.40],[0,1.06,.06],.66,.13,.075,grey,.12,fine ? 8 : 3);
  s.fin([0,.26,1.0],[0,.40,1.14],.17,.05,.02,grey,.02,3);
  s.fin([0,-.17,1.06],[0,-.30,1.2],.16,.05,.02,grey,.02,3);
  s.fin([0,.08,1.80],[0,.87,2.24],.46,.075,.04,grey,.18,fine ? 8 : 3);
  s.fin([0,.07,1.80],[0,-.60,2.10],.42,.07,.04,grey,.14,fine ? 8 : 3);
  for (const side of [-1,1]) {
    if (fine) s.ball([side*.115,.07,1.62],[.075,.016,.3],grey,8,6); // The keel on each side of its tail.
    s.fin([side*.45,-.24,-1.0],[side*1.36,-.76,-.58],.60,.11,.055,(p,v)=>v*side<0 ? mix(white,tip,smooth(1.08,1.24,Math.abs(p[0]))) : mix(grey,tip,.4*smooth(1.08,1.28,Math.abs(p[0]))),.20,fine ? 9 : 3);
    s.fin([side*.2,-.33,.72],[side*.40,-.47,.94],.26,.06,.022,(p,v)=>v*side<0 ? white : grey,.05,3);
  }
  if (!fine) return s.geometry();
  const up = -raised(jaws.white,-1.90,.6);
  eyes(s,.340,.09,-1.90,.036,up);
  // A heavy brow that slopes down towards the snout, so it glares from in front.
  for (const side of [-1,1]) s.tube([[.340,.176,-1.78,.004],[.341,.156,-1.84,.019],[.329,.134,-1.90,.026],[.303,.110,-1.96,.021],[.272,.092,-2.02,.004]]
    .map(([x,y,z,r])=>[[side*x,y,z],[r*1.3,0,0],[0,r,0]]),8,[.20,.245,.29,up]);
  return s.geometry();
}

// A wide, blunt head on a body that's thickest behind it and slims down to a long top to its tail. From photographs: it's grey-brown,
// and its stripes are faint, so creatures.js paints them only a little stronger than they are.
export function tigerShark(fine=true) {
  const s = sculpt(), olive = [.43,.43,.385];
  bite(s,[
    [-2.06,.0,.15,.07],[-2.02,.0,.27,.13],[-1.9,.0,.36,.205],[-1.68,.0,.405,.285],[-1.35,.0,.425,.36],
    [-.95,.0,.435,.425],[-.45,.0,.415,.435],[.05,.01,.35,.375],[.55,.03,.25,.28],[1.0,.05,.17,.19],
    [1.4,.07,.11,.13],[1.75,.09,.08,.095],[2.05,.12,.045,.065]
  ],fine ? 26 : 10,fine ? olive : (p,v)=>v<-.35 ? [.95,.93,.82] : Math.sin(p[2]*13.2)>.3 ? [.31,.31,.28] : olive,jaws.tiger,{rows:1,count:fine ? 28 : 14,tall:.02},fine);
  s.fin([0,.31,-.28],[0,.74,.12],.62,.15,.045,olive,.10,fine ? 5 : 3);
  s.fin([0,.17,1.0],[0,.36,1.2],.3,.08,.02,olive,.04,3);
  s.fin([0,-.08,1.06],[0,-.26,1.26],.26,.07,.02,olive,.04,3);
  s.fin([0,.12,1.74],[0,1.08,3.0],.44,.10,.032,olive,.16,fine ? 7 : 3);
  s.fin([0,.06,1.78],[0,-.42,2.1],.36,.08,.028,olive,.06,fine ? 5 : 3);
  for (const side of [-1,1]) {
    s.fin([side*.3,-.16,-.82],[side*1.24,-.66,-.08],.64,.13,.045,olive,.18,fine ? 6 : 3);
    s.fin([side*.15,-.24,.52],[side*.38,-.38,.8],.3,.07,.022,olive,.05,3);
  }
  if (fine) eyes(s,.378,.075,-1.74,.043);
  return s.geometry();
}

// A grey nurse shark, 2.9 m long, from photographs from the side, the front and below. What tells it
// from the others is its two back fins of nearly the same size, set far back, with one underneath to
// match, a tail that's nearly all top, a flat pointed snout and a stout, humped body. Its teeth are
// thin needles that show all the time. creatures.js paints its spots and gills. It's made about
// twice as big, so that its mouth can be cut like a great white's.
export function nurseShark() {
  const s = sculpt(), bronze = [.58,.49,.375], edge = [.29,.24,.19], pale = [.93,.89,.80], sides = 30;
  bite(s,[
    [-2.70,-.215,.045,.022],[-2.66,-.213,.105,.055],[-2.57,-.208,.175,.095],[-2.43,-.200,.235,.137],[-2.26,-.186,.285,.19],[-2.06,-.165,.33,.26],
    [-1.80,-.125,.375,.345],[-1.50,-.08,.415,.42],[-1.12,-.03,.448,.485],[-.74,.01,.458,.515],[-.32,.03,.435,.505],[.10,.045,.375,.455],
    [.52,.065,.30,.375],[.95,.095,.215,.275],[1.33,.13,.145,.185],[1.62,.155,.105,.13],[1.86,.185,.075,.095],[2.04,.21,.04,.055]
  ],sides,bronze,jaws.nurse,{rows:3,count:21,tall:.056,thin:.42,wild:.5},true);
  const dusky = (root,tip,under)=>(p,v)=>{
    const long = Math.hypot(...tip.map((n,k)=>n-root[k])), t = Math.hypot(...p.map((n,k)=>n-root[k]))/long;
    return [...mix(under && under*v<0 ? pale : bronze,edge,.75*smooth(.72,1.0,t)),0,.25];
  };
  const fin = (root,tip,from,to,thick,sweep,steps,under)=>s.fin(root,tip,from,to,thick,dusky(root,tip,under),sweep,steps);
  fin([0,.36,.06],[0,.94,.30],.66,.17,.05,.10,9);
  fin([0,.24,1.04],[0,.71,1.26],.54,.15,.04,.09,8);
  fin([0,-.04,1.17],[0,-.47,1.42],.50,.15,.04,.09,8);
  // A long top to the tail, with a notch near its tip, and a short lobe under it.
  fin([0,.18,1.80],[0,.86,2.62],.46,.20,.05,.02,10);
  fin([0,.70,2.50],[0,.90,2.74],.22,.10,.022,.02,5);
  fin([0,.15,1.90],[0,-.36,2.16],.46,.13,.04,.06,7);
  for (const side of [-1,1]) {
    fin([side*.36,-.27,-.92],[side*1.06,-.60,-.42],.66,.20,.055,.13,9,side);
    fin([side*.13,-.27,.60],[side*.40,-.47,.84],.44,.12,.032,.06,6,side);
    // A small pale eye with a dark middle.
    const x = side*.262, y = -.125, z = -2.24;
    s.ball([x,y,z],[.022,.036,.046],[.62,.61,.42,0,1],10,7);
    s.ball([x+side*.014,y,z],[.012,.022,.022],[.02,.03,.04,0,1],8,6);
    s.ball([x+side*.023,y+.010,z-.012],[.005,.007,.007],[1.5,1.5,1.5,0,1],5,4);
  }
  return s.geometry(2.9/5.4);
}

// Its colours, in metres from its middle. `own` is 1 where the colour is final and .25 on a fin.
export const nursing = `
  vec3 hide = tint*(.86+.28*texture2D(ripple,local.xz*.5+local.y*.3).b);
  if (own<.1) {
    // Pale underneath, with a soft edge that rises towards the tail and drops round the head.
    float line = -.135+.03*sin(local.z*5.)+.17*smoothstep(.1,.95,local.z)+.02*smoothstep(-.9,-1.3,local.z);
    hide = mix(hide,vec3(.93,.89,.80),smoothstep(line+.055,line-.035,local.y));
    // Five gill slits, all in front of the fin.
    float gill = abs(fract((local.z+.86+.12*local.y)*17.5)-.5);
    float gills = step(-.86,local.z+.12*local.y)*step(local.z+.12*local.y,-.575)*smoothstep(-.17,-.14,local.y)*smoothstep(.075,.045,local.y)*step(.1,abs(local.x));
    hide *= 1.-.55*gills*smoothstep(.17,.05,gill);
  }
  if (own<.9) {
    // Rusty spots of all sizes, mostly on the back half.
    vec2 place = vec2(local.z,local.y-abs(local.x)), at = place*vec2(9.5,10.5)+vec2(step(0.,local.x)*3.7,0.)+1.6*vec2(texture2D(ripple,place*.45).b,texture2D(ripple,place.yx*.4).b), seat = floor(at);
    float chance = fract(sin(dot(seat,vec2(12.99,78.23)))*43758.5), size = .07+.21*fract(chance*31.);
    vec2 off = fract(at)-.5-.34*vec2(chance-.5,fract(chance*17.)-.5);
    float spot = smoothstep(size+.10,size-.08,length(off))*step(chance,mix(.10,.72,smoothstep(-.75,.15,local.z)))*smoothstep(-.15,-.06,local.y+.12*smoothstep(.2,.9,local.z));
    hide = mix(hide,vec3(.31,.19,.115),.55*spot);
    colour = lit(hide);
  } else colour = mix(lit(tint),tint,.5);
`;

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
  const tipped = (root,tip,black1)=>p=>{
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
