# Phase 1.3. Refine the turtle and its swimming

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Collaboration** — Work solo. Tune the existing model and stroke cycle against the agreed route. Reserve high for an anatomical redesign or physics-driven swimming.

**GPT-6.3 Astra · medium** · [Back to checklist](../PLAN.md#phase-checklist)

**Copy only the text in the box below.** Use a fresh top-level session.

```text
Read the Plan section of turtle-tide/progress-log/phase-1.3.md and the
shared overview and handoff in turtle-tide/PLAN.md. Append dated results under
Progress log in this phase file; read historical entries only when needed.

Implement only Phase 1.3 of Turtle Tide on codex/turtle-tide. Read AGENTS.md and
turtle-tide/progress-log/phase-1.3.md, including its reference views and Phase 1.3 motion table. Work solo. Inspect turtle.js and how the swim, camera,
surface and flipper tips currently share movement and timing.

Keep the turtle's silhouette, proportions and friendly face. Subtly enrich its
markings. Focus on a convincing reach, power stroke, recovery and relaxed glide.
Blend the six Phase 1.3 behaviours, including immediate steering during a glide.
Preserve the water, camera, steering response, swim speeds and breathing geometry.
Use the Phase 1.2a reference views and the player-approved free swim at
c074e81. The shell faces swim.heading and swim.yaw trails with the camera.
Check broad turns, both pillar loops and the return up the shelf. Measure
animated flipper reach including vertex flex against sand, rock and exposed
branches. Check the full silhouette in chase and look-up views.
Leave air rules, physical currents, litter and encounters for their own phases.

Run node --test turtle-tide/tests/*.test.mjs and add relevant motion tests. Share
matching before-and-after views and a motion clip, including a mid-glide turn,
dive, ascent and surface hold. Check portrait and short landscape. Save the accepted
route and poses as the 11 m baseline for 1.3a and 1.4. Record devices, frame times, player
feedback and open checks. Revisit the combined phone review after depth tuning.

In turtle-tide/progress-log/phase-1.3.md tick verified Phase 1.3 tasks and tick item 1.3 in turtle-tide/PLAN.md only once
its tasks and Pass when checks pass. Update the original Phase 1 checks only with
evidence. Append a dated progress entry even if incomplete. Update affected prompts.
Commit only this step locally following the phase commit convention in turtle-tide/PLAN.md. Stop before 1.3a.
Leave worker versioning, merge, push and deployment for later.
```

## Phase 1.3 tasks

- [x] Compare with the start of this session and the water baseline at `7a186de`. Capture the ready pose, rear view over sunlit sand, deep swim and surfacing. Keep the current proportions, silhouette, soft expression and eye highlights.
- [x] Add faint growth rings within each scute, irregular olive and amber mottling, slightly softer seams and a subtle satin sheen that follows the curved shell through sunlight. Keep the plates readable in shade.
- [x] Add larger irregular scales, lighter trailing edges and gentle colour variation to the front flippers. Use smaller markings and clearer edges on the rear pair. Refine the brow and eye markings and give the underside faint cream plate divisions. Check for shimmer at phone size.
- [x] Coordinate four stages of a gentle stroke. Reach forward and slightly up, sweep down and back with a slight twist, rotate and recover forward with less resistance, then glide with relaxed extended flippers. Let the tips trail the shoulders and the body respond subtly. Keep the flipper deformation, shell motion and pose on the same rhythm.
- [x] Implement the first six rows of the motion table. Blend inputs continuously. Turning during a glide should adjust the flippers immediately without restarting the cycle. Keep visual changes independent of the movement rules.
- [x] Check turns in both directions during power and glide, diagonal dive and ascent, release, sustained breathing and the first stroke after submerging. Verify the animated nostrils clear the local swell and flippers clear sand and rocks. Compare pacing at both quality levels.

| Situation | Motion to aim for | Implement in |
| --- | --- | --- |
| Ready | Slow strokes, subtle floating and a curious head turn. | 1.3 |
| Cruising | Synchronised foreflippers with a relaxed glide between strokes. | 1.3 |
| Turning | Head leads the bank. The front flippers adjust up and down asymmetrically and the rear pair steer. Mirror the response on the opposite turn. Ease out of the bank on release while keeping the chosen heading. | 1.3 |
| Diving | Nose dips, front flippers angle down and the body follows. | 1.3 |
| Ascending | Stronger strokes, upward pitch and a gradual head lift. | 1.3 |
| Breathing | Reduce the stroke to gentle stabilising movements and keep the nostrils raised. | 1.3 |
| Resisting a physical current | Stronger, more frequent corrective strokes while countering the push. | 4 |
| Snagged by litter | Slightly restrict the affected flipper without distress or loss of upward control. | 5 |
| Recovering | Blend back into the normal rhythm after the push or release. | 4 and 5 |

**Pass when** the ready pose stays friendly, shell and flipper details read at play size without distracting sparkle, and each stroke has a visible glide. Steering mid-stroke or mid-glide responds without a pose jump. The six behaviours flow into one another without changing the route, ascent time, waterline contact or camera. Record any outstanding physical phone and first-time player checks under Phase 1.

## Phase 1.3 reference views

Use the gentler 2.5 s stroke for the **11 m baseline**. Compare with the first 2 s version at `ef64bd9`. Keep the [1.2a route and inputs](phase-1.2a.md#phase-12a-reference-views) at 3.4 m/s, 60°/s maximum turn and 3.15 m/s ascent. Replay the broad turns in blue, both pillar loops, reverse shelf and diagonal reversal to air in both layouts. The shell follows `swim.heading`, the camera follows `swim.yaw`. The animated nose sets the contact height and wake.

| Comparison | Repeatable view |
| --- | --- |
| Matched stills | Compare `7a186de`, `c074e81` and `ef64bd9` in 390 × 844 and 844 × 390. Use `?still`, `?at=4&still`, `?at=18&depth=11&still`, `?at=17&depth=0&still` and `?at=16&depth=6&up&still`. The old water study points above the turtle in the last view. |
| Stroke at depth | [11 m glide](../../turtle-tide.html?at=18&depth=11&time=2.1&still). Set `time` to 0.50 for reach, 1.03 for power, 1.50 for recovery and 2.10 for glide. Repeat with `&up`. Direct chase starts repeat every 2.5 s. The greeting builds speed continuously on Swim. |
| 13.5 s clip | [Start in blue](../../turtle-tide.html?at=16&depth=3&time=0.5). Glide to 1.6 s, Right to 2.2, Right + Down to 2.7, Down to 4.8, release until 5.8, Left + Up to 7.0, Up to 11.4, then Down to 13.5. This dive eases to 10.88 m. Use the separate Air trial from 11 m to measure full ascent. |
| Contact | [At air](../../turtle-tide.html?at=17&depth=0&hold). Watch several cycles, resume with H and dive during a glide. Compare the first full sweep with a level cruise. |

## Progress log

Later dated entries supersede earlier status. Keep the current tasks above and the overview checklist up to date.

### 2026-12-21 · Phase 1.3 · Turtle motion and markings

- **Decision** — Keep the phone-approved free swim from `c074e81` and the [11 m poses](#phase-13-reference-views) from `ef64bd9`. The starting revision differed from the approved build only in this plan. The new stroke gives the tips a 0.15 s lag, feathers the paddles forward and leaves a quiet glide. Steering still acts on the first swim step. The head leads the bank, the rear flippers steer and release holds heading. Pitch blends diving and stronger rising strokes into gentle movement at air. The bob now follows the stroke. Camera settings, movement, water and breathing geometry are unchanged.
- **Appearance** — Compared the five matched views above and captured motion at 30 fps in both layouts. Kept the outline, soft face and eye highlights. Growth lines, olive and amber patches and broad highlights follow the shell. The pale edges are clearer than individual scales at chase size. Plate boundaries stayed visible at depth. No distracting shimmer or pose jump seen in the sampled turns, glide, dive, ascent, surface hold or first submerged stroke.
- **Routes** — Both pillar loops brought the same fans back into view. The rightward blue excursion returned to (0.11, −54.40) after 36 s. Returning up the shelf from 11 m reached 4.54 m after 7 s, including Down in look-up. Up from 11 m took 3.50 s with diagonal steering and reversal. All 18 tests passed with `node --test turtle-tide/tests/*.test.mjs`, including stroke continuity, tip lag, turns in power and glide, release and surface transitions.
- **Geometry** — An early banked sweep left only 4 cm over the dune bound. Countered the bank at the shoulders and softened effort near sand. Sampled 2,640 poses per layout across 10 starts, three steering inputs, reversals and ascent, alternating chase and look-up every 11 simulation steps. Projected every mesh vertex after applying the shader’s squared-span flex. Maximum horizontal flipper reach rounded up to 0.956 m. Subtracting reach from minimum centre distances left over 37 cm to rock, 54 cm to ledges and 30 cm to exposed branch bounds. Minimum vertex clearance over sand including 16 cm for dunes was 22 cm. Both nostril centres stayed at least 3.8 cm above the local swell at zero depth. Camera clearance below the swell exceeded 39 cm. Full silhouette stayed inside the frame (absolute projected coordinates below 0.75 horizontally and 0.89 vertically on a ±1 scale).
- **Pacing** — Mac, headless Chrome 159, DPR 1. Repeated the 1.2a full-right benchmark at `?at=33&depth=6&stats` with forced high (keyboard) and low (emulated touch). Second 180-frame blocks averaged 16.7 ms in both layouts on both revisions. All p95 intervals were 16.7 ms except 1.3 low landscape at 16.8 ms. Captures used fixed intervals separately. Verified the Wi-Fi preview in a fresh integrated browser tab on the Mac.
- **Player feedback and open checks** — The player approved the earlier steering on a phone in both orientations and requested LAN previews each session. No new player judgement of 1.3 yet. These are desktop developer checks. After 1.4, revisit the combined phone review in both orientations, sustained frame intervals, first coral noticed and blind bend predictions with and without guidance, including finding the reef again. High DPR, other browsers, tablets and GPU time remain untested here. Original Phase 1 status unchanged. Start 1.4 separately.

### 2026-12-21 · Phase 1.3 · Gentler stroke after player review

- The player felt the flippers flapped too aggressively at `ef64bd9`. The old lift and sweep reversed together and the blade rotated 38° in 0.22 s. Staggered the reversals, reduced vertical travel by 35% and stretched the cruise cycle from 2 to 2.5 s. The tips finish sweeping back as the shoulders rise. The blade now rolls through recovery over 0.60 s. Keep immediate steering and the existing swim speeds.
- [Wild green turtle tracking](https://www.nature.com/articles/s41598-022-21459-y) describes a curved sweep with an overlapping lift and slow recovery. A [propulsion study](https://www.nature.com/articles/s41598-023-37904-5) also supports a low-effort recovery glide. These related-species studies guide the motion. The cadence is a visual choice for this game. No precise adult olive ridley timing verified.
- Updated the [reference poses and clip](#phase-13-reference-views). At 1.6 s the new turn starts in glide. Matched the route, dive, ascent, breathing and next stroke against the first version. All 19 tests passed including a cruise angular speed check. Repeated the same 2,640 poses per layout. Maximum flipper reach including flex was 0.931 m rounded up, leaving at least 30 cm over dunes, 39 cm to rock and 33 cm to branch bounds. Full silhouette in frame, nostrils at least 3.8 cm above swell and ascent still 3.50 s.
- Mac Chrome 159 at DPR 1, same 180-frame benchmark after warm-up. Both qualities averaged 16.7 ms with p95 16.8 ms portrait and 16.7 ms landscape. Verified the fresh LAN preview on Mac. Keep the combined phone and first-time checks open after depth tuning.

### 2026-12-21 · Phase 1.3 · Motion approved

The player reviewed the gentler stroke and said “This looks much better.” Keep `bebe114` as the approved 11 m motion baseline for 1.4. Use the [revised pose and route timings](#phase-13-reference-views) for comparisons.
