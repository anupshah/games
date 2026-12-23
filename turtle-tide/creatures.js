import { animals } from './encounters.js';
import { sway } from './jellyfish.js';
import { smooth } from './sand.js';
import { mix, pool, sculpt } from './sculpt.js';

const dark = [.035,.05,.07], shine = [1.5,1.5,1.5];
// Pale below and dark above, as sea animals are, with a soft edge between.
const shaded = (back,side,belly,low=-.55,high=.35)=>(p,v)=>
  v<low ? belly : v<high ? mix(belly,side,smooth(low,low+.35,v)) : mix(side,back,smooth(high,high+.45,v));

function eyes(s,x,y,z,size) {
  for (const side of [-1,1]) {
    s.ball([side*x,y,z],[size*.55,size,size],dark);
    s.ball([side*(x+size*.42),y+size*.36,z-size*.3],[size*.26,size*.28,size*.28],shine,6,4);
  }
}

// A heavy body with a pointed nose, a tall fin and a tail with two even halves.
function whiteShark() {
  const s = sculpt(), grey = [.21,.27,.33], tip = [.10,.14,.19];
  s.body([
    [-2.3,.05,.012,.012],[-2.22,.045,.07,.06],[-2.05,.03,.155,.135],[-1.8,.01,.255,.235],[-1.45,-.01,.355,.345],
    [-1.05,-.02,.43,.44],[-.55,-.02,.465,.5],[-.05,-.01,.445,.485],[.45,.01,.365,.405],[.95,.03,.25,.285],
    [1.35,.05,.15,.165],[1.7,.07,.115,.09],[1.95,.08,.085,.07],[2.15,.09,.04,.05]
  ],26,grey);
  s.fin([0,.38,-.3],[0,1.30,.42],1.02,.13,.05,grey,.12,6);
  s.fin([0,.2,1.12],[0,.42,1.32],.26,.06,.02,grey,.03,3);
  s.fin([0,-.12,1.18],[0,-.33,1.38],.24,.06,.02,grey,.03,3);
  s.fin([0,.1,1.88],[0,1.12,2.5],.5,.09,.035,grey,.14,6);
  s.fin([0,.06,1.88],[0,-.84,2.38],.46,.09,.035,grey,.12,6);
  for (const side of [-1,1]) {
    s.fin([side*.33,-.16,-.86],[side*1.52,-.82,.02],.78,.13,.05,(p)=>mix(grey,tip,smooth(1.05,1.4,Math.abs(p[0]))),.2,7);
    s.fin([side*.17,-.28,.62],[side*.44,-.46,.92],.34,.07,.022,grey,.05,3);
  }
  eyes(s,.232,.085,-1.83,.036);
  return s.geometry();
}

// A slimmer body with a wide, blunt head, a small fin and a long top to its tail.
function tigerShark() {
  const s = sculpt(), olive = [.43,.49,.40];
  s.body([
    [-2.06,.0,.15,.07],[-2.02,.0,.27,.13],[-1.9,.0,.36,.205],[-1.68,.0,.405,.275],[-1.35,.0,.415,.335],
    [-.95,.0,.41,.385],[-.45,.0,.385,.39],[.05,.01,.33,.345],[.55,.03,.245,.265],[1.0,.05,.17,.19],
    [1.4,.07,.11,.13],[1.75,.09,.08,.095],[2.05,.12,.045,.065]
  ],26,olive);
  s.fin([0,.33,-.28],[0,.84,.2],.8,.16,.045,olive,.10);
  s.fin([0,.17,1.0],[0,.36,1.2],.3,.08,.02,olive,.04,3);
  s.fin([0,-.08,1.06],[0,-.26,1.26],.26,.07,.02,olive,.04,3);
  s.fin([0,.12,1.74],[0,1.08,3.0],.44,.10,.032,olive,.16,7);
  s.fin([0,.06,1.78],[0,-.42,2.1],.36,.08,.028,olive,.06);
  for (const side of [-1,1]) {
    s.fin([side*.3,-.16,-.82],[side*1.24,-.66,-.08],.64,.13,.045,olive,.18,6);
    s.fin([side*.15,-.24,.52],[side*.38,-.38,.8],.3,.07,.022,olive,.05,3);
  }
  eyes(s,.372,.075,-1.74,.05);
  return s.geometry();
}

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

