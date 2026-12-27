import { smooth } from '../sea/sand.js';
import { mix, sculpt, through } from '../sculpt.js';
import { flapping, reach } from './sunfish.js';
import { facing, feeding, swimming } from './whale-shark.js';

// Two giants that do no harm: a whale shark and an ocean sunfish, facing -Z. Their outlines were
// checked against photographs from the side, the front and below. Colours are on the corners,
// and the paint here adds the finer marks.
const turn = 2*Math.PI;
const dark = [.035,.05,.07], shine = [1.5,1.5,1.5];

// ---- The whale shark, 10 m long ----

// The body as [z, top, bottom, half width]. The head is broad and flat, and the back is highest in
// front of the first fin.
const shape = through([
  [-5,.10,-.17,.80],[-4.85,.20,-.29,.90],[-4.6,.28,-.40,.99],[-4.2,.38,-.53,1.08],[-3.6,.50,-.67,1.15],[-3,.63,-.78,1.18],[-2.3,.76,-.86,1.16],[-1.5,.86,-.88,1.07],
  [-.6,.89,-.81,.92],[.3,.83,-.67,.73],[1.2,.72,-.50,.53],[2,.61,-.33,.36],[2.7,.52,-.17,.235],[3.3,.45,-.04,.165],[3.75,.41,.05,.10],[4.05,.36,.12,.05]
]);
// Its mouth is a wide slot right across the front of its head, at this height.
const slot = -.02;
const ridges = [3,6,9]; // Which corners of the top half stand up, on each side, as three long ridges.

