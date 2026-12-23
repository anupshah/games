# Phase 3h.3. A 3D map

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#a-3d-map-and-real-electricity-2026-12-23) · [The map so far](phase-3h.2.md) · [Progress log](#progress-log)

## Plan

**Goal** - Pausing shows a small 3D model of the sea the turtle is swimming in, so the map feels like part of the same world.

**Opus 5.6 · high** · Work solo. It comes after 3i.2, because both change `main.js`, and before 3i.3.

**What the player asked for** (2026-12-23) - The map from Phase 3h.2 is okay, but still looks a bit cartoonish. They wondered whether it should be 3D, and weren't sure how to improve it.

**Why it looks like a cartoon now** (the coordinator's view) - The reefs and pillars are flat pictures that float on a plain blue background. Nothing stands on the sea floor or has a shadow. The palm tree, beach and waves are drawn with outlines, unlike anything in the dive.

**Choices made by the coordinator** (the player can change them)

- **A model seen from above and behind** - Like looking down into a fish tank. The sea floor slopes from the beach to the deep, the places stand on it, and the light and haze match the dive.
- **Made from the game's own models** - The game's renderer draws it once when the player pauses, and again if the phone is turned. It doesn't need to move. If a slow, gentle movement looks much better and costs little, it can be added, but not with reduced motion.
- **The beach too** - The sand, water's edge and palm tree are 3D, with no outlines. The compass picture matches the new palm tree.
- **What stays** - "You are here", the turtle being easy to find, the way it faces, places the player can recognise, the words for a screen reader, and which places are shown.
- **Try it before finishing it** - Make a quick version first and compare it with the present map at 390 x 844 and 844 x 390. If it's harder to understand or too slow, keep the present map and make it less like a cartoon in other ways: a sea floor under the places, shadows, and a beach with no outlines.

**Not in this phase** - Turning, moving or zooming the map by hand, and animals on the map.

## Phase 3h.3 tasks

- [ ] Make a quick version, and compare it with the present map at both phone sizes.
- [ ] Build the sea floor, places, beach and turtle, with light, shadows and haze that match the dive.
- [ ] Keep "You are here" clear and pointing to the turtle at every edge and beside other places.
- [ ] Check it at 390 x 844, 844 x 390, 320 x 568, 568 x 320 and 1440 x 900, with few places and with many.
- [ ] Measure the first pause and later ones against Phase 3h.2, with the processor slowed down too. Check that the dive is as smooth afterwards.
- [ ] Remove the old pictures and their code if nothing uses them, and update Phase 6's offline list.
- [ ] Player review.

**Pass when** the player says that the map looks like the sea they've been swimming in, and a child can still point to where they are.

## Waiting for the player

Fill this in at the end, with exact addresses and steps to try.

## Progress log

No progress recorded yet.
