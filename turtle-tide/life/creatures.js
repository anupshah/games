import * as THREE from 'three';
import { bottlenose } from './bottlenose.js';
import { sway as rippling } from './dolphin.js';
import { animals } from './encounters.js';
import { dotting, mottled, rowing, spotted, sunfish, swinging, trevally, whaleShark } from './gentle-bodies.js';
import { leapt } from './curious-bodies.js';
import { eye, humpback } from './humpback.js';
import { sway } from './jellyfish.js';
import { gulp, most as crowded } from './jelly-wall.js';
import { flap, moonJelly, pale } from './moon-jelly.js';
import { most } from './pod.js';
import { smooth } from '../sea/sand.js';
import { declare, mix, pool, sculpt } from '../sculpt.js';
import { jaws, nurseShark, nursing, reefShark, tigerShark, whiteShark } from './sharks.js';
import { clearing, raise, rate, sway as fluking } from './whale.js';

// `light` is for one that's too far off for its details to show.
function jellyfish(light=false) {
  const s = sculpt(), violet = [.50,.25,.86], rim = [.94,.66,1.0], pale = [1.0,.80,.96], pink = [1.0,.50,.80];
  // Down the outside of the bell, round the frill and up inside it.
  const profile = [[.0,.62],[.2,.61],[.42,.55],[.63,.43],[.79,.26],[.89,.05],[.94,-.16],[.93,-.28],[.84,-.27],[.76,-.12],[.55,.10],[.2,.2]];
  // Twice as many rings, on a smooth line through those.
  const rings = light ? profile : profile.flatMap((p,i)=>{
    const [a,b,c] = [profile[Math.max(0,i-1)],profile[i+1],profile[Math.min(profile.length-1,i+2)]];
    return b ? [p,p.map((n,k)=>(9*(n+b[k])-a[k]-c[k])/16)] : [p];
  });
  s.tube(rings.map(([r,y])=>[[0,y,0],[Math.max(.01,r),0,0],[0,0,Math.max(.01,r)]]),light ? 14 : 32,(p,v,t)=>{
    const a = Math.atan2(p[2],p[0]), petal = smooth(.55,1,Math.cos(a*8))*smooth(.05,.25,t)*smooth(.62,.4,t);
    return mix(mix(violet,rim,smooth(.38,.62,t)),pale,petal*.55).map(n=>n*(t>.7 ? .62 : 1));
  });
  // Four ruffled arms under the bell.
  for (let i=0; i<4; i++) {
    const a = i*Math.PI/2+.4, x = .17*Math.cos(a), z = .17*Math.sin(a);
    const parts = light ? 6 : 14;
    s.tube(Array.from({length:parts+1},(_,k)=>{
      const t = k/parts, w = (.13-.09*t)*(1+.42*Math.sin(t*33.6+i)), r = 1+.5*t;
      return [[x*r,.12-1.95*t,z*r],[w*Math.sin(a),0,-w*Math.cos(a)],[.035*Math.cos(a),.02,.035*Math.sin(a)]];
    }),light ? 4 : 6,(p,v,t)=>mix(pale,pink,t*.7));
  }
  for (let i=0; i<16; i++) {
    const a = i*Math.PI/8+.12*(i%3), r = i%2 ? .84 : .66, long = 2.35+.85*Math.abs(Math.sin(i*2.3));
    const parts = light ? 7 : 22;
    s.tube(Array.from({length:parts+1},(_,k)=>{
      const t = k/parts, w = .026*(1-.6*t), near = r*(1-.48*t);
      return [[near*Math.cos(a),-.2-long*t,near*Math.sin(a)],[w,0,0],[0,0,w]];
    }),light ? 3 : 4,(p,v,t)=>mix(pink,[1,.80,.95],Math.abs(Math.sin(t*14+i))*.6));
  }
  return s.geometry();
}

