import { staying } from './alongside.js';
import { beats } from './dolphin.js';
import { inView } from './encounters.js';
import { gazeAt } from '../people/meeting.js';
import { randomSource } from '../sea/outcrops.js';
import { between, turned } from '../sea/sand.js';
import { bottom, clamp, from, near, place, rocksAround, roomFor, sandDepth, smooth, step, turnRate } from '../turtle/swim.js';

// A pod of dolphins that races in from one side, plays round the turtle and races off again.
// The dolphins do all the work of staying close. Nothing here changes how the turtle swims.
// Every value that sets when they come and what they do is here. Distances are in metres and
// times in seconds.
export const podding = {
  first:[40,65], // The first visit is this far into a dive, picked at random,
  again:[80,120], // and the next is this long after one has gone,
  turned:[30,50], // or this long when the turtle turned away from it or something else came first.
  soon:4, // The same when trying it.
  retry:.5, // The wait to look again when something else is going on, or there's no room.
  air:42, // The least oxygen for them to set out. A whole visit takes about 25.
  many:[9,12], few:[6,7], // How many there are, and how many for a slower phone.
  start:[36,34], // They start this far ahead of the turtle and to one side, out of sight.
  racing:12.8, // The fastest they swim beside the turtle in a race, which is a little faster than it does.
  tricks:[2.6,4.4], // Seconds between one of them rolling or coming up for a breath in a race, and the next.
  fast:9.6, // As they race in and off again,
  lively:9, // and the most as they play.
  joined:9, // They start to play once most of them are this near,
  late:7, // or after this long.
  plays:20,
  away:[1.9,1.1], // The turtle has turned away once it's this many radians from the way it was going and still turns hard, for this long.
  steady:.6, // They set out while it's turning less than this, from 0 to 1.
  room:7, // Open water round the turtle for them to set out,
  onward:[10,20,30,42], // and this far on.
  tight:2.8, // They leave when a reef is this close to the turtle.
  sand:9, // The least depth of water, and
  under:3, // the least below the turtle.
  leap:[5.2,9], // They only leap while the turtle is no deeper than this, on a wide screen and on a narrow one.
  range:47 // Out of sight.
};
export const most = podding.many[1];
// The space they keep clear: round the turtle and back to the camera, and above it, so the way up
// to the air is always open.
const clear = {round:1.75, behind:-4.6, front:1.9, side:1.8, ahead:8.5};
// Where each one swims: ahead, to the right and further down. The first few are the nearest, so a
// small pod is still all round the turtle. The third has her calf beside her.
const places = [[3.7,2.1,-.1],[4.9,-2.3,.15],[6.4,3.3,.6],[0,0,0],[7.4,-1.0,1.1],[9.2,1.5,-.4],[5.4,-3.7,-.7],[10.4,-2.7,.4],[8.0,4.4,-1.0],[11.4,2.6,1.2],[3.0,-3.1,1.1],[12.6,-.4,.3]];
const mother = 2, baby = 3, small = .53;
// Where they swim in a parade: higher and further out, because other turtles are beside the turtle. They leap as often as they can.
const marching = [[5.5,4.4,-1.1],[6.6,-4.6,-.9],[9,4,-1.7],[0,0,0],[10.5,-3.5,-1.5],[12.5,1.7,-2],[8,-5.6,.2],[14,-1.7,-1.3],[11.5,5.4,.4]];
const tricks = [[.4,'leap'],[1.2,'roll'],[2.2,'leap'],[3.4,'bob'],[4.4,'leap'],[5.3,'cross'],[6.4,'roll'],[7.4,'leap'],[8.5,'bob']], round = 9.5;
// Where they swim in a race, which is out to the sides, so the way ahead and the fish are clear. They come from behind.
const under = {down:1.9, behind:-3, front:9, wide:2.2, near:1.5}; // Where one that's about to cross the way ahead goes.
const lanes = [[3.4,3.3,.1],[4.6,-3.5,.3],[6.8,4.6,-.3],[8,-4.9,-.2],[1.2,-4.6,.8],[.6,4.9,.9]], behind = 15;
// What they do, by how far into the visit it starts. A leap is a roll when the turtle is deep.
const acts = [[.5,'bob'],[1.4,'roll'],[2.4,'leap'],[3.3,'cross'],[4.6,'wave'],[6.2,'leap'],[7.4,'bob'],[8.6,'roll'],[9.6,'leap'],[10.4,'cross'],
  [11.6,'wave'],[12.8,'gaze'],[13.8,'leap'],[15,'bob'],[16,'roll'],[17,'leap'],[17.8,'cross']];
