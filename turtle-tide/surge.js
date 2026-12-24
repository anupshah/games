import { smooth } from './sand.js';

// The water near the beach moves back and forth in one gentle rhythm, and everything in it moves too. This is the only
// place that works it out. Anything new that sways should ask `flow` or, in a shader, `surge`. Distances are in metres
// and times in seconds.
export const surge = {
  // Two waves run in towards the beach. The first sets the rhythm, and the small second one keeps it from looking like a
  // machine. `way` is where each goes, east and south. `far` is how far the water moves each way from its middle, `long`
  // is from one crest to the next, `every` is how often one comes, and `high` is how far it lifts the surface.
  waves:[
    {way:[.34,.94], far:.80, long:48, every:7, high:.2},
    {way:[-.5,.87], far:.20, long:31, every:4.9, high:.06}
  ],
  out:[24,56], // It fades away between these distances from the beach. Dangerous animals come no nearer than 52,
  deep:[4,16], // and between these depths.
  much:1, // How much of it there is now, from 0 to 1.
  calm:.125, // The same with reduced motion.
  camera:.22, // How much of the turtle's sway the camera follows. More of it hides the sway, and is harder on the stomach. It has none with reduced motion.
  // How much of it each of these follows. Fish that hide or feed keep close to their coral.
  follows:{cloud:1, school:1, chase:.8, stay:.6, graze:.35, dart:.35, ray:.5},
  gives:{soft:1.2, fan:.9, seahorse:.6}, // How far each plant or soft coral bends.
  sand:.85 // How far the loose sand slides, as a share of how far the water moves.
};
export const furthest = surge.waves.reduce((sum,{far})=>sum+far,0);

const turn = 2*Math.PI;
const runs = surge.waves.map(({way:[east,south],far,long,every,high})=>{
  const size = Math.hypot(east,south), x = east/size, z = south/size;
  return {kx:turn/long*x, kz:turn/long*z, rate:turn/every, x:far*x, z:far*z, high};
});

// How far on each wave is. It never gets large, because a phone's graphics card is less exact with large numbers.
let last, phases;
function phasesAt(time) {
  if (time!==last) {
    last = time;
    phases = runs.map(({rate})=>-(rate*time)%turn);
  }
  return phases;
}
const nearShore = z=>smooth(surge.out[1],surge.out[0],-z);
// How strong it is at a place, from 0 to 1.
export const strength = (z,depth)=>surge.much*nearShore(z)*smooth(surge.deep[1],surge.deep[0],depth);

// How far the water at a place has moved from its middle, east and south, and how fast it's going.
export const flow = (x,z,depth,time)=>wave(x,z,time,strength(z,depth));
// The same wave without its fading, for what grows in the kelp forest, which is further out than the wave reaches.
export function wave(x,z,time,much=surge.much) {
  const found = {x:0,z:0,vx:0,vz:0};
  if (!much) return found;
  phasesAt(time).forEach((phase,i)=>{
    const run = runs[i], a = run.kx*x+run.kz*z+phase, moved = much*Math.sin(a), going = -much*run.rate*Math.cos(a);
    found.x += run.x*moved;
    found.z += run.z*moved;
    found.vx += run.x*going;
    found.vz += run.z*going;
  });
  return found;
}
// Where something that floats is by now, given its middle.
export function afloat(p,time,much=1) {
  const {x,z} = flow(p.x,p.z,p.depth,time);
  return {...p,x:p.x+much*x,z:p.z+much*z};
}
// How far these broad waves lift the surface. The water goes in towards the beach under a crest, and back out under a trough.
export function raise(x,z,time) {
  const much = surge.much*nearShore(z);
  return much && phasesAt(time).reduce((sum,phase,i)=>sum-much*runs[i].high*Math.cos(runs[i].kx*x+runs[i].kz*z+phase),0);
}

// The same for the graphics card. `numbers` works out everything that changes, once a frame, and the shader only adds it up.
export function numbers(time) {
  const now = phasesAt(time);
  return {
    surgeRun:runs.flatMap(({kx,kz})=>[kx,kz]),
    surgePush:runs.flatMap(({x,z})=>[x,z]),
    surgeNow:[...now,surge.much,0],
    surgeHigh:runs.map(({high})=>high)
  };
}
const number = n=>Number.isInteger(n) ? n+'.' : String(n);
const fading = ([from,to],at)=>`(1.-smoothstep(${number(from)},${number(to)},${at}))`;
export const surgeShader = `
  uniform vec4 surgeRun, surgePush, surgeNow;
  uniform vec2 surgeHigh;
  float surgeStrength(vec3 at) { return surgeNow.z*${fading(surge.out,'-at.z')}*${fading(surge.deep,'-at.y')}; }
  // How far the water at a place in the world has moved, east and south, if it's this strong there.
  vec2 surgeWave(vec3 at, float much) {
    float a = sin(surgeRun.x*at.x+surgeRun.y*at.z+surgeNow.x), b = sin(surgeRun.z*at.x+surgeRun.w*at.z+surgeNow.y);
    return vec2(much*(surgePush.x*a+surgePush.z*b),much*(surgePush.y*a+surgePush.w*b));
  }
  vec2 surge(vec3 at) { return surgeWave(at,surgeStrength(at)); }
  // How far a point on a plant moves, in the world, if it's this high above the root. The root stays where it is.
  vec3 surgeBend(vec3 root,float high,float gives) {
    vec2 push = surge(root)*gives*high/(high+.35);
    return vec3(push.x*high,-.5*dot(push,push)*high,push.y*high);
  }
`;
// For the points of the surface. `gradient` is its slope.
export const liftShader = surge.waves.map((_,i)=>{
  const [k,high,now] = [['surgeRun.xy','surgeHigh.x','surgeNow.x'],['surgeRun.zw','surgeHigh.y','surgeNow.y']][i];
  return `
  {
    float much = ${high}*surgeNow.z*${fading(surge.out,'-world.z')}, phase = dot(${k},world.xz)+${now};
    world.y -= much*cos(phase);
    gradient += much*${k}*sin(phase);
  }`;
}).join('');
