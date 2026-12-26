# Phase 5g. The great current

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#fast-courses-nets-and-new-ideas-2026-12-24) · [Progress log](#progress-log)

## Plan

**Goal** - A huge river of fast water runs through the open sea. The turtle can burst into it, ride it like a roller coaster, and leave whenever the player likes.

**Opus 5.6 · high** · Work solo. It comes after Phase 5f and uses the same stream and vortex. It has no obstacles, stars or end to reach.

**What the player asked for** is in the link above. They mentioned a film as an example of the feeling. Copy nothing from it: no characters, names, words or music.

**Choices made by the coordinator** (the player can change them)

- **Its own phase** - It's a place to visit, while [Phase 4b](phase-4b.md) is about gentle currents that help or push. Look at 4b again once this is built, because less of it may be needed.
- **Joining** - Swim in at its start, or through its side. The turtle bursts through a wall of white water, and then the current takes it.
- **Riding** - It's faster than a race, with drops, climbs, bends that bank and corkscrews, and the rainbow race's music. Steering still works.
- **Leaving** - The turtle is flung out through the side with another splash, and swimming is back to normal within a second. Climbing for air always works.
- **Company** - Fish and other turtles ride it too.
- **Reduced motion** - The same path with gentler dips and a smaller splash, and without the corkscrews, the banking or the wider view.

## Do this first: only the best try of a fast ride counts

The player decided this on 24 December: "Try again: use highest score. Make that clear." It's for `rides.js` and `main.js`, and its results go in [Phase 5f](phase-5f.md).

- **The rule** - In one dive, each of the three rides adds only its best try to the player's fish. That goes for Try again and for a ring that comes later for the same ride.
- **The first try** works as it does now, with the fish going up along the way.
- **Later tries** - The fish at the top stay as they are during the ride, and the small panel shows this try. At the end, a better try adds only the difference.
- **Make it clear** in a few words, where the player is already looking:
  - With the Try again button: "Your best try counts".
  - After a better try: the stars, the fish, and how many were added, such as "New best! 12 more fish".
  - After one that wasn't better: "Your best is still 84 fish".
- **Also check** a ride that's left early, a dive that's closed and carried on later, energy from the fish (a later try still gives it), the best scores that are kept between dives, and what a screen reader says.

## Phase 5g tasks

- [x] Count only the best try of each fast ride, and say so on the screen.

- [x] Add the current, with ways in at the start and the side, and a way out anywhere.
- [x] Add the sway, the splashes and the sound of rushing water.
- [x] Test that it can't hold the turtle or keep it from air, and that nothing dangerous waits where it lets go.
- [x] Put it on the map, and add a link to try it.
- [x] Measure the frame times.
- [ ] Player review, including whether the sway makes anyone queasy.

## Waiting for the player

Add this to the end of the game's address: `turtle-tide.html?try=current`. It saves nothing.

- **Joining** - Press "Swim!" and swim straight on for about 7 seconds. From outside, can you see a river tearing past? Does going in feel like bursting through it?
- **The ride** - Ride to the end without steering, for about 45 seconds. Is it a roller coaster now? It has three drops and five corkscrews. `water` in `current.js` is the speed, `dips` the drops and `screws` the corkscrews.
- **Feeling queasy** - Does anyone? `tipping` in `main.js` is how far the view banks, and `tips` in `current.js` is how far it looks down a drop.
- **The music** - It's the rainbow race's. Does it start and end at the right moments?
- **Leaving** - Steer to one side until you're flung out. Then go back in, and hold up for air. Are both easy, with keys, by dragging and by tilting, in a drop and in a corkscrew too?
- **The splash** - Nobody has heard the new splash or the rushing water. Are they right, and as loud as they should be on a phone?
- **Finding it** - In an ordinary dive it starts about 85 metres out from the shallows, to the right of the way out. Can a child find it, and is it clear on the map after that?
- **On the phone** - Is it still smooth in the current?

## Progress log

### 2026-12-24 - the best try, and a test that depended on chance

