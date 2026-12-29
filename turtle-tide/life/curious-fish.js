import { center, chance } from '../sea/outcrops.js';
import { Pose } from './posing.js';
import { pick, pillarsNear } from './reef-fish.js';
import { chanceOn, kelpInSight, reefsInSight, trailOf } from '../sea/reef-places.js';
import { reefShape } from '../sea/coral-reef.js';
import { nests, startBefore } from '../sea/kelp.js';
import { onBank } from '../sea/areas.js';
import { between, clamp, near, smooth, turned } from '../sea/sand.js';
import { flow } from '../sea/surge.js';
import { bottom, clearLine, deepest, from, roomFor, startDepth, step } from '../turtle/swim.js';

// A few fish that are worth finding for what they do. They're only to look at: none can be caught, does harm
// or gets in the way. Nothing here draws. Distances are in metres and times in seconds.
export const curious = {
  sight:[33,38], // They shrink away between these distances, where the haze hides them.
  look:.5, // How often to look for the ones near enough to see.
  apart:9, // The least between two of the same kind.
  keep:1.6, // None comes nearer to the turtle's middle than this,
  aside:2.3, // and one in its way slides this far to the side,
  warned:2.5 // from this long before the turtle gets there.
};
// Each kind's size from nose to tail, its main colours, and how it lives.
export const kinds = {
  puffer:{long:1.1, colours:[[.92,.82,.72],[1.0,.99,.95],[.26,.19,.18]], pace:.42, wide:1.4},
  lionfish:{long:1.15, colours:[[.60,.11,.11],[1.0,.95,.93]], pace:.34, wide:1.2},
  boxfish:{long:1.1, colours:[[.17,.13,.50],[.13,.36,1.0],[1.0,1.0,1.0]], pace:.8, wide:1.3, high:.7},
  seahorse:{long:1.5, fixed:true, tall:1.3, colours:[[.93,.36,.62],[1.0,.86,.90],[.22,.62,.42]]},
  moray:{long:1.6, fixed:true, tall:.95, colours:[[.28,.15,.11],[1.0,.95,.84],[.60,.46,.52]]},
  garibaldi:{long:.85, colours:[[1.06,.28,.10],[1.1,.30,.11]], pace:.5, wide:1.1} // Redder than a real one, so that it isn't taken for a gold fish.
};
// The pufferfish.
export const puffing = {
  scared:8, // It puffs up when the turtle is this close,
  sooner:.35, // and this much further away for each metre a second that the turtle swims.
  safe:2.2, // It stays puffed up until the turtle is this much further off,
  least:2.6, // and for at least this long.
  gulps:[.42,.74,1], // How big each gulp of water makes it,
  gulp:.24, // and how long each takes.
  spring:[13,.42], // How fast it wobbles after a gulp, and how soon that stops.
  shrinks:5.5, // How long it takes to go back.
  flees:[.95,3] // Then it swims off this fast, for this long.
};
// The lionfish spreads its fins and turns to show them when the turtle is `near`.
export const fanning = {near:7.5, rest:.35, time:.5};
// The boxfish swims in short straight hops and turns on the spot in between. It spins round for the turtle.
export const spinning = {near:7, turns:2, lasts:1.7, again:3.2, rests:[1.2,2.6], hop:[1,2.4]};
// The seahorse turns to look when the turtle is `near`, and bows.
export const bowing = {near:8.5, bows:2, lasts:2.2, again:7, droop:.5};
// The moray eel leans out of its hole, looks at the turtle, and slips back in when it's very close, or only when it `touches` while it has a box.
export const peeping = {near:10, shy:2.7, safe:1.3, inside:.28, touches:1.2, hides:.35, emerges:.9, breath:.42};
// The garibaldi in the kelp forest guards its own rock. It comes out to meet the turtle when it's `near`, stops this far in front, shakes its
// tail, and goes with it until it's `far` enough from the rock. In between it tidies its nest.
export const guarding = {near:9.5, far:7.5, front:2.5, pace:1.9, shakes:.8, again:3.4, tidies:2.2, every:7};

