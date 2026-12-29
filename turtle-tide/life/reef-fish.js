import { channels, channelsNear, nearestPlace, onBank } from '../sea/areas.js';
import { banks, bankRange, buildBank } from '../sea/banks.js';
import { bleaching, patchOn } from '../sea/bleaching.js';
import { kinds, reefShape } from '../sea/coral-reef.js';
import { chance, outcrops } from '../sea/outcrops.js';
import { chanceOn, hollowsOf, reefsInSight } from '../sea/reef-places.js';
import { Pose, posing } from './posing.js';
import { between, clamp, sandDepth, smooth, turned } from '../sea/sand.js';
import { flow, surge } from '../sea/surge.js';

// The small fish that live on the reefs, the pillars and the banks. They can't be
// caught, so none is gold or orange-gold. Nothing here draws. Distances are in
// metres and times in seconds.
export const living = {
  sight:{high:30, low:24}, // Fish shrink away over the last part of this.
  share:{high:1, low:.6}, // How many of each group are there.
  most:{high:1200, low:560}, // Fish at once,
  shape:1200, // and the most of any one shape.
  fade:.4, // How long a group takes to come or go. There can be a few more than `most` meanwhile.
  every:3.2, // One group for each square of coral this wide.
  school:13, // One school for each square of coral this wide.
  far:15, // Groups further away than this move on every second frame, to save time.
  crest:.55 // The least water between a school and the coral under it.
};
// How they keep away from the turtle. Nothing can catch a fish that swims off faster
// than this, and `keep` holds even at the speed of a race.
export const shy = {
  near:3.5, // They swim off when it comes this close,
  sooner:.32, // and this much further away for each metre a second it swims.
  burst:3.4, // How fast they go,
  quicker:.42, // and this much more for each metre a second.
  keep:1.45 // They never come nearer to its middle than this.
};
// Tail beats a second. Above about 8, a screen with 30 frames a second can't show them.
export const wriggle = {rest:2.6, swim:4.2, hurry:6.2, dash:7.6, swing:[.045,.10]};

// Each kind has a shape, two colours, a pattern and a size from nose to tail. `ways`
// are how it spends its time, and how likely each is.
export const patterns = ['belly','bands','lines','halves','mask','stripe','cape','scales'];
export const fishes = {
  chromis:{shape:'oval', main:[.30,1.08,.46], other:[.80,1.0,.90], pattern:'belly', long:[.30,.38], group:[18,30], ways:{cloud:1}},
  anthias:{shape:'oval', main:[1.1,.30,.66], other:[.72,.38,1.15], pattern:'halves', long:[.32,.42], group:[16,26], ways:{cloud:1}},
  damsel:{shape:'oval', main:[.06,.30,1.15], other:[.30,.72,1.2], pattern:'belly', long:[.29,.36], group:[10,16], ways:{cloud:3,dart:1}},
  humbug:{shape:'oval', main:[1.0,1.0,1.0], other:[.06,.05,.12], pattern:'bands', long:[.28,.35], group:[8,13], ways:{cloud:3,dart:1}},
  ruby:{shape:'slim', main:[1.0,.13,.22], other:[1.0,.88,.90], pattern:'stripe', long:[.31,.40], group:[9,15], ways:{cloud:1}},
  clown:{shape:'oval', main:[1.05,.22,.13], other:[1.0,.98,.96], pattern:'bands', long:[.32,.40], group:[3,6], ways:{stay:1}},
  gramma:{shape:'oval', main:[.52,.12,.95], other:[1.05,.36,.62], pattern:'halves', long:[.28,.34], group:[4,7], ways:{dart:1}},
  wrasse:{shape:'slim', main:[.08,.92,.52], other:[.98,.22,.62], pattern:'lines', long:[.36,.48], group:[3,4], ways:{chase:2,dart:1}},
  tang:{shape:'disc', main:[.12,.24,1.1], other:[.72,.90,1.0], pattern:'cape', long:[.42,.50], group:[5,9], ways:{graze:1}},
  butterfly:{shape:'disc', main:[.96,.97,1.0], other:[.12,.10,.24], pattern:'mask', long:[.40,.48], group:[2,4], ways:{graze:2,stay:1}},
  angel:{shape:'disc', main:[.16,.10,.52], other:[.36,.92,1.1], pattern:'lines', long:[.46,.54], group:[1,2], ways:{stay:1}},
  banner:{shape:'banner', main:[.97,.98,1.0], other:[.07,.07,.12], pattern:'bands', long:[.42,.50], group:[4,7], ways:{stay:1}},
  parrot:{shape:'parrot', main:[.10,.84,.68], other:[1.0,.34,.66], pattern:'scales', long:[.48,.56], group:[2,3], ways:{graze:1}},
  fusilier:{shape:'slim', main:[.16,.50,1.12], other:[.88,.96,1.0], pattern:'stripe', long:[.36,.44], group:[26,36]},
  // These are out in open water, in companions.js.
  silver:{shape:'slim', main:[.20,.66,1.15], other:[.95,1.0,1.05], pattern:'stripe', long:[.42,.52]}
};
// What's found where, and how much of it.
const top = {chromis:2.3,anthias:3.2,damsel:3,humbug:1.6,ruby:1.2,clown:1.5,gramma:1.4,wrasse:1.7,tang:1.9,butterfly:1.7,angel:.8,banner:1,parrot:1.4};
const slope = {chromis:2.2,humbug:1,anthias:4,damsel:1.6,ruby:1.6,gramma:1,wrasse:1,tang:1.4,butterfly:.8,angel:.9,banner:1.2,parrot:.6};
const schooling = {fusilier:3,chromis:1.2,anthias:1.4,tang:1,banner:.8};

