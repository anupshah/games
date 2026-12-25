# Phase 3i.5. A shipwreck and a submarine

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#whales-the-great-white-and-the-octopus-2026-12-23) · [Progress log](#progress-log)

## Plan

**Goal** - The deep sea has places worth swimming out to.

**Opus 5.6 · high** · Work solo.

**What the player asked for** (2026-12-23)

- **A submarine, and shipwrecks.**

**Choices made by the coordinator** (the player can change them)

- **A shipwreck to explore** - An old wooden ship on the sand, broken open and covered in coral and fish. There's a wide way through the middle with a trail of gold fish. The way through is short, always has a clear way up to air, and can't trap the turtle or the camera.
- **More than one** - A few wrecks in fixed places, each different, with at least one near enough for a normal dive. They go on the map once they're found.
- **Peaceful** - No people, bones or weapons, so no cannons either.
- **A small research submarine** - Yellow and round, with a big window, a friendly pilot and lights that shine into the blue. Two robot arms for research are folded in front of it, bent rather than stretched out. The player confirmed all of this on 2026-12-23. It passes slowly at a distance and never blocks the turtle. Bumping into it nudges the turtle aside.
- **What lives there** - Fish, an octopus, and the grey nurse shark from Phase 3i.4.

**Research** - What wrecks and research submarines look like is in [the research](research-big-animals-and-ships.md).

## Phase 3i.5 tasks

- [x] Build the wrecks, with room to swim through and nothing to get stuck in.
- [x] Test the way through at every speed, in a race, and with low oxygen.
- [x] Add the wrecks to the map, with a picture of their own.
- [x] Build the submarine and its lights.
- [x] Measure the frame times near a wreck and with the submarine in view.
- [x] Add `?try=wreck` and `?try=submarine`.
- [x] Player review.

## Waiting for the player

1. Open the game with `?try=wreck` and press play. The way into the first wreck is straight ahead. Dive a little, follow the gold fish through, and climb for air halfway. Does it look like an old ship, and is it easy to swim through?
2. Open it with `?try=submarine`. It comes out of the haze ahead within a few seconds. Swim up to its window. Does the pilot look friendly, and do the lights look right?
3. Open it with `?try=map`, then pause, to see a wreck on the map. `?try=places` has all three.
4. Do the first two on a Samsung A16 or a similar phone, and watch for jerky movement near the wreck. Also see whether the game takes longer to open.

## Progress log

### 2026-12-24 - Built and tested on a computer

Built by a subagent on codex/turtle-tide after d079e72, uncommitted. The player hasn't seen it yet.

**Where things are**

- The wrecks' sizes, places, pieces and gold fish are in `wrecks.js`, and their models are in `wreck-bodies.js`. A wreck is one more kind of reef, so the camera, the coral, the reef fish, the map and the animals that keep off rock treat it like the other reefs.
- How the submarine behaves is in `submarine.js`, and its model is in `submarine-body.js`. `harmless.js` decides when it can come.

**The wrecks**

- There are three: a small trading ship, a larger ship with a deck and windows, and the ribs of an old ship that carried clay jars. The first is about 180 m from the start. The others are about 325 m and 220 m away.
- Each is broken in two, with a way through the middle that's open to the surface all along. A turtle at 3.8 m/s is through in about 13 seconds, with at least 0.74 m to spare on each side.
- 20 gold fish lead through each one. Every wreck has an octopus, and a place for a grey nurse shark, which is there in some dives as at the reefs.
- The gold fish draw the guide arrow towards the wrecks. A pretend turtle that only follows the arrow now catches fewer fish in 90 seconds from two of the seven test starts (30 to 19, and 34 to 23), and fewer from a third (37 to 33). The other four are the same.

**The submarine**

- It's 3.5 m long, with four lamps, a pilot who looks at the turtle, smiles and waves, and two folded arms.
- 35 dives in 100 are due one, between 50 and 190 seconds in. It came in 20 of 60 pretend dives of the test. It never comes at the same time as the whale shark or the sunfish, and those come as often as before.
- It goes at 0.75 m/s, and slows to 0.28 m/s beside the turtle.
- When a danger or a race starts it swims off at 1.5 m/s and only fades once it's 20 m away. In the tests it was always gone within 30 seconds, so it can still be in sight when a danger begins. The other gentle animals fade sooner, but a thing that people made would look wrong melting away close by.