// Which kinds are at the places a player finds first. Each of the others has one or two of its own.
const casts = {
  opening:['puffer'], 'shelf/0/0':['puffer','seahorse'], 'shelf/-1/0':['boxfish','moray'], 'lagoon/0/0':['seahorse','lionfish'],
  'wreck/0/0':['moray','lionfish'], 'wreck/1/0':['lionfish','puffer'], 'wreck/2/0':['moray','boxfish']
};
const weights = {
  fringe:{puffer:3,boxfish:2,lionfish:2,seahorse:2,moray:2}, patch:{puffer:2,boxfish:3,seahorse:3}, mount:{puffer:2,boxfish:1,lionfish:3,moray:2},
  pillars:{puffer:2,boxfish:2,lionfish:3,moray:2}
};
const many = {fringe:4, patch:3, mount:4, wreck:2, pillars:2};

function draw(weights,random) {
  const list = Object.entries(weights);
  let rest = random()*list.reduce((sum,[,w])=>sum+w,0);
  return (list.find(([,w])=>(rest -= w)<0) ?? list[0])[0];
}
function castOf(key,form,random) {
  if (casts[key]) return casts[key];
  const first = draw(weights[form],random), {[first]:_,...others} = weights[form];
  return form!=='pillars' && Object.keys(others).length ? [first,draw(others,random)] : [first];
}

