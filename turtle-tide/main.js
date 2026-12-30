import * as THREE from 'three';
import { water } from './sea/water.js';
import { heading } from './sea/outcrops.js';
import { reef } from './sea/reef.js';
import { turtle } from './turtle/turtle.js';
import { due, evening, fitting, golden, nights, owned, prized, shells, words as prizes } from './turtle/shells.js';
import { Air, capacity } from './turtle/air.js';
import { Energy, resting, snack, starting } from './turtle/energy.js';
import { Effort } from './turtle/effort.js';
import { createSession, thisTab } from './dive/session.js';
import { describe, restore, savedDive, saving } from './dive/saved-dive.js';
import { GameState } from './state.js';
import { sounds } from './sound/audio.js';
import { diveLog } from './dive/dives.js';
import { preferences } from './dive/preferences.js';
import { ease, guiding } from './turtle/catching.js';
import { Guide } from './dive/guide.js';
import { Homeward } from './dive/homeward.js';
import { compass } from './screen/compass.js';
import { mapButton } from './screen/map-button.js';
import { Chart, charting, plenty, trial } from './screen/chart.js';
import { arrow } from './screen/arrow.js';
import { animalsNear, companion, reefHere, risky } from './screen/nearby.js';
import { facts, order, whys } from './screen/animal-facts.js';
import { all as pages, entries, filled, firsts, sample, words } from './screen/book.js';
import { asking, Challenges } from './dive/challenges.js';
import { challengeCard } from './screen/challenge-card.js';
import { bleaching } from './sea/bleaching.js';
import { offering, subjects, What } from './screen/what.js';
import { closest } from './screen/next-goal.js';
import { whatBox } from './screen/what-box.js';
import { Closer, closeup, showable } from './screen/look-closer.js';
import { testHost } from './screen/test-host.js';
import { whatPanel } from './screen/what-panel.js';
import { bookIcon, peeking } from './screen/book-icon.js';
import { rideCard } from './screen/ride-card.js';
import { ghostLabel } from './screen/ghost-label.js';
import { portraits } from './screen/portraits.js';
import { tank } from './screen/tank.js';
import { Danger, warning } from './life/danger.js';
import { sign } from './screen/sign.js';
import { clearTrail, nudge, nudging, parts, person } from './turtle/nudge.js';
import { stayFor } from './screen/reading.js';
import { speech } from './screen/speech.js';
import { message } from './screen/message.js';
import { Explore } from './dive/explore.js';
import { reefsNear } from './sea/reef-places.js';
import { callers, Seek } from './dive/seek.js';
import { Hints, Invitation, befriending } from './dive/hints.js';
import { finished, Lesson, links, steps } from './dive/lesson.js';
import { lessonView } from './screen/lesson-view.js';
import { welcome } from './screen/welcome.js';
import { bindHUD } from './screen/hud.js';
import { helpBox } from './screen/help.js';
import { position, Shoal } from './life/fish.js';
import { coming, danger, groups, Race, view } from './rides/race.js';
import { pilot } from './rides/routes.js';
import { rainbowFish } from './rides/rainbow.js';
import { streaks } from './sea/streaks.js';
import { effects } from './sea/effects.js';
import { glow } from './sea/glow.js';
import { FlyingFish } from './life/flying-fish.js';
import { Leap, shellHeight } from './life/leap.js';
import { creatures } from './life/creatures.js';
import { startBy } from './life/curious-fish.js';
import { at as grove, inKelp, startBefore, start as woods, urchins } from './sea/kelp.js';
import { living, playing as otterPlays } from './life/otter.js';
import { wildlife, raysNear, reefDen } from './life/wildlife.js';
import { AfterDark } from './life/after-dark.js';
import { darkBodies } from './life/after-dark-bodies.js';
import { diversNear } from './people/divers.js';
import { Meeting } from './people/meeting.js';
import { joining } from './life/companions.js';
import { animals as rules, breeds, display, Encounters, inView as inPicture, pacing, spheres } from './life/encounters.js';
import { frameFace, inviting } from './life/face.js';
import { Faraway, pictured } from './life/faraway.js';
import { Parade } from './life/parade.js';
import { Pod } from './life/pod.js';
import { Turns } from './dive/turns.js';
import { Turtles, body as ridley } from './life/turtles.js';
import { turtleBodies } from './life/turtle-bodies.js';
import { ReefShark, reefShark as blacktip } from './life/reef-shark.js';
import { Harmless } from './life/harmless.js';
import { crowding, JellyWall } from './life/jelly-wall.js';
import { catchers, Litter, littering } from './people/litter.js';
import { litterBodies } from './people/litter-bodies.js';
import { Paddlers, paddling } from './people/paddlers.js';
import { hull, hullParts, inView, Trawler, trawling } from './people/trawler.js';
import { trawlerBodies } from './people/trawler-bodies.js';
import { extraAir, extraEnergy, lasting, rides as ways, Rides, riding, ringsIn } from './rides/rides.js';
import { rideBodies } from './rides/ride-bodies.js';
import { Current, startBeforeTurns, startBeside } from './rides/current.js';
import { currentBodies } from './rides/current-bodies.js';
import { Zap, zapping } from './turtle/zap.js';
import { zapBody } from './turtle/zap-body.js';
import { paddlerBodies } from './people/paddler-bodies.js';
import { beside as sharkside } from './life/whale-shark.js';
import { hailing } from './people/submarine.js';
import { submarineBody } from './people/submarine-body.js';
import { passing } from './sea/streams.js';
import { sensor } from './turtle/sensor.js';
import { phone } from './screen/phone.js';
import { Finger, hurry, reach, Tilt } from './turtle/steering.js';
import { raise, surge } from './sea/surge.js';
import { sandbanks } from './sea/sand.js';
import { swell, advance, ascend, bodyHeight, cameraAngle, cameraPitch, cameraReach, cameraRise, cameraTrail, carry, clamp, deepest, from, hover, lens, near, plunge, sandDepth, smooth, speed, startDepth, steadied, step, stilled, swimmer, verticalRate } from './turtle/swim.js';

const canvas = document.querySelector('canvas');
const hud = document.querySelector('aside');
const play = document.querySelector('#play');
const depth = document.querySelector('#depth');
const look = document.querySelector('#look');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
const camera = new THREE.PerspectiveCamera(60,1,.045,80);
camera.rotation.order = 'YXZ';
camera.layers.enable(1);
const scene = new THREE.Scene();
await globalThis.loadingStep?.('sea');
const sea = water(scene);
const params = new URLSearchParams(location.search);
// Only the game's own address saves a dive or brings one back. A link for trying something never touches the player's.
const real = ![...params].length;
// Settings to use unless the address has its own.
function assume(values) {
  for (const [key,value] of Object.entries(values)) if (!params.has(key)) params.set(key,value);
}
// `energy` starts every real dive with this much, on the bar's scale.
const begins = params.has('energy') ? clamp(Number(params.get('energy'))/100 || 0,resting,1) : starting;
const landscape = await reef(scene,sea);
await globalThis.loadingStep?.('turtle');
const player = turtle(scene,sea.solid);
const drawTurtles = turtleBodies(scene,sea.solid,player);
const drawGhost = turtleBodies(scene,sea.solid,player,1,true);

// `try` brings one kind of animal, or a diver, early in a real dive. A shark is
// `white`, `tiger` or `shark` for both in turn, and `reefshark` is the harmless one. `whale`
// and `humpbacks` bring whales and no other big animal, and `alongside` with it starts beside the mother with 1, the calf with 2 or the third whale with 3. `octopus` starts near one that's out. `farshark` is one that stays far off.
// `puffer` starts near one of the fish in curious-fish.js, and so does the name of any other kind there.
// `flyingfish` brings a shoal of those.
// `litter` brings one piece after another, and `bag`, `rings`, `bottle`, `can`, `wrapper`, `straw`, `cup` and `shoe` only that. `people` starts near some people paddling, and in `dropped` one of
// them soon drops something.
// `ship` brings a fishing ship, and `net` one that's pulling a net.
// `course1` starts in front of the ring of the first fast ride, and so on for each of them. `course` is the first one too.
// `current` starts beside the great current, facing it.
// `nurse`, `whaleshark`, `sunfish` and `submarine` bring the harmless ones in harmless.js. `wall` brings a crowd of jellyfish. `wreck`
// starts in front of the nearest sunken ship, and `kelp` at the edge of the kelp forest. `garibaldi`,
// `otter` and `urchin` start inside it. `hello` brings the
// two friendly divers. `waves` starts beside a reef in the shallows, where everything sways, and `waves=0` with it or any
// other link keeps the water still, to compare. `what` starts near an animal that soon has a "What is this?" box, and `bleached` in front of some white coral.
// Any kind in curious-fish.js with `what=1`, and `challenge`, are the ones to try "Show me" with. A challenge's target can also be set for testing.
// `explore` has the words that a new player gets after their last fish to learn with, about going deeper and the map.
// `learn1` has the first dive of a new player, with the welcome and then the lesson in lesson.js. `learn2` and `learn3` are the same.
// `shells` starts by a reef with one page to go before the first shell to win. `found=29`, `39`, `49` or `59` with it is for the others, and
// `found=50` has them all to give at once. `shell` with any address puts that one on.
// `parade` has the golden shell on already, and soon brings the parade for it.
// `found` with any of the others starts with that many pages of the ocean book filled, so `found=1` is a new player's.
// `what=1` with any of the others brings its box as soon. `animals` has every kind in the ocean book, and `book` opens it with some of them still to find. `dolphins` brings the pod, `turtles` a few other turtles, and `dolphin` two or three that only cross. `meet` shows an animal swimming in
// circles in front of a waiting turtle, and `approach` swims towards it as in a
// dive, without the ending. `life` goes to one of the other animals. They all have
// a place of their own to start from.
const meet = params.get('meet'), approach = params.get('approach'), life = params.get('life');
// Each has room around it there, whatever the seed.
if (meet || approach) assume({at:meet ? 46 : 75,x:0,heading:meet ? 90 : 0,depth:8});
// `tired` shows a turtle with little energy, which looks back every few seconds.
// A number sets the energy, so `tired=100` is a lively one. With `still`, it's
// looking back.
if (params.get('try')==='shells') assume({found:14});
if (params.get('try')==='parade') assume({found:prized});
const weary = params.has('tired') ? clamp(Number(params.get('tired')) || 100*resting,100*resting,100)/100 : undefined;
if (params.get('try')==='rescue') assume({waves:0});
if (weary) assume({at:75,x:0,heading:0,depth:8});
const animals = creatures(scene,sea.solid,sea.above);
const reefLife = wildlife(scene,sea.solid,sea.uniforms,(x,y,z,large)=>fx.bubble(x,y,z,large),
  (way,p,far)=>audio.scuba(way,clamp(from(swim,p).side/4,-1,1),far),present,at=>fx.ink(at));
const spot = life && reefLife.spot(life);
if (spot) assume(spot);

// Study controls. A fixed time locks both the pose and the ocean. Holding
// position instead leaves the ripples, strokes and currents running.
const seconds = clamp(Number(params.get('at')) || 0, -600, 600);
const bearing = params.has('heading') ? (Number(params.get('heading'))%360 || 0)*Math.PI/180 : undefined;
// Animals need deep, open water, so trying one starts there. `reef` starts on the
// sand in front of the nearest wide reef, facing it. `map` starts far out in deep water, with a
// few places already found, and `places` starts there with many. The whales start where there's
// room for them on every side.
const roomy = {x:-220,z:-580,heading:2,yaw:2}, remote = {x:62,z:-520,heading:.6,yaw:.6};
const further = (at,back)=>({...at,x:at.x-back*Math.sin(at.heading),z:at.z+back*Math.cos(at.heading)});
const [firstBank] = sandbanks.at, paddlersAhead = {x:firstBank.x,z:firstBank.z-27,heading:Math.PI,yaw:Math.PI};
const starts = {parade:roomy, flashlight:roomy, comb:roomy, shells:{x:45,z:3,heading:0,yaw:0}, current:startBeside(), current2:startBeforeTurns(), course:roomy, ...Object.fromEntries(ways.map((_,i)=>['course'+(i+1),roomy])), litter:roomy, bag:roomy, rings:{...paddlersAhead,z:firstBank.z-33}, bottle:roomy, can:roomy, wrapper:roomy, straw:roomy, cup:roomy, shoe:roomy, net:roomy, ship:roomy, rescue:{...paddlersAhead,z:firstBank.z-sandbanks.flat[1]-33}, people:paddlersAhead, dropped:paddlersAhead, whale:roomy, humpbacks:roomy, diver:{}, map:remote, places:remote, reef:{x:45,z:9,heading:0,yaw:0}, life:{x:45,z:3,heading:0,yaw:0}, reefshark:{x:45,z:4,heading:0,yaw:0}, nurse:{x:-79,z:-35,heading:0,yaw:0}, whaleshark:roomy, sunfish:roomy, submarine:roomy, explore:{}, wall:roomy, friends:{x:0,z:-470,heading:0,yaw:0}, what:further(startBy('lionfish'),4), bleached:bleaching.start, hello:{x:-400,z:-350,heading:0,yaw:0}, flyingfish:{x:-40,z:-290,heading:0,yaw:0}, waves:{x:-68,z:58,heading:1.45,yaw:1.45}, leap:roomy, ...Object.fromEntries(links.map(name=>[name,{}])), dolphinrace:roomy, deeprace:roomy, wreckrace:{x:0,z:-110,heading:-.45,yaw:-.45}, dolphins:{x:-40,z:-290,heading:0,yaw:0}, turtles:{x:-40,z:-290,heading:0,yaw:0}, octopus:{x:42.6,z:-14,heading:0,yaw:0}, challenge:{x:42.6,z:-14,heading:0,yaw:0}, wreck:{x:-17.7,z:-151.8,heading:-.7,yaw:-.7}, kelp:woods, otter:startBefore({x:grove.x+living.bed[0],z:grove.z+living.bed[1]},9,1.65), garibaldi:further(startBy('garibaldi'),8), urchin:startBefore(urchins[0],23,1.65)};
const challengeTarget = params.get('try')==='challenge' && params.get('target');
const challengeStarts = {kelp:{x:100,z:-70,heading:1.85,yaw:1.85},paddler:paddlersAhead,stingray:{x:98,z:1,heading:Math.PI,yaw:Math.PI},coral:{x:36,z:31,heading:0,yaw:0}};
const opening = ()=>Object.assign(swimmer(),params.has('try') && (challengeStarts[challengeTarget] ?? starts[params.get('try')] ?? startBy(params.get('try')) ?? {x:80,z:-420,heading:0,yaw:0}));
let swim = swimmer(seconds*speed, Number(params.get('x')) || 0,
  params.has('depth') ? Number(params.get('depth')) || 0 : startDepth, bearing);
