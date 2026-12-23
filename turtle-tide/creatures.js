import { animals } from './encounters.js';
import { eye, humpback } from './humpback.js';
import { sway } from './jellyfish.js';
import { smooth } from './sand.js';
import { declare, mix, pool, sculpt } from './sculpt.js';
import { eyes, jaws, reefShark, tigerShark, whiteShark } from './sharks.js';
import { clearing, rate, sway as fluking } from './whale.js';

// Pale below and dark above, as sea animals are, with a soft edge between.
const shaded = (back,side,belly,low=-.55,high=.35)=>(p,v)=>
  v<low ? belly : v<high ? mix(belly,side,smooth(low,low+.35,v)) : mix(side,back,smooth(high,high+.45,v));

function dolphin() {
  const s = sculpt(), back = [.17,.28,.42], flank = [.42,.56,.68], belly = [.96,.95,.93];
  s.body([
    [-1.22,-.035,.018,.014],[-1.17,-.035,.05,.036],[-1.04,-.03,.066,.05],[-.95,-.02,.08,.066],[-.9,.012,.12,.112],
    [-.8,.04,.168,.16],[-.62,.03,.215,.205],[-.35,.015,.245,.24],[-.02,.012,.242,.245],[.3,.015,.2,.21],
    [.58,.02,.138,.155],[.82,.025,.082,.105],[1.0,.03,.045,.066],[1.12,.03,.03,.035]
  ],20,shaded(back,flank,belly,-.5,.3));
  s.fin([0,.2,-.02],[0,.50,.26],.42,.06,.026,back,.10);
  for (const side of [-1,1]) {
    s.fin([side*.03,.03,1.05],[side*.38,.03,1.25],.27,.07,.022,back,.09);
    s.fin([side*.17,-.1,-.5],[side*.42,-.3,-.2],.22,.05,.02,back,.09,4);
  }
  eyes(s,.178,.02,-.76,.024);
  return s.geometry();
}

function jellyfish() {
  const s = sculpt(), violet = [.50,.25,.86], rim = [.94,.66,1.0], pale = [1.0,.80,.96], pink = [1.0,.50,.80];
  // Down the outside of the bell, round the frill and up inside it.
  const profile = [[.0,.62],[.2,.61],[.42,.55],[.63,.43],[.79,.26],[.89,.05],[.94,-.16],[.93,-.28],[.84,-.27],[.76,-.12],[.55,.10],[.2,.2]];
  // Twice as many rings, on a smooth line through those.
  const rings = profile.flatMap((p,i)=>{
    const [a,b,c] = [profile[Math.max(0,i-1)],profile[i+1],profile[Math.min(profile.length-1,i+2)]];
    return b ? [p,p.map((n,k)=>(9*(n+b[k])-a[k]-c[k])/16)] : [p];
  });
  s.tube(rings.map(([r,y])=>[[0,y,0],[Math.max(.01,r),0,0],[0,0,Math.max(.01,r)]]),32,(p,v,t)=>{
    const a = Math.atan2(p[2],p[0]), petal = smooth(.55,1,Math.cos(a*8))*smooth(.05,.25,t)*smooth(.62,.4,t);
    return mix(mix(violet,rim,smooth(.38,.62,t)),pale,petal*.55).map(n=>n*(t>.7 ? .62 : 1));
  });
  // Four ruffled arms under the bell.
  for (let i=0; i<4; i++) {
    const a = i*Math.PI/2+.4, x = .17*Math.cos(a), z = .17*Math.sin(a);
    s.tube(Array.from({length:15},(_,k)=>{
      const t = k/14, w = (.13-.09*t)*(1+.42*Math.sin(k*2.4+i)), r = 1+.5*t;
      return [[x*r,.12-1.95*t,z*r],[w*Math.sin(a),0,-w*Math.cos(a)],[.035*Math.cos(a),.02,.035*Math.sin(a)]];
    }),6,(p,v,t)=>mix(pale,pink,t*.7));
  }
  for (let i=0; i<16; i++) {
    const a = i*Math.PI/8+.12*(i%3), r = i%2 ? .84 : .66, long = 2.35+.85*Math.abs(Math.sin(i*2.3));
    s.tube(Array.from({length:23},(_,k)=>{
      const t = k/22, w = .026*(1-.6*t), near = r*(1-.48*t);
      return [[near*Math.cos(a),-.2-long*t,near*Math.sin(a)],[w,0,0],[0,0,w]];
    }),4,(p,v,t)=>mix(pink,[1,.80,.95],Math.abs(Math.sin(t*14+i))*.6));
  }
  return s.geometry();
}

