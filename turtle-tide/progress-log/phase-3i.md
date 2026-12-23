# Phase 3i. A living reef

[Overview and handoff](../PLAN.md) · [The player's review](review-after-3d.md) · [Progress log](#progress-log)

## Plan

**Goal** - The reef is busy with small, colourful fish and other animals.

**Opus 5.6 · high** · Work solo.

Read [animal bodies and movement](research-animal-bodies.md) first. It has real sizes, markings and swimming for these animals, with what to change in the present models. Figures marked as estimates are only a starting point.

Read the player's own words in [the review](review-after-3d.md) first. They win over this plan where the two differ.

**What the player asked for** (2026-12-22, after playing Phase 3d)

- **Lots of little fish** - Schools of very colourful fish around the coral, of many kinds, with some darting about at speed, like a real reef.
- **Schools near most reefs** - Added later the same day: "there should be LOTS of those near most of the reefs, to show a thriving ecosystem". That means the coral pillars and banks as well as the proper reefs from Phase 3h.
- **Going about their lives** - Added on 2026-12-23, after the player saw the new reef: "Missing lots of life there", small colourful fish "going about their lives".
- **They can't be caught** - They speed away as the turtle approaches.
- **Other animals more often** - The stingrays are great. The sea should feel full of life.
- **Crabs** - Maybe one or two.
- **A reef shark** - Maybe.
- **Fish that swim along** - Added on 2026-12-23. Now and then a few small fish join the turtle, swim beside it for a while, then swim away.
- **Small schools ahead** - Added the same day. They swim the same way as the turtle for a moment, then scatter as it comes close, because they can't keep up.
- **Gold fish after the first channel** - On 2026-12-23 the player said yes to some loose gold fish straight ahead there. At the moment there are none for about 220 m, which is about a minute's swim.
- **A rapid wriggle** - Both kinds are small, so their bodies wriggle very quickly from side to side.

**Choices made by the coordinator** (the player can change them)

- **Easy to tell apart** - The gold fish are the only ordinary fish to catch, so no reef fish is gold or orange-gold. Reef fish are smaller and always escape. Most keep close to the coral.
- **Going about their lives** - Seen from far enough away not to scare them, the fish are busy: some nibble at the coral, some dart in and out of gaps, some chase each other, and schools drift over the reef together. A few stay by their own coral and come back to it. The wide reefs from Phase 3h need the most, because they look empty now. `hollowsOf(place)` in `reef-places.js` gives the gaps to use.
- **The wriggle** - A wave runs down the body to the tail, small at the head and wide at the tail. Many beats a second, faster still as they dart away, and each fish slightly out of step with the next. Look up how fast small fish really beat their tails, and note the source. Check that it doesn't flicker or look jerky at 30 frames a second. Use the same wriggle for the other small reef fish, at a pace that suits their size.
- **Fish that swim along** - They come in from behind or the side where the player can see them, stay clear of the turtle's face, and leave after several seconds. They follow gentle turns, and leave at a sharp one.
- **Schools ahead** - They swim a little slower than the turtle, so it gains on them. Then they burst away to the sides, and never straight at the player's view or into a reef.
- **They can't be caught** - Both kinds follow the player's rule for reef fish. They're slim and silvery or blue, never gold, with no arrow and no glow, so nobody chases them.
- **Out in open water too** - Unlike the other reef fish, these appear away from the coral, so the sea between reefs feels alive. Keep them away while a race, a danger warning or low oxygen is on, so they never hide something important.
- **Gold fish after the first channel** - `fish.js` leaves out every loose trail within 54 m of the middle. Put some there, enough that a new player who swims straight on soon has one to follow, but fewer than near the reefs, so the sea still feels open. Look at the longer gaps further out in the same way. Count the fish, the energy and the oxygen in an ordinary dive before and after, so that the game doesn't become much easier. Keep them clear of reefs and of the places where jellyfish appear.
- **The reef shark** - A shark has meant danger so far. Only add one if it uses the same warnings as Phase 3g and can be avoided easily. Leave it out if it muddles the lesson, and record why.
- **Dangerous animals stay as they are** - "More frequent" means harmless life. Jellyfish, sharks, whales and dolphins keep their present timing in this phase. [Phase 3i.1](phase-3i.1.md) brings them in more often.
- **Speed on a phone** - Move the schools on the graphics card or in batches, with fewer fish at low quality.

## Phase 3i tasks

- [ ] Add several kinds of reef fish with their own colours, shapes and ways of swimming.
- [ ] Put several schools around most reefs and pillars, and count how many a player sees in an ordinary dive, before and after.
- [ ] Give the small fish a rapid wriggle, and check it at 30 and 60 frames a second.
- [ ] Add the fish that swim along with the turtle, and the small schools ahead that scatter.
- [ ] Make them scatter from the turtle and gather again behind it, and never be caught.
- [ ] Add one or two crabs on the sand and rock, and bring the harmless reef animals in more often.
- [ ] Add some loose gold fish straight ahead after the first channel, and measure the gaps before and after.
- [ ] Decide on the reef shark.
- [ ] Check that a new player still picks out the gold fish, the rainbow fish and any danger at a glance.
- [ ] Measure frame times and draw calls against the Phase 3h build.
- [ ] Player review.

**Pass when** the reef looks alive from every side, and nobody wastes time chasing fish that can't be caught.

## Waiting for the player

Fill this in at the end, with exact addresses and steps to try.

## Progress log
