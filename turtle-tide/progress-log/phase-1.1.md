# Phase 1.1. Make the reef easier to see

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Collaboration** — Work solo. Use matched views to isolate the lighting and material changes.

**GPT-6.3 Astra · medium** · [Back to checklist](../PLAN.md#phase-checklist)

**Copy only the text in the box below.** Use a fresh top-level session.

```text
Read the Plan section of turtle-tide/progress-log/phase-1.1.md and the
shared overview and handoff in turtle-tide/PLAN.md. Append dated results under
Progress log in this phase file; read historical entries only when needed.

Implement only Phase 1.1 of Turtle Tide on codex/turtle-tide. Read AGENTS.md and
turtle-tide/progress-log/phase-1.1.md, including its tasks. Use the Phase 1 reference views in
turtle-tide/progress-log/phase-1.md when comparing the original study. Inspect the current shaders, reef and camera. Work solo.

Make the nearby pillars and coral easier for children to notice on approach.
Use the Phase 1.1 comparison in this file to compare the existing
and revised fans in motion, especially through the shaft at 6 m. Keep distant haze,
surface shimmer, sunbeams and the turtle's contrast. Leave navigation, scoring
and encounters alone.

Run node --test turtle-tide/tests/*.test.mjs. Preview portrait and short landscape,
compare frame times and share repeatable before-and-after views. Report untested
devices and checks.

Tick only verified Phase 1.1 tasks in turtle-tide/progress-log/phase-1.1.md. Tick checklist item 1.1 in turtle-tide/PLAN.md only when its tasks and Pass when checks pass. Append a dated progress entry even
if incomplete, recording evidence, decisions, open checks and the next step.
Update affected prompts. Commit only this step locally with short single-line
messages. Stop before 1.2. Leave worker versioning, merge, push and deployment for later.
```

## Phase 1.1 tasks

- [x] Save matching before and after views at `?at=4&still`, `?at=29&depth=6&still` and `?at=29&depth=10&x=4.4&still`. Watch the moving approaches too. Include a pass through a shaft of sunlight.
- [x] Separate the effects of distance haze, light scattering and the colours of the rocks and coral. Try one adjustment at a time. Keep distant pillars fading into blue. Preserve the depth change over the shelf.
- [x] Give a child something easy to spot on a ledge, such as the outline of a branching coral against a darker rock. Check that the turtle and the opening ahead still stand out. Avoid using the gold planned for fish.
- [x] Compare both quality levels in the reference layouts. Check the upward view, moving shell light, shelf and bend cues. Record timings and any repeatable change in frame pacing.

**Pass when** the shapes and colours of a nearby coral cluster can be distinguished before the turtle passes it in both layouts. The distant reef still recedes, the opening stays legible and the extra detail remains stable in motion. Share the comparison for player feedback.

## Phase 1.1 comparison

Compare the same seeded swim at `31b3d16` and the end of Phase 1.1 (`6d0a504`). Append `&passage=old` to reproduce the latter layout in 1.2. Use `7209a6e` for the original murky reef. Run both layouts and both forced quality levels described in [Phase 1 reference views](phase-1.md#phase-1-reference-views) without steering. Reload the still separately to match the wave time and camera exactly.

| Moving approach | Reference still | What to check |
| --- | --- | --- |
| `?at=2` through 6 s | `?at=4&still` | Pink forks on either side of the sand, with the shell clear against the gap. |
| `?at=27&depth=6` through 32 s | `?at=29&depth=6&still` | In portrait, follow the pink fan on the right through the shaft. The blue opening should remain visible to its left. |
| `?at=27&depth=10&x=4.4` through 31 s | `?at=29&depth=10&x=4.4&still` | Look up the wall past the mint and violet fans. Check that the pillars behind them fade smoothly. |

## Progress log

Later dated entries supersede earlier status. Keep the current tasks above and the overview checklist up to date.

### 2026-12-20 · Phase 1.1 reef visibility

- Compared the original at `7209a6e` with the Phase 1.1 commit on the same seeded course. Serve each revision as in [Phase 1 reference views](phase-1.md#phase-1-reference-views). Saved paired stills at `?at=4&still`, `?at=29&depth=6&still` and `?at=29&depth=10&x=4.4&still` with both quality settings in both layouts. Shared a local comparison viewer outside the game. Replay from `?at=2` through 6 s, `?at=27&depth=6` through 32 s and `?at=27&depth=10&x=4.4` through 31 s. The viewer uses matched 50 ms steps for motion, separate from the real-time measurements below.
- Tried less haze, less scattering and extra pigment separately. Weaker scattering dulled the shafts. Pigment alone left the branches hidden behind ledges. Kept the shaft calculation and reduced the haze exponent on reef surfaces to 28% of its original magnitude through 15 m, easing back to the original at 34 m. Darkened the rock, filled shaded coral, thickened the branches and grew a fan on each pillar's innermost ledge after placing the rocks. Kept gold for fish. No change to camera, swimming, route or particle placement.
- In both layouts the opening showed pink branches above the sand before passing them. At 6 m the right ledges came into view through the shafts while the blue gap remained visible to the left. At 10 m the mint and violet branches stood out against the wall even from below. Farther pillars faded into blue. No distracting popping or flashing in the sampled passes. The shelf still fell away under the bright shell from 6–13 s. Checked the opposite bend from `?at=10&depth=10&x=-4.4` and the shifting surface at `?at=16&depth=6&hold&up`. All 24 sampled upward JPEGs matched their originals byte for byte. Centre shell pixels matched in all 12 still pairs.
- All eight tests passed with `node --test turtle-tide/tests/*.test.mjs`. Headless Chrome 159 on Mac, DPR 1, `?at=27&depth=6&stats` with forced quality. Two 180-frame blocks per version per condition, reloading in before, after, after, before order. Each cell gives mean / p95 frame interval in ms for both runs. No repeatable slowdown.

| Layout and quality | Before | After |
| --- | --- | --- |
| 390 × 844 high | 16.9 / 16.8, 17.0 / 16.7 | 16.9 / 16.7, 16.8 / 16.7 |
| 390 × 844 low | 16.9 / 16.7, 16.9 / 16.7 | 16.9 / 16.8, 16.7 / 16.7 |
| 844 × 390 high | 16.9 / 16.7, 16.9 / 16.8 | 16.9 / 16.8, 16.9 / 16.7 |
| 844 × 390 low | 17.0 / 16.8, 17.0 / 16.7 | 16.9 / 16.7, 16.8 / 16.7 |

**Next step** — Start 1.2 in a fresh session using this look as the baseline. These are developer observations. Ask a child what they noticed before passing the ledge during the combined review. Physical phones and tablets, higher DPR, other browsers, sustained mobile pacing and GPU time were untested in 1.1. Keep Phase 1 open for measured phone timings and first-time bend predictions with and without particles.

### 2026-12-20 · Phase 1.1 follow-up · Coral through sunlight

- Phase 1.1 was already checked at the start of this review. Compared the player-reviewed reef at `31b3d16` with this refinement and saved a local viewer with both versions plus `7209a6e`. The [three approaches](#phase-11-comparison) use paired 50 ms steps for playback and separate full-size stills. All four tasks and the visual pass checks held in both layouts and qualities. No other checklist status changed.
- At 6 m in portrait, the closest ledges slid out of frame while the next pink branches blended into the shaft. Tested the fork shape, tip colour and reef haze separately. Moving every fan to a ledge edge crowded the silhouettes. Kept their roots in place, opened the forks and lightened only the tips. Reef haze now uses 24% of the normal exponent through 21 m and returns smoothly to normal at 34 m. Kept the existing scattering, surface, shell, camera and route.
- Limited the size of exposed fans near the swim edge. For all 4,140 branch instances, bounded each segment by its longest radius and allowed for the maximum course slope. The smallest lateral margin beyond the ±4.4 m centre travel increased from 0.44 m to 1.18 m. This measures static scenery on the current course. Recheck moving flippers and camera clearance if the route changes.
- In the sampled passes, the pink forks stood out through the light, the mint and violet fans separated from the shaded wall and the far pillars faded behind them without visible popping. The opening stayed clear. Checked the shelf from 6–13 s and the opposite bend from `?at=10&depth=10&x=-4.4`. Light moved across the shell as the sand fell away. The central 76 × 52 shell crop matched in all 12 still pairs. All 24 sampled upward JPEGs matched byte for byte at `?at=16&depth=6&hold&up`.
- `node --test turtle-tide/tests/*.test.mjs` passed 8/8. Measured headless Chrome 159 on an Apple M4 Mac with Metal, DPR 1, at `?at=27&depth=6&stats` with forced quality. Each entry gives mean / p95 frame intervals in ms for two 180-frame runs. Reload order was before, after, after, before. No consistent slowdown.

| Layout and quality | Before | After |
| --- | --- | --- |
| 390 × 844 high | 16.9 / 16.8, 17.0 / 16.7 | 17.0 / 16.7, 16.9 / 16.8 |
| 390 × 844 low | 17.0 / 16.8, 16.9 / 16.8 | 16.9 / 16.8, 16.9 / 16.7 |
| 844 × 390 high | 16.9 / 16.7, 17.0 / 16.8 | 16.8 / 16.8, 16.8 / 16.8 |
| 844 × 390 low | 17.0 / 16.8, 16.7 / 16.8 | 16.9 / 16.7, 16.8 / 16.8 |

**Next step** — Use this reef as the baseline for 1.2 in a fresh session. No child reviewed this refinement. Ask what they spotted first in the combined playtest. Physical phones and tablets, higher DPR, other browsers, sustained mobile performance and GPU time remain untested here. Keep Phase 1 open for phone timings and first-time bend predictions with and without guidance.