const skin = `
  float mottle = texture2D(ripple,local.xz*.21+local.y*.11).b;
  vec3 hide = tint*(.90+.20*mottle);
`;
// Turns a shark's jaw about its hinge. `effort` is how near it is, from 0 to 1, and the jaw
// opens wider as it comes.
const gape = ({hinge:[y,z],open:[less,more]})=>`
  float turned = marks.x*mix(${less.toFixed(3)},${more.toFixed(3)},effort);
  vec2 jaw = p.yz-vec2(${y.toFixed(3)},${z.toFixed(3)});
  p.yz += vec2(jaw.x*(cos(turned)-1.)+jaw.y*sin(turned),jaw.y*(cos(turned)-1.)-jaw.x*sin(turned));
  own = marks.y;
`;
// Its gums and teeth keep their own colours, and are bright enough to make out in the shade under its head.
const bared = `
  if (own>.5) hide = tint;
  colour = own>.5 ? mix(lit(hide),hide,.55) : lit(hide);
`;
// A great white holds the front of its body stiff and swings its tail. More of a tiger shark bends.
const stiff = gape(jaws.white)+`p.x += .40*smoothstep(.1,2.7,p.z)*sin(beat-1.*p.z) - .02*sin(beat)*(1.-smoothstep(-2.4,-.8,p.z));`;
const loose = gape(jaws.tiger)+`p.x += .36*smoothstep(-.3,2.9,p.z)*sin(beat-1.2*p.z) - .04*sin(beat)*(1.-smoothstep(-2.2,-.6,p.z));`;
const looks = {
  white:[whiteShark,skin+`
    // White below a sharp line, which wanders along the side.
    float line = -.13+.045*sin(local.z*2.6+.6)+.022*sin(local.z*7.3)+.012*sin(local.z*17.)+.10*smoothstep(-1.5,-2.2,local.z);
    float trunk = step(abs(local.x),.535)*step(local.z,1.75);
    hide = mix(hide,vec3(.98,.99,.97),smoothstep(line+.012,line-.012,local.y)*trunk);
    // A black patch behind the root of the front fin.
    hide *= 1.-.85*smoothstep(1.,.75,length(vec2((local.z+.62)/.12,(local.y+.26)/.075)))*step(.3,abs(local.x))*trunk;
    float gill = abs(fract((local.z+1.60)*11.)-.5);
    float gills = step(-1.60,local.z)*step(local.z,-1.14)*step(-.24,local.y)*step(local.y,.12)*step(.2,abs(local.x));
    hide *= 1.-.5*gills*smoothstep(.2,.05,gill);
    // Pale scratches round the snout.
    float scratch = abs(fract(local.y*9.+local.z*3.+.3*sin(local.z*21.))-.5);
    hide += .10*smoothstep(.06,.0,scratch)*smoothstep(-1.5,-2.0,local.z)*step(line+.03,local.y);
  `+bared,stiff,1,3.6],
  tiger:[tigerShark,skin+`
    // Dark bars down the back and sides, which fade out over a cream belly.
    float side = smoothstep(-.27,-.02,local.y);
    float above = step(.44,abs(local.x))*smoothstep(0.,.25,normalize(norm).y); // The tops of its front fins are dark too.
    hide = mix(vec3(.97,.95,.84),hide,max(above,smoothstep(-.20,-.08,local.y+.05*step(.44,abs(local.x)))));
    float bar = sin(local.z*13.2+.55*sin(local.y*9.)+.35*sin(local.z*5.));
    hide = mix(hide,vec3(.07,.10,.09),.76*smoothstep(.12,.42,bar)*side*step(-1.45,local.z)*step(abs(local.x),.46));
    float gill = abs(fract((local.z+1.24)*11.)-.5);
    float gills = step(-1.24,local.z)*step(local.z,-.8)*step(-.2,local.y)*step(local.y,.08)*step(.2,abs(local.x));
    hide *= 1.-.4*gills*smoothstep(.2,.05,gill);
  `+bared,loose,1,3.1],
  dolphin:[dolphin,skin+`
    float smile = abs(local.y+.045-.34*max(0.,local.z+.93)*step(local.z,-.8));
    hide *= 1.-.42*smoothstep(.009,.003,smile)*step(local.z,-.8)*step(-1.2,local.z)*step(.02,abs(local.x));
    float hole = length(vec2(local.x,local.z+.66));
    hide *= 1.-.6*smoothstep(.03,.018,hole)*step(.15,local.y);
    colour = lit(hide);
    colour += .10*exp(min(0.,world.y)*.1)*pow(max(0.,dot(normalize(norm),normalize(normalize(sun)+normalize(cameraPosition-world)))),18.);
  `,`p.y += .15*smoothstep(-.3,1.25,p.z)*sin(beat-1.6*p.z)*effort - .02*sin(beat);`,3,7],
  whale:[humpback,skin+`
    if (own<.5) {
      // Grooves run back from the chin, below the smooth side of the jaw, to the navel. They go by
      // how far round from the lip they are, so they spread out as the jaw widens.
      float wander = .05*sin(local.z*1.1)+.03*sin(local.z*2.7+side_of*2.);
      float place = (around+.8*around*around)*8.5+wander, groove = abs(fract(place)-.5);
      float throat = smoothstep(.30,.40,around)*smoothstep(1.2,.1,local.z+.8*around)*smoothstep(-6.95,-6.6,local.z);
      float clear = 1.-smoothstep(.15,.42,fwidth(place)); // Too fine to draw from further off.
      hide *= 1.-throat*mix(.13,.62*smoothstep(.17,.04,groove)-.10*smoothstep(.25,.5,groove),clear);
      // The shade under the edge of the upper jaw.
      hide *= 1.-.75*step(around,0.)*smoothstep(-.13,-.02,around)*smoothstep(-3.0,-3.3,local.z);
      // Folds in the skin round the eye.
      vec2 eye = (local.zy-vec2(${eye.z.toFixed(3)},${eye.y.toFixed(3)}))*vec2(1.,1.35);
      float away = length(eye), lid = step(.6,abs(local.x))*smoothstep(.62,.30,away);
      hide *= 1.-(.42-.25*smoothstep(-.05,.2,eye.y))*lid*smoothstep(.022,.006,abs(abs(away-.31)-.055+.02*sin(atan(eye.y,eye.x)*3.)));
      // Two blowholes, closer together in front.
      float slit = abs(abs(local.x)-.055-.30*smoothstep(-3.78,-3.30,local.z)*.62);
      float hole = step(around,-.55)*smoothstep(-3.80,-3.72,local.z)*smoothstep(-3.26,-3.36,local.z);
      hide *= 1.-.85*hole*smoothstep(.030,.012,slit);
      // Pale rings where barnacles have dropped off, mostly on the jaw, and long scratches.
      vec2 cell = local.zy*(1.9+.2*side_of)+side_of*.37, seat = floor(cell);
      float chance = fract(sin(dot(seat,vec2(12.99,78.23)))*43758.5);
      vec2 middle = .3+.4*vec2(chance,fract(chance*17.));
      float ring = abs(length(fract(cell)-middle)-.08-.10*fract(chance*71.));
      float flank = step(.35,abs(local.x))*step(abs(local.x),1.55)*(1.-throat)*step(-6.8,local.z)*(1.-lid);
      float often = mix(.10,.44,smoothstep(-2.6,-4.2,local.z)*step(0.,around));
      hide = mix(hide,vec3(.52,.58,.60),.6*flank*step(chance,often)*smoothstep(.045,.015,ring));
      float scratch = abs(fract(local.y*2.3+.42*local.z+.2*sin(local.z*1.7))-.5);
      hide = mix(hide,vec3(.45,.50,.52),.35*flank*smoothstep(.022,.006,scratch)*smoothstep(.55,.75,texture2D(ripple,local.zy*.11).b));
    }
    // The upper part of the recess is a continuous curtain of dark baleen.
    // Fade the fine vertical ribs away as they get smaller than a pixel.
    if (inside.x>.0) {
      float row = local.z*48.+abs(local.x)*19.;
      float ribs = cos(row*6.283)*max(0.,1.-fwidth(row));
      vec3 plates = vec3(.19,.155,.125)*(.92+.54*ribs);
      vec3 gum = vec3(.125,.055,.063);
      vec3 lining = mix(plates,vec3(.029,.016,.021),smoothstep(.56,.72,inside.y));
      hide = mix(hide,mix(lining,gum,smoothstep(.84,1.,inside.y)),inside.x);
    }
    colour = lit(hide);
  `,`
    shown = effort;
    around = marks.x;
    own = min(1.,marks.y);
    side_of = sign(p.x);
    inside = vec2(0.);
    if (gl_InstanceID==noticed) {
      float part = marks.y;
      if (part>=5.) inside = vec2(smoothstep(.02,.45,face.z),part-5.);
      // Lower lip, chin, throat and everything attached to them.
      if ((part==0. && around>=0.) || part==2. || part==6.) {
        float drop = max(0.,-3.05-p.z);
        p.y -= .128*face.z*drop*smoothstep(0.,.45,drop);
      }
      // The iris and catchlight disappear beneath the descending lid.
      if (part==3.) {
        p.y = mix(p.y,-1.006,face.y);
        p.x -= side_of*.055*face.y;
      }
      if (part==4.) p.y -= .094*face.y;
      // Lift and turn together. Rotate the whole head around the shoulders
      // so the eye, lips and chin stay rigid relative to one another.
      float bend = face.x*smoothstep(.3,2.8,-p.z);
      float lift = .18*abs(bend), turn = .17*bend;
      vec3 joint = vec3(0.,-.65,-1.45);
      p -= joint;
      p.yz = cos(lift)*p.yz+sin(lift)*vec2(-p.z,p.y);
      p.xz = cos(turn)*p.xz+sin(turn)*vec2(-p.z,p.x);
      p += joint;
    }
  `+fluking,4,rate],
  jellyfish:[jellyfish,`
    float edge = 1.-abs(dot(normalize(norm),normalize(cameraPosition-world)));
    colour = mix(lit(tint),tint*(.80+.30*edge),.62);
    colour += vec3(.30,.16,.34)*pow(edge,2.2);
    // A pulse of white light runs down some of the tentacles and up others. Which
    // ones changes every few seconds, and no two start together.
    float strand = mod(floor((atan(local.z,local.x)+.08)*2.5465),16.);
    if (local.y<-.3 && length(local.xz)>.3) {
      float own = fract(sin(strand*12.9898+self*7.31)*43758.545), lasts = 1.5+1.4*own;
      float turns = time/lasts+own*9., go = fract(turns);
      float chance = fract(sin((floor(turns)+strand*17.)*78.233+self)*24634.63);
      float along = (-local.y-.2)/3.2, head = chance<.2 ? 1.25*go-.1 : 1.15-1.25*go;
      float behind = chance<.2 ? head-along : along-head;
      float spark = smoothstep(-.035,0.,behind)*exp(-9.*max(0.,behind))*(.82+.18*sin(time*24.+along*60.));
      // With reduced motion the whole tentacle glows softly instead.
      if (calm) spark = .5*smoothstep(0.,.5,go)*smoothstep(1.,.5,go);
      colour = mix(colour,vec3(1.5,1.55,1.6),step(chance,.4)*min(1.,1.25*spark));
    }
  `,'self = effort;'+sway,3,1.7]
};