// A number from 0 to 1 that depends only on two others.
export function pick(a,b) {
  const h = Math.sin(a*12.9898+b*78.233)*43758.5453;
  return h-Math.floor(h);
}
function weigh(weights,t) {
  const list = Object.entries(weights);
  let rest = t*list.reduce((sum,[,w])=>sum+w,0);
  return (list.find(([,w])=>(rest -= w)<0) ?? list[0])[0];
}

// A group and the place it belongs to. `depth` is the middle of it, `spots` are where
// they feed or hide, as [x, depth, z, yaw], and `floor` gives the depth of whatever is
// under a point.
function haunt(random,kind,way,{x,z,depth,wide,floor,rocks=[],spots=[],path}) {
  const school = way==='school' && kind!=='fusilier' ? 1.3 : 1;
  // How far any of them goes from there.
  const span = !path ? wide*2+1.5 : path.place ? path.place.radius+3 : path.long+2;
  return {kind,way,x,z,depth,wide,span,floor,rocks,spots,path,seed:Math.floor(random()*9999)+1,face:random()*2*Math.PI,
    count:Math.round(school*between(fishes[kind].group,random())),fish:null,owed:0};
}
// A loop for a school to go round, turned any way and in either direction.
const loop = (random,long,across)=>({long,across,turn:random()*Math.PI,way:random()<.5 ? -1 : 1,speed:.9+.5*random()});
const wayOf = (kind,random)=>weigh(fishes[kind].ways,random());

const cells = [];
// The largest piece of coral in each square of one kind of reef, with the ones around it.
function patchesOf(k) {
  if (cells[k]) return cells[k];
  const {colonies} = reefShape(k), found = new Map(), size = living.every;
  const height = c=>-c.y-c.tall;
  for (const c of colonies) {
    if (c.size>1) continue;
    const key = Math.floor(c.x/size)+','+Math.floor(c.z/size), patch = found.get(key);
    if (!patch) found.set(key,{home:c,all:[c]});
    else {
      patch.all.push(c);
      if (c.r*c.tall>patch.home.r*patch.home.tall) patch.home = c;
    }
  }
  return cells[k] = [...found.values()].map(({home,all})=>({home,top:height(home),all:all.slice(0,14)}));
}

