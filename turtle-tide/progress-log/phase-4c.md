# Phase 4c. A kelp forest

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#a-kelp-forest-2026-12-23) · [Waves](phase-4a.md) · [Currents](phase-4b.md) · [Progress log](#progress-log)

## Plan

**Goal** - The turtle swims between tall kelp that sways with the sea, somewhere that feels quite different from the reefs.

**Opus 5.6 · high** · Work solo. It comes straight after 4a, because the kelp moves with the same wave.

**What the player asked for** (2026-12-23) - "Idea for another phase: kelp forest that sways with the currents etc".

**Choices made by the coordinator** (the player can change them)

- **Swaying together** - Each plant bends from its base, more towards the top, and the movement passes through the forest from one plant to the next. It follows the shared wave from 4a. When 4b adds currents, the kelp near one leans the way it flows, so a child can see where it goes.
- **Tall** - Plants reach from the sea floor nearly to the surface, and some spread out along it. Sunlight comes down in shafts through the gaps.
- **Room to swim** - There are clear paths between groups of plants. The turtle pushes through the leaves without getting stuck or hurt, and they brush aside as it passes. Reaching the surface for air is always easy, with open water above every path.
- **A place of its own** - It's away from the coral, with rocks on the sea floor and cooler, greener water that changes gradually on the way in. It's on the map and has its own picture there.
- **Its own life** - A few animals that really live in kelp. Pick them after the research.
- **Dangers stay fair** - No shark or jellyfish arrives where the kelp would hide it or its warning.

**Find out first** - What giant kelp looks like and how it moves, from photographs and film, without saving any. Where it grows, which sea turtles are seen near it, and which animals live there. From what the coordinator knows, kelp needs cooler water than coral reefs do, so the two don't really grow side by side. Check that, and decide how the game can be honest about it, perhaps with a line in the "What is this?" box.

## Phase 4c tasks

- [x] Research kelp forests, and record what was learnt with sources.
- [x] Build the kelp, its rocks and its light, and compare them with photographs.
- [x] Make it sway with the shared wave, bend round the turtle, and move less with reduced motion.
- [x] Add its animals, and its place on the map.
- [x] Add a "What is this?" box for the kelp and each new animal, for the player to approve.
- [x] Test that the turtle can always reach air, and never gets stuck.
- [x] Check that catching fish, races, meetings with divers and danger warnings work near it or keep away from it.
- [x] Measure frame times against 4a at both phone sizes. Many moving plants can be slow on a phone.
- [ ] Player review.

**Pass when** the player enjoys swimming through it, and it stays smooth on the Samsung A16.

## Waiting for the player

Add one of these to the end of the game's address, such as `turtle-tide.html?try=kelp`. They save nothing. Try them on your phone if you can.

- **`?try=kelp`, the kelp forest.** It starts just outside, facing in. Follow the gold fish through to the other side, then swim into the leaves on purpose.
  - Does it feel like a different place, and does anything look like a cartoon or the wrong size?
  - Is it smooth on your phone? This matters most, because I could only measure it on a Mac.
- **`?try=otter`, the sea otter.** It's floating on its back just ahead. Wait beside it, then follow it when it dives.
  - Is it fun to meet, and does it look like an otter to you?
- **`?try=garibaldi`, the bright orange fish.** Swim down to the rock ahead, and it comes out to meet you.
  - Is it too easy to mix up with a gold fish?
- **`?try=urchin`, the purple sea urchins.** Swim down and look on the rocks.
- **The words.** Tap "What is this?" beside the kelp and each animal, or open the ocean book. All the words are drafts for you to change.
- **An ordinary dive, with nothing added to the address.** Turn right at the start and keep going for about 75 seconds, past the rocks, until the water turns green.
  - Is that too far for a child to find it?

Three things to decide:

- **Two coral pillars are close to the kelp**, 14 and 16 metres from its edge, though real kelp and coral don't usually grow together. I left them, because taking them away would lose them from the map of anyone who has found them. Should they go?
- **The map only shows the forest once the turtle is over on that side**, as with a sunken ship that's far to one side. From the start it's just past the edge. Should the map stretch to show it?
- **The turtle is a rare visitor there.** The box says so. Are you happy with that?

## Progress log

### 2026-12-24 - Being built

- **Step 1, research - done.** What was found is under "What I learnt" below. Next: a place for the forest, and a plan for how it's drawn.

- **Step 2, the forest itself - done, and still to be tuned.** `kelp.js` has where it is, its paths, rocks and plants, and `kelp-bodies.js` draws them. It's on a rocky bank at x 230, z -108, about 75 seconds from the start on the right. The water turns green near it. The stems bend with the shared wave and brush aside. `?try=kelp` starts there. No animal, race or diver is given room in it, because `roomFor` in `swim.js` refuses it. Next: measure frame times, then the garibaldi, urchins and sea otter, then the map, the book and the boxes.

- **Step 3, the animals - built.** Garibaldis (a new kind in `curious-fish.js`), purple urchins on the rocks, and one sea otter (`otter.js`). All have boxes, book entries with clues and pictures. The kelp has a box, a book entry and a picture on the map. Dangerous animals, races, divers, whales and dolphins don't start while the turtle is in the kelp. The saved dive's version is 3. `tests/kelp.test.mjs` covers all of this without a browser. 

- **Step 4, looking, testing and measuring - done.** Built and waiting for the player.

**Choices made**

