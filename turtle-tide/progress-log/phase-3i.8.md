# Phase 3i.8. A wall of jellyfish

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#a-wall-of-jellyfish-and-the-dolphins-2026-12-23) · [Progress log](#progress-log)

## Plan

**Goal** - A huge crowd of drifting jellyfish to weave through. Some are food, and some sting.

**Opus 5.6 · high** · Work solo. It changes what ends a dive.

**What the player asked for** (2026-12-23)

- A wall of jellyfish. Some are dangerous, and this type of turtle eats the others.
- Words that explain this, and say to swim with care.

**Choices made by the coordinator** (the player can change them)

- **Two kinds that nobody could mix up** - The stinging ones are the glowing ones already in the game. The tasty ones are smaller, pale and round, with short tentacles and no glow. They differ in shape and movement too, because colour alone isn't enough for everyone.
- **The words** - Something short as the wall comes into view, such as "Eat the pale ones. The glowing ones sting!", said again in the first few walls. It must fit on a small phone, and stay up long enough to read.
- **Eating one** - It gives a little energy, less than a gold fish does. Whether it adds to the score is for the player to decide. Start with energy only.
- **Always a way through** - There are gaps wide enough for a thumb on a phone, a way round each side, and clear water above, so nobody is trapped or kept from air. The tasty ones float near the gaps, and never right beside a stinging one.
- **A fair warning** - The usual danger warning and music only come for a stinging one that's close, or they'd never stop. A sting ends the dive, as now.
- **Not often** - Once in some dives, never in a player's first one, and only out in open water.

**To settle first**

