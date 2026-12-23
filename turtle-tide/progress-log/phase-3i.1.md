# Phase 3i.1. Whales, divers and a busier sea

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#review-of-phase-3f-on-a-phone-2026-12-22) · [Progress log](#progress-log)

## Plan

**Goal** - The sea feels alive in every direction, with friendly animals to meet as well as dangerous ones to avoid.

**Opus 5.6 · high** · Work solo.

Read [animal bodies and movement](research-animal-bodies.md) first. It has real sizes, markings and swimming for these animals, with what to change in the present models. Figures marked as estimates are only a starting point. It found that the great white looks slim mostly because its fins are too big, but the player asked for a bulkier body too.

**What the player asked for** (2026-12-22, after playing Phase 3f on a phone)

- **Humpback whales** - A group in the distance, with their famous songs.
- **A fun pod of dolphins** - The turtle can swim with them for a while. This now has its own [Phase 3i.3](phase-3i.3.md).
- **Divers** - More often, around reefs and pillars. The player loved seeing two during a race.
- **Sharks and other dangers** - More often, so that the whole sea looks alive.
- **Bumps** - Touching a whale, a dolphin or a person doesn't end the dive. Phase 3g makes that change.
- **Realistic whales** - "Whales, depending which ones, will be enourmous, often bulging. So look for realism - humpbacks and others often have barnacles - details matter." This is for the humpbacks and the whale already in the game.
- **A reef shark** - Added on 2026-12-23, after Phase 3i left it out: "Yes to reef shark. Not all are dangerous so warning is only over big ones like great white, tiger/bull sharks (if they are even in the game. Ok if not)."
- **A bulkier great white** - "Great White is quite bulky etc". The one from Phase 3g is too slim.

**Choices made by the coordinator** (the player can change them)

- **Humpbacks** - Two or three, such as a mother and calf with another whale, far off and huge. It's the males that sing, usually alone, so the song can come from one that's out of sight. Make an original sound from what is known about the songs. Don't download recordings.
- **Get the bodies right** - Before modelling, look up each animal's real length, girth and markings from a museum, a marine science body or a similar source, and note where each figure came from. A grown humpback is many times longer than the turtle, with a deep, bulging throat with grooves, knobs on its head, very long flippers and clusters of barnacles. A great white is thickest just behind the head and tapers at both ends. Compare each model with the real proportions from the side, above and in front. Don't download any pictures or models.
- **Keep them fair** - A bigger whale needs more open water, and a gentle nudge that matches its new body. Fit the great white's danger area to its new body too, and keep it easy to tell from the tiger shark.
- **How often** - Some large animal or diver in view about once every 20 to 30 seconds after the first minute, and a danger to avoid about twice as often as now. Start gently in the first dive. Keep the warnings and the room to dodge from Phase 3g every time, and never have two dangers at once.
- **Far off is safe** - Distant sharks can cruise past as scenery with no warning, as long as they never come close enough to touch without one.
- **This replaces a choice in Phase 3i**, which kept the dangerous animals at their present timing.
- **The reef shark is harmless** - A blacktip reef shark, as the research suggests, because its black fin tips and small size make it easy to tell from the great white and the tiger shark. It cruises around the wide reefs with no warning, arrow or danger music, keeps out of the turtle's way, and never ends a dive, even if they touch. Keep it away while a great white or tiger shark is near, so a child never has to choose between them. There's no bull shark in the game, and this phase doesn't add one.
- **Divers stay simple here** - [Phase 3i.2](phase-3i.2.md) adds the nuzzle, faces and swimming together.
- **Speed on a phone** - Distant animals use simple shapes. Check frame times with everything in view. The player will try a Samsung Galaxy A16.

## Phase 3i.1 tasks

