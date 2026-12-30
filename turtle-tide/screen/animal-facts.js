// The words for every "What is this?" box, with where each fact came from. All the words are drafts until the player
// approves them. To change something, edit it here. Nothing else needs to change.
//
// Each has:
//   name    the title of the panel
//   called  how to say it in the middle of a sentence
//   asks    optional. What its box asks in place of "What is this?", then once the turtle has gone past, then in full
//   says    two or three short sentences, each with the pages that it was checked against
//   link    the last part of the address of its Wikipedia page
//   night   optional. True for an animal that's only in a night dive. It has a box, but no page in the ocean book
//   photo   optional. Without one, the panel shows a picture drawn by the game. For a real photograph, put a small copy
//           in turtle-tide/photos and add this:
//           photo:{file:'photos/octopus.webp', alt:'An octopus on a reef', credit:'Photo: Name, CC BY 4.0'}
//
// To add something new, add it here, then give subjects in what.js how near it has to be, tell nearby.js where it is,
// add how to draw it to portraits.js, and give it a clue in book.js.
const wiki = page=>'https://en.wikipedia.org/wiki/'+page;
const museum = page=>'https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/'+page+'/';

export const facts = {
  turtle:{name:'Olive ridley turtle', called:'an olive ridley turtle', link:'Olive_ridley_sea_turtle', says:[
    ['This is you! Your shell is olive green, and shaped like a heart.','https://www.fisheries.noaa.gov/species/olive-ridley-turtle'],
    ['You live in the sea, but you come up to breathe air.','https://www.fisheries.noaa.gov/species/olive-ridley-turtle'],
    ['You eat crabs, shellfish and jellyfish.','https://www.fisheries.noaa.gov/species/olive-ridley-turtle','https://www.fws.gov/species/olive-ridley-sea-turtle-lepidochelys-olivacea']
  ]},
  diver:{name:'Diver', called:'a diver', link:'Scuba_diving', says:[
    ['The tank on my back holds air, so I can breathe down here.','https://manoa.hawaii.edu/exploringourfluidearth/physical/ocean-depths/diving-technology',wiki('Scuba_diving')],
    ['The fins on my feet help me swim.',wiki('Scuba_diving')],
    ['I look at the animals, but I don’t touch.','https://www.fisheries.noaa.gov/topic/marine-life-viewing-guidelines']
  ]},
  // The people paddling near the beach. Olive ridleys lay their eggs on beaches that people use too.
  paddler:{name:'Person paddling', called:'a person paddling', link:'Beach', says:[
    ['I’m playing in the shallow water. I won’t chase you or touch you.','https://www.fisheries.noaa.gov/feature-story/what-can-you-do-help-sea-turtles','https://www.fisheries.noaa.gov/species/olive-ridley-turtle'],
    ['Turtles like you lay eggs on some beaches. We keep those dark at night.','https://www.fisheries.noaa.gov/species/olive-ridley-turtle','https://www.fisheries.noaa.gov/feature-story/what-can-you-do-help-sea-turtles'],
    ['I take my rubbish home, and fill in any holes I dig in the sand.','https://www.fisheries.noaa.gov/feature-story/what-can-you-do-help-sea-turtles']
  ]},
  humpback:{name:'Humpback whale', called:'a humpback whale', link:'Humpback_whale', says:[
    ['I’m not a fish. I swim up to breathe air, just like you.','https://www.fisheries.noaa.gov/species/humpback-whale'],
    ['The males sing long songs.','https://sanctuaries.noaa.gov/news/sep22/mysteries-of-humpback-whale-song.html'],
    ['No other whale has a pattern on its tail just like mine.','https://www.fisheries.noaa.gov/species/humpback-whale',wiki('Humpback_whale')]
  ]},
  dolphin:{name:'Bottlenose dolphin', called:'a dolphin', link:'Common_bottlenose_dolphin', says:[
    ['I breathe through a hole on top of my head.',wiki('Common_bottlenose_dolphin')],
    ['I make clicks and listen for the echoes, to find fish.',wiki('Common_bottlenose_dolphin')],
    ['I have a whistle of my own, a bit like a name.','https://pmc.ncbi.nlm.nih.gov/articles/PMC1472465','https://utmsi.utexas.edu/science-and-the-sea/radio-program/dolphin-signatures/']
  ]},
  ridley:{name:'Another olive ridley', called:'a turtle like you', link:'Olive_ridley_sea_turtle', says:[
    ['I’m an olive ridley, just like you. We mostly swim alone, so it’s nice to meet you!','https://www.nwf.org/Educational-Resources/Wildlife-Guide/Reptiles/Sea-Turtles/Olive-Ridley-Sea-Turtle'],
    ['Thousands of us can lay our eggs on one beach together. It’s called an arribada.','https://www.fisheries.noaa.gov/species/olive-ridley-turtle',wiki('Olive_ridley_sea_turtle')],
    ['Mothers usually go back to lay eggs near the beach where they hatched.','https://www.fisheries.noaa.gov/species/olive-ridley-turtle']
  ]},
  whaleshark:{name:'Whale shark', called:'a whale shark', link:'Whale_shark', says:[
    ['I’m the biggest fish in the sea. I’m a shark, not a whale.',museum('whale-shark')],
    ['I eat tiny things like plankton and fish eggs, and little fish.',museum('whale-shark')],
    ['No other whale shark has spots just like mine.',wiki('Whale_shark')]
  ]},
  sunfish:{name:'Ocean sunfish', called:'an ocean sunfish', link:'Ocean_sunfish', says:[
    ['I’m one of the heaviest bony fish in the sea, and I have hardly any tail.',wiki('Ocean_sunfish')],
    ['I wave my top fin and my bottom fin to swim.','https://pmc.ncbi.nlm.nih.gov/articles/PMC2562982/'],
    ['I dive deep to eat, where it’s cold. Then I come up to get warm.','https://datadryad.org/dataset/doi:10.5061/dryad.84393']
  ]},
  blacktip:{name:'Blacktip reef shark', called:'a blacktip reef shark', link:'Blacktip_reef_shark', says:[
    ['I have black tips on my fins.',museum('blacktip-reef-shark')],
    ['I live near coral reefs, and I eat small fish.',museum('blacktip-reef-shark'),wiki('Blacktip_reef_shark')],
    ['I’m shy. I’d rather swim away from you.',wiki('Blacktip_reef_shark')]
  ]},
  nurse:{name:'Grey nurse shark', called:'a grey nurse shark', link:'Sand_tiger_shark', says:[
    ['My teeth look scary, but I’m gentle if you leave me alone.',museum('sand-tiger-shark')],
    ['I swallow air at the top of the sea, so I can float very still.',wiki('Sand_tiger_shark')],
    ['People are working to protect me, because not many of us are left.','https://www.dpird.nsw.gov.au/fishing/threatened-species/what-current/critically-endangered-species/grey-nurse-shark']
  ]},
  white:{name:'Great white shark', called:'a great white shark', link:'Great_white_shark', says:[
    ['I’m a very big fish, with rows of sharp teeth. Give me lots of room!','https://www.nhm.ac.uk/discover/great-white-shark-man-eater-or-marine-marvel.html'],
    ['I hunt sea animals. I don’t usually hunt people.',wiki('Great_white_shark')],
    ['There are fewer of us now, so people are trying to protect us.',wiki('Great_white_shark')]
  ]},
  tiger:{name:'Tiger shark', called:'a tiger shark', link:'Tiger_shark', says:[
    ['I have stripes like a tiger. They fade as I grow up.',museum('tiger-shark')],
    ['I eat all sorts of things, even sea turtles. So swim out of my way!',museum('tiger-shark')]
  ]},
  octopus:{name:'Octopus', called:'an octopus', link:'Octopus', says:[
    ['I have eight arms, three hearts and no bones.',wiki('Octopus'),'https://www.montereybayaquarium.org/animals/animals-a-to-z/giant-pacific-octopus'],
    ['I can change colour to hide.',wiki('Octopus'),'https://www.montereybayaquarium.org/animals/animals-a-to-z/giant-pacific-octopus'],
    ['If something scares me, I squirt out water and shoot away.',wiki('Octopus')]
  ]},
  stingray:{name:'Stingray', called:'a stingray', link:'Southern_stingray', says:[
    ['I’m flat, so I can hide under the sand.',museum('southern-stingray'),wiki('Southern_stingray')],
    ['I have a sharp sting on my tail. I only use it to keep myself safe.',museum('southern-stingray'),wiki('Southern_stingray')]
  ]},
  moonjelly:{name:'Moon jellyfish', called:'a moon jellyfish', link:'Aurelia_aurita', says:[
    ['I’m see-through, with four rings on top.','https://www.marlin.ac.uk/species/detail/2089',wiki('Aurelia_aurita')],
    ['I look like the moon, and my tentacles are short.','https://www.montereybayaquarium.org/animals/animals-a-to-z/moon-jelly'],
    ['Turtles like you eat jellyfish.','https://www.fws.gov/species/olive-ridley-sea-turtle-lepidochelys-olivacea']
  ]},
  mauve:{name:'Mauve stinger', called:'a mauve stinger', link:'Pelagia_noctiluca', says:[
    ['Don’t touch! My sting really hurts.','https://www.marlin.ac.uk/species/detail/2106',wiki('Pelagia_noctiluca')],
    ['If something bumps me at night, I glow.','https://www.wildlifetrusts.org/wildlife-explorer/marine/jellyfish/mauve-stinger',wiki('Pelagia_noctiluca')],
    ['I’m really small enough to fit in your hand. This game draws me much bigger.','https://www.marlin.ac.uk/species/detail/2106',wiki('Pelagia_noctiluca')]
  ]},
  flyingfish:{name:'Flying fish', called:'a flying fish', link:'Flying_fish', says:[
    ['I leap out of the sea and glide on fins like wings, to get away from hunters.',wiki('Flying_fish')],
    ['I can push on the water with my tail to glide again.',wiki('Flying_fish')]
  ]},
  gold:{name:'Golden trevally', called:'a golden trevally', link:'Golden_trevally', says:[
    ['I’m bright yellow when I’m young. I turn silver as I grow up.','https://fishesofaustralia.net.au/home/species/4274',wiki('Golden_trevally')],
    ['I swim close to bigger animals to stay safe.','https://fishesofaustralia.net.au/home/species/4274',wiki('Golden_trevally')]
  ]},
  puffer:{name:'Pufferfish', called:'a pufferfish', link:'Long-spine_porcupinefish', says:[
    ['When I’m scared I gulp down water and puff up, so I’m too big and prickly to eat.',wiki('Porcupinefish')],
    ['I crunch snails, urchins and crabs with my hard beak, mostly at night.',wiki('Long-spine_porcupinefish')],
    ['I’m also called a porcupinefish.',wiki('Long-spine_porcupinefish')]
  ]},
  lionfish:{name:'Lionfish', called:'a lionfish', link:'Pterois', says:[
    ['Look, but don’t touch! My spines have venom, and they hurt.',wiki('Pterois')],
    ['I spread my fins like a fan when I hunt little fish.',wiki('Pterois')]
  ]},
  boxfish:{name:'Boxfish', called:'a boxfish', link:'Ostraciidae', says:[
    ['My scales are joined into a hard box.',wiki('Ostraciidae')],
    ['Only my fins, tail, eyes and mouth stick out.',wiki('Ostraciidae')]
  ]},
  seahorse:{name:'Seahorse', called:'a seahorse', link:'Seahorse', says:[
    ['I hold on to plants with my tail, so the sea can’t carry me away.',wiki('Seahorse')],
    ['Seahorse dads carry the eggs in a pouch.',wiki('Seahorse')]
  ]},
  moray:{name:'Moray eel', called:'a moray eel', link:'Moray_eel', says:[
    ['I’m not being fierce. I open and shut my mouth to breathe.',wiki('Moray_eel')],
    ['I live in holes in the reef. I’m a fish, but I have no scales.',wiki('Moray_eel')]
  ]},

  // The small fish at the reefs, and the ones out in open water. Each is the real fish that ours looks most like.
  chromis:{name:'Blue-green chromis', called:'a blue-green chromis', link:'Chromis_viridis', says:[
    ['I live in a big group, close to branching coral.',wiki('Chromis_viridis')],
    ['Dads look after the eggs. They fan them with their fins.',wiki('Chromis_viridis')]
  ]},
  anthias:{name:'Sea goldie', called:'a sea goldie', link:'Sea_goldie', says:[
    ['I live in a big, busy group above the reef.',wiki('Sea_goldie')],
    ['I’m a male, so I’m pink. The females are orange.',wiki('Sea_goldie')]
  ]},
  damsel:{name:'Blue damselfish', called:'a blue damselfish', link:'Chrysiptera_cyanea', says:[
    ['I’m bright blue, and smaller than your hand.',wiki('Chrysiptera_cyanea')],
    ['Dads guard the eggs until they hatch.',wiki('Chrysiptera_cyanea')]
  ]},
  humbug:{name:'Humbug damselfish', called:'a humbug damselfish', link:'Whitetail_dascyllus', says:[
    ['I’m white, with three black stripes.',wiki('Whitetail_dascyllus')],
    ['I stay close to my own piece of coral, and hide in it.',wiki('Whitetail_dascyllus')]
  ]},
  ruby:{name:'Crowned squirrelfish', called:'a crowned squirrelfish', link:'Sargocentron_diadema', says:[
    ['I’m red, with thin white stripes.',wiki('Sargocentron_diadema')],
    ['I have big eyes, because I’m busy at night.',wiki('Holocentridae')]
  ]},
  clown:{name:'Clownfish', called:'a clownfish', link:'Clownfish', says:[
    ['I live with a sea anemone. It stings other fish, but not me.',wiki('Clownfish')],
    ['It keeps me safe, and I help to keep it clean.',wiki('Clownfish')]
  ]},
  gramma:{name:'Royal gramma', called:'a royal gramma', link:'Royal_gramma', says:[
    ['I sometimes swim upside down, under a ledge!',wiki('Royal_gramma')],
    ['Dads build the nest, and look after the eggs.',wiki('Royal_gramma')]
  ]},
  wrasse:{name:'Surge wrasse', called:'a surge wrasse', link:'Surge_wrasse', says:[
    ['I live where big waves crash over the reef.',wiki('Surge_wrasse')],
    ['I eat crabs, urchins and little fish.',wiki('Surge_wrasse')]
  ]},
  tang:{name:'Blue tang', called:'a blue tang', link:'Paracanthurus', says:[
    ['I have a sharp spine on each side of my tail, to keep me safe.','https://australian.museum/learn/animals/fishes/blue-tang-paracanthurus-hepatus/',wiki('Paracanthurus')],
    ['I help the coral, by eating plants that could grow all over it.',wiki('Paracanthurus')]
  ]},
  butterfly:{name:'Vagabond butterflyfish', called:'a butterflyfish', link:'Vagabond_butterflyfish', says:[
    ['I have a black stripe right over my eye.',wiki('Vagabond_butterflyfish')],
    ['I stay with my partner, and we look after our part of the reef.',wiki('Vagabond_butterflyfish')]
  ]},
  angel:{name:'Emperor angelfish', called:'an emperor angelfish', link:'Emperor_angelfish', says:[
    ['When I was young I had round stripes. Now they’re straight.',wiki('Emperor_angelfish')],
    ['If something scares me, I can make a knocking sound.',wiki('Emperor_angelfish')]
  ]},
  banner:{name:'Schooling bannerfish', called:'a bannerfish', link:'Schooling_bannerfish', says:[
    ['The long streamer on my back is part of my fin.',wiki('Schooling_bannerfish')],
    ['I live in a big group, and eat tiny animals in the water.',wiki('Schooling_bannerfish')]
  ]},
  parrot:{name:'Parrotfish', called:'a parrotfish', link:'Parrotfish', says:[
    ['My teeth look like a parrot’s beak. I scrape my food off the rocks.',wiki('Parrotfish')],
    ['I swallow bits of rock too, and they come out as sand!','https://oceanservice.noaa.gov/facts/sand.html']
  ]},
  fusilier:{name:'Fusilier', called:'a fusilier', link:'Caesio', says:[
    ['I swim in a big group all day, eating tiny animals in the water.',wiki('Caesio'),wiki('Caesionidae')],
    ['At night I hide in the reef.',wiki('Caesionidae')]
  ]},
  silver:{name:'Mackerel scad', called:'a mackerel scad', link:'Mackerel_scad', says:[
    ['I live out in clear, open sea.',wiki('Mackerel_scad')],
    ['I eat tiny animals that drift in the water, and bigger fish eat me!',wiki('Mackerel_scad')]
  ]},

  coral:{name:'Bleached coral', called:'this white coral', link:'Coral_bleaching',
    asks:['What’s happened here?','What happened there?','What’s happened to this white coral?'], says:[
    ['We’re tiny animals, and we’re suffering. The sea has got too warm, so we’ve turned white.','https://oceanservice.noaa.gov/facts/coral.html','https://oceanservice.noaa.gov/facts/coral_bleach.html'],
    ['Humans have caused global warming and climate change, mostly by burning fossil fuels.','https://science.nasa.gov/climate-change/what-is-climate-change/','https://science.nasa.gov/climate-change/faq/whats-the-difference-between-climate-change-and-global-warming/'],
    ['We can get better, but only if the sea cools. People can help by burning less coal, oil and gas. But please hurry.','https://oceanservice.noaa.gov/facts/coral_bleach.html','https://oceanservice.noaa.gov/facts/coralreef-climate.html']
  ]},
  wreck:{name:'Shipwreck', called:'a shipwreck', link:'Shipwreck', says:[
    ['This was a wooden ship that sank long ago.',wiki('Shipwreck')],
    ['Now sea animals live on it.','https://oceanexplorer.noaa.gov/wp-content/uploads/2024/08/maritime-heritage-ecology-fact-sheet.pdf',wiki('Shipwreck')]
  ]},
  kelp:{name:'Giant kelp', called:'a giant kelp', link:'Macrocystis_pyrifera', says:[
    ['I look like a tree, but I’m a giant seaweed. Little floats hold me up.','https://sanctuaries.noaa.gov/visit/ecosystems/kelpdesc.html',wiki('Macrocystis_pyrifera')],
    ['I like cooler water than coral does, so we don’t usually live side by side.','https://oceanservice.noaa.gov/facts/kelp.html','https://oceanservice.noaa.gov/facts/coralwaters.html'],
    ['Olive ridley turtles like you usually stay in warmer water. You’re a rare visitor!','https://www.fisheries.noaa.gov/species/olive-ridley-turtle','https://sanctuaries.noaa.gov/news/feb20/olive-ridley-turtle-channel-islands-national-marine-sanctuary.html']
  ]},
  garibaldi:{name:'Garibaldi', called:'a garibaldi', link:'Garibaldi_(fish)', says:[
    ['I’m a bright orange fish, and I live among the kelp.','https://sanctuaries.noaa.gov/visit/ecosystems/kelpdesc.html',wiki('Garibaldi_(fish)')],
    ['I guard my own home. Dads clear a nest there and look after the eggs.',wiki('Garibaldi_(fish)')]
  ]},
  otter:{name:'Sea otter', called:'a sea otter', link:'Sea_otter', says:[
    ['My fur is the thickest of any animal’s. It keeps me warm.','https://www.montereybayaquarium.org/animals/animals-a-to-z/sea-otter',wiki('Sea_otter')],
    ['I eat sea urchins. That helps the kelp, because urchins eat kelp.','https://www.montereybayaquarium.org/animals/animals-a-to-z/sea-otter','https://sanctuaries.noaa.gov/visit/ecosystems/kelpdesc.html'],
    ['I wrap myself in kelp when I rest, so that I don’t drift away.','https://sanctuaries.noaa.gov/visit/ecosystems/kelpdesc.html',wiki('Sea_otter')]
  ]},
  urchin:{name:'Purple sea urchin', called:'a purple sea urchin', link:'Strongylocentrotus_purpuratus', says:[
    ['I’m an animal, even though I look like a ball of spikes.',wiki('Strongylocentrotus_purpuratus')],
    ['I eat kelp, and sea otters eat me!',wiki('Strongylocentrotus_purpuratus'),'https://sanctuaries.noaa.gov/visit/ecosystems/kelpdesc.html']
  ]},
  submarine:{name:'Research submarine', called:'a little submarine', link:'Submersible', says:[
    ['Scientists ride inside this little submarine to explore the sea.','https://www.geomar.de/en/st/jago/overview'],
    ['It has a big, strong window, and robot arms to pick things up.','https://www.geomar.de/en/st/jago/specifications-logistics',wiki('Submersible')]
  ]},
  flashlight:{name:'Flashlight fish', called:'a flashlight fish', link:'Splitfin_flashlightfish', night:true, says:[
    ['I have a light under each eye! Tiny living things called bacteria make it glow.',wiki('Splitfin_flashlightfish'),'https://www.aquariumofpacific.org/onlinelearningcenter/species/splitfin_flashlight_fish'],
    ['I turn my lights on and off, like blinking.',wiki('Splitfin_flashlightfish'),'https://www.aquariumofpacific.org/onlinelearningcenter/species/splitfin_flashlight_fish'],
    ['Our flashing lights help us stay together at night.','https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0219852']
  ]},
  comb:{name:'Comb jelly', called:'a comb jelly', link:'Ctenophora', night:true, says:[
    ['I’m not a jellyfish, and I can’t sting you.','https://www.whoi.edu/ctenophores/',wiki('Ctenophora')],
    ['I swim with eight rows of tiny combs. They split the light into rainbow colours.','https://www.whoi.edu/ctenophores/','https://irp.nih.gov/catalyst/v21i1/let-there-be-light'],
    ['In the dark I can make my own blue-green light!','https://www.whoi.edu/ctenophores/','https://animaldiversity.org/accounts/Ctenophora']
  ]},
  // Humans' rubbish. None of this is about the white coral, which has another cause.
  cup:{name:'Plastic cup', called:'a plastic cup', link:'Disposable_cup', says:[
    ['Humans’ rubbish! Over 700 kinds of animal have eaten plastic by mistake.','https://marinedebris.noaa.gov/why-marine-debris-problem/ingestion'],
    ['Humans can help by using a cup again and again, and putting rubbish in a bin.','https://oceanservice.noaa.gov/news/marinedebris/ten-things.html','https://www.fisheries.noaa.gov/feature-story/what-can-you-do-help-sea-turtles']
  ]},
  shoe:{name:'Lost shoe', called:'a lost shoe', link:'Sneakers', says:[
    ['Humans’ rubbish! A ship once lost thousands of shoes, and they drifted to beaches.',wiki('Hansa_Carrier')],
    ['Litter gathers in the Great Pacific Garbage Patch. It’s spread out, not an island.','https://oceanservice.noaa.gov/facts/garbagepatch.html','https://marinedebris.noaa.gov/discover-marine-debris/garbage-patches'],
    ['Humans can help by taking their things home from the beach.','https://www.fisheries.noaa.gov/feature-story/what-can-you-do-help-sea-turtles']
  ]},
  bag:{name:'Plastic bag', called:'a plastic bag', link:'Plastic_bag', says:[
    ['It looks like a jellyfish! Turtles eat bags by mistake, or get caught in them.','https://www.fisheries.noaa.gov/feature-story/what-can-you-do-help-sea-turtles','https://www.fisheries.noaa.gov/insight/entanglement-marine-life-risks-and-response'],
    ['Humans can help by using a bag again and again, and not letting it blow away.','https://www.fisheries.noaa.gov/feature-story/what-can-you-do-help-sea-turtles']
  ]},
  bottle:{name:'Plastic bottle', called:'a plastic bottle', link:'Plastic_bottle', says:[
    ['Humans’ rubbish! Turtles bite floating bottles, because they mistake them for food.','https://www.fisheries.noaa.gov/feature-story/what-can-you-do-help-sea-turtles'],
    ['Currents swirl litter into a huge part of the sea, the Great Pacific Garbage Patch.','https://oceanservice.noaa.gov/facts/garbagepatch.html','https://marinedebris.noaa.gov/discover-marine-debris/garbage-patches'],
    ['Humans can help by filling up the same bottle again and again.','https://oceanservice.noaa.gov/hazards/marinedebris/plastics-in-the-ocean.html']
  ]},
  can:{name:'Drink can', called:'a drink can', link:'Drink_can', says:[
    ['Humans’ rubbish! Wind and rain can sweep litter from the land into the sea.','https://oceanservice.noaa.gov/hazards/marinedebris/plastics-in-the-ocean.html'],
    ['Humans can help by recycling. An old can is made into something new, again and again.',wiki('Aluminium_recycling')]
  ]},
  wrapper:{name:'Crisp packet', called:'a crisp packet', link:'Food_packaging', says:[
    ['Humans’ rubbish! Food wrappers are some of the litter that’s found most on beaches.','https://oceanservice.noaa.gov/hazards/marinedebris/plastics-in-the-ocean.html','https://marinedebris.noaa.gov/what-marine-debris/plastic'],
    ['All seven kinds of sea turtle have eaten litter by mistake. It can make them ill.','https://marinedebris.noaa.gov/why-marine-debris-problem/ingestion'],
    ['Humans can help by taking their wrappers home.','https://www.fisheries.noaa.gov/feature-story/what-can-you-do-help-sea-turtles']
  ]},
  straw:{name:'Plastic straw', called:'a plastic straw', link:'Drinking_straw', says:[
    ['Humans’ rubbish! A straw once got stuck in a turtle’s nose. Kind people took it out.',wiki('Drinking_straw')],
    ['Humans can help by using a plastic straw only if they need one.','https://oceanservice.noaa.gov/hazards/marinedebris/plastics-in-the-ocean.html',wiki('Drinking_straw')]
  ]},
  rings:{name:'Six-pack rings', called:'a set of six-pack rings', link:'Six-pack_rings', says:[
    ['They hold drink cans together. In the sea, animals get caught in the loops.','https://marinedebris.noaa.gov/why-marine-debris-problem/wildlife-entanglement-and-ghost-fishing','https://marinedebris.noaa.gov/discover-marine-debris/garbage-patches'],
    ['That’s very dangerous for a turtle, because it has to swim up to breathe.','https://oceanservice.noaa.gov/news/marinedebris/ten-things.html','https://marinedebris.noaa.gov/why-marine-debris-problem/wildlife-entanglement-and-ghost-fishing'],
    ['Humans can help by cutting every ring open, and then putting them in a bin.',wiki('Six-pack_rings')]
  ]},
  // The fishing ship and its net. Many people who fish take care, and only some nets have a hatch.
  ship:{name:'Fishing ship', called:'a fishing ship', link:'Fishing_trawler', says:[
    ['Ships like this pull nets to catch shrimp and fish for people to eat.',wiki('Fishing_trawler'),wiki('Trawling')],
    ['Ships can bump turtles near the top of the sea, so careful captains look out for them.','https://www.fisheries.noaa.gov/insight/understanding-vessel-strikes']
  ]},
  net:{name:'Fishing net', called:'a fishing net', link:'Trawling', says:[
    ['It’s wide at the front and narrow at the back. Floats hold up the top edge.',wiki('Trawling')],
    ['Turtles breathe air, so it’s dangerous for them to get stuck in one under water.','https://www.fisheries.noaa.gov/national/bycatch/fishing-gear-midwater-trawls'],
    ['Many people who fish take care, and some nets have a way out for turtles.','https://www.fisheries.noaa.gov/southeast/bycatch/turtle-excluder-devices','https://www.fisheries.noaa.gov/national/bycatch/fishing-gear-midwater-trawls']
  ]},
  hatch:{name:'Turtle escape hatch', called:'a turtle escape hatch', link:'Turtle_excluder_device',
    asks:['What is this?','How did I get out?','How did I get out of the net?'], says:[
    ['Turtles can run out of air in a net! Some nets have a hatch to let them out.','https://www.fisheries.noaa.gov/national/bycatch/fishing-gear-midwater-trawls','https://www.fisheries.noaa.gov/southeast/bycatch/turtle-excluder-devices'],
    ['Shrimp slip between metal bars. A turtle is too big, so the bars stop it by the hatch.','https://www.fisheries.noaa.gov/southeast/bycatch/turtle-excluder-devices'],
    ['Yours was in the top of the net. Not every net has one, so it’s best to swim round them.','https://www.fisheries.noaa.gov/southeast/bycatch/turtle-excluder-devices']
  ]}
};
// The order in the ocean book, which is in book.js with the clues.
// The box that asks "Why is litter a problem?" comes once the turtle has got free of some litter, and among a lot of it. What it says fits
// what has just happened. These aren't in the ocean book. `picture` is what the panel shows, and the rest is as above.
const why = 'Why is litter a problem?';
export const whys = {
  rings:{name:why, picture:'rings', link:'Marine_debris', says:[
    ['The rings from a pack of drinks caught you! Animals get stuck in litter like this.','https://marinedebris.noaa.gov/why-marine-debris-problem/wildlife-entanglement-and-ghost-fishing','https://marinedebris.noaa.gov/discover-marine-debris/garbage-patches'],
    ['You got free, but a real turtle may not be able to swim up to breathe.','https://oceanservice.noaa.gov/news/marinedebris/ten-things.html','https://marinedebris.noaa.gov/why-marine-debris-problem/wildlife-entanglement-and-ghost-fishing'],
    ['Humans can help by cutting every ring open, and putting litter in a bin.',wiki('Six-pack_rings'),'https://www.fisheries.noaa.gov/feature-story/what-can-you-do-help-sea-turtles']
  ]},
  bag:{name:why, picture:'bag', link:'Marine_debris', says:[
    ['A plastic bag caught you! Even one handle can trap a flipper.','https://marinedebris.noaa.gov/why-marine-debris-problem/wildlife-entanglement-and-ghost-fishing','https://www.fisheries.noaa.gov/new-england-mid-atlantic/marine-life-distress/sea-turtle-disentanglement-network'],
    ['A turtle tangled in plastic may struggle to swim up for air.','https://oceanservice.noaa.gov/news/marinedebris/ten-things.html'],
    ['Humans can help by taking the same bag shopping again and again.','https://www.fisheries.noaa.gov/feature-story/what-can-you-do-help-sea-turtles']
  ]},
  rescued:{name:why, picture:'bag', link:'Marine_debris', says:[
    ['Someone helped you get free! Plastic bags and rings can trap real turtles too.','https://marinedebris.noaa.gov/why-marine-debris-problem/wildlife-entanglement-and-ghost-fishing'],
    ['Some litter drifts far out to sea, where there may be nobody to help.','https://marinedebris.noaa.gov/discover-marine-debris/garbage-patches'],
    ['Don’t touch a wild turtle or pull litter off it. Ask a grown-up to call a wildlife rescue team.','https://www.fisheries.noaa.gov/insight/entanglement-marine-life-risks-and-response','https://www.fisheries.noaa.gov/feature-story/what-can-you-do-help-sea-turtles']
  ]},
  litter:{name:why, picture:'bottle', link:'Marine_debris', says:[
    ['Over 700 kinds of animal have eaten plastic by mistake, and it can make them ill. Others get caught in it.','https://marinedebris.noaa.gov/why-marine-debris-problem/ingestion','https://marinedebris.noaa.gov/why-marine-debris-problem/wildlife-entanglement-and-ghost-fishing'],
    ['Currents swirl litter into a huge part of the sea, the Great Pacific Garbage Patch.','https://oceanservice.noaa.gov/facts/garbagepatch.html','https://marinedebris.noaa.gov/discover-marine-debris/garbage-patches'],
    ['Humans can help by taking litter home, and using things again and again.','https://www.fisheries.noaa.gov/feature-story/what-can-you-do-help-sea-turtles','https://oceanservice.noaa.gov/hazards/marinedebris/plastics-in-the-ocean.html']
  ]}
};

export const order = Object.keys(facts).filter(kind=>!facts[kind].night);

// The other words in the panel and the list.
export const phrases = {
  swim:'Keep swimming',
  back:'Back',
  more:'Read more on Wikipedia',
  paused:'It opens in a new tab. Your dive stays paused until you come back.',
  link:'It opens in a new tab.',
  offline:'You need the internet for this link.',
  drawn:name=>name+', drawn by the game'
};