- **Where** - The middle is at x 230, z -108. It's the widest clear water within 300 metres of the start. The nearest reef's coral is more than 30 metres from the kelp, and there's deep water all round.
- **Which animals** - A sea otter, garibaldis and purple urchins, because together they tell one true story: otters eat urchins, and urchins eat kelp. All three live in the kelp off California. None can hurt the turtle.
- **What each does** - The otter rests on its back, looks round the turtle, dives for an urchin and eats it at the top. A garibaldi guards its rock, comes out to face the turtle and goes with it for a few metres. The urchins' spines turn slowly.
- **The garibaldi is redder than a real one**, so that it isn't taken for a gold fish.
- **How it sways** - The shared wave has faded out this far from the beach, so the forest uses the same wave without the fading. It only moves the kelp and the resting otter. The turtle, its water and every other animal are as they were.
- **For the currents in 4b** - `forest.lean` in `kelp.js` is how far a current pushes the tops, east and south. It's 0 for now.
- **Dangers** - None starts while the turtle is in the kelp or within 6 metres of it, and none has a way through it. Inside, one that's already about doesn't count as seen, so the turtle has time to see it again after coming out. Races, divers, whales, dolphins and jellyfish walls don't start there either.
- **The saved dive's version is 3**, because the gold fish near the forest changed. A dive that was saved before this isn't offered again. The ocean book, the map and everything else already found are kept.
- **The loading bar** has three more steps, for the three new files.

**Tests** - All 860 passed, in 62 files. `tests/kelp.test.mjs` is new. It swims through from 144 starting points with the real swimming, and the turtle never slows below 1.5 metres a second and always reaches the top. In the browser, a turtle steered by a script swam in and out of the forest for two and a half minutes. It caught 18 gold fish on the first way through, took 4 breaths and never got stuck.

**Frame times** - On a Mac, as the middle value and the slowest twentieth, in milliseconds. The two versions differ by no more than the same version does from one run to the next, about 4.

| Place | 390 x 844 before | 390 x 844 now | 844 x 390 before | 844 x 390 now |
| --- | --- | --- | --- | --- |
| Opening | 17.9 / 21.6 | 18.6 / 23.5 | 11.3 / 16.5 | 14.9 / 19.6 |
| Reef | 11.5 / 16.6 | 13.7 / 17.0 | 10.4 / 16.4 | 13.9 / 18.5 |
| Edge of the forest | 10.6 / 14.4 (open sea) | 11.6 / 16.8 | 10.1 / 15.3 (open sea) | 12.7 / 17.1 |
| Inside, on a path | - | 9.8 / 15.1 | - | 10.3 / 17.0 |
| Through the leaves | - | 9.5 / 13.8 | - | 10.1 / 16.7 |
| On the bottom | - | 11.7 / 16.8 | - | 12.1 / 17.1 |

Measured again in turn at 844 x 390, the opening was 11.3 to 16.3 now and 11.0 to 17.7 before.

**Not checked** - A real phone, and how anything sounds. No sounds were added. A thin dark stem still crosses the view now and then when one is right beside the camera. Meetings with divers, whales and dolphins that begin outside and end up beside the forest weren't tried one by one.

**What I learnt**

- **Kelp and coral** - They don't usually grow side by side. Reef-building corals can't live below 18 °C and mostly grow best at 23 to 29 ([NOAA](https://oceanservice.noaa.gov/facts/coralwaters.html)). Kelp likes cool water ([NOAA](https://oceanservice.noaa.gov/facts/kelp.html)), mostly below 21 °C ([Wikipedia](https://en.wikipedia.org/wiki/Macrocystis_pyrifera)).
- **Turtles near kelp** - Green turtles live beside large patches of giant kelp at La Jolla, in California ([Frontiers in Marine Science, 2021](https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2021.671061/full)). They mostly eat red algae there. An olive ridley lives in warmer water ([NOAA](https://www.fisheries.noaa.gov/species/olive-ridley-turtle)). One was seen near the Channel Islands in 2019, where they're "not generally spotted" ([NOAA](https://sanctuaries.noaa.gov/news/feb20/olive-ridley-turtle-channel-islands-national-marine-sanctuary.html)). I found no report of one inside a kelp forest.
- **Giant kelp** - It's a brown seaweed and not a plant. Many stems grow from one tangled grip on the rock, and each blade has one float at its base. It can grow about 60 cm in a day ([Monterey Bay Aquarium](https://www.montereybayaquarium.org/animals/animals-a-to-z/giant-kelp)).

**Checked by the coordinator, 2026-12-24** - All 860 tests pass. At 390 x 844 with the same seed, the reef took 11.7 and 12.0 ms a frame with the forest and 14.3 and 13.6 ms without it, measured in turn. Both draw 79 calls and 1.16 million triangles, so the forest adds nothing where it can't be seen.

### 2026-12-24 - Code review

- **Fixed: the sea otter could disappear.** A turtle that kept following it as it lay at the top pushed it along, up to 58 metres from the middle of the forest. It isn't drawn past 54. It now dives once it's 12 metres from its resting place (`strays` in `otter.js`), and `tests/kelp.test.mjs` tests that.
- **Animals that start outside and drift in** were tried one by one, with 30 swims near the forest for each. Whales, sharks, whale sharks, sunfish, submarines, divers and crossing dolphins all stayed more than 6 metres from the kelp. The pod that plays with the turtle sometimes swims through the edge of it as it leaves, about 1% of the time it's there. That does no harm, so it's as it was. Races weren't tried this way, only read.
- **Left as it is:** the otter's middle can come within about 80 cm of the turtle's as it swims round, so a flipper may brush its fur.