const eight = Array.from({length:8},(_,i)=>[Math.sin(i*Math.PI/4),Math.cos(i*Math.PI/4)]);
// Somewhere over the coral with room to potter about, or null.
function hover(place,random,{wide,high = 0}) {
  const {colonies,top} = reefShape(place.k);
  const c = colonies[Math.floor(random()*colonies.length)], depth = top(c.x,c.z)-.95-high-.5*random();
  if (depth<1.9 || depth>7.5) return null;
  if (!eight.every(([a,b])=>top(c.x+wide*a,c.z+wide*b)>depth+.6)) return null;
  const [x,z] = onBank(place,c.x,c.z);
  return {x,z,depth};
}
// The same over the top of a pillar, near the edge that faces open water, where no taller one is beside it.
function crest({rocks,place},random,{wide}) {
  const rock = rocks[Math.floor(random()*rocks.length)], depth = rock.top-1.05-.3*random(), way = random()*6.28;
  if (depth<1.1 || depth>7.5) return null;
  const out = place ? [Math.sin(way),Math.cos(way)] : [Math.sign(center(-rock.z)-rock.x),0];
  const x = rock.x+out[0]*rock.radius*.65, z = rock.z+out[1]*rock.radius*.65;
  if (rocks.some(r=>r!==rock && (r.top<depth+.8 && Math.hypot(r.x-x,r.z-z)<r.radius+wide+.6 || Math.hypot(r.x-x-3*out[0],r.z-z-3*out[1])<r.radius+1))) return null;
  return {x,z,depth,rock:true};
}
// Somewhere to stand that's lower than the coral around it, so the turtle is lifted over the top of whoever lives
// there, with a clear view to the front.
function nook(place,random,{tall},kind) {
  const {ground,top,limit,colonies,kind:{box:[left,back,right,front]},ship} = reefShape(place.k);
  // A plant can also grow on one of the smaller corals. Octopuses and crabs have the big ones.
  const coral = kind==='seahorse' && random()<.7 && colonies[Math.floor(random()*colonies.length)];
  if (coral && coral.size===0) return null;
  const u = coral ? coral.x : between([left,right],random()), v = coral ? coral.z : between([back,front],random()), low = limit(u,v);
  const depth = coral ? top(u,v)+.08 : ground(u,v)[0];
  if (depth<3 || depth>(ship ? 11 : 6.5) || low>depth-tall-.1 || !ship && low<depth-tall-1.4) return null;
  if (coral ? !eight.every(([a,b])=>top(u+.4*a,v+.4*b)>depth-.35) : Math.abs(top(u,v)-depth)>.1) return null;
  const [x,z] = onBank(place,u,v);
  if (ship && !trailOf(place).some(([a,b])=>Math.hypot(a-x,b-z)<6)) return null;
  // The way with the lowest coral in front, as far as the turtle would be when it looks.
  let best = -Infinity, yaw = 0;
  for (let i=0; i<12; i++) {
    const a = i*Math.PI/6, open = Math.min(...[.9,1.6,2.4,3.4,4.6].map(d=>top(u+d*Math.sin(a),v-d*Math.cos(a))+d*.22))-depth;
    if (open>best) [best,yaw] = [open,a];
  }
  // With coral at its back.
  const behind = Math.min(...[-.6,0,.6].flatMap(a=>[1,1.5,2].map(d=>top(u-d*Math.sin(yaw+a),v+d*Math.cos(yaw+a)))));
  return best>-.1 && (ship || behind<depth-.45) && {x,z,depth,yaw:yaw-place.yaw,fixed:true};
}
// The same on top of a pillar, looking out over the edge. The turtle never swims over a pillar.
function ledge(pillars,random) {
  const {rocks,place} = pillars, highest = Math.min(...rocks.map(r=>r.top)), rock = rocks[Math.floor(random()*rocks.length)], way = random()*6.28;
  if (rock.top<2 || rock.top>8 || rock.top===highest && place) return null;
  const out = place ? [Math.sin(way),Math.cos(way)] : [Math.sign(center(-rock.z)-rock.x),0], far = rock.radius*.62;
  const x = rock.x+out[0]*far, z = rock.z+out[1]*far;
  if (rocks.some(r=>r!==rock && r.top<rock.top+1 && [0,2,4].some(d=>Math.hypot(r.x-x-d*out[0],r.z-z-d*out[1])<r.radius+.4))) return null;
  return {x,z,depth:rock.top-.12,yaw:Math.atan2(out[0],-out[1]),fixed:true,rock:true};
}
function settle(cast,count,random,find) {
  const homes = [];
  for (const kind of cast) {
    let left = count;
    for (let tries=0; tries<(kinds[kind].fixed ? 1500 : 160) && left; tries++) {
      const at = find(kinds[kind],random,kind);
      if (!at || homes.some(h=>Math.hypot(h.x-at.x,h.z-at.z)<(h.kind===kind ? curious.apart : 4))) continue;
      homes.push({kind,wide:kinds[kind].wide ?? 0,...at,yaw:at.yaw ?? random()*6.28,seed:random()*100});
      left--;
    }
  }
  return homes;
}
// Everyone who lives at one place. It depends only on the place, so they're always there on a return.
export function reefHomes(place) {
  if (place.curious) return place.curious;
  const {form} = reefShape(place.k).kind, random = chanceOn(place,8221);
  return place.curious = settle(castOf(place.id,form,random),many[form],random,(kind,random,name)=>(kind.fixed ? nook : hover)(place,random,kind,name));
}
export function pillarHomes(pillars) {
  if (pillars.curious) return pillars.curious;
  const random = chance(4057,...[...pillars.key].map(c=>c.charCodeAt(0)));
  return pillars.curious = settle(castOf(pillars.key,'pillars',random),many.pillars,random,(kind,random)=>(kind.fixed ? ledge : crest)(pillars,random,kind));
}
// Have one move in at a reef or a pillar, for a player who has asked to be shown one. `place` is from reefsInSight or
// pillarsNear. Returns where it lives, or null if there's no spot for it there. It stays for as long as the page does.
export function moveIn(kind,place,pillars=false) {
  const homes = pillars ? pillarHomes(place) : reefHomes(place);
  const had = homes.find(h=>h.kind===kind);
  if (had) return had;
  const random = chance(9001,...[...(pillars ? place.key : place.id)+kind].map(c=>c.charCodeAt(0)));
  const [found] = settle([kind],1,random,(about,random)=>pillars ? (about.fixed ? ledge : crest)(place,random,about) : (about.fixed ? nook : hover)(place,random,about,kind));
  if (found) homes.push(found);
  return found ?? null;
}
// The garibaldis in the kelp forest, one for each nest.
let guards;
const kelpHomes = ()=>guards ??= nests.map((n,i)=>({kind:'garibaldi',wide:kinds.garibaldi.wide,x:n.x,z:n.z,depth:n.depth-1.1,nest:n.depth-.42,yaw:i*2.1,seed:17+i*23.7}));
export const homesNear = swim=>[...reefsInSight(swim).flatMap(reefHomes),...kelpInSight(swim).flatMap(kelpHomes),...pillarsNear(swim).flatMap(pillarHomes)];

