import * as THREE from 'three';
import { kinds } from './curious-fish.js';
import { flyer, flying } from './flying-fish.js';
import { living } from './otter.js';
import { declare, mix, pool, sculpt, through } from './sculpt.js';
import { surge } from './surge.js';

// The shapes of the fish in curious-fish.js and flying-fish.js. Each is about one unit long, faces -Z and is a single draw.
// A colour's fourth number says which part it is, for the shaders here: 0 is painted skin and 1 is left as it
// is. Its fifth is how far that part flaps.
const plain = colour=>[...colour.slice(0,3),1,0], loose = (colour,flap)=>[...colour.slice(0,3),.5,flap];
const dark = plain([.05,.05,.09]), white = plain([1.06,1.06,1.06]);
const add = (a,b)=>a.map((n,k)=>n+b[k]), times = (a,n)=>a.map(v=>v*n);
const cross = (a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit = a=>times(a,1/(Math.hypot(...a) || 1));

// An eye that looks along `way`, with a wide ring of white around it.
function eye(s,at,way,size,{ring=[.30,.80,.86],pupil=.5,iris=.74}={}) {
  const out = unit(way), across = unit(cross(out,[0,1,0])), up = cross(across,out);
  // Part of a slightly larger ball, `r` of its width.
  const cap = (r,over,colour)=>s.tube([1,.72,.4,.06].map(n=>{
    const a = Math.asin(r)*n, w = size*over*Math.sin(a);
    return [add(at,times(out,size*over*Math.cos(a))),times(across,w),times(up,w)];
  }),14,colour);
  s.ball(at,[size,size,size],white,12,8);
  cap(iris,1.04,plain(ring));
  cap(pupil,1.09,dark);
  s.ball(add(at,add(times(out,1.04*size),add(times(up,.24*size),times(across,-.2*size)))),times([1,1,1],.14*size),white,6,4);
}

// A fan of flat rays from `root`, `long` in the direction `out`, spread by `wide` along `across`.
function fan(s,root,out,across,long,wide,colour,flap,rays=6) {
  const corners = [root], colours = [loose(colour,0)], joins = [];
  for (let i=0; i<=rays*2; i++) {
    const t = i/rays-1, edge = (i%2 ? .93 : 1)*(1-.16*t*t);
    corners.push(add(root,add(times(out,long*edge*Math.cos(t*.7)),times(across,wide*t))));
    colours.push(loose(times(colour,i%2 ? .8 : 1.06),flap));
    if (i) joins.push(0,i,i+1);
  }
  s.patch(corners,colours,joins);
}

// A pufferfish with spines, before and after it puffs up. Both are built by the same steps, so each corner
// of one goes to the same corner of the other.
const slim = through([[0,-.505,-.012,.050,.045],[1,-.47,-.006,.088,.080],[2,-.41,.004,.142,.122],[3,-.31,.012,.182,.162],[4,-.17,.012,.192,.182],[5,-.01,.010,.170,.172],[6,.13,.010,.128,.130],[7,.25,.012,.076,.080],[8,.33,.012,.042,.050],[9,.38,.012,.024,.046]]);
const round = through([[0,-.56,-.035,.082,.078],[1,-.525,-.035,.165,.160],[2,-.455,-.035,.275,.270],[3,-.33,-.035,.400,.400],[4,-.14,-.035,.482,.485],[5,.07,-.035,.482,.488],[6,.25,-.035,.390,.395],[7,.38,-.030,.235,.240],[8,.455,-.02,.100,.105],[9,.515,-.01,.032,.055]]);
function puffer(big) {
  const s = sculpt(), at = big ? round : slim, [back,belly,spots] = kinds.puffer.colours, steps = 26;
  const ring = i=>{ const [z,y,w,h] = at(9*i/steps); return [z,y,w,h]; };
  s.body(Array.from({length:steps+1},(_,i)=>ring(i)),22,(p,v)=>[...mix(belly,back,Math.min(1,Math.max(0,.5+2.2*(v+.12)))),0,v]);
  const skin = (t,a)=>{ const [z,y,w,h] = at(9*t); return [w*Math.cos(a),y+h*Math.sin(a),z]; };
  // Spines all over it, which lie flat until it puffs up.
  const spines = 150;
  for (let i=0; i<spines; i++) {
    const t = .17+.65*((i+.5)/spines), a = i*2.39996, root = skin(t,a), long = big ? .125 : .085;
    if (Math.sin(a)>-.1 && t<.36 && Math.abs(Math.cos(a))>.3 && Math.sin(a)<.85) continue; // Clear of its eyes.
    const along = unit(add(skin(t+.02,a),times(skin(t-.02,a),-1))), over = unit(add(skin(t,a+.05),times(skin(t,a-.05),-1)));
    let out = unit([Math.cos(a),Math.sin(a),0]);
    out = unit(add(out,times(along,-(out[0]*along[0]+out[1]*along[1]+out[2]*along[2]))));
    const tip = add(root,times(unit(add(times(out,big ? 1 : .22),times(along,big ? .06 : 1))),long)), thick = big ? .019 : .012;
    const base = [0,2.1,4.2].map(b=>add(root,add(times(out,-.01),add(times(along,thick*Math.cos(b)),times(over,thick*Math.sin(b))))));
    const pale = plain([.98,.93,.86]), tipped = plain([1.08,1.06,1.02]);
    s.patch([...base,tip],[pale,pale,pale,tipped],[0,1,3,1,2,3,2,0,3]);
  }
  // Big eyes, which open wide, and a small mouth that turns into an O.
  for (const side of [-1,1]) {
    if (big) eye(s,[side*.262,.185,-.375],[side*.62,.16,-.78],.104,{pupil:.36,iris:.66});
    else eye(s,[side*.128,.070,-.345],[side*.94,.10,-.42],.056,{pupil:.62,iris:.86});
    const root = big ? [side*.475,-.03,-.10] : [side*.168,-.005,-.12];
    fan(s,root,unit([side*(big ? .85 : .55),.05,big ? .55 : .85]),[0,1,0],.155,.105,[.93,.90,.92],1);
  }
  const lips = big ? [-.575,-.035,.058,.066,.027] : [-.512,-.014,.040,.013,.017], [z,y,w,h,thick] = lips, pink = plain([1.0,.70,.70]);
  s.tube(Array.from({length:15},(_,i)=>{
    const a = i*2*Math.PI/14, out = [Math.cos(a),Math.sin(a),0];
    return [[w*out[0],y+h*out[1],z],times(out,thick),[0,0,thick]];
  }),6,pink);
  s.ball([0,y,z+.012],[w,h,.012],plain([.22,.05,.10]),10,4);
  // The fins stay small, however big it gets.
  const top = big ? [0,.33,.33] : [0,.115,.17], under = big ? [0,-.385,.33] : [0,-.10,.17], tail = big ? [0,-.01,.50] : [0,.012,.365], pale = [.93,.89,.86];
  fan(s,top,unit([0,.8,.6]),unit([0,-.6,.8]),.14,.075,pale,.7,4);
  fan(s,under,unit([0,-.8,.6]),unit([0,.6,.8]),.125,.07,pale,.7,4);
  fan(s,tail,[0,0,1],[0,1,0],.155,.085,pale,.6,5);
  return s.geometry();
}

// A lionfish, with its great fan of striped fins folded back or spread wide. On a fin, the fifth number is how
// far along it is, for the stripes.
function lionfish(open) {
  const s = sculpt(), [red,pale] = kinds.lionfish.colours, ray = t=>[...pale,.25,t], web = t=>[...pale,.5,t];
  s.body([[-.44,-.035,.018,.022],[-.425,-.03,.042,.050],[-.37,-.012,.070,.092],[-.28,.008,.094,.135],[-.16,.016,.100,.160],[-.02,.012,.086,.150],[.12,.008,.062,.112],[.23,.006,.038,.070],[.31,.006,.022,.052]],16,(p,v)=>[...mix(pale,red,.5+.5*v),0,v]);
  // A spine or a ray, thinner towards its tip.
  const spine = (root,way,long,thick,bend=[0,0,0])=>{
    const at = t=>add(root,add(times(way,long*t),times(bend,long*t*t))), across = unit(cross(way,Math.abs(way[1])>.8 ? [1,0,0] : [0,1,0])), up = cross(across,way);
    s.tube([0,.25,.5,.75,1].map(t=>{ const r = thick*(1-.8*t); return [at(t),times(across,r),times(up,r)]; }),4,(p,v,t)=>ray(t));
    return at;
  };
  // Skin between two rays, as far along each as `reach`.
  const join = (a,b,reach)=>{
    const steps = 4, points = [], colours = [], joins = [];
    for (let i=0; i<=steps; i++) {
      const t = reach*i/steps, dip = i===steps ? .82 : 1;
      points.push(a(t),b(t*(i===steps ? .96 : 1)),times(add(a(t*dip),b(t*dip)),.5));
      colours.push(web(t),web(t),web(t));
      if (!i) continue;
      const k = 3*i;
      joins.push(k-3,k-1,k,k-1,k+2,k,k-1,k-2,k+2,k-2,k+1,k+2);
    }
    s.patch(points,colours,joins);
  };
  for (const side of [-1,1]) {
    const rays = Array.from({length:12},(_,i)=>{
      const t = i/5.5-1, a = t*(open ? 1.42 : .62)+(open ? .12 : -.1), back = open ? .20+.30*Math.abs(t) : 1.9;
      const way = unit([side*Math.cos(a)*(open ? 1 : .8),Math.sin(a),back]);
      return spine([side*.092,-.03+.035*t,-.17+.015*Math.abs(t)],way,(open ? .56 : .50)*(1-.20*t*t),.0085,[0,open ? .10 : 0,.10]);
    });
    for (let i=1; i<rays.length; i++) join(rays[i-1],rays[i],.60);
    const low = [0,1,2,3].map(i=>spine([side*.04,-.12,-.10+.012*i],unit([side*(open ? .45 : .15),-1,.25+.28*i]),.24-.02*i,.007));
    for (let i=1; i<low.length; i++) join(low[i-1],low[i],.9);
    // Whiskers over its eyes and under its chin.
    spine([side*.055,.095,-.335],unit([side*.35,1,-.25]),.13,.010);
    spine([side*.045,-.075,-.40],unit([side*.5,-.8,-.5]),.07,.008);
    eye(s,[side*.066,.052,-.335],[side*.92,.12,-.38],.034,{ring:[.95,.42,.36],pupil:.62,iris:.85});
  }
  // Tall separate spines along its back, each with its own flag of skin.
  for (let i=0; i<12; i++) {
    const t = i/11, z = -.26+.36*t, high = (open ? .37 : .30)*(.62+.38*Math.sin(Math.PI*(t*.8+.15))), root = [0,.125+.035*Math.sin(Math.PI*(t*.7+.2)),z];
    const at = spine(root,unit([0,1,(open ? .10 : .75)+.28*t]),high,.0085,[0,0,.12]);
    s.patch([at(0),at(.45),at(.85),add(at(.12),[0,0,.040]),add(at(.55),[0,0,.026])],[web(0),web(.45),web(.85),web(.12),web(.55)],[0,3,1,1,3,4,1,4,2]);
  }
  const spread = (root,ways,long,reach)=>{
    const rays = ways.map((w,i)=>spine(root(i),unit(w),long*(1-.10*Math.abs(2*i/(ways.length-1)-1)),.006));
    for (let i=1; i<rays.length; i++) join(rays[i-1],rays[i],reach);
  };
  spread(i=>[0,.095-.012*i,.12+.028*i],[[0,1,.45],[0,.9,.7],[0,.75,.9],[0,.55,1],[0,.35,1]],.21,.95);
  spread(i=>[0,-.095+.012*i,.12+.028*i],[[0,-1,.45],[0,-.9,.7],[0,-.75,.9],[0,-.55,1],[0,-.35,1]],.19,.95);
  spread(i=>[0,.042-.014*i,.30],[.62,.4,.2,0,-.2,-.4,-.62].map(y=>[0,y,1]),.24,.95);
  s.ball([0,-.052,-.438],[.034,.012,.014],plain([.42,.08,.10]),8,4);
  return s.geometry();
}

// A boxfish: a box with rounded corners, a pout and tiny fins.
function boxfish() {
  const s = sculpt(), [top,side] = kinds.boxfish.colours, n = 24;
  const at = through([[0,-.475,-.050,.035,.034],[1,-.44,-.046,.058,.056],[2,-.40,-.030,.098,.098],[3,-.33,.000,.150,.160],[4,-.24,.018,.186,.198],[5,-.08,.022,.200,.212],[6,.08,.020,.192,.202],[7,.20,.014,.158,.164],[8,.27,.010,.100,.104],[9,.31,.008,.050,.058],[10,.40,.008,.032,.046]]);
  const square = v=>Math.sign(v)*Math.abs(v)**.56;
  const rows = 22, corner = (t,i)=>{
    const [z,y,w,h] = at(10*t), a = i*2*Math.PI/n;
    const c = Math.cos(a), k = Math.sin(a), box = Math.min(1,Math.max(0,(t-.08)*6))*Math.min(1,Math.max(0,(.9-t)*8));
    const x = c+(square(c)*.93-c)*box, u = k+(square(k)*.93-k)*box;
    // Its flat belly is wider than its back.
    return [w*x*(1-.10*u*box),y+h*u,z];
  };
  s.loft(Array.from({length:rows+1},(_,r)=>Array.from({length:n},(_,i)=>corner(r/rows,i))),(p,r,i)=>{
    const v = Math.sin(i*2*Math.PI/n);
    return [...mix(side,top,Math.min(1,Math.max(0,.5+3*(v-.42)))),0,v];
  });
  for (const x of [-1,1]) {
    eye(s,[x*.142,.095,-.315],[x*.90,.16,-.42],.055,{ring:[.62,.86,1.0],pupil:.60,iris:.84});
    fan(s,[x*.185,-.035,-.13],unit([x*.62,.05,.78]),[0,1,0],.125,.085,[.72,.82,1.02],1);
  }
  s.tube(Array.from({length:13},(_,i)=>{
    const a = i*Math.PI/6, out = [Math.cos(a),Math.sin(a),0];
    return [[.030*out[0],-.050+.026*out[1],-.490],times(out,.019),[0,0,.022]];
  }),6,plain([1.0,.66,.80]));
  s.ball([0,-.05,-.482],[.022,.018,.01],plain([.20,.05,.16]),8,4);
  fan(s,[0,.175,.19],unit([0,.62,.78]),unit([0,-.78,.62]),.115,.06,[.72,.82,1.02],.9,4);
  fan(s,[0,-.140,.19],unit([0,-.62,.78]),unit([0,.78,.62]),.105,.055,[.72,.82,1.02],.9,4);
  fan(s,[0,.008,.385],[0,0,1],[0,1,0],.165,.085,[.36,.52,1.05],.45,5);
  return s.geometry();
}

// A tube along a line of points that never twists. Each row is [point, half-width, half-depth].
function along(s,rows,sides,paint) {
  let across = [1,0,0];
  s.tube(rows.map(([p,w,h],i)=>{
    const way = unit(add(rows[Math.min(rows.length-1,i+1)][0],times(rows[Math.max(0,i-1)][0],-1)));
    across = unit(add(across,times(way,-(across[0]*way[0]+across[1]*way[1]+across[2]*way[2]))));
    return [p,times(across,w),times(cross(way,across),h)];
  }),sides,paint);
}

// A seahorse with its tail round the stem of a plant, which is part of the same model. The plant stands on the
// origin. On the seahorse the fourth number is 0 or 1, and on the plant it's .5.
function seahorse() {
  const s = sculpt(), [rose,pale,green] = kinds.seahorse.colours, stem = p=>[...mix(times(green,.62),green,Math.min(1,p[1]*1.6)),.5,0];
  along(s,Array.from({length:9},(_,i)=>[[.012*Math.sin(i*1.3),i*.115-.05,.010*Math.cos(i*1.7)],.020-.0014*i,.020-.0014*i]),6,stem);
  // Long blades round it, which leave the front clear.
  for (let i=0; i<9; i++) {
    const a = 1.25+i*(2*Math.PI-2.5)/8-Math.PI/2, long = .62+.30*(i*.618%1), out = .16+.12*(i*.38%1), c = [Math.cos(a),0,Math.sin(a)], flat = [-c[2],0,c[0]];
    along(s,Array.from({length:7},(_,k)=>{
      const t = k/6;
      return [[c[0]*(.035+out*t*t),-.05+long*t,c[2]*(.035+out*t*t)],.021*(1-.75*t*t),.005];
    }),4,p=>[...mix(times(green,.55),mix(green,[.55,.95,.60],i*.37%1),Math.min(1,p[1]*1.5)),.5,0]);
  }
  // From the tip of its tail, round the stem, up its body and along its snout.
  const line = [];
  for (let i=0; i<=22; i++) {
    const t = i/22, a = Math.PI*(-.5-3.1*(1-t)), r = .034+.006*t;
    line.push([[r*Math.cos(a),.11+.16*t,r*Math.sin(a)],.008+.012*t,.008+.012*t]);
  }
  const up = through([[0,.27,-.040,.020,.020],[1,.32,-.066,.027,.029],[2,.38,-.092,.036,.044],[3,.45,-.110,.050,.068],[4,.52,-.114,.058,.084],[5,.59,-.102,.053,.074],[6,.65,-.080,.038,.048],[7,.70,-.068,.032,.036],[8,.745,-.072,.036,.040]]);
  for (let i=1; i<=26; i++) {
    const [y,z,w,h] = up(8*i/26), bony = i%2 ? 1.05 : .98;
    line.push([[0,y,z],w*bony,h*bony]);
  }
  along(s,line,9,(p,v)=>[...mix(rose,pale,Math.min(1,Math.max(0,(-.115-p[2])*14))*Math.min(1,p[1]*2)),0,1]);
  const skin = [...rose,0,1], look = [...pale,0,1];
  s.body([[-.330,.722,.004,.005],[-.325,.722,.018,.021],[-.300,.724,.017,.019],[-.255,.731,.012,.014],[-.205,.742,.015,.019],[-.165,.755,.033,.040],[-.115,.768,.045,.053],[-.070,.768,.038,.047],[-.035,.762,.010,.012]],10,(p,v)=>p[2]<-.29 ? look : [...mix(rose,pale,.35*Math.max(0,-v)),0,1]);
  for (const side of [-1,1]) {
    eye(s,[side*.036,.780,-.142],[side*.95,.12,-.28],.0195,{ring:[.85,.95,.95],pupil:.62,iris:.86});
    fan(s,[side*.040,.735,-.075],unit([side*.7,.05,.7]),[0,1,0],.045,.026,[1.0,.80,.88],1,3);
  }
  // Its crown.
  for (let i=0; i<5; i++) {
    const a = i*2*Math.PI/5, out = [.017*Math.cos(a),0,.017*Math.sin(a)];
    s.tube([[add([0,.805,-.080],out),[.010,0,0],[0,0,.010]],[add([0,.845,-.072],times(out,1.7)),[.003,0,0],[0,0,.003]]],4,look);
  }
  // Small knobs down its back, and the fin that it swims with.
  for (let i=0; i<6; i++) { const [y,z,,h] = up(2.2+i*.72); s.ball([0,y,z+h],[.008,.010,.013],look,5,4); }
  fan(s,[0,.505,-.028],unit([0,.12,1]),[0,1,0],.085,.062,[1.0,.80,.88],1,5);
  return s.geometry();
}

// A moray eel looking out of a hole in a rock. The hole faces -Z. The rock's fourth number is .5. On the eel,
// the fifth is how far it opens with the mouth.
function moray() {
  const s = sculpt(), [,cream,stone] = kinds.moray.colours, n = 20;
  const lump = (a,k)=>1+.10*Math.sin(3*a+k)+.07*Math.sin(5*a+2.3*k)+.05*Math.sin(8*a+k*1.7);
  // The rock goes round the hole, from deep inside it to its back.
  const rows = [[.34,.03,0],[.30,.13,0],[.05,.155,0],[-.20,.165,.06],[-.31,.195,.7],[-.335,.245,1],[-.30,.31,1],[-.20,.375,1],[-.04,.43,.95],[.14,.44,.9],[.31,.37,.85],[.42,.23,.8],[.46,.03,.8]];
  s.loft(rows.map(([z,r,light],k)=>Array.from({length:n},(_,i)=>{
    const a = i*2*Math.PI/n, rough = k<4 ? 1 : lump(a,k*.55), y = r*rough*Math.sin(a)*(k>4 ? .92 : 1);
    return [r*rough*Math.cos(a)*1.12,Math.max(-.34,y),z+.03*Math.sin(4*a+k)*(k>3 ? 1 : 0)];
  })),(p,k)=>[...times(mix(stone,[.66,.58,.70],.5+.5*Math.sin(p[0]*9+p[1]*7)),.10+.9*rows[k][2]),.5,0]);
  // Small corals that grow on it.
  const bright = [[.98,.36,.56],[.55,.40,.98],[.24,.80,.74],[.98,.42,.40]];
  for (let i=0; i<30; i++) {
    const a = .25+i*2.4, k = 5+i%6, [z,r] = rows[k], rough = lump(a,k*.55), y = r*rough*Math.sin(a)*.92, size = .050+.050*(i*.618%1);
    if (y<-.2) continue;
    s.ball([r*rough*Math.cos(a)*1.12,y,z],[size,size*.8,size],p=>[...times(bright[i%4],.75+.35*Math.sin(p[0]*120)*Math.sin(p[2]*110)),.5,0],7,5);
  }
  // Its body comes straight out of the hole, and the shader bends it.
  const lift = z=>.10*Math.min(1,Math.max(0,(.1-z)/.6))**1.5;
  const skin = (p,v)=>[...cream,0,0], girth = through([[-.60,.066,.080],[-.50,.076,.098],[-.40,.074,.100],[-.2,.072,.096],[.2,.070,.090],[.8,.066,.084]]);
  s.body(Array.from({length:22},(_,i)=>{ const z = .80-1.36*i/21, [w,h] = girth(z); return [z,lift(z)-.02,w,h]; }).reverse(),14,skin);
  // The fin along the top of it.
  const crest = Array.from({length:15},(_,i)=>{ const z = -.44+1.2*i/14, [,h] = girth(z); return [z,lift(z)-.02+h*.9]; });
  s.patch(crest.flatMap(([z,y],i)=>[[0,y,z],[0,y+.034*Math.min(1,i/3)+.004,z+.02]]),crest.flatMap(()=>[[...cream,0,0],[...cream,0,0]]),crest.slice(1).flatMap((_,i)=>[2*i,2*i+1,2*i+2,2*i+2,2*i+1,2*i+3]));
  // The top of its head, which narrows to a snout, and the jaw under it.
  const h = lift(-.56);
  s.body([[-.885,h+.020,.006,.006],[-.880,h+.020,.026,.022],[-.850,h+.024,.038,.034],[-.79,h+.034,.049,.047],[-.72,h+.046,.060,.060],[-.64,h+.040,.069,.074],[-.55,h-.010,.066,.080]],14,skin);
  s.body([[-.865,h-.022,.006,.005],[-.858,h-.022,.024,.013],[-.80,h-.030,.040,.021],[-.71,h-.042,.052,.031],[-.62,h-.052,.060,.042],[-.53,h-.045,.050,.045]],12,(p,v)=>v>.35 ? plain([.98,.68,.72]).map((c,i)=>i===4 ? Math.min(1,Math.max(0,(-.56-p[2])/.3)) : c) : [...cream,0,Math.min(1,Math.max(0,(-.56-p[2])/.3))]);
  s.body([[-.85,h-.004,.022,.006],[-.76,h-.006,.040,.012],[-.64,h-.014,.050,.022]],8,plain([.66,.22,.32]));
  for (const side of [-1,1]) {
    eye(s,[side*.043,h+.062,-.775],[side*.90,.25,-.38],.0205,{ring:[.80,.92,1.0],pupil:.55,iris:.80});
    s.tube([[[side*.014,h+.036,-.872],[.006,0,0],[0,.006,0]],[[side*.018,h+.046,-.905],[.0045,0,0],[0,.0045,0]]],5,plain([.98,.80,.86]));
  }
  return s.geometry();
}

// A flying fish, with its fins folded along its body or spread like wings. The fifth number on a fin is how far
// along it is.
function flyingFish(open) {
  const s = sculpt(), [back,belly,wing] = flyer.colours;
  s.body([[-.50,.006,.008,.010],[-.485,.004,.026,.030],[-.43,.002,.046,.054],[-.34,0,.062,.074],[-.18,0,.068,.082],[.02,.002,.060,.072],[.20,.006,.040,.050],[.33,.010,.020,.030],[.40,.012,.010,.022]],12,(p,v)=>[...mix(belly,back,Math.min(1,Math.max(0,.5+3*(v-.1)))),0,v]);
  // A wing of long rays, each from its root to a point on the edge.
  const spread = (root,ends)=>{
    const points = [], colours = [], joins = [], steps = 4;
    ends.forEach((end,i)=>{
      for (let k=0; k<=steps; k++) {
        const t = k/steps;
        points.push(add(root,times(end,t)));
        colours.push([...times(wing,i%2 ? .68 : 1.12),.5,t]);
        if (i && k) { const a = (i-1)*(steps+1)+k, b = i*(steps+1)+k; joins.push(a-1,a,b-1,b-1,a,b); }
      }
    });
    s.patch(points,colours,joins);
  };
  for (const side of [-1,1]) {
    const wings = (root,long,first,last,rise)=>spread(root,Array.from({length:11},(_,i)=>{
      const t = i/10, a = open ? first+(last-first)*t : 1.45+.10*t, r = long*(open ? 1-.52*t**1.5 : 1-.3*t);
      return [side*r*Math.cos(a),open ? rise*r*(1-.3*t) : -.02-.05*t,r*Math.sin(a)];
    }));
    wings([side*.060,.022,-.26],.66,-.06,1.12,.16);
    wings([side*.046,-.030,.10],.27,.15,1.2,.06);
    eye(s,[side*.046,.022,-.405],[side*.95,.12,-.25],.030,{ring:[.80,.93,1.0],pupil:.58,iris:.85});
  }
  // The lower half of its tail is the longer one, and pushes on the water.
  spread([0,.012,.37],[[0,.17,.20],[0,.10,.16],[0,.02,.10],[0,-.09,.18],[0,-.25,.27]]);
  spread([0,.052,.19],[[0,.075,.03],[0,.06,.09],[0,.02,.12]]);
  spread([0,-.044,.20],[[0,-.06,.03],[0,-.05,.09],[0,-.02,.11]]);
  return s.geometry();
}

// A garibaldi: a deep, heavy fish with full lips, a tail like a heart and wide round fins.
function garibaldi() {
  const s = sculpt(), [skin,fins] = kinds.garibaldi.colours;
  s.body([[-.500,-.020,.012,.018],[-.488,-.018,.032,.042],[-.455,-.008,.052,.080],[-.40,.008,.072,.128],[-.32,.024,.090,.178],[-.20,.030,.100,.214],[-.06,.026,.098,.222],[.08,.018,.082,.196],[.20,.012,.056,.140],[.29,.008,.034,.088],[.35,.006,.022,.066],[.385,.006,.012,.058]],18,(p,v)=>[...skin.map(n=>n*(.93+.10*v)),0,v]);
  // A fin as a sheet between its root and its edge, rounded like a petal.
  const sheet = (root,edge,flap)=>s.patch([...root,...edge],[...root.map(()=>loose(skin,.05)),...edge.map(()=>loose(fins,flap))],root.slice(1).flatMap((_,i)=>[i,i+root.length,i+1,i+1,i+root.length,i+root.length+1]));
  const line = (n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
  sheet(line(12,t=>[0,.205-.10*Math.max(0,t-.35)**1.2*1.6-.02*t,-.25+.50*t]),line(12,t=>[0,.205+.085*Math.sin(Math.PI*Math.min(1,t*.9+.08))+.13*Math.exp(-(((t-.80)/.17)**2))-.13*Math.max(0,t-.35),-.22+.60*t]),.5);
  sheet(line(8,t=>[0,-.165+.06*t,.02+.24*t]),line(8,t=>[0,-.175-.16*Math.sin(Math.PI*Math.min(1,.12+.82*t))**.8+.03*t,.05+.32*t]),.5);
  // Two round lobes make the heart.
  for (const way of [1,-1]) sheet(line(7,t=>[0,.006+way*.055*t,.365]),line(7,t=>{ const a = t*2.5; return [0,way*(.012+.155*Math.sin(a*.62+.02)*(1-.10*t)),.455+.075*Math.sin(a+.35)-.07*t]; }),.8);
  for (const side of [-1,1]) {
    fan(s,[side*.090,-.045,-.19],unit([side*.60,-.12,.80]),[0,1,0],.19,.115,fins,1,6);
    fan(s,[side*.030,-.180,-.12],unit([side*.22,-.75,.62]),[0,.4,1],.15,.055,fins,.5,4);
    eye(s,[side*.070,.062,-.375],[side*.96,.10,-.26],.034,{ring:[1.0,.93,.62],pupil:.60,iris:.80});
  }
  // Full lips, turned down a little at the ends.
  s.tube(line(10,t=>{ const a = -1.45+2.9*t; return [[.044*Math.sin(a),-.030-.012*Math.abs(Math.sin(a)),-.500+.030*(1-Math.cos(a))],[0,.014,0],[0,0,.014]]; }),6,plain([1.02,.42,.20]));
  return s.geometry();
}

// A sea otter, stretched out to swim. The fifth number says which part moves: 1 is a front paw, 2 a back foot, 3 its head and 4 the
// urchin it's holding. Fur is left at 0 so that the shader can paint it.
function otter() {
  const s = sculpt(), fur = part=>[.40,.215,.115,0,part], pale = part=>[.66,.52,.39,0,part], skin = part=>[.17,.12,.11,1,part];
  s.body([[-.300,.010,.062,.060],[-.26,.006,.077,.073],[-.18,-.002,.098,.090],[-.08,.002,.108,.097],[.04,.012,.123,.111],[.15,.016,.133,.117],[.24,.010,.108,.093],[.31,.008,.066,.056],[.36,.010,.034,.026]],18,(p,v)=>{ const t = Math.max(0,Math.min(1,(-.14-p[2])/.14)); return [...mix([.40,.215,.115],[.62,.46,.32],t*.6),0,0]; });
  // A short flat tail.
  s.body([[.34,.010,.030,.020],[.42,.012,.034,.015],[.50,.014,.030,.012],[.565,.014,.012,.006]],8,()=>fur(0));
  // A round pale head, with a wide muzzle, a dark nose and whiskers.
  s.body([[-.300,.012,.056,.055],[-.335,.018,.074,.068],[-.375,.022,.080,.074],[-.415,.020,.072,.066],[-.445,.012,.056,.050],[-.468,.004,.040,.034],[-.482,.000,.018,.016]].reverse(),16,(p,v)=>[...mix([.68,.54,.41],[.52,.38,.27],Math.max(0,v)*.8),0,3]);
  for (const side of [-1,1]) {
    s.ball([side*.021,-.006,-.468],[.025,.021,.020],pale(3),9,6);
    s.ball([side*.066,.062,-.355],[.013,.013,.010],[.40,.28,.19,0,3],7,5);
    s.ball([side*.040,.038,-.440],[.0125,.0125,.0125],[.03,.025,.03,1,3],10,7);
    s.ball([side*.043,.043,-.450],[.0036,.0036,.0036],[1.1,1.1,1.1,1,3],6,4);
    for (let i=0; i<6; i++) {
      const a = -.7+.28*i, way = unit([side*1,.35*Math.sin(a)-.15,-.25+.16*i]), root = [side*.036,-.010+.004*(i%3),-.476+.004*i], end = add(root,times(way,.085-.006*Math.abs(i-2)));
      s.tube([[root,[0,.0012,0],[0,0,.0012]],[add(times(add(root,end),.5),[0,.004,0]),[0,.001,0],[0,0,.001]],[end,[0,.0004,0],[0,0,.0004]]],3,[.95,.90,.82,1,3]);
    }
    // Small round front paws, held on its chest.
    s.tube([[-.205,-.052,.066],[-.215,-.092,.052],[-.250,-.112,.034],[-.275,-.112,.026]].map(([z,y,x],i)=>[[side*x,y,z],[[.026,.024,.022,.013][i],0,0],[0,[.024,.022,.018,.010][i]*.7,.012]]),9,(p,v,t)=>t>.6 ? [.20,.13,.10,0,1] : fur(1));
    // Large webbed back feet.
    s.tube([[.24,-.010,.055],[.31,-.020,.082],[.36,-.024,.100]].map(([z,y,x],i)=>[[side*x,y,z],[[.040,.032,.028][i],0,0],[0,[.036,.026,.018][i],0]]),9,()=>fur(0));
    const toes = 5, root = [side*.100,-.024,.350], points = [root], colours = [skin(2)], joins = [];
    for (let i=0; i<=toes*2; i++) {
      const t = i/(toes*2), a = -.50+1.0*t, long = (i%2 ? .150 : .172)*(.80+.30*t);
      points.push(add(root,[side*long*Math.sin(a+.12),-.004,long*Math.cos(a)]));
      colours.push(i%2 ? [.24,.17,.15,1,2] : skin(2));
      if (i) joins.push(0,i,i+1);
    }
    s.patch(points,colours,joins);
  }
  s.ball([0,.012,-.489],[.0155,.0115,.010],[.06,.045,.05,1,3],9,6);
  // An urchin, which only shows when it has one.
  const at = [0,-.128,-.262];
  s.ball(at,[.026,.022,.026],[.40,.18,.55,1,4],8,5);
  for (let i=0; i<46; i++) {
    const y = 1-2*(i+.5)/46, a = i*2.4, r = Math.sqrt(1-y*y), out = [r*Math.cos(a),y,r*Math.sin(a)], side = times(unit(cross(out,[.3,1,.2])),.0035);
    s.patch([add(add(at,times(out,.02)),side),add(add(at,times(out,.02)),times(side,-1)),add(at,times(out,.052))],[[.34,.14,.48,1,4],[.34,.14,.48,1,4],[.62,.36,.78,1,4]],[0,1,2]);
  }
  return s.geometry();
}

// One geometry that turns into another as `effort` goes from 0 to 1.
function growing(from,to) {
  from.setAttribute('grown',to.getAttribute('position'));
  from.setAttribute('faced',to.getAttribute('normal'));
  return from;
}
const marks = 'attribute vec2 marks, aim;\nvarying vec2 part;\n';

// Draws whatever is above the surface at the same place in the picture, but as if it were on the near side. What's further off
// stays a little behind, or the far side of a big animal would show through the near one.
export const leapt = `
  if (world.y>-.3 && cameraPosition.y<-.35) {
    vec3 near = mix(cameraPosition,world,(-.32-cameraPosition.y)/(world.y-cameraPosition.y)*(.97+.03*min(1.,distance(world,cameraPosition)/80.)));
    vec4 there = projectionMatrix*viewMatrix*vec4(near,1.);
    gl_Position.z = there.z/there.w*gl_Position.w;
  }`;
const looks = {
  puffer:{
    make:()=>growing(puffer(false),puffer(true)),
    vertex:'attribute vec3 grown, faced;',
    normal:'mix(normal,faced,clamp(effort,0.,1.))',
    sway:`
      float puffed = clamp(effort,0.,1.);
      p = mix(position,grown,effort);
      // Its fins flutter, and only its tail bends to swim.
      p += marks.y*step(.25,marks.x)*(1.-step(.75,marks.x))*.045*sin(beat*2.+position.y*14.)*normalize(faced+.001);
      p.x += .13*(1.-.7*puffed)*smoothstep(.0,.5,position.z)*sin(beat-3.*position.z);
      p.x += .008*(1.-puffed)*sin(beat+2.);`,
    paint:`
      float up = part.y, body = 1.-step(.25,part.x);
      vec3 skin = tint;
      // Dark patches over its eyes and back, with spots all round them.
      vec2 q = vec2(local.z*13.,atan(local.y,abs(local.x)+.001)*3.1+sign(local.x)*7.), cell = floor(q);
      vec2 h = fract(sin(vec2(dot(cell,vec2(12.7,31.2)),dot(cell,vec2(27.1,18.3))))*4375.85);
      float spot = smoothstep(.30,.20,length(fract(q)-.32-.36*h)*(1.+.6*h.x))*step(.2,h.y)*smoothstep(-.35,.05,up)*smoothstep(-.47,-.40,local.z);
      float wavy = .02*sin(local.y*40.);
      float patchy = smoothstep(.045,.02,abs(local.z+.345+wavy))*smoothstep(-.1,.25,up);
      patchy = max(patchy,smoothstep(.075,.045,length(vec2(local.z+.12+wavy,(1.-up)*.22)))*step(.0,up));
      patchy = max(patchy,smoothstep(.07,.045,length(vec2(local.z-.13,(1.-up)*.2)))*step(.0,up));
      patchy = max(patchy,smoothstep(.055,.03,length(vec2(local.z+.13,(up-.12)*.12))));
      skin = mix(skin,vec3(${kinds.puffer.colours[2]}),body*max(.85*spot,.82*patchy));
      if (part.x>.25 && part.x<.75) skin *= .88+.16*sin(atan(local.y,local.z-.25)*40.);
      colour = mix(lit(skin),skin,part.x>.75 ? .55 : .42);`
  },
  lionfish:{
    make:()=>growing(lionfish(false),lionfish(true)),
    vertex:'attribute vec3 grown, faced;',
    normal:'mix(normal,faced,clamp(effort,0.,1.))',
    sway:`
      p = mix(position,grown,effort);
      float fin = step(.1,marks.x)*(1.-step(.75,marks.x));
      // Slow waves run out along its fins.
      p += fin*marks.y*marks.y*.028*vec3(sin(beat+p.y*7.),cos(beat*.8+p.x*6.),sin(beat*1.2+p.x*5.+p.y*6.));
      p.x += .05*smoothstep(.0,.5,position.z)*sin(beat-3.*position.z);`,
    paint:`
      float ray = step(.1,part.x)*(1.-step(.4,part.x)), web = step(.4,part.x)*(1.-step(.75,part.x));
      vec3 red = vec3(${kinds.lionfish.colours[0]}), pale = vec3(${kinds.lionfish.colours[1]}), skin = tint;
      if (part.x<.1) {
        // Stripes down its sides, some broad and some narrow, which slant on its face.
        float at = (local.z+.05*local.y+.10*local.y*smoothstep(-.2,-.4,local.z)+.004*sin(local.y*60.))*62.;
        float wide = .25*sin(at*.31+1.);
        skin = mix(pale,red*(.75+.5*smoothstep(-.9,.9,cos(at*2.))),smoothstep(-.28,.02,sin(at)+wide+.3));
      } else if (ray+web>0.) {
        float bands = smoothstep(-.1,.25,sin(part.y*27.-1.2));
        skin = mix(pale,red*1.15,bands);
        if (web>0.) skin = mix(skin,mix(pale,red,.62),.35)*(.80+.2*sin(part.y*60.));
      }
      colour = mix(lit(skin),skin,.42);`
  },
  boxfish:{
    make:boxfish,
    sway:`
      // Only its fins move: fast and small, like propellers. Its tail steers.
      float fin = step(.25,marks.x)*(1.-step(.75,marks.x));
      p.x += fin*marks.y*.045*sin(beat*3.+position.y*18.+position.z*9.);
      p.y += fin*marks.y*.02*cos(beat*3.+position.z*14.)*step(.1,abs(position.x));
      p.x += aim.x*.55*max(0.,position.z-.29);`,
    paint:`
      vec3 skin = tint;
      if (part.x<.25) {
        // White spots in even rows, on whichever side of the box this is.
        vec2 q = (part.y>.72 ? local.xz : local.yz)*vec2(1.,1.)*17.;
        q.x += .5*mod(floor(q.y),2.);
        float spot = smoothstep(.31,.22,length(fract(q)-.5)*(1.+.35*sin(floor(q.x)*5.+floor(q.y)*3.)));
        skin = mix(skin,vec3(1.03),spot*step(-.41,local.z)*step(local.z,.36)*step(-.75,part.y));
        skin = mix(skin,vec3(.55,.75,1.05),.75*smoothstep(-.55,-.85,part.y));
      } else if (part.x<.75) skin *= .85+.2*sin(atan(local.y,local.z-.1)*36.);
      colour = mix(lit(skin),skin,part.x>.75 ? .55 : .46);`
  },
  garibaldi:{
    make:garibaldi, most:4,
    sway:`
      float fin = step(.25,marks.x)*(1.-step(.75,marks.x)), tail = smoothstep(-.05,.5,position.z);
      p.x += (.035+.085*effort)*tail*tail*sin(beat-2.6*position.z)-.012*(1.-tail)*sin(beat);
      p.x += fin*marks.y*.022*sin(beat*.8+position.y*11.+position.z*9.);
      p.z += fin*marks.y*.035*sin(beat*.8)*smoothstep(.1,.2,abs(position.x));`,
    paint:`
      vec3 skin = tint;
      if (part.x<.25) {
        // Rows of large scales, each a little darker at its edge.
        vec2 q = vec2(local.z*30.,local.y*34.);
        q.x += .5*mod(floor(q.y),2.);
        float scale = length((fract(q)-vec2(.62,.5))*vec2(1.,1.25)), near = smoothstep(9.,3.,distance(world,cameraPosition))*smoothstep(-.40,-.30,local.z);
        skin *= 1.+near*(.10-.22*smoothstep(.34,.60,scale));
        skin = mix(skin,skin*vec3(.80,.62,.60),smoothstep(.030,.012,abs(length(local.zy-vec2(-.42,.0))-.17+.05*local.y))*.7*step(-.42,local.z)*step(abs(local.y),.13));
      } else if (part.x<.75) skin *= .90+.16*sin(atan(local.y,local.z-.05)*44.);
      colour = mix(lit(skin),skin,part.x>.75 ? .55 : .5);`
  },
  otter:{
    make:otter, most:1,
    normal:'spun(normal,aim.x*step(2.5,marks.y)*(1.-step(3.5,marks.y)))',
    vertex:'vec3 spun(vec3 v,float a) { float c = cos(a), s = sin(a); return vec3(c*v.x-s*v.z,v.y,s*v.x+c*v.z); }',
    sway:`
      float part2 = marks.y, z = position.z;
      if (part2>3.5) p = mix(vec3(0.,-.09,-.26),p,aim.y);
      if (part2>2.5 && part2<3.5) p = vec3(0.,0.,-.30)+spun(p-vec3(0.,0.,-.30),aim.x);
      // Its whole body bends up and down as it swims, most of all its back feet.
      float along = smoothstep(-.35,.55,z), wave = sin(beat-3.2*z);
      p.y += effort*(.075*along*along*wave+.010*sin(beat));
      if (part2>1.5 && part2<2.5) p.y += effort*.35*(z-.34)*cos(beat-1.2)+(1.-effort)*(.55*(z-.34)*-1.+.10*(z-.34)*sin(beat*.7+position.x*9.));
      // Lying down, it rubs its paws together.
      if (part2>.5 && part2<1.5) p += (1.-effort)*vec3(.012*sin(beat*3.),-.010*abs(sin(beat*3.)),.012*cos(beat*3.)*sign(position.x));`,
    paint:`
      vec3 skin = tint;
      if (part.x<.25) {
        // Wet fur in locks that run back along it, with silver air held in it under the water.
        vec2 q = vec2(atan(local.y,local.x)*1.9+.35*sin(local.z*9.),local.z*3.2);
        float locks = texture2D(ripple,q*vec2(1.1,.8)).b, fine = texture2D(ripple,q*vec2(4.6,2.2)).b, near = smoothstep(9.,2.,distance(world,cameraPosition));
        skin *= .78+.28*locks+.45*near*(fine-.3);
        vec3 n = normalize(norm);
        float edge = pow(1.-abs(dot(n,normalize(cameraPosition-world))),2.5);
        colour = lit(skin)*1.05+skin*.30+vec3(.10,.13,.13)*edge*(.35+.65*fine);
      } else colour = mix(lit(skin),skin,.4);`
  },
  seahorse:{
    make:seahorse,
    normal:'spun(normal,aim.x*step(.5,marks.y))',
    vertex:`vec3 spun(vec3 v,float a) { float c = cos(a), s = sin(a); return vec3(c*v.x-s*v.z,v.y,s*v.x+c*v.z); }`,
    sway:`
      float horse = step(.5,marks.y), fin = step(.25,marks.x)*(1.-step(.75,marks.x))*step(.01,marks.y);
      if (fin>0. || marks.x>.75) horse = 1.;
      p += fin*marks.y*.010*sin(beat*9.+position.y*90.)*vec3(1.,0.,0.);
      // It bows its head and bobs, and its tail holds on.
      float high = smoothstep(.34,.60,p.y), nod = horse*aim.y*smoothstep(.60,.72,p.y);
      p.yz += nod*vec2(.45*(p.z+.07),-.45*(p.y-.70));
      p.y += horse*high*.014*sin(beat*1.3);
      p = mix(p,spun(p,aim.x),horse);
      // Everything leans together with the water, further the higher it is.
      float size = dot(instanceMatrix[0],instanceMatrix[0]);
      p.xz += (1.-.7*surgeStrength(instanceMatrix[3].xyz))*p.y*p.y*vec2(.13*sin(beat*.55),.08*cos(beat*.43));
      p += (surgeBend(instanceMatrix[3].xyz,max(0.,p.y)*sqrt(size),${surge.gives.seahorse})*mat3(instanceMatrix))/size;
      p.x += (1.-horse)*.03*p.y*sin(beat*.9+position.z*30.+position.x*20.);`,
    paint:`
      vec3 skin = tint;
      if (part.x<.25) {
        // Bony rings round its body, with pale edges.
        float rings = sin(local.y*150.);
        skin *= .84+.20*smoothstep(-.3,.6,local.y>.69 ? .4 : rings);
        skin = mix(skin,vec3(1.,.90,.95),.35*smoothstep(.7,1.,rings)*step(local.y,.69));
      }
      colour = mix(lit(skin),skin,part.x>.4 && part.x<.6 && part.y<.01 ? .22 : .42);`
  },
  moray:{
    make:moray,
    vertex:'varying float inside;', fragment:'varying float inside;',
    sway:`
      float eel = 1.-step(.25,marks.x)*(1.-step(.75,marks.x));
      if (eel>.5) {
        // Its jaw opens and shuts as it breathes.
        p.y -= marks.y*aim.y*.085;
        p.z = min(p.z+(1.-effort)*.62,.38);
        inside = p.z;
        // It waves from side to side and turns its head to look, and none of that moves the part in the hole.
        float clear = max(0.,-.16-p.z);
        p.x += clear*(.16*sin(beat*.5+p.z*4.)+1.1*aim.x*clear);
        p.y += clear*.07*sin(beat*.37+p.z*3.);
      }`,
    paint:`
      vec3 skin = tint;
      if (part.x<.25) {
        // Dark patches with a pale net between them.
        vec2 q = vec2(local.z*15.,atan(local.y-.02,abs(local.x)+.001)*2.4+(local.x>0. ? 9. : 0.));
        vec2 best = vec2(9.), cell = floor(q), at = fract(q);
        for (int j=-1; j<=1; j++) for (int i=-1; i<=1; i++) {
          vec2 o = vec2(float(i),float(j)), c = cell+o;
          float d = length(o+.15+.7*fract(sin(vec2(dot(c,vec2(12.7,31.2)),dot(c,vec2(27.1,18.3))))*4375.85)-at);
          best = d<best.x ? vec2(d,best.x) : vec2(best.x,min(best.y,d));
        }
        float net = smoothstep(.34,.16,best.y-best.x);
        skin = mix(vec3(${kinds.moray.colours[0]}),tint,net);
        // Darker inside the hole.
        skin *= smoothstep(.02,-.34,inside);
      } else if (part.x<.75) {
        vec3 n = normalize(norm);
        float grain = dot(n*n,vec3(texture2D(ripple,world.zy*.9).b,texture2D(ripple,world.xz*.9).b,texture2D(ripple,world.xy*.9).b));
        skin *= .62+.75*smoothstep(.3,.7,grain);
      }
      colour = mix(lit(skin),skin,part.x>.25 && part.x<.75 ? .12 : .40);`
  },
  flyingfish:{
    most:flying.many,
    make:()=>growing(flyingFish(false),flyingFish(true)),
    vertex:'attribute vec3 grown, faced;',
    normal:'mix(normal,faced,clamp(effort,0.,1.))',
    sway:`
      p = mix(position,grown,effort);
      float fin = step(.25,marks.x)*(1.-step(.75,marks.x));
      p.y += fin*marks.y*marks.y*step(.05,abs(position.x))*effort*.035*sin(beat*3.);
      float tail = smoothstep(-.1,.5,position.z);
      p.x += tail*tail*mix(.13,.03,effort)*sin(beat*2.-position.z*3.);`,
    // The surface is drawn as a solid mirror, so what's over it would be hidden. A fish in the air is drawn as if
    // it were on the near side, at the same place in the picture, and it wobbles as things do through water.
    after:`
      if (world.y>-.3 && cameraPosition.y<-.35) {
        float over = smoothstep(0.,.25,world.y);
        world += over*vec3(.022*sin(time*5.+world.z*7.),.030*sin(time*6.+world.x*6.),0.);
        gl_Position = projectionMatrix*viewMatrix*vec4(world,1.);
      }`+leapt,
    paint:`
      vec3 skin = tint;
      if (part.x<.25) skin += .25*smoothstep(.12,.0,abs(part.y-.1));
      else if (part.x<.75) skin *= .8+.3*part.y;
      colour = mix(lit(skin),skin,.5);
      // Brighter in the air, where the sun is on it.
      colour = mix(colour,skin*1.12+.06,.55*smoothstep(-.1,.2,world.y));`
  }
};
// `most` is how many of one kind there can be near enough to see.
const most = 10;
export function curiousBodies(scene,solid) {
  const pools = Object.fromEntries(Object.entries(looks).map(([kind,{make,most:many = most,vertex='',fragment='',normal,after,sway,paint}])=>{
    const p = pool(scene,solid,make(),many,paint,'part = marks;\n'+sway,false), {material} = p.mesh;
    declare(material,marks+vertex,'varying vec2 part;\n'+fragment);
    const aim = new THREE.InstancedBufferAttribute(new Float32Array(many*2),2);
    p.mesh.geometry.setAttribute('aim',aim);
    if (normal) material.vertexShader = material.vertexShader.replace('(normal/',`(${normal}/`);
    const last = 'gl_Position = projectionMatrix*viewMatrix*vec4(world,1.);';
    if (after) material.vertexShader = material.vertexShader.replace(last,last+after);
    material.defines.REEF = 1;
    p.mesh.layers.set(1); // Too small to look for in the reflection.
    p.mesh.renderOrder = after ? 5 : 1;
    return [kind,{...p,aim}];
  }));
  return {
    clear() { for (const p of Object.values(pools)) p.clear(); },
    add({kind,x,depth,z,yaw,pitch,roll,beat,effort,aim=[0,0]},size) {
      const p = pools[kind];
      p.aim.setXY(p.mesh.count,...aim);
      p.add({x,y:-depth,z,yaw,pitch,roll,phase:beat,effort,scale:(kinds[kind] ?? (kind==='otter' ? living : flyer)).long*size});
    },
    done() {
      for (const p of Object.values(pools)) {
        p.done();
        if (p.mesh.count) p.aim.needsUpdate = true;
      }
    }
  };
}
