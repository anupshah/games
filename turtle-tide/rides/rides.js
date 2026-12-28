import { reach } from '../turtle/catching.js';
import { inView, spheres } from '../life/encounters.js';
import { cycle, rise } from '../life/jellyfish.js';
import { randomSource } from '../sea/outcrops.js';
import { between, near, sandDepth, smooth, turned } from '../sea/sand.js';
import { clamp, clearLine, from, maxDepth, place, roomFor, step } from '../turtle/swim.js';
import { toCurrent } from './current.js';
import { fade, plenty, resting } from '../turtle/energy.js';
import { stayFor } from '../screen/reading.js';
import { strokeSeconds } from '../turtle/motion.js';
import { fingerprint, replay, Tape } from './ghost.js';
import { apart, level, twist, Way } from './way.js';

// Fast rides: a ring of light in the open sea, and behind it a stream that carries the turtle through nets, past pillars of
// rock, under ships and through an old wreck. Every value about them is here. Distances are in metres and times in seconds.
export const riding = {
  // When a ring comes.
  first:[22,28], // How far into a dive the first one is due, which is just after the great white,
  again:[90,130], // the wait after a ride,
  often:[50,70], // and once every ride has been finished,
  missed:[20,32], // after a ring that the turtle swam past,
  unseen:[3,6], // and after one that was never in view.
  soon:5, // The same when trying one.
  retry:1, // The wait to look for room again, which leaves time for something else to come.
  air:40, // The least oxygen for a ring to come.
  low:30, // It goes when there's less than this. Oxygen doesn't fall on a ride, so there's this much at the end too.
  time:110, leaves:75, // The least of the player's ten minutes for a ring to come, and to stay. No ride is cut off by the end of them.
  // Where the ring is: this far ahead and this far to one side, so it's never in the way of a turtle that swims straight on.
  ahead:36, aside:6.5, trying:26,
  easy:3.2, // When trying one, its ring is this deep, so it reaches from the top of the water to well below a turtle that swims straight on.
  nearest:20, // It isn't put any closer than this.
  turned:[0,.35,-.35,.7,-.7], // If there's no room straight on, its way can start turned this much, in radians.
  ring:3.1, depth:[5.5,11], // How big it is, and how deep.
  sight:48, // It can be seen from this far off.
  stays:26, // How long it waits,
  behind:14, // or until it's this far behind.
  fades:1, // How long it takes to come and go.
  // The room it needs, all along its way: this much to each side and this deep, this far from the beach.
  room:12, deep:19, beach:75,
  current:24, // It keeps this far from the middle of the great current,
  whales:24, // and the start of it this far from any whales.
  apart:34, // Two parts of one stream are never nearer than this.
  bends:[0,.005,-.005,.01,-.01,.0125,-.0125], // How sharply it can bend, in radians for each metre.
  looks:6, most:900, // How many places it looks at in each step, and before it gives up.
  // After a ride the player can try it again. The offer stays this long, and only while there's this much of the ten minutes left, which is more
  // than the ring needs. The turtle goes back to this far in front of the ring, while the water hides the picture for a moment: how long that
  // takes to come, to stay and to go.
  offers:12, spare:85, before:10, veil:[.22,.1,.45],
  shows:8 // How many fish swim to the turtle at the end, at most. The rest of the bonus only counts.
};
export const stream = {
  wide:7.6, // From the middle to the side.
  low:[14.5,17], lifts:6, // Over these depths it lifts the turtle, up to this fast. That's faster than a dive, so nobody leaves by the bottom. The top is open to the air.
  out:7.8, // The turtle has left it this far from the middle,
  leaves:.3, // for this long.
  holds:1.2, // The most it draws the turtle back in near the side, in metres a second. A turtle swims faster than that.
  draws:[5,8], // Where the stream dives into the dark, it brings the turtle back down from this far above its middle, up to this fast, unless it's climbing.
  rises:4, // How fast the water lifts a turtle that has left further down than it can swim.
  straightens:.5, // Without steering, the turtle turns to face along it in about this long.
  agile:1.4, // How much more sharply the turtle turns, as in a race.
  most:.95, // It can turn this far across the stream, in radians. That's enough to swim out of the side, and it still faces the way it's going.
  looks:.55, // The view stays with the stream for this much of a turn, so the next ring doesn't go off the side of a phone.
  start:1.3, finish:18, // How long it takes to reach full speed, and how far before the end it starts to slow down.
  middle:level, // How deep the middle of it is, where it doesn't climb or dive.
  after:1.6, // How long it takes to let go of the turtle.
  resume:1.6, // After a pause it takes this long to get back to full speed,
  gently:.35 // from this share of it.
};
// A shove is a band of white water that crosses the stream and pushes the turtle to one side. The push goes by how far along the band the turtle
// is, so it moves the turtle just as far at any speed. A turtle that steers against it always gets the better of it.
export const lightning = {comes:.14, goes:.42, steady:.12}; // Seconds for a strike to come up and to die away, and the steady light in place of it when motion is reduced.
export const shoving = {
  push:2.7, long:16, // How far it moves a turtle that does nothing, and how long the band is.
  fades:[4.4,6.6], // It lets go between these distances from the middle, so it never pushes anyone out of the stream.
  resists:.5, // Steering all the way against it takes away this much of it.
  calmer:.6, // How much of it there is with reduced motion.
  warns:1, // It can be heard this many seconds before it comes.
  leans:.45 // How far the turtle rolls with it, in radians.
};
export const hits = {
  body:.8, // How near the middle of the turtle comes to something before they touch.
  slows:.62, // How much of its speed the turtle loses,
  lasts:.9, // and how long it takes to get most of it back.
  jelly:.55, // The same for a jellyfish, which is soft.
  slide:6 // It slides round whatever it has hit this fast, whichever way the player steers.
};
// Riding is training: the rings in the best try of each ride make the turtle fitter. This is what so many `rings` give together, and each one
// always gives the same share. It isn't out of all the rings there are, or another ride would take oxygen from players who have some.
export const stronger = {
  rings:56,
  oxygen:15, // Seconds more in a full breath.
  energy:1 // The energy above resting takes this much longer to fade, so it lasts twice as long. A first ride with 12 rings adds about 16 seconds.
};
const count = n=>n+' ring'+(n===1 ? '' : 's');
const gain = (n,what)=>(n ? n+' second'+(n===1 ? '' : 's')+' of ' : ' a little more ')+what;
const through = 'Swim through all the rings!';
export const words = {
  // `known` is for a player who has finished one, and `had` is the most rings in any one try of this ride. Names between colons are small
  // pictures, which hud.js draws.
  seen:(n,{known,had=0,of})=>known ? 'Training ride '+n+'!\n'+(had>=of ? 'You have all its rings. Ride it for fun!' : ':ring: '+(had ? 'Get more than '+count(had) : 'Get rings')+' for more oxygen and energy')
    : ':ring: Swim through the ring to train!\nTraining gives you more oxygen and energy',
  // After Try again the ring is only a couple of seconds away.
  again:(had,of)=>':ring: '+(had && had<of ? 'Beat '+count(had)+'!' : 'Try again!'),
  on:through,
  read:stayFor(through,3.2), // How long that one stays.
  tries:'Your best try counts', // With the button for another one.
  stars:n=>'★'.repeat(n)+'☆'.repeat(3-n),
  rings:(rings,of)=>':ring: '+rings+' of '+of+' rings',
  // What a finished ride's rings won, or why they won nothing. `had` is the most in any one try before it. `extra` and `energy` are how many
  // more seconds of each they give.
  won:({rings,of,had,extra,energy})=>rings>had ? (had ? 'You beat your best by '+count(rings-had)+'! That' : 'Your training ride')+' made you fitter, so you can swim for longer:\n:air: +'+gain(extra,'oxygen')+'\n:energy: +'+gain(energy,'energy')
    : had>=of ? 'You’ve had every ring here before, so you’re already as fit as this ride can make you!'
    : had ? 'No extra oxygen or energy this time. Rings make you fitter, not fish. Get more than '+count(had)+' to win more!'
    : 'No extra oxygen or energy yet. Rings make you fitter, not fish. Swim through as many as you can!',
  // After a ride that was left before the end.
  early:'You left early, so there’s no extra oxygen or energy. Stay to the end and your rings will make you fitter!',
  over:({stars,score,best,fresh,last,...loops})=>(last ? 'You did it!\nYour training is complete!\n' : '')+words.stars(stars)+'\n'+words.rings(loops.rings,loops.of)+'\n:fish: '+score+' fish! '+(fresh ? 'New best!' : 'Best '+best)+'\n'+words.won(loops),
  // After another try in the same dive. It has to be short, because the rings and what they won come with it. `added` is how many more fish it was worth than the best one there, `top`. `best` is the best of any
  // dive before it. There are no stars or rings for a ride that was left.
  another:({stars,score,added,top,best,...loops})=>(stars ? words.stars(stars)+'\n'+words.rings(loops.rings,loops.of)+'\n' : '')+':fish: '+score+' fish'
    +(!top ? '' : added ? '! '+(stars && score>best ? 'New best!' : added+' more!') : '. Best '+(top<best ? 'this dive ' : '')+top)+'\n'+(stars ? words.won(loops) : words.early)
};