export function whaleShark() {
  const s = sculpt(), sides = 52, half = sides/2;
  // Round it from the right side over the back, and back underneath.
  const ring = z=>{
    const [top,bottom,wide] = shape(z), flat = smooth(-2.2,-4.8,z);
    return Array.from({length:sides},(_,i)=>{
      const a = i*turn/sides, u = Math.cos(a), v = Math.sin(a), side = Math.min(i,Math.abs(half-i),sides-i);
      const p = 2.1+.9*flat, k = (Math.abs(u)**p+Math.abs(v)**p)**(-1/p);
      const ridge = v>0 && ridges.includes(side) ? .034*smooth(-3.4,-2.2,z)*smooth(4.2,3.2,z) : 0;
      const keel = side===0 ? .10*smooth(2.3,3.3,z)*smooth(4.1,3.7,z) : 0;
      const middle = slot+(.5*(top+bottom)-slot)*smooth(-5,-3.6,z);
      const x = (wide*k+ridge+keel)*u, y = middle+(v>0 ? top-middle : middle-bottom)*k*v+ridge*v;
      // Seen from above the front of its head is a shallow curve, so the corners of its mouth are further back.
      const round = .42*Math.abs(x/wide)**2.4*smooth(-3.6,-5,z);
      return [x,y,z+round+(v<0 ? .07*smooth(-4,-5,z)*-v : 0)];
    });
  };
  // From deep in its throat, out over the lips and along the body.
  const rings = [], looks = [];
  const add = (points,look)=>{ rings.push(points); looks.push(look); };
  const lips = ring(-5), shrunk = (far,wide,tall)=>lips.map(([x,y,z])=>[x*wide,slot-.02+(y-slot)*tall,z+far]);
  add(shrunk(1.25,.45,.5),'throat');
  add(shrunk(.75,.72,.62),'throat');
  add(shrunk(.28,.88,.66),'inside');
  add(shrunk(.06,.945,.66),'lip');
  add(shrunk(-.03,.975,.82),'lip');
  add(lips,'skin');
  const stations = [-4.96,-4.88,-4.76,-4.6,-4.4];
  for (let z=-4.15; z<4; z+=.27) stations.push(z);
  stations.push(4.05);
  for (const z of stations) add(ring(z),'skin');
  const within = {throat:[.035,.02,.028], inside:[.12,.075,.085], lip:[.62,.66,.66]};
  s.loft(rings,(p,k,i)=>{
    const a = i*turn/sides, v = Math.sin(a), way = .5-Math.asin(v)/Math.PI; // 0 along the back, .5 at the side and 1 underneath.
    if (looks[k]!=='skin') return [...within[looks[k]],way,looks[k]==='lip' ? 3 : 2];
    return [1,1,1,way,0];
  });

  const fin = (root,tip,from,to,thick,sweep,steps,part=1)=>s.fin(root,tip,from,to,thick,(p,v)=>[1,1,1,v,part],sweep,steps);
  fin([0,.70,-.05],[0,1.78,.62],1.25,.36,.13,.16,14);
  fin([0,.48,2.42],[0,.86,2.80],.56,.16,.05,.06,8);
  fin([0,-.16,2.50],[0,-.52,2.86],.52,.15,.05,.06,8);
  // A tall crescent, with a longer top.
  fin([0,.26,3.86],[0,2.18,4.92],.98,.20,.10,.10,16);
  fin([0,.20,3.86],[0,-1.05,4.52],.90,.18,.09,.14,14);
  for (const side of [-1,1]) {
    fin([side*.837,-.46,-2.212],[side*2.30,-1.12,-.98],1.266,.32,.161,.34,16,side>0 ? 1.25 : 1.5);
    fin([side*.31,-.345,.912],[side*.76,-.72,1.45],.61,.16,.071,.08,8,side>0 ? 1.25 : 1.5);
    // Its eye is very small for something so big, right at the corner of its mouth. It's set into
    // the skin halfway between two of the rings, and leans back as the skin does there.
    const [front,back] = [-4.76,-4.6].map(z=>ring(z)[side>0 ? 0 : half]), [x,,z] = mix(front,back,.5), lean = (back[0]-front[0])/(back[2]-front[2]);
    const ball = (out,up,ahead,[w,h,l],colour,sides,rows)=>s.tube(Array.from({length:rows+1},(_,i)=>{
      const a = Math.PI*i/rows, r = Math.max(.02,Math.sin(a)), far = -ahead-l*Math.cos(a);
      return [[x+side*out+lean*far,up-.055,z+far],[w*r,0,0],[0,h*r,0]];
    }),sides,colour);
    ball(0,0,0,[.055,.085,.10],[.30,.36,.38,0,4],12,8);
    ball(.035,0,.01,[.032,.050,.055],[...dark,0,4],10,7);
    ball(.062,.018,.026,[.008,.013,.013],[...shine,0,4],6,4);
  }
  // Suckerfish under its belly and behind its fin, held on by the tops of their heads.
  for (const [x,y,z,long] of [[.34,-.875,-1.35,.62],[-.12,-.855,-.72,.50],[-.60,-.605,-.25,.44]]) {
    s.tube([[-.5,.012,.008],[-.44,.05,.022],[-.28,.064,.045],[-.02,.055,.05],[.24,.032,.034],[.40,.012,.016],[.44,.008,.045],[.5,.004,.055]]
      .map(([t,w,h])=>[[x,y,z+t*long],[w*long*1.6,0,0],[0,h*long*1.6,0]]),10,(p,v)=>[...mix([.20,.24,.27],[.72,.76,.76],smooth(.5,.1,Math.abs(v))*.7),0,4]);
  }
  return s.geometry();
}

