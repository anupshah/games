# Phase 1.2a. Swim freely in any direction

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Collaboration** — Work solo. Tune world movement, camera, reef clearance and return visits together.

**GPT-6.3 Astra · high** · [Back to checklist](../PLAN.md#phase-checklist)

**Copy only the text in the box below.** Use a fresh top-level session.

```text
Read the Plan section of turtle-tide/progress-log/phase-1.2a.md and the
shared overview and handoff in turtle-tide/PLAN.md. Append dated results under
Progress log in this phase file; read historical entries only when needed.

Review only Phase 1.2a of Turtle Tide on codex/turtle-tide. Read AGENTS.md
and turtle-tide/progress-log/phase-1.2a.md, especially its tasks and relevant reference views.
Read the player review after 1.2 in turtle-tide/progress-log/phase-1.2.md. Work solo. Use 553cd6d as the 1.2 comparison.
The player approved the free swim at c074e81, including both phone orientations.
If revisiting camera changes, check both orientations on a physical phone.
Retain the tested paths and clearance unless the review warrants a change.

Let the turtle turn and swim freely throughout the ocean. Try continuous 360°
steering, with the camera following the turtle. Keep swimming forward on the
chosen heading when the player releases. Keep one-finger drag, arrows, depth
control, safe hands-free swimming and a clear ascent from any direction.

Use the existing shelf and reef to prove the movement. Swim far out to either
side, circle the pillar and approach familiar landmarks from behind. Preserve
the water, turtle, lighting and fan sizes. Defer scoring, encounters, physical
currents and procedural world generation.

Add movement, return and clearance tests. Run node --test turtle-tide/tests/*.test.mjs.
Compare with 553cd6d in portrait and short landscape using keyboard and touch.
Show the change on a fresh port in the integrated browser. Share repeatable
turns, views, timings, untested devices and any limits the player can feel.

Tick only verified Phase 1.2a tasks and check item 1.2a only when all tasks
and Pass when checks pass. Append a dated entry even if incomplete. Record
player feedback, open checks and the next step. Update affected prompts.
Commit only this step locally following the phase commit convention in turtle-tide/PLAN.md. Stop before
1.3. Leave worker versioning, merge, push and deployment for later.
```

## Phase 1.2a tasks

- [x] Replace fixed forward travel along the course with horizontal world position and a heading. Try proportional turns with Left/Right or horizontal drag. Keep the turtle gliding ahead as it turns. On release, stop turning and keep the new heading and depth. Test small corrections, sustained turns, diagonals and crossing the angle wrap.
- [x] Ease the level chase camera around with the turtle. Keep the direction of travel legible on a phone, including mid-turn, when changing turn direction and when looking up. Align the wake with actual travel. Keep the sun, surface patterns and landmarks fixed in the world.
- [x] Make the shelf, open ocean and reef explorable from either side and from behind. Check sand extent, return up the slope, scenery visibility and reuse. The same pillar should still be there on return. Let a hands-free turtle follow a safe opening. Let players leave any suggested route and find it again using landmarks and optional particle cues.
- [x] Recheck the full turtle, animated tips, trailing camera and sightline against rocks, ledges and exposed fans from all angles. Try glancing along a face and turning away from a head-on approach. Avoid traps, forced dives and camera jumps. Test a clear ascent from 11 m within four seconds even while turning.
- [x] Compare the same starts against 1.2. From the opening, choose a different way across the shelf. From `?at=16&depth=6`, turn a quarter circle either way, release and swim straight for 15 s (about 51 m at 3.4 m/s). Turn back and find the reef. From `?at=33&depth=6`, circle the pillar in each direction. Record the actual paths, time to turn, frame intervals and player response. Use the distance as a trial, never a boundary.

**Pass when** a player can set off in a direction of their choosing from the start, keep going well beyond the old passage, turn around and revisit the same reef. They can swim a full loop around the pillar without hitting an invisible side limit, being steered back onto the course or seeing scenery move to follow them. The turtle stays visible, the camera stays comfortable and holding Up works throughout. Compare that freedom with the hands-free glide before settling the steering for 1.3.

## Phase 1.2a reference views

Use the current [free swim](../../turtle-tide.html). The input recipes in [Phase 1](phase-1.md#phase-1-reference-views) through [1.2](phase-1.2.md#phase-12-comparison) belong to `553cd6d`, including `passage=old`. In 1.2a, `at` and `x` locate the starting point on that same chart. After that, movement is independent of the chart. Optional `heading` sets the starting bearing in degrees clockwise from −Z. The default matches the previous starting camera. `until` counts swim time even on the way back. Use `&hold` and **H** for a keyboard start on cue. **P** toggles guidance, **U** looks up and **F** freezes the frame.

Use 390 × 844 and 844 × 390 CSS pixels. Left and Right turn, Up and Down change depth. A drag of about 55 CSS pixels along either axis gives full input at these sizes. Hold the displacement to continue turning. Release to glide on the new heading at the chosen depth wherever there is room.

| Start | Repeatable swim |
| --- | --- |
| [Opening](../../turtle-tide.html?at=0) | Let go for 55 s. Repeat turning either way for 1.5 s from the start. Release to cross the sand. Use `?at=0&heading=90` for a long sideways pass. |
| [Blue](../../turtle-tide.html?at=16&depth=6) | Turn either way for 1.5 s, release for 15 s, turn the **same way** for 3 s, release for 15 s and finish with 1.5 s in the same direction. This returns to the starting point and bearing. Turn right for 0.25 s and glide 18 s to rejoin the original reef. Try again with `&particles=0`. |
| [Pillar](../../turtle-tide.html?at=33&depth=6) | For a clockwise loop turn left for 0.30 s, release until 6.1 s from the start, then hold right for 10 s. For anticlockwise turn right for 0.25 s, release until 6.1 s, then hold left for 10 s. In both cases start the long turn as the pillar comes alongside. |
| [Reverse approach](../../turtle-tide.html?at=42&depth=6&heading=135) | Look back at the pink fan from beyond the pillar. Repeat from `?at=66&depth=6&heading=180` and swim back for about 21 s to bring the original reef into view across the scenery reuse boundary. |
| [Return over the lip](../../turtle-tide.html?at=14&depth=11&heading=180) | Glide up the slope for 7 s. Repeat holding Down, then in look-up view. |
| [Air](../../turtle-tide.html?at=33&depth=11&up) | Hold Up with either turn for 3.5 s. Reverse the turn halfway through. Compare the rising nose and the wake in chase view. |

## Progress log

Later dated entries supersede earlier status. Keep the current tasks above and the overview checklist up to date.

### 2026-12-21 · Phase 1.2a · Free swimming implemented, player review open

- **Player feedback** — Both sides of the 1.2 pillar worked. The player wanted that freedom throughout the ocean, including swimming away and coming back. Retired the sideways limits, forced forward progress and automatic course turns. The verified 1.2 passage remains available at `553cd6d`. The observations below are developer checks.
- **Keep for review** — World X/Z, 3.4 m/s in open water, 120 Hz steps and proportional steering up to 60°/s. A 0.10 s tap turns 6°. Full input takes 1.50 s for a quarter, 3.00 s to reverse and 6.00 s to circle in blue. Releasing stops the turn immediately. The level camera eases round with a 0.20 s time constant, about 12° behind at full turn. The turtle and surface wake follow the swimmer. The original light, glints, shell, colours and fan sizes remain. Look-up now keeps the turtle in view. The first framing cropped a flipper in portrait when the sand limited the camera. Adjusting zoom for the available distance cleared it.
- **Reef and shelf** — Projected every seeded outcrop including its exposed fans into a full-depth circle. Deflect locally when a tight turn would touch a face, bridge narrow crevices and shorten the boom as needed. The turtle can briefly slow to pivot in a corner. It will steer around a submerged outcrop even near the surface to keep the whole ascent clear. Compare this assistance with gliding straight in blue. The shelf grid now samples the same dunes on either side and behind the start. Looking back from 11 m exposed the flat bottoms of shelf rocks, so extended their lower halves into the sand. All 6,815 seeded instance records matched `553cd6d`, including 4,140 branches. The later reef still repeats every 216 m. Reuse switches in empty water, with the same origin for collision and rendering.
- **Routes** — Replayed the [free-swim views](#phase-12a-reference-views) in both layouts. Coordinates below are world (X, Z) in metres. Hands-free from the opening passed the shelf at 1.65 m depth, deflected around the shoulder, passed right of the pillar and cleared to blue. A quarter turn and 4 s glide reached (±16.85, −3.25) across bright sand. In 1.2 the turtle reached its ±4.4 m limit while moving down the channel. No sand edge appeared on the 35 s sideways pass. Returning up the slope lifted the swimmer smoothly to 4.44 m even holding Down.
- **Out and back** — From 16 s, 6 m, the two 51 m released legs ended at (−53.38, −63.97) and (54.36, −51.27). The return recipes both reached (0.11, −54.40) again at 6 m after 36 s. A small right correction and glide put the original reef ahead at (22.97, −112.08), also on the left trial with particles off. With the same inputs 1.2 continued to Z = −176.80. Far out, the reef fades completely. Without the streams it takes a remembered bearing to find it again.
- **Circles** — From 33 s, 6 m, both passes went all the way round the same pillar at (22.76, −133.71). The tight part settled about 4.91 m from its centre, roughly 9.1 s per lap. The blue gap, opposite wall and coral garden came back in sequence. Portrait loses the pillar at the side earlier than landscape. In 1.2 the same inputs reached the opposite sideways limits beyond the pillar. A separate reverse approach from 66 s brought the original pink fan back into view.
- **Safety** — `node --test turtle-tide/tests/*.test.mjs` passed 15/15. Sampled 16 approach bearings per outcrop with glances, reversals, the full camera segment and ascent. The protected sightline retained at least 17 cm. In 2,400 browser poses per layout, checked all turtle vertices including shader flex. Maximum horizontal reach was 0.941 m overall and 0.933 m for flippers, rounded up. Minimum centre distances to rock, ledge and branch bounds were 1.33, 1.50 and 1.25 m respectively. Turtle and camera cleared dune heights by at least 24 cm. The camera stayed over 39 cm beneath the swell and breathing nostrils over 3.7 cm above it. Up from 11 m took 3.50 s including diagonal turns. A touch reversal during ascent also reached air.
- **Preview** — Served the repository on fresh loopback port 63840 with caching disabled. Verified the ready view and a turn past the reef in a new integrated browser tab. Compared keyboard at high quality and emulated one-finger touch at low quality in desktop Chrome 159 on Mac, DPR 1. Used fixed simulation intervals for matched routes, then real animation frames separately. The high-quality sideways sand pass averaged 16.67 ms over 900 frames per layout, p95 16.7 ms portrait and 16.8 ms landscape.

For the matched timing runs start at `?at=33&depth=6&stats`, force the listed quality and hold full right. Each cell shows the second 180-frame block's mean / p95 interval in milliseconds. All eight samples averaged 60 fps.

| Layout and input | 1.2 | 1.2a |
| --- | --- | --- |
| 390 × 844 high, keyboard | 16.7 / 16.7 | 16.7 / 16.7 |
| 390 × 844 low, touch | 16.7 / 16.8 | 16.7 / 16.8 |
| 844 × 390 high, keyboard | 16.7 / 16.8 | 16.7 / 16.7 |
| 844 × 390 low, touch | 16.7 / 16.7 | 16.7 / 16.8 |

**Open checks and next step** — Leave 1.2a open for the player's response to the new steering and for checking camera direction during turns, reversals and look-up on a physical phone. Ask whether the turn feels comfortable, whether the local deflection is too strong and how they found the reef again. No physical phone or tablet, high DPR, mobile browser, sustained mobile pacing or GPU timings were tested in this step. Keep the original first-time guidance checks open. Review this swim before starting 1.3.

### 2026-12-21 · Phase 1.2a · Player review

- The player reviewed the free swim at `c074e81` and said “Looks great. No suggestions from me.” This completes the comparison and player-response task. Keep the steering, release behaviour and camera settings for the Phase 1.3 motion comparison.
- Four of five tasks are verified. The remaining check is whether the direction of travel stays clear on a physical phone during turns, reversals and look-up. Leave the camera task and overall 1.2a box open pending that check. The original Phase 1 phone performance and first-time navigation checks remain separate.

### 2026-12-21 · Phase 1.2a · Phone review complete

- The player tested the free swim on a physical phone in portrait and landscape and reported that turning, reversing and looking up all felt good. This verifies the last camera check. All five tasks and the Phase 1.2a acceptance checks passed.
- Keep `c074e81` as the playable baseline for Phase 1.3 in a fresh session. The original Phase 1 checks for sustained phone frame intervals and first-time navigation remain open.