function onReef(place) {
  const {x,z,yaw,k} = place, shape = reefShape(k), sin = Math.sin(yaw), cos = Math.cos(yaw), found = [];
  const floor = (px,pz)=>{
    const u = px-x, v = pz-z;
    return Math.min(shape.top(u*cos-v*sin,u*sin+v*cos),sandDepth(-pz));
  };
  const world = (u,v)=>onBank(place,u,v);
  const random = chanceOn(place,9176), patch = patchOn(place);
  for (const {home,top:crown,all} of patchesOf(k)) {
    const deep = smooth(15,27,crown);
    if (random()<deep*.75) continue;
    const kind = weigh(crown>7 ? slope : top,random()), way = wayOf(kind,random), [px,pz] = world(home.x,home.z);
    const spots = all.map((c,i)=>{
      const a = i*2.4+random(), away = way==='graze' ? c.r*.85+.14 : c.r+.12;
      const [sx,sz] = world(c.x+away*Math.sin(a),c.z-away*Math.cos(a));
      // Feeding fish face the coral, near the top of it. Hiding ones go down beside it.
      return [sx,way==='graze' ? -c.y-c.tall*.85 : -c.y-c.tall*.12,sz,a-yaw+Math.PI];
    });
    const group = haunt(random,kind,way,{x:px,z:pz,floor,spots,depth:Math.max(1,crown-(way==='cloud' ? .6+(crown>5 ? 1.7 : .75)*random() : .45)),wide:.9+home.r*.5});
    // Not many fish stay where the coral has turned white.
    if (patch && Math.hypot(px-patch.x,pz-patch.z)<patch.r+1 && pick(px,pz)>bleaching.fish) continue;
    found.push(group);
  }
  // Schools go round and round over the coral, or along beside it.
  const holes = hollowsOf(place).filter(h=>h.floor<21), {box:[left,back,right,front]} = shape.kind;
  const many = Math.max(4,Math.round(patchesOf(k).length*living.every**2/living.school**2));
  for (let i=0; i<many; i++) {
    const h = holes[Math.floor(random()*holes.length)], half = random()<.5;
    const [cx,cz] = half && h ? [h.x,h.z] : world(left+(right-left)*(.25+.5*random()),back+(front-back)*(.12+.76*random()));
    const kind = weigh(schooling,random()), under = floor(cx,cz);
    found.push(haunt(random,kind,'school',{x:cx,z:cz,floor,depth:Math.max(1.3,Math.min(under,24)-1.3-5*random()**2),
      path:loop(random,5+5*random(),3.2+3*random())}));
  }
  return found;
}

// Groups around tall rocks: over the top, at the ledges and down the sides, with this
// many beside each rock. `clear` says whether a place is far enough from where the
// turtle first swims.
function onRocks(random,rocks,ledges,sides=4,clear=()=>true) {
  const found = [];
  rocks.forEach((rock,i)=>{
    function floor(x,z) {
      let least = sandDepth(-z);
      for (const r of near) if (r.top<least && (x-r.x)**2+(z-r.z)**2<(r.radius*.95)**2) least = r.top;
      return least;
    }
    const near = rocks.filter(r=>Math.hypot(r.x-rock.x,r.z-rock.z)<r.radius+rock.radius+5);
    const own = ledges.filter(l=>Math.hypot(l.x-rock.x,l.z-rock.z)<rock.radius+1.2);
    function add(kind,x,z,depth,wide,spots) {
      if (clear(x,z)) found.push(haunt(random,kind,wayOf(kind,random),{x,z,depth:Math.max(.95,depth),wide,floor,rocks:near,spots}));
    }
    const spots = Array.from({length:8},(_,n)=>{
      const a = n*2.4+random(), r = rock.radius*Math.sqrt((n+.5)/8)*.8, yaw = 6.28*random();
      return [rock.x+r*Math.sin(a),rock.top-.28,rock.z-r*Math.cos(a),yaw];
    });
    if (rock.top>1.7) add(weigh(top,random()),rock.x,rock.z,rock.top-.75-.5*random(),.8+rock.radius*.35,spots);
    // Out from the sides, at a few depths.
    for (let n=0; n<sides; n++) {
      const a = random()*6.28, out = rock.radius+1.1+random(), x = rock.x+out*Math.sin(a), z = rock.z-out*Math.cos(a);
      const depth = Math.min(rock.top+(n%4>1 ? 3+3.6*(n%4)*random() : .3+1.4*random()),sandDepth(-z)-1), ledge = own[Math.floor(random()*own.length)];
      const beside = ledge ? Array.from({length:4},(_,m)=>[ledge.x+.5*Math.sin(m*1.7),ledge.top-.25,ledge.z+.5*Math.cos(m*1.7),6.28*random()]) : spots;
      add(weigh(depth>7 ? slope : top,random()),x,z,depth,.9,beside);
    }
    // And a school that goes round the tall ones.
    const long = rock.radius+1.7, round = Array.from({length:8},(_,n)=>[rock.x+(long+1)*Math.sin(n*.785),rock.z+(long+1)*Math.cos(n*.785)]);
    if (rock.radius>1.6 && random()<.6 && round.every(([x,z])=>clear(x,z))) found.push(haunt(random,weigh(schooling,random()),'school',{x:rock.x,z:rock.z,
      depth:Math.max(1.5,rock.top+.6+2*random()),floor,rocks:near,path:loop(random,long,long)}));
  });
  return found;
}

