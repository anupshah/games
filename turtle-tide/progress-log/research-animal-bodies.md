# Animal bodies and movement, for modelling Phases 3i to 3i.3

[Phase 3i](phase-3i.md) · [3i.1](phase-3i.1.md) · [3i.2](phase-3i.2.md) · [3i.3](phase-3i.3.md)

Researched on 2026-12-23. No pictures or models were downloaded.

## How to read this

- **BL** means body length, tip of the nose to the end of the tail (for whales and dolphins, to the notch in the tail flukes).
- **Sourced** figures have the web address beside them.
- **Estimate** means it's my own judgement, usually from general knowledge of the animal's shape. Treat it as a starting point and adjust by eye.
- "Present model" means `creatures.js` as it was on 2026-12-23. In the model, `z` runs from nose (negative) to tail (positive), and sizes are in metres.

## Humpback whale

Phase 3i.1 asks for distant humpbacks. The whale already in the game isn't named in any plan, but its long flippers, jaw bumps, throat pleats and small dorsal fin make it a humpback, so this section covers both. No plan names any other whale.

### Size

- Adults are up to about 60 ft (18 m), and newborns 13 to 16 ft (4 to 5 m) - [NOAA Fisheries](https://www.fisheries.noaa.gov/species/humpback-whale).
- A typical adult is 14 to 15 m, and females are 1 to 1.5 m longer than males - [Wikipedia](https://en.wikipedia.org/wiki/Humpback_whale), citing Jefferson and others (2015).
- Whales measured from drones in one study averaged 11.1 m - [Gough and others 2019, J Exp Biol](https://repository.library.noaa.gov/view/noaa/52303/noaa_52303_DS1.pdf).
- For a mother, calf and escort, 14 m, 6 m and 13 m would be fair (estimate).

### Girth along the body

- Length divided by greatest diameter was 4.1 to 5.7 across the humpbacks measured by drone - [Gough and others 2019](https://repository.library.noaa.gov/view/noaa/52303/noaa_52303_DS1.pdf). So the thickest part is 17 to 24% of BL.
- Girth is greatest just in front of the dorsal fin in cetaceans generally - [2020 review of body condition](https://pmc.ncbi.nlm.nih.gov/articles/PMC7319165/). I've put a humpback's deepest point further forward because of the throat, which is my judgement.
- I found no published table of width or height at points along a humpback that I could read. Drone studies measure it every 5% of BL but show it only in graphs. The table below is an **estimate** that fits the sourced ratio.

| Distance from nose | Width, % BL | Height, % BL | What's there |
| --- | --- | --- | --- |
| 5% | 9 | 5 | Flat, broad upper jaw over a deeper lower jaw |
| 15% | 15 | 13 | Head, throat starting to bulge below |
| 25% | 19 | 20 | Corner of mouth, eye, deep throat |
| 35% | 21 | 23 | Thickest, at the flippers |
| 45% | 20 | 22 | Belly |
| 55% | 17 | 19 | Throat grooves end near the navel |
| 65% | 13 | 16 | Dorsal fin on its low hump |
| 75% | 8 | 12 | Narrowing |
| 85% | 3.5 | 8 | Tail stock, much taller than it is wide |
| 95% | 2.5 | 4 | Where the flukes join |

The deep throat should hang **below** the line of the body. Put about 60% of the height under the centre line from 15% to 45% BL, and less above it (estimate). Seen from above, the upper jaw is a narrow, flat, rounded shape and the lower jaws bow out wider than it.

### Fins and tail

- **Flippers** - About a third of BL ([NOAA PMEL](https://www.pmel.noaa.gov/acoustics/whales/whale-biology-hump.html)). The [Alaska Department of Fish and Game](https://adfg.alaska.gov/static/education/wns/humpback_whale.pdf) says 25 to 30%, so sources disagree a little. Use 30%. On a 14 m whale that's about 4.3 m.
- **Flipper shape** - Long, narrow and wing-like, with rounded knobs along the front edge ([Wikipedia](https://en.wikipedia.org/wiki/Humpback_whale)). There are usually about 9 to 11 knobs, and the first and fourth from the shoulder are the biggest (search summary of work including [Fish and Battle 1995](https://www.researchgate.net/publication/15547901_Hydrodynamic_design_of_the_humpback_flipper) - I didn't read the paper). Width about a quarter of the flipper's length (estimate).
- **Flipper position** - Root low on the side at about 30 to 35% BL (estimate).
- **Flukes** - Up to 18 ft (5.5 m) across, with a jagged trailing edge and pointed tips ([NOAA Fisheries](https://www.fisheries.noaa.gov/species/humpback-whale)). That's about 30 to 33% of BL (my sum from NOAA's two maximum figures). There's a clear notch in the middle.
- **Dorsal fin** - Small, a little over two thirds of the way back, often on a low hump. It varies from hardly there to quite long and hooked ([Texas Tech, Mammals of Texas](https://www.depts.ttu.edu/nsrl/mammals-of-texas-online-edition/Accounts_Cetacea/Megaptera_novaeangliae.php), [Wikipedia](https://en.wikipedia.org/wiki/Humpback_whale)). Height 2 to 3% of BL (estimate).

### Head, throat, eyes and markings

- **Head knobs** - Rounded bumps over the upper jaw, chin and lower jaws, each with a single hair. Number and position differ from whale to whale ([Texas Tech](https://www.depts.ttu.edu/nsrl/mammals-of-texas-online-edition/Accounts_Cetacea/Megaptera_novaeangliae.php)). For a model, a line down the middle of the upper jaw, a row along each side of it and a row along each lower jaw, roughly 30 to 50 in all, each 5 to 10 cm high (estimate).
- **Throat grooves** - About 14 to 35, running from the chin to the navel ([Wikipedia](https://en.wikipedia.org/wiki/Humpback_whale)). Other accounts give slightly different counts.
- **Eyes** - Small, about the size of a grapefruit, just above and behind the corner of the mouth, about a quarter of the way back and low on the head (estimate - I found no source for position).
- **Colour** - Mostly black or very dark grey above. The belly ranges from black to white. Southern Hemisphere whales tend to have more white, on flanks and belly too ([NOAA Fisheries](https://www.fisheries.noaa.gov/species/humpback-whale)). Flippers can be all white, or white mainly underneath (same source says it varies). The underside of the flukes has each whale's own black and white pattern.
- **Scars** - Pale round rings where barnacles have dropped off, and pale scratches, especially on flukes and flippers (estimate from general knowledge).

### Barnacles

- The humpback's own barnacle is the acorn barnacle *Coronula diadema*, with stalked (goose) barnacles often growing on top of it ([Walla Walla University](https://inverts.wallawalla.edu/Arthropoda/Crustacea/Maxillopoda/Cirripedia/Conchoderma_auritum.html)).
- They settle on the head, flippers, flukes, throat grooves and genital slit ([Wikipedia, Coronula diadema](https://en.wikipedia.org/wiki/Coronula_diadema)).
- Each is up to about 6 cm tall and 8.5 cm across (same page and [Walla Walla](https://inverts.wallawalla.edu/Arthropoda/Crustacea/Maxillopoda/Cirripedia/Coronula_diadema.html)).
- A humpback can carry hundreds of kilos of them. The often-quoted "up to 450 kg" goes back to whaling records ([Journal of Crustacean Biology article](https://academic.oup.com/jcb/article-abstract/40/6/808/5910981), seen only as a search summary).
- I found no reliable count. For a model (estimate), paint or bump **crusty off-white clusters** of 5 to 30 on the chin and tip of the lower jaw, a few on the head knobs, a line along the flippers' front edge and the flukes' tips, and leave the back and flanks almost bare. At game distance, clusters 0.2 to 0.5 m across read better than single barnacles.

### Other whales (only if one is added)

- **Right whales** have pale rough patches on the head that look like barnacles but are callosities, thickened skin covered in whale lice. Barnacles on them are rare ([Institute of Cetacean Research paper](https://www.icrwhale.org/pdf/SC037129-153.pdf), [Callosity](https://en.wikipedia.org/wiki/Callosity)).
- **Grey whales** are heavily crusted with their own barnacles and lice ([Journey North](https://journeynorth.org/tm/gwhale/Hitchhikers.html)).
- **Blue, fin, sperm and minke whales and dolphins** don't usually have visible acorn barnacles. I didn't find a good source saying this outright, so it's from general knowledge.

### Swimming

- Humpbacks beat their flukes about 0.25 times a second when travelling, one beat every 4 seconds, at about 2 m/s. On the one whale where swing was measured it was 2.6 m peak to peak at 0.25 Hz and 2.6 m/s - [Gough and others 2019](https://repository.library.noaa.gov/view/noaa/52303/noaa_52303_DS1.pdf). The usual figure for swing is about a fifth of BL (same paper, citing Bainbridge 1958 and Rohr and Fish 2004).
- In feeding lunges they can reach about 0.5 Hz ([tag study, J Exp Biol](https://doi.org/10.1242/jeb.071092), seen only as a search summary).
- The stroke is **up and down**. The front half stays nearly still, and the bend grows through the back third to the flukes. The flukes tilt as they go, lagging the tail stock by about a quarter of a beat (estimate).
- The flippers move slowly, mostly to steer. A calf beats faster, about 0.4 Hz (estimate).
- 0.25 Hz is 120 frames a beat at 30 frames a second, so there's no risk of jerkiness.

### Proportions to use

| Part | Value |
| --- | --- |
| Length | 14 m adult, 6 m calf |
| Greatest height / width | 23% / 21% of BL, at 35% back |
| Flipper length | 30% of BL, root at 32% back |
| Fluke span | 32% of BL |
| Dorsal fin | starts at 65% back, 2.5% of BL high |
| Eye | 26% back, above the corner of the mouth |
| Mouth line | runs back to about 27%, curving down |
| Throat grooves | chin to 55% back, about 20 of them |
| Tail swing | 20% of BL peak to peak, 0.25 Hz |

### What's wrong with the present `whale()`

- **No bulging throat** - The body is the same above and below (1.45 m each way at its deepest). This is the biggest miss.
- **Flippers short** - About 2.9 m on a 12 m body, 24%. Make them about 3.6 m, with a knobbly front edge.
- **No barnacles**, scars or white patches.
- **Too few knobs** - Four a side, low on the jaw, and none on top of the head.
- **Eye and mouth too far forward** - The eye is at 15% back and the lip line stops at 17%.
- **Head too round** - The front should be flatter on top.
- **Small for an adult** - 12 m. 14 m is closer, and the danger-free nudge spheres in `encounters.js` would need to grow with it.
- **Tail swing small** - About 1.2 m peak to peak (10% of BL), against about 20%.
- **Already right** - Stroke rate (1.35 radians a second is 0.21 Hz), fluke span (34%), dorsal fin position and groove length.

## Great white shark

Phase 3i.1 asks for a bulkier one.

### Size and bulk

- Up to about 6 m, possibly 6.4 m. Newborns 1.1 to 1.65 m. Females mature at about 4.5 to 5 m - [Florida Museum](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/white-shark/). A 4.5 to 5 m adult suits the game.
- A large preserved female (583 cm) had a girth of 355 cm, **61% of length**, with the first dorsal starting at about 38% back and measuring 11% of length - [De Maddalena and others, on the Lausanne specimen](https://www.researchgate.net/publication/277713896_On_the_great_white_shark_Carcharodon_carcharias_Linnaeus_1758_preserved_in_the_Museum_of_Zoology_in_Lausanne) (read as a search summary, and it doesn't say where girth was measured).
- A 61% girth is an average thickness of about 19% of length. Heavy, well-fed adults are clearly thicker than that. A girth of 65 to 70% is what I'd model for "bulky" (estimate).
- I found no source for width and height at points along the body. The table is an **estimate**.

| Distance from nose | Width, % length | Height, % length | What's there |
| --- | --- | --- | --- |
| 3% | 6 | 5 | Blunt cone of a snout |
| 10% | 13 | 12 | Eye and front of mouth |
| 20% | 19 | 19 | Gills |
| 30% | 22 | 23 | Thickest, from here to the first dorsal |
| 40% | 22 | 23 | First dorsal |
| 50% | 19 | 21 | Belly |
| 60% | 14 | 16 | Narrowing |
| 70% | 9 | 10 | Second dorsal and anal fins |
| 80% | 5 | 3.5 | Tail stock, wider than tall, with a side keel |
| 85% | 3.5 | 3 | Root of the tail fin |

### Fins and tail

Apart from the dorsal length above, these sizes are **estimates**.

| Fin | Size, % length | Shape and place |
| --- | --- | --- |
| First dorsal | base 11, height 9 to 10 | Large upright triangle, starting about 36% back, over the rear edge of the pectorals |
| Pectorals | 19 to 20 long | Broad sickle, root at about 27% back, low on the side |
| Second dorsal and anal | about 2 | Tiny, about 70 to 75% back |
| Tail, upper lobe | 21 | Crescent |
| Tail, lower lobe | 17 | Nearly as big as the upper |

The crescent tail, the single keel on each side of the tail stock and the tiny rear fins are from the [Florida Museum](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/white-shark/).

### Markings

All from the [Florida Museum](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/white-shark/) unless marked.

- Greyish-black above, pale to white below, with a **sharp, uneven line** between them.
- A short conical snout and long gill slits.
- Usually a black oval blotch where the pectoral fin joins the body, and sometimes small dark spots behind the gills.
- Dark tips under the pectoral fins, a black eye, and scratches around the snout (estimate from general knowledge).
- Barnacles don't apply.

### Swimming

- It holds the front of the body stiff and moves mostly the tail. Great whites are in the same family as makos, whose movement is concentrated at the tail ([Donley and others 2004, Nature](https://www.nature.com/articles/nature02435)).
- Cruising: about 0.3 to 0.5 beats a second for a 4.5 m shark (estimate - I found no cruising figure for white sharks).
- Darting: 1 to 2.5 a second in hunts and breaches, and 3.3 in one recorded attack on a seal ([white shark tag studies](https://researchnow.flinders.edu.au/en/publications/hunting-behaviour-of-white-sharks-recorded-by-animal-borne-accele/), seen only as search summaries).
- Tail swing about 15 to 18% of length peak to peak (estimate). Sharks in one study ranged from 6 to 21% ([Webb and Keyes 1982](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1982/804/webb.pdf)).

### What's wrong with the present `whiteShark()`

The model is about 4.8 m.

- **The body isn't far off the museum figure** - Its greatest girth works out at about 63% of length. To look bulky, take it to about 68% and keep it thick from 25% to 45% back.
- **The fins are too big, which makes the body look slim.** This is the main finding.
  - First dorsal: base 1.02 m (21%) and about 17% standing clear of the back. Real is about 11% and 9 to 10%.
  - Pectorals: about 1.6 m root to tip (34%). Real is about 20%.
  - Tail lobes: 25% and 22%. Trim to about 21% and 17%.
- **Snout too sharp and narrow** - At 5% back it's about 6% wide. Make it about 9%.
- **Tail stock** - Make it flatter and wider, with a keel.
- **Missing** the black blotch at the pectoral root.
- **Danger spheres** in `encounters.js` will need to grow with the body.
- **Stroke** - 4.2 radians a second is 0.67 Hz, fine for a shark coming past with purpose. Swing is about 10% of length, a little small.

## Tiger shark

### Size and shape

- Adults are commonly 3.25 to 4.25 m, and the biggest exceed 5.5 m - [Florida Museum](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/tiger-shark/).
- The front is stout and it gets slender behind the belly. The head is broad with a very blunt snout and large eyes (same page, and [Shark Research Institute](https://www.sharks.org/tiger-shark-galeocerdo-cuvier)).
- I found no girth figures. Estimate, for width / height as % of length: snout tip 12 / 5, 10% back 16 / 11, 25% 17 / 17, 40% 15 / 17, 55% 11 / 13, 70% 6 / 8, 80% 3.5 / 4.

### Fins and tail

- First dorsal broad, starting behind the pectoral base. Second dorsal much smaller. A ridge runs along the back between them. A low keel on each side of the tail stock. The upper tail lobe is long and thin with a notch near the tip - [Florida Museum](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/tiger-shark/).
- Sizes (estimate): first dorsal height 8%, pectoral 17%, upper tail lobe 28%, lower 12%.

### Markings

- Dark grey or nearly black above (often seen as olive or blue-grey), pale white below.
- Young ones have blotches that join into stripes. **The bars fade as the shark grows**, so a big adult shows them only faintly - [Florida Museum](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/tiger-shark/). For the game, keep them clear, because they're how a child tells the two apart.

### Swimming

- Tagged tiger sharks in Hawaii cruised at 0.5 to 0.9 m/s, beating almost all the time - [a tag study, I believe Nakamura and others 2011](https://www.int-res.com/abstracts/meps/v424/p237-246/) (search summary).
- Beat rate about 0.3 a second cruising, 1 to 1.5 darting (estimate).
- It bends more of the body than a white shark does, so the wave shows from about half way back (estimate).

### What's wrong with the present `tigerShark()`

It's about 5.1 m. Its proportions are close to the estimates above. The first dorsal base (0.8 m, 16%) could shrink to about 11%. The notch in the upper tail lobe and the ridge along the back are missing, though neither matters at game distance.

## Telling a great white from a tiger shark

| | Great white | Tiger shark |
| --- | --- | --- |
| Far off | Thick torpedo, tall triangle fin, tail like a half moon with near-equal halves | Slimmer behind, long trailing top to the tail |
| Head from above | Cone, pointed | Wide and square |
| Colour | Grey above, hard white line | Dull olive-grey, soft edge |
| Near | Plain sides, black blotch behind the fin | Dark upright bars, big eye |
| Movement | Stiff, only the tail swings | Looser, lazier, more of the body swings |

## Reef shark

Phase 3i says "maybe". I'd suggest the **blacktip reef shark**, because its black fin tips make it easy to tell from the two dangerous ones.

- Usually under 1.6 m, at most 1.8 m. Newborns 33 to 59 cm. Slender, with a short rounded snout and oval eyes - [Florida Museum](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/blacktip-reef-shark/).
- Brown-tan above, white below. **Every fin has a black tip** with a pale patch beneath it, and a pale band runs along each side (same page). No interdorsal ridge, and a fairly large second dorsal.
- Proportions (estimate, % length): greatest width 13 and height 16 at 33% back, first dorsal height 10, pectoral 18, upper tail lobe 26, lower 12.
- Measured swimming, for sharks about 1 m long: **1.13 beats a second**, speed 0.8 lengths a second, tail swing **18% of length** - [Webb and Keyes 1982](https://spo.nmfs.noaa.gov/sites/default/files/pdf-content/1982/804/webb.pdf), Table 1. At slower speeds they swing wider rather than faster. The wave grows fastest between 50 and 70% back, and the least movement is about 20% back.
- There's no model in the game yet.

## Dolphins

Phase 3i.3. The present model is a generic blue-grey dolphin, closest to a **bottlenose**. The other good choice is the **common dolphin**, which has bolder markings and really does travel in big fast groups.

### Size and shape

| | Bottlenose | Short-beaked common |
| --- | --- | --- |
| Length | 2 to 4 m, usually 2.2 to 2.7 ([SeaWorld](https://seaworld.org/animals/all-about/bottlenose-dolphin/characteristics/), [NOAA](https://www.fisheries.noaa.gov/species/common-bottlenose-dolphin)) | 1.8 to 2.4 m ([NOAA](https://www.fisheries.noaa.gov/species/short-beaked-common-dolphin)) |
| Snout | Short, thick beak (NOAA) | Longer, slim beak (NOAA) |
| Dorsal fin | Curved back, mid-body (SeaWorld) | Tall, more triangular, mid-body (NOAA) |
| Colour | Grey back, fading to a pale grey or white belly (NOAA, SeaWorld) | Dark cape dipping to a V under the fin, **tan-yellow patch** in front, pale grey behind, dark stripe from jaw to flipper, dark eye patch (NOAA) |

- A newborn is about 1 m and darker (estimate).
- Flippers 30 to 50 cm, flukes about 60 cm tip to tip on a bottlenose (SeaWorld). That's about 16% and 24% of length. The same page also says flukes are about 20%.
- Eyes sit on the sides, near the corners of the mouth. One blowhole on top of the head (SeaWorld).
- No barnacles to model. Older bottlenoses often have pale tooth scratches and nicks in the dorsal fin (general knowledge).
- I found no girth profile. Estimate, width / height as % of length: beak 4 / 3, forehead 13 / 14, 25% back 17 / 19, 40% 18 / 21 (thickest), 60% 13 / 17, 75% 7 / 11, 85% 3 / 7, 92% 2.5 / 3.

### Swimming

- The flukes beat **up and down**. Swing is 15 to 25% of length peak to peak, mostly about 20%, in steady swimming, and stays about the same as speed rises, while the beat quickens ([Fish's cetacean studies](https://rcremote.wcupa.edu/sciences-mathematics/biology/fFish/documents/1998JEBCompOdontocete.pdf), seen as a search summary).
- Efficient swimmers keep beats a second x swing / speed (the Strouhal number) at about 0.2 to 0.3 ([Rohr and Fish 2004](https://cob.silverchair.com/jeb/article/207/10/1633/14703/Strouhal-numbers-and-optimization-of-swimming-by), search summary).
- So for a 2.5 m dolphin with a 0.5 m swing, **beats a second is about half its speed in m/s** (my sum). That's about 1.5 to 2 alongside the turtle and 4 to 5 while racing in at 9 to 10 m/s. Capping it near 3.5 would still look right and reads better at 30 frames a second (estimate).
- The head and front stay fairly steady. The bend is mostly in the rear third, and the flukes pitch as they go (estimate).

### Proportions to use

Length 2.5 m (calf 1.3 m), greatest height 21% at 40% back, dorsal fin 10% high at mid-body, flipper 16%, fluke span 23%, eye 17% back, blowhole 17% back, tail swing 20% peak to peak.

### What's wrong with the present `dolphin()`

It's close: 2.47 m, 20% deep, with a good dorsal fin and flipper.

- Flukes a little wide (0.76 m, 31%). About 0.58 m is nearer.
- Tail swing is about 0.3 m peak to peak (12%). Real is about 0.5 m.
- One fixed beat (1.1 a second). It should follow speed, which matters now the pod arrives fast.
- For a pod, vary the size between 0.9 and 1.05 and add the calf.

## Small reef fish

Phase 3i. Three kinds that look different and swim differently. No reef fish should be gold, so avoid yellow tails.

| | Blue-green chromis | Hardyhead silverside | Blue fusilier |
| --- | --- | --- | --- |
| Use | Clouds hovering over coral | The wriggling schools ahead, and the swim-alongs | Fast darting schools |
| Real size | Up to 10 cm | Up to 25 cm, often much smaller | Up to 40 cm, young ones smaller |
| Game size | 6 to 8 cm | 8 to 12 cm | 15 to 20 cm |
| Body depth, % of length | About 40 | About 17 | About 25 (estimate) |
| Body width, % of length | About 14 (estimate) | About 10 (estimate) | About 13 (estimate) |
| Tail | Forked | Forked (estimate) | Forked |
| Colour | Shimmering blue-green, paler below | Greenish-grey back, **broad silver side stripe** with a bright blue line along its top | Bright blue above, silvery white below |
| Source | [Fishes of Australia](https://fishesofaustralia.net.au/Home/species/329), [FishBase](https://www.fishbase.se/summary/Chromis_viridis.html) | [Fishes of Australia](https://fishesofaustralia.net.au/home/species/4630) | [Fishes of Australia](https://fishesofaustralia.net.au/home/species/1233) |

- The depth figures for chromis and hardyhead are converted by me from published ratios against "standard length" (length without the tail fin): 2.0 to 2.1 for chromis and 4.1 to 5.6 for hardyhead.
- A real blue fusilier has a brilliant yellow tail and rear back. Leave that off, or it will read as a fish to catch.
- Shape them simply: greatest depth about 35% back, a tail stock about a quarter of the greatest depth, a tail fin about 20% of length long and 25% tall, a large eye about 8% of length near the nose (all estimates). The hardyhead does have a notably large eye.

### How they swim

- **Silversides and fusiliers** wriggle the back half of the body and the tail, side to side.
- **Chromis mostly row with their side fins** and keep the body fairly still until they need speed. Damselfish belong to the fin-rowing group studied in [Fulton 2007, Coral Reefs](https://link.springer.com/article/10.1007/s00338-007-0195-0) (I couldn't open the paper, so this is from general knowledge). So give chromis fluttering pectorals and a gentle tail, with short bursts of wriggle when they dart.

### How fast they wriggle

Across many swimmers ([Sánchez-Rodríguez and others 2023, Nature Communications](https://pmc.ncbi.nlm.nih.gov/articles/PMC10492801/)):

- Tail swing is about 20% of length (peak to peak).
- Speed is about 0.7 x length x beats a second.
- Small fish can beat at anything from about 2 to 20 times a second. The top of that is for short bursts.

So, for one fish (my sums from that formula):

| Length | Cruising at 2 lengths a second | Fast, 5 lengths a second | Flat-out burst, about 20 Hz |
| --- | --- | --- | --- |
| 8 cm | 0.16 m/s at 3 Hz | 0.4 m/s at 7 Hz | 1.1 m/s |
| 12 cm | 0.24 m/s at 3 Hz | 0.6 m/s at 7 Hz | 1.7 m/s |
| 20 cm | 0.4 m/s at 3 Hz | 1 m/s at 7 Hz | 2.8 m/s |

- At the same speed in metres, a shorter fish beats faster.
- **No small fish could really keep up with the game's turtle** at 3.4 m/s or more. The swim-along fish have to cheat on distance, so choose their beat by how it looks, not by the sum.

### Looking right at 30 and 60 frames a second

- At 30 frames a second, a wriggle above 15 Hz can't be shown at all. It looks slow or even backwards. At 10 Hz there are only 3 frames a beat, which flickers.
- Suggested (my judgement, check by eye): 3 to 4 Hz hovering or cruising, 6 Hz for the hurried swim-along and ahead schools, 8 Hz at most in a short dart. At 60 frames a second the same numbers look smooth, so there's no need for separate settings.
- Work the beat out from time, not from frames, and start each fish at a random point in the beat.

### The wave along the body

- Sideways movement of almost nothing at the head, smallest about 20 to 30% back, then growing to 10% of length each way at the tail tip.
- About one wave along the body, travelling from head to tail.
- As a starting point: `x += 0.10*L * smoothstep(0.2,1.0,s) * sin(beat - 6.0*s)`, where `s` runs from 0 at the nose to 1 at the tail (my suggestion).

## Crabs

Phase 3i wants one or two. A **coral guard crab** (*Trapezia*) is about 1.5 to 5 cm across with a smooth shell, purple to brown with orange-red spots, and lives among coral branches, holding its claws up when approached - [WA Museum](https://museum.wa.gov.au/explore/blogs/museummarine/creature-feature-coral-crabs), [Wikipedia](https://en.wikipedia.org/wiki/Trapezia_rufopunctata). At that size nobody would see it, so draw a generic reef crab about 15 cm across (estimate): shell wider than long, four pairs of walking legs, two claws, eyes on short stalks, moving sideways in short scuttles with pauses.

## Jellyfish and divers

None of these four phases changes the jellyfish's body, only how often it comes, so I haven't researched it. Divers are Phase 3i.2's own work and aren't covered.

## What I couldn't find

- Width and height at points along the body, for humpbacks, both big sharks and dolphins. All four tables are estimates, anchored where possible on one sourced girth or length-to-thickness figure.
- Humpback eye position and barnacle count.
- Cruising tail beat rates for white and tiger sharks, and how far either tail swings.
- Fin sizes for the white and tiger shark as a share of length, apart from the white shark's first dorsal length.
- Tail beat measurements for any of the three small fish.
- Several papers refused the fetch or needed a login, so where I say "search summary" I haven't read the original. Check those before quoting a figure to a player.