// How each kind lives. `begin` adds what it needs to a fish, and `live` moves it on by one step. `seen` has where
// the turtle is from it.
const lives = {
  puffer:{
    begin(f) { Object.assign(f,{afraid:false,size:0,swell:0,goal:0,held:0,gulps:0,off:0}); },
    live(f,turtle,seen,dt,still) {
      const {scared,sooner,safe,least,gulps,gulp,spring,shrinks,flees} = puffing, far = scared+sooner*turtle.speed;
      f.afraid = seen.away<far+(f.afraid ? safe : 0) || f.afraid && f.held<least;
      if (f.afraid) {
        f.gulps += dt;
        f.held += dt;
        f.goal = Math.max(f.goal,gulps[Math.min(gulps.length-1,Math.floor(f.gulps/gulp))]);
        const [fast,ends] = spring;
        // Each gulp sets it wobbling like a balloon.
        if (still) f.swell = 6*(f.goal-f.size);
        else f.swell += (fast*fast*(f.goal-f.size)-2*ends*fast*f.swell)*dt;
        f.size += f.swell*dt;
        f.off = flees[1];
      } else {
        f.gulps = f.held = 0;
        f.swell = near(f.swell,-1/shrinks,dt,.3);
        f.size = Math.max(0,f.size+f.swell*dt);
        f.goal = Math.min(1,f.size); // Frightened again, it grows from here.
        if (!f.size) f.swell = 0;
        if (f.size<.55) f.off = Math.max(0,f.off-dt);
      }
      f.effort = f.size;
      const puffed = clamp(f.size,0,1);
      // A round fish can hardly swim. It bobs about and looks at the turtle.
      const goal = roam(f,dt*(1-puffed)), away = f.off && !f.afraid && f.size<.55 ? flees[0] : .3*puffed;
      const push = [seen.x/seen.flat*-away,seen.z/seen.flat*-away];
      go(f,goal.vx*(1-puffed)*(away>.5 ? 0 : 1)+push[0],goal.vy*(1-puffed),goal.vz*(1-puffed)*(away>.5 ? 0 : 1)+push[1],dt,.5);
      face(f,f.size>.2 && f.afraid ? facing(seen) : undefined,dt,f.afraid ? 5 : 2.2);
      f.beat += dt*2*Math.PI*(2.2+4.2*puffed+(away>.5 ? 2 : 0));
      f.roll = still ? 0 : puffed*(.13*Math.sin(f.age*2.3+f.seed)+.05*f.swell);
      f.pitch = still ? 0 : puffed*.12*Math.sin(f.age*1.7+f.seed*2);
    }
  },
  lionfish:{
    begin(f) { f.effort = fanning.rest; },
    live(f,turtle,seen,dt,still) {
      const close = !!f.pose || seen.away<fanning.near, goal = roam(f,dt*(close ? .2 : 1)), slow = close ? .25 : 1;
      go(f,goal.vx*slow,goal.vy,goal.vz*slow,dt,.8);
      face(f,close ? facing(seen) : undefined,dt,close ? 1.6 : .8);
      f.effort = near(f.effort,close ? 1 : fanning.rest+.15*Math.sin(f.age*.5),dt,fanning.time);
      f.beat += dt*2*Math.PI*.55;
      // It often hangs with its head a little lower than its tail.
      f.pitch = near(f.pitch,close ? 0 : -.14,dt,.8);
      f.roll = still ? 0 : .06*Math.sin(f.age*.9);
    }
  },
  boxfish:{
    begin(f) { Object.assign(f,{rest:2.5,left:0,way:f.yaw,aimed:0,twirl:0,wait:0,effort:1}); },
    live(f,turtle,seen,dt,still) {
      const {near:close,turns,lasts,again,rests,hop} = spinning, {home} = f;
      f.wait -= dt;
      if (f.pose) {
        f.twirl = f.left = f.aimed = 0;
        f.rest = rests[0];
        face(f,undefined,dt,2.4);
      } else if (seen.away<close && f.wait<=0 && !still) {
        f.twirl = lasts;
        f.wait = lasts+again;
        f.left = f.aimed = 0;
      }
      if (seen.away>close+2 && !f.twirl) f.wait = 0;
      let speed = 0;
      if (f.pose) f.way = f.yaw;
      else if (f.twirl) {
        // Round and round on the spot, quickly at first.
        f.twirl = Math.max(0,f.twirl-dt);
        f.spin = f.turns*2*Math.PI*turns/lasts*2*f.twirl/lasts;
        f.yaw += f.spin*dt;
        f.way = f.yaw;
      } else if (seen.away<close) {
        // It stops to look.
        f.left = f.aimed = 0;
        face(f,facing(seen),dt,2);
        f.way = f.yaw;
      } else {
        if (f.left>0) {
          f.left -= dt*kinds.boxfish.pace;
          speed = kinds.boxfish.pace*smooth(0,.35,f.left);
          if (f.left<=0) f.rest = between(rests,pickOf(f));
        } else if ((f.rest -= dt)<=0) {
          // Off to another place near home, once it has turned that way.
          if (!f.aimed) {
            const a = pickOf(f)*6.28, r = home.wide*Math.sqrt(pickOf(f)), x = home.x+f.water.x+r*Math.sin(a)-f.x, z = home.z+f.water.z+r*Math.cos(a)-f.z;
            f.way = Math.atan2(x,-z);
            f.aimed = clamp(Math.hypot(x,z),...hop);
            f.turns = -f.turns;
          } else if (Math.abs(turned(f.way-f.yaw))<.08) {
            f.left = f.aimed;
            f.aimed = 0;
          }
        }
        face(f,f.way,dt,2.4);
      }
      go(f,Math.sin(f.way)*speed,clamp(home.depth+.16*Math.sin(f.age*.8)-f.depth,-.4,.4),-Math.cos(f.way)*speed,dt,.18);
      f.beat += dt*2*Math.PI*3.4;
      f.aim = [clamp(f.spin*.4,-1,1),0];
    }
  },
  seahorse:{
    begin(f) { Object.assign(f,{look:0,bow:0,wait:0,aim:[0,bowing.droop]}); },
    live(f,turtle,seen,dt,still) {
      const {near:close,bows,lasts,again,droop} = bowing, looks = f.pose ? Math.abs(f.pose.left)<.4 : seen.away<close;
      f.wait -= dt;
      if (looks && f.wait<=0) {
        f.bow = lasts;
        f.wait = again;
      }
      f.bow = Math.max(0,f.bow-dt);
      // Round its stem, so that its long face shows from the side.
      const want = looks ? turned(facing(seen)-f.home.yaw)+1.25*f.way : .7*Math.sin(f.age*.21);
      f.look += f.pose ? f.pose.turn({x:f.x,z:f.z,yaw:f.home.yaw+f.look},f.eye,dt) : clamp(turned(want-f.look)*2,-1.3,1.3)*dt;
      f.beat += dt*2*Math.PI*(still ? .12 : .3);
      f.aim = [f.look,droop+(f.bow ? .75*Math.sin(Math.PI*bows*(1-f.bow/lasts))**2 : 0)];
    }
  },
  moray:{
    begin(f) { Object.assign(f,{look:0,hiding:false,effort:1,aim:[0,0]}); },
    live(f,turtle,seen,dt,still) {
      const {near:close,shy,safe,inside,touches,hides,emerges,breath} = peeping;
      f.hiding = f.kept<2 && seen.away<(f.kept ? touches : shy)+(f.hiding ? safe : 0);
      const about = .88+.12*Math.sin(f.age*.37);
      f.effort = near(f.effort,f.hiding ? inside : about,dt,f.hiding ? hides : emerges);
      f.there = f.effort>.7;
      const want = f.pose || seen.away<close ? clamp(turned((f.pose ? facing({x:f.eye.x-f.x,z:f.eye.z-f.z}) : facing(seen))-f.home.yaw),-.8,.8) : .5*Math.sin(f.age*.29);
      f.look = near(f.look,want,dt,.5);
      f.beat += dt*2*Math.PI*(still ? .12 : .36);
      f.aim = [f.look,.12+.88*Math.max(0,Math.sin(f.age*2*Math.PI*breath))**1.5];
    }
  }
};
lives.garibaldi = {
  begin(f) { Object.assign(f,{effort:0,wait:1,tidy:0,rest:guarding.every*pickOf(f)}); },
  live(f,turtle,seen,dt,still) {
    const {near:close,far,front,pace,shakes,again,tidies,every} = guarding, {home} = f, x = turtle.x-home.x, z = turtle.z-home.z, flat = Math.hypot(x,z) || 1;
    const meets = !f.pose && seen.away<close && flat<far+front && Math.abs(turtle.depth-home.depth)<far;
    f.wait -= dt;
    if (meets) {
      // Between the turtle and its nest, wherever the turtle goes.
      const out = Math.max(.4,Math.min(far,flat-front)), depth = home.depth+clamp(turtle.depth-home.depth,-far*.8,.2);
      const dx = home.x+x/flat*out-f.x, dz = home.z+z/flat*out-f.z, dy = depth-f.depth, away = Math.hypot(dx,dy,dz) || 1, quick = Math.min(pace,2.2*away)/away;
      go(f,dx*quick,dy*quick,dz*quick,dt,.3);
      if (seen.away<front+1.6 && f.wait<=0 && !still) {
        f.shake = shakes;
        f.wait = again;
      }
      face(f,Math.hypot(dx,dz)>2 ? undefined : facing(seen),dt,3.4);
      f.tidy = 0;
    } else {
      f.rest -= dt;
      if (f.pose) f.tidy = 0;
      else if (f.rest<=0) {
        f.tidy = tidies;
        f.rest = every*(.7+.6*pickOf(f));
      }
      f.tidy = Math.max(0,(f.tidy ?? 0)-dt);
      const goal = roam(f,dt);
      if (f.tidy) go(f,clamp((home.x-f.x)*1.4,-.8,.8),clamp((home.nest-f.depth)*1.6,-.9,.9),clamp((home.z-f.z)*1.4,-.8,.8),dt,.35);
      else go(f,goal.vx,goal.vy,goal.vz,dt,.4);
      face(f,undefined,dt,2);
    }
    f.shake = Math.max(0,(f.shake ?? 0)-dt);
    f.effort = near(f.effort,f.shake ? 1 : clamp(Math.hypot(f.vx,f.vz)/pace,.12,.6),dt,.12);
    f.beat += dt*2*Math.PI*(1.1+4*f.effort);
    f.pitch = near(f.pitch,f.tidy ? -.75 : clamp(-f.vy*.35,-.5,.5),dt,.3);
    f.roll = still ? 0 : .10*Math.sin(f.age*.9);
  }
};
// The way from a fish to the turtle.
const facing = seen=>Math.atan2(seen.x,-seen.z);
// The next of a fish's own random numbers.
function pickOf(f) { return pick(f.seed,f.turn++); }

