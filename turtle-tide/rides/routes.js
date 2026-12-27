import { trailOf, wrecksNear } from '../sea/reef-places.js';
import { between, turned } from '../sea/sand.js';
import { clamp, clearLine, deepest, from, place, roomFor, sandDepth, smooth } from '../turtle/swim.js';

// Where a race goes. Most are across the open sea, sometimes with a shark. The others go through an old ship, down into
// the deep and back up, or have dolphins racing beside the turtle. Every value is here. Distances are in metres.
export const routes = {
  wreck:.75, // The share of races that go to a ship when there's one near enough,
  deep:.24, // and of the others, the share that go down,
  dolphins:.2, // and that have dolphins.
  air:{wreck:52, deep:62, dolphins:44}, // The least seconds of oxygen as a race starts. With its countdown a race takes 33.
  ship:[32,150], // How far away the near end of the ship is,
  aside:60, // and how many degrees round to the side at most.
  stops:[1,10,18], // The places along the gold fish's way through the ship that have a group of fish.
  lost:75, // The race goes back to open water once the next of them is more than this many degrees to the side.
  bottom:20, // How deep the deep ones go,
  least:15, // and how deep they have to be able to go.
  down:.42, // The share of the race that's spent getting there,
  up:[.52,.9], // and when it comes back up.
  high:[3.5,2.7], // The most that one group is above or below the one before, and the same with a finger on a narrow screen.
  top:3.5 // How deep the last ones are.
};
const angle = degrees=>degrees*Math.PI/180, bearing = (a,b)=>Math.atan2(b.x-a.x,a.z-b.z);

// The gold fish's way through the ship, from the end that's easier to swim into.
function through(body,ship) {
  const trail = trailOf(ship), ways = [trail,[...trail].reverse()].map(way=>routes.stops.map(i=>({x:way[i][0],z:way[i][1],depth:way[i][2]})));
  return ways.map(stops=>{
    const [first,second] = stops, {away} = from(body,first), round = Math.abs(turned(bearing(body,first)-body.heading));
    const bend = Math.abs(turned(bearing(first,second)-bearing(body,first)));
    return {stops,bend,good:away>routes.ship[0] && away<routes.ship[1] && round<angle(routes.aside) && bend<1.2 && clearLine(body,first)};
  }).filter(w=>w.good).sort((a,b)=>a.bend-b.bend)[0]?.stops;
}
const deepAhead = body=>[0,40,80,120].every(far=>{
  const p = place({...body,yaw:body.heading},far,0);
  return deepest(p)>=routes.least+1 && sandDepth(-p.z)>=routes.least+2 && roomFor(p,3,routes.least);
});
const openRound = body=>[0,12,30,60].every(far=>{
  const p = place({...body,yaw:body.heading},far,0);
  return sandDepth(-p.z)>=14 && roomFor(p,far ? 5 : 6,body.depth+1);
});

// Chooses where a race goes as the rainbow fish is caught. `only` is the kind to try. Null is the open sea.
export function routeFor(body,air,random,only) {
  const chance = random(), other = random(), can = kind=>air>=routes.air[kind];
  const ship = (only==='wreck' || !only && chance<routes.wreck) && can('wreck') && wrecksNear(body,routes.ship[1]).map(w=>through(body,w)).find(Boolean);
  if (ship) return {kind:'wreck',stops:ship,next:0};
  if ((only==='deep' || !only && other<routes.deep) && can('deep') && deepAhead(body)) return {kind:'deep',from:body.depth};
  if ((only==='dolphins' || !only && other>1-routes.dolphins) && can('dolphins') && openRound(body)) return {kind:'dolphins'};
  return null;
}

// How deep a race into the deep is, by how much of it has gone, from 0 to 1.
export function levelAt(start,share) {
  const {down,up,bottom,top} = routes;
  return share<up[0] ? start+(bottom-start)*smooth(0,down,share) : bottom+(top-bottom)*smooth(...up,share);
}

// Where the next group of fish should be. `start` is the last one, or the turtle, and `share` is how much of the race will have
// gone. Returns the exact place as `stop`, or which way to `turn` and how deep to be, and null once the route is over.
export function guideBy(route,body,start,share,narrow) {
  if (route.kind==='deep') {
    const high = between(routes.high,narrow);
    return {turn:0,depth:start.depth+clamp(levelAt(route.from,share)-start.depth,-high,high)};
  }
  if (route.kind!=='wreck') return null;
  while (route.next<route.stops.length && from(body,route.stops[route.next]).ahead<2 && route.next) route.next++;
  const stop = route.stops[route.next];
  if (!stop) return null;
  const {away} = from(start,stop), turn = turned(bearing(start,stop)-start.heading);
  if (Math.abs(turn)>angle(routes.lost)) {
    route.next = Infinity;
    return null;
  }
  if (away<27) {
    route.next++;
    return {stop:{...stop,heading:bearing(start,stop)}};
  }
  // Come down to it bit by bit.
  return {turn,depth:start.depth+clamp((stop.depth-start.depth)*Math.min(1,22/away),-routes.high[1],routes.high[1])};
}
// Steers to the next group of fish, for trying a race without touching anything. Returns how much to turn and how much to dive.
export function pilot(body,shoals) {
  const next = shoals.filter(s=>!s.leaving && from(body,s).ahead>0).sort((a,b)=>from(body,a).ahead-from(body,b).ahead)[0];
  if (!next) return [0,0];
  const {ahead,side,down} = from(body,next);
  return [Math.abs(side)>.4 ? clamp(3*Math.atan2(side,ahead),-1,1) : 0,clamp(1.6*down/Math.max(2,ahead/body.speed*2),-1,1)];
}

// Whether the way ahead has to be kept clear of a ball of fish.
export const narrowing = route=>route?.kind==='deep' || route?.kind==='wreck' && route.next<route.stops.length;