// A young golden trevally, .42 m long, one of the striped fish that swim round its head.
export function trevally() {
  const s = sculpt(), gold = [1.25,1.0,.25], stripe = [.16,.15,.10];
  s.body([[-.21,0,.010,.014],[-.19,.002,.022,.036],[-.16,.005,.031,.059],[-.13,.006,.035,.073],[-.10,.006,.038,.085],[-.07,.006,.040,.091],[-.04,.005,.039,.091],[-.01,.004,.037,.087],[.02,.003,.035,.081],[.05,.002,.030,.068],[.08,.001,.024,.052],[.11,0,.017,.036],[.15,0,.009,.014]],12,
    ([,y,z])=>mix(mix(gold,[1.25,1.2,.85],smooth(.0,-.07,y)),stripe,smooth(.72,.92,Math.sin(z*62+.6))));
  s.fin([0,.07,-.03],[0,.13,.07],.12,.03,.006,gold,.01,3);
  s.fin([0,-.065,.0],[0,-.12,.08],.09,.03,.006,gold,.01,3);
  s.fin([0,.005,.145],[0,.09,.225],.05,.02,.006,gold,.0,3);
  s.fin([0,-.005,.145],[0,-.085,.225],.05,.02,.006,gold,.0,3);
  for (const side of [-1,1]) s.ball([side*.027,.016,-.155],[.008,.013,.013],dark,6,4);
  return s.geometry();
}

