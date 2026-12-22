import { ease, mix, pool, sculpt } from './sculpt.js';

const dark = [.035,.05,.07], shine = [1.5,1.5,1.5];
// Pale below and dark above, as sea animals are, with a soft edge between.
const shaded = (back,side,belly,low=-.55,high=.35)=>(p,v)=>
  v<low ? belly : v<high ? mix(belly,side,ease(low,low+.35,v)) : mix(side,back,ease(high,high+.45,v));

function eyes(s,x,y,z,size) {
  for (const side of [-1,1]) {
    s.ball([side*x,y,z],[size*.55,size,size],dark);
    s.ball([side*(x+size*.42),y+size*.36,z-size*.3],[size*.26,size*.28,size*.28],shine,6,4);
  }
}

function shark() {
  const s = sculpt(), back = [.15,.24,.33], flank = [.30,.42,.51], belly = [.93,.94,.92];
  s.body([
    [-1.72,.02,.015,.012],[-1.66,.02,.085,.055],[-1.52,.015,.16,.105],[-1.3,.005,.225,.165],[-1.02,0,.275,.225],
    [-.7,0,.305,.275],[-.3,0,.315,.3],[.1,0,.295,.29],[.5,.01,.235,.24],[.85,.025,.155,.165],
    [1.12,.04,.095,.105],[1.32,.055,.06,.07],[1.48,.075,.035,.06]
  ],22,shaded(back,flank,belly,-.42,.15));
  const top = mix(back,dark,.12);
  s.fin([0,.22,-.2],[0,.80,.22],.66,.10,.035,top,.10);
  s.fin([0,.12,.86],[0,.30,1.02],.24,.06,.018,top,.03,3);
  s.fin([0,-.12,.92],[0,-.27,1.07],.2,.05,.016,flank,.03,3);
  s.fin([0,.07,1.38],[0,.80,1.86],.36,.09,.028,top,.10);
  s.fin([0,.05,1.40],[0,-.42,1.62],.32,.08,.026,back,.06);
  for (const side of [-1,1]) {
    s.fin([side*.2,-.1,-.66],[side*1.02,-.30,-.16],.5,.09,.035,(p,v)=>v*side>0 ? back : belly,.16);
    s.fin([side*.1,-.17,.52],[side*.3,-.28,.74],.24,.05,.018,flank,.04,3);
  }
  eyes(s,.205,.045,-1.32,.032);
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
  ],30,(p,v)=>p[2]<.6 ? shaded(back,flank,belly,-.42,.0)(p,v) : shaded(back,flank,mix(belly,flank,ease(.6,3.4,p[2])),-.7,-.1)(p,v));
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
  s.tube(profile.map(([r,y])=>[[0,y,0],[Math.max(.01,r),0,0],[0,0,Math.max(.01,r)]]),32,(p,v,t)=>{
    const a = Math.atan2(p[2],p[0]), petal = ease(.55,1,Math.cos(a*8))*ease(.05,.25,t)*ease(.62,.4,t);
    return mix(mix(violet,rim,ease(.38,.62,t)),pale,petal*.55).map(n=>n*(t>.7 ? .62 : 1));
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
    s.tube(Array.from({length:13},(_,k)=>{
      const t = k/12, w = .023*(1-.62*t), near = r*(1-.48*t);
      return [[near*Math.cos(a),-.2-long*t,near*Math.sin(a)],[w,0,0],[0,0,w]];
    }),4,(p,v,t)=>mix(pink,[1,.93,.98],Math.abs(Math.sin(t*14+i))*.7));
  }
  return s.geometry();
}

const skin = `
  float mottle = texture2D(ripple,local.xz*.21+local.y*.11).b;
  vec3 hide = tint*(.90+.20*mottle);
`;
const looks = {
  shark:[shark,skin+`
    // Five soft gill lines ahead of the fin.
    float gill = abs(fract((local.z+.98)*15.)-.5);
    float gills = step(-.98,local.z)*step(local.z,-.65)*step(-.13,local.y)*step(local.y,.11)*step(.2,abs(local.x));
    hide *= 1.-.32*gills*smoothstep(.22,.06,gill);
    float mouth = abs(local.y+.075+.42*(local.z+1.5));
    hide *= 1.-.45*smoothstep(.014,.004,mouth)*step(local.z,-1.36)*step(-1.6,local.z);
    colour = lit(hide);
  `,`p.x += .19*smoothstep(-.6,1.8,p.z)*smoothstep(-1.9,1.8,p.z)*sin(beat-1.7*p.z)*effort - .025*sin(beat)*(1.-smoothstep(-1.7,-.6,p.z));`,1,4.2],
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
  `,`
    float squeeze = .5+.5*sin(beat);
    float down = max(0.,-p.y-.2);
    p.xz *= 1.-.17*squeeze*smoothstep(.62,-.1,p.y);
    p.y += .07*squeeze*smoothstep(-.4,.5,p.y);
    p.x += .10*down*sin(beat*.5-1.5*down+position.z*2.);
    p.z += .10*down*cos(beat*.5-1.3*down+position.x*2.);
    p.y += .05*down*squeeze;
  `,3,1.7]
};

// Each kind has a small pool and is drawn only while one is about. Building one
// takes a moment, so a real dive calls prepare() before it starts.
export function creatures(scene,solid) {
  const pools = new Map();
  function poolOf(kind) {
    const [shape,paint,sway,size] = looks[kind];
    if (!pools.has(kind)) pools.set(kind,pool(scene,solid,shape(),size,paint,sway));
    return pools.get(kind);
  }
  function draw(group,swim,time) {
    for (const animals of pools.values()) animals.clear();
    if (!group) return;
    const animals = poolOf(group.kind), rate = looks[group.kind][4];
    for (const m of group.members) {
      animals.add({x:m.x,y:-m.depth,z:m.z,yaw:m.yaw,pitch:m.pitch,phase:m.phase+time*rate,
        roll:group.kind==='jellyfish' ? .09*Math.sin(time*.5+m.phase) : 0});
    }
    animals.done();
  }
  return {draw, prepare() { Object.keys(looks).forEach(poolOf); }};
}