// The reef shark, and animals that are only ever seen from far off, have their colours on
// their corners, so they can all share one shader. `clearing` is how much of the usual haze
// there is in front of them, and `effort` is how much of one can be seen, so that it can come
// and go in the blue.
const plain = `colour = lit(tint*(.92+.16*texture2D(ripple,local.xz*.21+local.y*.11).b));`;
// How far it swings sideways, and where along the body the swing starts and is at its widest.
const stroking = `shown = effort; p.x += stroke.x*smoothstep(stroke.y,stroke.z,p.z)*sin(beat-lag*p.z);`;
const faint = {
  reef:{shape:reefShark, clearing:.36, stroke:[.155,-.35,.95], lag:3.6},
  white:{shape:()=>whiteShark(false), clearing:.25, stroke:[.40,.1,2.7], lag:1, rate:2.6},
  tiger:{shape:()=>tigerShark(false), clearing:.25, stroke:[.36,-.3,2.9], lag:1.2, rate:2.4}
};

const lost = [56,44]; // A whale crossing the turtle's way comes out of the haze, and goes, between these distances.
const wide = [17,6]; // A shark's mouth opens from its cruising width to its widest between these distances.

// Each kind has a small pool and is drawn only while one is about. Building one
// takes a moment, so a real dive calls prepare() before it starts.
export function creatures(scene,solid) {
  const pools = new Map(), calm = {value:false};
  function poolOf(name) {
    const [shape,paint,sway,size] = looks[name];
    if (!pools.has(name)) {
      const made = pool(scene,solid,shape(),size,paint,sway), {material} = made.mesh;
      if (animals[name in animals ? name : 'shark'].danger) material.defines.DANGER = 1;
      if (name==='whale') {
        material.defines.WHALE = 1;
        material.uniforms.clearing = {value:clearing};
        material.uniforms.noticed = {value:-1};
        material.uniforms.face = {value:[0,0,0]};
        const parts = 'varying float shown, own, around, side_of; varying vec2 inside;';
        declare(material,'attribute vec2 marks; uniform int noticed; uniform vec3 face;'+parts,parts+'uniform float clearing;');
      }
      if (name in jaws) declare(material,'attribute vec2 marks; varying float own;','varying float own;');
      if (name==='jellyfish') {
        material.uniforms.calm = calm;
        // It has to be exactly the same all over one jellyfish, or its light breaks up into specks.
        declare(material,'flat varying float self;','flat varying float self; uniform bool calm;');
      }
      pools.set(name,made);
    }
    return pools.get(name);
  }
  function faintOf(name) {
    const {shape,clearing,stroke,lag} = faint[name], key = 'faint/'+name;
    if (!pools.has(key)) {
      const made = pool(scene,solid,shape(),1,plain,stroking,false), {material} = made.mesh;
      material.defines.FAINT = 1;
      Object.assign(material.uniforms,{clearing:{value:clearing},stroke:{value:stroke},lag:{value:lag}});
      declare(material,'varying float shown; uniform vec3 stroke; uniform float lag;','varying float shown; uniform float clearing;');
      made.mesh.layers.set(1); // Too far off, or too deep, to look for in the reflection.
      pools.set(key,made);
    }
    return pools.get(key);
  }
  // The harmless ones that main.js keeps apart from the encounters: `reef`, or a shark from
  // faraway.js. Each member has a `clear` from 0 to 1. The reef shark counts its own `beat`.
  function show(name,members,time) {
    if (!members.length && !pools.has('faint/'+name)) return;
    const animals = faintOf(name);
    animals.clear();
    for (const m of members) if (m.clear!==0) {
      animals.add({x:m.x,y:-m.depth,z:m.z,yaw:m.yaw,pitch:m.pitch,phase:m.phase+(m.beat ?? time*faint[name].rate),effort:m.clear,scale:m.scale});
    }
    animals.done();
  }
  // `still` is for reduced motion. `whales` are the ones from faraway.js.
  function draw(group,time,still,whales=[]) {
    for (const name of Object.keys(looks)) pools.get(name)?.clear();
    const whale = pools.get('whale');
    if (whale) whale.mesh.material.uniforms.noticed.value = -1;
    if (whales.length) {
      const found = poolOf('whale');
      for (const m of whales) if (m.clear) {
        if (m.face) {
          const {turn,blink,gape} = m.face, amount = still ? .45 : 1;
          const {uniforms} = found.mesh.material;
          uniforms.noticed.value = found.mesh.count;
          uniforms.face.value = [turn*amount,blink*amount,gape*amount];
        }
        found.add({x:m.x,y:-m.depth,z:m.z,yaw:m.yaw,phase:m.beat,effort:m.clear,scale:m.scale});
      }
      found.done();
    }
    if (!group) return;
    calm.value = still;
    const name = group.kind==='shark' ? group.breed ?? 'white' : group.kind, animals = poolOf(name), rate = looks[name][4];
    for (const m of group.members) {
      // A jellyfish squeezes in step with the area that stings, and needs only a number of its
      // own. A whale's tail keeps in step with the part of it that nudges.
      const jelly = name==='jellyfish';
      animals.add({x:m.x,y:-m.depth,z:m.z,yaw:m.yaw,pitch:m.pitch,phase:m.beat ?? m.phase+time*rate,
        effort:jelly ? m.phase : name==='whale' ? smooth(...lost,m.distance) : name in jaws ? smooth(...wide,m.distance) : 1});
    }
    animals.done();
  }
  return {draw, show, prepare() { Object.keys(looks).forEach(poolOf); Object.keys(faint).forEach(faintOf); }};
}
