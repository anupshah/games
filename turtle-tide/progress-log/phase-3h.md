# Phase 3h. A proper reef

[Overview and handoff](../PLAN.md) · [The player's review](review-after-3d.md) · [Progress log](#progress-log)

## Plan

**Goal** - Now and again the turtle comes to a real coral reef, full of colour and moving sunlight.

**Opus 5.6 · high** · Work solo.

Read the player's own words in [the review](review-after-3d.md) first. They win over this plan where the two differ.

**What the player asked for** (2026-12-22, after playing Phase 3d)

- **A real reef** - Lots of coral along parts of the sand or in the shallows, with a great deal of colour and vibrancy.
- **Shimmer** - Sunlight plays over it.
- **Keep the pillars** - The pillars with coral on them are great. The proper reef is an addition, found now and again.

**Choices made by the coordinator** (the player can change them)

- **Where** - One reef close enough to the start to be found in the first dive, and others now and then further out. They stay in the same place in every dive, like the other landmarks.
- **What makes it a reef** - A wide, continuous bank with ridges, gullies and overlapping coral of many kinds and sizes, not separate pieces on bare sand.
- **Room for Phase 3i** - Leave gaps, overhangs and open water where schools of fish can swim.
- **Room for Phase 3k** - Make it easy to turn a small patch of coral white, because that phase adds a few bleached patches. Every reef in this phase is healthy.
- **Speed on a phone** - Share shapes and draw them in batches. Offer less detail at low quality, but keep the colour.

## Phase 3h tasks

- [x] Study pictures of real shallow reefs, then build the reef bank and its coral.
- [x] Add moving sunlight across the coral, brightest near the surface.
- [x] Place the reefs, and keep the climb to air open above every one of them.
- [x] Make collisions match what the player sees, including at the race speed from Phase 3f.
- [x] Compare pictures from the player's view with the present reef at both phone sizes.
- [x] Measure frame times and draw calls against the Phase 3g build.
- [ ] Player review.

**Pass when** someone shown one picture says "coral reef", and it runs as smoothly as the build before it.

## Waiting for the player

The preview is at `https://192.168.1.36:64781`, on this computer and on the same Wi-Fi. Start each address below with that. It uses https, so tilting works on a phone, and the browser warns about the certificate as before.

- [x] **Does it say "coral reef" straight away?** The player said "Looks great" on 2026-12-23. Open `/turtle-tide.html?try=reef` and press Swim. It's a real dive that starts in front of the nearest reef. Swim straight on.
- [ ] **Can you find it yourself?** Open `/turtle-tide.html` for an ordinary dive. After the start, turn right past the pillars. The first coral is about 25 m away. There's another reef about 40 m to the left.
- [ ] **Is there enough shimmer and colour, or too much?** Look at the light moving over the coral in `?try=reef`.
- [ ] **Does swimming over it feel right?** Dive onto the coral, and try a race over it. The turtle is lifted over the coral and never bumps into it.
- [ ] **Do you like the deep reef?** Open `/turtle-tide.html?at=135&x=-66&heading=0&depth=4`. It rises out of the blue, and it's hard to see until the turtle is quite close. Is that a nice surprise, or too easy to miss?
- [ ] **How often should reefs come?** They're about 210 m apart along the shelf, with patches near the beach and one for most 216 m squares of deep water.
- [x] **A mid-range phone** - Whether it runs smoothly. On 2026-12-23 it was smooth on the player's high-end phone, and they noticed no lag on a Samsung Galaxy A16 4G. They didn't say how long it took to load.
- [ ] **A child** - Whether they notice the reef without help.

## Progress log

### 2026-12-23 · Built, waiting for the player

**What's there** - Four kinds of wide reef, each a continuous bank with 1,900 to 7,600 pieces of coral on it. There are ten kinds of coral: tables, brain coral, antlers, fingers, round heads, plates, whorls, soft coral, sponges and fans.

- **Headland** - Runs out to sea beside the opening, on the right, and down the slope into the blue. It has ridges with gullies between them.
- **Terrace** - Wider and shorter, on the left of the opening.
- **Garden** - A round patch on the sand towards the beach.
- **Mount** - Rises from the deep to about 5 m below the surface.

The headland, the terrace and one garden are close to the start. More headlands and terraces are along the shelf, more gardens are near the beach, and mounts are further out. They're in the same place in every dive.

**Choices made**

- **A reef is part of the seabed.** The turtle is lifted over it as it is over the sand. So a reef never blocks the way sideways, and there's always at least 1.7 m of water for the turtle above it.
- **The turtle never touches the coral.** Its middle stays about .7 m above the coral, and it starts to rise a little before a steep side.
- **No gold or orange-gold coral**, because gold means fish to catch. About a fifth of the coral has quieter colours, which make the rest look brighter.
- **The ground between the coral is painted as small coral**, so a reef still looks full where the pieces are too far away to draw.
- **Sunlight** - Two nets of light slide over each other on the coral. They're brightest near the surface and fade with depth.
- **Race fish can be a little higher or lower than a reef in the way.** A line to them can pass up to 1 m under where the reef lifts the turtle. With less than that, a race beside a mount once had nothing ahead for about a second.
- **All four kinds are built as the game loads**, which takes about a quarter of a second here in Node. Building a mount as it came into sight could have caused a stutter.
- **The present pillars and gardens haven't changed.**

**Where to change things**

- `growth` in `coral-reef.js` - how close the turtle gets, the steepest lift, and the sizes and spacing of the coral. `kinds` in the same file sets the size and depth of each kind of reef.
- `siting` in `reef-places.js` - where the reefs are and how often they come.
- `look` in `coral-bank.js` - colours, shimmer, and how far away coral is drawn at each quality.

**For the next phases**

- **3h.1, the map** - `reefsNear(point,range)` in `reef-places.js` gives every reef near a point, each with an `id` that never changes.
- **3i, schools of fish** - `hollowsOf(place)` gives open water beside the coral, with the depth of the ground and of the coral around it. Each kind of reef has at least eight of these.
- **3k, bleached coral** - `bleached` in `coral-bank.js` turns one patch white. Its four values are the middle (x and z), the radius, and how white it is from 0 to 1. It's off now, and it hasn't been looked at switched on.

**What real reefs look like** - Pages and pictures were only viewed, and nothing was downloaded.

- Wikipedia, "Spur and groove formation", "Fringing reef" and "Acropora" - ridges run out to sea with sandy gullies between them, the top is shallow and flat, and the front is steep.
- [NOAA, Coral reef ecosystems](https://www.noaa.gov/education/resource-collections/marine-life/coral-reef-ecosystems), with James Watt's photo of Rapture Reef - big flat tables over small round heads, with dark gaps and hardly any bare ground.
- The Unsplash search results for "coral reef" - pale growing tips, and ridges outlined against the blue.

**Checked**

- **Tests** - All 446 pass, 14 of them new. Two older tests now swim where there's no reef in the way: one in `passage.test.mjs` is shallower, and the sand slope in `race-safety.test.mjs` is further along the shelf.
- **The way up** is open from 30 places on each of 10 or more reefs, and the turtle can swim straight out on any of 16 headings at its usual speed.
- **At a race speed**, in 392 seconds of swimming over coral, the turtle's middle was never closer than .70 m to the coral. The fastest it was lifted was 11.2 m/s. Its own climb is 9 m/s. At the usual speed the fastest was 8.1 m/s.
- **Fish, races and animals** keep out of the reefs in the tests, and no clear line for the arrow goes through one.
- **Pictures** - The headland and a mount were looked at from near and far, at 390 x 844 and 844 x 390. The terrace and the garden were only looked at in 844 x 390. The headland and the terrace were also looked at on low quality. The opening pillars look as they did.
- **Played in the browser** - A dive from `?try=reef` went over the reef, up for air above it and out to the blue. There were no page errors.

**Frame times** - Compared with the Phase 3g.1 build on this Mac, taking turns, with no tests running. Each is the middle time for a whole frame, waiting for the graphics to finish. The browser was covered by another window, so a script drove the frames. The two builds were compared at their busiest views, because the older one has no reef.

| Size and quality | 3g.1, opening shelf | 3g.1, first wall | This build, over the headland | This build, beside a mount |
| --- | --- | --- | --- | --- |
| 390 x 844, high | 5.0 and 5.4 ms | 5.2 and 5.4 ms | 5.5 ms | 4.6 ms |
| 390 x 844, low | 2.3 ms | 3.3 ms | 2.6 ms | 2.7 ms |
| 844 x 390, high | 5.2 ms | 5.3 ms | 5.5 ms | not measured |
| 844 x 390, low | 3.1 ms | not measured | 3.7 ms | not measured |

- **Draw calls** - 104 over the headland at 390 x 844 on high, against 84 at the opening shelf in 3g.1. On low it's 60 against 43.
- **Triangles** - 1.66 million over the headland, against 1.63 million at the opening shelf in 3g.1.
- **The opening shelf in this build** takes 5.2 ms, with 100 draw calls, because the new reefs can be seen from it.
- **Swimming up to a mount** for 672 frames, the longest the processor took for one was 6.6 ms.
- The sunlight on the coral was made stronger after these were measured. Over the headland at 390 x 844, that build then took 5.5 ms on high and 2.7 ms on low.

**Not checked** - A phone, its frame times and its loading time. Safari and Firefox. A child. A shark, a race or a nudge over a reef was tested but not looked at in the browser.

**For Phase 6** - The new files to cache are `coral-bank.js`, `coral-forms.js`, `coral-reef.js`, `reef-places.js` and `sand.js`.

**Preview** - Port 64709, from `/tmp/turtle-tide-3h-64709`, with these changes uncommitted on top of 08cc3f6. The Wi-Fi address was checked with curl only.

**Next** - The second version of the danger music, then 3f.3, 3g.2 (the code review) and 3h.1.

### 2026-12-23 · Coordinator's check

All 446 tests pass. Looked at the headland at 844 x 390 and 390 x 844, and the mount at both. Played in the browser: a dive over the headland, a breath above the edge of it with low oxygen, pause, and a race that started over it at 11 m/s. The turtle's middle was never closer than .72 m to the coral, and there were no page errors. Frame times weren't measured again, because other work was running on the computer.

For the code review: the comment beside `climb` in `race.js` says the seabed never lifts the turtle faster than 9 m/s, but over a reef it reached 11.2.
