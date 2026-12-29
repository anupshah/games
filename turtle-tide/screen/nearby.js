import { pillarsNear } from '../life/reef-fish.js';
import { onBank } from '../sea/areas.js';
import { homesNear } from '../life/curious-fish.js';
import { at as woods, inKelp, kelpBed, urchins } from '../sea/kelp.js';
import { reefsInSight, reefTop, wrecksNear } from '../sea/reef-places.js';
import { patchNear } from '../sea/bleaching.js';
import { cruising } from '../life/reef-shark.js';
import { offering } from './what.js';
import { position } from '../life/fish.js';
import { from, sandDepth } from '../turtle/swim.js';
import { hull, netPlace } from '../people/trawler.js';

const heads = {humpback:4.6, whaleshark:6.1}; // How far each one's head is from its middle.
// Everything about that a "What is this?" box could be about, as {kind, m, x, depth, z}. The kinds are the names in
// animal-facts.js. `crest` is how deep its top is, where that has to be in view and not its middle. `only` asks for just
// one kind, which is quicker. A `quick` one goes past fast, so a short look has to be enough. `life` is what wildlife.js has near the turtle.
export function animalsNear(sea,life,swim,time,only) {
  const found = [], add = (kind,m,at=m)=>{ if (!only || kind===only) found.push({kind,m,x:at.x,depth:at.depth,crest:at.crest,z:at.z,quick:at.quick}); };
  const clear = m=>m.clear===undefined || m.clear>.6;
  // The ring goes round the head of the longest ones. Their middle is often out of view when they're close.
  const face = (kind,m)=>heads[kind] ? {x:m.x+heads[kind]*Math.sin(m.yaw)*Math.cos(m.pitch ?? 0),z:m.z-heads[kind]*Math.cos(m.yaw)*Math.cos(m.pitch ?? 0),depth:m.depth-heads[kind]*Math.sin(m.pitch ?? 0)} : m;
  const all = (kind,members,quick)=>{ for (const m of members) if (clear(m)) add(kind,m,{...face(kind,m),quick}); };
  const {encounters:{current:group},faraway,pod,mates,tip,harmless,wall,flyers,shoal,leap} = sea;
  if (group) all({jellyfish:'mauve',whale:'humpback',shark:group.breed ?? 'white'}[group.kind] ?? group.kind,group.members);
  all(faraway.kind==='humpbacks' ? 'humpback' : faraway.kind,faraway.members);
  if (leap) all('humpback',leap.members,true);
  all('dolphin',pod.members,pod.state==='leaving');
  if (mates) all('ridley',mates.members);
  all('blacktip',tip.members,tip.shark?.speed>.6*cruising.quick);
  all('nurse',harmless.nurse.members);
  all('whaleshark',harmless.whale.members);
  all('sunfish',harmless.sunfish.members);
  all('submarine',harmless.submarine.members);
  all('mauve',wall.stinging);
  all('moonjelly',wall.tasty.filter(m=>!m.eaten));
  all('flyingfish',flyers.members,true);
  for (const s of sea.dark?.schools ?? []) for (const f of s.fish) if (f.shown>.9) add('flashlight',f);
  for (const m of sea.dark?.jellies ?? []) if (m.shown>.9) add('comb',m);
  for (const p of sea.litter?.pieces ?? []) if (!p.spent) add(p.kind,p,p.at);
  for (const p of sea.paddlers?.people ?? []) if (!p.offshore) add('paddler',p,{x:p.x,z:p.z,depth:p.floats ? .7 : .6*p.deep}); // The swimmers further out aren't paddling.
  for (const c of sea.ships?.crafts ?? []) {
    if (c.hull) add('ship',c,{x:c.x,z:c.z,depth:hull.deep/2});
    if (!c.net) continue;
    // The ring goes round one side of the front of it, because its middle is open.
    add('net',c,netPlace(c,2,(from(swim,netPlace(c,2,-4)).away<from(swim,netPlace(c,2,4)).away ? 1 : -1)*4,2.6));
  }
  if (!only || only==='gold') for (const f of shoal.nearby) {
    const {x,y,z} = position(f,time);
    add('gold',f,{x,depth:-y,z});
  }
  for (const place of only && only!=='wreck' ? [] : wrecksNear(swim,20)) for (const p of timbers(place)) add('wreck',p);
  if (inKelp(swim.x,swim.z,24)) {
    if (!only || only==='kelp') for (const p of stands(swim,only)) add('kelp',p);
    if (!only || only==='urchin') for (const u of urchins) if (Math.hypot(u.x-swim.x,u.z-swim.z)<12) add('urchin',u);
  }
  const patch = patchNear(swim);
  if (patch) for (const p of whites(patch,swim)) add('coral',p);
  life.near(swim,add,only);
  return found;
}

// Kelp near the turtle, a little above it among the blades. There are hundreds of stems, so a new box only looks at the few that are
// ahead and just to one side, where the turtle's own shell doesn't hide them. One with a box already keeps it as the turtle turns.
const stands = (swim,all)=>{
  const found = [];
  for (const p of kelpBed().plants) {
    const x = woods.x+p.x, z = woods.z+p.z, {ahead,side,away} = from(swim,{x,z,depth:swim.depth}), aside = Math.abs(side)/Math.max(1,ahead);
    if (away<18 && (all || ahead>5 && aside>.1 && aside<.45)) found.push({x,z,depth:Math.min(p.depth-2.5,Math.max(1.2,swim.depth-1.2)),off:Math.abs(away-9)});
  }
  return found.sort((a,b)=>a.off-b.off).slice(0,all ? undefined : 4);
};