**Settled on 2026-12-24.** The sources are in [the notes below](#which-animals-they-are).

- **What our turtle eats** - NOAA's pages on the green turtle and the olive ridley don't list jellyfish as food. The Natural History Museum's page says that some turtles eat them, and names the leatherback. Find a good source for the kind of turtle ours is before any words say that it eats them.
- **Which jellyfish** - The research calls the game's stinging jellyfish a moon jellyfish, which has a mild sting. A moon jellyfish suits the tasty kind better, so the stinging one needs another name in Phase 3k.

## Phase 3i.8 tasks

- [x] Settle the two questions above, and note the sources.
- [x] Build the tasty jellyfish. Compare the two kinds side by side, near and far, at both phone sizes and in grey.
- [x] Build the wall, with gaps and a way round. Test with simulated players that there's always a safe way through and up to air.
- [x] Add the words, and test them with a screen reader's text and reduced motion.
- [x] Add eating, with its own small sound made in code.
- [x] Test the warning, the music and the sting among many jellyfish.
- [x] Compare frame times with the build before.
- [x] Add `?try=wall`.
- [ ] Player review.

**Pass when** a child can say which ones to eat after one try, and nobody feels that a sting was unfair.

## Waiting for the player

Open the game's page with `?try=wall` at the end, tap Play and swim straight ahead. The wall comes out of the haze after about 3 seconds, and the turtle is among the jellyfish about 10 seconds later. Another wall comes a few seconds after the first has gone.

- **Which ones to eat** - Ask a child which are food and which sting, after one try. Can they tell from the words, and still tell when they're in a hurry?
- **Weaving through** - Swim through and eat some pale ones. Is it fun, and is there enough room for a thumb on a phone?
- **Getting stung** - Touch a purple one. Does it feel fair, and is the warning early enough?
- **Going up for air** - Swim up from the middle. The purple ones above should move aside.
- **The sound of eating one** - Nobody has heard it yet. Is it nice, and different enough from the buzz?
- **The words** - The plan said "The glowing ones sting!" Far off, the pale ones are the brightest thing on the screen, so a child could take those for the glowing ones. It says "The purple ones sting!" now. Is that better?
- **The score** - Eating one gives energy only. Should it count for something else too?
- **How it runs** - Only a computer was tested. Is it still smooth on the phone, in the middle of the wall?
- **How often** - About 1 in 5 dives of 5 minutes has one. Is that right?

## Progress log

### 2026-12-24 - Built, and ready for the player

Uncommitted, on codex/turtle-tide after cc48eb3. All 740 tests pass.

- `jelly-wall.js` has every value and rule: when a wall comes, how it's laid out, what stings and what can be eaten.
- `moon-jelly.js` has the shape of the pale one, and `creatures.js` draws the crowd.
- `tests/jelly-wall.test.mjs` has the layout and the simulated players, and `tests/main.test.mjs` has the game around it.

#### Which animals they are

- **The turtle is an olive ridley**, as [the plan](../PLAN.md) says. The [US Fish and Wildlife Service](https://www.fws.gov/species/olive-ridley-sea-turtle-lepidochelys-olivacea) lists jellyfish among its foods, with crabs, shrimp, rock lobsters and tunicates. [NOAA's page](https://www.fisheries.noaa.gov/species/olive-ridley-turtle) doesn't list them, so they're one food among many and not its main one.
- **The pale one is a moon jellyfish**, Aurelia aurita. It's a clear, flat saucer with a short fringe and four rings, about 25 cm across ([MarLIN](https://www.marlin.ac.uk/species/detail/2089), [Monterey Bay Aquarium](https://www.montereybayaquarium.org/animals/animals-a-to-z/moon-jelly)).
- **The purple one is closest to a mauve stinger**, Pelagia noctiluca. It has a purple bell, four frilled arms and long tentacles, a painful sting, and it glows at night when it's disturbed ([MarLIN](https://www.marlin.ac.uk/species/detail/2106), [The Wildlife Trusts](https://www.wildlifetrusts.org/wildlife-explorer/marine/jellyfish/mauve-stinger)). Ours is far bigger than the real one, which is up to 10 cm, and has 16 tentacles where the real one has 8.
- **Not found** - No study of an olive ridley eating a moon jellyfish in particular. A search summary of a Shedd Aquarium page says that all sea turtles eat them, but the page itself wouldn't open. Another summary, of a Duke University page, says olive ridleys eat mauve stingers too. So a fact box shouldn't say that turtles leave the purple ones alone.

#### Telling them apart

- **Shape** - The purple one has a tall bell and tentacles 3 m long. The pale one is a flat saucer with a short fringe.
- **Size** - The pale one is about half as wide, and far shorter.
- **Movement** - The purple one pulses and hops upwards. The pale one is slower, tilts and wanders.
- **In grey** - The purple one is darker than the water, and the pale one is lighter. Compared at 7, 15 and 30 m, at both phone sizes.
- **Far off** - Both get lighter with distance, or the water would make them the same dark outline. Past about 40 m only the shape tells them apart.

#### The wall

- About 72 purple ones and 85 pale ones, in 8 columns 10 m apart with an open lane between each two. The lanes bend a little, go all the way through, and are open to the surface.
- No purple one comes nearer to the surface than about 3.5 m, so there's clear water above. There's a way round each side.
- No pale one starts within 4.2 m of a purple one.
- **Going up** - The purple ones move aside for a turtle that's climbing. One that's climbing while short of oxygen can't be stung at all.
- **On a slower phone** a third are left out, and the rest are in the same places.
- **Leaving** - It goes once the turtle is well past it or out of sight of it. A turtle that stays for 75 seconds sees them swim off and down into the haze.

#### Simulated players

200 of each swam at a wall.

| Player | Stung |
| --- | --- |
| Careful | 0% |
| Only dives, or only climbs | 0% |
| Wanders about | 4% |
| Careful, chasing pale ones | 5% |
| Needs air in the middle | 5 to 6%, all before the climb began |
| Climbs in the middle with plenty of air | 5%, and 1 of the 200 while climbing |
| Slow and clumsy | 17% |
| Ignores the wall | 18% |
| Slow and clumsy, chasing pale ones | 21% |

One that swims straight into a purple one is warned at least 1.8 seconds before. One that turns quickly after a pale one can have as little as 0.3 seconds.

#### The warning, words and eating

- **The warning** - The triangle and music only come for a purple one within 2.6 m, or one the turtle is about to touch in the next 2.6 seconds. A careful player hears them for about a tenth of the way through, and one who chases pale ones for about a fifth.
- **The words** - "Eat the pale ones. The purple ones sting!" They show for about 8 seconds, in the first 3 walls only. They fit at 320 x 568, 390 x 844 and 844 x 390, and never overlapped the triangle, the notice or the turtle's speech. They're in the same place as the other lessons, which a screen reader reads.
- **Eating one** - It gives 2 energy, and a gold fish gives 5. The value is `snack` in `energy.js`. It doesn't add to the score or count towards the fish lesson. A tired turtle perks up, as it does for a fish.
- **Its sound** - Two soft notes that rise, about 0.2 seconds in all, made in code. It peaks at 0.17, and a gold fish at 0.40. It has almost nothing above 1,200 Hz. Nobody has listened to it, only measured it.
- **A sting** ends the dive with its own words: "The purple ones sting, so your turtle swam off for a rest. Next time, only touch the pale ones."

#### How often it comes

45% of dives plan one, after 50 to 150 seconds, and never a player's first. It needs deep, open water and nothing else about, so fewer happen. Other animals wait at most 7 seconds for it.

In 480 pretend dives of 5 minutes, 106 had a wall. This is how many animals came in all, before and after:

| | Before | After |
| --- | --- | --- |
| Sharks | 710 | 671 |
| Single jellyfish | 934 | 891 |
| Humpbacks close by | 868 | 845 |
| Sunfish | 153 | 142 |
| Submarines | 92 | 90 |

They're 2 to 7% rarer. For the sharks and single jellyfish that's a little more than chance alone gives. In one of the 480 a grey nurse shark was within 26 m of a wall for 15 seconds.

#### Speed

Measured on a computer with the wall shown and hidden in turns.

| | Draw calls | Triangles | Frame |
| --- | --- | --- | --- |
| Upright, high quality | 40 to 42 | 408k to 607k | 12.0 to 12.4 ms |
| Sideways, high quality | 41 to 42 | 406k to 612k | 10.7 to 12.3 ms |
| Upright, low quality | 40 to 42 | 406k to 537k | 9.0 to 9.8 ms |

#### Not checked

- A real phone, a real screen reader, and how anything sounds.

### 2026-12-24 - Review

- **Chasing pale ones was too risky** - Some floated 3.4 m from a purple one. They start at least 4.2 m away, and nearer to the middle of the lanes. That leaves about 85 pale ones where there were 93.
- **The effect** - 700 simulated players each swam at the old layout and the new one. They went straight for pale ones and only turned away 0.9 seconds after the warning. 3.1% were stung before and 1.3% after. Those stung with less than a second of warning went from 14 to 6. They ate 6.8 pale ones each, and 7.5 before.
- **Quick players** - Those who turned away after 0.4 seconds were stung about as rarely as before, 2 in 700 against 3. The shortest warning is still about 0.3 seconds.
- **The tables above** are from the old layout. These players are simpler than the ones there, so the two sets of numbers can't be compared.
- **Moving aside** - No test noticed when the purple ones stopped moving aside for a climbing turtle. There's a test for that.
- **Taking turns** - `main.js` checks that no other animal is about in one place, `nobody()`. When each animal comes hasn't changed. The wall, the pod and the dangerous animals keep their own lists, because each leaves something out on purpose.
- **Tests** - All 741 pass, and the game starts and runs in a browser without errors. The new layout hasn't been looked at in play.

### 2026-12-24 - Easier to eat

The player asked for the pale ones to be drawn in when the turtle is close, as the gold fish are, so they're easier to catch. They already were, but only from 1.4 m, the same as a fish. It's 2.5 m now (`reach` in `jelly-wall.js`), and one takes .42 seconds to reach the mouth, slowly at first.

In 240 simulated swims of each kind:

| | Eaten in each wall, before | Now | Stung, before | Now |
|---|---|---|---|---|
| Swims straight on | 0.5 | 1.2 | 20% | 20% |
| Chases them with a good aim | 5.0 | 6.9 | 0% | 0.8% |
| Chases them with a poor aim | 2.6 | 6.5 | 6.7% | 5.4% |

