# Phase 5f. Harder courses, rope nets and Try again

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#fast-courses-nets-and-new-ideas-2026-12-24) · [Progress log](#progress-log)

## Plan

**Goal** - The fast rides ask for real steering from the first one, feel like being inside a swirling stream, and can be tried again straight away.

**Opus 5.6 · high** · Work solo. High because a hard ride still has to be fair with keys, dragging and tilting.

**What the player asked for** is in the link above.

**Choices made by the coordinator** (the player can change them)

- **The three rides**
  - Ride 1 is today's ride 2, with more steering added, because the player swam almost straight through it.
  - Ride 2 is today's ride 3.
  - Ride 3 is new and hard. The stream itself twists left and right, climbs and dives, and the turns come in pairs, such as left and up, then right and down.
  - Today's ride 1 goes.
- **Dangers in ride 3** - Purple jellyfish drift across the stream, with room to go round. Touching one costs speed and fish like any other knock. It doesn't end the dive there (the player agreed on 24 December). Everywhere else it still does.
- **A zap from any purple jellyfish** - Small threads of lightning run over the turtle's shell and flippers for about a second, with a short buzz, so it's clear what happened. It's the same in a ride and in an ordinary swim, where the player sees it before the dive ends. No bright flashes over the whole screen, and nothing that flashes more than three times a second, because that can be dangerous for some people. With reduced motion it's a steady glow.
- **Try again** - A button near the bottom of the screen after a ride, whether it was finished or left early. It puts the turtle in front of the same ride's ring. It goes away by itself, and swimming on is the same as saying no.
- **Swirling water** - The streaks beside the turtle become one big slow vortex round the whole stream, which clearly turns and moves. It stays out of the way of the rings and nets. With reduced motion it's still.
- **Nets everywhere** - The ones in the rides and the fishing ships' nets share a look: twisted rope with some texture, uneven holes, a few frayed ends and a slow wave through the net.

## Phase 5f tasks

- [x] Change the rides, and add the new hard one with its turns, climbs, dives and jellyfish.
- [x] Test that each can be finished with keys, by dragging and by tilting, and that swimming straight on isn't enough for two stars.
- [x] Show the zap on the turtle, in a ride and in an ordinary swim.
- [x] Add Try again.
- [x] Turn the streaks into a moving vortex.
- [x] Make the nets look like real rope, and wave.
- [x] Measure the frame times.
- [ ] Player review.

## Waiting for the player

Add one of these to the end of the game's address, such as `turtle-tide.html?try=course3`. They save nothing.

- **`?try=course1`, `?try=course2` and `?try=course3`** - Press "Swim!" and swim on through the ring. Does ride 1 ask for enough steering? Is ride 3 hard but fair, with keys, by dragging and by tilting?
- **The swirling water** - On any of those rides, does it feel like being inside a tunnel of water? Does it make anyone dizzy, or hide anything?
- **Try again** - Finish a ride, or swim out of the side of one, and press the button or Enter. Is it easy to press while steering, and does it stay long enough?
- **`?try=jellyfish`** - Touch the jellyfish with sound on. Can you see the zap before the dive ends, and is the buzz right? Nobody has heard it yet. Touch one in `?try=course3` too, where the ride goes on.
- **`?try=net`** - Swim up to the net, and into it. Does it look like real rope now?
- **On the phone** - Is it still smooth in ride 3 and beside a net?

## The player's changes to make next