// The parts of a wreck's sides that still stand up from the sand. Its middle is open, so there's nothing there to point at.
function timbers(place) {
  if (place.timbers) return place.timbers;
  const [mx,mz] = onBank(place,0,0), floor = reefTop(mx,mz), found = [];
  for (const across of [-5,-4,4,5]) for (let along=-12; along<=12; along+=4) {
    const [x,z] = onBank(place,across,along), depth = reefTop(x,z);
    if (depth<floor-1.5) found.push({x,z,depth:depth+.3});
  }
  return place.timbers = found;
}

// Places spread over a patch of white coral. The turtle's shell can hide its middle all the way there, most of all on a tall screen.
function whites(patch,swim) {
  patch.homes ??= homesNear(patch).filter(h=>h.fixed && Math.hypot(h.x-patch.x,h.z-patch.z)<12);
  patch.spots ??= Array.from({length:8},(_,i)=>{
    const a = i*Math.PI/4, x = patch.x+.55*patch.r*Math.sin(a), z = patch.z-.55*patch.r*Math.cos(a), crest = reefTop(x,z);
    // From a low angle, the ring has to be lower than the top, or half of it is round open water.
    return {x,z,crest,depth:crest+.8};
  }).filter(p=>p.crest<sandDepth(-p.z)-.5); // Part of a patch can be past the edge of the reef.
  // With a seahorse in the ring too, the box would look as if it was about that.
  const sin = Math.sin(swim.heading), cos = Math.cos(swim.heading), eye = {x:swim.x-2.5*sin,z:swim.z+2.5*cos};
  return patch.spots.filter(p=>{
    const dx = p.x-eye.x, dz = p.z-eye.z, far = Math.hypot(dx,dz);
    return !patch.homes.some(h=>{
      const along = ((h.x-eye.x)*dx+(h.z-eye.z)*dz)/far, across = Math.abs((h.x-eye.x)*dz-(h.z-eye.z)*dx)/far;
      return along>0 && along<far+3 && across<1.7*along/far+.5;
    });
  });
}

// How near the turtle is to an animal when the two are together, by the names in animal-facts.js. Reef animals react from about this
// far. Fish to eat, the small ones that live on a reef, and animals that keep away or only leap past aren't here.
export const together = {
  whale:9, // From a whale's skin, at any part of it.
  silver:6, dolphin:9, ridley:9, whaleshark:9, sunfish:8, submarine:8, nurse:7, blacktip:6, otter:7, diver:9,
  octopus:8, puffer:7, lionfish:7, boxfish:7, seahorse:7, moray:6, garibaldi:7, stingray:5
};
// The animal that the turtle is close to or doing something with, or ''. No rainbow fish, challenge or ring starts then.
export function companion(sea,life,swim,time) {
  const {encounters:{current:group},faraway,harmless,pod,mates} = sea;
  if (faraway.near<together.whale || faraway.friend.with || group?.kind==='whale' && group.members.some(m=>m.distance<together.whale)) return 'whale';
  if (harmless.gazing) return harmless.submarine.gazing ? 'submarine' : 'whaleshark';
  if (pod.busy) return 'dolphin';
  if (mates.busy) return 'ridley';
  const by = animalsNear({...sea,shoal:nothing},life,swim,time,'').filter(a=>from(swim,a).away<(together[a.kind] ?? 0)).map(a=>a.kind);
  return by.find(kind=>kind!=='silver') ?? by[0] ?? ''; // The silver ones can be asked to leave.
}
const nothing = {nearby:[]};

// Whether there's no box because a dangerous animal is too near.
export function risky({encounters:{current:group},wall},swim) {
  const within = (m,far)=>Math.hypot(m.x-swim.x,m.z-swim.z,m.depth-swim.depth)<far;
  return !!group && ['shark','jellyfish'].includes(group.kind) && group.members.some(m=>within(m,offering.danger))
    || wall.stinging.some(m=>within(m,offering.wall));
}

// Whether nothing solid is in the way between the camera and an animal: coral, rock or sand.
export function inSight(eye,p) {
  const dx = p.x-eye.x, dy = (p.crest ?? p.depth)-eye.depth, dz = p.z-eye.z, rocks = pillarsNear(p).flatMap(({rocks})=>rocks);
  const steps = Math.min(24,Math.ceil(Math.hypot(dx,dz)/.8));
  // The last part of the way can be among the coral that it sits on.
  for (let i=1; i<steps-1; i++) {
    const t = i/steps, x = eye.x+dx*t, z = eye.z+dz*t, depth = eye.depth+dy*t;
    if (depth>Math.min(sandDepth(-z),reefTop(x,z))+.15) return false;
    if (rocks.some(r=>depth>r.top && Math.hypot(r.x-x,r.z-z)<r.radius*.9)) return false;
  }
  return true;
}

// The reef or bank that the turtle is visiting, or null in open water.
export function reefHere(swim) {
  let best = null, least = 12;
  for (const place of reefsInSight(swim)) {
    const away = Math.hypot(place.x-swim.x,place.z-swim.z)-place.reach;
    if (away<least) [best,least] = [place.id,away];
  }
  if (best) return best;
  for (const {key,rocks} of pillarsNear(swim)) if (rocks.some(r=>Math.hypot(r.x-swim.x,r.z-swim.z)<r.radius+14)) return key;
  return null;
}
