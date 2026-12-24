# Phase 4a. Waves in the shallows

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Goal** - Everything near the beach sways together, so the water feels alive.

**Opus 5.6 · high** · Work solo. The player gave the go-ahead on 2026-12-22.

The player asked for this on 2026-12-22, after playing Phase 2.4. They agreed the same day to split Phase 4 in two, so they can try the waves before the currents are added.

- **Moving together** - Small waves carry the turtle, fish, plants and sand back and forth in the same rhythm. The reefs' animals from Phases 3h and 3i move with them too.
- **Fades with depth** - It's strongest near the beach and gone in deeper water.
- **Bobbing at the surface** - Broad waves lift and lower the turtle slightly, and never take away a breath.
- **Gentle** - The player never has to fight the waves. They don't change energy, and steering feels the same as before.
- **One shared wave** - Work out the movement in one place that everything reads, with its values together. Phase 4b builds on it.

## Phase 4a tasks

- [x] Add the shared wave, and move the turtle, fish, plants and sand with it.
- [x] Fade it with depth and distance from the beach, with no visible edge.
- [x] Add the bobbing at the surface, and test that every breath still completes.
- [x] Check that catching fish, the arrow, reef collisions and the opening breath and dive still work as before.
- [ ] Check that watching it for several minutes isn't uncomfortable. Reduce it for reduced motion.
- [x] Compare it with the build before at both phone sizes, and measure frame times.
- [ ] Player review: does it feel like the sea, without getting in the way?

**Pass when** the shallows clearly move as one, the deep stays calm, and the game is no harder to play.

## Waiting for the player

Add one of these to the end of the game's address, such as `turtle-tide.html?try=waves`. They save nothing. Try them on your phone if you can, for a few minutes each.

- **`?try=waves`, the waves.** It starts in the shallows facing a reef. Swim slowly round it, then come up and stay at the surface.
  - Does it feel like the sea, and does steering feel the same as before?
  - Do you or anyone else feel at all queasy after a few minutes? This matters most, because a test can't tell.
- **`?try=waves&waves=0`, the same place with still water.** Swap between the two.
  - Is the difference big enough to notice, or too much?
- **`?try=reef` and `?try=life`, other places near the beach.** `&waves=0` works with these too.
  - Do the fish, soft corals and sand look as if they move with the turtle?

If your phone is set to reduce motion, there's only a quarter as much and the camera doesn't sway at all.

## Progress log

### 2026-12-24 - Built and tested, waiting for the player

`surge.js` has the shared wave with all its values, and `tests/surge.test.mjs` tests it without a browser.

**The wave**

- Two waves run in towards the beach. One comes every 7 seconds and moves the water 40 cm each way. A small one comes every 4.9 seconds and moves it 10 cm, so it doesn't repeat exactly. They're chosen by eye and by keeping the speed well under the turtle's own, and aren't from a source.
- It's full strength up to 24 m from the beach and gone by 56 m. It's full strength down to 4 m deep and gone by 16 m. Sharks and jellyfish come no nearer than about 52 m, where it moves less than 2 cm.
- The water always comes back to where it was, so nothing drifts away.
- The surface goes up and down by up to 14.5 cm more than before, and is highest as the water goes in.

**What moves**

- The turtle, gold fish, fish in races, reef fish, companion fish, curious fish, rays, divers, bubbles, specks and the lesson's rings move with the water. Reef fish that hide or feed move about a third as much, and those that stay by their own coral move 60%.
- Soft corals, sea fans and the seahorse's plant bend, and their roots stay still. The ridges in the sand stay still too, and a faint pattern of loose sand slides over them.
- Hard coral, rocks, wrecks, crabs, octopuses, moray eels and strong swimmers don't move with it.
- Next to a rock the water can push the turtle along or away, but not closer.
- The camera sways 45% as much as the turtle, doesn't tilt, and doesn't go up and down with the broad waves. With reduced motion there's a quarter as much for everything and the camera doesn't sway.
- `flow` gives where the water has moved to and how fast it's going, and the shader function `surge` gives the same place. Phases 4b and 4c can use both.

