# Phase 1.4b. Grow fuller coral gardens

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Collaboration** — Work solo. Refine colonies within existing footprints using matched close views. Keep layout and steering fixed.

**GPT-6.3 Astra · medium** · [Back to checklist](../PLAN.md#phase-checklist)

```text
Read the Plan section of turtle-tide/progress-log/phase-1.4b.md and the
shared overview and handoff in turtle-tide/PLAN.md. Append dated results under
Progress log in this phase file; read historical entries only when needed.

Review only Phase 1.4b of Turtle Tide on codex/turtle-tide. Work solo.
Read AGENTS.md and the Plan section of turtle-tide/progress-log/phase-1.4b.md.
Show the player the still and moving gardens. Ask which reefs they can
recognise on return and whether the colonies look connected and varied.
Keep the 62ca2c0 footprints, both loops, camera and 30 m swim. Keep wildlife
for later. If adjusting gardens.js, reef.js, banks.js or outcrops.js, repeat
the matched views, bounds, boom, ascent and pacing checks in the log.
Run node --test turtle-tide/tests/*.test.mjs
from the root. Share a fresh Wi-Fi preview, timings and open checks.
Tick verified tasks only and check 1.4b in turtle-tide/PLAN.md only after its acceptance checks pass.
Append a dated log, update affected prompts and commit only this step locally
following the phase commit convention in turtle-tide/PLAN.md. Leave optimisation and further visual tuning
for 1.4c. Stop before 1.4c. Leave worker versioning and deployment for later.
```

## Phase 1.4b tasks

- [x] Compare the [opening and original ledges](phase-1.1.md#phase-11-comparison) with the [offshore banks](phase-1.4a.md#phase-14a-reference-views) at matched light and stroke times. Keep the pink pinnacle and the different crests and palettes recognisable from both directions.
- [x] Cover broad patches of crest and ledge with tightly grouped branching thickets, overlapping plates, rounded heads, fingers and soft fans. Mix large colonies with smaller growth filling the gaps. Vary which forms dominate each reef. Break up straight walls and repeated rows with shaded crevices. Keep swim openings clear and reserve gold for pickups.
- [x] Decide whether subtle movement helps at play size. If trialled, anchor soft fans at the base and let nearby tips sway very gently together with small variations. Keep hard colonies fixed. Check the full movement against the existing bounds. Leave stronger current cues for Phase 4.
- [x] Fit additions inside the existing bounds. Check flipper and camera clearance, both original loops, a guidance-off return, the 30 m silhouette and ascent in 3.64 s. Compare moving views and frame pacing in both layouts and qualities.

**Pass when** the shelf, pillar passages and offshore reefs look densely covered in varied, connected colonies even in a still frame without fish. The turtle and the way through stay clear. Check for floating pieces, distracting shimmer or a consistent slowdown. Share the comparison for review and revisit the open Phase 1 checks before Phase 2.

## Progress log

Later dated entries supersede earlier status. Keep the current tasks above and the overview checklist up to date.

### 2026-12-21 · Phase 1.4b · Coral gardens

- **Look** — Planted instanced antlers, finger clusters, scalloped plates and lobed heads over the shelf, original walls and ten banks. A separate seed favours different shapes and patches of colour. Deep terraces follow the buttresses. Kept the pinnacle pink and gold available for pickups. Shaded the roots and kept both hard coral and fan tips still. The silhouettes read in stills without fish, and the moving light already picks out the tips. No sway trial.
- **Comparison** — Against `62ca2c0` at 390 × 844 and 844 × 390, high and low, with `&particles=0`. Sample the first four seconds at one-second intervals from the three [1.1 starts](phase-1.1.md#phase-11-comparison), [split](../../turtle-tide.html?at=33&depth=6), [reverse pinnacle](../../turtle-tide.html?at=42&depth=6&heading=135), [rose](../../turtle-tide.html?at=46&depth=6&x=53&heading=90&particles=0) and violet (x=-48, heading=-90). Repeat rose from 30 m with Up, the reverse shelf from 18 s at 30 m and the 1.4 retracted camera at x=1. At the shelf, landscape shows both gardens together. Portrait keeps more blue in the centre. The reverse approach frames the pink crown in both. No conspicuous detached growth, distracting flicker or obscured turtle in sampled passes.
- **Routes** — Checked the generated circles directly against the baseline. All identical. Both [pillar loops](phase-1.2a.md#phase-12a-reference-views) and the 55 s hands-free route matched sampled positions and headings in all four comparisons. The [unguided return](phase-1.4a.md#phase-14a-reference-views) brought rose back on the right at 103 s, X = 91.41, Z = −156.40. Used keyboard on high and emulated touch on low. This is a known bearing.
- **Clearance** — 28/28 passed with `node --test turtle-tide/tests/*.test.mjs`, including mesh bounds, colonies, fan tips and translated ascents. Chrome sweep of 5,520 offshore poses per layout, alternating chase and look-up, gave a maximum flipper reach of 0.931 m including flex, whole turtle under 0.940 m, nearest piece bound 1.268 m or more from the swimmer, shortest boom 1.167 m and minimum projected sightline clearance over 0.18 m. The turtle stayed in frame. Full Up from 30 m took at most 3.634 s, within 3.64 s.
- **Pacing** — Mac headless Chrome 159, DPR 1. Second real-time 180-frame block on the 1.4a rose timing pass at x=48. All averaged 60 fps, with no consistent slowdown. Dense batches are culled by patch in the haze. Verified the game-only Wi-Fi preview in a fresh integrated browser tab on port 64182.

| Layout and quality | 62ca2c0 mean / p95 ms | 1.4b mean / p95 ms |
| --- | --- | --- |
| 390 × 844 high | 16.7 / 16.8 | 16.7 / 16.7 |
| 390 × 844 low | 16.7 / 16.7 | 16.7 / 16.8 |
| 844 × 390 high | 16.7 / 16.8 | 16.7 / 16.7 |
| 844 × 390 low | 16.7 / 16.7 | 16.7 / 16.8 |

**Handoff** — Desktop checks pass. Share the comparison for player feedback. The Phase 1 phone and first-time navigation checks remain open before Phase 2, including sustained pacing, shimmer at device resolution and recognising a reef unaided. No physical phone, tablet or mobile GPU measurements here. Leave fish, worker versioning and deployment for later.

### 2026-12-21 · Phase 1.4b · Player feedback and rendering cost

- The player generally liked the gardens and asked about slightly more realism, colour variety and phone performance. No visual changes in this review. Try less regular shapes and sizes, darker bases and lighter growing edges within each bank’s palette. Keep gold clear for pickups and leave moving colour accents to Phase 3 wildlife.
- Chrome 159 on Mac, DPR 1, Three.js renderer counters summed across passes for one frame at each matched start. At `?at=29&depth=6`, 390 × 844 high rose from 1.19 million submitted triangles at `62ca2c0` to 8.63 million at `7b55ad8` (41 to 181 draw calls). Low rose from 0.73 to 4.57 million. Landscape at 844 × 390 reached 4.58 million on both qualities. Portrait high at `?at=4` reached 2.73 million and the 1.4a close rose approach reached 2.32 million. These counts measure submitted geometry, not GPU time. Include the original wall in sustained phone tests. Prioritise simpler distant colonies and tighter culling before adding more geometry.
- Switching branches removed the files served by the original preview. Replaced it with an isolated snapshot of `7b55ad8` at `/private/tmp/tide-preview.vkQN69Qc` on port 64182. Verified all twelve local files. Follow the shared Wi-Fi preview instructions for future builds.