const skin = `
  float mottle = texture2D(ripple,local.xz*.21+local.y*.11).b;
  vec3 hide = tint*(.90+.20*mottle);
`;
// Turns a shark's jaw about its hinge. `effort` is how near it is, from 0 to 1, and the jaw
// opens wider as it comes. From there up to `biting` it's going for the turtle, and opens all the way.
// As in a real bite, the snout goes up ahead of the jaw. That also keeps the mouth from curving like a smile while it's only a little open.
// What goes up with the snout has less than 0 in place of its share of the jaw's turn. The gums and top teeth, which push out of the lip,
// have more than 1 in place of `own`. `size` is how big the shark is next to the one that `jaws` is for.
const biting = 5;
const gape = ({hinge:[y,z],open:[less,more,most=more],lift=0,gums:[down,out]=[0,0]},size=1)=>`
  float bite = clamp((effort-1.)/${(biting-1).toFixed(1)},0.,1.);
  float turned = max(marks.x,0.)*(mix(${less.toFixed(3)},${more.toFixed(3)},min(effort,1.))+${(most-more).toFixed(3)}*bite)+min(marks.x,0.)*${lift.toFixed(3)}*mix(.35*min(effort,1.),1.,1.-(1.-bite)*(1.-bite)*(1.-bite));
  p.yz -= max(marks.y-1.,0.)*bite*vec2(${down.toFixed(3)},${out.toFixed(3)});
  vec2 jaw = p.yz-vec2(${(y*size).toFixed(3)},${(z*size).toFixed(3)});
  p.yz += vec2(jaw.x*(cos(turned)-1.)+jaw.y*sin(turned),jaw.y*(cos(turned)-1.)-jaw.x*sin(turned));
  own = min(marks.y,1.);
`;
// Its gums and teeth keep their own colours, and are bright enough to make out in the shade under its head.
const bared = `
  if (own>.5) hide = tint;
  colour = own>.5 ? mix(lit(hide),hide,.55) : lit(hide);
`;
// A great white holds the front of its body stiff and swings its tail, and further from side to side as it goes for the turtle. More of a tiger shark bends.
const stiff = gape(jaws.white)+`p.x += (.40+.42*bite)*smoothstep(.1-.7*bite,2.7,p.z)*sin(beat-1.*p.z) - (.02+.10*bite)*sin(beat)*(1.-smoothstep(-2.4,-.8,p.z));`;
const loose = gape(jaws.tiger)+`p.x += .36*smoothstep(-.3,2.9,p.z)*sin(beat-1.2*p.z) - .04*sin(beat)*(1.-smoothstep(-2.2,-.6,p.z));`;
const looks = {
  white:[whiteShark,skin+`
    // White below a sharp line, which wanders along the side.
    float line = -.13+.045*sin(local.z*2.6+.6)+.022*sin(local.z*7.3)+.012*sin(local.z*17.)+.10*smoothstep(-1.5,-2.2,local.z);
    float trunk = step(abs(local.x),.615)*step(local.z,1.75);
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
    // Soft, narrow stripes down the back and sides, broken up like a real one's. They're faint at the front and stop at the fins.
    float side = smoothstep(-.17,.03,local.y);
    float above = step(.44,abs(local.x))*smoothstep(0.,.25,normalize(norm).y); // The tops of its front fins are dark too.
    hide = mix(vec3(.97,.95,.84),hide,max(above,smoothstep(-.17,-.10,local.y+.05*step(.44,abs(local.x))+.022*sin(local.z*7.)+.014*sin(local.z*19.))));
    float bar = sin(local.z*21.+.5*sin(local.y*9.)+.6*sin(local.z*5.)), broken = texture2D(ripple,vec2(local.z*.55,local.y*.8+local.x*.2)).b;
    float fin = step(abs(local.x),.07)*smoothstep(.75,.95,abs(normalize(norm).x))*step(local.z,1.6);
    float strong = mix(.14,.40,smoothstep(-1.2,.2,local.z))*smoothstep(2.3,1.5,local.z)*mix(.55,1.,smoothstep(.3,.6,broken));
    hide = mix(hide,vec3(.10,.10,.09),strong*smoothstep(-.15,.75,bar)*side*step(-1.5,local.z)*step(abs(local.x),.46)*(1.-fin));
    float gill = abs(fract((local.z+1.24)*11.)-.5);
    float gills = step(-1.24,local.z)*step(local.z,-.8)*step(-.2,local.y)*step(local.y,.08)*step(.2,abs(local.x));
    hide *= 1.-.4*gills*smoothstep(.2,.05,gill);
  `+bared,loose,1,3.1],
  dolphin:[bottlenose,skin+`
    if (own<.5) {
      vec2 side = local.zy;
      float flank = step(.02,abs(local.x));
      // The line of its mouth turns up at the corner, like a smile.
      float smile = -.086-.012*smoothstep(-1.22,-1.08,side.x)+.036*smoothstep(-1.05,-.90,side.x);
      hide *= 1.-.62*smoothstep(.0065,.0015,abs(side.y-smile))*step(side.x,-.898);
      // Darker round the eye, with a faint stripe from there to the flipper.
      float eye = length((side-vec2(-.86,-.036))*vec2(1.,1.5));
      hide *= 1.-.34*smoothstep(.060,.026,eye)*flank;
      float stripe = abs(side.y+.052+.24*(side.x+.80));
      hide *= 1.-.16*smoothstep(.022,.006,stripe)*smoothstep(-.80,-.77,side.x)*smoothstep(-.52,-.60,side.x)*flank;
      // The crease between its beak and its forehead.
      hide *= 1.-.22*smoothstep(.020,.0,abs(side.x+1.068-.16*abs(local.x)))*smoothstep(-.03,.0,side.y);
      float hole = length(vec2(local.x,(local.z+.82)*1.5+3.*local.x*local.x));
      hide *= 1.-.75*smoothstep(.030,.018,hole)*step(.12,side.y);
      // Fine pale scratches from other dolphins' teeth, which are different on each one.
      float rake = abs(fract(side.y*13.+side.x*2.6+self*7.+.3*sin(side.x*6.+self*20.))-.5);
      float where = smoothstep(.60,.74,texture2D(ripple,side*.42+self).b);
      hide += .11*smoothstep(.07,.0,rake)*where*flank*step(-.12,side.y)*step(-.7,side.x)*step(fin,0.);
    } else hide = tint;
    colour = lit(hide);
    // Wet skin catches the light along its back.
    colour += (1.-own)*.13*exp(min(0.,world.y)*.1)*pow(max(0.,dot(normalize(norm),normalize(normalize(sun)+normalize(cameraPosition-world)))),22.);
    // The mirror under the surface only shows what's in the water.
    if (reflecting && world.y>.05) discard;
  `,'self = fract(float(gl_InstanceID)*.618);'+rippling,most+2,7], // Room for the pair riding the twisty current as a pod leaves.
  whale:[humpback,skin+`
    if (raised && (jumping<.5 || world.y<-.18)) discard;
    if (jumping>.5 && (reflecting || (!raised && world.y>.18))) discard;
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
    if (raised) {
      // Let the dark back stand out against the sky. Thin streams catch the sun as they run down its sides.
      vec2 wet = vec2(world.x+world.z,world.y+time*4.);
      float run = texture2D(ripple,wet*vec2(.47,.055)).b;
      colour = sunlit(hide)*.87+vec3(.34,.49,.53)*smoothstep(.71,.86,run);
    } else {
      colour = lit(hide);
      // Out of the water it's wet skin in full sun, with the ripples between it and the eye glinting across it.
      float over = smoothstep(.2,1.,world.y);
      colour = mix(colour,hide*mix(1.5,1.9,over)+mix(.05,.12,over),mix(.45*smoothstep(-.1,.4,world.y),.85,over));
      colour = mix(colour,vec3(.80,.97,1.),.55*over*smoothstep(.60,.80,texture2D(ripple,vec2(world.x+world.z,1.6*world.y)*.10+time*vec2(.03,-.05)).b));
      if (reflecting && world.y>.05) discard;
    }
  `,`
    jumping = gl_InstanceID==jumper ? 1. : 0.;
    shown = effort;
    around = marks.x;
    own = min(1.,marks.y);
    side_of = sign(p.x);
    inside = vec2(0.);
    vec3 facing = normal;
    if (gl_InstanceID==noticed) {
      float part = marks.y;
      if (part==5. || part==6.) inside = vec2(smoothstep(.02,.45,face.z),part-5.);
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
      if (part==7.) {`+raise+`}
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
    glows = .92;
  `,'self = effort;'+sway,3,1.7]
};

