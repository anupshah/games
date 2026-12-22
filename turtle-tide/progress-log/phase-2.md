# Phase 2. Make one complete dive playable

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Collaboration** — Once the state interface is agreed, Sol can implement air, session timing and their tests while the lead handles swimming, HUD and integration.

**GPT-6.3 Astra · high** · [Back to checklist](../PLAN.md#phase-checklist)

**Copy only the text in the box below.** The session will read and update the Phase 2 tasks in this file.

```text
Read the Plan section of turtle-tide/progress-log/phase-2.md and the
shared overview and handoff in turtle-tide/PLAN.md. Append dated results under
Progress log in this phase file; read historical entries only when needed.

Implement only Phase 2 of Turtle Tide on codex/turtle-tide. Read AGENTS.md and
turtle-tide/progress-log/phase-2.md, including its tasks and acceptance checks. Inspect
the current code and complete the full Phase 2 checklist and acceptance checks.

Resume the existing Phase 2 dive from the latest log. Review the remaining
Phase 1 phone and navigation checks first. Test a physical phone in both
orientations before settling the warnings. Use normal play with ?stats for
the breath and replay trials. An at bookmark is an untimed inspection.
Record phone model, browser, reaction delay and drag length. Keep gold
distinct against the 1.4c gardens at the shelf, original wall and rose bank.
Repeat the 1.4c log measurements after adding pickups, including the
reflection pass and the second 180-frame block at x=53 for rose.
Verify the complete playable dive with turtle animation, golden fish, air and breathing,
HUD, session timing, pause, replay and best score. Preserve the water, steering,
turtle and reef refinements agreed through Phase 1.4c. Keep the clear hands-free path. Let players
discover fish away from it, approach from any heading and return to the reef.
Check that turning back cannot award the same fish twice. Track world positions
and pickup identities independently of swim time and the reused reef mesh.
Use the tested swim limits, breathing pose and nostril position when implementing
air refills. Allow 3.64 s from 30 m at full Up before refill time.
Test reaction time and partial drags on a phone before settling warning times.
Compare the new HUD and fish against the Phase 1 reference views with guidance on and off.
Check that golden fish stand out against the fuller coral gardens even in a sunbeam.
Keep the inspection controls separate from normal pause and session rules.

Once the state interface is clear, you may delegate air and session logic and their
tests to one GPT-6.2 Sol child agent. Keep the simulation loop, controls, HUD and visual
integration with the lead.

Test keyboard and touch play, partial breaths, depletion, replay, tab suspension and
same-tab reload. Verify that replay preserves the session countdown.

Run relevant tests and preview in portrait and short landscape. Report untested devices
or checks.

In turtle-tide/progress-log/phase-2.md, tick each verified item under “Phase 2 tasks” below this
prompt. Tick item 2 in the “Phase checklist” in turtle-tide/PLAN.md only when all Phase 2 tasks
and the “Pass when” checks pass. Leave unverified items unchecked. Append a dated
Phase 2 entry to turtle-tide/progress-log/phase-2.md with results, open checks and the next step, even
if the phase is incomplete. Revise the plan and affected prompts as you learn.

Commit only the phase changes locally following the phase commit convention in turtle-tide/PLAN.md. Share
the preview, test results and remaining issues. Stop before the next phase. Leave worker
versioning, merge, push and deployment for later.
```

## Phase 2 tasks

- [x] Integrate the Phase 1.3 poses with breathing and play transitions. Finish responsive steering, camera framing, fish trails, score and best score. Clear held inputs on blur, pause and lost pointer capture. Make the first fish trail guide a dive and safe return. Test leaving it and coming back without resetting score, pickups or air.
- [x] Start with 30 seconds of air. Allow 3.64 s for the full 30 m ascent (436 steps at 120 Hz, rounded up) and use that budget to check that the deepest fish trail leaves time to react and surface. Carry physical-phone reaction time and partial-drag measurements into the Phase 2.1 warning review; player acceptance closes this playable-dive phase without claiming those measurements. Refill in about 1 second with the nose above water. Smooth the transition so bobbing doesn't interrupt a breath. Show a persistent air gauge with seconds, a surface marker and an upward arrow at 10 seconds. Make the last 6 seconds urgent with text, shape and sound.
- [x] Animate a [quick exhale and inhale at the surface](https://www.nhm.ac.uk/discover/sea-turtles-serene-marine-marvels.html). Use the existing snout lift and contact ripple. Time the breath sound and gauge refill to that motion. Hold breath underwater. Let a few bubbles caught around the shell and flippers trail away on the next dive.
- [x] Pool small translucent bubbles with bright rims. Give each a brief push from the swimmer, then let it drift with the current, wobble upward and vanish at the surface. Vary size and spacing. Keep bubbles distinct from golden pickups and avoid covering the camera.
- [x] Add countdown, pause, resume, replay, session break and oxygen depletion. Pause on backgrounding. Keep the air gauge visually distinct from the session clock.

**Pass when** a player can dive, collect, refill, run out of air and replay on keyboard and touch. Test partial refills, exact-zero transitions, suspended tabs and session persistence.

## Phase 2 play and inspection

Open [normal play](../../turtle-tide.html?stats) and choose **Swim**. The three-count is free. Steer with arrows or drag. Release to glide. **P**, **Esc** or the pause button stops play. Resume from the menu or keyboard. Swim up until the depth reads **Surface**. Stay there through the inhale to top up. A new dive resets pickups and air, while the tab keeps the remaining session. Sound and best score survive across tabs when local storage is available.

For a warning trial, hold Down from the start through the drop, then release at 30 m. Wait for the arrow. Try a full upward drag, then on a separate dive use a shorter drag. At 390 × 844 or 844 × 390 the dead zone is 4 CSS pixels, half travel about 29 px and full about 55 px. Observe the first reaction before suggesting a distance. Record the time to contact and the reserve after a full breath. Also interrupt a breath by diving early.

The [shelf](../../turtle-tide.html?at=4), [wall](../../turtle-tide.html?at=29&depth=6) and [rose](../../turtle-tide.html?at=46&depth=6&x=53&heading=90&particles=0) start in **Study**. These views leave the session and saved score alone. Air stays full. Use the Phase 1.2a keys here. Append `&particles=0` to hide guidance, `&fish=0` to hide pickups, `&still` for a fixed pose, or `&stats` for frame intervals. For the earlier blind navigation trials, hide pickups before asking a new player to choose a direction.

## Progress log

Later dated entries supersede earlier status. Keep the current tasks above and the overview checklist up to date.

### 2026-12-22 · Phase 2 · Playable dive, phone review pending

- **Build** — The consolidated Phase 2 commit adds air and session rules and integrates play, controls, the air gauge, countdown, pause, depletion, break, replay, sound, best score, golden fish, glints and bubbles. The worktree rebase onto `35e215c` preserved the committed game files and pending changes. The 1.4c runtime reference is now `ca05adc` (previously `46b68cd`). Water, reef, steering rules, camera and cruise stroke are unchanged.
- **Review first** — Earlier phone feedback approved free steering, look-up and the turtle finish. The player approved the 30 m ascent. Phase 1 still needs sustained physical phone stats, tip and reflection checks at device resolution, first-time direction predictions with and without guidance, and an unaided return. Compared the old blind views before adding pickups. Use `&fish=0` for a new player's blind trials.
- **Pickups** — Trails use absolute world anchors, an explicit copy and a fish index. Regenerating nearby sectors consults the dive's collected IDs. The opening arcs out beside the shell, dips to 10.7 m and returns to 1.35 m. Deep trails reach about 29.4 m. A wide undulation initially made most of the rose ribbon hard to catch on the eastbound pass. Tightened the shallow bank ribbon and tapered missed fish near the lens. The first ribbon can be followed back up with time to spare. Fish never add air. The deeper turn leaves more than the 3.64 s ascent budget after a two-second reaction in the test swim.
- **Breathing** — The posed nostril midpoint is compared with the local moving swell at 120 Hz. Entry needs contact, exit allows 4 cm of bobbing. The 0.15 s exhale holds the remaining reserve. The inhale fills from that reserve by 1 s. A new dive keeps the partial refill and releases a short trail of translucent rings. At the surface the measured clearance was 6.2 cm. From 30 m allow 436 ticks (3.64 s rounded up) before the refill. The 10 s arrow and 6 s urgent warning are provisional. A 29.35 px drag after about 1.1 s of reaction in landscape emulation reached contact after roughly 7.23 s of climbing. At half input the 6 s cue alone is too late. Full Up took about 3.61 s to first contact in the keyboard trial.
- **Tests** — `node --test turtle-tide/tests/*.test.mjs` passed 55/55. Includes exact-zero loss, final-tick contact, interrupted refill, 16 pickup bearings, sector continuity, both bank axes, the repeated channel, the opening return and an out-and-back at rose. From `?at=46&x=53&heading=90&depth=6&particles=0` glide 6 s, Right 1.5 s, Left 4.5 s and glide 8 s. The return crossed the same line with 10 s left and no duplicate awards.
- **Browser play** — Chrome 159.0.8154.113 on Apple M4. Used a controlled frame clock for whole dives with portrait keyboard and landscape emulated touch. Both collected, reached 30 m, took a partial breath, dived, refilled fully, ran out, replayed and kept their session time (9:03 keyboard, 8:59 touch at replay). Verified the 10-minute limit and one-minute break with clock advances. Tested capture loss, blur, pause, held-key release, sound preference, best score, same-tab reload and inspection isolation. A separate real-time Chrome tab emitted hidden, freeze, resume and visible. Air stayed at 27 s, score at 2 and session at 9:57 until explicit resume. Reloading a live dive returned to ready with the remaining session intact. The session survives reload, the current dive does not.
- **Matched views** — Compared 390 × 844 and 844 × 390 at DPR 1 with particles on and off. The shell, shelf, wall, rose, deep water, blue and reef bends and upward sky kept their framing. Gold remained distinct against pink, mint and violet colonies and the shafts at the wall. Try `&time=6&still` at [shelf](../../turtle-tide.html?at=4.2&x=-3&heading=42&depth=2.2&time=6&still), [wall](../../turtle-tide.html?at=29&x=-3&heading=55&depth=6&time=6&still), [sunbeam](../../turtle-tide.html?at=29&depth=6&time=6&still) and [rose](../../turtle-tide.html?at=45&x=65&heading=33&depth=6&time=6&still). Inspected the ready, play, warning, urgent, breathing, dive, paused and out-of-air views. Bright bubble rims and gold glints stayed visually separate.
- **Performance** — Repeated the 1.4c start poses and real-time hands-free second 180-frame block, forcing both qualities in headless Chrome. Rose used `x=53` and particles off throughout. Reset renderer counters once before the initial frame with automatic reset disabled. Totals include the two-triangle light map, optional mirror and chase render. Mirror figures below subtract the light map from the counts before the chase render. At 6 m the landscape camera was already outside the mirror fade. All 12 blocks averaged 60 fps. These are submitted triangles and calls, with frame intervals in ms.

| Start | 1.4c triangles / calls | Phase 2 triangles / calls | Mirror alone | Mean / p95 |
| --- | ---: | ---: | ---: | ---: |
| Wall portrait high | 1,689,050 / 50 | 1,692,222 / 52 | 547,442 / 10 | 16.7 / 16.8 |
| Wall portrait low | 1,142,958 / 39 | 1,144,544 / 40 | off | 16.7 / 16.7 |
| Wall landscape high | 2,207,782 / 43 | 2,209,368 / 44 | off | 16.7 / 16.8 |
| Wall landscape low | 2,035,938 / 43 | 2,037,524 / 44 | off | 16.7 / 16.8 |
| Shelf portrait high | 1,586,046 / 78 | 1,589,462 / 80 | 547,860 / 35 | 16.7 / 16.8 |
| Shelf portrait low | 1,031,622 / 40 | 1,033,330 / 41 | off | 16.7 / 16.7 |
| Shelf landscape high | 1,841,642 / 53 | 1,845,058 / 55 | 573,952 / 10 | 16.7 / 16.8 |
| Shelf landscape low | 1,176,034 / 44 | 1,177,742 / 45 | off | 16.7 / 16.8 |
| Rose portrait high | 1,477,864 / 61 | 1,485,672 / 63 | 470,602 / 14 | 16.7 / 16.8 |
| Rose portrait low | 1,004,070 / 44 | 1,007,974 / 45 | off | 16.7 / 16.8 |
| Rose landscape high | 1,093,298 / 48 | 1,097,202 / 49 | off | 16.7 / 16.7 |
| Rose landscape low | 1,065,582 / 44 | 1,069,486 / 45 | off | 16.7 / 16.8 |

- **Preview** — Archived only the game runtime and icon from the pre-squash build `788cff1` into `/private/tmp/tide-788cff1-64227`. Verified [Swim](http://192.168.1.36:64227/turtle-tide.html) and the [rose still](http://192.168.1.36:64227/turtle-tide.html?at=45&x=65&heading=33&depth=6&time=6&still) in fresh integrated tabs. The snapshot matches the tested runtime files.
- **Open checks and next step** — Four of five tasks verified. Keep Phase 2 open for actual phone reaction time and partial upward drags before settling warning times. Try [normal play with stats](http://192.168.1.36:64227/turtle-tide.html?stats) in both orientations. Record device, browser and reaction margin, including the sound-off case. Physical phone, tablet, mobile GPU performance, speaker audibility, other browsers and first-time navigation were unavailable. Collect the outstanding Phase 1 observations separately. Stop here. No Phase 3, worker changes, merge, push or deployment.

### 2026-12-22 · Phase 2 follow-up · Sound, music and presentation planned

The player found the Phase 2 tones thin and wanted more gluggy underwater sounds, surf near the top, occasional distant whales and a gentle, memorable tune with the melodic quality of Meadow Hop. They also asked for a clearer welcome and a more appealing countdown for children. The original Phase 2 checks covered functional cues and timing. The earlier Phase 6 brief left the creative work unspecified.

Run three solo refinements before wildlife. Start [2.1](phase-2.1.md#phase-21-underwater-sound-design) in a fresh GPT-6.2 Sol medium session. Listen to the ocean and effects on their own first. Use GPT-6.3 Astra medium for [2.2](phase-2.2.md#phase-22-original-music) and [2.3](phase-2.3.md#phase-23-gameplay-presentation) separately. Phase 6 retains final balancing and integration. This entry records planning only. All three refinements and the outstanding phone and navigation checks remain open. The consolidated Phase 2 commit preserves the tested runtime and preview above.

### 2026-12-22 · Phase 2 accepted · Handoff to 2.1

The player confirms that the playable dive is done. Marked all Phase 2 tasks and its top-level checkbox complete on that acceptance. The earlier open status is superseded. Physical-phone reaction/partial-drag measurements and remaining Phase 1 navigation/performance observations are still unrecorded; carry them as follow-up validation rather than claiming new measurements. Revisit oxygen warnings with the Phase 2.1 sound changes, with audio on and muted.

Next: start Phase 2.1, underwater sound design, in a fresh session on `codex/turtle-tide` in `/Users/anup/git-repos/games`. Use its prompt and checklist below the Phase 2 section. Continue with 2.2, 2.3 and 2.4 before wildlife.