// The schools that go round a whole bank, in its own axes.
function roundBank(place,random) {
  return [0,1,2,3].map(n=>haunt(random,n%2 ? weigh(schooling,random()) : 'fusilier','school',{x:place.x,z:place.z,floor:()=>Infinity,path:{place,lap:n*1.6}}));
}

function piecesOf(build) {
  const rocks = [], ledges = [], tops = [];
  const footprints = build(({kind,x,y,z,w,h})=>{
    if (kind==='rock') tops.push({x,z,radius:w,top:-y-h});
  });
  for (const p of footprints) {
    const own = tops.filter(t=>Math.hypot(t.x-p.x,t.z-p.z)<.6).sort((a,b)=>b.radius-a.radius)[0];
    if (own) rocks.push(own);
  }
  for (const t of tops) if (!rocks.includes(t)) ledges.push(t);
  return {rocks,ledges};
}
const shelf = piecesOf(emit=>outcrops(true,emit));
const walls = channels.map(style=>piecesOf(emit=>outcrops(false,emit,style)));
const offshore = banks.map(bank=>piecesOf(emit=>buildBank(bank,emit)));

const moved = ({rocks,ledges},move)=>[rocks,ledges].map(list=>list.map(r=>({...r,...move(r)})));
const opening = {key:'opening',...shelf}, visits = new Map();
// The pillars and banks near enough to matter, as tall rocks in the world. Each keeps the same object for good.
export function pillarsNear(swim) {
  const found = [];
  if (Math.abs(swim.z+23)<70 && Math.abs(swim.x)<60) found.push(opening);
  for (const {n,origin,kind} of channelsNear(-swim.z,70)) {
    if (Math.abs(swim.x-12)>70) continue;
    if (!visits.has(n)) {
      const [rocks,ledges] = moved(walls[kind],r=>({z:r.z-origin}));
      visits.set(n,{key:'channel/'+n,n,rocks,ledges});
    }
    found.push(visits.get(n));
  }
  banks.forEach((_,k)=>{
    const place = nearestPlace(k,swim);
    if (!place || Math.hypot(place.x-swim.x,place.z-swim.z)>bankRange) return;
    if (!place.pillars) {
      const [rocks,ledges] = moved(offshore[k],r=>{
        const [x,z] = onBank(place,r.x,r.z);
        return {x,z,top:r.top+place.lower};
      });
      place.pillars = {key:['bank',k,place.i,place.j].join('/'),place,rocks,ledges};
    }
    found.push(place.pillars);
  });
  return found;
}
function hauntsOf({n,place,rocks,ledges}) {
  if (place) {
    const random = chance(577,place.k,place.i,place.j);
    return [...roundBank(place,random),...onRocks(random,rocks,ledges,7)];
  }
  if (n!==undefined) return onRocks(chance(733,n),rocks,ledges);
  return onRocks(chance(311,1),rocks,ledges,4,(x,z)=>Math.abs(x-.6)>4.2);
}
export const groupsNear = swim=>[...reefsInSight(swim).map(place=>place.haunts ??= onReef(place)),
  ...pillarsNear(swim).map(pillars=>pillars.haunts ??= hauntsOf(pillars))].flat();

// The same for a group of small fish. It shares the coral of a group that's already there.
export function joinReef(kind,place) {
  const groups = place.haunts ??= onReef(place), had = groups.find(g=>g.kind===kind);
  if (had) return had;
  const host = groups.find(g=>g.spots.length);
  if (!host) return null;
  const random = chance(9002,...[...place.id+kind].map(c=>c.charCodeAt(0))), {x,z,depth,wide,floor,rocks,spots} = host;
  const group = haunt(random,kind,fishes[kind].ways ? wayOf(kind,random) : 'cloud',{x,z,depth,wide,floor,rocks,spots});
  groups.push(group);
  return group;
}