const study = ['at','hold','still','until','up','study'].some(key=>params.has(key));
const showFish = !study || params.get('fish')!=='0';
// The last pause for drawing. After this the start screen is filled in, and it would show while loading.
await globalThis.loadingStep?.('animals');
const game = new GameState();
const session = study ? null : createSession(real ? {} : {places:thisTab});
const model = study ? null : tank(renderer,sea,landscape,player);
const audio = sounds(game);
const fx = effects(scene,sea.solid);
const drawGlow = glow(scene,sea.uniforms), drawDark = darkBodies(scene,sea.solid);
const drawRainbow = rainbowFish(scene,sea.solid);
const rushPast = streaks(scene);
const drawSubmarine = submarineBody(scene,sea.solid);
const drawLitter = litterBodies(scene,sea.solid);
const drawShips = trawlerBodies(scene,sea.solid,sea.above);
const drawRides = rideBodies(scene,sea.solid,sea.uniforms);
const drawCurrent = currentBodies(scene,sea,player);
const drawZap = zapBody(player);
const drawPaddlers = paddlerBodies(sea.above,sea.solid,paddling.most,sea.uniforms);
const gentle = matchMedia('(prefers-reduced-motion: reduce)');
// How much the water near the beach moves back and forth. The older study views keep it still.
const swaying = ()=>study || params.get('waves')==='0' ? 0 : gentle.matches ? surge.calm : 1;
surge.much = swaying();
// A fixed seed repeats the same animals for the same swim.
const chosen = Number(params.get('seed'));
const teaches = !study && links.includes(params.get('try'));
// Whether this dive has the lesson: a new player's, until they've finished or skipped it.
const learning = ()=>replaying || teaches || real && game.learnt<finished;
let replaying = false; // Whether the player has asked to see it again.
const whales = ['whale','humpbacks'].includes(params.get('try'));
const company = ()=>new Encounters(chosen || 1+Math.floor(Math.random()*1e9),approach || (whales ? 'whales' : teaches ? undefined : params.get('try')));
// `rainbow` brings a rainbow fish early in a real dive, and `rainbow=shark` also
// brings a shark into every race.
const raced = {wreckrace:'wreck',deeprace:'deep',dolphinrace:'dolphins'}[params.get('try')];
let leading = !!raced;
const treat = ()=>new Race(encounters.seed,params.get('rainbow') ?? undefined,raced ?? !params.has('rainbow'));
const distant = whales ? 'humpbacks' : params.get('try')==='farshark' ? 'shark' : undefined;
let wonder, challenge, gifts = 0; // Which animal asks "What is this?"
const glance = new Closer(); // Takes the camera to a small animal while the dive waits.
let showLesson; // Draws the lesson, once there has been one.
let had = 0; // How many fish there were when the lesson last looked.
let hello; // Shows the welcome, once there has been one.
let coach, briefing = false; // Shows what fast rides are for, and whether it's due.
let world; // The seed for what lives around the reefs.
let strength = 0; // How many rings make the turtle stronger, out of the best try of each fast ride.
const fullAir = ()=>capacity+extraAir(strength);
const freshAir = (level=fullAir())=>new Air(level,fullAir());
let air, energy, effort, shoal, encounters, faraway, tip, race, dare, homeward, guide, hints, praise, threat, taught, apart, parting, entering, inhaling, noseIn, visit, pod, mates, parade, harmless, flyers, leap, wall, dark, lesson, litter, paddlers, ships, rides, current, zap, turns, shoo, invitation, explore;
const seek = new Seek(); // The way to something from the ocean book, which lasts from one dive to the next.
let starred = ''; // Which one the arrow's star is up for.
let sought = '';
let peek = null; // An animal that the camera goes to look at once the dive is on again. // The one that was looked for, until it has been shown going into the book.
let untouched = false; // Whether the sea is still as it was when the break began, so the dive can go on in it.
// Everything that starts again with each dive.
function renew(seed) {
  untouched = false;
  air = freshAir();
  energy = new Energy(starting,lasting(strength));
  effort = new Effort();
  shoal = new Shoal();
  encounters = company();
  world = seed ?? encounters.seed;
  visit = new Meeting(encounters.seed,params.get('try')==='hello',game.friends);
  encounters.divers = (place,later)=>[...diversNear(place,time+later,world),...visit.later(later),...reefLife.later?.(later) ?? []];
  pod = new Pod(encounters.seed,params.get('try')==='dolphins');
  mates = new Turtles(encounters.seed,params.get('try')==='turtles');
  parade = new Parade(encounters.seed);
  flyers = new FlyingFish(encounters.seed,params.get('try')==='flyingfish');
  leap = new Leap(encounters.seed,params.get('try')==='leap');
  encounters.pod = params.get('try')!=='dolphin';
  // The link for the whale brings the one that crosses first, and the other one brings the family.
  faraway = new Faraway(encounters.seed,distant,params.get('try')==='whale' ? 15 : 1);
  tip = new ReefShark(encounters.seed,params.get('try')==='reefshark');
  harmless = new Harmless(encounters.seed,params.get('try'));
  wall = new JellyWall(encounters.seed,params.get('try')==='wall');
  dark = new AfterDark(world,params.get('try'));
  litter = new Litter(encounters.seed,params.get('try'));
  paddlers = new Paddlers(world,challengeTarget==='paddler' ? 'people' : params.get('try'));
  ships = new Trawler(encounters.seed,params.get('try'));
  rides = new Rides(encounters.seed,ways.findIndex((_,i)=>params.get('try')==='course'+(i+1))+1 || Number(params.get('try')==='course'));
  // A link that tries something else keeps the sea clear for it at first.
  if (params.has('try') && !teaches && !encounters.trying) encounters.wait = 45;
  if (params.has('try') && !teaches && !rides.trying) rides.wait = 75;
  turns = new Turns();
  shoo = 0;
  current = new Current(encounters.seed);
  zap = new Zap();
  game.update({snag:'',lost:0,visiting:''});
  race = treat();
  dare = 0;
  homeward = new Homeward();
  guide = new Guide();
  wonder?.begin();
  glance.stop();
  challenge = new Challenges(encounters.seed,challengeTarget || params.get('try')==='challenge',game.practice>=guiding.enough);
  hints = new Hints();
  invitation = new Invitation();
  explore = new Explore();
  seek.start(seek.kind);
  lesson = learning() ? new Lesson({from:replaying || teaches ? 0 : game.learnt,all:replaying}) : null;
  if (lesson) showLesson ??= picture();
  had = 0;
  praise = false;
  threat = new Danger();
  taught = null;
  apart = Infinity;
  parting = 0;
  entering = false;
  inhaling = 0;
  noseIn = 6;
}
renew();
if (weary) effort = new Effort([3,3]);
let away = [0,0,0], countdown = 0, cheer = 0, afterBreak = false, plunging = false;
let kept = null; // A dive to carry on with, from before the page closed or before a break.
let saveIn = 0, asked = 0; // The wait until it's saved again, and when the player was asked about ending it.
// A link with `try` leaves everything that's saved as it was.
const trying = {map:trial,places:plenty,book:['wreck/0/0']}[params.get('try')], unsaved = {getItem:key=>localStorage.getItem(key),setItem() {}};
const keeper = savedDive(), open = study ? null : keeper.read();
const {values,dives,latest,save,remember,places,keepPlaces,animals:friends,keepAnimals,rides:ridden,keepRides,ghost,keepGhost,explained,keepExplained} = study ? {} : preferences(params.has('try') ? ()=>unsaved : undefined,open?.score);
const log = study ? null : diveLog(dives,save,latest);
if (values) {
  game.update(values);
  remember(game);
  // Start the lessons again, for trying the guide and the warnings.
  if (params.has('guide') || teaches) game.update({practice:0,jellyfish:0,shark:0,faces:0,hellos:0,giants:0,walls:0});
  if (teaches) game.update({welcomed:0,mapped:0});
  if (params.get('try')==='explore') game.update({practice:guiding.enough-1,mapped:0});
  if (params.get('try')==='net') game.update({nets:0});
  if (rides.trying || (params.has('found') || params.has('what')) && !teaches || ['what','bleached','book','litter','bag','rings','bottle','can','wrapper','straw','cup','shoe','net','ship','people','rescue','dropped','challenge','flyingfish','leap','kelp','garibaldi','otter','urchin'].includes(params.get('try'))) game.update({practice:guiding.enough}); // They wait for the end of the lesson.
}
// The best score, stars and rings in each fast ride. A link for trying something neither uses nor changes the ones that are saved.
const bests = real ? ridden() : [], ghosts = real ? ways.map((_,i)=>ghost(i)) : [];
let told = !study && explained(); // Whether the player has read what the see-through turtle is.
strengthen();
const easy = params.get('try')==='shells' ? ['chromis','anthias','damsel'] : []; // Left for last, because they're right by the start.
const stocked = !study && params.has('try') && params.has('found') ? [...pages].sort((a,b)=>easy.includes(a)-easy.includes(b)).slice(0,Math.max(1,Number(params.get('found')) || 0)) : null;
const chart = study ? null : new Chart(stocked ? [] : trying ?? places());
let search = 0;
const veil = document.getElementById('veil'), retry = document.getElementById('retry');
const finger = new Finger(), leaning = new Tilt();
let rested = false; // Whether tilting was resting after a drag when the turtle last swam.
const nightly = ['night','flashlight','comb'].includes(params.get('try')); // Links for a night dive.
// The kinds of animal that the player has met, with how many "What is this?" boxes each has had. A link for trying something
// starts the boxes again and never changes what's saved.
const known = {turtle:0,...study || stocked ? {} : friends()}, curiosity = ['what','bleached'].includes(params.get('try')) || params.has('what');
if (!real) for (const kind of stocked ?? {animals:order,book:sample}[params.get('try')] ?? Object.keys(known)) known[kind] = 0;
wonder = new What(known,curiosity);
if (!study) {
  const count = filled(known,chart.found.keys()).length;
  // One page short of a goal, it has the shells before that one already.
  if (params.get('try')==='shells') {
    const given = shells.some(s=>s.at===count+1) ? count : 0;
    game.update({prizes:given,shell:owned(given).at(-1).name,paraded:Number(given>=prized)});
  }
  else if (nightly) game.update({prizes:Math.max(count,shells.find(s=>s.name==='night').at),shell:'night',paraded:1});
  else if (params.get('try')==='parade') game.update({prizes:count,shell:owned(count).at(-1).name,paraded:0});
  else if (!real) game.update({prizes:count,paraded:1}); // Any other link is for trying something else.
  player.wear(params.get('shell') ?? fitting(game.shell,count,game.prizes));
} else if (params.has('shell')) player.wear(params.get('shell'));
// Night starts at once for a dive that begins with it.
if (params.has('night') || nightly) game.update({night:'night'});
sea.uniforms.night.value = Number(game.night==='night');
const falls = 1.2; // The light takes this many seconds to change when the player picks day or night.
// Returns whether the light has just changed.
function dusk(dt) {
  const to = Number(game.night==='night'), {night} = sea.uniforms;
  if (night.value===to) return false;
  night.value = gentle.matches ? to : clamp(night.value+Math.sign(to-night.value)*dt/falls,0,1);
  return true;
}
// Put on another shell, and draw the compass's turtle with it too.
function wear(name) {
  player.wear(name);
  game.update({shell:name});
  model.above(document.querySelector('#compass .turtle'),swim);
}
let help; // "How to play", once there is one.
let resuming = false; // Whether the countdown carries on with a dive that was paused for the panel.
// How the player last steered without tilting, or probably will on this screen.
let habit = matchMedia('(pointer: coarse)').matches ? 'drag' : 'keys';
const motion = study ? null : sensor(game,leaning);
const awake = study ? null : phone(game);
// Before the HUD's own listener, which draws the map on this canvas.
window.addEventListener('resize',resize);
const warn = bindHUD(game,study);
const point = arrow(camera), show = compass(), speak = speech(camera), write = message(camera,document.getElementById('hint')), mark = sign(camera);
const drawings = study ? null : portraits(renderer,sea,landscape,player), card = study ? null : challengeCard(drawings,showMe);
const box = study ? null : whatBox(camera,ask,showMe), panel = study ? null : whatPanel(drawings,known,()=>chart.found.keys(),{wear,get worn() { return player.shell; },get prizes() { return game.prizes; },get paraded() { return game.paraded; },parade() { encore = true; },get seekable() { return !novice(); },get seeking() { return seek.kind; },seek:follow}), icon = study ? null : bookIcon(browse,()=>gentle.matches), rival = study ? null : ghostLabel(camera);
const ready = !params.has('at');
let held = params.has('hold') || !!meet || !!spot;
// Stop a trial by elapsed swim time, even when travelling back up the shelf.
let remaining = params.has('until') ? Math.round((Number(params.get('until'))-seconds)/step) : Infinity;
let frozen = params.has('still');
let time = clamp(Number(params.get('time') ?? seconds) || 0,0,3600);
let guides = params.get('particles') !== '0';
let economy = params.get('quality') === 'low';
let looking = params.has('up');
let tilt = Number(looking);
let greeting = Number(ready);
let narrow, wide, rear, last, remainder = 0;
if (weary) {
  // Begin settled, before the first look back.
  for (let t=0; t<30; t+=step) effort.advance(weary,step);
  if (frozen) for (let t=0; t<9 && effort.look<1; t+=step) effort.advance(weary,step,{clear:!gentle.matches});
}
const intervals = [];
function resize() {
  last = undefined;
  intervals.length = 0;
  camera.aspect = innerWidth/innerHeight;
  ({narrow,view:wide,back:rear} = lens(camera.aspect));
  camera.fov = wide;
  camera.updateProjectionMatrix();
  const budget = Math.sqrt((economy ? 900000 : 2000000)/(innerWidth*innerHeight));
  renderer.setPixelRatio(Math.min(devicePixelRatio,economy ? 1 : 1.65,budget));
  renderer.setSize(innerWidth,innerHeight,false);
}
resize();

const keys = new Set();
function clear() {
  finger.clear();
  keys.clear();
}
// The next frame counts from when it's drawn, not from the last one.
function retime() {
  last = undefined;
  remainder = 0;
  intervals.length = 0;
}
function snapshot() {
  return describe({swim,air,energy,collected:shoal.collected,lasted:encounters.clock,time,seed:world,waits:waits(),rides:rides.counted});
}
// How long until each thing comes, for carrying on with a dive.
const timed = ()=>({crossing:encounters,ring:rides,race,pod,mates,flyers,leap,wall,ships,divers:visit,far:faraway,challenge});
function waits() {
  return {...Object.fromEntries(Object.entries(timed()).map(([name,a])=>[name,a.wait])),harmless:harmless.waits,litter:litter.waits,white:encounters.white,seen:rides.seen,rainbow:race.seen};
}
function waitOn({white=false,seen=false,rainbow=false,harmless:gentle,litter:drifting,...rest}) {
  for (const [name,a] of Object.entries(timed())) if (name in rest) a.wait = rest[name];
  if (gentle) harmless.waits = gentle;
  if (drifting) litter.waits = drifting;
  encounters.white = white;
  rides.seen = seen;
  race.seen = rainbow;
}
function keep() {
  saveIn = saving.every;
  keeper.save(snapshot());
  session.touch();
  chart.save(places,keepPlaces);
}
// Put the turtle back where a dive was, with no animals near.
function bringBack(dive) {
  const from = restore(dive,fullAir());
  renew(dive.seed);
  swim = from.swim;
  air = freshAir(from.air);
  energy = new Energy(from.energy,lasting(strength));
  shoal = new Shoal(from.collected);
  had = shoal.collected.size;
  if (lesson) air = freshAir(); // The low oxygen warning mustn't come in the middle of it.
  encounters.resume(dive.lasted,false);
  waitOn(dive.waits ?? {});
  rides.counted = rides.counted.map((_,i)=>dive.rides?.[i] ?? 0);
  time = dive.time;
  greeting = 0;
  reefLife.reset(world);
  paddlers.settle(swim,game.practice>=guiding.enough && !lesson);
  fx.reset();
  game.update({score:dive.score,air:air.level,energy:from.energy});
}
// Whether the saved dive isn't the one this page has, because another page has started, ended or carried on with one.
function moved() {
  if (!real) return false;
  if (keeper.mine) return keeper.taken();
  const now = keeper.read();
  return now?.id!==kept?.id || now?.at!==kept?.at;
}
// The start screen, with the saved dive if there is one.
function arrive() {
  if (!keeper.mine || keeper.taken()) {
    keeper.leave();
    kept = real ? keeper.read() : null;
  }
  if (kept) bringBack(kept);
  else {
    swim = opening();
    greeting = 1;
    renew();
    fx.reset();
    game.update({score:0});
  }
  transition('ready',{reason:kept ? 'back' : ''});
}