// The longest that a result can be, for each way that a try can end.
const ended = {stars:3,score:999,best:999,added:0,top:99,of:99,extra:9,energy:99};
const results = [...[[99,98],[99,0],[98,99],[0,1],[0,0]].map(([rings,had])=>({...ended,rings,had})),{...ended,stars:0}].map(words.another);
export const prize = {
  ring:5, // How many fish a ring is worth at the end,
  hit:5, // and how many each knock takes away. They're never fewer than none.
  near:.35, // A ring counts this far outside it too.
  shown:stayFor(results,riding.offers) // How long the stars and what was won stay. Nothing else starts until they and the offer of another try have gone.
};

// The rides. `own` is how fast the turtle swims, and `water` is how fast the stream carries it on top of that. `rough` is how wild the water looks,
// which vortex.js draws, and each ride is wilder than the one before. It's only to look at, and the great current is wilder still. `stars` are the
// shares of all the fish that earn two and three. In `rings`, each is how far along it is, how far to the right and how deep. In
// `things`, a net has a gap with its middle at `x` and `gap` to each side of that, or is only there above or below `deep`. A jellyfish
// drifts `sways` to each side of `x`.
// The third stream twists. Each of its `twists` is how far along it is, which way the stream goes there, in radians to the right, and how deep its
// middle is. It turns the turtle only this share of the way, `follows`, and takes longer to straighten it, so the player has to steer.
// The view looks this far ahead along it, `sees`, and stays with it for `looks` of a turn.
// The fourth goes far deeper, down to `deep`. Its water goes at a different speed in each part, in `flows`, and carries the turtle down and up for all of the
// way. It lifts the turtle over the depths in `low`, from its middle. The view tips with it by `tips`. `dark` is how much light is gone, from 0 to 1.
// A `spire` is a pillar whose top is this deep, `top`. The `giant` meets the turtle this far along, `at`. It's `side` to the right, comes straight on and
// goes `over` it, and `rises` from this far ahead to this, with its nose up by `climbs`. `size` is next to a real humpback. It comes `comes` metres
// nearer for each one that the turtle swims, and always keeps `clear` metres between their middles. The view tips up by `looks` to watch it: from
// this far before they meet, all the way by the second of `watched`, and back this far after. The music in ride-music.js goes by these places too.
// The fifth is a storm, and the fastest. Each of its `shoves` is where a band of white water starts and which way it pushes, 1 for right.
export const rides = [
  {long:440, own:5, water:5, size:2.25, stars:[.45,.78], rough:{foam:1, flecks:80, spins:.06, pitch:56},
    rings:[[30,3.2,7],[60,-3,7.5],[92,2.8,9.8],[122,-3.4,8.5],[150,3.4,6.5],[179,0,5.9],[212,-4,8.5],[238,2.6,9.6],[262,1.5,8.2],[291,1.5,8.2],[322,-3.6,6.5],[351,2,3.6],[382,-3.2,8.6],[410,3.6,7],[440,0,6]],
    things:[
      {kind:'sides', at:60, x:-3, gap:2.9},
      {kind:'above', at:92, deep:6.8},
      {kind:'pillar', at:122, x:1.2, r:2.2},
      {kind:'pillar', at:150, x:-1.2, r:2.2},
      {kind:'ship', at:179}, {kind:'below', at:179, deep:8.7},
      {kind:'sides', at:212, x:-4, gap:2.7},
      {kind:'wreck', at:264, x:1.5},
      {kind:'pillar', at:322, x:1, r:2.2},
      {kind:'below', at:351, deep:6.2},
      {kind:'sides', at:382, x:-3.2, gap:2.7}, {kind:'above', at:382, deep:5}
    ]},
  {long:500, own:5.5, water:6, size:1.95, stars:[.48,.82], rough:{foam:1.4, flecks:110, spins:.11, pitch:48},
    rings:[[30,2,6],[57,-3,7],[83,2.4,8],[107,-.6,9],[131,2.6,7],[158,1.5,5.4],[186,0,10.4],[213,3.6,8],[241,-2.5,6.6],[266,-2,8.2],[295,-2,8.2],[323,1,3.3],[351,3,8],[377,-1,7],[401,3,8.6],[430,0,5.4],[460,-3,7.9],[481,0,7],[500,0,6]],
    things:[
      {kind:'sides', at:57, x:-3, gap:2.4},
      {kind:'pillar', at:83, x:-1.6, r:2.2},
      {kind:'pillar', at:107, x:3.4, r:2.2},
      {kind:'pillar', at:131, x:-1.4, r:2.2},
      {kind:'ship', at:158}, {kind:'below', at:158, deep:7.9},
      {kind:'above', at:186, deep:7.8},
      {kind:'sides', at:213, x:3.6, gap:2.3},
      {kind:'sides', at:241, x:-2.5, gap:2.3},
      {kind:'wreck', at:268, x:-2},
      {kind:'below', at:323, deep:5.6},
      {kind:'sides', at:351, x:3, gap:2.3}, {kind:'above', at:351, deep:5.7},
      {kind:'pillar', at:377, x:-5.1, r:2}, {kind:'pillar', at:377, x:3.1, r:2},
      {kind:'pillar', at:401, x:-1, r:2.1},
      {kind:'ship', at:430}, {kind:'below', at:430, deep:7.9},
      {kind:'sides', at:460, x:-3, gap:2.2}, {kind:'above', at:460, deep:5.5}, {kind:'below', at:460, deep:10.3}
    ]},
  {long:500, own:5.5, water:6, size:2, stars:[.4,.75], follows:.5, straightens:1.3, looks:.85, sees:12,
    rough:{foam:1.9, flecks:145, spins:.17, pitch:42},
    twists:[[0,0,6],[24,0,6],[66,-.88,4],[112,.9,15.5],[156,-.9,4],[202,.9,15.5],[232,.9,15.5],[278,-.9,4.8],[322,.86,15.5],[366,-.9,15],[410,.9,4],[452,-.82,15],[484,0,6.5],[500,0,6]],
    rings:[[26,0,6],[50,-2.6,4.6],[72,-1,4.2],[92,2.8,9.4],[114,1,15],[136,-2.8,9.2],[158,0,4.2],[180,3,9.4],[204,2,15],[230,-2,15],[256,3,9],[282,0,4.8],[302,2.8,10.4],[324,0,15],[346,-3,15],[368,-1,14.8],[392,3,7.8],[414,0,4.2],[434,-2.6,9.4],[456,0,14.6],[480,0,7],[500,0,6]],
    things:[
      {kind:'pillar', at:72, x:4, r:2},
      {kind:'sides', at:114, x:1, gap:2.6},
      {kind:'jelly', at:146, x:3.6, y:6.4, sways:1.3}, {kind:'jelly', at:148, x:-6, y:5, sways:1},
      {kind:'below', at:158, deep:7.4},
      {kind:'pillar', at:204, x:-2.6, r:2.2},
      {kind:'jelly', at:217, x:-4.8, y:14, sways:1}, {kind:'jelly', at:219, x:5.2, y:13.4, sways:1.4},
      {kind:'sides', at:230, x:-2, gap:2.5},
      {kind:'ship', at:282}, {kind:'below', at:282, deep:7.6},
      {kind:'above', at:302, deep:7.8},
      {kind:'jelly', at:357, x:3, y:13.6, sways:1.4}, {kind:'jelly', at:358, x:-6.6, y:14, sways:.8},
      {kind:'pillar', at:368, x:3, r:2},
      {kind:'below', at:414, deep:7.2},
      {kind:'jelly', at:445, x:3.4, y:11.6, sways:1.4}, {kind:'jelly', at:446, x:-6, y:12.4, sways:1},
      {kind:'sides', at:456, x:0, gap:2.6}
    ]},
  {long:584, own:5.5, water:6.9, size:2, stars:[.42,.78], follows:.6, straightens:1, looks:.85, sees:12,
    rough:{foam:2.1, flecks:165, spins:.2, pitch:39},
    deep:50, low:[5,7.6], tips:.85,
    flows:[[0,6],[50,6],[86,4],[118,10.5],[150,8.5],[174,6.5],[198,9.5],[226,7],[300,6],[320,4],[350,4],[378,6],[410,11],[450,9.5],[476,5.5],[502,9.5],[534,7],[584,6]],
    dark:[[84,0],[146,.8],[290,.86],[322,1],[348,1],[374,.8],[452,0]],
    twists:[[0,0,6],[30,0,6],[86,-.5,3.8],[142,.5,30],[172,.55,30],[212,-.95,41],[256,.85,35],[300,-.4,41],[322,0,42],[350,0,42],[380,.3,40],[456,-.9,5],[478,-.8,4.2],[518,.75,15],[556,0,6.5],[584,0,6]],
    rings:[[28,0,6],[58,-3,5.6],[88,0,4],[118,2.4,20.4],[146,-2.2,30.4],[172,2.8,29],[198,-2.6,38.6],[224,3.2,40.6],[248,-3,36.4],[272,3.2,35.4],[296,-2.6,41.6],[322,2,41],[350,0,42.6],[376,-2.6,40.6],[406,2.4,30],[434,-2.4,10.4],[460,1.6,5],[482,-1.6,4.4],[508,2.6,14],[534,-2.4,11.6],[559,0,6.6],[584,0,6]],
    things:[
      {kind:'pillar', at:40, x:4.6, r:2},
      {kind:'sides', at:58, x:-3, gap:2.5},
      {kind:'below', at:88, deep:7},
      {kind:'spire', at:146, x:3.4, r:2.1, top:17},
      {kind:'jelly', at:159, x:5, y:28, sways:1.2}, {kind:'jelly', at:160, x:-5.4, y:29, sways:1.2},
      {kind:'spire', at:172, x:-3, r:2.2, top:19},
      {kind:'jelly', at:186, x:-6, y:32, sways:1}, {kind:'jelly', at:187, x:5.6, y:33.5, sways:1},
      {kind:'spire', at:198, x:3.6, r:2.1, top:25},
      {kind:'spire', at:224, x:-3.4, r:2.2, top:29},
      {kind:'jelly', at:236, x:5.8, y:38, sways:1.2}, {kind:'jelly', at:237, x:-6.2, y:36, sways:1},
      {kind:'spire', at:248, x:3, r:2.2, top:24},
      {kind:'jelly', at:260, x:-5.6, y:35, sways:1.2},
      {kind:'spire', at:272, x:-2.8, r:2.2, top:24},
      {kind:'jelly', at:284, x:5.8, y:38, sways:1.2}, {kind:'jelly', at:285, x:-6, y:39, sways:1},
      {kind:'spire', at:296, x:3.4, r:2.2, top:30},
      {kind:'spire', at:376, x:3.6, r:2.2, top:29},
      {kind:'jelly', at:391, x:-5.4, y:34, sways:1.2}, {kind:'jelly', at:392, x:6, y:36, sways:1},
      {kind:'jelly', at:420, x:5.6, y:20, sways:1}, {kind:'jelly', at:421, x:-6, y:22, sways:1},
      {kind:'pillar', at:508, x:-2.4, r:2.2},
      {kind:'sides', at:534, x:-2.4, gap:2.5}
    ],
    giant:{at:364, side:-.6, over:8.6, comes:.55, rises:[52,18], climbs:2.6, looks:.5, watched:[34,15,8], clear:9.2, size:1.5, from:330, to:420}},
  {long:884, own:5.5, water:9.2, size:2, stars:[.4,.75], follows:.6, straightens:1, looks:.85, sees:13,
    storm:{gloom:[[0,0],[50,.7],[120,1],[820,1],[884,.5]], strikes:[56,110,160,206,262,318,362,396,452,508,566,622,690,748,812]},
    rough:{foam:2.3, flecks:190, spins:.23, pitch:36},
    deep:50, low:[5,7.6], tips:.85,
    flows:[[0,6.5],[60,6.5],[80,8],[110,13],[128,12],[152,9],[182,6.5],[214,6.5],[245,14],[276,13],[320,8.5],[370,9],[404,7],[434,14],[464,12.5],[510,9],[545,7],[574,6],[605,14],[636,12.5],[674,9],[722,6.5],[756,6],[786,10.5],[814,9],[884,8]],
    twists:[[0,0,6],[30,0,6],[64,-.5,3.8],[128,.55,32],[214,-.85,4.6],[276,.8,40],[318,-.3,38],[404,.7,4.2],[466,-.8,36],[510,.3,27],[574,-.6,4.6],[636,.6,38],[674,-.2,35],[756,.55,4.8],[800,-.35,19],[844,0,5.2],[884,0,6]],
    rings:[[30,0,6],[62,-2,4],[96,-2.4,19.9],[128,2.2,33],[160,1.8,22.4],[190,-1.6,7.4],[214,0,4.6],[244,2.4,22.1],[276,-2.4,41.2],[308,-1.8,38.4],[340,2.4,31.4],[372,2.2,12.8],[404,0,4.2],[432,-2.2,19.8],[466,2.2,37.2],[498,.8,28],[526,-2.4,22.8],[554,-1.5,8],[574,0,4.6],[604,-2.2,21.8],[636,2.2,39.2],[668,1.4,35],[698,-2,29.4],[728,-1.4,11.2],[756,0,4.8],[786,-1.8,17.4],[814,-1.4,16.6],[848,0,5.2],[884,0,6]],
    shoves:[[66,1],[132,-1],[280,1],[344,-1],[407,-1],[470,-1],[530,1],[578,-1],[640,-1],[702,1],[790,1]],
    things:[
      {kind:'spire', at:128, x:-3.2, r:2.2, top:20},
      {kind:'sides', at:190, x:-1.6, gap:2.5},
      {kind:'below', at:214, deep:7.2},
      {kind:'spire', at:276, x:3.2, r:2.2, top:27},
      {kind:'spire', at:340, x:-3, r:2.2, top:17},
      {kind:'below', at:404, deep:7.2},
      {kind:'spire', at:466, x:-3.4, r:2.2, top:23},
      {kind:'spire', at:526, x:3.2, r:2.2, top:10},
      {kind:'spire', at:636, x:-3.2, r:2.2, top:25},
      {kind:'spire', at:698, x:3.2, r:2.2, top:15},
      {kind:'below', at:756, deep:7.6}
    ]}
];
// A ghost saved on one version of a ride is dropped once anything that moves the turtle along it changes.
export const versions = rides.map(({long,own,water,flows,follows,straightens,deep,low,twists,rings,things,shoves})=>
  fingerprint([long,own,water,flows,follows,straightens,deep,low,twists,rings,things,shoves,stream,shoving,hits]));