// Pottering round its own spot, as a speed towards where it would like to be.
function roam(f,dt) {
  if (f.pose) return {vx:0,vy:0,vz:0}; // It goes on from here afterwards.
  const {pace} = kinds[f.kind], {home} = f;
  f.turn += dt*pace/home.wide*f.way;
  const x = home.x+f.water.x+home.wide*Math.sin(f.turn), z = home.z+f.water.z+home.wide*Math.cos(f.turn*1.31+1), depth = home.depth+.22*Math.sin(f.turn*1.7);
  const dx = x-f.x, dz = z-f.z, far = Math.hypot(dx,dz) || 1, quick = Math.min(pace*2,1.6*far)/far;
  return {vx:dx*quick,vz:dz*quick,vy:clamp(depth-f.depth,-.5,.5)};
}
function go(f,vx,vy,vz,dt,time) {
  if (f.pose) [vx,vy,vz,time] = [f.pose.speed*Math.sin(f.yaw),0,-f.pose.speed*Math.cos(f.yaw),.25];
  f.vx = near(f.vx,vx,dt,time);
  f.vy = near(f.vy,vy,dt,time);
  f.vz = near(f.vz,vz,dt,time);
}
// Turn towards a way to face, or the way it's going, no faster than `most`. For the camera, it always turns to that.
function face(f,yaw,dt,most) {
  if (f.pose) {
    f.yaw += f.pose.turn(f,f.eye,dt);
    f.spin = f.pose.spin;
    return;
  }
  const want = yaw ?? (Math.hypot(f.vx,f.vz)>.08 ? Math.atan2(f.vx,-f.vz) : f.yaw);
  f.spin = near(f.spin,clamp(turned(want-f.yaw)*3.2,-most,most),dt,.12);
  f.yaw += f.spin*dt;
}

