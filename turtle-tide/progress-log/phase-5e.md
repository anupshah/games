# Phase 5e. Seeing what's above the water

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#ships-and-people-above-the-water-2026-12-24) · [Progress log](#progress-log)

## Plan

**Goal** - From under the water you can make out the rest of a fishing ship, and the people standing in the shallows, wobbling through the surface.

**Opus 5.6 · medium** · Work solo. It comes after Phase 5d, which changes the same files.

**Why nothing shows now**

- The surface in `water.js` works like real water. Seen at a low angle from below it's a mirror, and the world above only shows through a round window overhead. The turtle nearly always looks ahead, so it nearly always sees the mirror.
- People are drawn in that window (`standing` in `water.js`), as a head and a body, so they only show when they're nearly overhead.
- The ship isn't drawn there at all. Its cabin, mast and arms are in the model, but the surface covers them.

**Choices made by the coordinator** (the player can change them)

- **Clearer than real water.** The top of a ship and of the people shows through the surface at low angles too. It bends and wobbles with the waves, is a little paler and bluer than what's below, and joins up with the hull or the legs at the waterline. You can tell what it is at a glance.
- **Only these things.** The surface looks the same as now everywhere else, and it costs nothing when no ship or person is near.

## Phase 5e tasks

- [ ] Show the ship's cabin, mast, arms and sides through the surface.
- [ ] Show the people's bodies, arms and heads the same way, with the clothes and skin they already have.
- [ ] Look at both from far off, close by, straight underneath and at the surface during a breath.
- [ ] Check the reflection, the net's floats, a slower phone's plainer surface and reduced motion.
- [ ] Measure the frame times, with and without a ship or people.
- [ ] Player review.

## Progress log
