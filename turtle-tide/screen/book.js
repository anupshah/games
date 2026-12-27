import { facts, order } from './animal-facts.js';

// The ocean book: every animal in animal-facts.js, and a few places. Each one is a shadow until the player has met it, and
// a shadow gives a clue. The animals met are saved as before, and the places are the ones already on the map, so the book
// keeps nothing of its own.

const wiki = page=>'https://en.wikipedia.org/wiki/'+page;
// `found` says which of the map's ids belong to a place. The words are like the ones in animal-facts.js, and need the player's yes too.
export const places = {
  trader:{name:'Broken ship', called:'the broken ship', link:'Merchant_ship', found:id=>id==='wreck/0/0', says:[
    ['A ship like this took things from one land to another.',wiki('Merchant_ship')],
    ['It broke in two. You can swim right through the middle!',wiki('Shipwreck')]
  ]},
  galleon:{name:'Big old galleon', called:'the big old galleon', link:'Galleon', found:id=>id==='wreck/1/0', says:[
    ['Galleons sailed the sea hundreds of years ago.',wiki('Galleon')],
    ['Most had three or four masts to hold their sails.',wiki('Galleon')]
  ]},
  jars:{name:'Ship of jars', called:'the ship of jars', link:'Amphora', found:id=>id==='wreck/2/0', says:[
    ['This ship was full of tall jars with two handles.',wiki('Amphora')],
    ['Long ago, jars like these held wine and olive oil.',wiki('Amphora')]
  ]},
  hill:{name:'Coral hill', called:'a coral hill', link:'Coral_reef', found:id=>id.startsWith('deep/'), says:[
    ['This is a hill under the sea, a long way from the beach.',wiki('Seamount')],
    ['Most corals grow near the top of the sea, because they need sunlight.','https://oceanservice.noaa.gov/facts/coral.html',wiki('Coral_reef')]
  ]}
};
export const entries = {...facts,...places};
export const pages = [['Animals',order.filter(kind=>!['wreck','submarine','coral','kelp','cup','shoe','bag','ship','net','hatch'].includes(kind))],['Things and places',['submarine','coral','kelp','wreck',...Object.keys(places),'ship','net','hatch','cup','shoe','bag']]];
export const all = pages.flatMap(([,kinds])=>kinds);

// The ones found so far, given the kinds met and the ids of the places on the map. Finding any wreck counts as seeing one, and so does finding the kelp.
export function filled(known,ids=[]) {
  const seen = new Set([...ids]);
  return all.filter(kind=>kind in known || places[kind] && [...seen].some(places[kind].found) || ['wreck','kelp'].includes(kind) && [...seen].some(id=>id.startsWith(kind+'/')));
}

// How many to find. Each has a mark at the top of the book. Some pages are hard to find, or nobody should have to go near
// them, so the last goal leaves a few over.
export const goals = [15,30,40,50];
const last = goals.at(-1);
// The next goal, how many are left to find before it, and what the count is out of. After the last goal, that's every page.
export function goal(count,most=all.length) {
  const next = goals.find(g=>g>count) ?? most;
  return {next, left:Math.max(0,next-count), of:count<last ? last : most};
}
// The first few finds are shown going into the book, so a new player knows what it's for. The turtle is in it from the start.
export const shown = 3;
// Which of the kinds just `added` are among those, when there were `before` in the book. It's the latest ones, because several
// can be added at once when the player has learnt to swim.
export const firsts = (before,added)=>added.slice(Math.max(0,added.length-Math.max(0,1+shown-before)));