const shoals = [.42,.58]; // Where the gold fish are between one ring and the next, on the way from one to the other.

// A net slopes towards its gap, so a turtle that touches it slides along it and out through the gap.
export const net = {long:{sides:8, above:5, below:8}, wide:8.2, low:17.5};
// The side of a ship at anchor lies across the stream, so its cross-section is what the turtle meets.
export const keel = {up:.5, r:3.3};
// The old wreck rests on a rock. It's open at both ends and at the top. Its sides are `half` a width from the middle, by how far along they are.
export const hulk = {long:24, half:[[0,3.6],[8,4.1],[16,4],[24,2.8]], rail:6.2, floor:11.4, rock:{r:6.5, top:12.2}};

// How many rings count, from the most in any one try of each ride. `bests` can come from before they were counted.
export const ringsIn = bests=>rides.reduce((n,ride,i)=>n+Math.min(ride.rings.length,bests[i]?.rings ?? 0),0);
export const extraAir = rings=>stronger.oxygen*rings/stronger.rings;
export const lasting = rings=>1+stronger.energy*rings/stronger.rings;
// How many more seconds a full bar of energy takes to turn amber.
export const extraEnergy = rings=>(lasting(rings)-1)*fade*Math.log((1-resting)/(plenty/100-resting));
export const mostAir = extraAir(rides.reduce((n,ride)=>n+ride.rings.length,0)); // With every ring there is.

