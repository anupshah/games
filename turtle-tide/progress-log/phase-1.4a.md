# Phase 1.4a. Find reef beyond the original route

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Collaboration** — Work solo. Keep scenery, clearance, camera and free exploration together.

**GPT-6.3 Astra · high** · [Back to checklist](../PLAN.md#phase-checklist)

```text
Read the Plan section of turtle-tide/progress-log/phase-1.4a.md and the
shared overview and handoff in turtle-tide/PLAN.md. Append dated results under
Progress log in this phase file; read historical entries only when needed.

Review only Phase 1.4a of Turtle Tide on codex/turtle-tide. Work solo.
Keep the spacing approved at 62ca2c0. Use the 1.4a reference views for
regression checks. Revisit long gaps once gameplay is in place.
Keep unaided landmark recognition in the combined Phase 1 playtest.
Read AGENTS.md and turtle-tide/progress-log/phase-1.4a.md including its tasks and reference views. Compare 33 s and 46 s swims with Phase 1.4 at c3b3a71.
Keep the approved turtle, free steering, shelf, original pillar loops and
30 m swim. Test finding another reef in open water and returning to the same
landmark. Keep fish and other wildlife for later.
Run node --test turtle-tide/tests/*.test.mjs from the root. Compare both layouts
and qualities, share a fresh Wi-Fi preview and report timings and open checks.
Tick only verified tasks and check 1.4a in turtle-tide/PLAN.md only when its acceptance checks pass.
Append a dated log, update prompts and commit only this step locally using short
single-line messages. Stop before 1.4b. Leave worker versioning and deployment.
```

## Phase 1.4a tasks

- [x] From `?at=33&depth=6&heading=90` and heading −90, swim for 45 s. Repeat diagonally and at 30 m. Compare the empty stretches with the original course and note how far the player swims between landmarks.
- [x] Place occasional distinct coral reefs beyond the route. Keep quiet blue stretches, the opening and both pillar passages. Let players revisit the same formations from any heading. Keep rendering and collision in agreement through scenery reuse.
- [x] Check deep silhouettes, colourful ledges on ascent, fan clearance, camera retraction, unrestricted turns and full ascent within 3.64 s. Test crossing scenery boundaries and returning in both layouts on high and low.
- [x] Check the return with guidance off and record player feedback on the layout. Keep first-time navigation and sustained phone timings under Phase 1.

**Pass when** players who steer wide can discover and revisit reefs without following the original course. Keep the open ocean spacious and the ascent clear. Check the return with guidance off and get player feedback before Phase 2.

## Phase 1.4a reference views

Compare with `c3b3a71` at 390 × 844 and 844 × 390, forcing high and low. Use `&particles=0` for unguided returns. Times below are elapsed after loading. For matching the sampled 45 s comparisons use `&time=33` even at the 46 s start.

| Trial | Repeatable inputs |
| --- | --- |
| [From the split](../../turtle-tide.html?at=33&depth=6&heading=90&particles=0) | Glide for 45 s at 90°, −90°, 45° and −45°. Repeat at 30 m. The original walls turn all four starts. Watch for a mint and violet crescent beyond the blue. |
| [Across open water](../../turtle-tide.html?at=46&depth=6&heading=90&particles=0) | Repeat all eight passes here. Both sideways swims stay straight. East passes rose on the left and violet on the right. West passes the same colour sequence in reverse. |
| [Return without guidance](../../turtle-tide.html?at=46&depth=6&heading=90&particles=0) | Glide 60 s, hold Right 1.5 s, then Left 4.5 s. Glide west. Around 100–106 s from loading the first rose bank passes on the right. The two turns put the swimmer on the same line. A single half turn shifts it sideways by 6.5 m. |
| [Close approach](../../turtle-tide.html?at=46&depth=6&x=53&heading=90&particles=0&stats) | Look left immediately. Repeat at 30 m and hold Up from the start. For historical 1.4a timings use `x=48`. For 1.4c and Phase 2 use `x=53` at 6 m, no input and the second 180-frame block. |

## Progress log

Later dated entries supersede earlier status. Keep the current tasks above and the overview checklist up to date.

### 2026-12-21 · Phase 1.4a · Offshore reefs and return visits

- **Layout** — The player reported losing the reef when steering wide and wanted fuller coral gardens. Added ten curved banks with connected crests, rounded rock shoulders, plates, domes and fans on both faces. The first trial left some deep ledges looking detached. Rounded supports and tighter planting helped. Rose, violet and mint colonies distinguish the upper slopes. At 30 m the dark silhouettes and thinner plates are clearer than the individual forks. Portrait loses a passing reef sooner than landscape. A heading can still lead through quiet water for a long time.
- **Reuse** — The study repeats each offshore bank every 216 m sideways and farther out along −Z. No copies back onto the shelf. The same world origin drives the instanced geometry, bookmark placement, steering and camera. The nearest copy changes 108 m from its centre, after the bank leaves the 80 m display range. This is a repeating study. Phase 3 still owns wider world variation. The original outcrop seed, guide, turtle, camera settings and swim rates are unchanged. Include `banks.js` at integration.
- **Matched routes** — Compared the [1.4a views](#phase-14a-reference-views) against `c3b3a71`. Sampled both depths, both layouts and both qualities with guidance off. Distance below is travel between leaving one footprint by 12 m and coming within 12 m of another, sampled every 0.1 s and rounded to metres. This measures proximity independently of camera direction and haze. At 33 s the original walls deflect even a sideways swimmer. All four baseline passes left the reef and found no second one in 45 s. The new passes reach the crescent at (−16, −218). Depth did not change the horizontal paths.

| Heading from 33 s | 1.4 travel after leaving reef through 45 s | 1.4a gap to crescent | First within 12 m of crescent |
| --- | ---: | ---: | ---: |
| 90° | 95 m | 50 m | 31.7 s |
| −90° | 87 m | 65 m | 38.5 s |
| 45° | 104 m | 65 m | 33.4 s |
| −45° | 108 m | 45 m | 26.4 s |

- **Open ocean** — Added the 46 s start to isolate actual sideways travel. Both 153 m sideways swims held heading. East reached rose after 52 m and violet after 120 m, west reached violet after 51 m and rose after 112 m. The two gaps between banks were about 16 m beyond the 12 m proximity bands. The diagonal passes reached their first offshore bank after 73 m and 58 m respectively. None of those offshore banks existed in 1.4. The 55 s hands-free opening and both 1.2a pillar loops matched all sampled 1.4 positions and headings in the four browser comparisons. Distant scenery now appears beyond some openings.
- **Return** — With particles off, crossed X = 192 m into the next rose copy’s region, reversed in open water and crossed back. At 20 s the rose ridge at (84, −165) was on the left. At 55 s its mesh was hidden at X = 300. At 103 s the swimmer was at (91.41, −156.40) facing west with the original ridge on the right. Same result in both layouts with keyboard on high and emulated touch on low. This was a planned return using a known bearing. Whether a player recognises the reef unaided remains open.
- **Clearance** — `node --test turtle-tide/tests/*.test.mjs` passed 26/26, including the wide approaches, repeat crossing, projected bounds and 320 turning ascents near translated copies. In Chrome sampled 5,520 poses per layout around the ten banks, alternating chase and look-up with reversals. Horizontal flipper reach including shader flex stayed below 0.931 m. The full turtle stayed below 0.940 m, leaving over 33 cm to branch bounds. The shortest sampled boom was 1.167 m and the sightline cleared all nearby pieces by over 20 cm. The whole turtle stayed in frame. Full Up from 30 m took at most 436 steps (3.633… s). Retain the 3.64 s budget.
- **Pacing** — Mac, headless Chrome 159, DPR 1. Separate real-time runs at the 6 m rose approach. Second 180-frame blocks in ms. All averaged 60 fps. The small low-landscape difference is from one pair of samples. Verified the fresh Wi-Fi preview at port 63971 in the Mac’s integrated browser.

| Layout and quality | 1.4 mean / p95 | 1.4a mean / p95 |
| --- | --- | --- |
| 390 × 844 high | 16.7 / 16.8 | 16.7 / 16.7 |
| 390 × 844 low | 16.7 / 16.8 | 16.7 / 16.7 |
| 844 × 390 high | 16.7 / 16.7 | 16.7 / 16.7 |
| 844 × 390 low | 16.7 / 16.8 | 16.8 / 16.8 |

**Open checks** — Requested player feedback on spacing and recognition. Leave 1.4a open for that review. No physical phone or tablet, high DPR, other mobile browsers, sustained mobile pacing or GPU timings verified here. First-time direction guesses and combined phone checks remain under Phase 1. Plan 1.4b separately at medium effort because the work can stay inside tested footprints with the existing instancing. Bring richer colonies to the original walls and shelf and reduce repeated shapes offshore. No wildlife, air rules, worker changes or deployment in this step.

### 2026-12-21 · Phase 1.4a · Spacing approved and coral feedback

The player approved the spacing at `62ca2c0` for now. Keep the open stretches and reassess their length once there is gameplay between reefs. The recorded guidance-off return and this layout feedback complete the original 1.4a checks. The return followed a known bearing. Test unaided recognition in the combined Phase 1 playtest with the finished landmarks.

The player said the formations still do not look like coral reefs. They want many corals growing close together with much more variety. Start 1.4b at medium effort in a fresh session. Judge density and silhouettes first. Very gentle sway is optional for flexible tips. Small reef fish schools already belong to Phase 3. This review changes the plan only.