// The spots, and how its lower lip drops. `marks` is how far round the side a point is, then which
// part it is: 0 for skin, 1 for a fin (1.25 and 1.5 for the right and left ones), 2 for the inside of its
// mouth, 3 for its lips and 4 where the colour is final.
export const dotting = `
  uniform float act;
  // A round spot in each square of a grid, with some of them moved a little. x and y are in squares.
  float dotted(vec2 at, float size, float loose) {
    vec2 seat = floor(at);
    float chance = fract(sin(dot(seat,vec2(12.99,78.23)))*43758.5);
    vec2 off = fract(at)-.5-loose*vec2(chance-.5,fract(chance*17.)-.5);
    float soft = clamp(fwidth(at.x)+fwidth(at.y),.06,.5);
    return smoothstep(size*(.8+.4*fract(chance*71.))+soft,size*(.8+.4*fract(chance*71.))-soft,length(off))*(1.-smoothstep(.5,1.3,fwidth(at.x)+fwidth(at.y)));
  }
`;
export const spotted = `
  float z = local.z, way = around;
  vec3 slate = mix(vec3(.115,.185,.225),vec3(.20,.285,.315),smoothstep(.05,.55,way)), cream = vec3(.90,.94,.86), pale = vec3(.86,.91,.90);
  slate *= .86+.28*texture2D(ripple,vec2(z,way*2.7)*.13).b;
  vec3 hide = tint;
  if (part<.5) {
    float side = step(0.,local.x)*5.3, girth = way*3.05;
    // Small crowded spots on the head, and rows of bigger ones between pale bars on the body.
    float head = smoothstep(-1.75,-2.75,z);
    float small = dotted(vec2(z*6.1+side,girth*6.1+.5*mod(floor(z*6.1+side),2.)),.25,.40);
    float column = z*1.72+side+.10*sin(girth*2.6+z), row = girth*3.55+.5*mod(floor(column),2.);
    vec2 off = vec2((fract(column)-.5)/1.72,(fract(row)-.5)/3.55);
    float seat = fract(sin(dot(vec2(floor(column),floor(row)),vec2(12.99,78.23)))*43758.5), size = .052+.026*seat, soft = .012+.7*fwidth(girth)+.35*fwidth(z);
    float big = smoothstep(size+soft,size-soft,length(off-.05*vec2(seat-.5,fract(seat*17.)-.5)));
    float bar = abs(fract(column+.5)-.5)/1.72;
    float bars = smoothstep(.022+soft,.010,bar)*smoothstep(.34,.52,.5+.5*sin(girth*9.+floor(column+.5)*2.4)+.25)*smoothstep(.03,.10,way);
    float marks = mix(max(big,.62*bars),small,head);
    hide = mix(slate,cream,.88*marks);
    // A light line along each of its ridges.
    float ridge = min(min(abs(way-.385),abs(way-.27)),abs(way-.155));
    hide *= 1.+.30*smoothstep(.016,.0,ridge)*smoothstep(-3.2,-2.2,z)*smoothstep(4.,3.,z);
    // White underneath, from the lower lip to the tail.
    float under = .60+.025*sin(z*1.7)+.012*sin(z*6.1)-.07*smoothstep(-3.8,-4.8,z)+.20*smoothstep(1.4,3.4,z);
    hide = mix(hide,pale,smoothstep(under-.035,under+.05,way));
    // Five long gill slits above the root of the front fin.
    float gill = z+2.98+.16*(way-.5), slit = abs(fract(gill*4.6)-.5);
    float gills = step(0.,gill)*step(gill,1.087)*smoothstep(.36,.40,way)*smoothstep(.70,.64,way);
    hide *= 1.-.55*gills*smoothstep(.14+fwidth(gill)*3.,.03,slit);
    // The dark hole behind its eye.
    hide *= 1.-.8*smoothstep(.055,.030,length(vec2(z+3.98,(way-.49)*2.4)));
  } else if (part<1.9) {
    // Spots on both sides of the upright fins, and on the tops of the others.
    vec2 flat_ = part>1.1 ? local.xz : local.zy;
    float under = part>1.1 ? smoothstep(-.15,.15,part>1.4 ? around : -around) : 0.;
    float tail = smoothstep(3.6,4.1,z);
    hide = mix(slate*.92,cream,mix(.85,.45,tail)*dotted(flat_*mix(5.2,4.2,tail)+.5*vec2(0.,mod(floor(flat_.x*5.2),2.)),.17,.5));
    hide = mix(hide,pale,.85*under);
  } else if (part<2.5) hide = tint;
  else if (part<3.5) hide = mix(slate,pale,.35+.5*smoothstep(.45,.55,way));
  colour = lit(hide);
  if (part>1.9 && part<2.5) {
    // Keep the old shadow while the lips are close together.
    vec3 shadow = tint*(.75+1.7*(1.-smoothstep(.38,.62,abs(fract(local.y*9.)-.5)*2.))*smoothstep(-4.9,-4.2,z));
    // Pale roof and floor, with curved filter pads down both sides. Paint them
    // on the resting shape so they stretch with the mouth as it opens.
    float depth = z+5.-.6*local.x*local.x;
    float edge = abs(way-.5);
    float sides = 1.-smoothstep(.21,.43,edge);
    float fold = (depth+1.65*edge*edge)*4.;
    float pad = smoothstep(.0,.94,.5+.5*cos(6.283*fold));
    vec3 lining = mix(vec3(.42,.36,.46),vec3(.055,.04,.095),smoothstep(.1,.79,depth));
    lining += vec3(.43,.42,.47)*pad*sides*smoothstep(.24,.48,depth)*(1.-smoothstep(.52,1.17,depth));
    colour = mix(shadow,lining,smoothstep(.4,1.45,act));
  }
`;
// `act` is how wide its mouth is open, from 0 to 1 and up to `wide` in whale-shark.js, and `towards` is how far its head is turned, from -1 to 1. Its tail swings as `swing` in whale-shark.js does.
const n = value=>value.toFixed(3);
export const swinging = `
  shown = effort;
  around = marks.x;
  part = marks.y;
  if (part<.5 || part>1.9 && part<3.9) {
    float drop = act*smoothstep(${n(feeding.hinge)},-4.9,p.z);
    p.y += drop*(around>.5 ? -${n(feeding.drop)}*smoothstep(.5,.86,around) : ${n(feeding.lift)}*smoothstep(.5,.16,around));
  }
  // Its head turns towards the turtle, about its shoulders.
  float turning = ${n(facing.turn)}*towards*smoothstep(${n(facing.from)},${n(facing.to)},p.z);
  p.z -= ${n(facing.joint)};
  p.xz = cos(turning)*p.xz+sin(turning)*vec2(-p.z,p.x);
  p.z += ${n(facing.joint)};
  p.x += ${n(swimming.swing)}*smoothstep(${n(swimming.from)},${n(swimming.to)},p.z)*sin(beat-${n(swimming.lag)}*p.z)-${n(swimming.nod)}*sin(beat)*smoothstep(-1.5,-5.,p.z);
`;

// ---- The ocean sunfish, 2.2 m long and 3 m from the tip of one fin to the other ----