// Where to look, as a little picture and a few words. A clue never says the name.
export const homes = {
  reef:['By the coral','<path d="M12 21v-9M12 16 7 12V6M12 14l5-4V5M7 9 4 7M17 8l3-2M12 12V3"/>'],
  open:['Out in the open sea','<path d="M2 7q2.5-3 5 0t5 0 5 0 5 0M2 13q2.5-3 5 0t5 0 5 0 5 0M2 19q2.5-3 5 0t5 0 5 0 5 0"/>'],
  top:['At the top of the sea','<path d="M2 17q2.5-3 5 0t5 0 5 0 5 0M12 13V3M7 8l5-5 5 5"/>'],
  sand:['Down on the sand','<path d="M12 3v10M7 9l5 5 5-5M2 20q5-4 10 0t10-1"/>'],
  green:['In the green water','<path d="M7 22c3-5-3-8 0-13s0-5 1-7M16 22c-3-5 3-8 0-13s0-5-1-7M7 9 3 6M8 15l-5-1M16 9l5-3M16 15l5-1"/>'],
  ship:['By a sunken ship','<path d="M3 14h18l-3 6H7zM11 14V3l7 7h-7"/>']
};
export const clues = {
  turtle:['reef','Look in the middle of your screen!'],
  diver:['reef','They blow bubbles near the reef, and they like to wave.'],
  paddler:['sand','They splash about near the beach, behind where you start. Look for legs!'],
  humpback:['open','Listen for a slow song, far from the beach. It’s very, very big.'],
  dolphin:['open','They come in a big gang to leap and play with you.'],
  ridley:['open','They’re just like you! A few may swim along with you and wave.'],
  whaleshark:['open','It’s huge and spotty, and it swims slowly in deep water.'],
  sunfish:['open','It’s big and round and flat. It likes to lie in the sun.'],
  blacktip:['reef','It’s shy, and it swims round the reefs. Look at the tips of its fins.'],
  nurse:['reef','It floats very still beside tall rocks. It’s gentle.'],
  white:['open','You may see one far away. Look, but keep your distance!'],
  tiger:['open','It has stripes on its sides. Look from far away!'],
  octopus:['reef','It sits on big round coral, then curls up to hide.'],
  stingray:['sand','It’s as flat as a pancake. Look down on the sand near the beach.'],
  moonjelly:['open','It’s pale and see-through, and you can eat it. Look in a big crowd.'],
  mauve:['open','It’s purple, and it glows. Look, but don’t touch!'],
  flyingfish:['top','Look up! They jump right out of the water.'],
  gold:['open','It’s yellow, and it’s your favourite snack.'],
  puffer:['reef','If you get close, it blows up like a balloon.'],
  lionfish:['reef','It has red and white stripes, and long spiky fins.'],
  boxfish:['reef','It’s blue and square, and it loves to spin.'],
  seahorse:['reef','It holds on tight with its curly tail.'],
  moray:['reef','It peeps out of a hole and opens its mouth wide.'],
  chromis:['reef','A cloud of little green ones floats over the coral.'],
  anthias:['reef','They’re bright pink, in a big busy group.'],
  damsel:['reef','They’re tiny and very, very blue.'],
  humbug:['reef','They’re white with black stripes, like a sweet.'],
  ruby:['reef','They’re red with big eyes.'],
  clown:['reef','They’re orange with white stripes, and they stay in one place.'],
  gramma:['reef','They’re half purple and half pink.'],
  wrasse:['reef','They’re green and pink, and they chase each other.'],
  tang:['reef','They’re dark blue and round, and nibble at the coral.'],
  butterfly:['reef','They’re white, with a black mask over their eyes.'],
  angel:['reef','It’s dark blue with bright stripes, and it’s often alone.'],
  banner:['reef','They’re black and white, with a long streamer on top.'],
  parrot:['reef','They crunch the rock with a beak.'],
  fusilier:['reef','They rush past together in a long blue stream.'],
  silver:['open','They’re small and shiny. Some swim along beside you.'],
  otter:['green','It’s furry! It floats on its back among the tall seaweeds.'],
  garibaldi:['green','It’s bright orange. It guards a rock down among the tall seaweeds.'],
  urchin:['green','It’s a ball of spikes. Look on the rocks under the tall seaweeds.'],
  kelp:['green','Swim past the rocks on the right, to where the water turns green.'],
  coral:['reef','Look for a patch with no colours, near the beach.'],
  wreck:['sand','It sailed on top of the sea, a long time ago.'],
  submarine:['open','It’s yellow, with bright lights and a friendly driver.'],
  cup:['open','Somebody dropped it, and now it tumbles about. Don’t bump it!'],
  shoe:['open','It belongs on a foot, but it’s drifting in the sea.'],
  bag:['open','It floats like a jellyfish, but it has two handles. Keep away!'],
  ship:['top','Look up for a big dark shape, and listen for a low rumble.'],
  net:['open','It has orange floats along the top. Look, but swim around it!'],
  hatch:['open','Some big nets have this hidden way out in the top.'],
  trader:['ship','Swim straight out from the beach, then look to the left.'],
  galleon:['ship','It’s far out from the beach, a little to the right.'],
  jars:['ship','Swim along the coast to the left. Look for a big pile of pots.'],
  hill:['sand','Swim a long way out. It comes up from the bottom of the deep sea.']
};

// The words in the book.
export const words = {
  some:(found,most)=>found===most ? 'You’ve found all '+most+'!' : 'You’ve found '+found+' of '+most,
  next:({next,left},most=all.length)=>!left ? '' : next===most ? left+' more to find them all!' : left+' more to reach '+next+'!',
  icon:(found,of)=>'Ocean book, '+found+' of '+of+' found',
  fresh:'New in your ocean book!',
  shadow:'What is this?',
  start:'Swim close to an animal and it goes in your book. Tap a shadow for a clue!', // While there's little in it.
  hidden:'Not found yet. Get a clue',
  picture:'A dark shape'
};
// The ones already found for `?try=book`.
export const sample = ['turtle','gold','chromis','clown','octopus','puffer','dolphin','humpback','stingray','coral'];

// "How to play" in the book, each with a picture. The first is for how this player steers.
const pointer = '<circle cx="12" cy="12" r="3.5"/><path d="M12 5V1M9 3l3-2 3 2M12 19v4m-3-2 3 2 3-2M5 12H1m2-3-2 3 2 3M19 12h4m-2-3 2 3-2 3"/>';
export const steers = {
  drag:[pointer,'Slide sideways to turn. Push forward to dive, pull back to rise.'],
  tilt:['<rect x="7" y="3" width="10" height="18" rx="2.5" transform="rotate(18 12 12)"/><path d="M2 7q-2 5 0 11M22 17q2-5 0-11"/>','Lean or slide sideways to turn. Tilt or push forward to dive, and back to rise.'],
  keys:[pointer,'Press ← and → to turn, ↑ to dive and ↓ to rise.']
};
export const rules = [
  ['<path d="M2 6q2.5-3 5 0t5 0 5 0 5 0M12 21V11M7 16l5-5 5 5"/>','Swim up for air when your oxygen is low.','air'],
  ['<path d="M7 12Q14 0 23 12Q14 24 7 12L1 18Q4 12 1 6Z"/><circle cx="18" cy="11" r="1"/>','Eat fish for energy and speed.','fish'],
  ['<path d="M7 12Q14 0 23 12Q14 24 7 12L1 18Q4 12 1 6Z"/><circle cx="18" cy="11" r="1"/>','Catch a rainbow fish to start a race!','race'],
  ['<path d="M12 3 22 20H2Z"/><path d="M12 9v5m0 3v.1"/>','If you see this sign, swim away!','danger']
];
export const little = 4; // The book explains itself while fewer than this many have been found. The turtle and the gold fish come at once.