function transition(phase,values={}) {
  // A drag or key held through the countdown should steer on the first step.
  if (phase!=='playing') {
    clear();
    wonder.drop();
    // One that the player stopped to look at goes on afterwards.
    if (!(glance.on && glance.seeking)) challenge.drop();
    // The camera is back by the end of the countdown after the panel.
    if (['paused','countdown'].includes(phase)) glance.leave();
    else glance.stop();
    if (!['paused','countdown','playing'].includes(phase)) peek = null;
  }
  if (phase!=='paused') panel?.hide();
  help?.hide();
  hello?.hide();
  coach?.hide();
  briefing = false;
  retime();
  // Record a dive however it ends. A pause or a break doesn't end it.
  const swam = ['playing','paused'].includes(game.phase);
  if (!study && ['finished','over','met'].includes(phase)) {
    // If another page has carried on with it, it's counted there.
    const place = !keeper.taken() && log.end(game.score);
    if (place) values = {...values,place};
    kept = null;
    if (real) keeper.clear();
  }
  if (phase==='break' && swam) {
    kept = snapshot();
    // Nothing dangerous can be near as the player comes back, so then the sea is built again and starts as quietly as a new dive.
    // A race or a fast ride ends with the break too.
    const risky = encounters.current && rules[encounters.current.kind].danger || wall.busy;
    untouched = !risky && !race.on && !rides.on && !current.on;
    if (risky) kept.waits.crossing = Math.max(kept.waits.crossing,pacing.quiet);
  }
  if (!study && swam && ['paused','break'].includes(phase)) real ? keep() : session.touch();
  if (game.phase==='playing' && phase!=='playing') chart.save(places,keepPlaces);
  // However the phone is held as a dive starts or carries on counts as level.
  if (game.phase==='playing') rested = leaning.resting;
  if (phase==='playing') {
    leaning.level();
    // Putting the phone down between dives isn't a tilt to steer.
    if (rested) leaning.rest();
  }
  game.update({cue:'',learning:'',...values,phase});
}

function clock() {
  if (study || afterBreak) return;
  const status = session.status();
  const seconds = Math.ceil((status.expired ? status.breakRemaining : status.remaining)/1000);
  if (status.expired) {
    const phase = status.breakComplete ? 'rested' : 'break';
    if (phase!==game.phase) {
      transition(phase,{seconds,reason:kept || ['playing','paused'].includes(game.phase) ? 'dive' : 'session'});
      return;
    }
  }
  if (seconds!==game.seconds) game.update({seconds});
}

function enterPlay(values) {
  if (!session.start(afterBreak)) {
    afterBreak = false;
    clock();
    return;
  }
  afterBreak = false;
  const again = game.phase==='paused' || resuming, same = again || untouched;
  kept = null;
  untouched = false;
  resuming = false;
  transition('playing',values);
  if (same) {
    lesson?.again();
    rides.again();
    current.again();
  }
  if (!real || again) return;
  keeper.begin(snapshot());
  saveIn = saving.every;
}

// Whatever was still on the screen when a dive starts afresh.
const cleared = {race:0,racing:'',riding:'',retry:false,breathing:false,warning:'',hint:'',hinting:'',asking:false};
let answering = false; // An iPhone is asking the player about tilting.
function start() {
  if (study) {
    if (game.phase==='ready') transition('study');
    return;
  }
  clock();
  if (answering || !['ready','paused','finished','over','met','rested'].includes(game.phase)) return;
  // The first tap shows what there is now.
  if (moved()) return arrive();
  audio.unlock();
  if (learning() && !game.welcomed && !kept && game.phase!=='paused') return greet(()=>{
    game.update({welcomed:1});
    start();
  });
  if (motion.asks) {
    // Start once they've answered, whatever the answer is.
    answering = true;
    awake.ask(); // It needs this tap, which may be too long ago once they've answered.
    motion.ask().then(()=>{
      answering = false;
      if (!document.hidden) start();
    });
    return;
  }
  if (game.phase==='paused') return enterPlay();
  afterBreak = game.phase==='rested';
  if (afterBreak) audio.restartMusic();
  if (kept) {
    // The start screen already shows it.
    if (afterBreak && !untouched) bringBack(kept);
    else if (air.level<saving.air) air = freshAir(saving.air);
  } else {
    swim = opening();
    greeting = 1;
    renew();
    if (paddlers.trying) paddlers.settle(swim,true);
    ships.settle(swim);
    rides.settle(swim,bests);
    if (params.get('try')==='humpbacks' && params.has('alongside')) faraway.startBeside(swim,Number(params.get('alongside')));
    energy.level = begins;
    reefLife.reset(world,params.get('try')==='friends');
    fx.reset();
    game.update({score:0,air:air.level,energy:begins});
  }
  log.begin();
  transition('countdown',{...cleared,place:0,beat:kept && log.best,reason:'',
    seconds:afterBreak ? session.duration/1000 : game.seconds,cue:'3'});
  countdown = 3;
  audio.count(3);
}

// The pause screen. The map shows the turtle facing the way the screen and the compass do.
function rest() {
  transition('paused',{reason:'',novice:novice(),next:log.next(game.score),map:{view:size=>chart.view({...swim,heading:swim.yaw},size),draw:(...where)=>model.draw(...where,swim,time),show:(...what)=>panel?.show(...what),redraw:()=>draw(0)}});
}

// Someone who opens it when they're asked to has learnt what it's for.
function openMap() {
  if (explore.opened()) game.update({mapped:1});
  pause();
}

// Pause for the panel about the animal with a box.
function ask() {
  if (game.phase!=='playing' || !wonder.subject || wonder.subject.ringed) return;
  if (!session.pause()) return clock();
  const animal = wonder.subject, why = animal.why && whys[animal.kind], kind = wonder.open();
  if (real) keepAnimals(known);
  transition('paused',{learning:kind});
  audio.mute();
  panel.show(why ? why.picture : kind,{dive:true,own:why || undefined,look:!why && !animal.found && lookable(animal) ? ()=>{ peek = animal; } : undefined,then:size=>{
    carryOn();
    if (game.phase==='countdown' && !why) icon.fly(size); // Only what has a page goes into the book.
  }});
}
// Take the camera to the animal with a box, or that a challenge asks for, while the dive waits. Pressed again, it comes back.
function showMe() {
  if (game.phase!=='playing' || !glance.on && icon?.peek()) return;
  if (glance.on) return glance.leave();
  const {x,y,z} = camera.position, seeking = !wonder.subject, a = wonder.subject ?? glance.sought;
  if (seeking ? !showable(a) : !glance.offered) return;
  // What a challenge asks for has a box of its own as well as the card.
  turnTo(a,{seeking,see:!seeking && !a.gone});
}
// Send the camera to an animal. `options` are for glance.begin().
function turnTo(a,options) {
  const now = whereabouts(a);
  if (!now) return;
  const {x,y,z} = camera.position;
  Object.assign(a,now);
  if (!glance.begin(a,{eye:{x,z,depth:-y},yaw:swim.yaw},swim,camera.aspect,{still:gentle.matches,steering:steering(),...options})) return;
  // It has a ring round it until the camera leaves. The one that already had a box keeps it, one that has just been found or that a
  // challenge asks for gets one, and one that's been read about has the ring alone.
  if (wonder.subject!==a) wonder.subject = Object.assign(a,subjects[a.kind],{quick:false,gone:false,ringed:!a.found && !options.seeking});
  cheer = 0;
  game.update({cue:''});
  looked.textContent = 'Looking at '+facts[a.kind].called+'.';
}
const looked = document.getElementById('looking');
// Whether the camera could go and look at an animal: a small one that's still near enough.
function lookable(a) {
  if (!showable(a) || a.m?.flees) return false;
  const now = whereabouts(a);
  return !!now && from(swim,now).away<closeup.far;
}
// Take the camera to one with no box, when it's been asked for by the words about it. One that has just been found gets longer.
function lookAt(a) {
  if (game.phase!=='playing' || glance.on || !lookable(a)) return;
  turnTo(a,{see:true,stays:a.found ? peeking.stays : undefined,steady:a.found ? closeup.steady : 0});
}
// The nearest one of a kind that the camera could look at, or nothing.
const onShow = kind=>sighted(kind).filter(lookable).sort((a,b)=>from(swim,a).away-from(swim,b).away)[0];
// Where an animal is now, however far it is from the turtle, or null.
function whereabouts(a) {
  if (a.kind==='urchin') return {x:a.x,depth:a.depth,z:a.z}; // They never move.
  let found = null, least = 5;
  reefLife.near(swim,(kind,m,at=m)=>{
    const off = kind!==a.kind ? Infinity : m===a.m ? 0 : Math.hypot(at.x-a.x,at.z-a.z);
    if (off<least) [found,least] = [{m,x:at.x,depth:at.depth,z:at.z},off];
  },a.kind,60);
  return found;
}
const manner = ()=>habit==='keys' ? 'keys' : game.tilt ? 'tilt' : 'drag';
// Pause for the ocean book.
function browse() {
  if (game.phase!=='playing') return;
  if (!session.pause()) return clock();
  transition('paused',{learning:'book'});
  audio.mute();
  panel.choose({dive:true,then:carryOn});
}
// Show the way to one that isn't in the book yet, or stop if `kind` is ''. From the start or end of a dive, it starts one.
function follow(kind) {
  seek.start(kind);
  if (!kind) return;
  if (facts[kind]?.night) game.update({night:'night'});
  if (game.phase!=='paused') start();
}
// Bring one of the visitors sooner, for someone who's looking for it.
function summon(kind) {
  const [who,what] = callers[kind] ?? [];
  if (!who) return;
  const visitor = {faraway,encounters,pod,mates,flyers,harmless,tip,wall,litter,ships,visit}[who];
  // The pod's and the other turtles' `call` is for the parade, and takes something else.
  if (visitor.call && who!=='pod' && who!=='mates') visitor.call(what);
  else visitor.wait = 1;
}
// Where each one of a kind is now, and where the ones live that only this file can find.
const sighted = kind=>animalsNear({encounters,faraway,pod,mates,tip,harmless,wall,flyers,shoal,leap,litter,paddlers,ships,dark:nightlife()},reefLife,swim,time,kind==='hatch' ? 'net' : kind);
const finders = {
  stingray:at=>raysNear(at).map(({x,z})=>({x,z,depth:sandDepth(-z)-1})),
  octopus:at=>reefsNear(at,0).map(reefDen).filter(Boolean).map(({x,y,z})=>({x,z,depth:-y})),
  paddler:()=>paddlers.destinations.map(({x,z})=>({x,z,depth:1}))
};
function lead() {
  if (!seek.kind) return;
  const clear = game.phase==='playing' && !novice() && !lesson?.on && !entering && !air.warning && !air.breathing && !race.on && !rides.busy && !current.on
    && !visited() && !gazing() && !menaced() && !snagged() && !wonder.subject && cheer<=0 && !explore.words;
  // Getting there is enough to go in the book, without the second's clear look that others take.
  if (seek.advance(swim,{clear,about:sighted,call:summon,world,finders},step) && !(seek.kind in known) && facts[seek.kind]) {
    known[seek.kind] = 0;
    if (real) keepAnimals(known);
  }
}

// Pause to say what fast rides are for, as the first one starts. It's saved once it has been read.
function brief() {
  if (!session.pause()) return clock();
  transition('paused',{learning:'ride'});
  audio.mute();
  coach ??= rideCard(drawings);
  coach.show(()=>{
    game.update({coached:1});
    carryOn();
  });
}
// The welcome for a new player. Its map is one from many dives, because theirs has nothing on it yet. The turtle is where the thumb doesn't hide it.
function greet(then) {
  const x = -160, z = -330, heading = .9, example = new Chart(plenty);
  hello ??= welcome(drawings,{view:size=>example.view({x,z,heading},size),draw:(...where)=>model.draw(...where,{...swim,x,z,heading,yaw:heading},time)});
  hello.show(then);
}
// Have the welcome and then the lesson again in the same dive. Everything else starts afresh, as after closing the page, so nothing gets in its way.
function relearn() {
  clock();
  if (game.phase!=='paused') return;
  if (moved()) return arrive();
  greet(restart);
}
function restart() {
  clock();
  if (game.phase!=='paused') return;
  if (moved()) return arrive();
  replaying = true;
  bringBack(snapshot());
  replaying = false;
  game.update(cleared);
  carryOn();
}
// Count down again, then go on with the same dive.
function carryOn() {
  clock();
  if (game.phase!=='paused') return;
  if (moved()) return arrive();
  audio.unlock();
  resuming = true;
  transition('countdown',{reason:'look',cue:'3'});
  countdown = 3;
  audio.count(3);
}

function pause() {
  if (study) return;
  if (resuming) {
    resuming = false;
    rest();
  } else if (game.phase==='countdown') {
    afterBreak = false;
    inhaling = 0;
    if (!kept) {
      greeting = 1;
      swim = opening();
    }
    transition('ready',{reason:kept ? 'back' : ''});
    clock();
  } else if (game.phase==='playing') {
    if (session.pause()) rest();
    else clock();
  }
  // Leaving the game, or a cancelled countdown, is quiet until the next tap.
  audio.mute();
}

function finish() {
  if (game.phase==='paused') return moved() ? arrive() : transition('finished',{reason:'finished'});
  if (game.phase!=='ready' || !kept) return;
  if (moved()) return arrive();
  if (game.reason==='back') {
    asked = Date.now();
    game.update({reason:'sure'});
  } else if (Date.now()-asked>=saving.sure*1000) {
    // The old dive ends here, so its fish count now.
    log.begin();
    log.end(kept.score);
    kept = null;
    keeper.clear();
    game.update({reason:'',score:0});
    start();
  }
}