- [x] Add the distant humpbacks and an original song that gets fainter with distance.
- [x] Make the existing whale's body and size realistic, with details such as barnacles where that kind of whale has them.
- [x] Make the great white bulkier, and check it's still easy to tell from the tiger shark near and far.
- [x] Add a harmless blacktip reef shark to the wide reefs, and check that it's easy to tell from the two dangerous sharks near and far.
- [x] Bring divers in more often around reefs and pillars, including during a race.
- [x] Raise how often sharks and jellyfish come, and add distant ones as scenery.
- [x] Repeat the checks on warnings, room to dodge and reaching air, over many simulated dives.
- [x] Measure frame times and draw calls against the Phase 3i build.
- [ ] Player review.

The sharks were told apart in pictures by the agent that built them. Whether a child can do it is still to be seen.

**Pass when** there's nearly always something alive to look at, and players still say every danger was fair.

## Waiting for the player

The addresses below work on any preview of this build. Start each one with the preview link.

- [ ] **Do the humpbacks look and sound right?** Open `/turtle-tide.html?try=humpbacks`, press Swim and go straight on. A mother, her calf and another whale fade in far ahead, usually within half a minute. Listen with headphones or a speaker. Nobody who built this can hear, so the song has only been measured.
- [ ] **Is the song too loud, too quiet or annoying?** Stay near them for a minute or two. One number changes it.
- [ ] **Is the near whale real enough?** Open `/turtle-tide.html?try=whale`. Swim alongside it, then into its tail and its head. It should push the turtle gently aside, and the camera should never go inside it.
- [ ] **Is the great white bulky enough?** Open `/turtle-tide.html?try=white`, then `/turtle-tide.html?try=tiger`. Can a child say which is which?
- [ ] **Does the reef shark feel friendly?** Open `/turtle-tide.html?try=reefshark`, press Swim and go straight on over the reef. It comes into view after a few seconds. Try to catch it. There's no warning, and touching it does nothing but nudge.
- [ ] **Does a child stay calm about it, and still avoid the big ones?** This is the main risk of having a harmless shark.
- [ ] **Are the divers a nice surprise?** Open `/turtle-tide.html?try=diver`, or `/turtle-tide.html?rainbow` for a race. About half of the races have a pair in view.
- [ ] **Are there too many dangers, or too few?** Play two ordinary dives with `/turtle-tide.html`. The first dive after opening the page with no saved dives is the gentle one.
- [ ] **Do the distant sharks look good, or worrying?** Open `/turtle-tide.html?try=farshark`. They have no warning because they fade away long before the turtle gets there.
- [ ] **Is it still smooth on the Samsung Galaxy A16?** Try `/turtle-tide.html?try=whale` and `/turtle-tide.html?try=reefshark` there.

## Progress log

### 2026-12-23 - Built, waiting for the player

**What's there**

- **Humpbacks, near and far** - 14 m long, with a deep grooved throat, knobs and barnacles on the head, long flippers with white undersides and a ragged tail. The near one replaces the old whale. Far off there's a mother, a calf and another whale, which fade into the blue at about 30 m and are never reached.
- **A song** - Three phrases of 12 to 14 seconds, made of moans, rising sweeps, cries and creaks. Each is sung three times, and the high calls move a third down or up in the repeats. It comes from a singer out of sight beyond the group.
- **A bulky great white** - 4.8 m long and 71% of that round the middle, with smaller fins, a sharp white line, a black patch behind the front fin, a keel by the tail and scratches on the snout.
- **A tiger shark** with a lower fin and clear stripes. It's slimmer and has a wide head.
- **A blacktip reef shark** - 1.7 m long, sandy brown, with black fin tips. It cruises over the wide reefs, swims away from the turtle and never ends a dive.
- **Pairs of divers** who swim round the pillars and reefs all the time, including in a race.
- **Distant sharks** cruise past now and then, faint and far off.

**How often a player meets each one** - From 40 made-up dives of 5 minutes, by a player who follows the fish. Each number is the times seen in 5 minutes.