export const most = ride=>ride.rings.length*prize.ring+(ride.rings.length)*shoals.length;
export const starsFor = (ride,score)=>score>=ride.stars[1]*most(ride) ? 3 : score>=ride.stars[0]*most(ride) ? 2 : 1;
// How fast the turtle goes through the water in all, when it faces along the stream.
export const pace = ride=>ride.own+ride.water;
// A value that changes along a ride, from a list of [how far along, value].
function along(list,s) {
  const k = list.findIndex(([at])=>at>s), a = list.at(k<0 ? -1 : Math.max(0,k-1)), b = list.at(k);
  return between([a[1],b[1]],a===b ? 0 : smooth(a[0],b[0],s));
}
export const flowing = (ride,s)=>ride.flows ? along(ride.flows,s) : ride.water;
export const darkness = (ride,s)=>ride.dark ? along(ride.dark,s) : 0;

// Which ride a ring is for, from 0. The next one opens once the one before it is finished. `bests` has the best score and stars of each.
export function choose(bests,random) {
  let open = 1;
  while (open<rides.length && bests[open-1]?.stars) open++;
  const chances = rides.slice(0,open).map((_,i)=>!bests[i]?.stars ? 4 : bests[i].stars<3 ? 2 : 1);
  let t = random()*chances.reduce((a,b)=>a+b);
  return Math.max(0,chances.findIndex(c=>(t -= c)<0));
}

// Look for a way through open water, a few places at a time, so it never holds up a frame. It gives each part's middle as [x, z, heading],
// 8 m apart, or null if there's no room.
const every = apart, turns = 5;
const isOpen = (x,z,deep)=>-z>=riding.beach && toCurrent(x,z)>riding.current && sandDepth(-z)>=deep+8 && roomFor({x,z},riding.room,deep);
export function *lay({x,z,heading},long,random,twists,deep=riding.deep) {
  const points = [[x,z,heading]], tried = [];
  const options = bend=>riding.bends.filter(b=>Math.abs(b-bend)<.016).map(b=>[Math.abs(b-bend)*60+random(),b]).sort((a,b)=>b[0]-a[0]).map(([,b])=>b);
  let looked = 0, bend = 0;
  if (!isOpen(x,z,deep)) return null;
  tried.push({left:[0,.005,-.005],bend:0,length:1}); // It starts out nearly straight.
  while (points.length*every<long+3*every) {
    const now = tried.at(-1);
    points.length = now.length;
    if (!now.left.length) {
      tried.pop();
      if (!tried.length) return null;
      continue;
    }
    const to = now.left.pop();
    let [px,pz,yaw] = points.at(-1), clear = true, off = twist(twists,(points.length-1)*every)[0], h = yaw-off;
    bend = now.bend;
    for (let i=0; i<turns && clear; i++) {
      h += every*(bend+(to-bend)*Math.min(1,(i+1)/3));
      off = twist(twists,points.length*every)[0];
      const middle = (yaw+h+off)/2;
      yaw = h+off;
      px += every*Math.sin(middle);
      pz -= every*Math.cos(middle);
      clear = isOpen(px,pz,deep) && points.slice(0,-6).every(([a,b])=>Math.hypot(a-px,b-pz)>riding.apart);
      points.push([px,pz,yaw]);
      if (++looked>riding.most) return null;
      if (looked%riding.looks===0) yield;
    }
    if (clear) tried.push({left:options(to),bend:to,length:points.length});
  }
  return points;
}

const halfAt = back=>{
  const k = clamp(hulk.half.findIndex(([b])=>b>back),1,hulk.half.length-1), [a,b] = [hulk.half[k-1],hulk.half[k]];
  return between([a[1],b[1]],clamp((back-a[0])/(b[0]-a[0]),0,1));
};
// The sheets of netting that one thing is made of. `flat` ones go from [along, right] to [along, right], and the others from [along, depth] to
// [along, depth].
export function sheets({kind,at,x=0,gap,deep}) {
  const start = at-net.long[kind];
  if (kind==='sides') return [-1,1].map(way=>({flat:true,a:[start,way*net.wide],b:[at,x+way*gap]}));
  return [{a:[start,kind==='above' ? 0 : net.low],b:[at,deep]}];
}

// Where the turtle can't be, this far along: which way it's measured, and from where to where.
function *blocked(thing,s,y) {
  const {kind,at,x=0} = thing, {body} = hits;
  if (kind==='jelly') return; // It's soft, so it stops nothing.
  if (kind==='spire' && y<thing.top-body) return;
  if (kind==='pillar' || kind==='spire' || kind==='ship') {
    // Both are round, as seen from above or from the side.
    const r = (kind==='ship' ? keel.r : thing.r)+body, half = Math.sqrt(Math.max(0,r*r-(s-at)**2));
    if (half) yield kind==='ship' ? ['y',-Infinity,half-keel.up] : ['x',x-half,x+half];
  } else if (kind==='wreck') {
    const back = s-at;
    if (back<-body || back>hulk.long+body || y<hulk.rail-body) return;
    for (const way of [-1,1]) yield ['x',x+way*halfAt(back)-body,x+way*halfAt(back)+body];
  } else for (const {flat,a,b} of sheets(thing)) {
    if (s<a[0]-body || s>b[0]+.3) continue;
    const slope = (b[1]-a[1])/(b[0]-a[0]), edge = a[1]+slope*clamp(s-a[0],0,b[0]-a[0]), clear = body;
    // Which side of it the way through is on.
    yield slope>0 ? [flat ? 'x' : 'y',-Infinity,edge+clear] : [flat ? 'x' : 'y',edge-clear,Infinity];
  }
}