// Out of the turtle's way in good time, on the side it's already on.
function aside(f,turtle,dt) {
  const p = from(turtle,f), soon = turtle.speed*curious.warned+1;
  let vx = 0, vz = 0;
  if (!f.pose && p.ahead>-1.2 && p.ahead<soon && Math.abs(p.down)<2 && Math.abs(p.side)<curious.aside) {
    if (!f.side) f.side = p.side<0 ? -1 : 1;
    const go = clamp((curious.aside-p.side*f.side)/Math.max(.25,(p.ahead-.6)/Math.max(1,turtle.speed)),0,4.5);
    vx = Math.cos(turtle.heading)*f.side*go;
    vz = Math.sin(turtle.heading)*f.side*go;
  } else f.side = 0;
  f.sx = near(f.sx,vx,dt,.12);
  f.sz = near(f.sz,vz,dt,.12);
  f.x += f.sx*dt;
  f.z += f.sz*dt;
  // The last resort, for a turtle that turns sharply.
  const dx = f.x-turtle.x, dz = f.z-turtle.z, dy = f.depth-turtle.depth, room = Math.sqrt(Math.max(0,curious.keep**2-dy*dy)), flat = Math.hypot(dx,dz);
  if (flat<room) {
    const move = Math.min(room-flat,6*dt)/(flat || 1);
    f.x += (flat ? dx : 1)*move;
    f.z += dz*move;
  }
}