// The body as [z, top, bottom, half width]. It's as flat as a plate, and stops short where its tail
// would be.
const plate = through([
  [-1.1,.075,-.075,.055],[-1.075,.115,-.105,.075],[-1.04,.185,-.15,.095],[-.98,.29,-.235,.125],[-.88,.40,-.345,.16],[-.72,.505,-.465,.205],[-.48,.61,-.59,.25],
  [-.16,.69,-.685,.265],[.16,.715,-.715,.235],[.42,.675,-.675,.165],[.58,.61,-.61,.105],[.68,.56,-.56,.07]
]);
const grey = [.235,.265,.29], silver = [.64,.68,.69], white = [1.0,1.0,.98];

export function sunfish() {
  const s = sculpt(), sides = 36;
  const ring = z=>{
    const [top,bottom,wide] = plate(z);
    return Array.from({length:sides},(_,i)=>{
      const a = i*turn/sides, u = Math.cos(a), v = Math.sin(a), middle = (top+bottom)/2;
      // Thin along the top and bottom edges.
      return [wide*Math.sign(u)*Math.abs(u)**1.25,middle+(top-bottom)/2*v,z];
    });
  };
  const coat = ([,y,z])=>{
    const v = y/.7+.16*Math.sin(z*3.1)+.05*Math.sin(z*11+y*4), light = mix(white,silver,smooth(-.62,-.05,v));
    return [...mix(light,grey,smooth(.05,.75,v)),0,0];
  };
  // Its small round mouth never quite shuts. It starts from inside it.
  const inner = (z,share)=>ring(-1.1).map(([x,y])=>[x*share,y*share,z]);
  const zs = [-1.1,-1.085,-1.06,-1.03,-1.0,-.95,-.89,-.82,-.74,-.65,-.55,-.44,-.32,-.2,-.08,.04,.16,.28,.39,.49,.58,.64,.68];
  const rings = [inner(-.93,.35),inner(-1.02,.55),inner(-1.09,.62),inner(-1.115,.80),...zs.map(ring)];
  s.loft(rings,(p,k)=>k<2 ? [.07,.035,.04,0,1] : k<3 ? [.80,.79,.72,0,1] : k<4 ? [.62,.52,.50,0,0] : k<8 ? [...mix([.62,.54,.52],coat(p),(k-3)/5),0,0] : coat(p));
  // Where its tail would be there's a wide frill instead, with a wavy edge.
  const steps = 60, across = 7;
  for (const side of [-1,1]) {
    const corners = [], colours = [], joins = [];
    for (let i=0; i<=steps; i++) {
      const a = (i/steps-.5)*Math.PI, top = Math.sin(a)*.565;
      const out = .62+.40*Math.cos(a)**.62, wave = 1+.05*Math.abs(Math.sin(a*6.5))*smooth(0,.2,Math.cos(a));
      for (let k=0; k<=across; k++) {
        const t = k/across, z = .60+(out*wave-.60)*t, y = top*(1+.10*t*(1-t)*2)*(1+.03*t);
        // It joins on inside the end of the body, and tapers to a thin edge.
        corners.push([side*(.075*(1-t)**.7*Math.max(.25,Math.cos(a))+.006),y,z]);
        const [r,g,b] = coat([0,y,z]), ray = .90+.10*Math.cos(a*34);
        colours.push([...mix([r*ray,g*ray,b*ray],grey,.30*smooth(.55,1,t)),t,.5]);
        if (i && k) {
          const p = i*(across+1)+k, q = p-across-1;
          joins.push(...side>0 ? [q-1,q,p-1,q,p,p-1] : [q-1,p-1,q,q,p-1,p]);
        }
      }
    }
    s.patch(corners,colours,joins);
  }
  // Tall stiff fins above and below, which it rows with.
  const rowing = (up,root,tip,from,to,sweep)=>s.fin(root,tip,from,to,.062,p=>{
    const t = Math.abs(p[1])/reach;
    return [...mix(up>0 ? grey : mix(silver,white,.4),mix(grey,dark,.35),up>0 ? .6*smooth(.4,1,t) : .75*smooth(.5,1,t)),0,.5];
  },sweep,14);
  rowing(1,[0,.56,.36],[0,reach,.62],.62,.17,.10);
  rowing(-1,[0,-.56,.38],[0,-reach,.66],.60,.17,.08);
  for (const side of [-1,1]) {
    // A little round fin on each side, which stands up and waves.
    const [,,wide] = plate(-.16);
    s.fin([side*(wide-.02),-.06,-.20],[side*(wide+.12),.17,-.03],.13,.19,.02,[...mix(grey,silver,.45),1,.5],.0,7);
    const [,,at] = plate(-.74), x = side*(at*Math.sqrt(1-(.14/.42)**2)-.012), y = .14, z = -.74;
    s.ball([x,y,z],[.026,.074,.080],[...mix(silver,grey,.25),0,0],14,8);
    s.ball([x+side*.010,y,z],[.026,.054,.058],[.50,.50,.43,0,1],12,8);
    s.ball([x+side*.018,y,z],[.024,.040,.042],[...dark,0,1],10,7);
    s.ball([x+side*.037,y+.014,z-.014],[.007,.010,.010],[...shine,0,1],6,4);
  }
  return s.geometry();
}

