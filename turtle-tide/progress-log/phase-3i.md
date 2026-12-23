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

- [x] Add several kinds of reef fish with their own colours, shapes and ways of swimming.
- [x] Put several schools around most reefs and pillars, and count how many a player sees in an ordinary dive, before and after.
- [x] Give the small fish a rapid wriggle, and check it at 30 and 60 frames a second.
- [x] Add the fish that swim along with the turtle, and the small schools ahead that scatter.
- [x] Make them scatter from the turtle and gather again behind it, and never be caught.
- [x] Add one or two crabs on the sand and rock, and bring the harmless reef animals in more often.
- [x] Add some loose gold fish straight ahead after the first channel, and measure the gaps before and after.
- [x] Decide on the reef shark.
- [ ] Check that a new player still picks out the gold fish, the rainbow fish and any danger at a glance.
- [x] Measure frame times and draw calls against the Phase 3h build.
- [ ] Player review.

**Pass when** the reef looks alive from every side, and nobody wastes time chasing fish that can't be caught.

## Waiting for the player

The addresses below work on any preview of this build. Start each one with the preview link.

- [ ] **Does the reef feel alive?** Open `/turtle-tide.html?try=life` and press Swim. It's a real dive that starts in front of the busiest reef. Look for a moment before you swim, then go straight on over it. Is it full enough, or too much?
- [ ] **Does anyone chase the small fish?** None of them can be caught. If a child keeps trying, the small fish may need to look less like the gold ones.
- [ ] **Can you still pick out the gold fish, the rainbow fish and any danger straight away?** Open `/turtle-tide.html` for an ordinary dive, and `/turtle-tide.html?rainbow=shark` for a race with a shark in it.
- [ ] **Do you like the fish that swim along, and the schools ahead?** Open `/turtle-tide.html?try=friends`, press Swim and go straight on. A few small blue fish come up beside the turtle after about 3 seconds. A few seconds after they leave, there's a school ahead. In an ordinary dive they come much less often.
- [ ] **Is there enough to follow after the first channel?** In an ordinary dive, swim straight on past the pillars and the channel. There's now a short trail of gold fish about every 43 m.
- [ ] **Did you see a crab?** There's one on the sand on the left as an ordinary dive starts, and more by the wide reefs.
- [ ] **Is it still smooth on the Samsung Galaxy A16?** Try `?try=life` there. If it isn't, `?try=life&quality=low` shows about half as many fish.
- [ ] **A child** - Whether they notice the fish going about their lives.

## Progress log

### 2026-12-23 · Built, waiting for the player

**What's there**

- **14 kinds of small reef fish** in five shapes. They have bands, stripes, masks and two-coloured bodies, in green, pink, blue, red, purple, turquoise and black and white. They're around every wide reef, pillar, channel and bank.
- **Going about their lives** - Some hover in a cloud over their coral, and some drift past in schools. Others peck at the coral, dart in and out beside it, chase each other, or stay by their own piece.
- **They get out of the way.** They speed off to the sides as the turtle comes close, calm down, and go back to what they were doing behind it.
- **Fish that swim along** - 7 to 10 slim blue fish come up from behind and swim on both sides of the turtle for 7 to 11 seconds. They follow a gentle turn and leave at a sharp one.
- **Schools ahead** - 15 to 24 of the same fish, going the same way but slower. They burst to the sides as the turtle reaches them.
- **Crabs** - One on the sand as a dive starts, and up to two at each wide reef near the shore. They scuttle sideways, and lift their claws when the turtle is close.
- **More stingrays and octopuses** - Over the sand, a stingray is in sight 73% of the time, up from 50%. About 7 in 10 banks have an octopus, up from under half, and most wide reefs can have one too.
- **Loose gold fish** - A trail of 5 about every 43 m, from the end of the first channel onwards, and in the gaps between the later channels.

**How many fish a player sees** - From 20 made-up dives of 3 minutes each, counting small fish in front of the turtle and within 25 m. Gold fish aren't counted.

| | Phase 3g.2 | This build |
| --- | --- | --- |
| In view at once, on average | 1.7 | 125 |
| How much of the dive has any in view | 9% | 63% |
| Different fish seen in the first minute | 42 | about 4,900 |
| Different fish seen in 3 minutes | 151 | about 8,700 |

In the same kind of dive, about 2 groups swim along and there's about 1 school ahead.

**The gold fish, energy and oxygen** - From 60 made-up dives of 3 minutes for each kind of player. The game is about as easy as it was.

| Player | Gold fish before | Gold fish now | Average energy | Average oxygen |
| --- | --- | --- | --- | --- |
| Follows fish, with no races or animals | 112.9 | 116.3 | 90% both times | 52.1 s, then 52.2 s |
| With races and animals | 218.6 | 217.9 | 92% both times | 51.9 s both times |
| Slower, on an upright phone | 189.0 | 189.3 | 90%, then 91% | 52.1 s, then 51.9 s |

