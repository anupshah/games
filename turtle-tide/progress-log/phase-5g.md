# Phase 5g. The great current

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#fast-courses-nets-and-new-ideas-2026-12-24) · [Progress log](#progress-log)

## Plan

**Goal** - A huge river of fast water runs through the open sea. The turtle can join it, be swept along and swayed round and round, and leave whenever the player likes.

**Opus 5.6 · high** · Work solo. It comes after Phase 5f and uses the same stream and vortex. It has no obstacles, stars or end to reach.

**What the player asked for** is in the link above. They mentioned a film as an example of the feeling. Copy nothing from it: no characters, names, words or music.

**Choices made by the coordinator** (the player can change them)

- **Its own phase** - It's a place to visit, while [Phase 4b](phase-4b.md) is about gentle currents that help or push. Look at 4b again once this is built, because less of it may be needed.
- **Joining** - Swim in at its start, or through its side. The side has a splash of bubbles, and then the water takes the turtle.
- **Riding** - The water carries the turtle fast and rolls it gently round the middle of the stream. Steering still works.
- **Leaving** - Swim out through the side with another splash, and swimming is back to normal at once. Climbing for air always works.
- **Company** - Fish and other turtles ride it too.
- **Reduced motion** - The same path without the rolling.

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

- **Joining** - Press "Swim!" and swim straight on for about 7 seconds. Does it look like a river from outside, and does going in feel like a splash into fast water?
- **The roll** - Ride for a while without steering. Does it feel good, and does it make anyone queasy? If it does, `rolls` and `sways` in `current.js` make it slower and smaller.
- **Leaving** - Steer to one side until you're out. Then go back in, and hold up for air. Are both easy, with keys, by dragging and by tilting?
- **The sound** - Nobody has heard the rushing water or the splashes yet. Are they right, and as loud as they should be on a phone?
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
