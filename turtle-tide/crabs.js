import { onBank } from './areas.js';
import { reefShape } from './coral-reef.js';
import { chance } from './outcrops.js';
import { garden, headland, reefsInSight, terrace } from './reef-places.js';
import { pick } from './reef-fish.js';
import { sandHeight, smooth } from './sand.js';
import { mix, sculpt } from './sculpt.js';

// A crab scuttles sideways in short runs, with a rest after each. It lifts its claws
// and keeps still when the turtle is close. Distances are in metres.
export const scuttle = {
  every:3.4, // Seconds from one run to the next,
  runs:.24, // and the share of that it's moving.
  far:[.9,.35], // How far it goes each way, on sand and on coral.
  wary:[5,2.6] // It starts to lift its claws this close, and has them up by the second.
};

export function crab() {
  const s = sculpt(), shell = [.92,.16,.20], pale = [1.0,.62,.55], dark = [.05,.04,.08];
  s.ball([0,.11,0],[.19,.075,.135],(p,v)=>v<-.2 ? pale : mix(shell,[.62,.08,.30],.5+.5*Math.sin(p[0]*40)*Math.sin(p[2]*46)),12,7);
  for (const side of [-1,1]) {
    s.tube([[[side*.055,.15,-.11],[.012,0,0],[0,0,.012]],[[side*.065,.235,-.13],[.012,0,0],[0,0,.012]]],5,shell);
    s.ball([side*.066,.25,-.132],[.026,.028,.026],dark,6,4);
    // Four walking legs, each up to a knee and down to a point.
    for (let i=0; i<4; i++) {
      const z = -.07+.06*i, out = .02*(i-1.5);
      s.tube([[side*.15,.10,z],[side*.265,.17,z+out],[side*.36,.01,z+2.2*out]].map(([x,y,z],k)=>[[x,y,z],[0,.018-.005*k,0],[0,0,.018-.005*k]]),4,k=>k[1]<.05 ? pale : shell);
    }
    // A claw at the end of a bent arm.
    s.tube([[[side*.13,.11,-.10],[.024,0,0],[0,.024,0]],[[side*.25,.12,-.18],[.024,0,0],[0,.024,0]],[[side*.21,.13,-.27],[.03,0,0],[0,.03,0]]],5,shell);
    s.ball([side*.19,.135,-.31],[.055,.05,.075],pale,7,5);
    s.ball([side*.155,.14,-.385],[.02,.026,.05],shell,5,4);
    s.ball([side*.215,.14,-.385],[.02,.026,.045],shell,5,4);
  }
  return s.geometry();
}
export const sway = `
  float leg = smoothstep(.17,.3,abs(p.x))*step(-.16,p.z), row = floor((p.z+.12)/.06);
  p.y += leg*max(0.,sin(beat+row*3.1416+(p.x>0. ? 1.5 : 0.)))*.055;
  p.z += leg*.03*cos(beat+row*3.1416);
  // Claws go up when it's wary.
  float claw = smoothstep(-.12,-.2,p.z);
  p.y += claw*effort*(.05+.75*max(0.,-p.z-.14));
`;

// Where a reef's crabs are: one on the sand in front and one on a big round coral.
function homesOf(place) {
  const {k,id,yaw} = place;
  if (![headland,terrace,garden].includes(k)) return [];
  const {colonies,kind:{box:[left,back,right,front]},top,sand} = reefShape(k), random = chance(6173,...[...id].map(c=>c.charCodeAt(0))), found = [];
  const bare = (x,z)=>top(x,z)>sand(z)-.05;
  for (let i=0; i<200 && !found.length; i++) {
    const x = left+(right-left)*random(), z = front-(front-back)*random()*(k===garden ? 1 : .2);
    if (sand(z)>7 || ![-1.2,-.6,0,.6,1.2].every(d=>bare(x+d,z)) || bare(x,z-2) && bare(x+2,z) && bare(x-2,z)) continue;
    const [px,pz] = onBank(place,x,z);
    found.push({x:px,z:pz,yaw:-yaw,sand:true});
  }
  const heads = colonies.filter(c=>c.size===0 && (c.form==='brain' || c.form==='head') && c.r>1.1 && -c.y<6 && top(c.x,c.z)>-c.y-c.tall-.2);
  if (heads.length) {
    const c = heads[Math.floor(random()*heads.length)], [x,z] = onBank(place,c.x,c.z);
    found.push({x,z,y:c.y+c.tall*.93,yaw:-yaw,sand:false});
  }
  return found.map((h,i)=>({...h,seed:Math.floor(random()*1000)+i}));
}
// One beside the way through the first pillars.
const first = {x:-3.1,z:-19,yaw:.5,sand:true,seed:5};

export function crabsNear(swim) {
  const found = reefsInSight(swim).flatMap(place=>place.crabs ??= homesOf(place));
  return Math.hypot(first.x-swim.x,first.z-swim.z)<30 ? [first,...found] : found;
}
export function crabAt(home,time,swim) {
  const {x,z,yaw,seed,sand} = home, at = time/scuttle.every+seed, turn = Math.floor(at), far = scuttle.far[sand ? 0 : 1];
  const go = Math.min(1,(at-turn)/scuttle.runs), from = pick(seed,turn), to = pick(seed,turn+1), along = far*(2*(from+(to-from)*smooth(0,1,go))-1);
  const px = x+along*Math.cos(yaw), pz = z+along*Math.sin(yaw), y = sand ? sandHeight(px,pz)+.01 : home.y-.12*(along/far)**2*far;
  const away = Math.hypot(px-swim.x,pz-swim.z,y+swim.depth);
  return {x:px,y,z:pz,yaw,phase:Math.PI*2*6*go*Math.abs(to-from),effort:smooth(...scuttle.wary,away)};
}