function inspect() {
  looking = !looking;
  look.setAttribute('aria-pressed',looking);
}
if (!study) {
  animals.prepare();
  renderer.compile(scene,camera);
  sea.prepare(renderer,camera,economy);
  model.prepare(swim,document.querySelector('#compass .turtle'),document.querySelector('#compass .beach'));
}
if (!ready) start();
if (real && open) arrive();
clock();
look.setAttribute('aria-pressed',looking);
look.onclick = inspect;
play.onclick = start;
play.disabled = false;
document.querySelector('#finish').onclick = finish;
document.querySelector('#pause').onclick = pause;
// Tapping the compass pauses for the map. Not in the countdown, where pausing goes back to the start, or over the lesson or its praise.
mapButton(document.getElementById('compass'),{press,slide,lift},()=>{ if (game.phase==='playing' && !lesson?.on && game.cue!==guiding.cheer) openMap(); });
document.querySelector('#again').onclick = relearn;
if (testHost(location.hostname)) import('./screen/try-menu.js').then(({tryMenu})=>tryMenu());
// A phone makes no click from a second finger while the first is steering, so lifting one off the button counts too.
retry.onclick = ()=>rides.retry();
retry.onpointerup = ({clientX:x,clientY:y})=>{ if (document.elementFromPoint(x,y)?.closest('#retry')) rides.retry(); };
// The same for the button that ends a visit to the whales, a whale shark or the submarine.
const swimOn = ()=>{ faraway.swimOn(); harmless.swimOn(); }, onward = document.getElementById('onward');
onward.onclick = swimOn;
onward.onpointerup = ({clientX:x,clientY:y})=>{ if (document.elementFromPoint(x,y)?.closest('#onward')) swimOn(); };
document.querySelector('#met').onclick = ()=>panel.choose();
const settings = document.querySelector('#settings');
document.querySelector('#cog').onclick = ()=>settings.showModal();
if (params.get('try')==='book' && !study) panel.choose();
for (const name of ['sound','music']) {
  document.getElementById(name).onclick = ()=>game.update({[name]:!game[name]});
}
for (const id of ['sky','evening']) document.getElementById(id).onclick = ()=>game.update({night:game.night==='night' ? 'day' : 'night'});
document.getElementById('tilting').onclick = ()=>{
  rested = false; // It starts level and not resting, whatever the last drag was.
  game.update({tilting:!game.tilting});
  if (motion?.asks) motion.ask();
};
function welcomeAudio(event) {
  if (!study && game.phase==='ready' && !event.target.closest?.('.audio, #settings')) audio.unlock();
}
if (!study) audio.unlock();
// A phone only lets sound start as a finger lifts.
for (const name of ['pointerdown','pointerup','keydown']) window.addEventListener(name,welcomeAudio);
if (!study) for (const name of ['pointerup','click','keydown']) window.addEventListener(name,()=>audio.wake());
const swimming = ()=>game.phase==='playing' || game.phase==='study';
window.addEventListener('keydown',event=>{
  if (panel?.open || help?.open || hello?.open || coach?.open || settings.open) return; // They have their own buttons, and Escape closes them.
  if (event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.key.startsWith('Arrow')) {
    event.preventDefault();
    if (game.phase==='ready' && !event.repeat) start();
    if (swimming() || game.phase==='countdown') {
      keys.add(event.key);
      habit = 'keys';
    }
  } else if (event.repeat) {
    // Holding Enter on Finish would press the next screen's button too.
    if (event.key==='Enter') event.preventDefault();
  } else {
    if (['Enter',' '].includes(event.key) && !event.target.closest('button')) {
      event.preventDefault();
      if (!swimming()) start();
      else if (game.visiting) swimOn();
      else if (event.key==='Enter' && !study) rides.offering ? rides.retry() : icon.asking ? icon.answer(true) : icon.peek() || ask();
    }
    if (event.code==='KeyV') showMe();
    if (!study && ['Escape','KeyP'].includes(event.code)) {
      if (glance.on && game.phase==='playing' && event.code==='Escape') glance.leave();
      else if (icon.asking && event.code==='Escape') icon.answer(false);
      else if (game.phase==='paused') start();
      else if (game.reason==='sure') game.update({reason:'back'});
      else pause();
    }
    if (!study) return;
    if (event.code==='KeyU') inspect();
    if (event.code==='KeyP') guides = !guides;
    if (event.code==='KeyH') held = !held;
    if (event.code==='KeyF') frozen = !frozen;
  }
});
window.addEventListener('keyup',event=>keys.delete(event.key));
function press(id,x,y) {
  finger.press(id,x,y);
  if (habit==='keys') leaning.level();
  habit = 'drag';
}
function slide(id,x,y) { finger.move(id,x,y,reach(innerWidth,innerHeight)); }
function lift(id) {
  const {far} = finger;
  finger.lift(id);
  if (far && !finger.far) leaning.lifted();
}
canvas.addEventListener('pointerdown',event=>{
  if ((!swimming() && game.phase!=='countdown') || event.button!==0) return;
  glance.leave();
  press(event.pointerId,event.clientX,event.clientY);
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove',event=>slide(event.pointerId,event.clientX,event.clientY));
for (const name of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(name,event=>lift(event.pointerId));
// Keys come first, then a finger, then tilting. A laptop that can feel tilting
// isn't steered by it while the keys are in use.
function steering() {
  if (finger.far) leaning.rest();
  leaning.short = !!air.warning;
  const tilts = game.tilt && habit!=='keys';
  // A resting thumb can slip a little, and mustn't stop a tilt that's steering.
  const drags = finger.far || finger.dragging && !(tilts && leaning.axes.some(Boolean));
  const how = keys.size ? 'keys' : drags ? 'drag' : tilts && !leaning.resting ? 'tilt' : habit;
  if (how!==game.steering) game.update({steering:how});
  let [across,down] = drags ? finger.axes : tilts ? leaning.axes : [0,0];
  // Half a drag or tilt climbs at the full rate when air is low.
  if (air.warning && down<0) down = Math.max(-1,hurry*down);
  return [Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')) || across,
    Number(keys.has('ArrowUp'))-Number(keys.has('ArrowDown')) || down];
}
function suspend() {
  clear();
  pause();
}
window.addEventListener('blur',suspend);
window.addEventListener('pagehide',suspend);
// Another page may have moved the session or the dive on since this one was last used.
function refresh() {
  if (study || ['playing','countdown'].includes(game.phase)) return;
  session.read();
  const stopped = ['break','rested'].includes(game.phase);
  if (stopped && !session.status().expired || (stopped || ['ready','paused'].includes(game.phase)) && moved()) arrive();
  clock();
}
// Going back can bring this page back as it was.
window.addEventListener('pageshow',({persisted}) => { if (persisted) refresh(); });
window.addEventListener('focus',refresh);
// A phone short of memory can take the picture away. Three puts it back later.
canvas.addEventListener('webglcontextlost',suspend);
canvas.addEventListener('webglcontextrestored',() => {
  last = undefined;
  if (game.phase!=='paused') return;
  // The map went too. It needs the light from a frame of the dive.
  draw(0);
  window.dispatchEvent(new Event('resize'));
});
// Optional phone benchmark. Keep frame intervals out of the normal HUD.
const timings = params.has('stats') ? document.createElement('span') : null;
if (timings) {
  timings.id = 'stats';
  timings.className = 'pill';
  hud.append(timings);
}
function measure(interval) {
  const adaptive = !economy && !params.has('quality');
  if (!interval || (!adaptive && !timings)) return;
  intervals.push(interval*1000);
  if (intervals.length < 180) return;
  const mean = intervals.reduce((sum,ms) => sum+ms,0)/intervals.length;
  if (timings) {
    intervals.sort((a,b) => a-b);
    const p95 = intervals[Math.ceil(intervals.length*.95)-1];
    timings.textContent = `${economy ? 'Low' : 'High'} · ${Math.round(1000/mean)} fps · ${mean.toFixed(1)} ms · p95 ${p95.toFixed(1)}`;
  }
  intervals.length = 0;
  if (adaptive && mean > 24.5) {
    economy = true;
    resize();
  }
}
document.addEventListener('visibilitychange',() => {
  if (document.hidden) suspend();
  retime();
});

function pose() {
  const {x,z} = swim;
  const body = player.body;
  body.position.set(x,0,z);
  const friend = litter.rescue.wave && !gentle.matches ? litter.rescue : pod.wave ? pod : mates.wave ? mates : faraway.friend.wave ? faraway.friend : harmless.friend.wave ? harmless.friend : visit;
  const bob = player.pose(swim,time,greeting,inhaling || air.age,effort,friend,ships.flipper.hold ? ships.flipper : gentle.matches ? {...litter.flipper,neck:0,fight:0,look:0} : litter.flipper);
  const y = bodyHeight(swim.depth,time,player.nose,bob);
  // It leans in to the diver's hand, and where it swims stays the same.
  const [east,up,south] = visit.lean.map(n=>n*visit.nuzzle);
  body.position.set(x+east,y+up,z+south);
  return swim.depth<1 ? y+player.nose.y-swell(player.nose.x,player.nose.z,time) : -swim.depth;
}

const hatching = 25; // How long after getting out of a net the box about its hatch can still come.
const closer = .3; // How much nearer the divers look while they're with the turtle, unless motion is reduced.
const tipping = .2; // The most the view banks in the great current or behind a ship, in radians. The turtle does the rest of the rolling.
let tucked = 0; // How far a whale has brought the camera in.
function place(dt) {
  // It doesn't go up and down with the broad waves, and moves less than the turtle does to and fro.
  const eye = steadied(swim), {x,z} = eye, face = faraway.view(swim,narrow,gentle.matches) ?? harmless.view(swim,narrow);
  const turn = gentle.matches ? 0 : litter.rescue.view;
  const yaw = face?.yaw ?? swim.yaw+rides.look+turn;
  const y = player.body.position.y-smooth(1,0,swim.depth)*raise(player.nose.x,player.nose.z,time);
  // On wide screens leave space for the shell under the breaking waves.
  const surface = leap.members[0]?.surface ?? 0;
  const back = rear - greeting*(.47+.31*narrow) + surface*(cameraReach-rear)*smooth(2.4,1,swim.depth);
  const angle = cameraAngle(tilt);
  const blend = face?.blend ?? 0, slope = -Math.tan(angle)*(1-.57*blend);
  const reach = back*Math.cos(angle)*(1-blend)+(face?.reach ?? 0)*blend;
  const {current:group} = encounters, big = [...group?.kind==='whale' ? group.members.filter(m=>m.distance<12) : [],...alongside(12)].map(m=>parts('whale',m)).concat(harmless.touching(12),[...ships.crafts,...rides.crafts].filter(c=>c.hull).map(c=>hullParts(c)));
  let trail = cameraTrail(face || turn ? {...eye,yaw} : eye,reach);
  // The camera comes in at once to keep out of a big animal, and goes back out gently.
  const wanted = big.length ? trail-clearTrail({...eye,yaw,depth:-y},big.flat(),trail,slope) : 0;
  tucked = Math.max(wanted,tucked*Math.exp(-2.5*dt));
  trail = Math.max(Math.min(trail,.9),trail-tucked);
  const cameraZ = z+Math.cos(yaw)*trail;
  const rise = cameraRise(cameraZ,y,(slope+current.tips+rides.tips)*trail,x-Math.sin(yaw)*trail);
  camera.position.set(x-Math.sin(yaw)*trail,y+rise,cameraZ);
  // Lift the camera up to the usual limit just under the waves.
  if (surface) camera.position.y += surface*(cameraRise(cameraZ,y,-y,camera.position.x)-rise);
  camera.rotation.y = -yaw;
  camera.rotation.z = gentle.matches ? 0 : tipping*Math.sin(current.lean+ships.lean+leap.lean+rides.lean);
  camera.rotation.x = cameraPitch(narrow,rise,trail,tilt,swim.pitch,greeting)+leap.look;
  // A deep turtle normally looks down at its shell. Lift the view to the waterline as the whale comes up.
  const watching = leap.focus;
  camera.rotation.x += watching*(Math.atan2(rise,trail)+Math.atan2(-camera.position.y,20)-.15);
  // Maintain the shell's apparent size as the camera clears a ledge.
  let zoom = Math.min(1,camera.aspect/.46) * Math.min(trail/reach,Math.hypot(trail,rise)/back) * (1+(gentle.matches ? 0 : closer*visit.close));
  // A wider view makes a race or a fast ride look faster.
  const fov = wide+(gentle.matches ? 0 : view.wider*Math.max(race.rush,rides.rush,current.rush,.7*ships.rush,.7*leap.rush,.7*parade.show));
  zoom *= 1+watching*(.32-.25*narrow);
  if (face) zoom = frameFace(camera,face,swim,zoom,fov);
  if (camera.zoom !== zoom || camera.fov !== fov) {
    camera.zoom = zoom;
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  if (glance.on) {
    glance.advance(dt,whereabouts(glance.subject));
    glance.place(camera);
  }
}

function draw(dt) {
  pose();
  place(dt);
  if (showFish) {
    shoal.locate(swim);
    const light = drawRainbow(race.floating ?? race.leader,time,gentle.matches);
    fx.draw(shoal,swim,time,!study,rides.on ? rides.fish : lesson ? [...race.fish,...lesson.treats] : [...race.fish,...current.fish],[...light,...shining()],[...harmless.whale.plankton,...faraway.bubbles(swim)]);
    rushPast(swim,player.body.position,gentle.matches ? 0 : Math.max(race.rush,current.rush,ships.rush,leap.rush)*(air.warning ? .4 : 1),current.on ? current.flows : leap.rush>ships.rush ? leap.flows : ships.rush>race.rush ? ships.flows : undefined);
  }
  animals.draw(meet ? display(meet,swim,time) : encounters.current,time,gentle.matches,[...whaling() ? faraway.pictured(swim) : [],...pictured(swim,parade.whales),...leap.members],current.dolphins.length ? [...pod.members,...current.dolphins] : pod.members);
  drawTurtles(mates.members,time);
  drawGhost(rides.ghost?.shown>.01 ? [rides.ghost] : [],time);
  animals.show('reef',tip.members,time);
  animals.show('nurse',harmless.nurse.members,time);
  animals.show('whaleshark',harmless.whale.members,time);
  animals.show('trevally',harmless.whale.fish,time);
  animals.show('sunfish',harmless.sunfish.members,time);
  drawSubmarine(harmless.submarine.members,swim,time);
  animals.crowd(rides.jellies.length ? {stinging:rides.jellies,tasty:[]} : wall,camera,gentle.matches);
  drawPaddlers.draw(paddlers.people,time,(x,z)=>swell(x,z,time));
  const crafts = [...ships.crafts,...rides.crafts];
  drawShips.draw(crafts,swim,time,gentle.matches,economy);
  drawRides.draw(rides,swim,time,gentle.matches,economy);
  drawCurrent.draw(current,time,gentle.matches,economy);
  drawZap(zap,time,gentle.matches);
  drawLitter.draw(litter.pieces,litter.snag,camera,swim,player,time,gentle.matches);
  for (const kind of breeds) animals.show(kind,kind===faraway.kind ? faraway.members : [],time);
  // The older study views stay as they were, without the new animals.
  if (!study || life!==null) reefLife.draw(swim,time,economy,{seed:world,look:life,soon:params.get('try')==='diver', bold:params.get('try')==='octopus' || glance.on,
    quiet:game.phase==='playing' && !glance.on && free() && !visit.state, asked:(glance.subject ?? wonder.subject)?.m, looks:glance.on, watched:glance.watched, found:glance.seeking,
    friends:visit.people, clear:sociable(), calm:!race.busy && !rides.busy && !guide.pointing && hints.from!=='guide', gold:shoal.nearby, camera, still:gentle.matches, flyers:flyers.members});
  if (sea.uniforms.night.value) {
    dark.advance(swim,time,{few:economy,still:gentle.matches,stings:[...encounters.current?.kind==='jellyfish' ? encounters.current.members : [],...wall.stinging]});
    drawDark(dark,time);
    if (dark.flashed) audio.glimmer(clamp(from(swim,dark.flashed).side/3,-1,1));
  }
  drawGlow(player,glowing,time,economy,dark.dots);
  landscape(swim,time,canvas.height,guides,economy);
  // Only the picture and its reflection use the split view. Keep the real pose for breathing.
  const height = player.body.position.y;
  player.body.position.y = shellHeight(height,leap.members[0]?.surface ?? 0);
  sea.update(renderer,camera,player,swim,heading(-swim.z,22),time,economy,{crafts,people:paddlers.people,calm:gentle.matches,whale:leap.members[0],crossing:leap.crossing});
  renderer.render(scene,camera);
  player.body.position.y = height;
  const hidden = Math.max(rides.veil,glance.veil);
  if (Number(veil.style.opacity)!==hidden) veil.style.opacity = hidden;
  const label = !study && air.breathing ? 'Surface' : (Math.round(swim.depth*10)/10).toFixed(1)+' m';
  if (depth.value !== label) depth.value = label;
}

const nightlife = ()=>sea.uniforms.night.value ? dark : null;

// Whether the fish that swim along can be about. They mustn't hide a danger, a race or
// the way to air, or take the player's mind off one.
function sociable() {
  const {current:group} = encounters, risky = group && rules[group.kind].danger
    && group.members.some(m=>m.distance<joining.danger || from(swim,m).ahead>-5);
  return game.phase==='playing' && !pressing() && !litter.snag && !ships.busy && !rides.busy && !current.on && !race.on && !race.floating && !risky && !visited() && !pod.busy && !mates.busy && !parade.busy && !wall.busy && time>shoo;
}

// The soft light round each jellyfish after dark. The purple ones light up when something comes near, as real ones do when they're touched.
function glowing() {
  const crossing = meet ? display(meet,swim,time) : encounters.current;
  const near = (list,size,colour,wakes=0)=>list.filter(m=>from(swim,m).away<45).map(m=>{
    const flash = wakes*smooth(6.5,2,Math.hypot(m.x-swim.x,m.z-swim.z,m.depth-swim.depth));
    return {x:m.x,y:-m.depth,z:m.z,size:size*(m.scale ?? 1)*(1+.3*flash),colour:colour.map((n,k)=>n+flash*[.30,.42,.80][k])};
  });
  return [...crossing?.kind==='jellyfish' ? near(crossing.members,3.1,[.34,.13,.46],1) : [],...near(wall.tasty,1.5,[.10,.24,.30]),...near(wall.stinging,2.6,[.22,.08,.30],.6),...dark.lights()];
}

// Soft light behind each group of fish in a race, and round the turtle. It drops
// back for the low air warning.
function shining() {
  const dim = air.warning ? .3 : 1, pulse = gentle.matches ? 1 : 1+.12*Math.sin(time*2.4);
  const lights = race.shoals.filter(s=>!s.ball).map(({x,z,depth,fish,leaving})=>({x,y:-depth,z,size:.9+.09*fish.length,alpha:.34*dim*fish[0].at(time).size*Math.max(0,1-2*leaving)}));
  const [bait] = lesson?.treats ?? [];
  if (bait) lights.push({x:bait.x,y:-bait.depth,z:bait.z,size:1.3,alpha:.34*dim});
  // A little ahead, so the shell hides the middle of it.
  if (race.rush) lights.push({x:swim.x+.7*Math.sin(swim.yaw),y:player.body.position.y,z:swim.z-.7*Math.cos(swim.yaw),size:1.35*pulse,
    alpha:.5*dim*race.rush});
  else if (golden(player.shell)) lights.push({x:swim.x+Math.sin(swim.yaw),y:player.body.position.y,z:swim.z-Math.cos(swim.yaw),size:1.25*pulse,alpha:.42*dim});
  return lights;
}

const catchFish = (f,x,y,z)=>gather([{f,x,y,z}]);
// Count a whole group at once, then draw its fish in one after another. A
// `mouthful` of a ball of fish goes in together. In another try at a fast ride they're food, and what `counts` is settled at the end.
function gather(fish,mouthful,counts=true) {
  fish.forEach(({f,x,y,z},i)=>{
    if (counts) shoal.collected.add(f.id);
    fx.catchFish(x,y,z,f,mouthful ? 0 : i*groups.apart);
  });
  const rescue = effort.cheer();
  if (study) return game.update({score:shoal.collected.size});
  for (let i=0; i<fish.length; i++) energy.feed();
  if (mouthful) audio.mouthful();
  else audio.fish(fish.length,groups.apart);
  if (rescue) audio.sparkle();
  const score = shoal.collected.size;
  game.update({score,best:Math.max(score,game.best)});
  guide.caught();
  if (game.practice<guiding.enough) {
    game.update({practice:Math.min(guiding.enough,game.practice+fish.length)});
    // A race ends with its own words.
    praise = game.practice===guiding.enough && !race.on;
  }
}

const chase = {
  found(p) {
    fx.burst({x:p.x,y:-p.depth,z:p.z});
    effort.cheer();
    audio.rainbow();
    // The numbers take over from anything that's still on the screen.
    cheer = 0;
  },
  start() {
    cheer = 1.1;
    game.update({cue:'Go!'});
  },
  fish:gather
};

// The first dive, low oxygen and a breath come before anything else, and so does the lesson.
const vital = ()=>entering || !!air.warning || air.breathing;
const pressing = ()=>vital() || !!lesson?.on;
// Whether a plastic bag, some rings or a net has hold of the turtle.
const snagged = ()=>!!(litter.snag || ships.snag);

function enjoyRace() {
  const calm = !pressing() && !snagged();
  race.advance(swim,time,{air:air.level,riding:rides.busy,alone:race.due && calm && free(race) && !nearing() && !beset(air.level>=coming.air,'race'),turn:turns.next==='race',calm,
    singles:shoal.nearby,animals:[...encounters.current?.members ?? [],...alongside(30),...race.together ? [] : pod.members,...mates.members],hand:game.steering!=='keys',narrow},(event,...rest)=>chase[event](...rest));
  if (race.windup) {
    const number = String(Math.ceil(race.windup));
    if (game.cue!==number) {
      game.update({cue:number});
      audio.ready(Number(number));
    }
  }
  if (race.left && !air.warning && !gentle.matches) fx.shimmer(swim,player.body.position);
  // Look for room for an animal a few times a second, and only once a race.
  if (race.daring && calm && !visited() && !gazing() && faraway.near>10 && !wall.busy && !sheltered() && (dare -= step)<=0) {
    dare = .25;
    const crossing = encounters.enter(danger.kind,swim,air,shoal.nearby,danger.notice,race.way);
    if (crossing) race.met(crossing);
  }
  game.update({race:Math.ceil(race.left),racing:race.windup ? 'ready' : race.left ? 'on' : ''});
}

// The harmless animals, and the ones far off. They go when a dangerous one is about or on
// its way, so a child never has to tell two sharks apart.
function scenery(climbing) {
  const {current:group} = encounters, risky = race.daring || !!group && rules[group.kind].danger;
  if (!whales) tip.advance(swim,step,race.daring || rides.on || current.on || game.visiting || !!lesson?.on || group?.kind==='shark' || !tip.shark && distantShark());
  if (!whales) harmless.advance(swim,{quiet:calls('harmless',()=>free(harmless)),turn:wished('harmless') || turns.next==='harmless',alone:!giant(),
    hurry:risky || race.on || rides.on || current.on || visited(),urgent:stops('harmless',pressing),climbing,air:air.level});
  // They're so far off that they can come while a pod or other turtles are with the turtle, but not as those arrive.
  faraway.advance(swim,step,{quiet:calls('faraway',()=>free(harmless,pod,mates,litter,paddlers) && !giant() && !playing(8)),turn:wished('faraway') || turns.next==='far',danger:risky,
    sharks:!parade.waiting && !group && !tip.shark && !harmless.sharks});
}

// Point out a dangerous animal, and count each lesson once it's been read.
function beware() {
  threat.advance(swim,encounters.current ?? wall.group,game);
  hints.say('danger',threat.words);
  hints.say('bite',threat.alarm);
  const {kind} = threat, group = encounters.current;
  if (!threat.target || taught===group || !['danger','bite'].includes(hints.from) || hints.age<stayFor(hints.text)) return;
  taught = group;
  if (game[kind]<warning.lessons) game.update({[kind]:game[kind]+1});
}

// In the kelp nothing dangerous could be seen coming, and a race or a visit would have no room, so none of them starts there.
const sheltered = ()=>inKelp(swim.x,swim.z,6);
// Whether the turtle is on its way to whales, a whale shark or the submarine, and hasn't visited it yet.
const nearing = ()=>faraway.nearing || harmless.nearing;
const whaling = ()=>faraway.kind==='humpbacks', distantShark = ()=>breeds.includes(faraway.kind);
// Whether the turtle is swimming beside a whale, a whale shark or the submarine.
const gazing = ()=>faraway.friend.with || faraway.members.some(m=>m.face) || harmless.gazing;
// A new shell and the words about the map have to be read, so nothing starts over them or just after a card. One that's due also gets a while of quiet to show in.
const afterShell = 2, awaitShell = 10; // Seconds.
let shellRead = 0, shellWait = 0; // The quiet left after a card, and how long a shell has waited for one.
const owing = ()=>!novice() && due(filling.length,game.prizes).length>0;
const hushed = ()=>!!explore.words || explaining() || shellRead>0 || owing() && (!!icon?.finding || shellWait<awaitShell);
// Whether nothing is going on now, so that something new can start. What's only due doesn't count, and nor does anything that's far off
// or that has already gone past. `own` is the one that's asking, and any others that it doesn't mind.
const free = (...own)=>idle(...own) && !gazing() && !crossing();
// The same, whatever is only swimming beside the turtle or across its way.
const idle = (...own)=>!hushed() && !pressing() && !snagged() && (own.includes(visit) || !visit.busy) && !leap.busy && !sheltered()
  && (own.includes(parade) || !parade.waiting) && [race,pod,mates,parade,harmless,wall,litter,paddlers,ships,rides,current].every(a=>own.includes(a) || !a.busy) && (own.includes(rides) || !rides.looking);
// Whether anything as big as a ship is about: a fishing ship, a whale shark that's staying, or whales. They come one at a time, because
// the view swings round to whichever is close, and two at once would take it from each other.
const giant = ()=>ships.busy || harmless.whale.members.some(m=>!m.leaving) || whaling() || !!parade.whales.length || leap.busy || encounters.current?.kind==='whale';
// Whether a whale or a whale shark is likely to be met soon. Dolphins and other turtles come after it, or they'd be in the way.
const soon = 50, looming = ()=>faraway.near<soon || harmless.whale.members.some(m=>!m.leaving && m.distance<soon);
// Whether dolphins or other turtles are with the turtle. A whale can't start a meeting, or ask for one, until they've finished.
// With `before`, it's only for that many seconds since they came.
const playing = (before=Infinity)=>[pod,mates].some(a=>a.busy && (a.state==='coming' || a.age<before));
// Whether an animal is crossing the turtle's way and hasn't gone past yet.
const crossing = ()=>!!encounters.current && encounters.current.members.some(m=>m.visible || m.closing || m.distance<passed);
const passed = 14;
const stings = 15; // With a jellyfish of a wall this near, the player needs all the steering, so the view stays ahead beside a whale.
// What the turtle is close to or doing something with, looked for a few times a second. No rainbow fish, challenge or ring starts
// then. It comes as soon as they've parted. `waiting` is true when one of those would start if it weren't for this, and then the
// small silver fish leave, because they come along so often.
let besetBy = '', besetAt = -1;
function beset(waiting,name='') {
  if (!(Math.abs(time-besetAt)<.15)) {
    besetAt = time;
    besetBy = companion({encounters,faraway,pod,mates,tip,harmless,wall,flyers,shoal},reefLife,swim,time);
  }
  if (waiting && besetBy==='silver') {
    shoo = time+.5;
    if (turns.next===name) turns.keep(name);
  }
  return !!besetBy;
}
const alongside = far=>[...whaling() ? faraway.members : [],...parade.whales].filter(m=>m.distance<far);

// Whether the two friendly divers are with the turtle, or on their way to meet it. Any that only swim past don't stop anything.
const visited = ()=>visit.busy;
// The two friendly divers. They only come when nothing else is about.
function befriend(across,down) {
  const {state} = visit;
  visit.advance(swim,{quiet:calls('visit',()=>free(visit)) && !reefLife.busy,turn:wished('visit') || turns.next==='divers',urgent:stops('visit',pressing),air:air.level,across,down});
  if (visit.state===state) return;
  if (visit.state==='greeting') game.update({friends:game.friends+1});
  // Their radio crackles now and then.
  if (['greeting','together','goodbye'].includes(visit.state)) audio.crackle(.8,clamp(from(swim,visit.people[0]).side/4,-1,1));
}

// The pod of dolphins. It waits until nothing else is about, and goes when anything that matters
// more has started.
function frolic() {
  const {current:group} = encounters;
  pod.advance(swim,{quiet:calls('pod',()=>free(pod) && !looming()),turn:wished('pod') || turns.next==='pod',
    other:race.busy || rides.busy || current.on || visited() || gazing() || !!group && rules[group.kind].danger, urgent:stops('pod',hurried), air:air.level, race:race.together,
    few:economy, narrow, calm:gentle.matches},(event,m)=>{
    const side = clamp(from(swim,m).side/5,-1,1);
    fx[event==='breath' ? 'blow' : 'splash'](m,'dolphin');
    audio[event==='breath' ? 'blow' : 'splash']('dolphin',side,m.distance);
  });
}

// The other turtles that come to swim along. They wait until nothing else is about, as the dolphins do.
let invited = false; // Ones asked for from the ocean book stay, with litter or a ship about.
function meetUp() {
  const {current:group} = encounters;
  invited = wished('mates') || invited && mates.busy;
  mates.advance(swim,{quiet:calls('mates',()=>free(mates) && !looming()),turn:wished('mates') || turns.next==='mates',
    other:race.busy || rides.busy || current.on || visited() || gazing() || !invited && (litter.busy || ships.busy) || !!group && rules[group.kind].danger, urgent:stops('mates',hurried), air:air.level,
    few:economy, narrow},(event,m)=>fx.blow(m,'turtle'));
}
// A parade goes on through a breath, because all of them keep clear of the way up. Little oxygen still ends it at once.
const hurried = ()=>parade.busy ? !!air.warning : pressing();

// The parade for the golden shell. It comes once that has been given, at the first moment when there's nothing else about, and then
// whenever the player asks for it in the book.
let encore = false;
const owed = ()=>encore || game.prizes>=prized && !game.paraded;
function celebrate() {
  const clear = owed() && !novice() && since>=settling && !fresh.length && !winning().length && !icon.finding && cheer<=0;
  parade.advance(swim,pod,mates,{due:clear && !gazing(), again:!!game.paraded, urgent:hurried(), air:air.level, few:economy, narrow, calm:gentle.matches,
    quiet:unbothered(parade) && !menaced() && !encounters.current && !faraway.members.length && !tip.members.length && !harmless.whale.members.length && (!hints.text || hints.from==='parade')},event=>{
    if (event==='seen') {
      encore = false;
      return game.update({paraded:1});
    }
    const {x,y,z} = player.body.position;
    for (const side of [-1.2,0,1.2]) fx.burst({x:x+side*Math.cos(swim.yaw)+1.2*Math.sin(swim.yaw),y:y+.4,z:z+side*Math.sin(swim.yaw)-1.2*Math.cos(swim.yaw)});
    audio.rainbow();
    effort.cheer();
  });
  if (parade.busy && !air.warning && !gentle.matches) fx.shimmer(swim,player.body.position);
}

// The flying fish, which come in the open sea when nothing else is about.
function glide() {
  flyers.advance(swim,{quiet:calls('flyers',()=>free(harmless,litter)),turn:wished('flyers') || turns.next==='flyers',air:air.level,few:economy,narrow},fx.flick);
}

// The whale that leaps out of the water, which comes when nothing else is about.
function astonish(up) {
  leap.advance(swim,{quiet:free(harmless,litter) && !giant() || params.get('try')==='leap' && !leap.leaps,turn:turns.next==='leap',air:air.level,narrow,up,low:!!air.warning,breathing:air.breathing,calm:gentle.matches},(event,m)=>{
    if (event==='wave') {
      audio.rush('in',m.strong>.6);
      return fx.froth(player.body.position,leap.flows,Math.round((economy ? 14 : 30)*m.strong),.6);
    }
    const side = clamp(from(swim,m).side/12,-1,1);
    if (event==='breach') return fx.breach(leap.crossing,economy);
    fx[event==='breath' ? 'blow' : 'splash'](m,'whale',economy);
    audio[event==='breath' ? 'blow' : 'splash']('whale',side,m.distance);
  });
  if (leap.crossing) fx.follow(leap.crossing);
  if (leap.rush>.1 && Math.random()<step*(economy ? 14 : 34)*leap.rush) fx.froth(player.body.position,leap.flows,1,leap.rush);
}

// The otter's shell has reached the turtle.
function present({x,depth,z}) {
  fx.burst({x,y:-depth,z});
  audio.sparkle();
  effort.cheer();
}

// The wall of jellyfish, which comes when nothing else is about. A pale one is food, but it isn't a fish, so it doesn't count towards the score or the lesson. Returns true
// when the turtle is stung.
function crowd(climbing) {
  const stung = wall.advance(swim,{quiet:calls('wall',()=>free(wall) && !(faraway.near<60)) && !encounters.current && !harmless.sharks,turn:wished('wall') || turns.next==='wall',few:economy,urgent:stops('wall',pressing),climbing,air:air.level,tilt,fish:shoal.nearby,learnt:game.walls},(event,m)=>{
    if (event==='gone') return fx.swallowed(m);
    energy.feed(snack);
    audio.slurp();
    if (effort.cheer()) audio.sparkle();
  });
  if (wall.busy && !wall.taught && hints.from==='wall' && hints.age>=stayFor(hints.text)) {
    wall.taught = true;
    if (params.get('try')!=='wall' && game.walls<crowding.lessons) game.update({walls:game.walls+1});
  }
  return stung;
}

// Whether there's no dangerous animal at all, and nothing with the turtle. Then a bag, some rings or a net can catch it, and people can drop something.
const unbothered = (...own)=>free(...own) && !(encounters.current && rules[encounters.current.kind].danger);
// Litter. Most of it takes some oxygen. A bag or some rings catch the turtle until it breathes.
const untangled = 40; // How long after getting free the box about it can still come.
// Nothing new starts while the player finds out what has just caught the turtle.
const explaining = ()=>wonder.telling;
function trash() {
  // A link that tries litter only waits for what keeps the way up clear.
  const trying = litter.trying, clear = trying ? !pressing() : unbothered(litter,paddlers);
  if (wonder.among(litter.pieces.filter(p=>!p.spent && p.away<offering.litter.near).length,step) && !novice() && since>=settling && unhurried()) wonder.recall('litter',swim,offering.recalls,true);
  litter.advance(swim,{hush:explaining() || !trying && !!explore.words,calm:clear && (trying || !paddlers.busy),turn:trying && (catchers.includes(params.get('try')) || params.get('try')==='rescue') || turns.next==='litter', // People drop their own.
    open:clear && !inKelp(swim.x,swim.z,30),spared:rides.on || current.on || !!game.visiting,
    people:paddlers.people,air,met:{bag:game.bags>0,rings:game.snares>0},divers:!trying && game.practice>=guiding.enough && (()=>diversNear(swim,time,world)),time},(event,p)=>{
    if (event==='met') return game.update(p.kind==='bag' ? {bags:1} : {snares:1});
    if (event==='free') {
      wonder.recall(p.grip ? 'rescued' : p.kind,p.at,untangled,true);
      return audio.slip();
    }
    audio.bump();
    if (event==='snag') audio.warn();
    for (let i=0; i<5; i++) fx.bubble(p.at.x,-p.at.depth,p.at.z);
    if (event==='snag') {
      wonder.drop();
      challenge.interrupt();
    }
  });
  game.update({lost:litter.lost});
}

// A fishing ship, and the net that it may be pulling. A net holds the turtle under its hatch until the turtle swims up.
function haul(up) {
  const quiet = ships.trying ? !pressing() : calls('ships',()=>unbothered(ships) && !giant());
  ships.advance(swim,{quiet,turn:wished('ships') || turns.next==='ships',air,up,still:gentle.matches,met:game.nets>0,reef:reefHere},event=>{
    if (event==='over') fx.froth(player.body.position,ships.flows,economy ? 14 : 30,.6);
    else if (event==='snag') {
      energy.tire(trawling.tires);
      audio.bump();
      wonder.drop();
      challenge.interrupt();
      for (let i=0; i<7; i++) fx.bubble(swim.x+Math.sin(swim.heading),-swim.depth,swim.z-Math.cos(swim.heading));
    } else {
      audio.slip();
      wonder.recall('hatch',swim,hatching);
      game.update({nets:1});
    }
  });
  if (ships.rush>.1 && Math.random()<step*(economy ? 14 : 34)*ships.rush) fx.froth(player.body.position,ships.flows,1,ships.rush);
  game.update({snag:litter.snag ? litter.snag.piece.kind : ships.snag ? 'net' : ''});
}

// The fast rides. Everything else waits while there's a ring or the turtle is in the stream.
function ride(across) {
  const quiet = rides.trying ? !pressing() && !current.on : rides.due && free(rides,litter) && !nearing() && !menaced() && !beset(air.level>=riding.air,'ring');
  rides.advance(swim,{quiet,racing:race.busy,turn:turns.next==='ring',keep:[...whaling() ? faraway.members : [],...reefLife.later?.(0) ?? []],calm:!air.warning && !snagged() && !menaced(),ready:!lesson?.on,air:air.level,left:game.seconds,across,hand:game.steering!=='keys',still:gentle.matches,bests,last:game.lastRide,ghosts,time},(event,what,more)=>{
    if (event==='start') {
      if (real) game.update({lastRide:what.n+1});
      cheer = 1.1;
      game.update({cue:'Go!'});
      wonder.drop();
      challenge.interrupt();
      audio.rainbow();
      briefing = !game.coached && !novice();
    } else if (event==='fish') gather(what,false,more);
    else if (event==='ring') audio.ring(more);
    else if (event==='near') audio.warn();
    else if (event==='strike') audio.thunder();
    else if (event==='shove') audio.rush('in',!gentle.matches);
    else if (event==='hit') {
      if (what.kind==='jelly') {
        zap.begin();
        audio.zap();
      } else audio.bump();
      for (let i=0; i<6; i++) fx.bubble(swim.x+Math.sin(swim.heading),-swim.depth,swim.z-Math.cos(swim.heading));
    } else if (event==='end') return arrived(what);
    else if (event==='left') {
      reward(what.added);
      return bests[what.n]?.best;
    }
    else if (event==='again') {
      // It has had a breath on the way, so there's always enough oxygen for another try.
      air = freshAir();
      audio.slip();
    }
  });
  game.update({ride:rides.points,rings:rides.rings,top:rides.on ? rides.ride.top : 0,along:Math.round(rides.share*100)/100,stars:rides.stars,riding:rides.on ? 'on' : '',retry:rides.offering});
}
// The great current. Harmless animals and a new shell never keep a turtle that swims into it out, because then it would seem to be broken. What
// does is anything dangerous, or that the player is in the middle of.
function sweep(across,down) {
  const {current:group} = encounters;
  const open = !pressing() && !snagged() && !menaced() && !(group && rules[group.kind].danger) && !leap.busy && ![wall,litter,paddlers,ships,rides].some(a=>a.busy)
    && !race.busy && !visited() && !gazing() && !parade.busy;
  swim.lean = current.lean+ships.lean+leap.lean+rides.lean;
  current.advance(swim,{open,across,down,warned:!!air.warning,still:gentle.matches,few:economy,hand:game.steering!=='keys',time},(event,what)=>{
    if (event==='fish') return gather(what);
    if (event==='in') {
      wonder.drop();
      challenge.interrupt();
    }
    const {x,y,z} = player.body.position;
    audio.rush(event,what);
    // Bubbles ahead of the turtle, so that it bursts through them and they stream past the view.
    for (let i=0; i<(what ? 56 : 12)*(economy ? .6 : 1); i++) {
      const a = i*2.4, out = .5+1.9*(i*.7549%1), side = out*Math.cos(a), ahead = .4+(what ? 7 : 2)*(i*.5698%1);
      fx.bubble(x+side*Math.cos(swim.yaw)+ahead*Math.sin(swim.yaw),y+out*Math.sin(a),z+side*Math.sin(swim.yaw)-ahead*Math.cos(swim.yaw),1.6+3.6*(i*.4302%1)**2);
    }
  });
}
// The end of a ride. Returns the best score before it.
function arrived({n,score,bonus,added,stars,rings,run}) {
  const before = bests[n] ?? {best:0,stars:0,rings:0}, grows = rings>before.rings;
  bests[n] = {best:Math.max(score,before.best),stars:Math.max(stars,before.stars),rings:Math.max(rings,before.rings)};
  if (real) keepRides(bests);
  // A link for trying a ride keeps its ghost for this visit only.
  if (!(ghosts[n]?.score>=score)) {
    ghosts[n] = run;
    if (real) keepGhost(n,run);
  }
  strengthen();
  reward(added);
  for (let i=added; i<Math.min(bonus,riding.shows); i++) energy.feed(); // It's as much food as a first try.
  const {x,y,z} = player.body.position;
  fx.burst({x:x+1.6*Math.sin(swim.yaw),y:y+.5,z:z-1.6*Math.cos(swim.yaw)});
  audio.sparkle();
  if (grows) {
    for (const side of [-1.1,1.1]) fx.burst({x:x+.6*Math.sin(swim.yaw)+side*Math.cos(swim.yaw),y:y+.2,z:z-.6*Math.cos(swim.yaw)+side*Math.sin(swim.yaw)});
    audio.rainbow();
  }
  return before.best;
}
// Each ring in the best tries gives the turtle a little more oxygen, and energy that lasts a little longer.
function strengthen() {
  strength = ringsIn(bests);
  air.grow(fullAir());
  energy.lasts = lasting(strength);
  game.update({full:fullAir(),extra:Math.round(extraAir(strength)),stamina:Math.round(extraEnergy(strength)),loops:bests.some(b=>b?.stars) ? ways.map((way,i)=>[bests[i]?.rings ?? 0,way.rings.length]) : null});
}
// The extra fish count at once, and a few of them swim to the turtle.
function reward(added) {
  const seen = Math.min(added,riding.shows), {x,y,z} = player.body.position;
  for (let i=seen; i<added; i++) shoal.collected.add('gift/'+gifts++);
  if (seen) gather(Array.from({length:seen},(_,i)=>{
    const side = (i-(seen-1)/2)*.45, at = {x:x+2*Math.sin(swim.yaw)+side*Math.cos(swim.yaw),y:y+.4,z:z-2*Math.cos(swim.yaw)+side*Math.sin(swim.yaw)};
    return {f:{id:'gift/'+gifts++,x:at.x,z:at.z,depth:-at.y,phase:i,startled:-Infinity},...at};
  }));
}

// The people paddling near the beach. They only come when nothing else is going on, and not while a new player is learning.
function paddle() {
  paddlers.advance(swim,{welcome:paddlers.trying || free(paddlers,litter) && !menaced() && game.practice>=guiding.enough,
    calm:paddlers.trying ? !pressing() && !snagged() : unbothered(litter,paddlers) && game.practice>=guiding.enough && !challenge.now && (!hints.text || hints.text===litter.words) && air.level>=littering.air,litter},(event,p,at)=>{
    const far = Math.hypot(at.x-swim.x,at.z-swim.z), side = clamp(from(swim,{...at,depth:swim.depth}).side/4,-1,1), soft = gentle.matches ? .5 : 1;
    if (far<24 && (event==='step' || event==='lift')) fx.sand(at.x,-at.depth,at.z,soft*(event==='step' ? 1 : .6)*(1-far/48));
    if (event==='step' && far<20 && Math.random()<soft) fx.dip(p.x,p.z,.25*soft);
    if (event==='drop' || event==='pick') fx.dip(at.x,at.z,soft);
    audio.wade(event,side,far);
  });
}

// Whales, dolphins, the harmless animals and people move the turtle gently aside.
function brush(climbing) {
  const {current:group} = encounters, found = [], reached = 4;
  if (group && !rules[group.kind].danger) for (const m of group.members) if (m.distance<reached) found.push(parts(group.kind,m));
  for (const m of alongside(reached)) found.push(parts('whale',m));
  if (!race.together) for (const m of pod.members) if (m.distance<reached && m.depth>0) found.push(parts('dolphin',m));
  for (const m of mates.members) if (m.distance<reached) found.push(parts('turtle',m,{body:ridley}));
  for (const m of tip.members) found.push(parts('reefshark',m,blacktip));
  const hulls = ships.crafts.filter(c=>c.hull);
  for (const c of hulls) found.push(hullParts(c,hull.room));
  for (const p of reefLife.people ?? []) if (Math.hypot(p.x-swim.x,p.z-swim.z)<reached) found.push(parts('person',p,person));
  found.push(...paddlers.touching(swim));
  const soft = harmless.touching();
  found.push(...soft);
  const met = found.length && nudge(swim,found.flat(),!!air.warning || air.breathing || climbing && soft.length+hulls.length>0,step);
  if (met?.press>.5) {
    if (apart>nudging.again) {
      audio.nudge(clamp(2*from(swim,met).side,-1,1));
      for (let i=0; i<7; i++) fx.bubble(met.x,met.y,met.z);
    }
    apart = 0;
  } else apart += step;
}

// What a message by the turtle must not cover, besides its head: any animal, and
// the fish it's about.
function inTheWay() {
  const {current:group} = encounters, fish = race.floating ?? (hints.from==='guide' && guide.target), found = [];
  const add = (kind,m)=>spheres(kind,m,(x,depth,z,radius)=>found.push({x,y:-depth,z,radius:radius+.3}));
  for (const m of group?.members ?? []) add(group.kind,m);
  for (const m of alongside(30)) add('whale',m);
  for (const m of pod.members) if (m.distance<30) add('dolphin',m);
  for (const m of mates.members) if (m.distance<30) found.push({x:m.x,y:-m.depth,z:m.z,radius:.9*m.scale+.3});
  if (hints.from==='play') for (const m of playmates()) if (m.kind==='otter') found.push({x:m.x,y:-m.depth,z:m.z,radius:1.2});
  for (const m of wall.stinging) if (m.distance<9) add('jellyfish',m);
  for (const {x,z,depth,radius} of harmless.touching(30).flat()) found.push({x,y:-depth,z,radius:radius+.3});
  for (const p of litter.pieces) if (!p.spent) found.push({x:p.at.x,y:-p.at.depth,z:p.at.z,radius:littering.radius[p.kind]+.3});
  for (const {x,y,z,radius} of ships.crafts.flatMap(inView)) found.push({x,y,z,radius});
  if (fish) found.push({...position(fish,time),radius:fish.radius ?? .36});
  for (const m of rides.jellies) if (m.distance<9) add('jellyfish',m);
  if (rides.ring) found.push({x:rides.ring.x,y:-rides.ring.depth,z:rides.ring.z,radius:riding.ring});
  return found;
}

function noticed(event,m,kind) {
  const side = from(swim,m).side/Math.max(1,Math.hypot(m.x-swim.x,m.z-swim.z));
  if (event==='breath') fx.blow(m,kind);
  audio[event==='breath' ? 'blow' : 'meet'](kind,side,m.distance);
}

// Let them drift apart behind the end screen, so nothing stops mid-touch.
function part(dt) {
  parting -= dt;
  zap.advance(dt);
  time += dt;
  apartBy(1.7*smooth(0,1,parting),dt);
}
function apartBy(speed,dt) {
  const pace = speed*dt;
  swim.x += away[0]*pace;
  swim.z += away[2]*pace;
  swim.depth = clamp(swim.depth-away[1]*pace*.6,0,deepest(swim));
  encounters.coast(dt);
  wall.coast(dt);
  litter.coast(swim,time);
}

// Let the water move the turtle, and whoever is with it in the same way.
function float(move = carry) {
  const {x,z} = swim;
  move(swim,time);
  visit.drift(swim.x-x,swim.z-z);
}

// The first lesson. Danger and low oxygen come before it.
function picture() { return lessonView(camera,{press,slide,lift},skip); }
function skip() {
  if (!lesson?.on) return;
  lesson.skip();
  game.update({learnt:finished});
}
function instruct(across,down) {
  const caught = shoal.collected.size-had;
  had = shoal.collected.size;
  lesson.advance(swim,{across,down,entering,caught,breathing:air.breathing,time,how:game.steering,tilts:game.tilt,
    clear:!air.warning && !(air.breathing && air.age<1) && !menaced()},step,(event,p)=>{
    if (event==='catch') return catchFish(p.f,p.x,p.y,p.z);
    if (event==='done') {
      guide.told ||= lesson.step==='fish';
      return audio.sparkle();
    }
    // Someone who hasn't touched anything may not be there, so they get it again.
    if (lesson.steered) game.update({learnt:Math.max(game.learnt,event==='end' ? finished : steps.indexOf(lesson.step))});
  });
}

// The friendly animals that swim with the turtle and answer what it does: dolphins and other turtles that stay beside it, and the
// otter while it plays. A humpback has its own words, because turning away from one ends its look.
function playmates() {
  const found = [...pod.state==='playing' ? pod.members : [],...mates.state==='together' ? mates.members : []];
  reefLife.near(swim,(kind,m)=>{ if (kind==='otter' && (m.state==='face' || m.state==='joy' || otterPlays.games.includes(m.state))) found.push(m); },'otter');
  return found;
}
// Say once that the player can swim with them. It's saved once there's been time to read it.
function invite() {
  if (game.joined && !invitation.words) return;
  const group = encounters.current, showing = hints.from==='play', read = showing && hints.age>=stayFor(hints.text);
  if (read) game.update({joined:1});
  invitation.advance({showing,read,met:!game.joined && playmates().some(m=>from(swim,m).away<befriending.near && inPicture(swim,m.x,m.depth,m.z)),
    clear:!hushed() && !pressing() && !snagged() && !race.busy && !rides.busy && !current.on && !visited() && !wall.busy && !parade.busy && !menaced() && !(group && rules[group.kind].danger) && cheer<=0 && !effort.asks},step);
  hints.say('play',invitation.words);
}

// Tell a new player where to go next and what the map is for, straight after "You've got it!".
function venture(quiet) {
  if (!game.mapped) {
    const clear = !novice() && cheer<=0 && !pressing() && !snagged() && !menaced() && !race.on && !race.words && !rides.busy && !current.on && !visited() && !gazing() && !effort.asks;
    const ready = quiet && air.level>=asking.air && !invitation.words && !effort.look && !challenge.now && !wonder.subject && !icon.finding && !hushed();
    if (explore.advance({ready,clear,map:homeward.shown,age:hints.from==='explore' && hints.text===explore.words ? hints.age : 0})) game.update({mapped:1});
  }
  hints.say('explore',explore.words);
}

function teach() {
  const met = encounters.current?.members.some(m=>m.visible || m.distance<guiding.animal) || alongside(guiding.animal).length || [...pod.members,...mates.members].some(m=>m.distance<guiding.animal)
    || harmless.whale.members.some(m=>m.distance<guiding.animal) || harmless.submarine.gazing || wall.busy || ships.busy || rides.busy || current.on;
  const clear = !pressing() && !met && !visit.busy && !snagged() && !parade.busy;
  if (praise && clear && !race.on && !race.words && cheer<=0) {
    praise = false;
    cheer = guiding.praise;
    game.update({cue:guiding.cheer});
  } else if (cheer>0 && !clear && !race.on && !rides.on && !entering) {
    cheer = 0;
    game.update({cue:''});
  }
  // The words that lead to a whale, until the player has had the whole look a few times, or to a whale shark or the submarine, which count their own.
  const calling = game.faces<inviting.enough && faraway.friend.words || harmless.invitation.words;
  const {targets} = race;
  guide.advance(stilled(swim),targets ? {nearby:targets} : lesson?.treats.length ? {nearby:[...lesson.treats,...shoal.nearby]} : shoal,game.practice<guiding.enough,clear && !curiosity && !calling && !race.on && cheer<=0 && !seek.kind,step);
  lead();
  // The arrow and its words wait while the turtle looks back.
  tire(energy.level,clear && !visited() && !game.visiting && !explore.words,step);
  hints.say('guide',effort.look || effort.asks ? '' : guide.words);
  hints.say('whale',calling);
  hints.say('friend',visit.words);
  invite();
  venture(clear && !calling);
  hints.say('parade',parade.words);
  hints.say('treat',race.words);
  hints.say('ride',rides.words);
  hints.say('stars',rides.result);
  hints.say('current',current.words);
  hints.say('wall',wall.words);
  hints.say('litter',litter.words);
  hints.say('ship',ships.words);
  beware();
  hints.advance(step,vital() || lesson?.on && !menaced() || effort.asks || cheer>0 && !race.on && !rides.on);
  game.update({hint:hints.text,hinting:hints.from});
}

// Note the reefs and pillars the turtle passes, and which way the beach is. The compass
// waits for anything the player has to read or act on. A turtle can swim home along the surface,
// so only the breath itself hides it there. "Follow the arrow" must never seem to mean the compass, and "Tap the map" does.
function wayfind() {
  if ((search -= step)<=0) {
    search = charting.every;
    chart.look(swim);
  }
  homeward.advance(swim,!lesson?.on && !entering && !air.warning && !game.breathing && !race.on && !rides.busy && !threat.target && !threat.near && (!hints.text || hints.from==='explore') && !snagged()
    && !gazing()); // The view swings away from where the turtle's going.
}

// Whether there's a danger to point out, near or on its way.
const menaced = ()=>!!(threat.target || threat.near || threat.coming);
// What even ends a box that asks "What was that?", because the player has no time to reach for it.
const urgent = ()=>game.visiting || entering || !!air.warning || lesson?.on || snagged() || air.level<=offering.air || race.busy || rides.busy || current.on || menaced() || risky({encounters,wall},swim);
// Whether a "What is this?" box could show now. Anything that the player has to read, act on or keep away from comes first. The box about how
// the turtle got out of a net can show at the top and during a breath, because that's where the turtle is then.
const unhurried = ()=>!litter.rescue.helping && !urgent() && !visit.state && !hints.text && !guide.pointing && !effort.look && !effort.asks && cheer<=0 && !leap.busy && !parade.busy;
// A climb for air comes before the other boxes. Over a sandbank the turtle is near the top all the time.
const calm = ()=>unhurried() && !pressing() && swim.depth>Math.min(1,deepest(swim)-.2);
const inBook = ()=>filled(known,chart.found.keys());
// Learning to swim is the lesson and then the guide, up to "You've got it!". The book, "What is this?" and the challenges wait for all of it.
const novice = ()=>!!lesson?.on || game.practice<guiding.enough || praise;
if (!study) help = helpBox(game,{how:manner,again:relearn});
let filed = 0, filling = study ? [] : novice() ? ['turtle'] : inBook(); // What the book had in it when it was last looked at.
const fresh = []; // The first few finds, until each has been shown going into the book.
const settling = 3; // Seconds after that before one is shown, so "You've got it!" has gone.
let since = settling; // The time since the player learnt to swim.
icon?.tell(filling.length);
if (icon) game.watch('phase',phase=>{ if (phase!=='playing') icon.drop(); });
// The next thing to come back for, once play has stopped. A new player has enough to think about.
if (!study) game.watch('phase',phase=>{
  const aim = ['finished','over','met','break','rested'].includes(phase) && !novice() ? closest(inBook().length,game.prizes,bests) : null;
  if (aim?.shell) {
    aim.picture = Object.assign(document.createElement('canvas'),{width:240,height:160});
    try { drawings.draw(aim.picture,'turtle',aim.shell); } catch (error) { console.error(error); }
  }
  game.update({aim});
});
// What takes one of them off the screen at once. A tired turtle's look back can wait until it's gone.
const pressed = ()=>litter.rescue.helping || air.warning || snagged() || race.busy || rides.busy || current.on || !!visit.state || menaced() || !!hints.text || cheer>0 || leap.busy || risky({encounters,wall},swim);
const showtime = ()=>!entering && since>=settling && !pressed() && !effort.look && !effort.asks && !wonder.subject && !challenge.now && !gazing();
// The one that was looked for can't wait for the turtle to stop talking, or it's left far behind. Only danger and rides come first.
const perilous = ()=>entering || air.warning || snagged() || race.busy || rides.busy || current.on || menaced();
let telling = ''; // The find that's being shown.
// Show the next of the first finds, once nothing matters more.
function introduce(dt) {
  shellRead = Math.max(0,shellRead-dt);
  // A race or a ride can't be cut short, so the wait starts again after one.
  shellWait = !owing() || icon.finding || race.busy || rides.busy || current.on ? 0 : shellWait+dt;
  if (icon.finding) {
    if (telling && telling===sought ? perilous() : pressed()) icon.drop();
    return;
  }
  telling = '';
  const next = fresh.includes(sought) ? sought : '';
  if (!icon.ready || !(next ? !perilous() : showtime())) return;
  if (!fresh.length) return prize();
  const kind = telling = next || fresh[0], picture = Object.assign(document.createElement('canvas'),{width:240,height:160});
  try { drawings.draw(picture,kind); } catch (error) { console.error(error); }
  const {called} = entries[kind], done = ()=>{
    fresh.splice(fresh.indexOf(kind),1);
    if (kind===sought) sought = '';
    icon.tell(filling.length-fresh.length);
  };
  const animal = onShow(kind), show = animal && (()=>lookAt(animal));
  if (animal) animal.found = true;
  // What the camera can't go to can still be read about.
  const tell = facts[kind] && (()=>readAbout(kind)), offered = show || tell, asks = show ? words.peek : words.more;
  // The camera turns to what was asked for by itself, or it's easy to miss among the coral.
  if (kind===sought) {
    icon.find(picture,'',done,words.found(called),null,animal ? null : tell,words.more);
    if (animal) peek = animal;
  }
  else icon.find(picture,called,done,undefined,null,offered,asks);
}
// Pause for the panel about something that has just been found.
function readAbout(kind) {
  if (game.phase!=='playing') return;
  if (!session.pause()) return clock();
  transition('paused',{learning:kind});
  audio.mute();
  panel.show(kind,{dive:true,then:carryOn});
}
// The shells won since the last one was given. They wait for the finds that won them to be in the book.
const winning = ()=>fresh.length ? [] : due(filling.length,game.prizes);
// Give the turtle the best of them. It's given again if something cuts it short.
function prize() {
  const won = winning();
  if (!won.length) return;
  const best = won.at(-1), picture = Object.assign(document.createElement('canvas'),{width:240,height:160}), {x,y,z} = player.body.position;
  telling = '';
  wear(best.name);
  try { drawings.draw(picture,'turtle',best.name); } catch (error) { console.error(error); }
  for (const side of [-1,0,1]) fx.burst({x:x+side*Math.cos(swim.yaw)+.5*Math.sin(swim.yaw),y:y+.25,z:z+side*Math.sin(swim.yaw)-.5*Math.cos(swim.yaw)});
  audio.rainbow();
  effort.cheer();
  icon.find(picture,'',()=>{
    shellRead = afterShell;
    game.update({prizes:best.at});
  },prizes.won(won),nights(best.at) && !nights(game.prizes) && game.night!=='night' ? {...evening,chosen:()=>game.update({night:'night'})} : null);
}
function curious(dt) {
  const sea = {encounters,faraway,pod,mates,tip,harmless,wall,flyers,shoal,leap,litter,paddlers,ships,dark:nightlife()};
  const changed = wonder.advance(swim,dt,{find:only=>animalsNear(sea,reefLife,swim,time,only),easy:a=>box.sees(a,player.body.position),quiet:since>=settling && !hushed() && (wonder.subject || !fresh.length && !winning().length) && calm() && !challenge.fresh && !challenge.nearly(swim),telling:since>=settling && unhurried(),keep:since>=settling && !urgent(),crowded:box.crowded,reef:()=>reefHere(swim)});
  if (changed && real) keepAnimals(known);
  // Everything the book has a page for.
  const size = Object.keys(known).length+chart.found.size;
  if (size>filed && !novice() && !air.warning && !race.busy && !rides.busy) {
    const now = inBook(), met = Object.keys(known), added = now.filter(kind=>!filling.includes(kind)).sort((a,b)=>met.indexOf(a)-met.indexOf(b)), first = curiosity ? [] : firsts(filling.length,added); // A link for trying a box brings it straight away.
    fresh.push(...first);
    // The one that was looked for is always shown going into the book, and says so.
    if (added.includes(seek.kind)) {
      sought = seek.kind;
      seek.stop();
      if (!fresh.includes(sought)) fresh.push(sought);
      audio.sparkle();
      icon.drop(); // Whatever else it was showing comes again afterwards.
    }
    [filling,filed] = [now,size];
    icon.tell(filling.length-fresh.length);
    if (added.length>first.length) icon.bounce();
  }
  since = novice() || explore.words ? 0 : since+dt;
  introduce(dt);
  suggest(sea,dt);
  const {x,y,z} = camera.position;
  glance.offer(wonder.subject,whereabouts,swim,{x,z,depth:-y},camera.aspect,dt);
  glance.seek(challenge,whereabouts,swim,{x,z,depth:-y},camera.aspect,dt);
}
// The small challenges. One never starts, and goes at once, when there's danger about, a race, a diver to meet, a wall of
// jellyfish or little oxygen, or while a new player is learning.
function suggest(sea,dt) {
  const {current:group} = encounters, fish = shoal.nearby;
  const safe = !game.visiting && !entering && !parade.busy && !parade.waiting && !snagged() && !ships.busy && !rides.busy && !current.on && !air.warning && !race.busy && !visited() && !visit.state && !wall.busy && !distantShark() && !menaced()
    && !(group && rules[group.kind].danger) && since>=settling;
  const event = challenge.advance(swim,dt,{safe,alone:safe && !hushed() && !icon.finding && !winning().length && !challenge.now && !challenge.wait && !rides.looking && !nearing() && !beset(air.level>=asking.air),calm:calm() && !gazing(),box:!!wonder.subject,air:air.level,caught:shoal.collected.size,known,book:filling,beaches:()=>paddlers.destinations,rays:()=>swim.z>-115 && !('stingray' in known) ? raysNear(swim) : [],fish,
    find:only=>animalsNear(sea,reefLife,swim,time,only),easy:a=>box.sees(a,player.body.position)});
  if (event!=='done') return;
  wonder.drop();
  const {x,y,z} = player.body.position, ahead = {x:x+1.6*Math.sin(swim.yaw),y:y+.5,z:z-1.6*Math.cos(swim.yaw)};
  fx.burst(ahead);
  icon.bounce();
  audio.sparkle();
  gather(Array.from({length:asking.fish},(_,i)=>{
    const at = {x:ahead.x+(i-1)*.5*Math.cos(swim.yaw),y:ahead.y,z:ahead.z+(i-1)*.5*Math.sin(swim.yaw)};
    return {f:{id:'gift/'+gifts++,x:at.x,z:at.z,depth:-at.y,phase:i,startled:-Infinity},...at};
  }));
}

// The dive waits while the camera is away, or while a box waits for an answer. Only the water and the animals of the reef go on moving.
function wait(across,down,dt) {
  time += dt;
  float(hover);
  for (; remainder>=step; remainder-=step) fx.advance(swim,player.body.position,time,false);
  if (!glance.on) return;
  glance.steer(across,down,dt);
  if (!glance.leaving) return;
  if (glance.seeking || glance.subject?.found || glance.subject?.ringed) wonder.drop();
  if (looked.textContent) looked.textContent = '';
}

// Climbing to breathe, and anything urgent, always looks as strong as usual.
function tire(level,clear,dt) {
  effort.advance(level,dt,{turn:swim.turn,rush:Math.max(race.rush,rides.rush,current.rush),brisk:pressing() || swim.pitch>.2,urgent:!!air.warning,
    clear:clear && swim.depth>1.3, still:gentle.matches, chatty:!race.busy && !rides.busy && !current.on, pointing:guide.pointing});
  game.update({asking:effort.asks});
  if (effort.puff && !held) fx.sigh(player.mouth(effort.side));
}

// A jellyfish has stung the turtle in an ordinary swim. The player sees the zap before the end screen, and nothing else happens meanwhile.
function shudder() {
  const ends = zap.advance(step);
  apartBy(zapping.drifts,step);
  if (ends) end(ends);
}
// The dive is over because of a dangerous animal.
function end({reason}) {
  if (!session.pause()) return clock();
  parting = 1.8;
  transition('met',{reason});
}

// A visitor that's asked for from the ocean book doesn't wait its turn or for the sea to be quiet, only for danger to pass, or it may never
// come. `who` is as in seek.js, and `usual` says whether it's quiet enough for one that hasn't been asked for.
const wished = who=>callers[seek.kind]?.[0]===who;
const calls = (who,usual)=>wished(who) ? !perilous() && !giant() : usual();
// Words about other things don't send it away.
const stops = (who,usual)=>wished(who) ? !!air.warning : usual();

// Whose turn it is to look for room, out of everything that's due. Each dive starts with a great white and a ring. A rainbow fish is
// next, once the turtle has the oxygen for a race. Until then it isn't due, or the rest would wait for something that can't come. A whale
// shark and a ship each need the sea clear of whales, so they go ahead of them once.
const needs = {ring:riding.air,race:coming.air};
function takeTurns() {
  const all = {crossing:encounters,ring:rides,race,pod,mates,harmless,far:faraway,flyers,leap,wall,litter,ships,divers:visit,
    challenge:{due:!challenge.now && !challenge.wait && air.level>=asking.air && game.practice>=guiding.enough}};
  const looked = callers[seek.kind]?.[0], called = {faraway:'far',encounters:'crossing',visit:'divers',tip:''}[looked] ?? looked;
  turns.advance(Object.keys(all).filter(name=>all[name].due && !(air.level<needs[name])),
    [...called ? [called] : [],...encounters.white ? [] : ['crossing'],...rides.seen ? [] : ['ring'],...race.seen ? [] : ['race'],...harmless.waiting ? ['harmless'] : [],'ships'],free() && !nearing());
  if (turns.next==='challenge' && free()) turns.keep('challenge'); // It needs a quiet moment to be read.
}

// Tell the rest of the game when a visit to whales, a whale shark or the submarine starts and ends.
function sightsee() {
  const touring = faraway.friend.touring ? whaling() ? 'the whales' : 'the whale' : harmless.gazing ? harmless.submarine.gazing ? 'the submarine' : 'the whale shark' : '';
  if (touring===game.visiting) return;
  game.update({visiting:touring});
  // However the phone or a finger is held as the player gets the steering back counts as level, unless the turtle needs it at once.
  if (touring || air.warning || menaced()) return;
  finger.level();
  leaning.level();
}

function simulate(horizontal,vertical) {
  time += step;
  if (zap.holding) return shudder();
  zap.advance(step);
  const entry = entering ? plunge(swim,vertical) : undefined;
  entering = entry!==undefined;
  if (!study) {
    swim.speed = visit.pace(race.speed(swim,rides.on || current.on || game.visiting ? energy.speed : energy.advance(step,race.on)));
    const {friend} = faraway, {looks} = friend, {submarine,whale} = harmless, hellos = submarine.visit.count, giants = whale.visit.count;
    const conditions = {across:horizontal,vertical,air:air.level,urgent:pressing(),race:race.busy || rides.on || current.on || ships.busy,divers:visited() || playing(),
      danger:encounters.current && rules[encounters.current.kind].danger || wall.stinging.some(m=>m.distance<stings),still:gentle.matches};
    swim.speed = faraway.pace(swim,swim.speed,{...conditions,crossing:encounters.current?.kind==='whale' ? encounters.current.members : [],ready:idle() && !menaced()});
    swim.speed = harmless.pace(swim,swim.speed,{...conditions,hellos:game.hellos,giants:game.giants,ready:idle(harmless) && !menaced() && !gazing()});
    sightsee();
    if (friend.looks>looks && game.faces<inviting.enough) game.update({faces:game.faces+1});
    if (submarine.visit.count>hellos && game.hellos<hailing.enough) game.update({hellos:game.hellos+1});
    if (whale.visit.count>giants && game.giants<sharkside.enough) game.update({giants:game.giants+1});
    swim.speed = current.speed(rides.speed(swim.speed))*litter.rescue.pace(horizontal,vertical);
    swim.agile = rides.on ? rides.agility : current.on ? current.agility : race.agility;
  }
  if (litter.rescue.helping) swim.water = null;
  else float();
  // The first dive keeps its own pace, and a key held through it stays at full.
  if (entering) swim.push = entry*verticalRate(swim.depth,entry);
  // For the last few metres to the divers' hand the turtle is drawn into place, and the player's own steering only moves it a little.
  // In a visit to whales, a whale shark or the submarine the player's steering does nothing.
  const [across,down] = !study && [visit,faraway.friend,harmless].reduce((found,a)=>found ?? a.steer(swim,horizontal,vertical),undefined) || [horizontal,vertical];
  advance(swim,across,entry ?? ease(swim,down,air.warning,step),step);
  if (study) {
    fx.advance(swim,player.body.position,time,false);
    if (showFish) shoal.advance(swim,time,catchFish);
    if (approach) {
      encounters.advance(swim,air,shoal.nearby,noticed);
      fx.wake(encounters.current);
    }
    if (--remaining<=0) {
      held = true;
      remaining = Infinity;
    }
    return;
  }
  takeTurns();
  ride(horizontal);
  sweep(horizontal,vertical);
  const breathing = air.breathing;
  // The breath before the dive is not a refill, so leave the reserve alone
  // until the turtle is clear of the surface.
  const clearance = pose();
  if (!entering) air.advance(clearance,litter.rescue.helping || rides.on || current.spares || game.visiting);
  trash();
  haul(vertical<0);
  if (!air.level) {
    if (session.pause()) transition('over',{air:0,reason:'air'});
    else clock();
    return;
  }
  const diving = breathing && !air.breathing;
  if (diving) {
    audio.endBreath();
    audio.dive();
    noseIn = Math.max(noseIn,5);
  }
  // Keep the low air warning clear.
  noseIn -= step;
  if (noseIn<=0 && swim.depth>1.5 && !air.warning) {
    fx.breatheOut();
    audio.nose();
    noseIn = 8+Math.random()*7;
  }
  if (air.age===step) audio.breath();
  if (air.warning) audio.urgent(air.level);
  else audio.calm();
  game.update({air:Math.ceil(air.level*10)/10,warning:air.warning,
    breathing:air.breathing && air.age<1});
  shoal.advance(swim,time,catchFish);
  enjoyRace();
  game.update({energy:Math.round(energy.level*100)/100});
  fx.advance(swim,player.body.position,time,diving || plunging);
  plunging = false;
  fx.wake(encounters.current);
  scenery(vertical<0);
  befriend(horizontal,vertical);
  paddle();
  celebrate();
  frolic();
  meetUp();
  glide();
  astonish(vertical<0);
  fx.wake({kind:'dolphin',members:pod.members});
  // Animals that are with the turtle, or a family of whales close by, are left in peace. Any other shark goes before a dangerous one is in view.
  encounters.hold = !calls('encounters',()=>turns.next==='crossing' && free()) || faraway.near<25 || !!race.floating;
  encounters.whales = giant();
  encounters.friend = harmless.sharks && !encounters.early;
  encounters.tilt = tilt;
  const touched = encounters.advance(swim,air,shoal.nearby,noticed), stung = crowd(vertical<0);
  brush(vertical<0);
  if (lesson) instruct(horizontal,vertical);
  teach();
  wayfind();
  if (!touched && !stung) return;
  away = stung ? wall.away() : encounters.away();
  const reason = touched || 'wall';
  if (reason==='shark') return end({reason});
  zap.begin({reason});
  audio.zap();
}

let shone; // When the light was last looked at.
function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden) return;
  motion?.advance(now);
  clock();
  // Keep the last rendered pose while paused, including during a timed break.
  const lit = dusk(Math.min(.1,(now-(shone ?? now))/1000));
  shone = now;
  if (last!==undefined && !swimming() && parting<=0 && !['ready','countdown'].includes(game.phase)) {
    if (lit) draw(0); // The sea behind the end of a dive is still, but its light can change.
    return;
  }
  const interval = last===undefined ? 0 : (now-last)/1000, dt = Math.min(.1,interval);
  last = now;
  if (!frozen) {
    surge.much = near(surge.much,swaying(),dt,1);
    tilt += (Number(looking)-tilt)*(1-Math.exp(-4*dt));
    if (game.phase==='ready' || held) {
      time += dt;
      float(hover);
    }
    if (weary && swimming()) tire(weary,true,dt);
    if (game.phase==='met') part(dt);
    else if (game.phase==='countdown') {
      time += dt;
      float(hover);
      const previous = Math.ceil(countdown);
      countdown = Math.max(0,countdown-dt);
      // A dive that's carried on with waits where it is, and a new one takes its first breath.
      const fresh = !kept && !resuming;
      if (fresh) {
        greeting = Math.min(1,countdown*1.18);
        inhaling = ascend(swim,countdown);
      }
      if (!countdown) {
        inhaling = 0;
        // A race that's still counting has its own numbers to show.
        cheer = race.windup ? 0 : 1.1;
        enterPlay({cue:cheer ? 'Swim!' : ''});
        // The book can be opened in the middle of a first dive, which goes on afterwards.
        if (fresh) {
          audio.plunge();
          plunging = entering = true;
        }
      }
      else if (Math.ceil(countdown)!==previous) {
        game.update({cue:String(Math.ceil(countdown))});
        audio.count(Math.ceil(countdown));
      }
    } else if (swimming()) {
      greeting = Math.max(0,greeting-dt*1.18);
      if (cheer>0 && (cheer -= dt)<=0) game.update({cue:''});
      const [horizontal,vertical] = steering(), before = game.score;
      remainder += dt;
      if (peek && game.phase==='playing') {
        lookAt(peek);
        peek = null;
      }
      const waits = glance.on || !!icon?.asking;
      if (waits) wait(horizontal,vertical,dt);
      while (!waits && !held && swimming() && remainder>=step) {
        remainder -= step;
        // Trying a race shows where it goes, until the player steers.
        leading &&= !horizontal && !vertical;
        simulate(...leading && race.left && !air.warning ? pilot(swim,race.shoals) : [horizontal,vertical]);
      }
      if (held) remainder = 0;
      if (briefing) brief();
      if (!study && game.phase==='playing' && !zap.holding && !waits) curious(dt);
      if (real && game.phase==='playing' && ((saveIn -= dt)<=0 || game.score!==before)) keep();
    }
  }
  draw(dt);
  // The arrow waits for the turtle to face forward again.
  if (game.asking) speak(player.mouth(0));
  if (!study) write(hints.text,hints.age,player.mouth(0),swim,hints.text ? inTheWay() : [],gentle.matches,dt,
    hints.from==='friend' ? visit.side<0 ? 'left' : 'right' : hints.from==='whale' ? (harmless.invitation.words ? harmless.invitation : faraway.friend).corner : '');
  // A sign left from the last dive goes at once, before the countdown shows.
  // The same sign points at litter, a net or a ship in the way, when there's no animal to point at.
  const target = ships.target ?? litter.target, other = !threat.target && target && !air.warning;
  if (!study) mark(other ? {target,kind:ships.target ? 'ship' : 'litter',near:0} : threat,
    other ? [{...target.at,radius:littering.radius[target.kind] ?? 1}] : threat.target ? parts(threat.kind,threat.target) : [],
    player.mouth(0),!!air.warning,gentle.matches,game.phase==='countdown' ? 1 : dt);
  icon?.hush(novice());
  showLesson?.draw(lesson,player.body.position,game.phase==='playing',dt);
  const looks = glance.frame;
  // What the see-through turtle is, until the player has had time to read it. It waits for the ride's own words to go, and low
  // oxygen matters more.
  if (!study && rival(told || rides.words || air.warning || glance.on || game.phase!=='playing' ? null : rides.ghost,player.body.position,gentle.matches,dt) && !told) {
    told = true;
    keepExplained();
  }
  if (!study) box.draw(wonder.subject,player.body.position,gentle.matches,dt,!glance.seeking && (glance.on ? !glance.leaving : glance.offered),looks);
  if (!study) card.draw(challenge,challenge.way(swim),dt,game.phase==='ready' && time>1,!!glance.sought || !!looks && glance.seeking,!!looks);
  point(effort.look || effort.asks ? '' : seek.kind ? seek.way : guide.way,(seek.kind ? !!seek.way : guide.clear) && game.phase==='playing',swim,player.body.position.y,showFish ? [...shoal.nearby,...race.fish] : [],time,dt,guide.target,encounters.current,seek.words);
  if (!study && seek.kind!==starred) document.getElementById('guide').toggleAttribute('data-seek',!!(starred = seek.kind));
  if (!study) show({shown:homeward.shown,angle:homeward.angle,calls:explore.calls && hints.from==='explore'},game.phase==='countdown' ? 1 : dt);
  if (!study && swimming()) {
    const {near,side} = passing(swim);
    audio.stream(near,side);
  }
  if (air.warning) warn(air.level);
  if (!study) audio.update(swim.depth,player.stroke,dt,sandDepth(-swim.z)>18,effort.level,rides.on ? rides.since : current.on ? current.since : race.since,effort.drift,threat,rides.number || (race.on ? 0 : current.number),leap.members[0]?.landing,rides.along);
  if (!study) audio.chorus(Math.max(faraway.singing.loud,parade.singing.loud),parade.singing.loud>faraway.singing.loud ? parade.singing.side : faraway.singing.side,dt,race.on || rides.on || current.on,threat.near+threat.coming>0,faraway.singing.close);
  if (!study) audio.engine(ships.near,ships.side,dt);
  if (!study) audio.current(current.near,current.side,current.inside);
  if (!study) audio.paddlers(paddlers.near,paddlers.side,dt,threat.near+threat.coming>0);
  if (!study) audio.pod(pod.near,pod.pan,dt,threat.near+threat.coming>0);
  measure(interval);
}
requestAnimationFrame(frame);
