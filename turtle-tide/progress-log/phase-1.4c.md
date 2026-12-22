# Phase 1.4c. Optimise and refine the coral gardens

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Collaboration** — Work solo. Profile the existing renderer and compare visual changes at fixed density and spacing.

**GPT-6.3 Astra · medium** · [Back to checklist](../PLAN.md#phase-checklist)

```text
Read the Plan section of turtle-tide/progress-log/phase-1.4c.md and the
shared overview and handoff in turtle-tide/PLAN.md. Append dated results under
Progress log in this phase file; read historical entries only when needed.

Implement only Phase 1.4c of Turtle Tide on codex/turtle-tide. Work solo.
If another branch is active, use a separate worktree. Read AGENTS.md and
turtle-tide/progress-log/phase-1.4c.md, especially the 1.4c checks. Read the rendering
cost and player feedback entries in turtle-tide/progress-log/phase-1.4b.md.
Inspect gardens.js, reef.js, banks.js and outcrops.js.

Keep the coral density at 7b55ad8 and reef spacing at 62ca2c0. Profile the
original wall first. Reduce rendering cost, then refine realism and colour
variety within that budget. Preserve reef identities, still coral, both
pillar loops, the turtle, steering, camera and 30 m dive. Reserve gold for
pickups and leave fish and wildlife for later.

Compare matched stills and moving passes against 7b55ad8 in both layouts
and qualities. Report triangles, draw calls, frame timings and open checks.
Run node --test turtle-tide/tests/*.test.mjs from the root. Share comparisons
and a verified isolated Wi-Fi preview on its own port with a QR code.
Tick only verified tasks and check 1.4c in turtle-tide/PLAN.md only once its acceptance checks pass.
Append a dated log, update affected prompts and commit only this step locally
following the phase commit convention in turtle-tide/PLAN.md. Stop before Phase 2. Leave worker versioning
and deployment for later.
```

## Phase 1.4c tasks

- [x] Measure the baseline, the optimisation alone and the final look. Use 390 × 844 and 844 × 390, forced high and low, same browser, DPR, light and stroke times. Start with the [original wall](../../turtle-tide.html?at=29&depth=6), then the [shelf](../../turtle-tide.html?at=4) and [rose bank](../../turtle-tide.html?at=46&depth=6&x=53&heading=90&particles=0). Sum submitted triangles and draw calls across all passes for each matched frame. Separately record mean and p95 frame intervals from the second real-time 180-frame block with `&stats` on each swim. Report device and any unavailable measurements.
- [x] Keep instancing and the seeded colonies. Compare tighter visibility culling and simpler distant geometry where useful. Check that low quality reduces geometry work at the wall. Preserve the number and distribution of colonies, apparent cover, near silhouettes and sight distance. Watch for sudden transitions during turns, approaches, reflections and returns.
- [x] Refine growth within each patch. Vary branching, rounded lobes and plate edges, deepen contact shading and lighten growing tips. Try related shades within each colony and occasional contrasting accents. Keep the pink pinnacle and rose, mint and violet banks distinct in either direction. Check daylight and depth before adding saturation. Save gold for pickups and moving colours for wildlife.
- [x] Compare the 1.4b log views in stills and motion, including the reverse pinnacle, deep shelf return and guidance-off offshore return. Repeat both [pillar loops](phase-1.2a.md#phase-12a-reference-views) and a turning ascent from 30 m. Verify bounds, flippers, fan tips, boom clearance and the 3.64 s ascent budget. Add regression checks for changed geometry or visibility logic where practical.

**Pass when** the original wall submits substantially fewer triangles on both qualities and layouts, with no consistent frame pacing regression across the three swims. Explain any increase in draw calls or cost elsewhere. The gardens keep their density and spacing, show more natural shapes and colour variation without fish, and remain recognisable without visible popping, shimmer, floating growth or loss of route clarity. Share matched evidence and record remaining phone and navigation checks under Phase 1 before Phase 2. Desktop counts alone cannot establish phone performance.

## Progress log

Later dated entries supersede earlier status. Keep the current tasks above and the overview checklist up to date.

### 2026-12-21 · Phase 1.4c planned · Reef performance, realism and colour

The player asked to retain the current density and spacing while improving realism and colour variety. The original wall reached 8.63 million submitted triangles in portrait high despite 60 fps on the Mac. Measure that view first and recheck it after visual tuning. Use Astra medium solo for this bounded rendering pass. The 1.4b checks remain complete. All 1.4c checks and the combined Phase 1 phone and navigation review remain open. This change updates the plan only.

### 2026-12-21 · Phase 1.4c · Coral detail and rendering cost

- **Build** — `46b68cd` on `codex/turtle-tide`. Profiled the original wall first. Large patches sent many invisible colonies through both cameras. Each pass now checks individual root spheres against its own frustum and compacts visible instances by form. The mirror uses simpler geometry through its 28 m fade. The main view keeps colonies to 52 m in haze, using full detail within 20 root radii on high and 10 on low. The trade-off is CPU visibility work and buffer uploads per pass. Every measured start used fewer draws and triangles. Low now reduces wall geometry in both layouts.
- **Look** — Kept the growth still. Varied fork spread, lobe width, height and scalloped margins. Ring colours shade the roots and lift tips and edges. Kept occasional pale accents and biased salmon back towards red after an early pass approached gold. Separate garden shading keeps rock dark. No change to the turtle, steering, camera, dive, wildlife or pickup scope.
- **Method** — Apple M4 Mac, headless Chrome 159.0.8154.113, DPR 1, portrait 390 × 844 and landscape 844 × 390. Forced each quality. Reset Three.js counters once before drawing the initial pose with automatic resets disabled, summing light map, optional reflection and main view. Repeat the [wall](../../turtle-tide.html?at=29&depth=6), [shelf](../../turtle-tide.html?at=4) and [rose](../../turtle-tide.html?at=46&depth=6&x=53&heading=90&particles=0) at their default light and stroke times. Separately swim hands-free with `&stats` and read the second real-time 180-frame block. The intermediate build used the original growth and colours with visibility and detail changes only. Its counts matched the final build exactly. Timings below are mean / p95 frame intervals in ms. All 36 blocks averaged 60 fps. No consistent regression at this refresh rate.

| Start | 7b55ad8 triangles / calls | Optimised and final triangles / calls | 7b55ad8 ms | Optimised ms | Final ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Wall portrait high | 8,630,698 / 181 | 1,689,050 / 50 | 16.7 / 16.8 | 16.7 / 16.8 | 16.7 / 16.7 |
| Wall portrait low | 4,571,170 / 113 | 1,142,958 / 39 | 16.7 / 16.7 | 16.7 / 16.8 | 16.7 / 16.7 |
| Wall landscape high | 4,575,274 / 114 | 2,207,782 / 43 | 16.7 / 16.7 | 16.7 / 16.7 | 16.7 / 16.8 |
| Wall landscape low | 4,575,274 / 114 | 2,035,938 / 43 | 16.7 / 16.7 | 16.7 / 16.7 | 16.7 / 16.8 |
| Shelf portrait high | 2,725,482 / 112 | 1,586,046 / 78 | 16.7 / 16.8 | 16.7 / 16.7 | 16.7 / 16.7 |
| Shelf portrait low | 1,601,650 / 58 | 1,031,622 / 40 | 16.7 / 16.7 | 16.7 / 16.8 | 16.7 / 16.7 |
| Shelf landscape high | 2,742,978 / 91 | 1,841,642 / 53 | 16.7 / 16.7 | 16.7 / 16.7 | 16.7 / 16.7 |
| Shelf landscape low | 1,658,466 / 61 | 1,176,034 / 44 | 16.7 / 16.7 | 16.7 / 16.7 | 16.7 / 16.7 |
| Rose portrait high | 2,320,668 / 100 | 1,477,864 / 61 | 16.7 / 16.8 | 16.7 / 16.7 | 16.7 / 16.8 |
| Rose portrait low | 1,374,582 / 71 | 1,004,070 / 44 | 16.7 / 16.7 | 16.7 / 16.7 | 16.7 / 16.8 |
| Rose landscape high | 1,374,582 / 71 | 1,093,298 / 48 | 16.7 / 16.7 | 16.7 / 16.7 | 16.7 / 16.7 |
| Rose landscape low | 1,374,582 / 71 | 1,065,582 / 44 | 16.7 / 16.7 | 16.7 / 16.7 | 16.7 / 16.7 |

- **Matched views** — Compared both layouts and qualities against `7b55ad8` with guidance off, advancing at 120 Hz with identical pose and light times. Sampled the 1.4b approaches at 8 frames/s, including the reverse pink pinnacle, close wall, split, shelf, violet and rose, plus rose from 30 m with Up. Checked mint at 31 s, x=−44 west and −83 east, and the reverse rose and violet at 46 s, x=79 west and −104 east. The pink crown and blue gap stayed readable. Mint remained cooler than rose, with purple and mint mixed on violet. No conspicuous popping, shimmer, lost cover or detached growth in the sampled views, including near-surface reflections. Portrait crops much of the wall, so use the offset approach to see tips.
- **Routes** — Both pillar loops at 2 samples/s plus the final pose, reverse shelf for 11 s and retracted camera at x=1 at 4 samples/s, and the guidance-off return from 98–110 s at 3 samples/s matched baseline positions, depths and bearings. Rose returned on the right at 103 s, X 91.41 and Z −156.40. At 33 s and 30 m, Up with Right then Left at 1.75 s reached air in 3.633 s, within 3.64 s.
- **Bounds** — All 59,549 seeded piece descriptions including 30,696 colonies matched `7b55ad8`. All 111 footprints and bank definitions matched `62ca2c0`. From the root, `node --test turtle-tide/tests/*.test.mjs` passed 30/30, including both mesh levels, colony counts and fan tips. Swept 5,520 offshore poses per layout with alternating chase and look-up. Maximum flipper reach including flex was 0.931 m, whole turtle under 0.940 m, closest piece bound 1.268 m, shortest boom 1.167 m and minimum projected clearance over 0.18 m. Turtle stayed in frame.
- **Preview and handoff** — Verified the [reverse pinnacle](http://192.168.1.36:64183/turtle-tide.html?at=42&depth=6&heading=135) in a fresh integrated tab. Port 64183 serves the 12 game files archived from `46b68cd` at `/private/tmp/tide-46b68cd-64183`. Shared a local comparison player and QR code. Phase 1 still needs sustained physical phone pacing, device-resolution shimmer and detail transitions, and first-time navigation with and without cues. Known bearings do not establish unaided recognition. No mobile GPU, tablet or GPU-time measurements. Stop before Phase 2. Worker versioning and deployment remain deferred.