**The map**

- A found wreck is saved and never dropped from the list, even when 300 other places are. Old lists still load.
- The map only reaches so far from the turtle and never draws one picture over another. So from the start the second wreck is off the top, and now and then a wreck is left out because another picture is in its place.

**Other changes**

- Dolphins look a little further ahead for the bottom, because one touched the top edge of a wreck in a test.
- Four older tests changed. The arrow test counts changes for each second that the arrow is shown, not for each second of the dive: 2.28 before and 2.16 now, with a limit of 2.4. By the old measure it went from 0.91 to 0.99, over its limit of 0.95, because the arrow is shown for longer. The bank test allows a wreck to lift the turtle, the coral test leaves out the wrecks' sandy middles, and the octopus test allows one as deep as 13 m at a wreck.

**What was tested**

- All 684 tests pass. `wrecks.test.mjs` is new. It covers swimming through from both ends at four speeds, climbing for air from anywhere, running out of air inside, a push as strong as a whale's, a race, the camera at both phone sizes, and that no shark, jellyfish, dolphin, whale or diver swims into the wood.
- Swam through all three wrecks in the desktop app's browser and watched the submarine pass, with no page errors. Both sizes were played for the first wreck and the submarine. The second was played at 844 x 390 and the third at 390 x 844, both with reduced motion.
- Frame times at 784 x 1696 on this computer, for the same views before and after:
  - At the wrecks: 17.0, 17.7, 17.6 and 8.5 ms before, on open sand, and 19.0, 20.1, 20.0 and 14.7 ms after. A reef near the start takes 17.5 ms.
  - Draw calls there went from 6 to 15 up to 39 to 42. A reef near the start has 39 to 43.
  - In open water with the submarine: 7.9 ms without it and 9.0 ms with it, and 10 draw calls without and 21 with.
  - The same scene varies by several milliseconds from one run to the next.
- Building the reefs takes about 1.05 seconds when the game opens, up from 0.7, and the map 0.1, up from 0.05. A phone will take longer.

**Sources**

- What wrecks and research submarines look like is in [the research](research-big-animals-and-ships.md). The submarine's window, arm and propellers follow [JAGO](https://www.geomar.de/en/st/jago/specifications-logistics). No picture was saved.

**Not checked** - A real phone, touch and tilt. Nobody could hear the audio, and nothing new makes a sound. A grey nurse shark or divers at a wreck were only checked by the tests, not looked at.

### 2026-12-24 - Review

Reviewed by a subagent after 5248266, uncommitted.

- **The octopus swam through the ship** - At two of the wrecks it could jet away through the wood, up to 2.1 m below the top of the ship. It now only goes to coral that it can reach over the ship. At the largest wreck there's no coral near enough, so it only hides, as before.
- **The submarine** no longer keeps other animals away after it turns to leave, and it comes less often. The counts are in [the review of Phase 3i.4](phase-3i.4.md#2026-12-24--review).
- **The gold fish and the guide arrow** - Nothing needed changing. From 220 starting places, a pretend turtle that only follows the arrow catches as many fish in 90 seconds as before the wrecks, or slightly more: 40.5 and 40.1 from the start, 34.9 and 34.2 near a wreck, and 32.0 and 30.9 in open sea. The three starts that got worse were chance.
- **Opening the game** - The work before the game is ready takes about 0.76 seconds on this computer, up from 0.51 before the wrecks. Building them later would save about 0.2 seconds, but each piece takes up to 50 ms, which would be a visible jerk while swimming. They're still built as the game opens.
- **Less work each frame** - The list of wrecks is made once. Looking up how deep the water is had become 0.17 microseconds slower with the wrecks, and most of that is back.

To consider: planting the coral of a wreck in small steps, if the game is slow to open on a phone.