function wake(home) {
  const f = {home,kind:home.kind,seed:home.seed,x:home.x,z:home.z,depth:home.depth,yaw:home.yaw,pitch:0,roll:0,vx:0,vy:0,vz:0,sx:0,sz:0,side:0,turns:1,spin:0,aim:[0,0],
    age:home.seed,beat:home.seed,turn:home.seed,way:home.seed%2<1 ? -1 : 1,effort:0,shown:0,owed:0,kept:0,pose:null,eye:null,water:{x:0,z:0}};
  if (!home.fixed) {
    f.x += home.wide*Math.sin(f.turn);
    f.z += home.wide*Math.cos(f.turn*1.31+1);
  }
  lives[f.kind].begin(f);
  return f;
}

export class CuriousFish {
  fish = []; // The ones near enough to see.
  #look = 0;

  reset() {
    this.fish = [];
    this.#look = 0;
  }

  // `still` is for reduced motion. `asked` is the one with a box, `looks` is true while the camera looks at it, and `eye` is where that is once it's there. `visit` hears about each one, and how big it looks from 0 to 1.
  advance(turtle,dt,still=false,visit=()=>{},time=0,asked=null,looks=false,eye=null) {
    const [clear,gone] = curious.sight;
    if ((this.#look -= dt)<=0 || !dt && !this.fish.length) {
      this.#look = curious.look;
      const had = new Map(this.fish.map(f=>[f.home,f]));
      this.fish = homesNear(turtle).filter(h=>Math.hypot(h.x-turtle.x,h.z-turtle.z)<gone+(had.has(h) ? 5 : 3)).map(h=>had.get(h) ?? wake(h));
    }
    for (const f of this.fish) {
      f.kept = f===asked ? looks ? 2 : 1 : 0;
      f.eye = f===asked ? eye : null;
      f.pose = f.eye && (f.pose ?? new Pose(f.kind,f.spin));
      // The ones that swim move with the water. The others hold on.
      if (!f.home.fixed) {
        const water = flow(f.home.x,f.home.z,f.home.depth,time);
        f.x += water.x-f.water.x;
        f.z += water.z-f.water.z;
        f.water = water;
      }
      // Steps of one length, so it moves the same at any frame rate.
      for (f.owed += dt; f.owed>=step; f.owed -= step) this.#move(f,turtle,still);
      // The one that the camera looks at is as big as ever, however far away the turtle is.
      const size = f.kept>1 ? 1 : smooth(gone,clear,Math.hypot(f.x-turtle.x,f.z-turtle.z,f.depth-turtle.depth));
      if (size) visit(f,size);
    }
  }

  #move(f,turtle,still) {
    const x = turtle.x-f.x, z = turtle.z-f.z, down = turtle.depth-f.depth, flat = Math.hypot(x,z) || 1;
    f.age += step;
    lives[f.kind].live(f,turtle,{x,z,down,flat,away:Math.hypot(flat,down)},step,still);
    if (f.home.fixed) return;
    f.x += f.vx*step;
    f.z += f.vz*step;
    f.depth += f.vy*step;
    aside(f,turtle,step);
    // Over the coral, and not up through the surface.
    const floor = Math.max(.8,(f.home.rock ? f.home.depth+.5 : bottom(f.x,f.z))-.62);
    f.depth = Math.max(.8,Math.min(f.depth,Math.max(floor,f.depth-4*step)));
  }
}