**Results**

- All 851 tests pass.
- 300 swims of 30 seconds after fish, with the wave and without: 3,490 fish and 3,481. The first took 5.1 seconds in both. The turtle was never inside a rock's clearance or the sand, and never stuck.
- 1,000 climbs for air from random places and times: every breath finished without a break, and none reached the air more than 0.01 seconds later than in still water.
- Four minutes at 390 x 844 and two and a half at 844 x 390, swum by script with the real keys: no jumps, no errors, never stuck. The turtle swayed over a range of 0.92 m from end to end, and the camera 0.42 m. The water's usual speed was 0.2 m a second and the most was 0.72, while the turtle swims at 3.4 or more. With reduced motion the turtle's range was 0.22 m.
- The start screen, the opening breath and dive, the first steps of the three lessons, the pause map and the ocean book opened with no errors and looked right.
- Frame times on this computer with the drawing finished, at the reef and in the opening:

| Size | Before | With the wave |
|---|---|---|
| 390 x 844 | 11.5 and 12.8 ms | 12.2 and 10.4 ms |
| 844 x 390 | 13.5 and 14.7 ms | 11.7 and 11.6 ms |

These vary by about 2 ms from run to run, so there's no difference to see.

**Choices**

- Under the water it only moves things sideways. That's simpler, and is easier on the eyes.
- The older study views keep the water still, so they look as they did.
- The people who play in the tests feel the wave too. That changes the path of every dive, so three tests that depended on luck were loosened. One allowed no touches from a race's shark in 30 dives and now allows one. In about 1,400 races, that happened four times with the wave and two or three times in still water. Another wanted a challenge for every dive and now wants three for every four. There were 28 in 24 dives both with the wave and without. The third checked that the turtle stays exactly still while a dive counts down again, and now allows half a metre.

**Not checked**

- Whether it's comfortable to watch, so that task isn't ticked. Only the amounts were measured.
- A real phone, such as the Samsung A16.
- How far the fish move was worked out in the tests and seen in pictures, and not measured in the browser. A gold fish moves up to 50 cm each way.
- A meeting with divers, a race and a whale weren't watched in the browser. Their tests pass, and they're mostly in water too deep for the wave.
- `surge.js` has to be added to the files kept for playing offline, in Phase 6.

### 2026-12-24 - Code review

All 862 tests pass. The opening, `?try=waves` and `?try=kelp` opened with no page or shader errors, at one phone size each.

- **Fixed: the turtle could sink into a reef while it waited.** The water still moves it on the start screen and in the countdown after the ocean book, but nothing lifted it over the coral or the sand. Beside a steep reef near the beach it could sink up to 0.8 m in three seconds, then jump up as the dive went on. `hover` in `swim.js` now lifts it as it waits.
- **Fixed: the view could jump by up to about 25 cm** when reduced motion was turned on in the middle of a dive. The camera now settles over a second or so, along with the waves. The most it could jump was worked out from the values, and not seen on a screen.
- Both have a test in `tests/surge.test.mjs`.

### 2026-12-24 - twice as strong

The player swam round for a few minutes and saw nothing different, then asked to try it twice as strong. The new values are in `surge.js`:

- **The water** moves up to 80 cm each way for the main wave and 20 cm for the small one, at up to about 1 metre a second. The surface goes up and down by up to 26 cm.
- **The camera** follows 22% of the turtle's sway in place of 45%, so its own movement is about the same as before and the turtle's is easier to see.
- **Sea fans** bend more, at .9. Soft corals bend twice as far, because the water does.
- **With reduced motion** it's as gentle as before.
- **The kelp forest** moves as it did, because its own share is halved.

All 1031 tests pass. In `tests/surge.test.mjs`, the limits on how far and how fast the water goes are higher to match. The checks that it never pushes the turtle at a rock, holds it or slows a climb for air are unchanged.

It was looked at for a few seconds at 390 x 844, where the turtle can be seen swinging from side to side. Whether it's comfortable is for the player to say.