- **The best try of a fast ride** is built. The choices and results are in [Phase 5f](phase-5f.md#2026-12-24---only-the-best-try-counts).
- **The test about a first game's ring** (`tests/main.test.mjs`) - The game was right. Each sea was made from a new random number, and two of the six turtles swam straight to the beach, where a ring has no room to come. Now the six seas are always the same, and all of them stay in open water. The test needs 5 of 6 rings in place of 4, and gets 5 every time. In 120 other seas, 111 got a ring.

### 2026-12-24 - the great current is built, and waiting for the player

**Where it is** (`current.js`, with every value at the top)

- It's always in the same place, like a reef: 705 metres long and 14 across. It starts about 85 metres out from the shallows, to the right of the way out. It goes round through the deep and ends near the kelp forest, about 130 metres from the shallows.
- The way was picked from about 4,000 that a script tried, because it has clear water 12 metres to each side of its middle and 19 metres down, all along.
- A fast ride keeps at least 24 metres from its middle.

**How it carries the turtle**

- **Speed** - About 11 metres a second, so the whole way takes about 70 seconds. It speeds up over 1.4 seconds, slows down before its end, and builds up again gently after a pause.
- **The roll** - Once round in 15 seconds, about 2.6 metres from the middle. The turtle leans a little. Steering calms the roll, so the way out is straight. With reduced motion there's no roll and no lean.
- **Leaving** - From anywhere, by any side, it took at most 5.5 seconds in the tests. The last of the push is gone in 0.45 seconds.
- **Air** - The top of it is 60 centimetres under the top of the water, so a breath is always in still water. The roll never pushes a climbing turtle down, and climbing is as quick as in open water. Diving back in goes on with the ride.
- **Oxygen and energy** - Oxygen goes down at half the usual rate, because the turtle hardly has to swim. It doesn't stop as in a fast ride, so a child still learns to come up. Riding takes no energy.

**What else is about**

- Nothing else starts while the turtle is in it, within 30 metres of its side, or for 8 seconds after it lets go. That goes for dangers, races, fast rides and visitors.
- If something is there already, such as a shark, a ship or a race, the current turns faint and doesn't take the turtle until that has gone. It doesn't in the lesson either.
- Dolphins or turtles that are visiting say goodbye when it takes the player.
- The guide arrow and the "What is this?" boxes wait during a ride. The compass stays, so the way home is always there.
- Three other turtles ride it, or two on a slower phone, and three shoals of five fish. The fish count and give energy as usual.

**The words** - "A great big current! Swim in for a ride" when it's first near, and "Whoosh! Swim out whenever you like" when it first takes the turtle. Each comes once in a dive.

**How it's drawn** (`current-bodies.js`) - The turning water is `vortex.js` from the fast rides, which can now be seen from outside too, from up to about 50 metres away. On the map it's a pale ribbon with arrows, once it's been found.

**The sound** (`audio.js`) - Two bands of noise, made in code, that swell slowly. It can be heard from about 40 metres. Low oxygen and a breath turn it down. Going in and out through the side has a splash.

**Shared code** - `way.js` has the shape of a stream's way, moved out of `rides.js`. The tests for the fast rides pass as before.

**A dive carried on later** starts in the same place, so the current takes the turtle again. A new dive starts at the beach without it.

**Results**

- **Looked at** with `?try=current`: from outside and riding at 844 x 390, and from outside, riding, leaving and on the map at 390 x 844. With reduced motion at 390 x 844 the turtle stayed 1.6 metres deep for 8 seconds of riding. For that the page was told that reduced motion was on, and the computer's own setting wasn't changed. There were no errors.
- **An edge** - From outside, the bottom of the water ended in a hard line. It fades now.
- **Sound levels** - The effects peaked at 0.13 to 0.21 while riding, apart from the fish, against 0.10 in a fast ride. The splash going in peaked at about 0.37, before the rushing water was turned down a little. Half of the effects' sound was above 450 Hz.
- **Frame time** at 390 x 844 on the same ride, as the mean with the graphics card made to finish each frame: 10.0 ms with it drawn and 9.0 ms without.
- **Tests** - `tests/current.test.mjs` is new, with 12 tests. `tests/main.test.mjs` has four about the current in the whole game, and the map and the sound have one each. The full set ran once at the end: 1028 tests in 69 files, with 51 failures, all in `tests/controls.test.mjs` and `tests/settings.test.mjs`. Both load the whole game and had no stand-in for the new drawing file. With that added, `settings` passed. Three in `controls` still failed, because they put the turtle where the current now starts, so they use another place in open water. Both files now pass, with 51 tests between them. The other files weren't run again, and no game code has changed since.
- **For Phase 6** - `way.js`, `current.js` and `current-bodies.js` are new files to cache.
- **Not checked** - A real phone, a real finger or real tilting, how it sounds, and how the roll feels.

### 2026-12-24 - checked by the coordinator

- All the tests together: 1028 in 69 files, none failed.
- Played with `?try=current` at 844 x 390, up to riding, with no errors. The Try again button and the wider ride panel were looked at in that size too.

### 2026-12-24 - a wilder ride, after the player tried it

The player found it too relaxed and the water static: "It should be like a roller coaster." Their computer doesn't ask for reduced motion, so that wasn't the reason. The earlier notes describe the first version. Where they differ, this one is right.

**The water moves** (`vortex.js`, `current-bodies.js`)

- The current has its own values, so the fast rides keep theirs. From outside the water goes by at 24 metres a second. It turns once in 5 to 7 seconds, against 29 before, and it has clumps of foam. 220 streaks of foam go along and round with it. The race's lines of bubbles rush past too.
- **Measured** at 390 x 844 with the turtle held still, as the mean change of a pixel (out of 255) between pictures 0.1 seconds apart. From outside it was 12.2, against 6.7 in the first version and 5.5 with the current hidden. From inside it was 15.0 in one place and 27.7 in another, against 4.6 in the first version and 1.1 with it hidden.

**The ride** (`current.js`)

- **Speed** - About 17 metres a second, a little more in a drop and less in a climb. A race is 11. The whole way takes about 45 seconds.
- **The way** is nearly the same, with three bends added. It has clear water 12 metres to each side of its middle and 30 metres down, all along.
- **Drops** - Three, with the middle going from about 8 metres down to 17, 18 and 15.5. The bends dip as well.
- **Corkscrews** - Three. Each swings the turtle right round the middle in about 4.5 seconds, and the turtle rolls right over with it.
- **Bends** - The turtle swings up the outer side and banks. The view banks by at most 11 degrees.
- **Air** - It never takes a turtle further down that's climbing or has a low oxygen warning. With the warning there are no corkscrews either. In the tests, a turtle at the lowest point got from the start of the warning to the air with more than a second to spare, even after waiting two seconds.
- **Company** - The other turtles keep up and roll too, and the player catches up with the fish. From outside they go by at 12 metres a second.
- **The words** stay for 3 seconds in place of 4.5.
- **The link** starts near the beginning, so the whole ride comes after it.

**The music** (`ride-music.js`) - The rainbow race's own piece, without the countdown. After its 30 seconds it goes back to the violins, until the last chord as the turtle leaves. Low oxygen, a breath, a pause and the setting work as in a race. `race-music.js` hasn't changed.

**The splash** - A ring of white water spreads over the side where the turtle breaks through, with spray, and bubbles stream past. Nothing covers the whole screen or flashes. The sound has a thump, a longer wash and falling drops. The turtle is thrown out sideways and on, and swims as usual after 0.8 seconds.

**Results**

- **Looked at** at 390 x 844: outside, going in, the drops, the bends, the corkscrews and leaving. At 844 x 390: a drop. With reduced motion only numbers were checked: no roll, no wider view, and depths from 1.6 to 5.4 metres for 8 seconds. There were no errors.
- **Sound levels** - Going in peaked at 0.46 and leaving at 0.52, against 0.37 before. Riding peaked at 0.36, and the music at 0.35. 58% of the effects' sound was above 450 Hz.
- **Frame time** at 390 x 844 in high quality, as the middle value with the graphics card made to finish each frame: 14.0 ms with the current drawn and 10.2 ms without. The first version added about 1 ms, so it costs more now.
- **Tests** - The full set ran once after the last change: 1034, and all passed. `tests/current.test.mjs` has 14, with new limits for the speed and the drops. `tests/music.test.mjs` checks the current's piece against the race's, note for note.
- **For Phase 6** - No new files since the first version.
- **Not checked** - A real phone, a real finger or real tilting, how any of it sounds, and how the ride feels.

**Checked by the coordinator** - Played with `?try=current` at 390 x 844: from outside, bursting in and about nine seconds of riding, with no errors. The water can be seen turning and rushing past.

### 2026-12-24 - more upside-down rolls

The player liked the ride and asked for a few more of these. They'd only seen one of the three.

- **Why they saw one** - Any steering calmed the rolls, and pointing up at all counted as a climb for air. A phone that's held a little off level does both. In a test, tilting up by 7% was enough to swim out of the current in 3 seconds.
- **Light steering** - Steering by less than 25% no longer calms the rolls (`lightly` in `current.js`), and pointing up by less than 20% isn't a climb (`lifts`). With low oxygen, any pointing up is a climb, as before.
- **Two more corkscrews** - There are five (`screws`), at the first dip, right before the second one, and on the way up from the big drop. The two new ones take about 4 seconds.
- **Getting out** - Full steering still takes at most 5.5 seconds. Half of that takes under 8 in the tests, by either side or up.
- **Tests** - The full run at the end passed.
- **Looked at** - A few seconds of riding at 390 x 844, with no errors. The moment upside down wasn't in the pictures, only measured.

### 2026-12-26 - fixes from the review of the rebuild

The findings are in [the review note](review-notes/great-current.md).

- **Partial steering** - Steering by about 40% made the shell spin round suddenly, at up to 16 radians a second. It now turns smoothly at every strength, by at most 4 (`catches` in `current.js`). The five rolls without steering are the same.
- **Reduced motion** - Turning it on or off in a deep drop threw the turtle out. It stays in, at the same distance from the middle.
- **Low quality** draws half the streaks of foam and half the drops of the splash. Normal quality is the same.
- **Tests** - Two new ones in `tests/current.test.mjs`, for steady partial steering and for changing reduced motion in a drop. The full run passed: 1036.
- **Looked at** - About 23 seconds of riding at 390 x 844, with a roll, and no errors. Low quality wasn't looked at, and nothing was tried on a phone.
