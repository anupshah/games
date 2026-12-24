# Phase 5d. Fast courses

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#nets-ships-and-fast-courses-2026-12-23) · [Progress log](#progress-log)

## Plan

**Goal** - Older children and young teenagers have something hard to get better at, and younger ones never have to do it.

**Opus 5.6 · high** · Work solo. It comes after Phase 5c, and after the wrecks in Phase 3i.5. Phase 4b's currents can be added to it later.

**What the player asked for** (2026-12-23)

- **Obstacle courses** made from some of the new dangers, with high speed, currents, challenges, more points or fish, and faster music. They keep older children and young teenagers interested.

**Choices made by the coordinator** (the player can change them)

- **A choice, never a surprise** - A course starts with a ring of light in open water. Swim through it to start, or past it to carry on. In a player's very first game, the easiest course can come once they've come up for air three times (the player's choice, 24 December). The other two each open once the one before is finished. **To change when the first one comes, edit one number: `breaths`, at the top of `riding` in `rides.js`.** With 0 it can come as soon as the lesson is over.
- **About 45 seconds long** - A fast stream carries the turtle through gaps in nets, under hulls, round pillars and through a wreck, with rings and gold fish marking the best line.
- **Hard to master, easy to finish** - Hitting something slows the turtle and loses some of the bonus. It never ends the dive. Oxygen doesn't fall during a course.
- **Reasons to try again** - One to three stars, a best score for each course, and three courses that get harder.
- **Faster music** - It builds on the race music.

## Phase 5d tasks

- [x] Build the stream, the rings and three courses.
- [x] Test that each can be finished with keys, by dragging and by tilting, by a slow player too.
- [x] Add the stars and best scores, and keep them between dives.
- [x] Add the music.
- [x] Measure the frame times at full speed.
- [x] Add `?try=course`, with a number for each one.
- [ ] Player review.

## Progress log

### 2026-12-24 - steps along the way

- **Done** - the rules of the three rides and every value (`rides.js`), with stand-in players in `tests/rider.mjs`. Joined to `main.js`: the ring, the stream, oxygen and energy, scores and stars (`preferences.js`), the words, the small panel, the music (`ride-music.js`) and the first drawing (`ride-bodies.js`).
- **Next** - open it in a browser for the first time, then write the tests, then the simulation of how often a ring comes.
- **Half finished** - nothing has been looked at yet.
- **Later the same day** - seen in a browser for the first time, at 390 x 844 and 320 x 568, with no errors. The three rides, the ring, the nets, the rocks, the ship, the wreck and the result all show properly. `tests/rides.test.mjs` passes (14 tests): nothing can hold the turtle, whichever way the player steers, and someone who does nothing always comes out of the far end. **Next** - tests of the whole game with keys, dragging and a pretend tilt sensor, then how often a ring comes, landscape, reduced motion, sound levels and frame times. Nothing is half finished.
- **After that, same day** - tests of the whole game: every ride finished with keys, dragging and a pretend tilt sensor, a pause, the ocean book, closing the page, the end of the ten minutes, leaving at the side, the saved stars, and nothing else coming. All 956 tests pass. In 20 simulated dives of 6 minutes, with the real game code, a ring came once or twice in every one, first after about 2 minutes. **Next** - landscape, reduced motion, sound levels, frame times and polish. Nothing is half finished.
- **Finished, same day** - everything below. Nothing is half finished.

### 2026-12-24 - built

On the screen a course is called a "fast ride", because that's easier for a young child.

**What there is**

- **The ring** - A ring of light in open water, 36 m ahead and 6.5 m to one side, so a turtle that swims straight on goes past it. "Swim through the ring for a fast ride!" shows. It goes after 26 seconds. One, two or three gold lights on top say which ride it is.
- **The ride** - A stream carries the turtle along, and the player steers within it with the usual controls. The next ring is white and brighter than the others. The small panel shows the stars and fish so far, and how far along the turtle is.
- **The things in the way** - Gaps in nets, nets that hang or stand, ships at anchor (no engine sound), round pillars and an open wreck. They're made for each ride and none of the sea's own reefs, wrecks or fish move.
- **A knock** - The turtle loses 62% of its speed for about a second, and 5 fish of the bonus. It slides round whatever it hit, whichever way the player steers. The nets here never hold it.
- **The end** - The stars, the score and "New best!" or the best show for 4.5 seconds, clear of the bottom buttons.

**The three rides**

| Ride | Length | Speed | Rings | Narrowest gap | Most fish | Stars at |
|---|---|---|---|---|---|---|
| 1 | 380 m | 8.5 m/s | 12, 5.2 m wide | 6.6 m | 84 | 40% and 78% |
| 2 | 440 m | 10 m/s | 15, 4.5 m wide | 5.2 m | 105 | 50% and 84% |
| 3 | 500 m | 11.5 m/s | 19, 3.9 m wide | 4.4 m | 133 | 55% and 90% |

- **Time to react** - Things show from 78 m ahead and are clear from 64 m. That's 7.5, 6.4 and 5.6 seconds away at full speed. The turtle's shell is about 1.6 m wide where it touches things.
- **How a bonus compares** - A simulated player catches 47 to 155 fish in a 30-second race. A ride takes longer and gives 133 at most, so riding again and again isn't the best way to score.

**When a ring comes**

- **A first game** - After three breaths (`breaths`), as soon as there's room and nothing else is about. The lesson's breath counts and the one before the dive doesn't. A breath counts once it has filled the turtle's lungs (1 second). Never in the lesson. In 14 simulated first games one came in every game, 3.2 to 5.4 minutes in. The third breath was after 3.1 to 4 minutes.
- **Later games** - Due 30 to 80 seconds in, then 150 to 220 seconds after a ride, or 80 to 130 after a ring that was swum past. In 38 simulated games of 6 minutes one came in every game, first after 35 to 277 seconds.
- **It needs** 48 seconds of oxygen, 110 seconds of the ten minutes, 75 m from the beach, deep water and 12 m of room on both sides all along its way. How many fish were caught doesn't matter.
- **A game closed and carried on later** keeps its number of breaths. A game saved before they were counted has had enough. The saved dive's version is still 3, because older ones can still be read.

**Choices**

- **What waits** - Animals, races, challenges, boxes, the compass arrow, litter, nets, the guide and its words, from when the ring shows until the ride is over. The ring waits for all of those too, except the guide, which would be in the way for most of a beginner's game. The low oxygen warning, a shark or a net make the ring go.
- **Oxygen and energy** - Neither falls on a ride. A breath at the top still counts, and climbing works at once.
- **The ten minutes** keep running. A ring doesn't come if a ride might not fit, so a break never cuts one off.
- **A pause and the ocean book** hold everything. The stream takes 1.6 seconds to build up again afterwards.
- **Closing the page** brings the turtle back in open water, without the ride and with its fish.
- **Leaving** - Swim out of the side. The turtle keeps its fish and loses only the bonus for the rings.
- **Reduced motion** - The wisps of water stay beside the turtle, and there are no streaks, growing rings or wider view.
- **Without colour** - The next ring is told by its brightness, the stars by full and empty shapes, and the edges of a gap by light and dark floats. I judged this by eye and didn't use a colour-blindness filter.
- **The ocean book** has no line about it, because the ring says what to do.

**Tested with the real swimming**

- **Who gets what** - With keys, a good player gets 3, 3 and 2 stars for the three rides, and a child 2, 1 to 2 and 1. By dragging, a child gets 3, 2 and 2. A clumsy player gets 1 or 2 for the first two and 1 for the third, and someone who does nothing nearly always gets 1. Nobody gets stuck or leaves by accident. A ride takes 45 to 51 seconds.
- **Three stars in the third** can be done, but the good stand-in player mostly just misses them.
- **Ordinary games** - Ten simulated games of 5 minutes with no ring in them went exactly as in the version before, with the same path, oxygen, score and words.

**Measured on a Mac** at 390 x 844, with the graphics chip finished

- **Frame times** - 9.4 ms in the open sea, 9.7 with a ring and 9.2 on the third ride. The slowest 1 in 20 took 14.5 ms in all three. A ride adds about 12 draw calls.
- **No pause** - The nets, ropes and music are made one at a time while the ring is in view. The frame in which a ride starts has 5 ms of script, down from 15 to 20.
- **Music** - Through a filter like a phone's speaker, the ride is at -24 dB, the usual tune at -24 to -26 and the race at -29. Its horns and violins are louder than the race's for that reason. Music and effects together reach 0.72 of full, so nothing clips. The race's own music is unchanged. Nobody has heard any of it.

**For Phase 6** - New files to cache: `rides.js`, `ride-bodies.js` and `ride-music.js`.

### 2026-12-24 - Review

- No problems in the rides themselves. "Show me how" during a ride left its stars on the screen, which is fixed (see [3n](phase-3n.md)).
- An import that `ride-bodies.js` didn't use is gone.

## Waiting for the player

Add one of these to the end of the game's address, such as `turtle-tide.html?try=course1`. They save nothing. Try them on your phone if you can.

- **`?try=course1`, `?try=course2` and `?try=course3`** - Press "Swim!" and go through the ring, then through as many rings as you can. Let a younger child try the first and an older one the third.
  - Is the first easy enough for a first try, and is the third hard but fair?
  - Try the first without steering. Does it still feel safe?
- **Leave one** by swimming out of the side. Is it clear that you can?
- **Listen** on a phone, with the sound on. Is the music exciting, and can you hear the bell for each ring over it?
- **On the phone** - Is it smooth when the ride starts, and in the wreck?
- **A new player's first game** - Open the game in a private window and play until you've come up for air three times. Is that about the right time for the first ring?