- **The gaps** - Someone who swam straight out from the start used to have no fish within 14 m ahead from 227 to 406 m, from 514 to 622 m and from 730 to 946 m. Now the longest gap in the first 1,100 m is under 50 m, and those are inside or beside the channels.

**Choices made**

- **No reef shark.** The first thing this game teaches about a shark is "Watch out! A shark!". A harmless one would teach a child to ignore the warning, and one with the warning would add a danger, which this phase leaves alone.
- **No gold, orange-gold or yellow fish**, and no glow or arrow on any of them. The clownfish are scarlet and white. Every small fish is shorter than a gold fish.
- **Tail beats** - 2.6 a second at rest, 4.2 swimming, 6.2 hurrying and 7.6 darting away. Real fish of this size beat at about 3 to 4 a second when cruising and 6 when hurried ([Sánchez-Rodríguez and others, 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10492801/)). Above about 8, a screen with 30 frames a second couldn't show them properly.
- **They keep away when something matters.** The fish that swim along and the schools ahead leave at once, and none come, during a race, low oxygen, a breath, while divers are about, or with a dangerous animal ahead or within 25 m. No new ones come while the arrow to a fish is showing.
- **The reef fish stay during those times**, because they belong to the coral and a reef that emptied would look odd.
- **They're the same in every dive.** Each group belongs to its own piece of coral.
- **Dangerous animals keep their timing**, and none of the sounds or music changed.

**Where to change things**

- `living` in `reef-fish.js` - how many fish there are and how far away they're drawn, at each quality. `fishes` in the same file has the colours, sizes and habits, and `shy` has how they keep away.
- `joining`, `escort` and `ahead` in `companions.js` - how often the fish that swim along come, how many, and for how long.
- `loose` in `fish.js` - the trails of gold fish in open water.
- `scuttle` in `crabs.js`, and `scenery` in `wildlife.js` for the stingrays and octopuses.

**Checked**

- **Tests** - All 494 pass, 21 more than before. 24 are new, and three older ones about the old schools were replaced.
- **They can't be caught** - At 3.4, 5.5 and 11 m/s, past six different places, no fish came within the 1.4 m that the turtle can catch from.
- **The wriggle** was checked by numbers at 30 and 60 frames a second. No tail moves more than a third of a beat between frames. Nobody has watched it on a 30 frames a second screen.
- **Pictures** - The headland, the opening pillars and a bank at 390 x 844 and 844 x 390, and the headland on low quality. The terrace, a garden, a mount and the channel at 844 x 390 only.
- **Played in the browser** at 844 x 390 - A dive over the reef, then one with a race, low oxygen, a pause, a breath, a finish and a replay. There were no page errors, and no shader was made in the middle of a dive. A script steered the second dive.
- **Gold and rainbow fish** stood out in those pictures and in the race. No shark was met, and a new player hasn't tried it.

**Frame times** - Compared with fa8d453 on this Mac, one after the other, with no tests running. Each is the middle time for a whole frame, waiting for the graphics to finish.

| View | fa8d453 | This build |
| --- | --- | --- |
| Headland, 390 x 844, high | 5.2 ms | 5.8 ms |
| Headland, 390 x 844, low | 2.6 ms | 2.7 ms |
| A real dive over the headland, 844 x 390, high, twice | 18.7 and 16.5 ms | 17.0 and 17.5 ms |

- **The real dive is slower than the still views in both builds**, and I don't know why. The two builds are within the difference between one run and the next.
- **Processor time** is part of those: 1.9 ms against 1.6 on high, and .9 against .8 on low.
- **Draw calls** at the headland, 390 x 844 - 107 against 98 on high, and 57 against 50 on low.
- **Triangles** there - 1.42 million against 1.31 million on high, and .98 million against .93 million on low.
- **Loading** - The first picture was drawn after about .6 s in both builds, give or take .1 s.
- **In a made-up dive**, the longest the small fish ever took in one frame was 3.5 ms, as a new channel came into sight.
- Small fish were made to shrink from a little further away, when they're right in front of the camera, after the dives above were played and the frame times measured. The final build was opened on a reef and in `?try=friends` at 390 x 844, with no page errors.

**Not checked** - A phone, its frame times and its loading time. Safari and Firefox. A child. A danger warning over a reef.

**For Phase 6** - The new files to cache are `reef-fish.js`, `fish-bodies.js`, `companions.js` and `crabs.js`.

**Preview** - Port 64842, from `/tmp/turtle-3i-64842`, with these changes uncommitted on top of fa8d453. The Wi-Fi address was checked with curl only.

**Next** - 3h.1, the map.

#### Coordinator's check

All 494 tests pass. Looked at the reef from the turtle's view at 390 x 844 and 844 x 390, and it's busy near and far. Played a race that starts over the reef (100 fish, 11 m/s), the fish that swim along, a low oxygen breath, a pause, Finish and a replay, with no page errors. The shark warning was easy to read over a coral bank with its fish. The shark itself wasn't in view, so nobody has yet seen one among the reef fish.