// The harmless animals that come and go in the blue, and the ones that are only ever seen from far
// off. `clearing` is how much of the usual haze there is in front of them, and `effort` is how much
// of one can be seen. The reef shark and the far-off ones have their colours on their corners, so
// they can all share one shader.
const plain = `colour = lit(tint*(.92+.16*texture2D(ripple,local.xz*.21+local.y*.11).b));`;
// How far it swings sideways, and where along the body the swing starts and is at its widest.
const stroking = `shown = effort; p.x += stroke.x*smoothstep(stroke.y,stroke.z,p.z)*sin(beat-lag*p.z);`;
const faint = {
  reef:{shape:reefShark, clearing:.36, stroke:[.155,-.35,.95], lag:3.6},
  white:{shape:()=>whiteShark(false), clearing:.25, stroke:[.40,.1,2.7], lag:1, rate:2.6},
  tiger:{shape:()=>tigerShark(false), clearing:.25, stroke:[.36,-.3,2.9], lag:1.2, rate:2.4},
  // These have marks and paint of their own, except the striped fish round a whale shark. There's only ever one of each, and its `act` is
  // something else that it does: how hard it swims, or how wide its mouth is.
  nurse:{shape:nurseShark, clearing:.36, paint:nursing, names:'own',
    sway:gape(jaws.nurse,2.9/5.4).replaceAll('effort','0.')+'shown = effort; p.x += act*.30*smoothstep(-.6,1.6,p.z)*sin(beat-2.1*p.z);'},
  whaleshark:{shape:whaleShark, clearing:.27, paint:spotted, names:'around, part', sway:swinging, extra:dotting},
  trevally:{shape:trevally, clearing:.27, many:9, stroke:[.05,-.1,.24], lag:9},
  sunfish:{shape:sunfish, clearing:.34, paint:mottled, names:'own', sway:rowing, reflects:true}
};