// Fish circle around a bank at the height of its crests, and part around the
// tallest ones. Returns [x, depth, z].
export function roundTheBank(place,n,time,lap=0) {
  const {bank,k,lower} = place, {depths,bend} = bank, half = (depths.length-1)/2;
  const mean = depths.reduce((a,b)=>a+b)/depths.length, a = pick(n,k), b = pick(n*3+1,k);
  const w = time*.085+lap+k*2.1+place.i+place.j*1.7;
  const u = (half*4.2+5.5)*Math.sin(w)+2.8*(a+b-1)+.16*Math.sin(time*.9+n);
  let v = 6.6*Math.cos(w)+2.5*(a-b)+.16*Math.cos(time*1.1+n*1.7);
  let depth = Math.max(1.8,mean-2.2+.8*Math.sin(w*1.3))+(a*b-.25)*1.7+.1*Math.sin(time*1.3+n*2);
  for (let i=0; i<depths.length; i++) {
    const e = 2*i/(depths.length-1)-1, du = u-(i-half)*4.2, dv = v-bend*e*e, r = Math.hypot(du,dv)+.001;
    const inside = smooth(-1.1,.1,depth-depths[i])*smooth(4.9,2.4,r);
    v += inside*(dv<0 ? -1 : 1)*(4.5-Math.min(4.5,Math.abs(dv)))*.75;
  }
  depth = Math.max(.9,depth);
  const [x,z] = onBank(place,u,v);
  return [x,depth+lower,z];
}

// Where a fish would be if nothing disturbed it, as [x, depth, z], with how fast it
// goes there, and which way it faces and how far down it tips once it has arrived.
const goal = {x:0,depth:0,z:0,pace:0,yaw:undefined,tip:0};
function head(h,f,time) {
  const {a,b,c,n} = f, {x,z,depth,wide,way} = h;
  goal.yaw = undefined;
  goal.tip = 0;
  if (way==='cloud') {
    // Each keeps its own station, and now and then darts to another.
    const long = 2.5+4*a, turn = Math.floor(time/long+b*7), p = pick(n,turn+h.seed), q = pick(n+31,turn), s = pick(n+57,turn);
    const r = wide*1.7*Math.sqrt(p), w = q*6.283;
    goal.x = x+r*Math.sin(w)+.12*Math.sin(time*1.1+n);
    goal.z = z-r*Math.cos(w)+.12*Math.cos(time*.9+n*2);
    goal.depth = depth-(s-.35)*(1.1+wide*.55)*(1-.3*p)+.07*Math.sin(time*1.7+n*1.3);
    goal.pace = 1.5;
    goal.yaw = h.face+.5*(q-.5)+.35*Math.sin(time*.4+n);
  } else if (way==='school') {
    const {place,lap,long,across,turn,way:round,speed} = h.path;
    if (place) [goal.x,goal.depth,goal.z] = roundTheBank(place,n,time,lap);
    else {
      // They follow one behind another round a bent loop, so the school stretches and bunches up.
      const rate = round*speed/((long+across)/2), w = time*rate+h.seed-round*(.5*a), sin = Math.sin(turn), cos = Math.cos(turn);
      const u = (long+1.5*(b-.5))*Math.sin(w)+.12*Math.sin(time*1.3+n), v = (across+1.9*(c-.5))*Math.cos(w)+1.2*Math.sin(2*w+turn);
      goal.x = x+u*cos+v*sin;
      goal.z = z-u*sin+v*cos;
      const under = h.floor(goal.x,goal.z)-living.crest;
      goal.depth = Math.min(depth+.5*Math.sin(w*2+1),under)-1.3*(b*c)-.1*Math.sin(time*1.9+n);
    }
    goal.pace = 2.6;
  } else if (way==='graze') {
    // From one piece of coral to the next, with a few pecks at each.
    const long = 5+4*a, at = time/long+b*5, spot = h.spots[Math.floor(pick(n,Math.floor(at)+h.seed)*h.spots.length)];
    const peck = Math.max(0,Math.sin(time*(5+3*c)))*Math.max(0,Math.sin(time*.9+n*3)), side = spot[3]+(b-.5);
    goal.x = spot[0]+.07*peck*Math.sin(side)+.22*(c-.5);
    goal.z = spot[2]-.07*peck*Math.cos(side)+.22*(a-.5);
    goal.depth = spot[1]-.10+.05*peck;
    goal.pace = 1.1;
    goal.yaw = side;
    goal.tip = -.55-.3*peck;
  } else if (way==='dart') {
    // Down beside the coral, then out again.
    const long = 1.3+1.9*a, turn = Math.floor(time/long+b*9), out = turn%2, spot = h.spots[Math.floor(pick(n,(turn>>1)+h.seed)*h.spots.length)];
    const w = pick(n+9,turn)*6.283;
    goal.x = spot[0]+out*.7*Math.sin(w);
    goal.z = spot[2]+out*.7*Math.cos(w);
    goal.depth = spot[1]-out*(.55+.7*c);
    goal.pace = 3.4;
    goal.yaw = w+.3*Math.sin(time+n);
  } else if (way==='chase') {
    // The first leads and the others follow, faster and slower together.
    const t = time-n*.32, w = t*1.05+.7*Math.sin(t*.8)+h.seed, r = wide+.9;
    goal.x = x+r*Math.sin(w)+.7*Math.sin(w*2.3);
    goal.z = z+r*Math.cos(w*1.31+1)+.5*Math.cos(w*2.9);
    goal.depth = Math.min(depth,h.floor(goal.x,goal.z)-.15)-.35-.35*Math.sin(w*1.7);
    goal.pace = 4.2;
  } else {
    // Round and round its own coral, never far.
    const w = time*(.35+.2*a)*(b<.5 ? -1 : 1)+n*2.1+h.seed, r = wide*(.55+.4*c);
    goal.x = x+r*Math.sin(w)+.15*Math.sin(time*.8+n);
    goal.z = z+r*Math.cos(w);
    goal.depth = depth-.12-.25*c-.16*Math.sin(time*.7+n*2);
    goal.pace = 1.1;
  }
}