function whale() {
  const s = sculpt(), back = [.09,.155,.225], flank = [.16,.25,.33], belly = [.80,.85,.85];
  s.body([
    [-6.05,-.22,.12,.06],[-5.85,-.2,.52,.26],[-5.4,-.13,.85,.52],[-4.7,-.05,1.12,.82],[-3.8,0,1.34,1.12],
    [-2.7,0,1.48,1.36],[-1.4,.02,1.5,1.45],[0,.04,1.36,1.36],[1.3,.08,1.08,1.12],[2.5,.12,.76,.84],
    [3.6,.16,.47,.56],[4.5,.19,.28,.36],[5.2,.2,.17,.22],[5.7,.2,.1,.1]
  ],30,(p,v)=>p[2]<.6 ? shaded(back,flank,belly,-.42,.0)(p,v) : shaded(back,flank,mix(belly,flank,smooth(.6,3.4,p[2])),-.7,-.1)(p,v));
  s.fin([0,1.0,1.5],[0,1.52,2.15],1.1,.2,.09,back,.12,4);
  for (const side of [-1,1]) {
    s.fin([side*.08,.2,5.25],[side*2.05,.24,6.0],1.35,.22,.075,back,.42,7);
    s.fin([side*1.2,-.55,-2.75],[side*3.35,-1.5,-1.1],1.0,.34,.12,(p,v)=>v*side>-.2 ? mix(back,flank,.5) : belly,.75,7);
  }
  // Rounded bumps along the jaw.
  for (const side of [-1,1]) for (const [x,y,z] of [[.42,.16,-5.35],[.62,.3,-4.85],[.7,.02,-5.35],[.8,.45,-4.3]]) {
    s.ball([side*x,y,z],[.09,.07,.09],flank,7,5);
  }
  eyes(s,1.21,-.28,-4.25,.085);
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
const swimming = `p.x += .24*smoothstep(-.8,2.3,p.z)*sin(beat-1.35*p.z)*effort - .03*sin(beat)*(1.-smoothstep(-2.2,-.8,p.z));`;
const looks = {
  white:[whiteShark,skin+`
    // White below a sharp line, which wanders a little along the side.
    float line = -.10+.05*sin(local.z*3.4+.6)+.022*sin(local.z*11.);
    float trunk = step(abs(local.x),.47)*step(local.z,1.7);
    hide = mix(hide,vec3(.98,.99,.97),smoothstep(line+.012,line-.012,local.y)*trunk);
    // The undersides of the front fins are white as well, with dark tips.
    hide = mix(hide,vec3(.95,.97,.96),step(.47,abs(local.x))*smoothstep(.1,-.3,normalize(norm).y)*smoothstep(1.32,1.15,abs(local.x)));
    float gill = abs(fract((local.z+1.32)*11.)-.5);
    float gills = step(-1.32,local.z)*step(local.z,-.87)*step(-.2,local.y)*step(local.y,.16)*step(.2,abs(local.x));
    hide *= 1.-.5*gills*smoothstep(.2,.05,gill);
    float mouth = abs(local.y+.115+.34*(local.z+1.98));
    hide *= 1.-.62*smoothstep(.02,.006,mouth)*step(local.z,-1.62)*step(-2.06,local.z);
    colour = lit(hide);
  `,swimming,1,4.2],
  tiger:[tigerShark,skin+`
    // Dark bars down the back and sides, which fade out over a cream belly.
    float side = smoothstep(-.27,-.02,local.y);
    hide = mix(vec3(.97,.95,.84),hide,smoothstep(-.20,-.08,local.y+.05*step(.44,abs(local.x))));
    float bar = sin(local.z*13.2+.55*sin(local.y*9.)+.35*sin(local.z*5.));
    hide = mix(hide,vec3(.07,.10,.09),.76*smoothstep(.12,.42,bar)*side*step(-1.45,local.z)*step(abs(local.x),.46));
    float gill = abs(fract((local.z+1.24)*11.)-.5);
    float gills = step(-1.24,local.z)*step(local.z,-.8)*step(-.2,local.y)*step(local.y,.08)*step(.2,abs(local.x));
    hide *= 1.-.4*gills*smoothstep(.2,.05,gill);
    float mouth = abs(local.y+.10+.16*(local.z+1.9));
    hide *= 1.-.6*smoothstep(.02,.006,mouth)*step(local.z,-1.52);
    colour = lit(hide);
  `,swimming,1,4.2],
  dolphin:[dolphin,skin+`
    float smile = abs(local.y+.045-.34*max(0.,local.z+.93)*step(local.z,-.8));
    hide *= 1.-.42*smoothstep(.009,.003,smile)*step(local.z,-.8)*step(-1.2,local.z)*step(.02,abs(local.x));
    float hole = length(vec2(local.x,local.z+.66));
    hide *= 1.-.6*smoothstep(.03,.018,hole)*step(.15,local.y);
    colour = lit(hide);
    colour += .10*exp(min(0.,world.y)*.1)*pow(max(0.,dot(normalize(norm),normalize(normalize(sun)+normalize(cameraPosition-world)))),18.);
  `,`p.y += .15*smoothstep(-.3,1.25,p.z)*sin(beat-1.6*p.z)*effort - .02*sin(beat);`,3,7],
  whale:[whale,skin+`
    // Long pleats run from the chin to the middle.
    float around = atan(local.x,-local.y);
    float pleat = abs(fract(around*6.5)-.5);
    float throat = smoothstep(.35,-.6,local.z)*smoothstep(1.25,.95,abs(around))*step(abs(local.x),1.6);
    hide *= 1.-.34*throat*smoothstep(.2,.05,pleat);
    float lip = abs(local.y+.34-.10*(local.z+6.)+.30*smoothstep(-4.9,-4.1,local.z));
    hide *= 1.-.45*smoothstep(.045,.015,lip)*step(local.z,-3.95)*step(.1,abs(local.x));
    colour = lit(hide);
  `,`
    p.y += .62*smoothstep(-1.,6.2,p.z)*sin(beat-.42*p.z)*effort - .06*sin(beat);
    p.y += .16*smoothstep(1.5,3.6,abs(p.x))*smoothstep(1.,-.2,p.z)*sin(beat*.5+.6);
  `,1,1.35],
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

// Each kind has a small pool and is drawn only while one is about. Building one
// takes a moment, so a real dive calls prepare() before it starts.
export function creatures(scene,solid) {
  const pools = new Map(), calm = {value:false};
  function poolOf(name) {
    const [shape,paint,sway,size] = looks[name];
    if (!pools.has(name)) {
      const made = pool(scene,solid,shape(),size,paint,sway), {material} = made.mesh;
      if (animals[name in animals ? name : 'shark'].danger) material.defines.DANGER = 1;
      if (name==='jellyfish') {
        material.uniforms.calm = calm;
        // It has to be exactly the same all over one jellyfish, or its light breaks up into specks.
        material.vertexShader = 'flat varying float self;\n'+material.vertexShader;
        material.fragmentShader = 'flat varying float self;\nuniform bool calm;\n'+material.fragmentShader;
      }
      pools.set(name,made);
    }
    return pools.get(name);
  }
  // `still` is for reduced motion.
  function draw(group,time,still) {
    for (const animals of pools.values()) animals.clear();
    if (!group) return;
    calm.value = still;
    const name = group.kind==='shark' ? group.breed ?? 'white' : group.kind, animals = poolOf(name), rate = looks[name][4];
    for (const m of group.members) {
      // A jellyfish squeezes in step with the area that stings, and needs only a number of its own.
      const jelly = name==='jellyfish';
      animals.add({x:m.x,y:-m.depth,z:m.z,yaw:m.yaw,pitch:m.pitch,phase:jelly ? m.beat : m.phase+time*rate,effort:jelly ? m.phase : 1});
    }
    animals.done();
  }
  return {draw, prepare() { Object.keys(looks).forEach(poolOf); }};
}
