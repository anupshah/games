import { ease } from '../turtle/catching.js';
import { randomSource } from '../sea/outcrops.js';
import { rides, Rides, stream } from '../rides/rides.js';
import { advance, step, swimmer } from '../turtle/swim.js';

// Stand-ins for people on a fast ride. They see where they were a moment ago, judge places roughly and can't press a key for less
// than a tenth of a second. A `touch` one moves a finger or a phone in place of keys, which can go part of the way. `nobody` does nothing.
export const people = {
  good:{late:.28, rough:.35, tries:1},
  child:{late:.5, rough:.9, tries:.92},
  clumsy:{late:.7, rough:1.6, tries:.75},
  nobody:null
};

// Steers for one of them. Call it on every step or every frame, and it gives [across, down].
export function rider(kind,seed,touch=false) {
  const who = people[kind], random = randomSource(seed*7919+13), past = [], hands = [{way:0,until:0},{way:0,until:0}];
  for (let i=0; i<5; i++) random();
  let gate, off = [0,0], tries = true;
  const press = (hand,error,allowed,full,time)=>{
    if (time<hand.until) return hand.way;
    if (touch) {
      hand.until = time+.1;
      return hand.way = Math.abs(error)<allowed*.6 ? 0 : Math.max(-1,Math.min(1,error/full));
    }
    const want = Math.abs(error)>(hand.way ? allowed*.45 : allowed) ? Math.sign(error) : 0;
    if (want===hand.way) return want;
    hand.way = hand.way && want ? 0 : want;
    hand.until = time+(hand.way ? .1 : .08);
    return hand.way;
  };
  return (ride,body,time)=>{
    if (!who || !ride || ride.over) return [0,0];
    const here = ride.way.at(ride.s);
    past.push({time,x:ride.x,y:body.depth,off:Math.sin(body.heading-here.yaw)*body.speed});
    while (past.length>1 && past[1].time<=time-who.late) past.shift();
    const [seen] = past, next = ride.rings[ride.next];
    if (!next) return [0,0];
    if (next!==gate) {
      gate = next;
      off = [2*random()-1,2*random()-1].map(n=>n*who.rough);
      tries = random()<who.tries;
    }
    if (!tries) return [0,0];
    // They allow for how far the turtle still slides once they let go.
    const drift = seen.off*(who.late+stream.straightens*.8);
    return [press(hands[0],next.side+off[0]-seen.x-drift,.45,2.4,time),press(hands[1],next.depth+off[1]-seen.y,.45,2.2,time)];
  };
}

// One whole ride, from in front of its ring. `steer` can take over, and `watch` sees every step.
export function go(n,seed,kind,{touch=false,still=false,ghosts,steer,watch,heard,start={x:-220,z:-580,heading:2,yaw:2,depth:1.65},seconds=120}={}) {
  const body = Object.assign(swimmer(),start), rides_ = new Rides(seed,n), hand = rider(kind,seed,touch), seen = {start:0,rings:0,hits:[],shoves:[],fish:0,end:null,left:false,time:0,passed:[]};
  rides_.settle(body,[]);
  if (!rides_.ring) return null;
  for (let i=0; i<seconds/step; i++) {
    // Everyone gets as far as the ring, or there'd be nothing to see.
    const time = i*step, {ring} = rides_, [across,down] = ring ? [0,Math.max(-1,Math.min(1,ring.depth-body.depth))] : (rides_.on && steer?.(rides_.ride,body,time)) || hand(rides_.ride,body,time);
    body.speed = rides_.speed(4);
    body.agile = rides_.agility;
    advance(body,across,ease(body,down,'',step),step);
    rides_.advance(body,{across,hand:touch,still,ghosts,time},(event,what)=>{
      if (event==='start') seen.start = time;
      if (event==='ring') seen.passed.push(what.at), seen.rings++;
      if (event==='hit') seen.hits.push(what.kind+'@'+what.at);
      heard?.(event,time);
      if (event==='near' || event==='shove') seen.shoves.push({event,way:what,time});
      if (event==='fish') seen.fish += what.length;
      if (event==='left') seen.left = true;
      if (event==='end') seen.end = what;
      if (event==='end' || event==='left') seen.time = time-seen.start;
    });
    watch?.({body,rides:rides_,time});
    if ((seen.end || seen.left) && !rides_.ride) break;
  }
  return seen;
}
export const count = rides.length;
