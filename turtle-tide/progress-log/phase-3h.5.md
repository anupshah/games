# Phase 3h.5. A sense of distance on the map

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#distance-on-the-map-and-choosing-where-to-go-2026-12-23) · [The 3D map](phase-3h.3.md) · [Progress log](#progress-log)

## Plan

**Goal** - The map of a turtle that's far out looks far out.

**Opus 5.6 · medium** · Work solo. Start it once 3h.4 is finished, because both change `tank.js`.

**What the player asked for** (2026-12-23)

- "The map is better - seems very close to shore, everything."
- "would it have made the shore line thinner if that had happened, and each reef/wall I passed even smaller, to get a sense of that distance."

**Why it looks close** - `view` in `chart.js` zooms out as the turtle swims further, from 270 metres at the least to 709 metres when it's 520 metres out. But the beach always takes up the same strip (`charting.sand`), and every reef and pillar is drawn the same size. So every map looks about the same distance from the shore.

**Choices made by the coordinator** (the player can change them)

- **The beach and palm shrink with distance** - Close in, they look as they do now. Far out, the beach is a thin line of sand with a tiny palm.
- **Reefs and pillars shrink too** - Not all the way to their true size, or they'd be specks. A place must still be recognisable at the furthest distance a child is likely to reach.
- **More of the way shows** - Smaller places need less room, so more of the ones the turtle passed can be shown (`charting.apart`), and they make a trail back to the beach.
- **The turtle and "You are here" stay the same size**, so a child still finds them at once.
- **It grows smoothly** - Two pauses a few metres apart look nearly the same.

**Not in this phase** - Numbers, a scale bar, and showing animals or wrecks.

## Phase 3h.5 tasks

- [x] Compare pictures of the map at about 60, 250, 520 and 900 metres out, before and after, at both phone sizes. They should be easy to put in order without being told. They are for me, but nobody else has tried.
- [x] Shrink the beach, palm, reefs and pillars with distance, and show more places.
- [x] Check that places don't cover each other, the turtle or "You are here", with few places and with many. The words still cover a place or two when many are close together, as they did before.
- [x] Measure the first pause and later ones against Phase 3h.3, because more places are drawn. I measured against `b1a9197`, which has the same map with the turtle facing the way the screen does.
- [ ] Player review.

**Pass when** the player can tell from the map alone whether they're near the beach or a long way out.

## Choices made while building it

- **It starts about 190 metres out** - Closer than that the map doesn't zoom out, so nothing shrinks and it looks as it did.
- **The beach and palm shrink as much as the sea does** - At 250 metres the beach is about three quarters of its full height, at 520 a bit over a third, and at 900 under a quarter. The foam and ripples along its edge shrink with it. It stops shrinking about a kilometre out, so there's always some beach.
- **Places shrink less** - They're about 60% of their full size at 520 metres and just under half at 900. A true scale would make them specks.
- **Fewer, larger, brighter corals on small places** - Otherwise they turned into dull blue lumps, and a full map ran out of room for corals.
- **The gaps shrink a little less than the places** - With many places, equal gaps looked cluttered at 900 metres.
- **The turtle, its beam and the words don't change.**

The values are in `charting` in `chart.js`: `places`, `gaps` and `tiniest`.

## What I measured

Times from pressing pause until the map is on screen, in Chrome on the Mac at 390 x 844 with many places, at 520 and 900 metres. The slowed times are from four runs of four pauses each, and the others from three.

| | Before | Now |
|---|---|---|
| First pause | 27 to 29 ms | 29 ms |
| Later pauses | 24 to 29 ms | 24 to 27 ms |
| First pause, processor 6 times slower | 46 to 47 ms | 50 to 54 ms |
| Later pauses, processor 6 times slower | 25 to 32 ms | 29 to 34 ms |

The computer was less busy than when I timed Phase 3h.3, so don't compare these with that table.

## Checked

- All 601 tests pass on a copy of `b1a9197` with only this phase's files. Two are new: things shrink with distance, and they do it smoothly.
- Dives at 320 x 568, 568 x 320 and 1440 x 900, with three pauses, turning the phone, carrying on, finishing and a replay.
- The dive's picture is exactly the same before and after a pause, and the compass's two pictures are the same as before this phase.
- 36 pauses from 30 to 1,300 metres out, in the middle and off to one side. No place lost its coral.

**Not checked** - Safari, Firefox, any phone, a child, and this phase together with the animal changes being made at the same time.

## Waiting for the player

The addresses need the same Wi-Fi as the Mac, and only work while it's on. `out=` only exists in these previews. It starts the dive that many metres out.

1. On the phone, open each of these, press Play and then pause:
   - `http://192.168.1.36:65120/turtle-tide.html?try=map&out=60`
   - `http://192.168.1.36:65120/turtle-tide.html?try=map&out=250`
   - `http://192.168.1.36:65120/turtle-tide.html?try=map&out=520`
   - `http://192.168.1.36:65120/turtle-tide.html?try=map&out=900`
2. Do the last two feel a long way from the beach? Can you still tell what the reefs and pillars are?
3. Use `try=places` instead of `try=map` for many places. Is 900 metres too crowded?
4. To compare with the map before, change 65120 to 65116.
5. Show a child the four maps in a mixed-up order, and ask which turtle is furthest from the beach.

## Progress log

- The beach, palm and places shrink with distance, and more places show. Tested, timed and pictured at all four distances. It's ready for the player.
- Checked by the coordinator together with the humpback's face, on `dc60872`. All 610 tests pass. Played 520 metres out at 390 x 844 and 844 x 390, and near the beach at 390 x 844, with a pause and carrying on. No page errors.