const lasts = {bob:2.8, roll:1.5, cross:2.4, wave:5, gaze:3, leap:6, breathe:2.2};
// How deep a leap starts and how fast it goes. It's this far ahead, where it can be seen from below.
// A wide screen shows less of what's above, so there it's further ahead the deeper the turtle is.
const jump = {depth:2.3, up:5.7, along:7.2, ahead:[10.5,17], wide:3.3};

export class Pod {
  // '' for none about, then 'coming', 'playing' and 'leaving', or 'racing' and 'leaving'.
  state = '';
  members = [];
  age = 0; // How long this state has lasted.
  side = 1; // The side they came from: 1 is the right and -1 is the left.
  near = 0; // How close they are, from 0 to 1, for the sound of them,
  pan = 0; // and which side most of it comes from, from -1 on the left to 1.
  // What the turtle does about one that waves, in the same terms as a Meeting. `motion.js` uses either.
  nuzzle = 0; toward = 0;
  wave = 0;
  flipper = 1;
  gaze = 0;
  company = []; // Any other animals to keep clear of.
  #parade = false; #random; #clock = 0; #due; #look = 0; #soon; #frame = null; #course = 0; #apart = 0; #tight = 0; #rocks = []; #check = 0; #acts = []; #friend = null; #waved = null; #exit = 0; #urgent = false; #narrow = 0; #trick = 0;

  // `soon` brings them early, for trying it.
  constructor(seed=1,soon=false) {
    this.#random = randomSource(1+Math.abs(Math.round(seed)*16807%2147483646));
    for (let i=0; i<5; i++) this.#random();
    this.#soon = soon;
    this.#due = soon ? podding.soon : between(podding.first,this.#random());
  }

