import { randomSource } from '../sea/outcrops.js';
import { danger, view as camera } from '../rides/race.js';
import { cameraReach, smooth } from '../turtle/swim.js';

// A stand-in for a person who follows the fish. They see everything a quarter
// of a second late, judge heights and angles roughly, and can't tap a key for
// less than a tenth of a second. `game` has the modules to play with, so the
// same person can play two versions of the game. With `Race` they go for the
// rainbow fish and its race as well, and `Encounters` only sets when animals are about.
// `steer` can take over the keys, by returning [across, up]. With `touch`, `hand`
// turns what they'd like into what their hand does to the controls. `screen` is the
// width and height of what they play on, and then they only go for fish they can see.
// `slow` is how many times slower and rougher they are than usual.
const press = .1, gap = .08; // The shortest press, and the shortest wait before the next.

// The view from main.js, as an angle from the middle to one side.
function sight([width,height],rush) {
  const narrow = smooth(1.08,.43,width/height), up = (59+22*narrow+camera.wider*rush)*Math.PI/360;
  return {side:Math.atan(Math.tan(up)*width/height), behind:2.32+(cameraReach-2.32)*narrow};
}

function person(seed) {
  const next = randomSource(seed*7919+13);
  for (let i=0; i<5; i++) next();
  return {next, reaction:.22+.08*next(), foresight:next(), care:.3+.2*next()};
}

function hand() {
  return {way:0, until:0};
}
// Hold the key until the error looks small enough, then let go.
function key(hand,error,allowed,time) {
  if (time<hand.until) return hand.way;
  const want = Math.abs(error)>(hand.way ? allowed*.5 : allowed) ? Math.sign(error) : 0;
  if (want===hand.way) return want;
  hand.until = time+(want ? press : gap);
  // A finger has to leave one key before it presses the other.
  hand.way = hand.way && want ? 0 : want;
  if (!hand.way) hand.until = time+gap;
  return hand.way;
}
// A finger moves in small steps, and goes as far as the error looks.
function finger(hand,error,allowed,full,time) {
  if (time<hand.until) return hand.way;
  hand.until = time+press;
  hand.way = Math.abs(error)<allowed*.5 ? 0 : Math.max(-1,Math.min(1,error/full));
  return hand.way;
}