const lost = [56,44]; // A whale crossing the turtle's way comes out of the haze, and goes, between these distances.
const wide = [17,6]; // A shark's mouth opens from its cruising width to its widest between these distances.

// Each kind has a small pool and is drawn only while one is about. Building one
// takes a moment, so a real dive calls prepare() before it starts.
export function creatures(scene,solid,above=scene) {
  const pools = new Map(), calm = {value:false};
  // It has to be exactly the same all over one jellyfish, or its light breaks up into specks.
  function lights(material) {
    material.uniforms.calm = calm;
    declare(material,'flat varying float self;','flat varying float self; uniform bool calm;');
  }
  function poolOf(name) {
    const [shape,paint,sway,size] = looks[name];
    if (!pools.has(name)) {
      const made = pool(name==='whale' ? above : scene,solid,shape(),size,paint,sway), {material} = made.mesh;
      if (animals[name in animals ? name : 'shark'].danger) material.defines.DANGER = 1;
      if (name==='whale') {
        material.defines.WHALE = 1;
        material.defines.RISES = 1;
        material.uniforms.jumper = {value:-1};
        material.uniforms.clearing = {value:clearing};
        material.uniforms.noticed = {value:-1};
        material.uniforms.face = {value:[0,0,0]};
        material.uniforms.flip = {value:[0,0]};
        // Light a lifted flipper from the way it's turned.
        material.vertexShader = material.vertexShader.replace('normal/vec3(','facing/vec3(');
        const parts = 'varying float shown, own, around, side_of; varying vec2 inside; flat varying float jumping;';
        // Only the leaping whale goes in the picture above the water. Keep the other whales as they were.
        const last = 'gl_Position = projectionMatrix*viewMatrix*vec4(world,1.);';
        // Water makes whatever is above it look taller, and its ripples bend it. That also shows where the surface is.
        const bent = `float over = smoothstep(.3,2.6,world.y);
          world.y += .14*max(0.,world.y-.3);
          world.xz += over*vec2(.13*sin(time*3.1+1.9*world.y+.7*world.z),.13*sin(time*2.6+2.3*world.y+.6*world.x));
          `;
        material.vertexShader = material.vertexShader.replace(last,'if (jumping<.5) {'+bent+'}'+last+'if (jumping<.5) {'+leapt+'}');
        declare(material,'attribute vec2 marks; uniform int noticed, jumper; uniform vec3 face; uniform vec2 flip;'+parts,parts+'uniform float clearing;');
      }
      if (name in jaws) declare(material,'attribute vec2 marks; varying float own;','varying float own;');
      if (name==='jellyfish') lights(material);
      if (name==='dolphin') {
        const parts = 'varying float fin, own; flat varying float self;';
        declare(material,'attribute vec2 marks; attribute vec4 moves;'+parts,parts);
        made.moves = new THREE.InstancedBufferAttribute(new Float32Array(4*size),4);
        made.mesh.geometry.setAttribute('moves',made.moves);
      }
      pools.set(name,made);
    }
    return pools.get(name);
  }
  function faintOf(name) {
    const {shape,clearing,stroke,lag,paint=plain,sway=stroking,names,extra='',reflects,many=1} = faint[name], key = 'faint/'+name;
    if (!pools.has(key)) {
      const made = pool(scene,solid,shape(),many,paint,sway,false), {material} = made.mesh;
      material.defines.FAINT = 1;
      Object.assign(material.uniforms,{clearing:{value:clearing}},names ? {act:{value:0},towards:{value:0}} : {stroke:{value:stroke},lag:{value:lag}});
      const parts = 'varying float shown'+(names ? ', '+names : '')+';';
      declare(material,parts+(names ? 'attribute vec2 marks; uniform float act, towards;' : ' uniform vec3 stroke; uniform float lag;'),parts+' uniform float clearing;'+extra);
      if (!reflects) made.mesh.layers.set(1); // Too far off, or too deep, to look for in the reflection.
      pools.set(key,made);
    }
    return pools.get(key);
  }
  // The ones that main.js keeps apart from the encounters: `reef`, a shark from faraway.js, or one
  // from harmless.js. Each member has a `clear` from 0 to 1. The harmless ones count their own `beat`.
  function show(name,members,time) {
    if (!members.length && !pools.has('faint/'+name)) return;
    const animals = faintOf(name);
    animals.clear();
    for (const m of members) if (m.clear!==0) {
      if (faint[name].names) {
        const {act,towards} = animals.mesh.material.uniforms;
        [act.value,towards.value] = [m.act,m.towards ?? 0];
      }
      animals.add({x:m.x,y:-m.depth,z:m.z,yaw:m.yaw,pitch:m.pitch,roll:m.roll,phase:m.phase+(m.beat ?? time*faint[name].rate),effort:m.clear,scale:m.scale});
    }
    animals.done();
  }
  // The wall from jelly-wall.js: the stinging ones close to the camera, the rest of them, and the pale ones.
  const wall = {
    near:[jellyfish,looks.jellyfish[1],looks.jellyfish[2],14],
    // Its colours are lifted from far off, or the haze would leave only a dark outline.
    far:[()=>jellyfish(true),looks.jellyfish[1]+'colour *= 1.+mix(1.1,.35,night)*smoothstep(16.,44.,distance(world,cameraPosition));',looks.jellyfish[2],crowded.stinging],
    pale:[moonJelly,pale,flap,crowded.tasty]
  };
  function wallOf(name) {
    const key = 'wall/'+name;
    if (!pools.has(key)) {
      const [shape,paint,sway,size] = wall[name], made = pool(scene,solid,shape(),size,paint,sway), {material} = made.mesh;
      material.defines.DANGER = 1; // The pale ones too, so that all of it comes out of the haze together.
      if (name!=='pale') lights(material);
      made.mesh.layers.set(1); // There are too many to draw again for the reflection.
      pools.set(key,made);
    }
    return pools.get(key);
  }
  const detail = 13; // Further off than this from the camera, nobody can tell which of the two shapes it is.
  function crowd({stinging,tasty},camera,still) {
    if (!stinging.length && !tasty.length && !pools.has('wall/pale')) return;
    const [near,far,food] = ['near','far','pale'].map(wallOf), {position:eye,rotation} = camera;
    const sin = Math.sin(rotation.y), cos = Math.cos(rotation.y);
    for (const each of [near,far,food]) each.clear();
    calm.value = still;
    // How far off one is, or less than 0 for one that's behind the camera.
    const off = m=>{ const dx = m.x-eye.x, dz = m.z-eye.z; return -dx*sin-dz*cos<-3 ? -1 : Math.hypot(dx,dz,m.depth+eye.y); };
    for (const m of stinging) {
      const away = off(m);
      if (away>=0) (away<detail && near.mesh.count<wall.near[3] ? near : far).add({x:m.x,y:-m.depth,z:m.z,yaw:m.yaw,scale:m.scale,phase:m.beat,effort:m.phase});
    }
    for (const m of tasty) if (off(m)>=0) food.add({x:m.x,y:-m.depth,z:m.z,yaw:m.yaw,pitch:m.pitch,roll:m.roll,phase:m.beat,scale:m.scale*(1-.6*Math.min(1,m.eaten/gulp))});
    for (const each of [near,far,food]) each.done();
  }
  // A dolphin in a pod has a `beat` of its own. One that's only crossing beats at a steady rate.
  function dolphins(members,time) {
    const found = poolOf('dolphin');
    for (const m of members) {
      const {x,z,depth,yaw,pitch,roll,scale,effort,curve=0,arch=0,flipper=0,wag=0} = m;
      found.moves.setXYZW(found.mesh.count,curve,arch,flipper,wag);
      found.add({x,y:-depth,z,yaw,pitch,roll,scale,effort,phase:m.beat ?? m.phase+time*looks.dolphin[4]});
    }
    found.moves.needsUpdate = true;
    found.done();
  }
  // `still` is for reduced motion. `whales` are the ones from faraway.js, and `pod` from pod.js.
  function draw(group,time,still,whales=[],pod=[]) {
    for (const name of Object.keys(looks)) pools.get(name)?.clear();
    const whale = pools.get('whale');
    if (whale) {
      const {noticed,jumper} = whale.mesh.material.uniforms;
      noticed.value = jumper.value = -1;
    }
    // The next whale to be added is the one that's looking at the turtle, if `m` is.
    const notice = ({mesh},m)=>{
      if (!m.face) return;
      const {turn,blink,gape,wave=0,wag=0} = m.face, amount = still ? .45 : 1, {uniforms} = mesh.material;
      uniforms.noticed.value = mesh.count;
      uniforms.face.value = [turn*amount,blink*amount,gape*amount];
      uniforms.flip.value = [wave,wag];
    };
    if (whales.length) {
      const found = poolOf('whale');
      for (const m of whales) if (m.clear) {
        if (m.breach) found.mesh.material.uniforms.jumper.value = found.mesh.count;
        notice(found,m);
        found.add({x:m.x,y:-m.depth,z:m.z,yaw:m.yaw,pitch:m.pitch,roll:m.roll,phase:m.beat,effort:m.clear,scale:m.scale});
      }
      found.done();
    }
    if (pod.length || group?.kind==='dolphin') dolphins([...pod,...group?.kind==='dolphin' ? group.members : []],time);
    if (!group || group.kind==='dolphin') return;
    calm.value = still;
    const name = group.kind==='shark' ? group.breed ?? 'white' : group.kind, animals = poolOf(name), rate = looks[name][4];
    for (const m of group.members) {
      // A jellyfish squeezes in step with the area that stings, and needs only a number of its
      // own. A whale's tail keeps in step with the part of it that nudges.
      const jelly = name==='jellyfish';
      if (name==='whale') notice(animals,m);
      animals.add({x:m.x,y:-m.depth,z:m.z,yaw:m.yaw,pitch:m.pitch,roll:m.roll,phase:m.beat ?? m.phase+time*rate,
        effort:jelly ? m.phase : name==='whale' ? smooth(...lost,m.distance) : name in jaws ? mix([smooth(...wide,m.distance)],[biting],m.bite ?? 0)[0] : 1});
    }
    animals.done();
  }
  return {draw, show, crowd, prepare() { Object.keys(looks).forEach(poolOf); Object.keys(faint).forEach(faintOf); Object.keys(wall).forEach(wallOf); }};
}