  // While this is true, no other animal should come and no race should start.
  get busy() { return this.state==='coming' || this.state==='playing'; }
  // Whether it's time for a visit.
  get due() { return !this.state && this.#clock>=this.#due; }
  // Seconds until the next visit is due.
  get wait() { return this.busy ? podding.again[0] : Math.max(0,this.#due-this.#clock); }
  set wait(seconds) { this.#due = this.#clock+seconds; }

  // Come now for a parade, if there's room, and stay until `part`. Returns whether they're on their way.
  call(body,few) {
    if (this.state) return false;
    this.#parade = true;
    return this.#parade = !!this.#begin(body,few);
  }
  part(body) { if (this.busy) this.#leave(body); }

  // `quiet` is true when nothing else is going on, `turn` when it's this pod's turn to look for room, `urgent` when the turtle needs air or is
  // breathing, `other` when something that matters more has started, and `air` is how much it
  // has. `race` is true in a race that they swim in. `few` is for a slower phone, `narrow` is how narrow the screen is and `calm` is for
  // reduced motion. `on` hears about breaths and splashes. Call this on every step of a dive.
  advance(body,{quiet,turn=true,urgent=false,other=false,race=false,air=90,few=false,narrow=0,calm=false},on=()=>{}) {
    this.#clock += step;
    this.age += step;
    this.#urgent = urgent;
    this.#narrow = narrow;
    if (this.busy && (urgent || other) || this.state==='racing' && (urgent || !race)) this.#leave(body);
    if (!this.state && race && !urgent) this.#join(body,few);
    if (!this.state) {
      if (this.due && turn && quiet && !urgent && !other && air>=podding.air && this.#clock>=this.#look) {
        this.#look = this.#clock+podding.retry;
        this.#begin(body,few);
      }
      return this.#settle(body);
    }
    const frame = this.#frame;
    Object.assign(frame,{x:body.x,z:body.z,yaw:near(frame.yaw,body.heading,step,.4),depth:near(frame.depth,body.depth,step,.45),
      busy:near(frame.busy,Math.min(1,Math.abs(body.turn)+.7*Math.abs(body.push)/4),step,body.turn ? .35 : 1.2)});
    this.#survey(body);
    if (this.state==='coming') {
      const close = this.members.filter(m=>m.distance<podding.joined).length;
      if (close>.7*this.members.length || this.age>podding.late) {
        this.#acts = (this.#parade ? Array.from({length:6*tricks.length},(_,i)=>[tricks[i%tricks.length][0]+round*Math.floor(i/tricks.length),tricks[i%tricks.length][1]]) : acts).map(([at,kind])=>[at+.5*this.#random(),kind]);
        // One of them always waves, and sometimes another does later.
        if (!this.#parade && this.#random()<.4) this.#acts = this.#acts.filter(([at,kind])=>kind!=='wave' || at<8);
        this.#go('playing');
      }
    } else if (this.state==='playing') this.#play(body,calm);
    else if (this.state==='racing' && this.age>=this.#trick) {
      this.#trick = this.age+between(podding.tricks,this.#random());
      if (body.depth<5 && this.#random()<.5) this.#start('breathe',body,calm);
      else if (!calm) this.#start('roll',body,calm);
    }
    for (const m of this.members) this.#move(m,body,on);
    if (this.state==='leaving' && this.members.every(m=>m.distance>podding.range)) {
      this.members = [];
      this.#parade = false;
      this.#go('');
    }
    this.#settle(body);
  }

  #go(state) {
    this.state = state;
    this.age = 0;
  }

  // Set out from one side, out of sight, where there's room for all of it.
  #begin(body,few) {
    const random = this.#random;
    if (Math.abs(body.turn)>podding.steady || body.avoid) return false;
    const here = {...body,yaw:body.heading}, open = (p,room)=>sandDepth(-p.z)>=Math.max(podding.sand,p.depth+podding.under) && roomFor(p,room,p.depth+1);
    if (!open(here,podding.room) || !podding.onward.every(far=>open(place(here,far,0),4.5))) return false;
    const first = random()<.5 ? -1 : 1, [ahead,side] = podding.start;
    const way = [first,-first].find(way=>[.15,.3,.45,.6,.75,.9,1].every(t=>open(place(here,ahead-8*(1-t),way*side*t),3)));
    if (!way) return false;
    const count = Math.round(between(few ? podding.few : podding.many,random()));
    this.side = way;
    this.#gather(here,(this.#parade ? marching : places).slice(0,count),0,()=>place(here,ahead+7*(random()-.5),way*(side+6*random()),3*(random()-.5)),body.heading-way*2);
    this.#go('coming');
    return true;
  }

  // They come up on both sides from behind the turtle, for a race.
  #join(body,few) {
    const here = {...body,yaw:body.heading};
    this.side = 1;
    this.#gather(here,lanes.slice(0,few ? 4 : lanes.length),baby+1,([ahead,side,down])=>place(here,ahead-behind,side*1.3,down),body.heading);
    this.#trick = podding.tricks[1];
    this.#go('racing');
  }

  // A pod with a place for each `spot`, and `at` says where each one starts. `first` is the number of the first.
  #gather(here,spots,first,at,yaw) {
    const random = this.#random;
    this.#frame = {...here,busy:0};
    this.#course = here.heading;
    this.#apart = this.#tight = this.#check = 0;
    this.#friend = null;
    this.members = spots.map((spot,k)=>{
      const p = at(spot), i = first+k;
      return {x:p.x,z:p.z,depth:clamp(p.depth,1,sandDepth(-p.z)-1.5),yaw,pitch:0,roll:0,scale:i===baby ? small : .9+.15*random(),beat:7*random(),effort:1,way:yaw,last:yaw,curve:0,arch:0,flipper:0,wag:0,
        own:i,seat:[...spot],at:[...spot],speed:podding.fast,vx:Math.sin(yaw)*podding.fast,vz:-Math.cos(yaw)*podding.fast,sink:0,level:0,heave:0,lift:0,bank:0,spin:0,turn:0,
        drift:[random(),random(),random()].map(n=>[n*6.28,.35+.5*n]),act:null,distance:Infinity,target:null};
    });
    for (const m of this.members) m.level = m.depth;
  }

  #leave(body) {
    const {heading} = body, urgent = this.#urgent, played = this.state==='racing' || this.state==='playing' && this.age>=podding.plays;
    // Off ahead and to one side, where there's room to see them go.
    const ways = [.55,.85,1.2,.3,1.6].flatMap(n=>[n,-n]).map(n=>heading-this.side*n);
    this.#exit = ways.find(yaw=>[8,16,24,32,40].every(far=>{
      const p = place({...body,yaw},far,0);
      return sandDepth(-p.z)>p.depth+2 && roomFor(p,2.5,p.depth+.5);
    })) ?? ways[0];
    for (const m of this.members) {
      // One in the air has to come down first.
      if (m.act?.kind!=='leap' || !m.act.flying) m.act = null;
      // When the turtle needs air, each goes off on its own side and leaves the way up alone.
      const {side} = from(body,m);
      m.exit = urgent ? heading+(side<0 ? -1 : 1)*(.8+.3*(m.own%3)) : this.#exit+.09*(m.own%5-2);
    }
    this.#due = this.#clock+(this.#soon ? 25 : between(played ? podding.again : podding.turned,this.#random()));
    this.#go('leaving');
  }

  // Look for rocks round them now and then, and whether the turtle is getting short of room.
  #survey(body) {
    if ((this.#check -= step)>0) return;
    this.#check = .3;
    this.#rocks = rocksAround(body,40);
    const tight = body.avoid || !roomFor(body,podding.tight) || sandDepth(-body.z)<podding.sand-2;
    this.#tight = tight ? this.#tight+1 : 0;
    if ((this.busy || this.state==='racing') && this.#tight>(this.#parade ? 14 : 7)) this.#leave(body);
  }

  #play(body,calm) {
    // Turning after a fish is fine. Turning right round means that the turtle would rather go.
    this.#course = near(this.#course,body.heading,step,6);
    this.#apart = Math.abs(body.heading-this.#course)>podding.away[0] ? this.#apart+step*(Math.abs(body.turn)>staying.hard) : 0;
    if (!this.#parade && (this.#apart>podding.away[1] || this.age>=podding.plays)) return this.#leave(body);
    while (this.#acts.length && this.age>=this.#acts[0][0]) this.#start(this.#acts.shift()[1],body,calm);
    // Any of them near the surface comes up for a breath now and then.
    if (body.depth<6 && this.#random()<step*.3 && !this.members.some(m=>m.act?.kind==='breathe')) this.#start('breathe',body,calm);
  }

  #start(kind,body,calm) {
    if (kind==='leap' && body.depth>between(podding.leap,this.#narrow)) kind = 'roll';
    if (calm && ['roll','cross'].includes(kind)) kind = 'gaze';
    const free = this.members.filter(m=>!m.act && m.own!==mother && m.own!==baby);
    const seen = free.filter(m=>inView(body,m.x,m.depth,m.z)), best = (list,score)=>list.reduce((a,b)=>score(b)<score(a) ? b : a,list[0]);
    const close = m=>Math.abs(from(body,m).away-5);
    if (kind==='cross') {
      // Two that are level with each other swap sides, one over and one under.
      const pairs = free.flatMap((a,i)=>free.slice(i+1).map(b=>[a,b])).filter(([a,b])=>a.seat[1]*b.seat[1]<0 && Math.min(a.seat[0],b.seat[0])>4);
      if (!pairs.length) return;
      const [a,b] = best(pairs,([a,b])=>Math.abs(a.seat[0]-b.seat[0])+.3*a.seat[0]);
      [a.seat[1],b.seat[1]] = [b.seat[1],a.seat[1]];
      // Neither goes over the top close to the turtle, where it would be in the way up.
      a.act = {kind,age:0,over:a.seat[0]>clear.ahead ? -.8 : .2};
      b.act = {kind,age:0,over:1.1};
      return;
    }
    let m;
    if (kind==='leap') m = best(free.filter(m=>m.seat[0]>4),m=>Math.abs(from(body,m).ahead-8)+(m.leaps ?? 0)*20);
    else if (kind==='wave') m = best(seen.length ? seen : free,close);
    else m = best((seen.length ? seen : free).filter(m=>m!==this.#waved),m=>close(m)+6*this.#random()) ?? free[0];
    if (!m) return;
    m.act = {kind,age:0,way:from(body,m).side<0 ? -1 : 1};
    if (kind==='leap') m.leaps = (m.leaps ?? 0)+1;
    if (kind==='wave') this.#waved = m;
  }

  // In a race the turtle turns towards them faster than they can get out of its way, so they duck under it. Returns how
  // soon and how nearly one will be in the way, from 0 to 1.
  #crossing(m,body) {
    let most = 0;
    for (const time of [0,.25,.5,.8,1.1]) {
      const turn = body.turn*turnRate*(body.agile ?? 1)*time, mid = body.heading+turn/2;
      const then = {...body,x:body.x+Math.sin(mid)*body.speed*time,z:body.z-Math.cos(mid)*body.speed*time,heading:body.heading+turn};
      const {ahead,side} = from(then,{x:m.x+m.vx*time,z:m.z+m.vz*time,depth:m.depth});
      if (ahead>under.behind && ahead<under.front) most = Math.max(most,smooth(under.wide,under.near,Math.abs(side)));
    }
    return most;
  }

  // Where one is heading for: ahead, to the right and further down from the turtle.
  #goal(m,body) {
    const {act} = m, narrow = this.#narrow, t = this.#clock, squeeze = 1-(this.state==='racing' ? .16 : .27)*narrow;
    let [ahead,side,down] = m.seat;
    side *= squeeze;
    // They close up while the turtle turns or dives, or they'd swing off the edge of the screen.
    if (act?.kind!=='wave') ahead += (4.2+.3*(ahead-4.2)-ahead)*this.#frame.busy*Number(ahead>4.2);
    const wander = m.drift.map(([start,rate])=>Math.sin(start+rate*t));
    ahead += .8*wander[0];
    side += .4*wander[1];
    down += .4*wander[2];
    if (act?.kind==='wave') [ahead,side,down] = [3.2+1.2*narrow,act.way*(2-.4*narrow),-.05];
    else if (act?.kind==='gaze') [ahead,side,down] = [3.4,act.way*2.1,0];
    else if (act?.kind==='cross') down += act.over*Math.sin(Math.PI*clamp(act.age/lasts.cross,0,1));
    else if (act?.kind==='leap') [ahead,side] = [this.#launch(body),act.way*2.4];
    // Until it's well over to its own side, it goes under the way up and not through it.
    if (act?.kind!=='leap' && ahead<clear.ahead && from(body,m).side*Math.sign(side)<clear.side-.2) down = Math.max(down,.4);
    return [ahead,side,down];
  }

  // How far ahead of the turtle a leap is.
  #launch(body) { return between([clamp(jump.wide*body.depth,...jump.ahead),jump.ahead[0]],this.#narrow); }

  #move(m,body,on) {
    const {state} = this, {act} = m, frame = this.#frame, {pitch} = m;
    if (act && (act.age += step)>lasts[act.kind]) m.act = null;
    let vx, vz, level, top = state==='playing' ? podding.lively : state==='racing' ? podding.racing : podding.fast;
    if (state==='leaving') {
      vx = Math.sin(m.exit)*top;
      vz = -Math.cos(m.exit)*top;
      level = this.#urgent ? Math.max(m.level,body.depth+.8) : m.level;
    } else {
      const parent = m.own===baby && this.members[mother];
      let spot;
      if (parent) {
        // The calf swims beside its mother, a little above her and on the side a player can see.
        const inner = from(body,parent).side<0 ? 1 : -1;
        spot = {...place(parent,-.1,inner*.72,-.22),depth:parent.level-.22};
      } else {
        const goal = this.#goal(m,body);
        m.at = m.at.map((n,k)=>near(n,goal[k],step,.45));
        spot = place(frame,...m.at);
      }
      // How fast that place is moving, so they keep up with it and don't trail behind.
      const was = m.target ?? spot, rate = n=>clamp(n/step,-top,top);
      m.sx = near(m.sx ?? body.speed*Math.sin(body.heading),rate(spot.x-was.x),step,.25);
      m.sz = near(m.sz ?? -body.speed*Math.cos(body.heading),rate(spot.z-was.z),step,.25);
      m.target = spot;
      const eager = parent ? 2.2 : 1.5;
      vx = m.sx+(spot.x-m.x)*eager;
      vz = m.sz+(spot.z-m.z)*eager;
      level = spot.depth;
      // One that's up for a breath stays above until it's over to its own side, and one that's below waits to go up.
      const crossing = state==='racing' ? this.#crossing(m,body) : 0;
      if (crossing && m.level<body.depth-1) level = Math.min(level,m.level);
      else level += Math.max(0,body.depth+under.down-level)*crossing;
      if (crossing && act?.kind==='breathe' && m.level>=body.depth-1) m.act = null;
      if (parent) top += 1;
    }
    [vx,vz] = this.#avoid(m,body,vx,vz);
    const flat = Math.hypot(vx,vz), share = Math.min(1,top/(flat || 1));
    vx = vx*share-m.vx;
    vz = vz*share-m.vz;
    const pull = Math.hypot(vx,vz), most = Math.min(1,13*step/(pull || 1),6*step);
    if (act?.flying) {
      // Straight on, and up to speed for the leap before it leaves the water.
      const speed = Math.hypot(m.vx,m.vz) || 1, quick = act.out ? speed : near(speed,jump.along,step,.25);
      m.vx *= quick/speed;
      m.vz *= quick/speed;
    } else {
      m.vx += vx*most;
      m.vz += vz*most;
    }
    m.x += m.vx*step;
    m.z += m.vz*step;
    const speed = Math.hypot(m.vx,m.vz);
    this.#rise(m,body,level,speed,on);
    this.#clear(m,body);
    this.#pose(m,pitch,speed);
    m.distance = Math.hypot(m.x-body.x,m.z-body.z,m.depth-body.depth);
  }

  // Up and down, with its leaps and breaths.
  #rise(m,body,level,speed,on) {
    // A steep reef or the side of a wreck takes a moment to rise over, so look a little way on.
    const {act} = m, floor = Math.max(.6,Math.min(bottom(m.x,m.z),bottom(m.x+.4*m.vx,m.z+.4*m.vz))-.8), roof = .5;
    if (act?.flying) {
      // Out of the water it falls like anything else, and the sea slows it down again.
      m.sink = m.level<0 ? m.sink+9.8*step : act.out ? near(m.sink,1.2,step,.5) : near(m.sink,-jump.up,step,.12);
      const was = m.level;
      m.level += m.sink*step;
      if (was>=0 && m.level<0) {
        act.out = true;
        on('breath',m);
      }
      if (was<0 && m.level>=0) on('splash',m);
      if (act.out && m.level>1.7) m.act = null;
      return;
    }
    if (act?.kind==='leap') {
      level = jump.depth;
      const there = from(body,m).ahead>this.#launch(body)-2.5 || act.age>2.8;
      if (act.age>.9 && there && Math.abs(m.level-level)<.5 && speed>3) {
        act.flying = true;
        return;
      }
    }
    if (act?.kind==='breathe') {
      level = act.age<1.1 ? .12 : 1.6;
      if (!act.done && m.level<.42) {
        act.done = true;
        on('breath',m);
      }
    }
    level = clamp(level,act?.kind==='breathe' ? .12 : roof,floor);
    const steep = Math.max(1.8,speed);
    m.sink = near(m.sink,clamp((level-m.level)*2.3,-steep,steep),step,.2);
    m.level = Math.min(m.level+m.sink*step,Math.max(floor,.6));
  }

  // Bend the way it's going round rocks, the other dolphins and the space it has to leave clear.
  #avoid(m,body,vx,vz) {
    const on = {x:m.x+.55*m.vx,z:m.z+.55*m.vz};
    for (const rock of this.#rocks) {
      const dx = on.x-rock.x, dz = on.z-rock.z, d = Math.hypot(dx,dz) || 1, close = rock.radius+2.2-d;
      if (close<=0) continue;
      vx += dx/d*close*5;
      vz += dz/d*close*5;
    }
    for (const o of [...this.members,...this.company]) {
      if (o===m || m.own===baby && o.own===mother || m.own===mother && o.own===baby) continue;
      const dx = m.x-o.x, dz = m.z-o.z, down = m.level-(o.level ?? o.depth), d = Math.hypot(dx,dz,1.6*down) || 1;
      if (d>1.5) continue;
      vx += dx/d*(1.5-d)*4;
      vz += dz/d*(1.5-d)*4;
    }
    return [vx,vz];
  }

  // Slide it out of the turtle's way, off any rock, and out from between the turtle and the camera.
  #clear(m,body) {
    const {ahead,side} = from(body,m), down = m.level-body.depth, sin = Math.sin(body.heading), cos = Math.cos(body.heading), way = side<0 ? -1 : 1;
    let over = 0;
    if (ahead>clear.behind && ahead<clear.front && Math.abs(down)<clear.round) over = Math.sqrt(clear.round**2-down**2)-Math.abs(side);
    if (ahead>-2 && ahead<clear.ahead && down<-.2) over = Math.max(over,clear.side*smooth(clear.ahead,clear.ahead-2,ahead)*smooth(-.2,-.7,down)-Math.abs(side));
    if (over>0) {
      const move = way*Math.min(over,(this.state==='playing' ? 3.2 : 6)*step*smooth(0,.4,over)+.2*over*step);
      m.x += cos*move;
      m.z += sin*move;
    }
    // A dolphin is long and slim, so two can be nose to tail but not side by side.
    for (const o of this.members) {
      if (o===m) continue;
      const dx = m.x-o.x, dz = m.z-o.z, fore = Math.sin(m.yaw)*dx-Math.cos(m.yaw)*dz, over = Math.cos(m.yaw)*dx+Math.sin(m.yaw)*dz, lower = m.level-o.level;
      const wide = .4*(m.scale+o.scale), d = Math.hypot(fore/2.6,over,lower) || .1;
      if (d>=wide) continue;
      const move = Math.min(1.6*step,(wide-d)*6*step)/d;
      m.x += Math.cos(m.yaw)*over*move;
      m.z += Math.sin(m.yaw)*over*move;
      if (m.level>1) m.level += lower*move;
    }
    for (const rock of this.#rocks) {
      const dx = m.x-rock.x, dz = m.z-rock.z, d = Math.hypot(dx,dz) || 1, inside = rock.radius+.7-d;
      if (inside<=0) continue;
      m.x += dx/d*inside;
      m.z += dz/d*inside;
    }
  }

  // Its body follows from how it moves: it points where it's going, leans into its turns, and beats
  // its tail faster the faster it swims.
  #pose(m,before,speed) {
    const {act} = m, going = Math.atan2(m.vx,-m.vz), t = act?.age ?? 0, ease = (long,time=.35)=>smooth(0,time,t)*smooth(long,long-time,t);
    m.way += clamp(turned(going-m.way)/.09,-3.6,3.6)*step;
    let heave = 0, nod = 0, bank = 0, face = 0, flipper = 0;
    if (act?.kind==='bob') {
      const swing = 2*Math.PI*1.3*t, big = ease(lasts.bob);
      heave = .2*big*Math.sin(swing);
      nod = .42*big*Math.cos(swing);
    } else if (act?.kind==='roll') m.spin = act.way*2*Math.PI*smooth(.05,lasts.roll,t);
    else if (act?.kind==='gaze') {
      // On its side, with an eye on the turtle.
      bank = -act.way*.95*ease(lasts.gaze,.6);
      face = -act.way*.18*ease(lasts.gaze,.6);
    } else if (act?.kind==='wave') {
      const big = smooth(.9,1.5,t)*smooth(lasts.wave,lasts.wave-.7,t);
      bank = -act.way*1.05*big;
      face = -act.way*.5*big;
      flipper = -act.way*big;
      m.wag = Math.sin(2*Math.PI*1.55*(t-.9));
    }
    if (act?.kind!=='roll') m.spin = 0;
    m.heave = near(m.heave,heave,step,.05);
    m.lift = near(m.lift,nod,step,.05);
    m.face = near(m.face ?? 0,face,step,.15);
    m.flipper = near(m.flipper,flipper,step,.08);
    m.yaw = m.way+m.face;
    m.pitch = near(m.pitch-(m.nod ?? 0),clamp(Math.atan2(-m.sink,Math.max(1.5,speed)),-1.1,1.1),step,act?.flying ? .05 : .12)+m.lift;
    m.nod = m.lift;
    m.depth = m.level-m.heave;
    const turn = clamp((m.way-m.last)/step,-4,4), rise = clamp((m.pitch-m.lift-(before-(m.lifted ?? 0)))/step,-4,4);
    m.last = m.way;
    m.lifted = m.lift;
    m.turn = near(m.turn,turn,step,.18);
    m.bank = near(m.bank,clamp(-.62*m.turn,-1.1,1.1)+bank,step,.16);
    m.roll = m.bank+m.spin;
    m.curve = near(m.curve,clamp(1.5*m.turn/Math.max(3,speed),-.38,.38),step,.12);
    m.arch = near(m.arch,clamp(1.5*rise/Math.max(3,speed),-.42,.42),step,.12);
    // It beats hard to speed up, and now and then glides.
    const gain = clamp((speed-(m.speed ?? speed))/step/6,0,.5), glide = .72+.28*Math.sin(this.#clock*.9+m.drift[0][0]*3);
    m.speed = speed;
    const effort = m.level<0 ? .25 : act?.kind==='wave' ? .55 : clamp(.42+.055*speed+gain,.3,1.1)*(this.state==='playing' ? glide : 1);
    m.effort = near(m.effort,effort,step,.25);
    m.beat += 2*Math.PI*beats(speed)*step/Math.sqrt(m.scale);
  }

  // The turtle waves back to the one that's waving, with the flipper on that side.
  #settle(body) {
    const m = this.#waved, waving = this.state==='playing' && m?.act?.kind==='wave' && m.act.age>1.3 && m.act.age<lasts.wave-.3;
    if (waving && !this.#friend) {
      // The screen faces the way the turtle's yaw does, which is a little behind its heading.
      this.#friend = m;
      this.flipper = from(body,m,body.yaw).side<0 ? -1 : 1;
      this.gaze = gazeAt(body,m,this.flipper);
    }
    if (this.#friend?.act) this.gaze = near(this.gaze,gazeAt(body,this.#friend,this.flipper),step,.25);
    const still = waving && this.#friend===m && this.flipper*from(body,m,body.yaw).side>0;
    this.wave = near(this.wave,Number(still),step,this.#urgent || waving && !still ? .12 : .28);
    if (this.wave<.001) {
      this.wave = 0;
      if (!waving) this.#friend = null;
    }
    if (this.members.length) this.pan = near(this.pan,clamp(this.members.reduce((sum,m)=>sum+from(body,m).side/m.distance,0)/this.members.length,-1,1),step,.3);
    this.near = this.members.length ? smooth(podding.range,5,Math.min(...this.members.map(m=>m.distance))) : 0;
  }
}