export function play(game,seed,{seconds=150,touch=false,level,steer,hand:moved,screen,slow=1}={}) {
  const {step,advance,swimmer,Shoal,Energy,Air} = game;
  const who = person(seed), body = swimmer(), shoal = new Shoal(), energy = new Energy(), air = new Air();
  const treat = game.Race && new game.Race(seed,game.trial), company = game.Encounters && new game.Encounters(seed);
  const history = [], late = Math.round(slow*who.reaction/step), glance = Math.round(.1/step);
  const up = hand(), across = hand();
  const seen = {caught:0, chased:0, missed:0, high:0, wide:0, presses:0, reversals:0, path:0, races:0, offered:0, racing:[], groups:[], score:[]};
  let raced = false;
  // Whether a fish is on the screen. Without one, they see all round.
  function shown(f,from) {
    if (!screen) return true;
    const {side,behind} = sight(screen,treat?.rush ?? 0), dx = f.x-from.x, dz = f.z-from.z;
    const ahead = dx*Math.sin(from.heading)-dz*Math.cos(from.heading)+behind, across = dx*Math.cos(from.heading)+dz*Math.sin(from.heading);
    return Math.abs(Math.atan2(across,ahead))<side;
  }
  let hidden = 0; // How long the fish they're after has been off the screen.
  let target, noise = [0,0], breathing = false, last = 0, nearest;
  function choose(view) {
    let best, least = Infinity;
    for (const f of treat?.targets?.length ? treat.targets : shoal.nearby) {
      const dx = f.x-view.x, dz = f.z-view.z, away = Math.hypot(dx,dz);
      const ahead = dx*Math.sin(view.heading)-dz*Math.cos(view.heading);
      if (away>30 || ahead<2.5 || ahead<away*.6 || !shown(f,view)) continue;
      const cost = away+2.5*Math.abs(f.depth-view.depth);
      if (cost<least) [best,least] = [f,cost];
    }
    return best;
  }
  for (let i=0; i<seconds/step; i++) {
    const time = i*step;
    history.push({x:body.x,z:body.z,depth:body.depth,heading:body.heading});
    const view = history[Math.max(0,i-late)], old = history[Math.max(0,i-late-glance)];
    if (air.warning) breathing = true;
    if (breathing && air.level===game.capacity) breathing = false;
    // Give up on a fish once it's gone past.
    if (target) {
      const dx = target.x-body.x, dz = target.z-body.z;
      const gone = shoal.collected.has(target.id) || target.at && !treat.targets?.includes(target), away = Math.hypot(dx,dz);
      if (away<nearest.away) nearest = {away,high:Math.abs(target.depth-body.depth)};
      const ahead = dx*Math.sin(body.heading)-dz*Math.cos(body.heading);
      hidden = shown(target,view) ? 0 : hidden+step;
      if (gone || ahead<-.5 || breathing || hidden>.5) {
        if (!breathing || gone) {
          seen.chased++;
          if (!gone) {
            seen.missed++;
            if (nearest.high>nearest.away) seen.high++;
            else seen.wide++;
          }
        }
        target = undefined;
      }
    }
    // A rainbow fish, or a group during its race, is worth changing course for.
    if (treat?.targets?.length && target && !target.at) target = undefined;
    if (!target && !breathing && (target = choose(view))) {
      nearest = {away:Infinity,high:0};
      hidden = 0;
      noise = [slow*(who.next()-.5),slow*(who.next()-.5)];
    }
    let height = 0, angle = 0, allowed = who.care, turn = .06;
    if (target) {
      const ahead = who.foresight*who.reaction/(glance*step);
      const x = view.x+(view.x-old.x)*ahead, z = view.z+(view.z-old.z)*ahead;
      const away = Math.hypot(target.x-x,target.z-z);
      height = target.depth-view.depth-(view.depth-old.depth)*ahead+noise[0]*.05*away;
      angle = Math.atan2(target.x-x,z-target.z)-view.heading-(view.heading-old.heading)*ahead+noise[1]*.04;
      angle = Math.atan2(Math.sin(angle),Math.cos(angle));
      allowed += .03*away;
      turn = Math.max(.05,Math.min(.35,who.care/Math.max(1,away)));
      // Up close the angle swings about, so a person stops turning.
      if (away<1.2) angle = 0;
    } else if (!breathing) {
      // Look round for more, and head out to sea if there are none.
      let least = 45;
      for (const f of shoal.nearby) {
        const away = Math.hypot(f.x-view.x,f.z-view.z);
        if (away<6 || away>least || !shown(f,view)) continue;
        least = away;
        angle = Math.atan2(f.x-view.x,view.z-f.z)-view.heading;
      }
      if (least===45) angle = screen && treat?.on ? 0 : -view.heading;
      angle = Math.atan2(Math.sin(angle),Math.cos(angle));
      turn = .3;
    }
    let horizontal = touch ? finger(across,angle,turn,.5,time) : key(across,angle,turn,time);
    let vertical = touch ? finger(up,height,allowed,3,time) : key(up,height,allowed,time);
    [horizontal,vertical] = steer?.({body,treat,company}) ?? [horizontal,vertical];
    if (breathing) vertical = -1;
    [horizontal,vertical] = moved?.(horizontal,vertical,time,air.warning) ?? [horizontal,vertical];
    if (vertical && Math.sign(vertical)!==Math.sign(last)) {
      seen.presses++;
      if (seen.way && seen.way!==Math.sign(vertical)) seen.reversals++;
      seen.way = Math.sign(vertical);
    }
    last = vertical;
    if (level!==undefined) energy.level = level;
    body.speed = energy.advance(step,treat?.on);
    if (treat) {
      body.speed = treat.speed(body,body.speed);
      body.agile = treat.agility;
    }
    const before = body.depth;
    game.carry?.(body,time);
    advance(body,horizontal,game.ease ? game.ease(body,vertical,air.warning,step) : vertical,step);
    seen.path += Math.abs(body.depth-before);
    air.advance(body.depth ? -body.depth : .062);
    shoal.advance(body,time,()=>{ seen.caught++; energy.feed(); });
    if (treat) {
      const was = treat.floating;
      treat.advance(body,time,{air:air.level,score:seen.caught,alone:!company?.current,singles:shoal.nearby,
        animals:company?.current?.members,calm:!air.warning && !air.breathing},(event,fish,mouthful)=>{
        if (event==='found') seen.races++;
        if (event!=='fish') return;
        for (const {f} of fish) {
          shoal.collected.add(f.id);
          seen.caught++;
          energy.feed();
        }
        if (!mouthful) seen.groups.push(fish.length);
      });
      if (treat.floating && !was) seen.offered++;
      if (raced && !treat.on) seen.racing.push(treat.caught);
      raced = treat.on;
    }
    let touched;
    if (company) {
      company.hold = !!treat?.busy;
      const crossing = treat?.daring && i%30===0 && company.enter(danger.kind,body,air,shoal.nearby,danger.notice,treat.way);
      if (crossing) treat.met(crossing);
      touched = company.advance(body,air,shoal.nearby);
    }
    game.watch?.({time,body,air,treat,company,shoal,touched});
    if (i%120===0) seen.score.push(seen.caught);
    if (!air.level) break;
  }
  return seen;
}