// Move the turtle round one thing. `p` has how far along the turtle is, `x` to the right and `y` deep, and `was` has the same from a step ago.
// It slides round whatever way the player steers, and only stops going forwards for as long as that takes. So nothing can hold it. It returns
// true if they touched.
export function touch(thing,p,was,dt) {
  let met = false;
  for (const [key,from,to] of blocked(thing,p.s,p.y)) {
    if (p[key]<=from || p[key]>=to) continue;
    // Out by the nearer side. In the middle of a rock, that's the one nearer the middle of the stream.
    const middle = (from+to)/2, way = !Number.isFinite(middle) ? (from===-Infinity ? 1 : -1) : Math.abs(p[key]-middle)<.05 ? -Math.sign(middle) || 1 : Math.sign(p[key]-middle);
    const slid = was[key]+way*hits.slide*dt;
    p[key] = way>0 ? Math.min(to,Math.max(p[key],slid)) : Math.max(from,Math.min(p[key],slid));
    if (way>0 ? p[key]<to : p[key]>from) p.s = Math.min(p.s,was.s);
    met = true;
  }
  if (thing.kind==='wreck' && p.y>hulk.rail) {
    // The bottom of it, and the rock under it.
    const back = p.s-thing.at, off = p.x-(thing.x ?? 0), inside = back>-2 && back<hulk.long+2 && Math.abs(off)<halfAt(back);
    const low = (inside ? hulk.floor : hulk.rock.top)-hits.body;
    if (p.y>low && (inside || Math.hypot(back-hulk.long/2,off)<hulk.rock.r)) p.y = Math.max(low,Math.min(p.y,was.y)-hits.slide*dt);
  }
  return met;
}

// Where a jellyfish is, `age` seconds into a ride: how far to the right, how deep and where in its squeeze.
export function drifting({at,x,y,sways},age) {
  const beat = at*.37+age/cycle;
  return {x:x+sways*Math.sin(at+age*.6),depth:y-rise(beat),beat};
}

export class Rides {
  ring = null; // The ring that starts one, while there's one to swim through: where it is and which ride it's for.
  ride = null; // The one that's on, or whose stream is still fading.
  words = '';
  result = ''; // The words with the stars, at the end.
  look = 0; // How far the view turns back towards the way the stream goes, in radians.
  rush = 0; // How much of a ride's speed there is, from 0 to 1.
  points = 0; // What it's worth so far, in fish.
  jellies = []; // The jellyfish in it, as in jelly-wall.js.
  counted = rides.map(()=>0); // How many of the player's fish in this dive are from each ride. Only its best try counts.
  tips = 0; // How steeply it goes down, for the view.
  storm = 0; // How stormy it is, from 0 to 1.
  flash = 0; // How much lightning there is, from 0 to 1.
  dark = 0; // How much of the light is gone, from 0 to 1.
  lean = 0; // How far the turtle rolls with a shove, in radians to the left.
  giant = null; // The huge animal in the dark: where it is, which way it faces and how much of it shows.
  crafts = []; // The ships at anchor near the turtle, as in trawler.js.
  ghost = null; // The best run of this ride, as a turtle for turtle-bodies.js. It's only to look at, and `shown` is how much of it there is.
  seen = false; // Whether a ring has been in view in this dive.
  #random; #clock = 0; #at; #look = 0; #ready = false; #trying; #laying = null; #count = 0; #own = 0; #over = 0; #said = ''; #offer = null; #veil = 0; #bests = []; #ghosts = [];

  // `trying` is the number of a ride, from 1, to try it.
  constructor(seed=1,trying=0) {
    this.#random = randomSource(1+Math.abs(Math.round(seed)*39373%2147483646));
    for (let i=0; i<5; i++) this.#random();
    this.#trying = trying;
    this.#at = trying ? 0 : between(riding.first,this.#random());
  }