// Where to start a dive to try one kind: in open water a little way off, with one ahead just to the right,
// where the turtle's own shell doesn't hide it.
export function startBy(kind) {
  if (!kinds[kind]) return;
  if (kind==='garibaldi') return startBefore(nests[0],13.5,10.5);
  const from = {x:0,z:-20}, away = p=>Math.hypot(p.x-from.x,p.z-from.z);
  const homes = new Set([from,{x:45,z:-30},{x:-63,z:-30},{x:-34,z:66},{x:-39,z:-177}].flatMap(homesNear));
  // In front of one that looks out from its own spot.
  const sides = h=>Array.from({length:16},(_,i)=>i*Math.PI/8).sort((a,b)=>h.fixed ? Math.cos(a-h.yaw)-Math.cos(b-h.yaw) : 0);
  for (const home of [...homes].filter(h=>h.kind===kind && h.depth<(h.fixed ? 7 : 4.6)).sort((a,b)=>away(a)-away(b)+99*(!!a.rock-!!b.rock))) for (const far of [12,10]) for (const heading of sides(home)) {
    const side = home.fixed ? 1.7 : 2, on = d=>({x:home.x-d*Math.sin(heading)-side*Math.cos(heading),z:home.z+d*Math.cos(heading)-side*Math.sin(heading),depth:startDepth}), start = on(far);
    if (home.fixed && Math.cos(heading-home.yaw)>-.85) continue;
    if (roomFor(start,2.6) && [0,2,4,6,8,far].every(d=>d<home.wide && home.rock || deepest(on(d))>startDepth+.25) && clearLine(start,on(home.rock ? 4.5 : 0))) return {x:start.x,z:start.z,heading,yaw:heading};
  }
}
