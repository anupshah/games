# Phase 1. Prototype the water, swimming route and turtle

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Collaboration** — Work solo. Tune the camera, water, route cues and turtle together in one preview.

**GPT-6.3 Astra · high** · [Back to checklist](../PLAN.md#phase-checklist)

**Copy only the text in the box below.** The session will read and update the Phase 1 tasks in this file.

```text
Read the Plan section of turtle-tide/progress-log/phase-1.md and the
shared overview and handoff in turtle-tide/PLAN.md. Append dated results under
Progress log in this phase file; read historical entries only when needed.

Implement only Phase 1 of Turtle Tide on codex/turtle-tide. Read AGENTS.md and
turtle-tide/progress-log/phase-1.md, including its tasks and acceptance checks. Inspect
the current code and complete the full Phase 1 checklist and acceptance checks.

Work solo. Resume the existing water and swimming study from the Phase 1 log.
Focus on the unchecked tasks. Review the face and rear swimming pose on a physical
phone, measure sustained frame times with ?stats and ask a first-time player to
point out the suggested direction through blue and past the reef with and without
particles. Use the Phase 1 blind approaches as a baseline. The 1.2a camera
follows the swimmer, so ask before they steer. On the free swim,
ask them to leave the suggested route and find the reef again. Record what
they spotted before telling them where to turn.
Use the 30 m swim and the 1.4c gardens at 46b68cd. Watch for changes in
tip detail during turns and reflections at phone resolution. Compare forced
high and low with the normal adaptive setting. Include the original wall at
?at=29&depth=6 in sustained phone tests. Check the shelf, pink pinnacle
and rose approach with the player. On the Phase 2 build add &fish=0 to
the at bookmarks for a blind trial without golden fish. Use ?study&fish=0
for a no-score swimming study, including the first Swim transition.
Include a return to an offshore bank with guidance off using the 1.4a views. Ask which coral they
noticed first, whether the turtle and opening stand out and how the return to
air feels. Record sustained phone stats in each orientation.
Review any saved player feedback. Record unavailable checks explicitly.
Keep scoring and encounters for later phases.

Compare hands-free and diving passes over the shelf, bends with and without particles,
and the shimmering surface and sunbeams from below. Record frame times and repeatable
views for later visual comparisons.

Run relevant tests and preview in portrait and short landscape. Report untested devices
or checks.

In turtle-tide/progress-log/phase-1.md, tick each verified item under “Phase 1 tasks” below this
prompt. Tick item 1 in the “Phase checklist” in turtle-tide/PLAN.md only when all Phase 1 tasks
and the “Pass when” checks pass. Leave unverified items unchecked. Append a dated
Phase 1 entry to turtle-tide/progress-log/phase-1.md with results, open checks and the next step, even
if the phase is incomplete. Revise the plan and affected prompts as you learn.

Commit only the phase changes locally following the phase commit convention in turtle-tide/PLAN.md. Share
the preview, test results and remaining issues. Stop before the next phase. Leave worker
versioning, merge, push and deployment for later.
```

## Phase 1 tasks

- [x] Build a playable visual study with a simple turtle, forward motion, steering, a sandy bottom, reef landmarks and a temporary depth readout. Include a repeatable upward-looking view for inspection. No scoring yet.
- [x] Prototype a broad, invisible swimming corridor with gentle left and right bends. Follow the course heading automatically and ease the camera towards a point ahead on the curve. Keep the horizon level. With controls released, preserve the player's sideways offset and depth through each bend. Leave the full ascent open.
- [x] Prototype guiding currents with loose, intermittent streams of fine particles flowing forward around the next bend at several depths. They exert no force. Reinforce the heading with distant landmarks, sunlit gaps and reef contours. Avoid bright lines, hard edges and evenly spaced tracks.
- [x] Test an open-water bend and a reef bend without fish trails. Ask a new player which direction the cues suggest before any camera turn. Compare with particles off, including from deep water and off the suggested route. Record whether they can find their way back after choosing a different heading.
- [x] Prototype the approved stylised turtle with a short stroke, glide and bank cycle. Review the ready pose and rear gameplay view on a phone. Tune eye size, shell contrast and flipper movement so it feels friendly up close and swims convincingly at play size. Record the result before Phase 2.
- [x] Prototype the opening above, then one later reef passage and return to blue. Cross the shelf once hands-free and once while diving. Check that the bottom fades naturally, the turtle never clips the sand and the shallow water stays sunlit over the drop-off. Keep the sky visible overhead for breathing.
- [x] Combine broad displaced swells with finer ripples travelling in different directions. Use the local surface normal and viewing angle to show a refracted patch of bright sky overhead (Snell's window), transitioning into reflected underwater colours at shallow viewing angles. Break the sun into shifting glints. Anchor patterns in world space so they don't follow the camera.
- [x] Fade warm light with depth and contrast with distance. Project moving patches of focused light (caustics) across sand and shell, strongest in the shallows. Use the same sun direction and moving wave pattern for glints, beams and caustics. Keep enough fill light for a dark fin against the deepest background.
- [x] Make multiple shimmering sunbeams a core feature. Let ripples focus sunlight into shifting clusters of narrow bright streaks within broader, soft shafts. Vary their widths and brightness smoothly as they split and merge. Leave darker water between them. Fade with depth and let occasional suspended specks catch the light.
- [x] Prototype by sampling a moving surface light pattern along the underwater part of each viewing ray, projecting samples toward the sun. Stop at the nearest solid object so distant light stays behind the turtle. Try a low-resolution pass with depth-aware upsampling if needed. Keep the beams anchored in the scene as the camera turns.
- [x] Ease the camera upward on ascent while keeping it submerged below wave troughs. Let the nose reach air without the camera crossing the surface. Use the same broad wave height for breathing and drawing, with tolerance for small ripples.
- [x] Cap pixel ratio, reuse scenery and measure frame times. On slower devices reduce particle count, beam samples and ripple detail while retaining several distinct shafts. Preserve the shimmering surface and gameplay sight distance.

**Pass when** a dive, upward turn and surfacing look convincing in motion without flicker, clipping or disorienting roll. Swim across multiple moving beams, then hold still and watch the ripples change them. Check that the shell and approaching silhouettes stay readable without banding or flashing. Compare shallow, deep and upward views in portrait and short landscape. Record device and frame times, aiming for 60 fps and a sustained 30 fps on a representative phone. Flag untested devices. Review this look before building the full course.

## Phase 1 reference views

Serve the root of an isolated game snapshot over HTTP and open [Turtle Tide](../../turtle-tide.html). The study imports the same pinned Three.js 0.180.0 module and core as Meadow Hop. A fresh load needs CDN access. Offline entry and worker integration remain in Phase 6.

These controls and course times describe the study at `553cd6d`. Record separate starting positions, headings and inputs for free swimming in 1.2a.

Choose **Swim** and steer with the arrows or drag from any point on the canvas. Hold the displacement to keep steering. Release to keep depth and sideways offset. Tap the wave arrow or press **U** to look up. **P** toggles guidance, **H** holds position while light and flippers move, and **F** freezes or resumes the whole view.

Append these queries to `turtle-tide.html`. Use 390 × 844 and 844 × 390 CSS pixels. `at` starts directly in the chase view at a course time in seconds, `x` is offset in metres and `depth` is metres below the surface. The seeded scenery and starting wave time repeat on reload. Add `&still` for a fixed frame or `&hold` for moving light at a fixed position. Set `&time=20` to change the wave and stroke time independently of the course.

| Comparison | Query or action |
| --- | --- |
| Face and rear shell | `?still` and `?at=4&still` |
| Shelf | `?at=0` hands-free through 13 s, then repeat holding Down from 3 s through 13 s. Compare near 7, 9 and 12 s. |
| Right bend in blue, outside left | `?at=13&x=-4.4&depth=10` |
| Left bend at the reef, outside right | `?at=29&x=4.4&depth=10` |
| Shafts, glints and the sky window | `?at=16&depth=6&hold` and `?at=16&depth=6&hold&up` |
| Deep ascent and later return to blue | `?at=18&depth=11` then hold Up for 4 s. Try `?at=42&depth=6` through 46 s. |

For a first-time player, start three seconds earlier with `?at=10&until=13&x=-4.4&depth=10` and `?at=26&until=29&x=4.4&depth=10`. The study holds position before the camera turns and keeps the water moving. Ask “Which way next?” and accept “unsure”. Keep the scene names and answers hidden. Repeat each bend with `&particles=0` to remove only the guiding streams. Vary which bend and condition come first. Treat the first sighting of each bend separately from its repeat.

For the refined waterline use `?at=17&depth=0&hold`. Compare with `?at=3&depth=0&hold` over sand and `?at=16&depth=6&hold&up` looking at the sun.

For timing, add `&stats` or start at `?stats`. Each 180-frame block shows the quality used, fps, mean and 95th percentile interval in milliseconds. Resize and tab visibility changes reset the sample. Force `&quality=high` or `&quality=low` for comparisons. Leave quality unset to test automatic reduction.

## Progress log

Later dated entries supersede earlier status. Keep the current tasks above and the overview checklist up to date.

### 2026-12-20 · Phase 1 swimming study · review pending

- Built the study in `00f6c90` on `codex/turtle-tide`. The 120 Hz simulation advances at 3.4 m/s with ±4.4 m steering and a maximum 11 m dive. The camera eases toward a 6 m lookahead with no roll. Keep the [reference views](#phase-1-reference-views) for later visual comparisons. Scoring, encounters, full game state and session rules remain outside this phase.
- Ran `node --test turtle-tide/tests/*.test.mjs` (7/7) and syntax checks. Tested keyboard diagonals, emulated one-finger drag, release, holding Up, inspection and viewport resizing in desktop browser previews. Chrome 159 and Playwright WebKit 27.2 on an Apple M4 Mac rendered portrait and short landscape, including simulated DPR 3. No physical mobile browser has been tested.
- Hands-free stayed at 1.65 m (1.7 m displayed) as the sunlit shelf dropped from view. Holding Down eased to a depth of 4.44 m over the opening sand, followed the slope and reached 11 m in blue. The shell stayed bright on the shallow pass and lost warmth on the deep pass. The later reef cleared back to blue. In sampled sweeps at both edges the camera stayed at least 13 cm underwater. Sampling the swell at the animated snout improved the smallest measured nostril clearance from about 1 cm to 3.7 cm. No visible sand clips, roll, sustained banding or flashing in the reviewed passes.
- The first portrait framing hid the opening reef. Widening the view and giving the rocks coral ledges made the channel visible. At 10 m on the outside of each bend, particles made the rightward gap clearer in open water. The reef wall already suggested the left turn with guidance off. Keep sparse streams for the next playtest. These are developer observations. First-time anticipation remains unverified.
- Tuned the rounded eyes, plate seams, banking and trailing flipper tips in both desktop layouts. The surface and sand share the moving ripple field with the shell. Stopping each light ray at the nearest surface and reducing scatter near the camera kept the shell plates legible when crossing bright shafts. Swimming across shafts and holding position showed bright groups shifting against darker gaps. Looking up showed travelling glints and the transition to reflected blue.
- Measured headless Chrome 159 on Metal, DPR 1, using animation-frame intervals after load. These samples measure desktop frame pacing. GPU execution time and phone performance remain unmeasured.

| View | Frames | Mean | p95 | FPS |
| --- | ---: | ---: | ---: | ---: |
| Portrait, opening through shelf, high | 810 | 16.67 ms | 16.7 ms | 60 |
| Short landscape, reef from 24 s at 7 m, high | 660 | 16.67 ms | 16.7 ms | 60 |
| Short landscape, held upward at 16 s and 6 m, high | 180 | 16.67 ms | 16.8 ms | 60 |
| Short landscape, reef from 29 s at 6 m, low | 240 | 16.67 ms | 16.7 ms | 60 |

Simulated slow frame intervals triggered the fallback. At 390 CSS pixels wide and DPR 3 the canvas fell from 643 to 390 pixels wide. Low quality halves particles and shaft samples (28 to 14), drops one ripple layer and preserves the view distance. Several shafts and surface shimmer remained visible.

**Next step** — Keep Phase 1 open. Review the ready and swimming poses, touch handling and sustained performance on a representative phone in both orientations. Record the model, browser, frame intervals and whether it sustains 30 fps. Have a new player call each turn before the camera turns, with and without particles. Revisit cue density and the look with that feedback before moving to Phase 2.

### 2026-12-20 · Phase 1 surface refinement and playtest preparation

- The first surface looked flat at breathing depth. Added finer wind ripples, a refracted sky with moving clouds, glints, a filtered transition to total internal reflection and ripples around the surfacing nose. Lowered the camera ceiling to 0.57 m below mean sea level. Sampling both steering limits gave at least 0.39 m clearance under the local swell and 3.7 cm clearance above it at the nostrils while breathing.
- The first reflection was sharp enough to suggest a second turtle. Softened it with mipmaps and faded it toward the edges. The extra pass draws opaque scenery at up to 448 pixels on its longest side, fading out by 5 m camera depth. It approximates the surface as a plane, with distortion from the local wave slope. Low quality omits reflected silhouettes. Compare with `00f6c90` at the reference positions above.
- Repeated the swim, dive, ascent, stationary shimmer and rotation checks on the M4 Mac in Chrome 159 and checked the water in desktop WebKit 27.2. Chrome at DPR 1 averaged 16.67 ms per frame in each run. The 95th percentile was 16.8 ms for portrait opening (810 frames), short landscape surface from 17 s (300) and upward hold (180), and 16.7 ms for the reef (660) and low quality (240). Simulated slow frames still selected low quality.
- All eight Node tests passed, including the new check that the two blind approaches end before camera yaw changes. A temporary Wi-Fi review page outside the game presents the four approaches without answer cues, runs the phone swim with frame sampling and saves voluntary feedback locally. A synthetic dry run exercised the form and both orientations. The Mac loaded the LAN link. Neither check counts as a new player or a physical phone.
- **Still open** — Review real feedback, phone model and browser, the face and rear swim, touch, sustained timings in both orientations and first guesses on both turns. Keep Phase 1 open until these checks pass.

### 2026-12-20 · Phase 1 phone feedback and design questions

- The player tried the study on a phone and reported in chat that it felt as good as desktop. The same feedback applies to both displays. The reef pillars and coral are appealing but look murky, and the steering limits make the ocean feel constrained. The test was qualitative. Phone frame intervals and first-time bend predictions remain open.
- Plan the next experiments as separate sessions. Start with visibility on the original approach (1.1) so a change of viewing distance cannot mask a lighting problem. Then compare the original swim with a route around either side of one pinnacle (1.2). Full turnarounds remain undecided.
- The player supplied the turtle refinement discussion in chat. Give it a dedicated solo session (1.3) after the steering experiment so turn animation can be judged on the accepted route. Keep the subtle surface markings and six immediate behaviours together. Carry current resistance, snagging and recovery into Phases 4 and 5. Review the combined water, turtle and navigation on a phone before Phase 2.

### 2026-12-20 · Phase 1 checklist review

- Counted the player's positive physical-phone report alongside the recorded ready and rear views and the eye, shell and flipper tuning as the qualitative review of the original turtle prototype. The finer markings and motion planned for 1.3 are a separate refinement.
- All eight automated tests passed again. The approach test confirms that the camera holds its heading until the player can answer. Only a new player's predictions can establish whether both turns are readable with and without guiding particles.
- **11 of 12 original tasks verified.** Leave Phase 1 open for those predictions and measured phone frame intervals. Collect both during the combined playtest after 1.3. Proceed with 1.1 in the meantime.

### 2026-12-21 · Phase 1 · Combined review still open

The blind-approach regression test still passes. Asked for the first coral noticed, turtle and opening visibility, phone model, browser and sustained stats in both orientations. Requested first-time guesses on both blind approaches with and without streams and a return after steering away. No new physical-phone measurements or first-time answers received. Earlier phone approvals cover steering and finish. Keep Phase 1 open and repeat the combined review with the wider reef.
