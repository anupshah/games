import { declare, pool, sculpt } from '../sculpt.js';
import { combs, torches } from './after-dark.js';

// The bodies of the animals in after-dark.js. Each kind is one draw, and both face -Z.

// A flashlight fish: nearly black, with big eyes and a bean of light under each. The last number of a colour marks the light.
function lantern() {
  const s = sculpt(), dark = [.13,.16,.22], fin = [.17,.22,.32], line = [.34,.52,.70], bean = [1,1,1,0,1];
  s.body([[-.5,-.012,.018,.026],[-.475,-.004,.054,.078],[-.40,.004,.086,.128],[-.27,.010,.094,.155],[-.08,.008,.082,.142],[.10,.004,.052,.096],[.24,0,.025,.048],[.32,0,.015,.036]],14,(p,v)=>Math.abs(v)<.3 && p[2]>-.2 ? line : dark);
  const flat = (corners,joins=[0,1,2])=>s.patch(corners.map(([z,y])=>[0,y,z]),fin,joins);
  flat([[.29,.03],[.52,.19],[.41,.0]]);
  flat([[.29,-.03],[.41,0],[.52,-.19]]);
  flat([[-.20,.15],[-.12,.27],[.0,.24],[.03,.13]],[0,1,2,0,2,3]);
  flat([[.05,.11],[.11,.23],[.25,.14],[.24,.05]],[0,1,2,0,2,3]);
  flat([[.05,-.11],[.13,-.22],[.25,-.13],[.24,-.05]],[0,1,2,0,2,3]);
  for (const side of [-1,1]) {
    s.patch([[side*.085,-.02,-.21],[side*.17,-.08,-.05],[side*.12,.02,-.04]],fin,[0,1,2]);
    s.ball([side*.066,.052,-.385],[.026,.052,.052],[.50,.62,.70],12,6);
    s.ball([side*.076,.052,-.390],[.022,.034,.034],[.01,.01,.02],10,5);
    s.ball([side*.082,-.028,-.392],[.016,.024,.060],bean,12,6);
  }
  return s.geometry(.34);
}
const lamp = `
  colour = mix(lit(tint)+vec3(.02,.05,.08)*max(0.,norm.y),mix(vec3(.03,.05,.06),vec3(.72,1.55,1.60),mood.y),mood.x);
  glows = mix(.30,1.,mood.x);
`;
const wag = `
  mood = vec2(marks.y,effort);
  float along = clamp(p.z/.34+.5,0.,1.);
  p.x += .055*smoothstep(.2,1.,along)*sin(beat-4.6*along);
`;

// A comb jelly: a clear bag with two big soft lobes at the front, and eight rows of combs down it. One unit long.
function comb() {
  const s = sculpt(), rows = 15, sides = 40;
  const wide = t=>.255*Math.sin(Math.PI*Math.min(1,.06+.62*t**.72))+.02;
  s.loft([...Array.from({length:rows},(_,i)=>i/(rows-1)),...[.94,.72,.42]].map((t,i)=>Array.from({length:sides},(_,k)=>{
    const a = 2*Math.PI*k/sides, lobe = Math.cos(a)**2, inside = i>=rows, r = wide(t)*(inside ? .80 : 1)*(1-.10*lobe*t);
    // The lobes reach further forward than the rest, and the mouth is between them.
    return [r*Math.cos(a)*(1+.12*lobe*t),r*Math.sin(a)*.84,.5-t*(.70+.32*lobe)];
  })),()=>[.80,.94,1]);
  return s.geometry();
}
const combed = `
  float turn = atan(local.y/.84,local.x)*1.27324, row = floor(turn), wide = length(vec2(local.x,local.y/.84));
  float back = .5-local.z, away = abs(fract(turn)-.5)*.7854*wide, soft = max(fwidth(away),.002);
  float line = smoothstep(.017+soft,.010,away)*smoothstep(.02,.10,back)*smoothstep(.80,.62,back);
  float facing = abs(dot(normalize(norm),normalize(cameraPosition-world))), edge = pow(1.-facing,2.2);
  vec3 sea = blue(normalize(world-cameraPosition));
  colour = mix(sea*1.08+vec3(.015,.05,.06),vec3(.50,.80,.88),.10+.55*edge);
  // The combs split the light into colours that run along each row. The animal's own light is always blue-green.
  float hue = back*2.6-time*.42+row*.17;
  vec3 rainbow = .5+.5*cos(6.2832*(hue+vec3(0.,.33,.67)));
  float plates = mix(.78,.5+.5*sin(back*190.),smoothstep(.02,.006,fwidth(back)));
  colour = mix(colour,rainbow*1.25+.10,line*(.55+.45*plates)*.92);
  float run = fract(1.-mood.y)*1.5, wave = exp(-pow((back-run)*3.2,2.));
  colour += vec3(.12,.95,.86)*mood.y*(line*(.9+1.3*wave)+.16*edge+.05);
  glows = .86;
`;
const breathe = `
  mood = vec2(0.,effort);
  p.xy *= 1.+.05*sin(beat+p.z*5.);
  p.x *= 1.+.10*smoothstep(.1,-.5,p.z)*sin(beat*.7);
`;

export function darkBodies(scene,solid) {
  const make = (geometry,size,paint,sway,marked)=>{
    const p = pool(scene,solid,geometry,size,paint,sway);
    declare(p.mesh.material,(marked ? 'attribute vec2 marks;\n' : '')+'varying vec2 mood;','varying vec2 mood;');
    p.mesh.layers.set(1); // Too small to look for in the reflection.
    return p;
  };
  const fish = make(lantern(),torches.school*torches.most,lamp,wag,true), jellies = make(comb(),4*combs.group[1],combed,breathe);
  return ({schools,jellies:all},time)=>{
    for (const p of [fish,jellies]) p.clear();
    for (const {fish:some} of schools) for (const f of some) if (f.shown>.01) fish.add({x:f.x,y:-f.depth,z:f.z,yaw:f.yaw,pitch:-f.pitch,scale:f.long*f.shown,phase:f.beat,effort:f.light});
    for (const m of all) jellies.add({x:m.x,y:-m.depth,z:m.z,yaw:m.turn,pitch:m.pitch,roll:m.roll,scale:m.scale*m.shown,phase:time*1.1+m.own*9,effort:m.flash});
    for (const p of [fish,jellies]) p.done();
  };
}