// The fish of one group. `place` puts each where it starts.
export function join(h,time,place=f=>settle(h,f,time)) {
  const fish = [];
  for (let n=0; n<h.count; n++) {
    const a = pick(n+1,h.seed), b = pick(n+17,h.seed+3), c = pick(n+41,h.seed+7);
    const f = {kind:h.kind,n,a,b,c,long:between(fishes[h.kind].long,c),x:0,depth:0,z:0,vx:0,vy:0,vz:0,yaw:0,pitch:0,bend:0,
      beat:a*6.28,rate:0,swing:wriggle.swing[0],shade:.88+.24*b,east:0,south:0};
    place(f);
    fish.push(f);
  }
  return fish;
}
// Already where it would be by now, and on its way.
function settle(h,f,time) {
  head(h,f,time);
  const {x,z,depth,yaw,tip} = goal;
  Object.assign(f,{x,z,depth,yaw:yaw ?? 0,pitch:tip});
  if (h.way==='cloud' || h.way==='graze') return;
  head(h,f,time+.15);
  f.vx = clamp((goal.x-x)/.15,-3,3);
  f.vz = clamp((goal.z-z)/.15,-3,3);
  f.yaw = goal.yaw ?? Math.atan2(f.vx,-f.vz);
}

// Ease one fish towards where it wants to go, turning its body to match. `quick` is
// how sharply it can change, for each second.
export function steer(f,vx,vy,vz,dt,quick,yaw,tip=0) {
  const k = 1-Math.exp(-quick*dt);
  f.vx += (vx-f.vx)*k;
  f.vy += (vy-f.vy)*k;
  f.vz += (vz-f.vz)*k;
  f.x += f.vx*dt;
  f.depth += f.vy*dt;
  f.z += f.vz*dt;
  const speed = Math.hypot(f.vx,f.vz), all = Math.hypot(speed,f.vy), going = smooth(.12,.45,speed);
  const swung = turned((yaw!==undefined && going<.5 ? yaw : Math.atan2(f.vx,-f.vz))-f.yaw)*(1-Math.exp(-(5+quick)*dt));
  if (all>.02 || yaw!==undefined) f.yaw += swung;
  f.bend += (clamp(-swung/Math.max(dt,.001)*.03,-.13,.13)-f.bend)*(1-Math.exp(-8*dt));
  f.pitch += ((going>.5 ? clamp(Math.atan2(-f.vy,speed+.2),-.9,.9) : tip)-f.pitch)*(1-Math.exp(-6*dt));
  const {rest,swim,dash,swing:[small,big]} = wriggle, pace = all/(f.long*4);
  f.rate = pace<1 ? rest+(swim-rest)*pace : Math.min(dash,swim+(pace-1)*1.5);
  f.beat += 2*Math.PI*dt*f.rate;
  f.swing += (small+(big-small)*clamp(pace/2,0,1)-f.swing)*(1-Math.exp(-8*dt));
}

// The water moves a fish a little way, on top of its own swimming.
function sway(h,f,time) {
  const water = flow(f.x,f.z,f.depth,time), much = surge.follows[h.way], {east,south} = f;
  f.east = much*water.x;
  f.south = much*water.z;
  f.x += f.east-east;
  f.z += f.south-south;
}