From [the player's words](review-after-3d.md#paddlers-other-turtles-nets-and-fast-ride-3-2026-12-24) on 24 December.

- [x] **Ride 3: deeper dives and sharper turns** - Its middle only goes between about 4 and 11 metres deep, over 45 metres or so, and its bends are gentle. Make the drops deeper and steeper, and the turns tighter. Check that there's clear water at every depth it reaches, and that every ring can still be reached.
- [x] **A large, sparkly sound for each ring** - Now it's one quiet bell that goes up with each ring (`ring` in `audio.js`). Add a bright run of small bells over a fuller note, loud enough to stand out from the ride's music, also above 450 Hz for a phone's speaker. Keep the notes going up with each ring in a row.
- [x] **Nets like the fishing ship's** - The ride's nets are drawn separately in `ride-bodies.js`. Give them the look of the one in `trawler-bodies.js`: its string, twisted ropes, sag, floats and slow movement. The gap to swim through has to stay easy to see.

## Progress log

### 2026-12-24 - built, and waiting for the player

**The rides** (`rides.js`)

| Ride | Length | Speed | Rings | Two and three stars from | Swimming straight on, in the tests |
|---|---|---|---|---|---|
| 1 | 440 m | 10 m/s | 15 | 45% and 78% | 1 star, 3 rings |
| 2 | 500 m | 11.5 m/s | 19 | 48% and 82% | 1 star, 10 rings |
| 3 | 500 m | 11.5 m/s | 22 | 40% and 75% | 1 star, 2 to 8 rings |

- **Ride 3** - The stream turns the turtle only 40% of the way, so the player has to steer the rest. It has eight jellyfish, nets, three pillars and a ship.
- **Stand-in players** - They swam each ride 12 times, with keys and with a finger or a tilted phone, which the tests treat the same. A good one got two or three stars every time. A child got one to three on ride 1, and one or two on rides 2 and 3. Every ride was finished, in 46 to 52 seconds.
- **Finding a ring** - There's room for one about as often as before: 30%, 27% and 26% of 600 places for the three rides, against 30%, 30% and 26%.
- **Best scores** start afresh, under `turtleTideFastRides`.
- **The links** put the ring 3.2 m deep, so a turtle that swims straight on goes through it.

**Try again** (`rides.js`, `main.js`)

- It stays for 8 seconds. Enter works too, and the words say so for a screen reader.
- The turtle gets a full breath each time, so there's always enough oxygen. With less than 85 seconds of the ten minutes left, the button doesn't come.
- A pale veil of water hides the move for a moment.
- Only the best try of each ride counts in a dive, which is the player's choice. [How that works](#2026-12-24---only-the-best-try-counts) is below.

**The zap** (`zap.js`, `zap-body.js`, `electricity.js`)

- Threads of light run over the shell and flippers for 1.15 seconds. They get brighter once and fade once, so nothing flashes.
- In an ordinary swim the dive ends 1.05 seconds after the touch, and nothing else can happen in between. A shark still ends it at once.
- The sound lasts 0.95 seconds and is made from the jellyfish's own snaps and buzz, which are as they were. In ride 3 the effects peaked at 0.46 with it and 0.10 just before.

**The nets** (`trawler-bodies.js`, `ride-bodies.js`)

- The strings are twisted and thicker at the knots, some are worn thin, and about one in thirty has snapped. Loose ends hang from the ropes, never beside the way through.
- The wave is at most 17 cm in a fishing net. In a ride it's up to 33 cm in the middle of a net and nothing at its edges, so the turtle is stopped where the edge is drawn.

**The swirling water** (`vortex.js`)

- It's one mesh that follows any stream, so Phase 5g can use it too. Beside the turtle it goes round about once in 14 seconds.
- It's faint near the camera and fades out ahead. The first ring keeps its own swirl. The streaks are now only in the dolphins' race.

**Results**

- **Looked at** at 390 x 844: all three rides, the zap in a ride and in an ordinary swim, a net from far off and from inside, and Try again. At 844 x 390: ride 3 and Try again. With reduced motion: ride 3 with the still water and the zap. There were no errors.
- **Frame time** at 390 x 844, as the mean with the graphics card made to finish each frame: 12.2 ms before and 12.5 ms after on the same ride (the old ride 3, now ride 2), and 12.0 and 10.6 ms by a net with its ship. Runs vary by more than that. Ride 3 has no earlier version to compare with.
- **First frames** - The first five frames of a ring took 11 ms at most, and those of a ride 10 ms, against 10 and 9 before.
- **Tests** - The full set was run once after the last change to the code: 994 tests, none failed.
- **For Phase 6** - `zap.js`, `zap-body.js` and `vortex.js` are new files to cache.
- **Not checked** - A real phone, a real finger or real tilting, and how the zap sounds. The zap in an ordinary swim wasn't looked at with reduced motion.

### 2026-12-24 - only the best try counts

The player asked for this: "Try again: use highest score. Make that clear." It was built as the first task of [Phase 5g](phase-5g.md).

- **The rule** (`rides.js`) - A dive remembers how many fish it has from each ride. The first try adds them along the way, as before. Later ones only add what's above that number, at the end. A ring that comes later for the same ride counts as another try.
- **During a later try** - The fish at the top stay as they are, and the ride's panel shows this try with "Best 84" beside it.
- **The words**
  - On the button: "Try again", and under it "Your best try counts". A screen reader says the same.
  - After a better try: the stars, then "96 fish! New best!" and "12 more fish". It says "Even better!" in place of "New best!" when another dive had a higher score.
  - After one that wasn't better: the stars, "40 fish" and "Your best is still 84 fish". When another dive had a higher score, it's "Your best this dive".
- **Leaving early** - The gold fish count, and the rings don't, as before. So another try that's left early only adds something when it caught more fish than the best try was worth.
- **Energy** - Fish still give it in every try, and so do the ones at the end.
- **A dive that's carried on later** keeps the numbers. A dive saved before this has none, so one more try of each ride counts in full. If a dive is closed during a later try, that try isn't counted.
- **The best scores between dives** are saved as before, only at the end of a ride.

**Results** - New tests in `tests/rides.test.mjs` cover a better try, a worse one, one that's left, and the fish along the way. One in `tests/main.test.mjs` covers the whole game with a dive closed and carried on. The button, the panel and the words after a try that wasn't better were looked at in the browser at 390 x 844, with no errors.

**For the player** - Finish `?try=course1`, press Try again and finish it again. Is it clear that only the best one counts?

### 2026-12-26 - deeper drops, sharper turns, sparkly rings and saggy nets

This is the player's list above.

- **Ride 3** (`rides.js`) - Its middle drops from about 4 metres down to 15.5, several times, and bends back the other way as it does. The old lowest point was 11.2. The view follows the bends more quickly. There's clear water under every part of it.
- **Always the sharp turns** - The first version of this went back to the old, gentle bends when the sharp ones took longer to find room for. That was 56% of 8769 places where a ride fitted, so the gentle ones are gone. Ride 3 finds room in about three quarters as many places as before, and it looks again every half second until it does.
- **The sound of a ring** (`ring` in `audio.js`) - A fuller bell with six small ones after it. It goes up a note with each ring in a row, through all 22.
- **Nets** (`ride-bodies.js`) - They sag and move slowly, with twisted ropes and more floats. The ropes beside a gap are still thick, with floats of two colours. The fishing ship's net hasn't changed.

**Results**

- **Every ring** can be collected in one go in all three rides, with keys and with part steering. A stand-in for a good player did it in the tests.
- **Looked at** at 390 x 844: ride 3 up to its 20th ring, with nets to go between and over. The turtle went down to 15.9 metres. There were no errors.
- **Sound levels** - Near a ring the effects peaked at 0.34 and the music at 0.20.
- **Tests** - 1042 tests in the full run, and all passed.
- **Not checked** - A real phone, and how the rings sound.

**For the player** - Play `?try=course3`. Are the drops and turns exciting enough? Is the sound of each ring big and sparkly enough?
