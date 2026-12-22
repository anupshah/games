# Phase 1.4. Explore deeper water

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Collaboration** — Work solo. Judge depth lighting, swimming speed and the return to air together.

**GPT-6.3 Astra · medium** · [Back to checklist](../PLAN.md#phase-checklist)

**Copy only the text in the box below.** Use a fresh top-level session.

```text
Read the Plan section of turtle-tide/progress-log/phase-1.4.md and the
shared overview and handoff in turtle-tide/PLAN.md. Append dated results under
Progress log in this phase file; read historical entries only when needed.

Resume only Phase 1.4 of Turtle Tide on codex/turtle-tide. Read AGENTS.md and
turtle-tide/progress-log/phase-1.4.md, including the Phase 1 reference views and phase
handoff. Work solo. Inspect the swim limits, lighting, camera, reef and turtle poses.

The player approved 30 m at c3b3a71. Retain the 3.64 s ascent budget.
Check reactions to the actual warning in Phase 2. Keep the
Phase 1 phone and navigation evidence separate. Leave wider reefs for 1.4a.
Keep the player-approved finish at a4c3015, including the shell grain,
shaded seams, soft crown scales, clearer flipper
markings and original neck. Use that finish with the approved 2.5 s stroke
at bebe114 as the 11 m baseline. Compare dives to 30 and 40 m across the
Phase 1.2a swim.
Inspect motion.js and turtle.js. Keep the chosen textures fixed across depths.
Match stroke times and remeasure flex, framing and nostril clearance on ascent.
Keep the full ascent clear while turning and returning toward the shelf.
Replay both 1.2a pillar loops and the reverse shelf view at each depth.
Check the retracting camera and look up past the pillar and fans from both sides.
Choose a depth after watching the descent and return to air in motion. Try faster,
purposeful ascents that remain easy to control. Keep the shallows bright and
the turtle and route readable at depth. Leave air, scoring and encounters for later.

Add depth and ascent tests. Run node --test turtle-tide/tests/*.test.mjs.
Share repeatable views and motion comparisons in portrait and short landscape
at both quality levels. Report frame times, worst ascent time and untested checks.
Revisit the open Phase 1 phone and first-time player checks with the final swim.

Tick only verified Phase 1.4 tasks in turtle-tide/progress-log/phase-1.4.md. Tick checklist item 1.4 in turtle-tide/PLAN.md only when its tasks and Pass when checks pass. Record separate evidence for any
Phase 1 checks completed. Append a dated progress entry even if incomplete.
Update affected prompts and carry the measured ascent budget into Phase 2.
Commit only this step locally following the phase commit convention in turtle-tide/PLAN.md. Stop before Phase 2.
Leave worker versioning, merge, push and deployment for later.
```

## Phase 1.4 tasks

- [x] Start at `?at=18&depth=11` and compare the same view at 30 and 40 m in the prototype. Verify the displayed depth actually reaches each target. Swim down from the surface too. Judge how long it takes to reach something interesting and how much room still appears to lie below. Keep the final limit open until the motion comparison.
- [x] Gradually lose warm colours, caustics and sunbeams on descent into richer blue. Preserve the shell silhouette, flipper motion, guiding currents and a visible direction back to daylight. Compare with the shallow shelf, coral and upward views on return.
- [x] Check deep passes around the reef, far from the suggested route and back toward the shallows. Hide exposed pillar bases and abrupt scenery cutoffs. Keep the sand clearance, full ascent path and camera clear at every depth.
- [x] Compare the original 3.15 m/s ascent with stronger strokes and a faster climb that eases near air. Test holding Up from maximum depth, including diagonal steering, reversing a dive and releasing partway. Measure time to nose contact. Aim for four seconds and prefer a shallower limit if reaching air feels rushed or disorienting.
- [x] Record the selected depth, descent and worst ascent times, reasons for the choice and repeatable views. Compare both layouts and quality levels in motion. For the combined Phase 1 review, ask which coral the player spotted first and whether the turtle and opening still stand out. Keep missing phone timings and first-time bend predictions visible under Phase 1.

**Pass when** the descent feels deeper while the turtle, route and way back to daylight remain legible. No visible floor, abrupt lighting transition or camera jump gives away the deep limit. Holding Up reliably reaches air within the recorded budget from every playable route, with time for a child to react to the planned warning. Share the comparison for player feedback before settling the Phase 2 air rules.

## Phase 1.4 reference views

Use 390 × 844 and 844 × 390 with `&quality=high` and `&quality=low`. For the 11 m baseline serve `a4c3015`. For the 40 m prototype change only `maxDepth` in a temporary copy of the 30 m swim. The final game clamps a 40 m request to 30 m.

| Trial | Repeatable inputs |
| --- | --- |
| Matched strokes | [30 m reach](../../turtle-tide.html?at=18&depth=30&time=0.5&still). Change depth to match the build. Compare 0.50, 1.03, 1.50 and 2.10 s. |
| Descent and return | [Start at air](../../turtle-tide.html?at=18&depth=0&time=0.5). Hold Down for 4.5, 7.8 or 10 s respectively at 11, 30 or 40 m. Release for 1 s, then hold Up for 5.5 s. The 20 fps comparisons hold each last frame until the longest run ends. |
| Pillar and fans | [Start at depth](../../turtle-tide.html?at=33&depth=30&time=0.5). Repeat both [1.2a loops](phase-1.2a.md#phase-12a-reference-views) and look up on either side. For the ascent hold Up and Right, reverse to Left at 1.75 s. For camera retraction try `?at=39.32647&depth=30&x=1&heading=-90` and `x=7&heading=90`. |
| Return | [Reverse shelf](../../turtle-tide.html?at=18&depth=30&heading=180). Glide 11 s, repeat with Down and look-up. Also start at 14 s, where sand limits depth to 24.76 m. For steep dive framing use `?at=14.41&heading=0&depth=30&up` with Down. |
| Blue | Repeat the 1.2a out-and-back from 16 s at each depth. Try 18 s too. A heading toward the slope can lift the swimmer even when far sideways. Repeat with guidance off for player review. |

## Progress log

Later dated entries supersede earlier status. Keep the current tasks above and the overview checklist up to date.

### 2026-12-20 · Phase 1.4 planned after reef review

- The player liked the clearer reef and asked about the 11 m limit. It gives a roughly 3.5 second return at the current speed. Explore 30–40 m after the wider route and turtle motion are settled, before building air and scoring. Neither a new limit nor an ascent speed has been chosen.
- Keep 1.2 next. Use 1.3 as the movement baseline and revisit the combined Phase 1 phone and new-player checks after 1.4. Planning only, with no change to the playable study.

### 2026-12-21 · Phase 1.4 · Deeper water and ascent

- **Choice** — Keep 30 m for review. The [matched comparisons](#phase-14-reference-views) displayed 11.0, 30.0 and 40.0 m and returned to 0.0 m in both layouts and qualities. At 11 m the upper ledges still dominate. At 30 m the shafts thin out, the blue darkens and the walls continue below the flippers. The extra 10 m added about 2.2 s of mostly bare wall. At 40 m the 9 m/s climb took about 4.8 s. Trying 12 m/s brought it down to about 3.7 s but rushed past the fans. The old 3.15 m/s takes 3.50, 9.53 and 12.70 s respectively.
- **Timing** — At 30 m the descent from air settles in 933 steps (7.775 s). Down builds from 3.15 to 4.6 m/s. Full Up climbs at 9 m/s and eases toward 3.15 over the last 4 m. Worst full return to zero depth took 436 steps (3.6333… s). In 60 ascents across five starts, three steering choices and four stroke times both nostril centres stayed above local swell from 3.625 s at the latest. Keep a **3.64 s** Phase 2 budget before refill. That leaves 6.36 s at the proposed 10 s warning or 2.36 s at 6 s urgent, assuming full Up. Child reaction and partial touch input still need testing. No air rules implemented.
- **Appearance and routes** — Kept `turtle.js` at `a4c3015` and the 2.5 s motion at `bebe114`. Capped pitch to use the existing stronger climbing stroke. Added cool fill, retained the light gap and continued guiding streams below 11 m. Compared both loops, upward views, reverse approach, wide excursions and both shelf starts at each depth. Ledges regained colour on ascent. No exposed bases, floor at the open-water limit or sudden light cuts seen. Extended the submerged rock and sand geometry and rounded the transition to the slope. The shelf can lift a released swimmer at up to 5.56 m/s in the straight return test.
- **Geometry** — An initial steep dive looking up cropped the turtle in short landscape. Adjusted the look-up angle with dive pitch. Two browser sweeps sampled 3,864 and 4,692 poses per layout, including starts facing away from both pillar faces, alternating look-up and chase, turns and reversals. With squared-span shader flex (up to 7.0 cm), horizontal fin reach stayed below 0.937 m and total reach below 0.941 m. Absolute projected vertex coordinates stayed below 0.742 horizontally and 0.899 vertically on a ±1 scale. The boom shortened to 1.10 m in the moving samples. The body cleared dunes by 30 cm, the camera segment by 24 cm and the camera stayed over 39 cm below swell. At zero depth both nostrils cleared swell by at least 3.8 cm.
- **Verification** — `node --test turtle-tide/tests/*.test.mjs` passed 22/22 including dive reversal, release, easing and diagonal ascent. Mac Chrome 159, DPR 1, full right from `?at=33&depth=30&stats`. Second 180-frame blocks averaged 16.7 ms with p95 16.7 ms in both layouts at both qualities (keyboard high, emulated touch low). Fixed-step captures were separate. Verified 30 m in a fresh integrated browser tab on Wi-Fi port 63954. No physical device, high DPR, other browser or GPU timings in this pass.
- **Handoff** — Leave 1.4 open for player assessment of the ascent and reaction margin. The player also reported losing all reef after steering wide. Confirmed that the channel repeats only along Z and the guide stays near the original course. Plan 1.4a before placing pickups. Colourful schools around coral are already in Phase 3. No change to scenery distribution or wildlife in this step.

### 2026-12-21 · Phase 1.4 · Depth and ascent approved

The player approved the 30 m dive and the feel of the ascent at `c3b3a71`. This completes Phase 1.4. Keep the 3.64 s full-Up budget and test child reaction to the actual warning in Phase 2. Phone timings and first-time navigation remain open under Phase 1. Start Phase 1.4a in a fresh session.