// How much a fish minds the turtle, and the way it swims off: out to the side of the
// turtle's way, on whichever side it already is, and a little ahead.
const flight = {fear:0,x:0,depth:0,z:0};
export function flee(f,swim,speed,sin,cos) {
  const dx = f.x-swim.x, dz = f.z-swim.z, down = f.depth-swim.depth, reach = shy.near+shy.sooner*speed;
  flight.fear = 0;
  const along = dx*sin-dz*cos;
  if (Math.abs(dx)>reach || Math.abs(dz)>reach || along<-1.2) return flight;
  const across = dx*cos+dz*sin, away = Math.hypot(Math.max(0,along-.6),across,down);
  if (away>=reach) return flight;
  flight.fear = smooth(reach,reach*.55,away);
  const side = Math.abs(across)>.25 ? Math.sign(across) : f.n%2 ? 1 : -1, go = shy.burst+shy.quicker*speed;
  const out = .86*side*go, on = .42*go;
  flight.x = out*cos+on*sin;
  flight.z = out*sin-on*cos;
  flight.depth = clamp(down,-1,1)*.35*go;
  return flight;
}

// Keep a fish out of a rock, by moving it to the side.
export function around(f,{x,z,radius}) {
  const dx = f.x-x, dz = f.z-z, d = Math.hypot(dx,dz);
  if (d>=radius) return;
  f.x += dx/(d+.01)*(radius-d);
  f.z += dz/(d+.01)*(radius-d);
}

// Keep a fish out of the turtle, wherever it was going.
export function apart(f,swim) {
  const dx = f.x-swim.x, dz = f.z-swim.z, dy = f.depth-swim.depth, d = Math.hypot(dx,dy,dz);
  if (d>=shy.keep) return;
  const push = (shy.keep-d)/Math.max(.001,d);
  f.x += dx*push;
  f.z += dz*push;
  f.depth += dy*push;
  const short = shy.keep-Math.hypot(f.x-swim.x,f.depth-swim.depth,f.z-swim.z);
  if (short>.001) f.depth += (dy<0 ? -1 : 1)*short;
}

export class ReefFish {
  groups = []; // The ones near enough to see. Each has its `fish`.
  #at = null; #look = 0; #low = false; #turn = 0; #posing = null;

  // Look over every kind of reef now, so nothing slow happens in the middle of a dive.
  constructor() { for (const k of kinds.keys()) patchesOf(k); }

  reset() {
    for (const h of this.groups) h.fish = null;
    this.groups = [];
    this.#at = null;
  }

  // `visit` hears about every fish that's near enough to draw, and how big it looks
  // from 0 to 1, as it fades away in the distance. `asked` is one that a camera is looking at,
  // and it turns to that once there's an `eye`, which is where the camera is.
  advance(swim,time,dt,economy,visit=()=>{},asked=null,eye=null) {
    this.#posing = asked ? {f:asked,eye,pose:eye && ((this.#posing?.f===asked && this.#posing.pose) || new Pose(asked.kind))} : null;
    const level = economy ? 'low' : 'high', sight = living.sight[level], share = living.share[level];
    this.#look -= dt;
    if (!this.#at || this.#look<=0 || this.#low!==economy || Math.hypot(swim.x-this.#at.x,swim.z-this.#at.z)>1.5) this.#gather(swim,time,sight,share,living.most[level],asked);
    this.#low = economy;
    const speed = swim.speed, sin = Math.sin(swim.heading), cos = Math.cos(swim.heading), near = Math.max(8,2*(shy.near+shy.sooner*speed));
    // At 30 frames a second, a fish that moved on every other one would look jerky.
    const saving = dt<.025;
    this.#turn ^= 1;
    for (const h of this.groups) {
      const count = Math.ceil(h.fish.length*share), away = Math.hypot(h.x-swim.x,h.z-swim.z)-h.span, close = away<near;
      h.owed += dt;
      h.seen = clamp(h.seen+(h.going ? -dt : dt)/living.fade,0,1);
      const go = !saving || away<living.far || this.#posing && h.fish.includes(this.#posing.f) || h.seed%2===this.#turn ? h.owed : 0;
      if (go) h.owed = 0;
      for (const [n,f] of h.fish.entries()) {
        // The one being looked at stays, even if the game has just changed to drawing fewer.
        if (n>=count && f!==asked) continue;
        if (go) this.#move(h,f,time,go,close,swim,speed,sin,cos);
        const away = Math.hypot(f.x-swim.x,f.z-swim.z,f.depth-swim.depth), size = f===asked ? 1 : h.seen*smooth(sight,sight*.8,away);
        f.whole = f===asked;
        f.shown = size>.5; // Big enough to pick out.
        if (size) visit(f,size);
      }
    }
  }

  // Wake the groups that have come into sight, nearest first, and forget the ones that
  // have gone.
  #gather(swim,time,sight,share,most,asked) {
    const fresh = !this.#at; // A dive starts with its fish already there.
    this.#at = {x:swim.x,z:swim.z};
    this.#look = 1;
    const reach = h=>Math.hypot(h.x-swim.x,h.z-swim.z)-h.span;
    const wanted = [], had = new Set(this.groups);
    let total = 0;
    for (const [h,away] of groupsNear(swim).map(h=>[h,reach(h)]).filter(([h,away])=>away<sight+(had.has(h) ? 4 : 0)).sort((a,b)=>a[1]-b[1])) {
      total += Math.ceil(h.count*share);
      if (total>most) break;
      wanted.push(h);
    }
    const stays = asked && this.groups.find(h=>h.fish.includes(asked));
    if (stays && !wanted.includes(stays)) wanted.push(stays);
    const keep = new Set(wanted), leaving = [];
    for (const h of had) {
      h.going = !keep.has(h);
      if (!h.going) continue;
      if (h.seen && reach(h)<sight) leaving.push(h);
      else h.fish = null;
    }
    for (const h of wanted) if (!had.has(h)) {
      Object.assign(h,{fish:join(h,time),owed:0,going:false,seen:Number(fresh)});
      for (const f of h.fish) {
        sway(h,f,time);
        this.#clear(h,f);
      }
    }
    this.groups = [...wanted,...leaving];
  }