  get trying() { return !!this.#trying; }
  // Whether the turtle is in the stream.
  get on() { return !!this.ride && !this.ride.over; }
  // While this is true, nothing else starts.
  get busy() { return !!this.ring || !!this.ride || this.#over>0 || !!this.#offer; }
  // Whether the player can try the last ride again.
  get offering() { return !!this.#offer && !this.#offer.taken; }
  // Whether it's time for a ring and there's enough sea and time for one, and how long until it is.
  get due() { return !this.busy && this.#ready; }
  get wait() { return this.busy ? this.#rests[0] : Math.max(0,this.#at-this.#clock); }
  set wait(seconds) { this.#at = this.#clock+seconds; }
  // While it's looking for room, which takes a second or so.
  get looking() { return !!this.#laying; }
  // Seconds since it began, for the music, or -1. `number` is which one it is, from 1.
  get since() { return this.on ? this.ride.age : -1; }
  // How far along it the turtle is, in metres, for music that goes by that.
  get along() { return this.on ? this.ride.s : 0; }
  get number() { return (this.ride ?? this.ring)?.n+1 || 0; }
  get agility() { return 1+(stream.agile-1)*(this.on ? 1 : 0); }
  get share() { return this.ride ? clamp(this.ride.s/this.ride.plan.long,0,1) : 0; }
  // How many stars it would have if it ended now.
  get stars() { return this.ride && this.points>=1 ? starsFor(this.ride.plan,this.points) : 0; }
  get fish() { return this.ride?.fish ?? []; }
  // How many rings it has been through so far.
  get rings() { return this.ride?.passed ?? 0; }

  // For trying one: put its ring there before the dive starts.
  settle(turtle,bests) {
    if (!this.#trying) return;
    for (let i=0; i<12 && !this.ring; i++) {
      this.#laying = null;
      while (this.#seek(turtle,bests));
    }
  }

  // The turtle's own speed in the water, from what its energy gives it.
  speed(normal) {
    if (this.on) return this.#own = near(this.#own || normal,this.ride.plan.own*(1-hits.slows*this.ride.drag),step,.25);
    if (!this.#own) return normal;
    this.#own = near(this.#own,normal,step,.4);
    return Math.abs(this.#own-normal)<.02 ? (this.#own = 0,normal) : this.#own;
  }
  // The dive has just carried on after a pause, so the stream builds up again.
  again() { if (this.on) this.ride.resumed = 0; }

  // Call it after the turtle has swum its own step. `quiet` is true when nothing else is about, `racing` when there's a rainbow fish or its race, `turn` when a ring can start to look for room, `calm` is false when the ring has to go,
  // `across` is how much the player is turning and `left` is how much of the player's time there is. `bests` has the best score, stars and rings of
  // each ride, `ghosts` the best run of each, as in ghost.js, and `keep` are places to keep the start of one away from. `on` hears 'start', 'ring', 'fish' with the ones caught and whether they count, 'hit', 'near' and 'shove' as a shove is about to come and comes, 'strike' for lightning, 'end' or 'left', and 'again' once the
  // turtle is back at the ring. For 'end' and 'left' it returns the best score before it.
  advance(turtle,{quiet=true,racing=false,turn=true,calm=true,ready=true,air=90,left=600,across=0,hand=false,still=false,bests=[],ghosts=[],keep=[],time=0},on=()=>{}) {
    this.#clock += step;
    this.#bests = bests;
    this.#ghosts = ghosts;
    this.#over = Math.max(0,this.#over-step);
    if (ready) this.#come(turtle,quiet && !racing,turn,air,left,bests,keep);
    if (this.ring) this.#wait(turtle,calm && air>=riding.low && left>=riding.leaves,bests,on);
    if (this.ride) this.#carry(turtle,across,hand,still,time,bests,on);
    if (this.#offer || this.#veil) this.#revisit(turtle,calm && left>=riding.spare,on);
    this.#anchor();
    this.#float(turtle);
    this.#sink(turtle);
    this.#haunt(turtle);
    this.#thunder(still,on);
    const {ride,ring} = this;
    this.result = this.#over ? this.#said : '';
    this.words = ring?.again && !ring.leaving ? words.again(bests[ring.n]?.rings,rides[ring.n].rings.length) : ring && !ring.leaving && ring.age>.5 ? words.seen(ring.n+1,{known:!!bests[ring.n]?.stars || ring.n>0,had:bests[ring.n]?.rings,of:rides[ring.n].rings.length}) : this.on && ride.age<words.read ? words.on : '';
  }

  // How long the next ring waits after a ride.
  get #rests() { return rides.every((_,i)=>this.#bests[i]?.stars) ? riding.often : riding.again; }
  #rest(wait) { this.#at = this.#clock+(this.#trying ? riding.soon : between(wait,this.#random())); }

  #come(turtle,quiet,turn,air,left,bests,keep) {
    if (this.busy) return;
    this.#ready = this.#clock>=this.#at && -turtle.z>=riding.beach && left>=riding.time;
    if (!this.#ready || !quiet || air<riding.air) return void (this.#laying = null);
    if (this.#laying) this.#seek(turtle,bests,keep);
    else if (turn && this.#clock>=this.#look && Math.abs(turtle.turn)<=.8) this.#seek(turtle,bests,keep);
  }

  // Look for room for a ring and its whole ride. Returns true while there's more to look at.
  #seek(turtle,bests,keep=[]) {
    if (!this.#laying) {
      const random = this.#random, trying = this.#trying, n = trying ? trying-1 : choose(bests,random), first = random()<.5 ? -1 : 1;
      this.#laying = {n,left:trying ? [[0,0]] : riding.turned.flatMap(turn=>[[first,turn],[-first,turn]])};
    }
    const now = this.#laying, {n} = now;
    if (!now.steps) {
      const random = this.#random, trying = this.#trying, [way,turn] = now.left.shift();
      const {x,z} = place({...turtle,yaw:turtle.heading},trying ? riding.trying : riding.ahead,way && way*riding.aside*(1+.25*random()));
      now.heading = turtle.heading+.7*Math.atan2(way*riding.aside,riding.ahead)+turn;
      now.p = {x,z,depth:trying ? riding.easy : clamp(turtle.depth,...riding.depth)};
      now.steps = lay({x,z,heading:now.heading},rides[n].long,random,rides[n].twists,rides[n].deep);
    }
    const {done,value} = now.steps.next(), {p,heading} = now;
    if (!done) return true;
    const way = value && from(turtle,p).ahead>=riding.nearest && clearLine(turtle,p) && new Way(value,rides[n].twists);
    if (way && !keep.some(k=>[0,20,40,60,80,100,120,140].some(s=>{ const at = way.point(s,0,0); return Math.hypot(at.x-k.x,at.z-k.z)<riding.whales; }))) {
      this.ring = {n,...p,yaw:heading,age:0,leaving:0,was:null,seen:false,way};
      this.#ready = false;
    } else if (now.left.length) {
      now.steps = null;
      return true;
    }
    this.#laying = null;
    this.#look = this.#clock+riding.retry;
    return false;
  }

  // The ring, until the turtle swims through it or past it.
  #wait(turtle,calm,bests,on) {
    const {ring} = this, {ahead,side,down} = from(turtle,ring,ring.yaw), was = ring.was;
    ring.age += step;
    if (!ring.seen && !ring.leaving && ring.age>1 && inView(turtle,ring.x,ring.depth,ring.z,riding.sight)) ring.seen = this.seen = true;
    ring.was = ahead;
    // It counts only from the front, and with the turtle facing it.
    if (!ring.leaving && was>0 && ahead<=0 && Math.hypot(side,down)<=riding.ring+prize.near && Math.cos(turned(turtle.heading-ring.yaw))>.3) return this.#begin(turtle,ring,on);
    const gone = !calm || ring.age>riding.stays || from(turtle,ring).ahead<-riding.behind;
    if (gone || ring.leaving) ring.leaving += step;
    if (ring.leaving<riding.fades) return;
    this.ring = null;
    this.#rest(ring.seen ? riding.missed : riding.unseen);
  }

  #begin(turtle,ring,on) {
    const plan = rides[ring.n], {way} = ring, id = this.#count++;
    const gates = plan.rings.map(([at,x,depth],i)=>({...way.point(at,x,depth),at,side:x,depth,yaw:way.at(at).yaw,r:i===plan.rings.length-1 ? riding.ring : plan.size,passed:0,missed:0}));
    const line = [{at:0,side:0,depth:ring.depth},...gates], fish = [];
    for (let i=1; i<line.length; i++) shoals.forEach((t,k)=>{
      const [a,b] = [line[i-1],line[i]], u = smooth(.08,.92,t), at = between([a.at,b.at],t);
      const f = {...way.point(at,between([a.side,b.side],u),between([a.depth,b.depth],u)),along:at,id:'gift/ride/'+id+'/'+i+'/'+k,phase:(i*2+k)*1.9}, yaw = way.at(at).yaw;
      // They face along the stream, side on enough to look like fish.
      f.at = time=>{
        const wave = time*1.9+f.phase;
        return {x:f.x+.1*Math.sin(wave),y:-f.depth+.09*Math.sin(wave*1.3),z:f.z+.1*Math.cos(wave),yaw:Math.PI-yaw-1+.12*Math.sin(wave),size:1.15};
      };
      fish.push(f);
    });
    this.ring = null;
    this.points = 0;
    this.ride = {n:ring.n,plan,way,rings:gates,fish,door:{...ring,passed:step},things:plan.things.map(t=>({...t,met:false})),
      s:0,x:0,y:turtle.depth,age:0,drag:0,out:0,over:0,much:0,resumed:Infinity,caught:0,passed:0,hits:0,warned:new Set(),next:0,row:0,left:false,
      top:this.counted[ring.n], // The best try so far in this dive. With one, the fish only count at the end.
      // The clock for ghosts runs slow while the stream builds up again after a pause, so a pause doesn't leave the player behind.
      clock:0,tape:new Tape(),best:this.#ghosts[ring.n]};
    Object.assign(this.ride,way.find(turtle,0));
    this.ride.tape.note(0,this.ride.s,this.ride.x,this.ride.y);
    this.#own = turtle.speed;
    on('start',this.ride);
  }

  get #bonus() { return Math.max(0,this.ride.passed*prize.ring-this.ride.hits*prize.hit); }

  // The stream moves the turtle along, and the player steers within it.
  #carry(turtle,across,hand,still,time,bests,on) {
    const r = this.ride, {plan,way} = r, was = {s:r.s,x:r.x,y:r.y};
    r.age += step;
    for (const g of [r.door,...r.rings]) {
      if (g.passed) g.passed += step;
      if (g.missed) g.missed += step;
    }
    if (r.over) {
      r.over += step;
      r.clock += step;
      this.lean = near(this.lean,0,step,.1);
      r.much = near(r.much,0,step,.3);
    } else {
      r.resumed += step;
      const water = flowing(plan,r.s);
      r.clock += step*(plan.own+water*between([stream.gently,1],smooth(0,stream.resume,r.resumed)))/(plan.own+water);
      r.drag = near(r.drag,0,step,hits.lasts/2);
      r.much = smooth(0,stream.start,r.age)*between([stream.gently,1],smooth(0,stream.resume,r.resumed))*between([.25,1],smooth(plan.long+3,plan.long-stream.finish,r.s))*(1-hits.slows*r.drag);
    }
    this.rush = near(this.rush,r.over ? 0 : r.much*(plan.flows ? .35+.65*clamp((flowing(plan,r.s)-4)/6,0,1) : 1),step,.25);
    // Keep the view with the tight bends even when the turtle steers across them.
    this.look = near(this.look,r.over ? 0 : clamp(-(plan.looks ?? stream.looks)*turned(turtle.yaw-way.at(r.s+(plan.sees ?? 0)).yaw),-.95,.95),step,plan.twists && !r.over ? .14 : .3);
    const now = way.find(turtle,r.s), here = way.at(now.s), before = way.at(r.s);
    const far = flowing(plan,now.s)*r.much*step;
    now.s += far;
    now.y = turtle.depth;
    if (!r.over) {
      // It turns with the stream. When the player isn't steering, the stream slowly straightens it.
      turtle.heading += turned(way.at(now.s).yaw-before.yaw)*(plan.follows ?? 1);
      const off = turned(turtle.heading-here.yaw), much = Math.abs(off)-stream.most;
      if (much>0) turtle.heading -= Math.sign(off)*much*(1-Math.exp(-step/.15));
      turtle.heading -= off*(1-Math.exp(-step*(1-Math.min(1,Math.abs(across)))/(plan.straightens ?? stream.straightens)));
      // The water carries it up and down too, for the share of the way that isn't its own swimming. That never slows a climb for air.
      const middle = way.level(now.s), falls = middle-way.level(plan.low ? r.s : now.s-far);
      const low = plan.low?.map(d=>middle+d) ?? stream.low;
      // Ease off the updraft above the middle so a climb doesn't shoot past the next ring. A steep drop does the same below it.
      if (falls<0) now.y += falls*smooth(-3,0,now.y-middle);
      else if (turtle.push>=0) now.y += falls*(plan.low ? smooth(3,0,now.y-middle) : smooth(low[1],low[0],now.y));
      if (plan.low && turtle.push>=0) now.y += clamp((middle-stream.draws[0]-now.y)*1.5,0,stream.draws[1])*step;
      const edge = smooth(.6*stream.wide,stream.wide,Math.abs(now.x));
      now.x -= Math.sign(now.x)*stream.holds*edge*step;
      now.y -= stream.lifts*smooth(...low,now.y)*step;
      this.#shove(was,now,across,still,on);
      for (const thing of r.things) {
        if (thing.kind==='jelly') {
          if (!thing.met && Math.abs(thing.at-now.s)<4 && this.#stings(thing,turtle,now)) this.#knock(thing,on);
          continue;
        }
        if (now.s<thing.at-12 || now.s>thing.at+hulk.long+4 || Math.abs(now.x)>net.wide+1) continue;
        if (touch(thing,now,was,step) && !thing.met) this.#knock(thing,on);
      }
    }
    r.s = now.s;
    r.x = now.x;
    r.y = turtle.depth = Math.max(0,now.y);
    const p = way.point(now.s,now.x,0);
    turtle.x = p.x;
    turtle.z = p.z;
    if (r.over) {
      if (r.over>stream.after) {
        this.ride = null;
        this.rush = this.look = this.lean = 0;
      }
      return;
    }
    r.tape.note(r.clock,r.s,r.x,r.y);
    this.#pass(was,now,on);
    this.#eat(turtle,hand,time,on);
    this.points = this.#bonus+r.caught;
    r.out = Math.abs(now.x)>stream.out ? r.out+step : 0;
    if (r.s>=plan.long) this.#end(bests,on);
    else if (r.out>stream.leaves) {
      r.over = step;
      r.left = true;
      this.#rest(this.#rests);
      this.#suggest(r);
      // The rings only count at the end of a ride.
      const {caught:score,top} = r, added = this.#settle(score), best = on('left',{n:r.n,added}) ?? 0;
      this.#tell(words.another({score,added,top,best}));
    }
  }

  #shove(was,now,across,still,on) {
    const r = this.ride, speed = (now.s-was.s)/step, share = still ? shoving.calmer : 1;
    let lean = 0;
    for (const [at,way] of r.plan.shoves ?? []) {
      const passes = s=>was.s<s && now.s>=s;
      // The warning goes by the speed, which changes, so each one is remembered.
      if (!r.warned.has(at) && now.s<at && at-now.s<=speed*shoving.warns) {
        r.warned.add(at);
        on('near',way);
      }
      if (passes(at)) on('shove',way);
      const [from,to] = [was.s,now.s].map(s=>smooth(at,at+shoving.long,s));
      now.x += way*share*(1-shoving.resists*clamp(-way*across,0,1))*shoving.push*(to-from)*smooth(shoving.fades[1],shoving.fades[0],way*now.x);
      if (now.s>at && now.s<at+shoving.long && !still) lean = -way*shoving.leans*Math.sin(Math.PI*(now.s-at)/shoving.long);
    }
    this.lean = near(this.lean,lean,step,.1);
  }

  #knock(thing,on) {
    const r = this.ride;
    thing.met = true;
    r.hits++;
    r.row = 0;
    r.drag = 1;
    on('hit',thing);
  }
  // Whether any part of a jellyfish touches the turtle.
  #stings(thing,turtle,now) {
    const {way,age} = this.ride, m = {...drifting(thing,age),yaw:0,pitch:0};
    const p = way.point(thing.at,m.x,0), me = way.point(now.s,now.x,0);
    let met = false;
    spheres('jellyfish',{...m,x:p.x,z:p.z},(x,depth,z,radius)=>{ met ||= Math.hypot(x-me.x,depth-now.y,z-me.z)<radius+hits.jelly; });
    return met;
  }

  #pass(was,now,on) {
    const r = this.ride;
    while (r.next<r.rings.length && now.s>=r.rings[r.next].at) {
      const g = r.rings[r.next++], t = clamp((g.at-was.s)/(now.s-was.s || 1),0,1);
      if (Math.hypot(between([was.x,now.x],t)-g.side,between([was.y,now.y],t)-g.depth)>g.r+prize.near) {
        g.missed = step;
        r.row = 0;
        continue;
      }
      g.passed = step;
      r.passed++;
      on('ring',g,++r.row);
    }
  }

  #eat(turtle,hand,time,on) {
    const r = this.ride, eaten = [];
    for (const f of r.fish) {
      if (Math.abs(f.along-r.s)>3) continue;
      const p = f.at(time);
      if (Math.hypot(p.x-turtle.x,p.y+turtle.depth,p.z-turtle.z)<=reach+(hand ? .3 : 0)) eaten.push({f,...p});
    }
    if (!eaten.length) return;
    r.fish = r.fish.filter(f=>!eaten.some(e=>e.f===f));
    r.caught += eaten.length;
    if (!r.top) this.counted[r.n] += eaten.length;
    on('fish',eaten,!r.top);
  }

  #end(bests,on) {
    // `bests` changes as soon as the end is heard.
    const r = this.ride, rings = r.passed, had = bests[r.n]?.rings ?? 0, before = ringsIn(bests), after = before+Math.max(0,rings-had);
    const [extra,energy] = [extraAir,extraEnergy].map(more=>Math.round(more(after))-Math.round(more(before))), loops = {rings,of:r.rings.length,had,extra,energy};
    const bonus = this.#bonus, score = bonus+r.caught;
    r.over = step;
    this.#suggest(r);
    const {top} = r, stars = starsFor(r.plan,score), added = this.#settle(score), best = on('end',{n:r.n,score,bonus,added,stars,rings,run:{score,points:r.tape.points}}) ?? score;
    this.#rest(this.#rests); // This may have been the last ride to finish.
    this.#tell(top ? words.another({stars,score,added,top,best,...loops}) : words.over({stars,score,best:Math.max(best,score),fresh:score>best,last:r.n===rides.length-1,...loops}));
  }
  // Count a try, and return how many more fish that makes.
  #settle(score) {
    const {n} = this.ride, added = Math.max(0,score-this.counted[n]);
    this.counted[n] += added;
    return added;
  }
  #tell(text) {
    this.#over = prize.shown;
    this.#said = text;
  }

  #suggest({n,door,way}) {
    const {x,z,depth,yaw} = door;
    this.#offer = {n,x,z,depth,yaw,way,age:0,taken:0};
  }
  // The player has chosen to try it again.
  retry() { if (this.offering) this.#offer.taken = step; }
  // How much the water hides the picture, from 0 to 1.
  get veil() { return this.#veil; }
  // The offer goes by itself, or the turtle goes back while the picture is hidden. The dive goes on, so nothing else has changed.
  #revisit(turtle,can,on) {
    const o = this.#offer, [comes,stays,goes] = riding.veil;
    if (!o) return void (this.#veil = Math.max(0,this.#veil-step/goes));
    o.age += step;
    if (!o.taken) {
      if (!can || o.age>riding.offers) this.#offer = null;
      return;
    }
    o.taken += step;
    this.#veil = Math.min(1,o.taken/comes);
    if (o.taken<comes+stays) return;
    const {n,x,z,depth,yaw,way} = o;
    Object.assign(turtle,{...place({x,z,depth,yaw},-riding.before,0),heading:yaw,yaw,turn:0,push:0,water:undefined,carried:undefined});
    Object.assign(this,{ride:null,ring:{n,x,z,depth,yaw,way,age:0,leaving:0,was:null,again:true},rush:0,look:0,lean:0});
    this.#offer = null;
    this.#over = 0;
    on('again');
  }

  // The jellyfish near the turtle. They come and go with the ride.
  #float(turtle) {
    const r = this.ride;
    if (!r || !r.plan.twists) {
      if (this.jellies.length) this.jellies = [];
      return;
    }
    const grown = smooth(0,1.2,r.age)*(r.over ? Math.max(0,1-r.over/stream.after) : 1);
    this.jellies = grown<.02 ? [] : r.things.filter(t=>t.kind==='jelly' && t.at>r.s-8 && t.at<r.s+80).map(t=>{
      const m = drifting(t,r.age), {x,z} = r.way.point(t.at,m.x,0);
      return {...m,x,z,yaw:0,pitch:0,phase:t.at,scale:grown,distance:from(turtle,{x,z,depth:m.depth}).away};
    });
  }

  // What comes with going down into the dark.
  #sink(turtle) {
    const r = this.ride, {plan,way,s} = r ?? {};
    const slope = this.on && plan.tips ? (way.level(s+7)-way.level(s-1))/8 : 0;
    const g = plan?.giant, watching = this.on && g ? g.looks*smooth(g.at-g.watched[0],g.at-g.watched[1],s)*smooth(g.at+g.watched[2],g.at,s) : 0;
    // It tips less on a climb, or the turtle would hide the next ring.
    this.tips = near(this.tips,(plan?.tips ?? 0)*(slope<0 ? .6 : 1)*slope*(r?.much ?? 0)-watching,step,.25);
    if (this.on && plan.tips && turtle.push>=0) turtle.pitch -= (1-Math.exp(-8*step))*plan.tips*slope*r.much*1.2;
    this.dark = r ? darkness(plan,s)*(r.over ? Math.max(0,1-r.over/stream.after) : 1) : 0;
    if (this.on && plan.deep) turtle.below = plan.deep;
    else if (turtle.below) {
      turtle.below = Math.min(turtle.below,turtle.depth)-stream.rises*step;
      if (turtle.below<=maxDepth) delete turtle.below;
    }
    if (!g || s<g.from || s>g.to) return void (this.giant = null);
    // Where it is follows how far along the turtle is, not the clock. It moves over for a turtle that comes close.
    const at = g.at+(g.at-s)*g.comes, level = way.level(at);
    const rising = d=>smooth(...g.rises,d), over = rising(at-s), clear = g.clear*over;
    let x = g.side-r.x, up = r.y-(level-g.over*over);
    const apart = Math.hypot(x,up) || 1;
    if (apart<clear) [x,up] = [x,up].map(n=>n*clear/apart);
    const p = way.point(at,r.x+x,0), slopes = (way.level(at+4)-way.level(at-4))/8+g.climbs*(rising(at-s-2)-rising(at-s+2));
    this.giant = {x:p.x,z:p.z,depth:r.y-up,yaw:way.at(at).yaw+Math.PI,pitch:slopes,size:g.size,
      shown:smooth(g.from,g.from+10,s)*(r.over ? Math.max(0,1-r.over/stream.after) : 1)};
  }

  // Each strike is one soft glow, which comes up and dies away. They're far enough apart for the last one to have gone.
  #thunder(still,on) {
    const r = this.ride, storm = r?.plan.storm;
    this.storm = storm ? along(storm.gloom,r.s)*(r.over ? Math.max(0,1-r.over/stream.after) : 1) : 0;
    if (!storm) return void (this.flash = 0);
    r.struck ??= {next:0,ago:9};
    r.struck.ago += step;
    if (this.on && r.s>=storm.strikes[r.struck.next]) {
      r.struck.next++;
      r.struck.ago = 0;
      on('strike');
    }
    const {ago} = r.struck;
    this.flash = this.storm*(still ? lightning.steady : smooth(0,lightning.comes,ago)*Math.exp(-Math.max(0,ago-lightning.comes)/lightning.goes));
  }

  // The best run of this ride goes beside this one. It fades close to the turtle, so it's never in the way, and behind it, where it would fill
  // the view.
  #haunt(turtle) {
    const r = this.ride, now = r?.best && replay(r.best,r.clock);
    if (!now || now.past>=1) return void (this.ghost = null);
    const {x,y,ds,dx,dy,past} = now, s = now.s+ds*past; // It swims on while it fades at the end of its run.
    const {yaw} = r.way.at(s), p = r.way.point(s,x,0), pace = Math.max(6,ds);
    const me = {x:p.x,z:p.z,depth:y}, {ahead} = from(turtle,me,r.way.at(r.s).yaw);
    const near = smooth(1,3.5,Math.hypot(p.x-turtle.x,y-turtle.depth,p.z-turtle.z))*smooth(-3,-1,ahead);
    const heading = yaw+Math.atan2(dx,pace);
    this.ghost = {own:0,...me,heading,yaw:heading,pitch:clamp(Math.atan2(-dy,pace),-.7,.7),turn:clamp(dx/6,-1,1),roll:0,scale:1,
      beat:1.3*r.clock/strokeSeconds,nuzzle:0,toward:0,side:1,wave:0,flipper:1,gaze:0,
      shown:near*(1-past)*(r.over ? Math.max(0,1-r.over/stream.after) : 1)};
  }

  // The ships near the turtle, across the stream.
  #anchor() {
    const r = this.ride;
    if (!r) {
      if (this.crafts.length) this.crafts = [];
      return;
    }
    r.ships ??= r.things.filter(t=>t.kind==='ship').map(t=>{
      const {x,z,yaw} = r.way.at(t.at);
      return {kind:'ship',hull:true,net:false,side:1,at:t.at,x,z,yaw:yaw+Math.PI/2,depth:0,speed:0,beat:.4,shown:1};
    });
    this.crafts = r.ships.filter(c=>Math.abs(c.at-r.s)<85);
    for (const c of this.crafts) c.shown = r.over ? Math.max(0,1-r.over/stream.after) : 1;
  }
}