// `own` is 1 where the colour is final, .5 on a fin and 0 on its body.
export const mottled = `
  vec3 hide = tint;
  if (own<.9) {
    // Smudges all over it, and pale specks near its fins and along its back.
    float smudge = texture2D(ripple,local.zy*.27).b;
    hide = mix(hide,hide*.66,smoothstep(.52,.72,smudge)*.8);
    vec2 at = local.zy*13.+2.*texture2D(ripple,local.zy*.5).b, seat = floor(at);
    float chance = fract(sin(dot(seat,vec2(12.99,78.23)))*43758.5), size = .06+.20*fract(chance*31.);
    vec2 off = fract(at)-.5-.5*vec2(chance-.5,fract(chance*17.)-.5);
    float speck = smoothstep(size+.10,size-.06,length(off))*step(chance,.5)*smoothstep(.12,.55,abs(local.y)+.25*max(0.,local.z)+.10*sign(local.y));
    hide = mix(hide,vec3(.74,.79,.80),.42*speck);
    if (own<.1) {
      // Fine wrinkles, the dark hole of its gill and a crease in front of the frill.
      float fold = sin((local.y+.30*texture2D(ripple,local.zy*vec2(.5,.35)).b+.02*sin(local.z*17.))*95.);
      hide *= 1.-.07*smoothstep(.2,.95,fold)*smoothstep(-1.,-.5,local.z);
      hide *= 1.-.7*smoothstep(.040,.020,length((local.zy-vec2(-.31,-.06))*vec2(1.,.55)))*step(.05,abs(local.x));
      hide *= 1.-.35*smoothstep(.035,.0,abs(local.z-.60));
    }
    colour = lit(hide);
  } else colour = mix(lit(tint),tint,.4);
`;
// Its two tall fins go to the same side together, and the frill steers. `act` is how hard it's rowing.
export const rowing = `
  shown = effort;
  own = marks.y;
  float up = abs(p.y), tall = smoothstep(${n(flapping.root)},${n(reach)},up)*step(.05,p.z);
  float row = sin(beat-${n(flapping.lag)}*(p.z-.3))*act;
  p.x += ${n(flapping.swing)}*tall*row;
  p.y -= sign(p.y)*.16*tall*row*row;
  if (own>.4 && own<.6) {
    if (marks.x>.0 && up<.62 && p.z>.5) p.x += .10*marks.x*marks.x*sin(beat*.5+1.-2.*p.y);
    if (abs(position.x)>.18 && up<.4 && p.z<.4) p.z += .5*(abs(position.x)-.20)*sin(beat*1.7);
  }
`;