| | Phase 3i | First dive | Later dives |
| --- | --- | --- | --- |
| Great white | .48 | .55 | 1.08 |
| Tiger shark | .70 | .68 | 1.05 |
| Jellyfish | .78 | .73 | 1.13 |
| All dangers | 1.95 | 1.95 | 3.25 |
| Dolphins | .53 | .63 | .65 |
| Whale nearby | .13 | .28 | .28 |
| Divers | 1.28 | 6.20 | 6.25 |
| Reef shark | - | 1.30 | 1.25 |
| Distant humpbacks | - | 2.15 | 2.20 |
| Distant sharks | - | 1.28 | 1.03 |

- **Dangers come 1.7 times as often in later dives**, a little short of twice. Two faster settings gave 3.4 and 3.7 dangers, but dolphins came a little less often, so I left it.
- **Time with nothing big in view**, after the first minute, is 16 seconds on average in later dives and 18 in a first dive, down from 48. The longest was 165 seconds.
- **Races with a diver in view** - 40 of 76, up from 0 of 77.

**Fairness** - Six kinds of made-up player: with keys, on an upright phone, and on an upright phone at 2.5 times slower and rougher, each in a first dive and in later ones. Each kind played 160 dives of 5 minutes. They took time to react and to read the words, then steered away from the animal.

- **No danger came within 3 m without a warning first**, out of 4,364 dangers.
- **Touches** - 3 after 2,738 warnings: 1 by the phone player and 2 by the slow one, all by jellyfish. The shortest warning before one was 4.1 seconds.
- **Taking no notice at all** still only led to 14 touches, because most animals pass to one side.
- **Never two dangers at once**, and never a reef shark and a dangerous one on the screen together. Distant sharks were never shown closer than 36 m, or during a warning.
- **A diver was never closer than 7 m to a danger.**
- **Reaching air** - In the tests, after the 10 second warning at least 14 of 16 ways of swimming up worked, and the best left 5.4 seconds of air. After the 6 second warning all 16 worked, with 1.9 seconds left. There were 262 cases.

Those runs turned up three gaps, which are fixed:

- **An animal above a fast climb** - A turtle on its way up now hears about one from up to 28 m away.
- **Turning into one at the side** - A touch only counts once the animal has been in view for 2.5 seconds. It was 1.5.
- **A shark crossing a deep reef with divers on it** - A dangerous animal now keeps 7 m from where the divers will be.

**The nudge and the camera** - The whale's nudge now covers its flippers and its tail, moving with the beat. The camera comes in towards the turtle to stay out of a whale, and eases back out. Dolphins have neither, because Phase 3i.3 changes how they swim.

**The song, by measurement only**

- **Level** - It's quieter than the music. With the whales as near as they come (.7 of full), its loudest moment is 3 to 4 dB under the music's loudest at 8 m deep. At .5 it's about 7 dB under, and at .2 it's 14 dB under. With everything below 350 Hz taken away, as a rough stand-in for a phone's speaker, it's 5 dB under when near and 8 dB at .5.
- **Pitch** - The notes run from about 110 to 700 Hz. The first time through each phrase was measured. Halfway through each call the pitch was within 4% of what was written, and within 7% near the ends, where the echo overlaps. All the notes belong to the key of D minor, like the music, and a test checks the repeats too.
- **Clicks** - The largest jump between two samples is about a tenth of the peak, so there's no sign of one.
- **When it stops** - Within about half a second for a danger, low oxygen, a pause and the sound setting. It's half as loud in a race and during a breath.

**Frame times** - Compared with 7100136 on this Mac, one after the other, with a script driving the same dive. Each is the middle time for a frame, waiting for the graphics to finish.

