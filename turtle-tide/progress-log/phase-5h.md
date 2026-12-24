# Phase 5h. Swimming with other turtles

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#fast-courses-nets-and-new-ideas-2026-12-24) · [Progress log](#progress-log)

## Plan

**Goal** - Now and then a few other turtles come by. They swim along with the player, wave, and go their own way.

**Opus 5.6 · medium** · Work solo. It follows the way the dolphins visit in `pod.js`.

**Choices made by the coordinator** (the player can change them)

- **Who they are** - Olive ridleys like the player's turtle, in slightly different sizes and colours, so the player always knows which one is theirs.
- **What happens** - They come alongside, everyone waves, they swim together for a while, then wave goodbye and turn away.
- **What it teaches** - A "What is this?" box about turtles meeting at sea, with sources checked.

## Phase 5h tasks

- [x] Add the turtles, the swim together and the waves.
- [x] Test that they never bump the turtle, block its way to air or arrive during something else.
- [x] Add the box and its picture, and a link to try it.
- [ ] Player review.

## Waiting for the player

Add this to the end of the game's address: `turtle-tide.html?try=turtles`. It saves nothing.

- **The visit** - Press "Swim!" and swim straight on. They come after about 4 seconds. Does it feel like the dolphins, and does it last long enough?
- **Which one is yours** - Can you always tell at once?
- **The waves** - Can you see each one wave hello, and later goodbye, on a phone's small screen?
- **The box** - Press "What is this?" and check the words. They're in `animal-facts.js`.
- **How often** - In ordinary dives they come about half as often as the dolphins. Is that enough?
- **On the phone** - Is it still smooth while they're near?

## Progress log

### 2026-12-24 - built, and waiting for the player

**What happens** (`turtles.js`, with every value at the top)

- Three to five come from one side, 43 metres away, and three on a slower phone. Each waves hello in turn, about 2 seconds apart, and the player's turtle waves back with the flipper on that side.
- They swim along for 9 seconds, wave goodbye a little more quickly, and turn off ahead, each its own way, until the water hides them. A visit takes about 35 seconds.
- One goes up for a breath if the turtle is no deeper than 7 metres. It has bubbles and rings on the water, but no sound.
- They go at once for low oxygen, a breath, a danger, a race or a tight space, or when the turtle turns right round.
- There's no new sound, so nothing approved has changed.

**How they're drawn** (`turtle-bodies.js`)

- The player's own turtle is put together as one mesh of 13,600 triangles, with the same paints and the same strokes (`motion.js`). Each other turtle is one draw.
- They're 64% to 97% of its size, and blue-grey, brown, dark green, lilac or plum. The player's is the biggest and the brightest green.
- `turtle.js` now shares its shapes, paints and flipper turns. How the player's turtle looks and moves is meant to be the same.

**For Phase 5g** - `swimming` makes a turtle and `stroking` turns the way it moves into strokes and turns. Pass a list of them to what `turtleBodies` returns.

**How often**

- The first is due after 60 to 90 seconds, then 110 to 160 seconds after a visit. They keep at least 30 seconds from the dolphins on either side.
- When something has been in the way of the dolphins, the turtles may come first, as long as they haven't had more visits. The dolphins then wait 30 seconds more.
- In 120 simulated dives of about 8 minutes, before and after:

| | Before | After |
| --- | --- | --- |
| Turtles | - | 62 |
| Dolphins | 141 | 148 |
| Rings | 61 | 69 |
| Ships | 16 | 17 |
| Races | 185 | 175 |
| Harmless animals | 86 | 75 |
| Leaping whale | 21 | 17 |

- The nearest turtle and dolphin visits started 53 seconds apart. The last three rows are a little lower, by about as much as runs differ by chance.
- Coming as often as the dolphins would need them to take turns from something else, so they come about half as often.

**The words** - Olive ridleys mostly live alone (National Wildlife Federation). Thousands nest together in an arribada, and mothers usually go back near where they hatched (NOAA Fisheries).

**Results**

- **Looked at** at 390 x 844 and 844 x 390: coming, waving, swimming along and leaving, and the page in the ocean book. There were no errors from the game.
- **Frame time** at 390 x 844 with five of them near: 10.0 ms with them drawn and 9.1 ms without, taking turns frame by frame. Nothing is drawn when they're away. The first frames took 15.5 ms at most, and ordinary ones just before took up to 20. Making the shape takes about 5 ms as the page loads.
- **Tests** - `tests/turtles.test.mjs` is new, and `tests/main.test.mjs` has a visit in the whole game. The full set ran once at the end: 1007 tests in 68 files, with 2 failures. One was the number of files that the loading bar in `turtle-tide.html` counts to, which is now 136, and `tests/hud.test.mjs` passes. The other, how often a first game gets a ring, depends on chance: it needs 4 of 6. Run four more times each, this version got 6, 4, 5 and 6, and the version before got 4, 3, 5 and 5.
- **For Phase 6** - `turtles.js` and `turtle-bodies.js` are new files to cache.
- **Not checked** - A real phone, reduced motion in the browser (nothing about them changes with it), and the player's own turtle side by side with the version before.