  #move(h,f,time,dt,close,swim,speed,sin,cos) {
    if (f===this.#posing?.f) {
      const {eye,pose} = this.#posing, quick = 5;
      const top = Math.min(h.floor(f.x,f.z),...h.rocks.filter(r=>Math.hypot(r.x-f.x,r.z-f.z)<r.radius+.3).map(r=>r.top))-posing.rises;
      sway(h,f,time);
      const rise = clamp((top-f.depth)*2.5,-.8,0);
      // It waits here for the camera, or that could find it behind some coral.
      if (!pose) {
        steer(f,0,rise,0,dt,quick,f.yaw);
        return this.#clear(h,f);
      }
      const yaw = f.yaw+pose.turn(f,eye,dt);
      steer(f,pose.speed*Math.sin(f.yaw),rise,-pose.speed*Math.cos(f.yaw),dt,quick,f.yaw+pose.spin/(5+quick));
      f.yaw = yaw; // One that was darting off mustn't swing round to the way it was going.
      return this.#clear(h,f);
    }
    head(h,f,time);
    sway(h,f,time);
    const dx = goal.x+f.east-f.x, dy = goal.depth-f.depth, dz = goal.z+f.south-f.z, d = Math.hypot(dx,dy,dz)+1e-6;
    const pace = Math.min(goal.pace,d*3.2)/d;
    let vx = dx*pace, vy = dy*pace, vz = dz*pace, fear = 0;
    if (close) {
      const flight = flee(f,swim,speed,sin,cos);
      fear = flight.fear;
      if (fear) {
        vx += (flight.x-vx)*fear;
        vy += (flight.depth-vy)*fear;
        vz += (flight.z-vz)*fear;
      }
    }
    const settled = !fear && d<.35;
    steer(f,vx,vy,vz,dt,fear ? 11 : goal.pace>3 ? 9 : 4.5,settled ? goal.yaw : undefined,settled ? goal.tip : 0);
    this.#clear(h,f);
    if (close) apart(f,swim);
  }

  // Not through the coral, the rocks, the sand or the surface. One that's hiding or
  // feeding goes right up to the coral.
  #clear(h,f) {
    for (const r of h.rocks) {
      const dx = f.x-r.x, dz = f.z-r.z;
      if (f.depth<r.top-.12 || dx*dx+dz*dz>=r.radius*r.radius) continue;
      if (f.depth<r.top+.5) f.depth = r.top-.12;
      else around(f,r);
    }
    const under = h.floor(f.x,f.z)+(h.way==='dart' ? .45 : h.way==='graze' ? .12 : -.12);
    f.depth = clamp(f.depth,.55,Math.max(.6,Math.min(under,sandDepth(-f.z)-.14)));
  }
}