| Dive, 844 x 390 | 7100136 | This build |
| --- | --- | --- |
| Open water, `?try=white`, high | 2.8 ms, slowest stop 5.2 | 2.7 ms, slowest stop 5.4 |
| Open water, `?try=whale`, high | 2.5 ms, slowest stop 5.1 | 2.7 ms, slowest stop 5.3 |
| Far out, `?try=map`, high | 2.3 ms, slowest stop 6.1 | 2.2 ms, slowest stop 6.7 |
| Over a reef, `?try=reef`, high | 5.0 ms, slowest stop 8.4 | 5.0 ms, slowest stop 8.4 |
| Over a reef, low | 4.6 ms, slowest stop 4.9 | 4.8 ms, slowest stop 5.0 |
| A whale filling the view, twice | 15.0 and 16.2 ms | 15.7 and 16.1 ms |

- **Draw calls** - At most 58 in open water and 98 over a reef, the same as before.
- **Triangles** - 2.075 million at most over a reef in both. A near whale adds 18,000, and the far animals under 900 each.
- **Loading** - 86 shaders against 84, and the last one was made after about 1.1 seconds in both. One more is made just after play starts, as in 7100136.
- **The longest single step** for the reef shark was 5 ms on this Mac, in the loaded page. It happens once for a reef, the first time a shark looks for a way round it. It'll take longer on a phone, and might drop a frame there. The distant animals, the encounters and the divers took 3.4 ms at most, measured outside the browser.
- A phone hasn't been tried.

**Choices made**

- **Divers belong to places.** The same pair is at the same pillars all through a dive. The pair in open water comes less often than before, so that they don't appear from nowhere.
- **A first dive keeps the old order**, one kind at a time, and the old rate. Later dives can start with any kind.
- **The reef shark comes first.** A dangerous shark waits while it's about. It leaves within 1.2 seconds when a race calls for one.
- **Only a male sings**, alone, so the singer is out of sight. The older whale call from nowhere waits while a song is on.
- **The study view of the whale** (`?meet=whale`) shows it further off than before, because it's bigger.
- **`?try=farshark` was added**, because a distant shark is hard to find otherwise.
- **The nudge can push at up to 14 m a second**, up from 12.5, to keep a racing turtle out of the bigger whale.

**Where to change things**

- `pacing` in `encounters.js` - how often animals come. `gap` and `risky` matter most, and `gentle` is for a first dive.
- `level` in `whale-song.js` - how loud the song is. `phrases` has the notes.
- `horizon` in `faraway.js` - how far off and how often the distant animals are. `whales` is the share that are whales.
- `diving` in `divers.js` - how many places have a pair, and how many are drawn on a slow phone.
- `cruising` in `reef-shark.js` - how often it comes and how shy it is.
- `sharks.js`, `humpback.js` and `whale.js` - the bodies. `body` in `encounters.js` and `whale.js` has the areas that touch.

**Checked**

- **Tests** - All 546 pass, 24 more than before. 17 of those are in four new files, for the divers, the reef shark, the distant animals and the song. Some older ones changed to match the new bodies and pacing.
- **The bodies against the research** - The great white is 21.9% of its length across and 23.1% deep. The humpback is 21% and 24%, its flippers are 30% and its tail 32%. The reef shark is 13% and 16%. The near whale and the three sharks were looked at from the side, above and in front, on a plain background, and the whale from underneath too.
- **In the water** - The three sharks side by side at 8 and 24 m at 844 x 390, and at 8 to 10 m at 390 x 844, and the two far ones at 42 m. The white one is thick with a hard white line, the tiger has stripes, and the reef shark is about a third as long as either.
- **Played in the browser** - A dive with a great white, a tiger, a whale up close, the reef shark, the distant humpbacks and a distant shark. Also a race, a jellyfish touch and a replay, and a low oxygen breath with a pause and Keep swimming. A script steered. There were no page errors. The race had no shark that time, but the race tests cover one. The song's repeats were put in key after these dives, and the final build was only opened and swum for a few seconds.
- **Not checked** - Anything by ear, a phone, a child, or the song through a phone speaker.

**New files for Phase 6 to cache** - `circuits.js`, `divers.js`, `faraway.js`, `humpback.js`, `reef-shark.js`, `sharks.js`, `whale.js` and `whale-song.js`.
