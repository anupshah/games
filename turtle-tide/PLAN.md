# Turtle Tide

This is a working plan. Start with the smallest playable experiment that answers the current design question. Watch it in motion, try it on different screens and use player feedback to decide what to keep. For example, if the reef and lighting already make a bend easy to read, try fewer guiding particles or drop them altogether.

The phases describe our current best guess. As we learn, we can revisit earlier choices, change the order of work, split or combine phases, or retire ideas. Later phases are especially open to revision.

## Phase checklist

- [ ] [1. Prototype the water, swimming route and turtle](#phase-1-prototype-the-water-swimming-route-and-turtle)
- [x] [1.1. Make the reef easier to see](#phase-11-make-the-reef-easier-to-see)
- [x] [1.2. Explore both sides of a pinnacle](#phase-12-explore-both-sides-of-a-pinnacle)
- [x] [1.2a. Swim freely in any direction](#phase-12a-swim-freely-in-any-direction)
- [x] [1.3. Refine the turtle and its swimming](#phase-13-refine-the-turtle-and-its-swimming)
- [x] [1.3a. Refine the turtle’s surface](#phase-13a-refine-the-turtles-surface)
- [x] [1.4. Explore deeper water](#phase-14-explore-deeper-water)
- [x] [1.4a. Find reef beyond the original route](#phase-14a-find-reef-beyond-the-original-route)
- [x] [1.4b. Grow fuller coral gardens](#phase-14b-grow-fuller-coral-gardens)
- [x] [1.4c. Optimise and refine the coral gardens](#phase-14c-optimise-and-refine-the-coral-gardens)
- [x] [2. Make one complete dive playable](#phase-2-make-one-complete-dive-playable)
- [ ] [2.1. Underwater sound design](#phase-21-underwater-sound-design)
- [ ] [2.2. Original music](#phase-22-original-music)
- [ ] [2.3. Gameplay presentation](#phase-23-gameplay-presentation)
- [ ] [2.4. Fish, energy and swimming speed](#phase-24-fish-energy-and-swimming-speed)
- [ ] [3. Add the four animal encounters](#phase-3-add-the-four-animal-encounters)
- [ ] [4. Give the water a push](#phase-4-give-the-water-a-push)
- [ ] [5. Make litter a recoverable emergency](#phase-5-make-litter-a-recoverable-emergency)
- [ ] [6. Polish and integrate](#phase-6-polish-and-integrate)

By default, start with the first unchecked phase unless the refinement order below specifies the next session. Tick individual tasks as you verify them. Tick a phase here once its tasks and acceptance checks pass. Use the [progress log](#progress-log) for evidence, decisions and unfinished work. All timings are initial playtest values.

**Refinement order** — Run 1.1, 1.2, 1.2a, 1.3, 1.3a, 1.4, 1.4a, 1.4b and 1.4c in separate top-level sessions, starting with the first unchecked refinement. These refinements can proceed while the original Phase 1 playtest checks are open. Revisit those checks with the final look and route before starting Phase 2.

**Next after the playable dive** — Run [2.1](#phase-21-underwater-sound-design), [2.2](#phase-22-original-music), [2.3](#phase-23-gameplay-presentation) and [2.4](#phase-24-fish-energy-and-swimming-speed) in that order before Phase 3. Phase 2 is accepted as complete by the player. Start with 2.1 next; keep the original Phase 1 navigation checks and outstanding phone measurements visible as follow-up validation. Revisit warning response with the new sounds, music on and off, and fully muted play before settling the timings.

Start a fresh top-level session for each phase on `codex/turtle-tide`. See [Running a phase](#running-a-phase) for model choices and handoff instructions. Keep feedback and refinements in the same session until the phase is ready for handoff.

## The swim

An olive ridley sea turtle glides over sunlit sand. Ahead, a ribbon of golden fish curls over the lip of a reef. The sand falls away into blue while sunlight still dances on the turtle's shell. The fish disappear below. Do you follow them down or take a breath first?

The player chooses where to swim. From the shallows they can turn away from the suggested route, cross a wide expanse of ocean, circle a reef or head back to a landmark. The camera follows the turtle. The timings below describe the hands-free introduction. A player who explores sets their own pace.

### From the shallows to the open ocean

| Time from gaining control | What the player sees |
| --- | --- |
| First 5 seconds | Start about 1–2 metres below the surface with another 3–4 metres of clear water down to the sand. Moving sunlight and the turtle's soft shadow give a sense of speed. Leave room to try steering without hazards. |
| 5–12 seconds | Pass between low coral outcrops. At the shelf edge, the sandy floor slopes away until the bottom disappears. Let the player hold depth and see the reveal without touching the controls. |
| From about 12 seconds | Open blue water becomes the main setting. Give the player room for a first dive and breath before introducing large crossings. Guiding currents and distant silhouettes carry the route across the blue. |
| Later in the run | Aim for roughly three quarters of swimming time in open ocean. Break it up with occasional short passes beside reef walls or over submerged pinnacles. Leave room to swim around or past a reef. Returning to the shelf should never restart the introduction. |

Keep seabed depth separate from the turtle's depth below the surface. Crossing the shelf changes what lies beneath the turtle. Diving changes how much sunlight reaches it. Keep the playable dive range within the ascent budget even over bottomless-looking water. Near sand, ease downward movement to a stop above the floor. Keep the ascent open beside every reef, whichever way the player approaches.

- Swim forward in the direction the turtle faces. Use Left/Right to turn and Up/Down to change depth, or use a relative one-finger drag. Allow diagonals. Release to hold the chosen heading and depth. Holding up always reaches air. Keep the turtle low in frame with space to see what's coming.
- Collect small golden fish for points. Each fish picked up disappears with a glint while its neighbours scatter and regroup. [NOAA documents small fish in the olive ridley diet](https://media.fisheries.noaa.gov/dam-migration/bio_op_11-1-06_purse_seine.pdf#page=74). Keep all jellyfish dangerous so children can read the difference at a glance. Fish never refill air. In the planned Phase 2.4 experiment, catching fish also replenishes energy, and higher energy gives more swimming speed. Show separate energy and oxygen bars and explain both on the start screen. Put richer trails deeper, leave breathing stretches mostly empty and send occasional visible traffic near the top so skimming isn't the whole game.
- Aim for believable light and motion with gently stylised animals. Give the turtle a [heart-shaped olive shell](https://www.fisheries.noaa.gov/species/olive-ridley-turtle) with individually shaded plates, a pale rim, soft eyes, long sweeping foreflippers and small steering flippers. Let it bank into turns, glide between strokes and lift its nose to breathe. Show its face in the ready pose before the camera settles behind it.
- Let the ocean change with depth. Leave space in the music for muffled swishes, watery pickup chimes, breathing and the low-air cue. Give each gameplay cue a visual equivalent. End with a gentle explanation and replay, without showing injury.

## Art direction — stylised realism

Give the water the most realistic treatment. Keep animal silhouettes and movement close to life, with softer shapes and simplified surface patterns. Use the same underwater light on every animal so the turtle feels at home among the reef and its wildlife.

- Give the turtle slightly larger eyes with small highlights, a rounded brow and a readable shell pattern. Let a curious head turn in the ready pose do the work of a smile. Avoid exaggerated expressions and fine skin detail that shimmers at phone size.
- From behind, show personality through timing. Let the head lead a turn, the shell bank gently and the flipper tips flex behind the stroke. Follow a strong sweep with a relaxed glide. Respond to steering immediately, even mid-glide.
- Give other animals distinct rhythms. A whale's slow tail beat should convey its scale, a dolphin should arc fluidly and a shark should look calm and purposeful. Signal danger through silhouette and trajectory. Keep faces natural.

## Technical choices

Keep Meadow Hop's pinned Three.js 0.180.0 and WebGLRenderer. The existing worker already knows both core module URLs. The main visual challenge is looking *up* through moving water. Use a custom [ShaderMaterial](https://threejs.org/docs/pages/ShaderMaterial.html) for the underside. The [r180 Water helper](https://github.com/mrdoob/three.js/blob/r180/examples/jsm/objects/Water.js) spends a render pass on planar reflection. The refined study refracts a procedural sky and uses a small reflection pass near the surface on high quality. Low quality keeps the sky, ripples and reflected water colours without that pass. Check the trade-off on a phone before investing in more effects.

- Use `turtle-tide.html` at the root and `turtle-tide/` for CSS, native JS modules and tests. Use a pinned import map, procedural geometry and Web Audio. Keep the site build-free. Leave Meadow Hop independent.
- Follow [Meadow Hop's state pattern](../meadow-hop/state.js). Let `main.js` coordinate the loop. Publish phase, score, displayed air, urgent cue, snag status, end reason, session seconds and audio preferences through a local `GameState`. Apply a whole update before notifying watchers. Bind the HUD once.
- Keep precise air, movement, collision and current timers in testable simulation modules. Advance in bounded fixed steps during play only. Reset elapsed time on resume. Keep mesh transforms and shader time out of reactive state.
- Mirror [session timing](../meadow-hop/session.js) with game-specific storage keys. Keep the 10-minute session across replay and same-tab reload, exclude paused time and enforce a 1-minute break. Store best score and sound preferences separately in localStorage.
- Run `node --test turtle-tide/tests/*.test.mjs` from the repo root once tests exist. Add tests alongside each phase. Use browser checks for visuals, input and frame pacing.

## Running a phase

Aim for one commit per phase, including a separate commit for each subphase such as 1.2a. Include implementation, tests, plan updates and playtest refinements in that phase's commit. If the phase is already committed and feedback leads to more changes, amend its existing commit instead of adding another. If later commits follow it, fold the changes into the correct phase while preserving subsequent work. Keep unrelated planning, repository guidance and standalone fixes separate when they do not fit a phase.

Use a single line for every commit message, with no body or trailers. Start phase commits with `Phase <number>:` followed by a short imperative summary, such as `Phase 1.2a: Swim freely in any direction` or `Phase 2.4: Add energy from fish`. Standalone commits need no phase prefix.

Select the lead model when opening each session. These are recommendations. The prompt conveys the intended split of work, and the session's model selector determines the lead. Use GPT-6.3 Astra for visual judgement and tightly coupled simulation work, and GPT-6.2 Sol for well-defined rules, state transitions and regression tests.

| Phase | Suggested lead | Parallel work worth considering |
| --- | --- | --- |
| 1 · Water and route | GPT-6.3 Astra, high | Work solo. Tune the camera, water, route cues and turtle together in one preview. |
| 1.1 · Reef visibility | GPT-6.3 Astra, medium | Work solo. Use matched views to isolate the lighting and material changes. |
| 1.2 · One split passage | GPT-6.3 Astra, high | Work solo. Tune the steering, camera and rock clearance together. |
| 1.2a · Free swimming | GPT-6.3 Astra, high | Work solo. Tune world movement, camera, reef clearance and return visits together. |
| 1.3 · Turtle appearance and movement | GPT-6.3 Astra, medium | Work solo. Tune the existing model and stroke cycle against the agreed route. Reserve high for an anatomical redesign or physics-driven swimming. |
| 1.3a · Turtle surface | GPT-6.3 Astra, medium | Work solo. Compare subtle changes to the shell and skin at play size with the approved stroke. |
| 1.4 · Deeper water | GPT-6.3 Astra, medium | Work solo. Judge depth lighting, swimming speed and the return to air together. |
| 1.4a · Wider reef coverage | GPT-6.3 Astra, high | Work solo. Keep scenery, clearance, camera and free exploration together. |
| 1.4b · Coral gardens | GPT-6.3 Astra, medium | Work solo. Refine colonies within existing footprints using matched close views. Keep layout and steering fixed. |
| 1.4c · Reef performance and appearance | GPT-6.3 Astra, medium | Work solo. Profile the existing renderer and compare visual changes at fixed density and spacing. |
| 2 · Complete dive | GPT-6.3 Astra, high | Once the state interface is agreed, Sol can implement air, session timing and their tests while the lead handles swimming, HUD and integration. |
| 2.1 · Underwater sound design | GPT-6.2 Sol, medium | Work solo. Tune procedural effects, depth transitions and the overall balance together. |
| 2.2 · Original music | GPT-6.3 Astra, medium | Work solo. Compose, arrange and audition the theme against the finished ocean sounds. |
| 2.3 · Gameplay presentation | GPT-6.3 Astra, medium | Work solo. Judge motion, copy, countdown sounds and the first playable frame together. |
| 2.4 · Fish, energy and speed | GPT-6.3 Astra, medium | Work solo. Tune fish rewards, energy, speed, oxygen safety and the two meters together. |
| 3 · Wildlife and hazards | GPT-6.3 Astra, high | Once animal dimensions and movement paths are defined, Sol can test collision and route reachability against those specifications while the lead animates animals and builds encounters. |
| 4 · Currents | GPT-6.3 Astra, high | Work solo. Tune the warning, drift and camera response together. |
| 5 · Litter | GPT-6.2 Sol, medium | Work solo by default. If bag animation needs substantial work, Astra can build the procedural litter models and snag animation against agreed attachment points while Sol handles escape rules and tests. |
| 6 · Integration | GPT-6.3 Astra, high | Sol can handle the launcher, README and worker asset list once runtime filenames are stable. The lead owns screenshots, visual tuning, final cache version and offline verification. |

### Phase handoff

When a playtest changes the direction, record what you observed and why the decision changed in the progress log. Update the affected tasks, acceptance checks, phase order, model recommendations and prompts together. Distinguish retired ideas from verified work. Keep unresolved checks visible and flag design choices that need the player's feedback.

If using a child agent, give it the agreed interface, files, constraints and test command. Keep integration, PLAN.md and commits with the lead. Review the child's work and rerun combined checks. Work solo if scopes overlap or the suggested model is unavailable.

Keep each phase's decisions in this file so a fresh session can resume without the previous conversation. Mark only verified items complete. Record the date, changes, tests, preview views and devices, unverified checks and any decisions affecting later phases. For visual work include a reproducible scene or camera position so the next session can compare the result.

After major changes, serve an isolated snapshot on its own LAN port following [AGENTS.md](../AGENTS.md#wi-fi-previews) and verify the change in a new integrated browser tab before sharing the link. The browser can retain older modules after a reload. Share the computer’s Wi-Fi IP and port so the player can open the game on a phone on the same network. Include a direct link to the changed stretch. Keep one origin for tests of persistence or cache upgrades.

## Phases

### Phase 1. Prototype the water, swimming route and turtle

**GPT-6.3 Astra · high** · [Back to checklist](#phase-checklist)

**Copy only the text in the box below.** The session will read and update the Phase 1 tasks in this file.

```text
Implement only Phase 1 of Turtle Tide on codex/turtle-tide. Read AGENTS.md and
turtle-tide/PLAN.md, including the progress log and phase handoff instructions. Inspect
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

In turtle-tide/PLAN.md, tick each verified item under “Phase 1 tasks” below this
prompt. Tick item 1 in the “Phase checklist” at the top only when all Phase 1 tasks
and the “Pass when” checks pass. Leave unverified items unchecked. Append a dated
Phase 1 entry to “Progress log” with results, open checks and the next step, even
if the phase is incomplete. Revise the plan and affected prompts as you learn.

Commit only the phase changes locally following the phase commit convention above. Share
the preview, test results and remaining issues. Stop before the next phase. Leave worker
versioning, merge, push and deployment for later.
```

#### Phase 1 tasks

- [x] Build a playable visual study with a simple turtle, forward motion, steering, a sandy bottom, reef landmarks and a temporary depth readout. Include a repeatable upward-looking view for inspection. No scoring yet.
- [x] Prototype a broad, invisible swimming corridor with gentle left and right bends. Follow the course heading automatically and ease the camera towards a point ahead on the curve. Keep the horizon level. With controls released, preserve the player's sideways offset and depth through each bend. Leave the full ascent open.
- [x] Prototype guiding currents with loose, intermittent streams of fine particles flowing forward around the next bend at several depths. They exert no force. Reinforce the heading with distant landmarks, sunlit gaps and reef contours. Avoid bright lines, hard edges and evenly spaced tracks.
- [ ] Test an open-water bend and a reef bend without fish trails. Ask a new player which direction the cues suggest before any camera turn. Compare with particles off, including from deep water and off the suggested route. Record whether they can find their way back after choosing a different heading.
- [x] Prototype the approved stylised turtle with a short stroke, glide and bank cycle. Review the ready pose and rear gameplay view on a phone. Tune eye size, shell contrast and flipper movement so it feels friendly up close and swims convincingly at play size. Record the result before Phase 2.
- [x] Prototype the opening above, then one later reef passage and return to blue. Cross the shelf once hands-free and once while diving. Check that the bottom fades naturally, the turtle never clips the sand and the shallow water stays sunlit over the drop-off. Keep the sky visible overhead for breathing.
- [x] Combine broad displaced swells with finer ripples travelling in different directions. Use the local surface normal and viewing angle to show a refracted patch of bright sky overhead (Snell's window), transitioning into reflected underwater colours at shallow viewing angles. Break the sun into shifting glints. Anchor patterns in world space so they don't follow the camera.
- [x] Fade warm light with depth and contrast with distance. Project moving patches of focused light (caustics) across sand and shell, strongest in the shallows. Use the same sun direction and moving wave pattern for glints, beams and caustics. Keep enough fill light for a dark fin against the deepest background.
- [x] Make multiple shimmering sunbeams a core feature. Let ripples focus sunlight into shifting clusters of narrow bright streaks within broader, soft shafts. Vary their widths and brightness smoothly as they split and merge. Leave darker water between them. Fade with depth and let occasional suspended specks catch the light.
- [x] Prototype by sampling a moving surface light pattern along the underwater part of each viewing ray, projecting samples toward the sun. Stop at the nearest solid object so distant light stays behind the turtle. Try a low-resolution pass with depth-aware upsampling if needed. Keep the beams anchored in the scene as the camera turns.
- [x] Ease the camera upward on ascent while keeping it submerged below wave troughs. Let the nose reach air without the camera crossing the surface. Use the same broad wave height for breathing and drawing, with tolerance for small ripples.
- [x] Cap pixel ratio, reuse scenery and measure frame times. On slower devices reduce particle count, beam samples and ripple detail while retaining several distinct shafts. Preserve the shimmering surface and gameplay sight distance.

**Pass when** a dive, upward turn and surfacing look convincing in motion without flicker, clipping or disorienting roll. Swim across multiple moving beams, then hold still and watch the ripples change them. Check that the shell and approaching silhouettes stay readable without banding or flashing. Compare shallow, deep and upward views in portrait and short landscape. Record device and frame times, aiming for 60 fps and a sustained 30 fps on a representative phone. Flag untested devices. Review this look before building the full course.

### Phase 1.1. Make the reef easier to see

**GPT-6.3 Astra · medium** · [Back to checklist](#phase-checklist)

**Copy only the text in the box below.** Use a fresh top-level session.

```text
Implement only Phase 1.1 of Turtle Tide on codex/turtle-tide. Read AGENTS.md and
turtle-tide/PLAN.md, including the Phase 1 reference views, progress log and phase
handoff instructions. Inspect the current shaders, reef and camera. Work solo.

Make the nearby pillars and coral easier for children to notice on approach.
Use the Phase 1.1 comparison below the reference views to compare the existing
and revised fans in motion, especially through the shaft at 6 m. Keep distant haze,
surface shimmer, sunbeams and the turtle's contrast. Leave navigation, scoring
and encounters alone.

Run node --test turtle-tide/tests/*.test.mjs. Preview portrait and short landscape,
compare frame times and share repeatable before-and-after views. Report untested
devices and checks.

Tick only verified Phase 1.1 tasks in turtle-tide/PLAN.md. Tick checklist item 1.1
only when its tasks and Pass when checks pass. Append a dated progress entry even
if incomplete, recording evidence, decisions, open checks and the next step.
Update affected prompts. Commit only this step locally with short single-line
messages. Stop before 1.2. Leave worker versioning, merge, push and deployment for later.
```

#### Phase 1.1 tasks

- [x] Save matching before and after views at `?at=4&still`, `?at=29&depth=6&still` and `?at=29&depth=10&x=4.4&still`. Watch the moving approaches too. Include a pass through a shaft of sunlight.
- [x] Separate the effects of distance haze, light scattering and the colours of the rocks and coral. Try one adjustment at a time. Keep distant pillars fading into blue. Preserve the depth change over the shelf.
- [x] Give a child something easy to spot on a ledge, such as the outline of a branching coral against a darker rock. Check that the turtle and the opening ahead still stand out. Avoid using the gold planned for fish.
- [x] Compare both quality levels in the reference layouts. Check the upward view, moving shell light, shelf and bend cues. Record timings and any repeatable change in frame pacing.

**Pass when** the shapes and colours of a nearby coral cluster can be distinguished before the turtle passes it in both layouts. The distant reef still recedes, the opening stays legible and the extra detail remains stable in motion. Share the comparison for player feedback.

### Phase 1.2. Explore both sides of a pinnacle

**GPT-6.3 Astra · high** · [Back to checklist](#phase-checklist)

**Copy only the text in the box below.** Use a fresh top-level session.

```text
Implement only Phase 1.2 of Turtle Tide on codex/turtle-tide. Read AGENTS.md and
turtle-tide/PLAN.md, especially the Phase 1 and 1.1 results, reference views and
handoff instructions. Inspect how steering, reef placement and camera heading
work together. Work solo.

Prototype one wider passage with a genuine choice of swimming either side of a
standalone reef pillar. Keep forward swimming, simple controls, a safe hands-free
path and a clear ascent. Rejoin open water naturally. Compare against the old
passage using the same Phase 1.1 lighting and coral on both routes. Check the
exposed fans as well as rock when testing clearance and the view from below.
Use the Phase 1.2 comparison and &passage=old. Keep the original 4.4 m
reference for fan sizes in outcrops.js independent of the steering limits.
Defer turning back, scoring, hazards and procedural course generation.

Add movement and clearance tests. Run node --test turtle-tide/tests/*.test.mjs.
Try keyboard and touch in portrait and short landscape. Share a repeatable
approach, both routes, timings, remaining issues and untested devices.

Tick only verified Phase 1.2 tasks in turtle-tide/PLAN.md. Tick checklist item 1.2
only when its tasks and Pass when checks pass. Append a dated progress entry even
if incomplete. Record player feedback, what to retain, open checks and the next
step. Update affected prompts. Commit only this step locally using short single-line
messages. Stop before 1.3. Leave worker versioning, merge, push and deployment
for later.
```

#### Phase 1.2 tasks

- [x] Compare the original ±4.4 m steering range with a wider opening in one later stretch. Leave the opening shelf and an unmodified bend available for comparison. Decouple the landmark position from the steering limit so widening the swim brings it within reach.
- [x] Place one off-centre pinnacle early enough to see both options. Give each side a distinct view and space to steer continuously at every depth. Leave the default glide clear. Test whether gently following the player's chosen heading helps the camera show the passage.
- [x] Keep the turtle and camera clear of rock, including on late approaches straight at it. Try gentle deflection along the nearer side. Avoid snapping onto a path, pulling the player back to centre or forcing a dive. Preserve released offset and depth wherever there is open water.
- [x] Verify both sides, both outer edges, changes of mind and hands-free travel. Test shallow and maximum-depth starts, full ascent within four seconds, camera clearance, release and return to blue. Check that the new guidance never implies an impassable opening.
- [x] Record a common starting view and steering instructions for both routes. Compare the sense of freedom with the original passage. Carry the accepted steering and clearance rules into later prompts.

**Pass when** from the same approach a player can deliberately take either side using the usual controls, see the difference and continue into open blue. Neither path traps the player, hides the turtle behind rock or blocks air. A hands-free swim also passes safely. Test full turns and return visits separately in [1.2a](#phase-12a-swim-freely-in-any-direction).

### Phase 1.2a. Swim freely in any direction

**GPT-6.3 Astra · high** · [Back to checklist](#phase-checklist)

**Copy only the text in the box below.** Use a fresh top-level session.

```text
Review only Phase 1.2a of Turtle Tide on codex/turtle-tide. Read AGENTS.md
and turtle-tide/PLAN.md, especially the player review after 1.2, the reference
views and the handoff. Work solo. Use 553cd6d as the 1.2 comparison.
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
Commit only this step locally following the phase commit convention above. Stop before
1.3. Leave worker versioning, merge, push and deployment for later.
```

#### Phase 1.2a tasks

- [x] Replace fixed forward travel along the course with horizontal world position and a heading. Try proportional turns with Left/Right or horizontal drag. Keep the turtle gliding ahead as it turns. On release, stop turning and keep the new heading and depth. Test small corrections, sustained turns, diagonals and crossing the angle wrap.
- [x] Ease the level chase camera around with the turtle. Keep the direction of travel legible on a phone, including mid-turn, when changing turn direction and when looking up. Align the wake with actual travel. Keep the sun, surface patterns and landmarks fixed in the world.
- [x] Make the shelf, open ocean and reef explorable from either side and from behind. Check sand extent, return up the slope, scenery visibility and reuse. The same pillar should still be there on return. Let a hands-free turtle follow a safe opening. Let players leave any suggested route and find it again using landmarks and optional particle cues.
- [x] Recheck the full turtle, animated tips, trailing camera and sightline against rocks, ledges and exposed fans from all angles. Try glancing along a face and turning away from a head-on approach. Avoid traps, forced dives and camera jumps. Test a clear ascent from 11 m within four seconds even while turning.
- [x] Compare the same starts against 1.2. From the opening, choose a different way across the shelf. From `?at=16&depth=6`, turn a quarter circle either way, release and swim straight for 15 s (about 51 m at 3.4 m/s). Turn back and find the reef. From `?at=33&depth=6`, circle the pillar in each direction. Record the actual paths, time to turn, frame intervals and player response. Use the distance as a trial, never a boundary.

**Pass when** a player can set off in a direction of their choosing from the start, keep going well beyond the old passage, turn around and revisit the same reef. They can swim a full loop around the pillar without hitting an invisible side limit, being steered back onto the course or seeing scenery move to follow them. The turtle stays visible, the camera stays comfortable and holding Up works throughout. Compare that freedom with the hands-free glide before settling the steering for 1.3.

### Phase 1.3. Refine the turtle and its swimming

**GPT-6.3 Astra · medium** · [Back to checklist](#phase-checklist)

**Copy only the text in the box below.** Use a fresh top-level session.

```text
Implement only Phase 1.3 of Turtle Tide on codex/turtle-tide. Read AGENTS.md and
turtle-tide/PLAN.md, including the progress log, reference views, Phase 1.3 motion
table and phase handoff. Work solo. Inspect turtle.js and how the swim, camera,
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

In turtle-tide/PLAN.md tick verified Phase 1.3 tasks and tick item 1.3 only once
its tasks and Pass when checks pass. Update the original Phase 1 checks only with
evidence. Append a dated progress entry even if incomplete. Update affected prompts.
Commit only this step locally following the phase commit convention above. Stop before 1.3a.
Leave worker versioning, merge, push and deployment for later.
```

#### Phase 1.3 tasks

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

### Phase 1.3a. Refine the turtle’s surface

**GPT-6.3 Astra · medium** · [Back to checklist](#phase-checklist)

**Copy only the text in the box below.** Use a fresh top-level session.

```text
Implement only Phase 1.3a of Turtle Tide on codex/turtle-tide. Read AGENTS.md
and turtle-tide/PLAN.md, including art direction, phase handoff, Phase 1.3
reference views and the latest player feedback. Work solo. Inspect turtle.js.

Try a subtle increase in natural surface detail on the shell, head, neck and
flippers. Keep the friendly expression and eyes exactly as they are. Preserve
the geometry, silhouette, approved 2.5 s stroke at bebe114, swimming, water,
lighting and camera. Leave depth tuning for 1.4.

Compare with bebe114 at matched wave and stroke times. Share paired ready,
sunlit chase, 11 m and look-up views and a short moving comparison. Check
portrait and short landscape at both quality levels. Keep only details that
help at play size. Retain the original finish if it reads better.

Run node --test turtle-tide/tests/*.test.mjs. Record devices, frame times,
player feedback and open checks. Verify a fresh LAN preview and share the
Wi-Fi link for phone testing. Keep the combined phone review after 1.4.

Tick verified Phase 1.3a tasks in turtle-tide/PLAN.md and tick item 1.3a only
when its tasks and Pass when checks pass. Append a dated progress entry even
if incomplete. Record the chosen finish for 1.4 and update affected prompts.
Commit only this step locally following the phase commit convention above. Stop before 1.4.
Leave worker versioning, merge, push and deployment for later.
```

#### Phase 1.3a tasks

- [x] Capture the [Phase 1.3 reference views](#phase-13-reference-views) at `bebe114`. Match those poses, light and framing for the comparison.
- [x] Try slight grain and irregular olive and amber tones within the shell plates. Suggest shallow relief along the seams through shading. Preserve the pale rim and readable plate boundaries in shade.
- [x] Try soft scales on the head, a few shallow neck folds and clearer flipper markings with faint creases near the shoulders. Keep the brow, eyes and highlights intact. Avoid fine pores, deep wrinkles and heavy weathering.
- [x] Compare stills and movement at 390 × 844 and 844 × 390 on high and low quality. Watch for shimmer under moving sunlight, texture sliding during flex and lost contrast at 11 m. Compare frame intervals with the same settings and record what to keep or revert.

**Pass when** the selected finish keeps the face friendly up close and the shell and flippers easy to read in motion at phone size. Added detail should look natural without distracting sparkle or a repeatable performance loss. Keeping the original finish is a valid outcome if the comparison favours it. Carry the chosen appearance and unchanged `bebe114` motion into 1.4.

### Phase 1.4. Explore deeper water

**GPT-6.3 Astra · medium** · [Back to checklist](#phase-checklist)

**Copy only the text in the box below.** Use a fresh top-level session.

```text
Resume only Phase 1.4 of Turtle Tide on codex/turtle-tide. Read AGENTS.md and
turtle-tide/PLAN.md, including the Phase 1 reference views, progress log and phase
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

Tick only verified Phase 1.4 tasks in turtle-tide/PLAN.md. Tick checklist item 1.4
only when its tasks and Pass when checks pass. Record separate evidence for any
Phase 1 checks completed. Append a dated progress entry even if incomplete.
Update affected prompts and carry the measured ascent budget into Phase 2.
Commit only this step locally following the phase commit convention above. Stop before Phase 2.
Leave worker versioning, merge, push and deployment for later.
```

#### Phase 1.4 tasks

- [x] Start at `?at=18&depth=11` and compare the same view at 30 and 40 m in the prototype. Verify the displayed depth actually reaches each target. Swim down from the surface too. Judge how long it takes to reach something interesting and how much room still appears to lie below. Keep the final limit open until the motion comparison.
- [x] Gradually lose warm colours, caustics and sunbeams on descent into richer blue. Preserve the shell silhouette, flipper motion, guiding currents and a visible direction back to daylight. Compare with the shallow shelf, coral and upward views on return.
- [x] Check deep passes around the reef, far from the suggested route and back toward the shallows. Hide exposed pillar bases and abrupt scenery cutoffs. Keep the sand clearance, full ascent path and camera clear at every depth.
- [x] Compare the original 3.15 m/s ascent with stronger strokes and a faster climb that eases near air. Test holding Up from maximum depth, including diagonal steering, reversing a dive and releasing partway. Measure time to nose contact. Aim for four seconds and prefer a shallower limit if reaching air feels rushed or disorienting.
- [x] Record the selected depth, descent and worst ascent times, reasons for the choice and repeatable views. Compare both layouts and quality levels in motion. For the combined Phase 1 review, ask which coral the player spotted first and whether the turtle and opening still stand out. Keep missing phone timings and first-time bend predictions visible under Phase 1.

**Pass when** the descent feels deeper while the turtle, route and way back to daylight remain legible. No visible floor, abrupt lighting transition or camera jump gives away the deep limit. Holding Up reliably reaches air within the recorded budget from every playable route, with time for a child to react to the planned warning. Share the comparison for player feedback before settling the Phase 2 air rules.

### Phase 1.4a. Find reef beyond the original route

**GPT-6.3 Astra · high** · [Back to checklist](#phase-checklist)

```text
Review only Phase 1.4a of Turtle Tide on codex/turtle-tide. Work solo.
Keep the spacing approved at 62ca2c0. Use the 1.4a reference views for
regression checks. Revisit long gaps once gameplay is in place.
Keep unaided landmark recognition in the combined Phase 1 playtest.
Read AGENTS.md and turtle-tide/PLAN.md including the handoff, reference views
and progress log. Compare 33 s and 46 s swims with Phase 1.4 at c3b3a71.
Keep the approved turtle, free steering, shelf, original pillar loops and
30 m swim. Test finding another reef in open water and returning to the same
landmark. Keep fish and other wildlife for later.
Run node --test turtle-tide/tests/*.test.mjs from the root. Compare both layouts
and qualities, share a fresh Wi-Fi preview and report timings and open checks.
Tick only verified tasks and check 1.4a only when its acceptance checks pass.
Append a dated log, update prompts and commit only this step locally using short
single-line messages. Stop before 1.4b. Leave worker versioning and deployment.
```

#### Phase 1.4a tasks

- [x] From `?at=33&depth=6&heading=90` and heading −90, swim for 45 s. Repeat diagonally and at 30 m. Compare the empty stretches with the original course and note how far the player swims between landmarks.
- [x] Place occasional distinct coral reefs beyond the route. Keep quiet blue stretches, the opening and both pillar passages. Let players revisit the same formations from any heading. Keep rendering and collision in agreement through scenery reuse.
- [x] Check deep silhouettes, colourful ledges on ascent, fan clearance, camera retraction, unrestricted turns and full ascent within 3.64 s. Test crossing scenery boundaries and returning in both layouts on high and low.
- [x] Check the return with guidance off and record player feedback on the layout. Keep first-time navigation and sustained phone timings under Phase 1.

**Pass when** players who steer wide can discover and revisit reefs without following the original course. Keep the open ocean spacious and the ascent clear. Check the return with guidance off and get player feedback before Phase 2.

### Phase 1.4b. Grow fuller coral gardens

**GPT-6.3 Astra · medium** · [Back to checklist](#phase-checklist)

```text
Review only Phase 1.4b of Turtle Tide on codex/turtle-tide. Work solo.
Read AGENTS.md, the handoff and the 1.4b log in turtle-tide/PLAN.md.
Show the player the still and moving gardens. Ask which reefs they can
recognise on return and whether the colonies look connected and varied.
Keep the 62ca2c0 footprints, both loops, camera and 30 m swim. Keep wildlife
for later. If adjusting gardens.js, reef.js, banks.js or outcrops.js, repeat
the matched views, bounds, boom, ascent and pacing checks in the log.
Run node --test turtle-tide/tests/*.test.mjs
from the root. Share a fresh Wi-Fi preview, timings and open checks.
Tick verified tasks only and check 1.4b only after its acceptance checks pass.
Append a dated log, update affected prompts and commit only this step locally
following the phase commit convention above. Leave optimisation and further visual tuning
for 1.4c. Stop before 1.4c. Leave worker versioning and deployment for later.
```

#### Phase 1.4b tasks

- [x] Compare the [opening and original ledges](#phase-11-comparison) with the [offshore banks](#phase-14a-reference-views) at matched light and stroke times. Keep the pink pinnacle and the different crests and palettes recognisable from both directions.
- [x] Cover broad patches of crest and ledge with tightly grouped branching thickets, overlapping plates, rounded heads, fingers and soft fans. Mix large colonies with smaller growth filling the gaps. Vary which forms dominate each reef. Break up straight walls and repeated rows with shaded crevices. Keep swim openings clear and reserve gold for pickups.
- [x] Decide whether subtle movement helps at play size. If trialled, anchor soft fans at the base and let nearby tips sway very gently together with small variations. Keep hard colonies fixed. Check the full movement against the existing bounds. Leave stronger current cues for Phase 4.
- [x] Fit additions inside the existing bounds. Check flipper and camera clearance, both original loops, a guidance-off return, the 30 m silhouette and ascent in 3.64 s. Compare moving views and frame pacing in both layouts and qualities.

**Pass when** the shelf, pillar passages and offshore reefs look densely covered in varied, connected colonies even in a still frame without fish. The turtle and the way through stay clear. Check for floating pieces, distracting shimmer or a consistent slowdown. Share the comparison for review and revisit the open Phase 1 checks before Phase 2.

### Phase 1.4c. Optimise and refine the coral gardens

**GPT-6.3 Astra · medium** · [Back to checklist](#phase-checklist)

```text
Implement only Phase 1.4c of Turtle Tide on codex/turtle-tide. Work solo.
If another branch is active, use a separate worktree. Read AGENTS.md and
turtle-tide/PLAN.md, especially the handoff, 1.4c checks and latest feedback.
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
Tick only verified tasks and check 1.4c only once its acceptance checks pass.
Append a dated log, update affected prompts and commit only this step locally
following the phase commit convention above. Stop before Phase 2. Leave worker versioning
and deployment for later.
```

#### Phase 1.4c tasks

- [x] Measure the baseline, the optimisation alone and the final look. Use 390 × 844 and 844 × 390, forced high and low, same browser, DPR, light and stroke times. Start with the [original wall](../turtle-tide.html?at=29&depth=6), then the [shelf](../turtle-tide.html?at=4) and [rose bank](../turtle-tide.html?at=46&depth=6&x=53&heading=90&particles=0). Sum submitted triangles and draw calls across all passes for each matched frame. Separately record mean and p95 frame intervals from the second real-time 180-frame block with `&stats` on each swim. Report device and any unavailable measurements.
- [x] Keep instancing and the seeded colonies. Compare tighter visibility culling and simpler distant geometry where useful. Check that low quality reduces geometry work at the wall. Preserve the number and distribution of colonies, apparent cover, near silhouettes and sight distance. Watch for sudden transitions during turns, approaches, reflections and returns.
- [x] Refine growth within each patch. Vary branching, rounded lobes and plate edges, deepen contact shading and lighten growing tips. Try related shades within each colony and occasional contrasting accents. Keep the pink pinnacle and rose, mint and violet banks distinct in either direction. Check daylight and depth before adding saturation. Save gold for pickups and moving colours for wildlife.
- [x] Compare the 1.4b log views in stills and motion, including the reverse pinnacle, deep shelf return and guidance-off offshore return. Repeat both [pillar loops](#phase-12a-reference-views) and a turning ascent from 30 m. Verify bounds, flippers, fan tips, boom clearance and the 3.64 s ascent budget. Add regression checks for changed geometry or visibility logic where practical.

**Pass when** the original wall submits substantially fewer triangles on both qualities and layouts, with no consistent frame pacing regression across the three swims. Explain any increase in draw calls or cost elsewhere. The gardens keep their density and spacing, show more natural shapes and colour variation without fish, and remain recognisable without visible popping, shimmer, floating growth or loss of route clarity. Share matched evidence and record remaining phone and navigation checks under Phase 1 before Phase 2. Desktop counts alone cannot establish phone performance.

### Phase 2. Make one complete dive playable

**GPT-6.3 Astra · high** · [Back to checklist](#phase-checklist)

**Copy only the text in the box below.** The session will read and update the Phase 2 tasks in this file.

```text
Implement only Phase 2 of Turtle Tide on codex/turtle-tide. Read AGENTS.md and
turtle-tide/PLAN.md, including the progress log and phase handoff instructions. Inspect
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

In turtle-tide/PLAN.md, tick each verified item under “Phase 2 tasks” below this
prompt. Tick item 2 in the “Phase checklist” at the top only when all Phase 2 tasks
and the “Pass when” checks pass. Leave unverified items unchecked. Append a dated
Phase 2 entry to “Progress log” with results, open checks and the next step, even
if the phase is incomplete. Revise the plan and affected prompts as you learn.

Commit only the phase changes locally following the phase commit convention above. Share
the preview, test results and remaining issues. Stop before the next phase. Leave worker
versioning, merge, push and deployment for later.
```

#### Phase 2 tasks

- [x] Integrate the Phase 1.3 poses with breathing and play transitions. Finish responsive steering, camera framing, fish trails, score and best score. Clear held inputs on blur, pause and lost pointer capture. Make the first fish trail guide a dive and safe return. Test leaving it and coming back without resetting score, pickups or air.
- [x] Start with 30 seconds of air. Allow 3.64 s for the full 30 m ascent (436 steps at 120 Hz, rounded up) and use that budget to check that the deepest fish trail leaves time to react and surface. Carry physical-phone reaction time and partial-drag measurements into the Phase 2.1 warning review; player acceptance closes this playable-dive phase without claiming those measurements. Refill in about 1 second with the nose above water. Smooth the transition so bobbing doesn't interrupt a breath. Show a persistent air gauge with seconds, a surface marker and an upward arrow at 10 seconds. Make the last 6 seconds urgent with text, shape and sound.
- [x] Animate a [quick exhale and inhale at the surface](https://www.nhm.ac.uk/discover/sea-turtles-serene-marine-marvels.html). Use the existing snout lift and contact ripple. Time the breath sound and gauge refill to that motion. Hold breath underwater. Let a few bubbles caught around the shell and flippers trail away on the next dive.
- [x] Pool small translucent bubbles with bright rims. Give each a brief push from the swimmer, then let it drift with the current, wobble upward and vanish at the surface. Vary size and spacing. Keep bubbles distinct from golden pickups and avoid covering the camera.
- [x] Add countdown, pause, resume, replay, session break and oxygen depletion. Pause on backgrounding. Keep the air gauge visually distinct from the session clock.

**Pass when** a player can dive, collect, refill, run out of air and replay on keyboard and touch. Test partial refills, exact-zero transitions, suspended tabs and session persistence.

### Phase 2.1. Underwater sound design

**GPT-6.2 Sol · medium** · [Back to checklist](#phase-checklist)

**Copy only the text in the box below.** The session will read and update the Phase 2.1 tasks in this file.

```text
Implement only Phase 2.1 of Turtle Tide on codex/turtle-tide. Work solo.
Read AGENTS.md and turtle-tide/PLAN.md, especially the phase handoff, latest
progress log and Phase 2.1 tasks and acceptance checks. Inspect the current
game before editing. Preserve the approved swim, water, reef, turtle, world
pickup IDs, air rules, pause and session timing. Keep Study separate.

Start from the playable Phase 2 dive. The player found the simple tones
and filtered noise poor. Replace the placeholders with a convincing, gluggy
underwater soundscape using native Web Audio. Inspect audio.js, main.js,
air.js and the stroke and bubble timing. Keep the game build-free.

Make the ocean audible between events. Bring in rolling surf near the top,
soften it while diving and let occasional distant whale calls emerge in
open water. Give flipper sweeps, escaping bubbles, golden fish, exhale,
inhale and urgent air distinct sounds. Keep them gentle for children.
Tune by listening through a whole dive and a rapid sequence of catches.
Keep countdown timing and its existing event hook for 2.3. Leave composition,
new menus and animal encounters for later. Keep room in the mix for 2.2.

Use the Phase 2 play and inspection notes for a repeatable dive. Check a
partial breath, diving again, a long surface glide and the 30 m warning.
Compare sound on and off and ask the player for a phone listening check.
Keep the provisional warning times until the phone evidence is available.

Run node --test turtle-tide/tests/*.test.mjs and relevant browser checks.
Use normal play for audio. Preview portrait and short landscape on an isolated
LAN snapshot. Verify the Wi-Fi link in a fresh integrated tab. Share it with
repeatable playtest steps, results and any untested devices or listening checks.

Tick only verified items under Phase 2.1 tasks. Tick 2.1 in the Phase
checklist only after every task and Pass when check passes. Leave other
open checks visible. Append a dated Phase 2.1 progress entry with decisions,
tests, preview, feedback, outstanding checks and the next step even if
incomplete. Update affected prompts and handoffs as needed.

Commit only this refinement locally following the phase commit convention above. Stop
before Phase 2.2. Leave worker versioning, merge, push and deployment for later.
```

#### Phase 2.1 tasks

- [ ] Build a quiet, evolving water ambience. Crossfade surf, underwater wash and deeper resonance from the swimmer's depth below the surface. Hold depth as the sand falls away and confirm the sound stays continuous. Vary the spacing and pitch of distant whale calls. Keep them distinct from a nearby animal or danger.
- [ ] Follow the turtle's sweep and glide with soft swishes. Give the next dive a short, irregular cluster of rounded glugs matched to the visible bubbles. Keep breathing sounds at the surface. Match the existing 0.15 s exhale and remaining inhale to the one-second refill. Cut an interrupted breath short and avoid retriggering while bobbing.
- [ ] Pair each awarded fish with a little liquid pop and a clear pitched sparkle. Vary consecutive catches gently and cap overlapping voices. Keep the urgent air cue audible through surf and pickups without startling the player. Preserve the arrow, text and gauge when muted.
- [ ] Reuse the audio context and buffers. Unlock on a player gesture, honour the saved sound setting and handle unavailable audio gracefully. Fade or stop active and scheduled sounds on mute, pause, backgrounding, depletion and break. Check resume, replay, reload and several dives for doubled layers, stale cues, clicks or growing node counts.
- [ ] Compare the old and new sounds at similar listening levels. Try the opening, a descent to 30 m, a warning, a partial breath and the surface on speakers and headphones where available. Record player feedback on depth, glugs, comfort and cue clarity. Separate listening results from automated timing and level checks.

**Pass when** the player can hear the change from surf to deep water and back, recognise a catch, a breath and an urgent warning by ear, and enjoy a full dive without harsh beeps, obvious seams or distracting repetition. Rapid catches and an interrupted breath sound clean. Pause and replay leave a single ocean ambience, and muted play retains every essential cue. Record any unavailable listening review as open.

### Phase 2.2. Original music

**GPT-6.3 Astra · medium** · [Back to checklist](#phase-checklist)

**Copy only the text in the box below.** The session will read and update the Phase 2.2 tasks in this file.

```text
Implement only Phase 2.2 of Turtle Tide on codex/turtle-tide. Work solo.
Read AGENTS.md and turtle-tide/PLAN.md, especially the phase handoff, latest
progress log and Phase 2.2 tasks and acceptance checks. Inspect the current
game before editing. Preserve the approved swim, water, reef, turtle, world
pickup IDs, air rules, pause and session timing. Keep Study separate.

Compose an original, gentle underwater theme for children. The player wants
the melodic quality and care of Meadow Hop. Read meadow-hop/music.js and
meadow-hop/audio.js for phrasing, arrangement and scheduling ideas. Leave
Meadow Hop untouched. Give Turtle Tide its own melody, rhythm and sound.

Write a memorable opening phrase, a reply, a contrasting passage and a
varied return. Let the music breathe with the glide. Try soft plucked or
bell-like notes, warm sustained harmony and a light pulse. Choose the
combination that feels curious, calm and adventurous over the 2.1 ocean.
Listen to at least two complete cycles and check how a short replay feels.
Leave the countdown flourish and screen animation to 2.3.

Use native Web Audio and the existing context. Add independent, persistent
Music and Sound controls. Respect previously muted players. Test every
combination, including music alone, and check audio on tab suspension and
repeated resumes. Invite feedback on the melody and balance in normal play.

Run node --test turtle-tide/tests/*.test.mjs and relevant browser checks.
Use normal play for audio. Preview portrait and short landscape on an isolated
LAN snapshot. Verify the Wi-Fi link in a fresh integrated tab. Share it with
repeatable playtest steps, results and any untested devices or listening checks.

Tick only verified items under Phase 2.2 tasks. Tick 2.2 in the Phase
checklist only after every task and Pass when check passes. Leave other
open checks visible. Append a dated Phase 2.2 progress entry with decisions,
tests, preview, feedback, outstanding checks and the next step even if
incomplete. Update affected prompts and handoffs as needed.

Commit only this refinement locally following the phase commit convention above. Stop
before Phase 2.3. Leave worker versioning, merge, push and deployment for later.
```

#### Phase 2.2 tasks

- [ ] Compose a singable motif with a clear contour, rests, an answering phrase, harmonic movement and a contrasting section. Bring the motif back with a change of register, accompaniment or rhythm. Document the chosen tempo, metre, form and instruments for 2.3.
- [ ] Arrange an original, softly articulated score. Let phrases thin out so the ocean and distant calls can be heard. Balance the melody against a string of pickups, a surface breath and urgent air. Keep the warning clear at ordinary listening volume.
- [ ] Schedule from the audio clock with bounded lookahead. Check a seamless repeat, a short dive followed by replay and a longer swim over multiple cycles. Avoid a repeated opening fragment on every replay, drifting tempo, clicks and notes queued through a pause.
- [ ] Route music and effects through separate gains. Sound controls the ocean and gameplay effects. Music controls the score. Preserve the existing sound preference, default music off for a previously muted player, and store subsequent choices independently. Test all four settings across reload, including unavailable storage and audio.
- [ ] Verify gesture start, pause, resume, hidden tabs, depletion, replay and session break. Listen through two cycles with and without effects, including on phone speakers where available. Record the player's response to the tune, repetition and mix.

**Pass when** the player can recognise the returning melody and finds it gentle and engaging across repeated dives. The transition between cycles sounds natural. Breaths and warnings remain clear with both layers enabled. Either layer can play alone, both can stay silent, and the chosen settings survive reload without overlapping music on resume.

### Phase 2.3. Gameplay presentation

**GPT-6.3 Astra · medium** · [Back to checklist](#phase-checklist)

**Copy only the text in the box below.** The session will read and update the Phase 2.3 tasks in this file.

```text
Implement only Phase 2.3 of Turtle Tide on codex/turtle-tide. Work solo.
Read AGENTS.md and turtle-tide/PLAN.md, especially the phase handoff, latest
progress log and Phase 2.3 tasks and acceptance checks. Inspect the current
game before editing. Preserve the approved swim, water, reef, turtle, world
pickup IDs, air rules, pause and session timing. Keep Study separate.

Give the opening, countdown and replay a playful underwater character.
Review the approved face and chase views, the 2.1 sound palette and the
2.2 melody. Let the turtle greet the player. Explain the goal in a short
line a child can understand. Keep Swim easy to spot and steering obvious.

Animate 3, 2, 1, Swim! with buoyant, readable numerals, a few rising
bubbles and a short musical answer that fits the theme. Synchronise the
three beats with the existing free countdown and camera turn. Show Swim!
on the first playable step. Let a held arrow or drag work immediately.
Keep the countdown sounds useful with music off and the visuals clear
with all audio off. Respect reduced motion.

Polish pickup feedback, pause, out-of-air, session break and replay.
Check compact screens and safe areas. Test repeated input, interrupted
countdowns, blur, lost capture, backgrounding and replay. Compare the
result in motion with the Phase 2 opening and ask what a new player
understands before explaining it. Leave wildlife and hazards for Phase 3.

Run node --test turtle-tide/tests/*.test.mjs and relevant browser checks.
Use normal play for audio. Preview portrait and short landscape on an isolated
LAN snapshot. Verify the Wi-Fi link in a fresh integrated tab. Share it with
repeatable playtest steps, results and any untested devices or listening checks.

Tick only verified items under Phase 2.3 tasks. Tick 2.3 in the Phase
checklist only after every task and Pass when check passes. Leave other
open checks visible. Append a dated Phase 2.3 progress entry with decisions,
tests, preview, feedback, outstanding checks and the next step even if
incomplete. Update affected prompts and handoffs as needed.

Commit only this refinement locally following the phase commit convention above. Stop
before Phase 2.4. Leave worker versioning, merge, push and deployment for later.
```

#### Phase 2.3 tasks

- [ ] Frame the title, turtle face and **Swim** action together. Try a welcome such as “Catch golden fish. Swim up for air!” with a brief control hint. Keep both audio controls reachable. Check keyboard focus, accessible labels, touch targets, safe areas and rotation.
- [ ] Give each numeral a distinct entrance and a calm settling motion. Time three watery notes and a resolving **Swim!** flourish to the animation. Use the Sound preference for countdown cues and coordinate with the music entrance. Offer a simple reduced-motion version. Confirm the countdown remains legible when muted.
- [ ] Keep the three seconds free of air loss, session cost, movement and scoring. Preserve the face-to-chase transition. Check a held arrow and drag on the first playable step, rapid repeated starts, pause during countdown and tab suspension. Prevent duplicate starts, lingering cues or delayed sound.
- [ ] Make the score respond to the pickup glint and chime once per award. Keep the turtle, approaching fish, air and warnings visible. Give pause, depletion, replay and the break clear, gentle messages and actions. Keep resume immediate and preserve the session across replay.
- [ ] Compare ready, countdown, first catch, low air and end screens in motion at 390 × 844 and 844 × 390, including muted and reduced-motion runs. Check a new player's understanding of the goal, when to steer and how to take a breath. Record device, feedback and any open checks.

**Pass when** a new player understands the goal and when to swim, can start and replay without coaching, and sees the turtle throughout the transition. The countdown feels playful and lands on control handoff. Muted and reduced-motion runs communicate the same information. No flourish hides urgent air, delays input, changes the score twice or resets the session.

### Phase 2.4. Fish, energy and swimming speed

**GPT-6.3 Astra · medium** · [Back to checklist](#phase-checklist)

This is a proposed playtest experiment. Keep the energy curve, speed range and depletion behaviour open until we have tried them in motion.

**Copy only the text in the box below.** The session will read and update the Phase 2.4 tasks in this file.

```text
Implement only Phase 2.4 of Turtle Tide on codex/turtle-tide. Work solo.
Read AGENTS.md and turtle-tide/PLAN.md, including the phase handoff, latest
progress log and Phase 2.4 tasks and acceptance checks. Inspect the current
swim, fish, oxygen, HUD and start-screen instructions before editing.

Prototype catching fish to replenish energy, with more energy giving more
swimming speed. Keep oxygen separate: only surfacing refills it. Try gradual
energy use and a bounded, smoothly changing speed. Choose the values through
playtesting. Keep a useful minimum speed and a reliable way to reach air.
Do not introduce another game-over condition without player feedback.

Show clearly labelled energy and oxygen bars. Update the start screen to
explain both: catch fish to keep energy up and swim faster; watch oxygen
and head to the surface for more. Keep the copy short and inviting for kids.
Review turning, fish reachability, camera, reefs and oxygen warnings at both
speed extremes, including a deep return to air at low energy. Keep study
bookmarks reproducible and preserve pause, replay and session behaviour.

Run node --test turtle-tide/tests/*.test.mjs and relevant browser checks.
Share a verified isolated Wi-Fi preview for a physical-phone playtest.
Tick only verified Phase 2.4 tasks and tick 2.4 in the Phase checklist only
when all tasks and Pass when checks pass. Append a dated progress entry,
including chosen values, feedback, tests and open checks. Update affected
prompts. Commit following the phase commit convention above. Stop before
Phase 3. Leave worker versioning, merge, push and deployment for later.
```

#### Phase 2.4 tasks

- [ ] Prototype energy replenished by fish and used during swimming. Compare starting energy, reward per fish and drain rate. Keep score and collected fish IDs intact; each pickup awards energy once, capped at the maximum. Fish never refill oxygen.
- [ ] Let higher energy increase swimming speed within a bounded range. Ease speed changes so pickups feel rewarding without jerking the camera. Playtest low energy and missed fish; retain useful movement and avoid a spiral where a slow turtle cannot catch food. Record the chosen curve and revisit it with player feedback.
- [ ] Show two distinct, labelled bars: **Energy** and **Oxygen**. Keep score, both meters and urgent oxygen cues readable in portrait and short landscape, including muted play. Explain on the start screen how catching fish keeps energy up and swimming faster, and how surfacing restores oxygen. Ask a child to explain the two meters before coaching.
- [ ] Recheck fish trails, turning room, reef clearance, camera motion and later encounter budgets across the full speed range. Measure the worst return from 30 m at low energy, including turning, partial touch input and reaction time. Preserve a dependable ascent and revise warnings or speed coupling if needed; the existing 3.64 s budget must be reverified if vertical speed changes.
- [ ] Test energy caps, pickup awards, smooth speed changes, pause, countdown, replay and session breaks. Keep study/reference views reproducible. Compare desktop and physical-phone play, record whether collecting fish feels rewarding and leave unavailable checks open.

**Pass when** catching fish visibly restores energy and gives a noticeable, controllable speed reward. A child understands how to refill both meters. Low energy still allows recovery and a safe return to air, with verified warning margins. The two bars stay legible, movement and camera remain comfortable, and pause, replay and session timing retain their existing behaviour. Settle values through player feedback rather than treating the first prototype as final.

### Phase 3. Add the four animal encounters

**GPT-6.3 Astra · high** · [Back to checklist](#phase-checklist)

**Copy only the text in the box below.** The session will read and update the Phase 3 tasks in this file.

```text
Implement only Phase 3 of Turtle Tide on codex/turtle-tide. Read AGENTS.md and
turtle-tide/PLAN.md, including the progress log and phase handoff instructions. Inspect
the current code and complete the full Phase 3 checklist and acceptance checks.

Build the reef wildlife and the four collision hazards. Keep scenery distinct from
pickups and threats. Reserve whales for deep open ocean. Generate seeded areas with
recognisable landmarks on return. Use Phase 1.2a turning and clearance rules
from all headings, including exposed fans, moving flippers and the camera boom.
Preserve collected fish IDs across area eviction and return. Update the
Phase 2 world anchors and their open-water checks with the new layout.
Keep collision bounds and display instances on the same world origins when
replacing the study’s 216 m repeats along Z and the offshore repeats on both axes.
Allow a safe ascent and visible warnings when revisiting an area.
Keep the 2.1 distant calls distinct from nearby whale encounters. Check new
warnings against the music and ocean, then repeat with all audio muted.

After defining movement paths and collision shapes, you may delegate independent
collision and reachability tests to one GPT-6.2 Sol child agent. Keep encounter logic,
animation and integration with the lead.

Verify near misses, single impacts, reef boundaries and safe routes at maximum pace.
Record reproducible seeds and check warnings on a narrow screen with sound muted.

Run relevant tests and preview in portrait and short landscape. Report untested devices
or checks.

In turtle-tide/PLAN.md, tick each verified item under “Phase 3 tasks” below this
prompt. Tick item 3 in the “Phase checklist” at the top only when all Phase 3 tasks
and the “Pass when” checks pass. Leave unverified items unchecked. Append a dated
Phase 3 entry to “Progress log” with results, open checks and the next step, even
if the phase is incomplete. Revise the plan and affected prompts as you learn.

Commit only the phase changes locally following the phase commit convention above. Share
the preview, test results and remaining issues. Stop before the next phase. Leave worker
versioning, merge, push and deployment for later.
```

#### Phase 3 tasks

##### Reef life and scenery

- [ ] Bring back the reef from phase 1 at irregular intervals, with stretches of quiet open water between visits. Vary shelf height, channel width, coral clusters and the side the reef approaches from. Keep solid scenery clear of every playable passage, including both sides of any retained pinnacle. Allow an unobstructed ascent throughout.
- [ ] Let schools of small striped blue, turquoise and orange reef fish drift gently above the coral, turn together, split around outcrops and regroup. Keep them off the pickup trail. Reserve solid gold, a glint and a chime for collectibles. Check the distinction at phone size without sound.
- [ ] Give stingrays a slow rippling motion along their broad fins as they skim sand, with trailing tails and soft shadows. Occasionally reveal an octopus in the middle distance, its mantle gently pulsing and eight arms reaching over rock before it slips into a crevice. Use natural proportions and movement. Check that the silhouette reads at gameplay distance.
- [ ] Rarely show a scuba diver or a buddy pair beyond the reef, with masks, tanks, alternating fin kicks and intermittent clusters of regulator bubbles. Stage one sighting at a time so players have time to notice it.
- [ ] Treat reef life and divers as scenery. Keep them clear of the player's path and hazard warnings. Use instancing for repeated corals and fish, simpler distant geometry and pooled reef sections. Check frame times with schools, bubbles and sunbeams visible together.

##### Collision hazards

| Animal | Readable warning | Evasion |
| --- | --- | --- |
| Shark | Fin and tail sweep in from one side | Change depth or pass behind |
| Whale | Broad shadow and a slow call well ahead | Follow the open side or vertical gap |
| Dolphin | A visible arc across the route | Wait for the crossing to clear or duck under |
| Large stinging jellyfish | Pulsing violet bell with bright trailing tentacles | Steer around the whole silhouette |

- [ ] Introduce one species at a time. End the run on contact with any of the four. Fit forgiving collision shapes inside visible bodies and tentacles. Check the full path between simulation steps for fast crossings.
- [ ] Reserve whale encounters for deep open ocean. Check the entire crossing and warning distance against reef and shelf boundaries. A whale can surface over deep water even when the turtle is near the top. Test that no whale enters a reef passage or the opening shallows.
- [ ] Animate [whale and dolphin blowholes](https://nmlc.org/how-do-whales-breathe/) on occasional surfacing arcs. A [dolphin can begin exhaling just before surfacing](https://seaworld.org/animals/all-about/bottlenose-dolphin/adaptations/). Show a short burst rising from the top of its head, then a swirl at the waterline. Give whales a larger surface disturbance and a deeper whoosh. Stagger breaths across a pod. Keep the camera underwater.
- [ ] Let animals passing through aerated water draw loose trails of tiny bubbles into their wakes. In deep water use drifting particles to show movement. Avoid constant bubble streams from animals. Check that bubbles never hide a warning or suggest a collision.
- [ ] Generate seeded areas. Keep reefs in place on return. Check reachable positions over time using actual turning and swimming speeds, moving obstacles, air remaining and a reaction allowance. Reserve a way to breathe, reject impossible layouts and fall back to open water. Increase complexity gradually while keeping warnings in view.

**Pass when** near misses are safe, each impact ends the run once with the correct reason, and seeded tests find a reachable breath at maximum pace. Inspect approaches on a narrow screen with sound muted.

### Phase 4. Give the water a push

**GPT-6.3 Astra · high** · [Back to checklist](#phase-checklist)

**Copy only the text in the box below.** The session will read and update the Phase 4 tasks in this file.

```text
Implement only Phase 4 of Turtle Tide on codex/turtle-tide. Read AGENTS.md and
turtle-tide/PLAN.md, including the progress log and phase handoff instructions. Inspect
the current code and complete the full Phase 4 checklist and acceptance checks.

Work solo. Add waves, physical currents and overtaking dolphin wakes. Preserve the
gentle guiding currents. Make sideways pushes visibly distinct, predictable and
counterable. Update route checks to account for drift. Test pushes toward the pillar
from different headings, including a turn against the flow.

Use the Phase 1.3 motion table for corrective strokes and recovery. Test turns across
the flow, surfacing in waves, reduced motion and maximum-speed encounters.
Demonstrate that a wake cannot force a collision or prevent a breath.

Run relevant tests and preview in portrait and short landscape. Report untested devices
or checks.

In turtle-tide/PLAN.md, tick each verified item under “Phase 4 tasks” below this
prompt. Tick item 4 in the “Phase checklist” at the top only when all Phase 4 tasks
and the “Pass when” checks pass. Leave unverified items unchecked. Append a dated
Phase 4 entry to “Progress log” with results, open checks and the next step, even
if the phase is incomplete. Revise the plan and affected prompts as you learn.

Commit only the phase changes locally following the phase commit convention above. Share
the preview, test results and remaining issues. Stop before the next phase. Leave worker
versioning, merge, push and deployment for later.
```

#### Phase 4 tasks

- [ ] Distinguish physical currents from Phase 1's gentle forward flow. Show a denser, turbulent band of bubbles crossing the route and plants bending sideways before the push begins. Test that players can tell which flow requires steering. Start with a gentle, short push that steering can overcome. Broad waves add slight near-surface bobbing without taking away a breath.
- [ ] Let a dolphin pod overtake at a safe distance beside the turtle. Show it alongside before its foamy wake crosses the path. Only visible crossing dolphins can hit the turtle. Never hit the player from behind.
- [ ] Blend in stronger, more frequent corrective strokes when resisting a physical current. Ease back into the normal rhythm without resetting the stroke. Check that passive guiding streams leave the stroke alone.
- [ ] Include drift in route checks. Cap displacement, keep upward control and leave recovery space. Reduce camera motion independently of physics.

**Pass when** the player can predict and counter a push, including when circling a reef, and the stroke returns smoothly to cruising. A wake alone cannot force a collision or deny air.

### Phase 5. Make litter a recoverable emergency

**GPT-6.2 Sol · medium** · [Back to checklist](#phase-checklist)

**Copy only the text in the box below.** The session will read and update the Phase 5 tasks in this file.

```text
Implement only Phase 5 of Turtle Tide on codex/turtle-tide. Read AGENTS.md and
turtle-tide/PLAN.md, including the progress log and phase handoff instructions. Inspect
the current code and complete the full Phase 5 checklist and acceptance checks.

Add the recoverable litter encounters, including small air penalties and the bag
emergency. Keep the escape simple and accessible. Trial the pen only if it reads clearly
at phone size. Record the decision.

Work solo unless the bag animation warrants separate work. After defining attachment
points, you may delegate procedural litter models and snag animation to one GPT-6.3
Astra child agent. Keep escape rules, HUD, simulation and tests with the lead.

Use the Phase 1.3 motion table for the snagged flipper and recovery. Verify
simultaneous contacts, one penalty per item even after turning back, a clear
ascent on any heading, pause during a snag, release, depletion and replay.

Run relevant tests and preview in portrait and short landscape. Report untested devices
or checks.

In turtle-tide/PLAN.md, tick each verified item under “Phase 5 tasks” below this
prompt. Tick item 5 in the “Phase checklist” at the top only when all Phase 5 tasks
and the “Pass when” checks pass. Leave unverified items unchecked. Append a dated
Phase 5 entry to “Progress log” with results, open checks and the next step, even
if the phase is incomplete. Revise the plan and affected prompts as you learn.

Commit only the phase changes locally following the phase commit convention above. Share
the preview, test results and remaining issues. Stop before the next phase. Leave worker
versioning, merge, push and deployment for later.
```

#### Phase 5 tasks

- [ ] Give cups and shoes distinct, dull silhouettes. Charge 2 seconds of air once on contact, then tumble the item away. Trial a striped pen with a clear cap as a choking hazard only if recognisable at phone size. Have the turtle spit it out with a brief cough and a 3-second penalty. Omit it if it looks like a fish or a speck.
- [ ] Limit the snagged flipper’s sweep slightly. Keep the animation calm and upward control intact. Blend back into the current swimming rhythm on release, including when surfacing mid-stroke.
- [ ] Give a translucent bag obvious handles and a crumpled outline distinct from a jellyfish. On contact, snag a flipper, double air drain and show a steady red border, bag icon and “Swim up to get free!” Keep steering responsive. At the surface the bag slips off and breathing resumes. No rapid tapping or flashing.
- [ ] Allow only one penalty per object. Avoid overlapping emergencies. Suppress new hazards and wakes during escape and reserve a clear ascent when placing bags. Introduce the first bag with ample air. Only zero air or a dangerous animal ends a run.

**Pass when** children can tell what to avoid without relying on colour, escape with a single sustained gesture and understand why air changed. Check that the affected flipper returns smoothly to its normal sweep. Test simultaneous contacts, pause during a snag, release, depletion and replay.

### Phase 6. Polish and integrate

**GPT-6.3 Astra · high** · [Back to checklist](#phase-checklist)

**Copy only the text in the box below.** The session will read and update the Phase 6 tasks in this file.

```text
Implement only Phase 6 of Turtle Tide on codex/turtle-tide. Read AGENTS.md and
turtle-tide/PLAN.md, including the progress log and phase handoff instructions. Inspect
the current code and complete the full Phase 6 checklist and acceptance checks.

Review the 2.1 soundscape, 2.2 score, 2.3 presentation and 2.4 energy/speed with all encounters
enabled. Balance the final mix and verify both saved audio settings offline.
Polish the game, check accessibility and performance, and integrate the launcher,
gallery, README and offline cache. Include motion.js, outcrops.js and banks.js in the
runtime asset list. Document turning and release. Compare long
swims away from the opening and return visits against the Phase 1 visual and
frame-time baseline.

Once filenames are stable, you may delegate the launcher, README and worker asset list
to one GPT-6.2 Sol child agent. Keep screenshots, visual tuning, the single cache
version change and offline verification with the lead.

Run Turtle Tide and Meadow Hop regression suites. Test fresh installs and upgrades at
both the root and /games/, including blocked-CDN recovery. Follow the plan's
main-plus-one cache rule and record the main revision used. Leave final rebase and
release verification for the separate merge step.

Run relevant tests and preview in portrait and short landscape. Report untested devices
or checks.

In turtle-tide/PLAN.md, tick each verified item under “Phase 6 tasks” below this
prompt. Tick item 6 in the “Phase checklist” at the top only when all Phase 6 tasks
and the “Pass when” checks pass. Leave unverified items unchecked. Append a dated
Phase 6 entry to “Progress log” with results, open checks and the next step, even
if the phase is incomplete. Revise the plan and affected prompts as you learn.

Commit only the phase changes locally following the phase commit convention above. Share
the preview, test results and remaining issues. Leave rebase, merge, push and deployment
for a separate request.
```

#### Phase 6 tasks

- [ ] Tune pace, presentation and the final balance of ocean, music, pickups and hazard warnings after playtesting. Check all four audio settings offline. Check focus, accessible labels, reduced motion, muted play, safe areas, rotation, storage failures and repeated runs for leaks.
- [ ] Add the launcher card, gallery screenshot and README including controls, Three.js pin and offline behaviour. Register the entry and every runtime module in `worker.js`. Reuse both pinned CDN entries. Bump `CACHE_NAME` once per deployment changing cached files.
- [ ] Verify at both the site root and `/games/`. Install from the launcher on a fresh origin and open the game offline for the first time. Test a cache upgrade with the CDN blocked, confirm other games still work, then restore the CDN and check that one controlled online load restores offline play.

**Pass when** tests and browser checks pass, the launcher works offline and the final water still meets the performance and visibility goals. Record any remaining issues before release.

## Merge and deployment

1. Keep one commit per phase or subphase where possible on `codex/turtle-tide`, following the phase commit convention above. Keep unrelated changes separate. Defer the worker version change to the final integration commit for the deployment. Planning alone needs no bump.
2. Fetch `origin` and rebase the feature branch onto the latest `origin/main`. Preserve each commit in order. Resolve worker conflicts by keeping main’s latest assets and behaviour plus Turtle Tide’s additions.
3. Read `CACHE_NAME` from the updated main branch. For a deployment changing cached files, set the final value to **main’s version plus one**. Replace any stale feature-branch bump, even if Git reports no conflict. For example, if main advanced from v43 to v45, ship v46. Verify the final diff against main contains a single version change.
4. Rerun the regression suites and offline upgrade checks after rebasing. Once approved for release, fast-forward main to the rebased tip with `git merge --ff-only codex/turtle-tide` from an up-to-date main. Preserve individual commits without squashing or creating a merge commit. If main advances again, repeat the rebase, version check and verification before publishing.

## Phase 1 reference views

Serve the root of an isolated game snapshot over HTTP and open [Turtle Tide](../turtle-tide.html). The study imports the same pinned Three.js 0.180.0 module and core as Meadow Hop. A fresh load needs CDN access. Offline entry and worker integration remain in Phase 6.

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

### Phase 1.1 comparison

Compare the same seeded swim at `31b3d16` and the end of Phase 1.1 (`6d0a504`). Append `&passage=old` to reproduce the latter layout in 1.2. Use `7209a6e` for the original murky reef. Run both layouts and both forced quality levels above without steering. Reload the still separately to match the wave time and camera exactly.

| Moving approach | Reference still | What to check |
| --- | --- | --- |
| `?at=2` through 6 s | `?at=4&still` | Pink forks on either side of the sand, with the shell clear against the gap. |
| `?at=27&depth=6` through 32 s | `?at=29&depth=6&still` | In portrait, follow the pink fan on the right through the shaft. The blue opening should remain visible to its left. |
| `?at=27&depth=10&x=4.4` through 31 s | `?at=29&depth=10&x=4.4&still` | Look up the wall past the mint and violet fans. Check that the pillars behind them fade smoothly. |

### Phase 1.2 comparison

Start at [the split](../turtle-tide.html?at=33&depth=6) in either reference layout. Reload between passes. Full steering means an arrow key or a drag of about 60 CSS pixels held from the same starting point. Add `&hold` and press **H** to start on cue with a keyboard. For matched wave times start directly without holding.

| Pass | Input from 33 s | What to watch |
| --- | --- | --- |
| [Original](../turtle-tide.html?at=33&depth=6&passage=old) | Hold Right for 4 s and release. | Sideways travel stops at +4.4 m alongside the right wall. |
| Left | Glide hands-free or hold Left for ½ s and release. | The tall pink fan passes on the right. A short turn leaves the turtle at −1.65 m. |
| Right | Start immediately, hold Right for 4 s and release. | The tall pillar passes on the left and a lower garden comes into view on the right. The turtle stays at +13.2 m. |
| Below the ledges | Use `?at=33&depth=11` and repeat with `&up`. Glide or hold Right for 3½ s. | Look past the forks and rock toward the surface at 37–39 s. **U** restores the chase view. |
| Late change | Use `?at=36.2&depth=11&x=5.45` or `x=5.75`. Hold Up and steer toward the opposite side. | The turtle slides along the nearer face and reaches air by 39.7 s. Start at 35.9 s instead to change sides before the split. |

Pass the pillar at 39.3 s. By 43.4 s the paths connect across the full width again. Continue to 46 s to see open blue. Add `&passage=old` for the original geometry, steering, camera and streams on any reference view. Both versions use Phase 1.1 light, colours and fan sizes.

### Phase 1.2a reference views

Use the current [free swim](../turtle-tide.html). The Phase 1 through 1.2 input recipes above belong to `553cd6d`, including `passage=old`. In 1.2a, `at` and `x` locate the starting point on that same chart. After that, movement is independent of the chart. Optional `heading` sets the starting bearing in degrees clockwise from −Z. The default matches the previous starting camera. `until` counts swim time even on the way back. Use `&hold` and **H** for a keyboard start on cue. **P** toggles guidance, **U** looks up and **F** freezes the frame.

Use 390 × 844 and 844 × 390 CSS pixels. Left and Right turn, Up and Down change depth. A drag of about 55 CSS pixels along either axis gives full input at these sizes. Hold the displacement to continue turning. Release to glide on the new heading at the chosen depth wherever there is room.

| Start | Repeatable swim |
| --- | --- |
| [Opening](../turtle-tide.html?at=0) | Let go for 55 s. Repeat turning either way for 1.5 s from the start. Release to cross the sand. Use `?at=0&heading=90` for a long sideways pass. |
| [Blue](../turtle-tide.html?at=16&depth=6) | Turn either way for 1.5 s, release for 15 s, turn the **same way** for 3 s, release for 15 s and finish with 1.5 s in the same direction. This returns to the starting point and bearing. Turn right for 0.25 s and glide 18 s to rejoin the original reef. Try again with `&particles=0`. |
| [Pillar](../turtle-tide.html?at=33&depth=6) | For a clockwise loop turn left for 0.30 s, release until 6.1 s from the start, then hold right for 10 s. For anticlockwise turn right for 0.25 s, release until 6.1 s, then hold left for 10 s. In both cases start the long turn as the pillar comes alongside. |
| [Reverse approach](../turtle-tide.html?at=42&depth=6&heading=135) | Look back at the pink fan from beyond the pillar. Repeat from `?at=66&depth=6&heading=180` and swim back for about 21 s to bring the original reef into view across the scenery reuse boundary. |
| [Return over the lip](../turtle-tide.html?at=14&depth=11&heading=180) | Glide up the slope for 7 s. Repeat holding Down, then in look-up view. |
| [Air](../turtle-tide.html?at=33&depth=11&up) | Hold Up with either turn for 3.5 s. Reverse the turn halfway through. Compare the rising nose and the wake in chase view. |

### Phase 1.3 reference views

Use the gentler 2.5 s stroke for the **11 m baseline**. Compare with the first 2 s version at `ef64bd9`. Keep the [1.2a route and inputs](#phase-12a-reference-views) at 3.4 m/s, 60°/s maximum turn and 3.15 m/s ascent. Replay the broad turns in blue, both pillar loops, reverse shelf and diagonal reversal to air in both layouts. The shell follows `swim.heading`, the camera follows `swim.yaw`. The animated nose sets the contact height and wake.

| Comparison | Repeatable view |
| --- | --- |
| Matched stills | Compare `7a186de`, `c074e81` and `ef64bd9` in 390 × 844 and 844 × 390. Use `?still`, `?at=4&still`, `?at=18&depth=11&still`, `?at=17&depth=0&still` and `?at=16&depth=6&up&still`. The old water study points above the turtle in the last view. |
| Stroke at depth | [11 m glide](../turtle-tide.html?at=18&depth=11&time=2.1&still). Set `time` to 0.50 for reach, 1.03 for power, 1.50 for recovery and 2.10 for glide. Repeat with `&up`. Direct chase starts repeat every 2.5 s. The greeting builds speed continuously on Swim. |
| 13.5 s clip | [Start in blue](../turtle-tide.html?at=16&depth=3&time=0.5). Glide to 1.6 s, Right to 2.2, Right + Down to 2.7, Down to 4.8, release until 5.8, Left + Up to 7.0, Up to 11.4, then Down to 13.5. This dive eases to 10.88 m. Use the separate Air trial from 11 m to measure full ascent. |
| Contact | [At air](../turtle-tide.html?at=17&depth=0&hold). Watch several cycles, resume with H and dive during a glide. Compare the first full sweep with a level cruise. |

### Phase 1.4 reference views

Use 390 × 844 and 844 × 390 with `&quality=high` and `&quality=low`. For the 11 m baseline serve `a4c3015`. For the 40 m prototype change only `maxDepth` in a temporary copy of the 30 m swim. The final game clamps a 40 m request to 30 m.

| Trial | Repeatable inputs |
| --- | --- |
| Matched strokes | [30 m reach](../turtle-tide.html?at=18&depth=30&time=0.5&still). Change depth to match the build. Compare 0.50, 1.03, 1.50 and 2.10 s. |
| Descent and return | [Start at air](../turtle-tide.html?at=18&depth=0&time=0.5). Hold Down for 4.5, 7.8 or 10 s respectively at 11, 30 or 40 m. Release for 1 s, then hold Up for 5.5 s. The 20 fps comparisons hold each last frame until the longest run ends. |
| Pillar and fans | [Start at depth](../turtle-tide.html?at=33&depth=30&time=0.5). Repeat both [1.2a loops](#phase-12a-reference-views) and look up on either side. For the ascent hold Up and Right, reverse to Left at 1.75 s. For camera retraction try `?at=39.32647&depth=30&x=1&heading=-90` and `x=7&heading=90`. |
| Return | [Reverse shelf](../turtle-tide.html?at=18&depth=30&heading=180). Glide 11 s, repeat with Down and look-up. Also start at 14 s, where sand limits depth to 24.76 m. For steep dive framing use `?at=14.41&heading=0&depth=30&up` with Down. |
| Blue | Repeat the 1.2a out-and-back from 16 s at each depth. Try 18 s too. A heading toward the slope can lift the swimmer even when far sideways. Repeat with guidance off for player review. |

### Phase 1.4a reference views

Compare with `c3b3a71` at 390 × 844 and 844 × 390, forcing high and low. Use `&particles=0` for unguided returns. Times below are elapsed after loading. For matching the sampled 45 s comparisons use `&time=33` even at the 46 s start.

| Trial | Repeatable inputs |
| --- | --- |
| [From the split](../turtle-tide.html?at=33&depth=6&heading=90&particles=0) | Glide for 45 s at 90°, −90°, 45° and −45°. Repeat at 30 m. The original walls turn all four starts. Watch for a mint and violet crescent beyond the blue. |
| [Across open water](../turtle-tide.html?at=46&depth=6&heading=90&particles=0) | Repeat all eight passes here. Both sideways swims stay straight. East passes rose on the left and violet on the right. West passes the same colour sequence in reverse. |
| [Return without guidance](../turtle-tide.html?at=46&depth=6&heading=90&particles=0) | Glide 60 s, hold Right 1.5 s, then Left 4.5 s. Glide west. Around 100–106 s from loading the first rose bank passes on the right. The two turns put the swimmer on the same line. A single half turn shifts it sideways by 6.5 m. |
| [Close approach](../turtle-tide.html?at=46&depth=6&x=53&heading=90&particles=0&stats) | Look left immediately. Repeat at 30 m and hold Up from the start. For historical 1.4a timings use `x=48`. For 1.4c and Phase 2 use `x=53` at 6 m, no input and the second 180-frame block. |

## Phase 2 play and inspection

Open [normal play](../turtle-tide.html?stats) and choose **Swim**. The three-count is free. Steer with arrows or drag. Release to glide. **P**, **Esc** or the pause button stops play. Resume from the menu or keyboard. Swim up until the depth reads **Surface**. Stay there through the inhale to top up. A new dive resets pickups and air, while the tab keeps the remaining session. Sound and best score survive across tabs when local storage is available.

For a warning trial, hold Down from the start through the drop, then release at 30 m. Wait for the arrow. Try a full upward drag, then on a separate dive use a shorter drag. At 390 × 844 or 844 × 390 the dead zone is 4 CSS pixels, half travel about 29 px and full about 55 px. Observe the first reaction before suggesting a distance. Record the time to contact and the reserve after a full breath. Also interrupt a breath by diving early.

The [shelf](../turtle-tide.html?at=4), [wall](../turtle-tide.html?at=29&depth=6) and [rose](../turtle-tide.html?at=46&depth=6&x=53&heading=90&particles=0) start in **Study**. These views leave the session and saved score alone. Air stays full. Use the Phase 1.2a keys here. Append `&particles=0` to hide guidance, `&fish=0` to hide pickups, `&still` for a fixed pose, or `&stats` for frame intervals. For the earlier blind navigation trials, hide pickups before asking a new player to choose a direction.

## Progress log

Add dated notes here after each phase with decisions, evidence and the next open task.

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

### 2026-12-20 · Phase 1.1 reef visibility

- Compared the original at `7209a6e` with the Phase 1.1 commit on the same seeded course. Serve each revision as in [Phase 1 reference views](#phase-1-reference-views). Saved paired stills at `?at=4&still`, `?at=29&depth=6&still` and `?at=29&depth=10&x=4.4&still` with both quality settings in both layouts. Shared a local comparison viewer outside the game. Replay from `?at=2` through 6 s, `?at=27&depth=6` through 32 s and `?at=27&depth=10&x=4.4` through 31 s. The viewer uses matched 50 ms steps for motion, separate from the real-time measurements below.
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

### 2026-12-20 · Phase 1.4 planned after reef review

- The player liked the clearer reef and asked about the 11 m limit. It gives a roughly 3.5 second return at the current speed. Explore 30–40 m after the wider route and turtle motion are settled, before building air and scoring. Neither a new limit nor an ascent speed has been chosen.
- Keep 1.2 next. Use 1.3 as the movement baseline and revisit the combined Phase 1 phone and new-player checks after 1.4. Planning only, with no change to the playable study.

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

### 2026-12-20 · Phase 1.2 · Both sides of the pinnacle

- **Player feedback** — The earlier phone and desktop review found the steering restrictive and liked the brighter reef. That prompted a single wider passage. The observations below are from developer trials. See the subsequent player review at the end of the log.
- **Comparison** — Used the [same approach](#phase-12-comparison) for the old wall and both paths. At 33 s both gaps are visible. Holding Right on the old course left the turtle alongside the wall. In the wider passage the same input took it around the far side, with room to move back toward the pillar. On the left the pink forks stood out against blue. On the right the darker face passed on the left and the lower pink and violet garden opened ahead. Looking up from 11 m showed the ledges and fans to the sides with daylight overhead. Portrait crops the outer ledges sooner. No rock obscured the turtle in the chase view.
- **Keep** — Move the seeded pillar at 133.71 m inward by 3.6 m and spread its neighbours outward. All 4,140 branch instances retain their dimensions. The left edge stays at −4.4 m and the right opens to +15.5 m. The centre glide stays at zero. The guiding particles divide into two streams before the rock. Steering remains continuous inside each opening. Release holds offset and depth through blue. The extra width tapers only on approach to the next repeating reef.
- **Steering** — The first trial committed too early. Starting the buffer at 123 m instead of 120 m gives about 1.5 s from the reference start to begin a full right turn from centre. At 36.18 s the nearer side takes over only if steering would enter the rock buffer. It widens smoothly around +5.6 m, leaving centre travel from −4.4 to +0.35 m and +10.85 to +15.5 m alongside the pillar. Keep it at every depth and allow for the trailing camera before reopening. Compared fixed course heading, 0.15 rad and 0.095 rad of steering follow. The last showed more of the intended gap in portrait without losing the pillar as early. Follow actual sideways motion so pressing into a boundary settles the camera.
- **Verification** — `node --test turtle-tide/tests/*.test.mjs` passed 15/15. Covered both edges, changes of mind, late deflection, release, repeated passages, guidance, ascent and clearance. The sweep used horizontal bounds around every later rock, coral and branch through the whole water column. Sampled minimum distances from the turtle centre were 1.24 m to rock, 1.39 m to coral ledges and 1.30 m to branches. Checked the entire sightline out to the 3.44 m boom, allowing for yaw. In 1,728 browser poses per layout, animated flippers including shader flex reached 0.93 m. The camera stayed at least 0.40 m below the sampled swell and breathing nostrils at least 0.04 m above. Holding Up from 11 m reached zero depth in 3.50 s, including diagonal reversals.
- **Preview** — Headless Chrome 159 on Mac, DPR 1. Tried keyboard at high quality and emulated single-touch drags at low in 390 × 844 and 844 × 390. Both gave the same offsets, held them on release and surfaced from either side. Saved a local comparison outside the repo using matched 50 ms simulation frames. Ten fixed frames matched `6d0a504` pixel for pixel across both layouts, using the default shelf and open bend at 4 and 13 s and the old passage at 29, 33 and 38 s.
- **Pacing** — Used real-time `?at=33&depth=6&stats` separately with each forced quality. Recorded the second 180-frame block per pass. Held Right for about 4 s for the original and right passes, hands-free for the left. All runs averaged 16.7 ms (60 fps). No repeatable slowdown in this sample.

| Layout and quality | Original p95 | Left p95 | Right p95 |
| --- | ---: | ---: | ---: |
| 390 × 844 high | 16.7 ms | 16.8 ms | 16.7 ms |
| 390 × 844 low | 16.7 ms | 16.7 ms | 16.7 ms |
| 844 × 390 high | 16.7 ms | 16.7 ms | 16.8 ms |
| 844 × 390 low | 16.8 ms | 16.7 ms | 16.8 ms |

**Open checks and next step** — The right route needs an early turn. Ask a new player whether they spotted it and felt free to choose. Physical phones and tablets, other browsers, high DPR, sustained mobile pacing and GPU time remain untested in 1.2. Keep Phase 1 open for measured phone performance and first-time bend predictions. Start 1.3 in a fresh session with both routes and remeasure the flipper reach. Include `outcrops.js` with the runtime modules in Phase 6. Turning back remains a separate design question.

### 2026-12-21 · Player review after 1.2 · Free swimming

- The player confirmed they can swim on either side of the pillar. Keep 1.2 checked for that experiment. They want to turn and swim across a much wider ocean throughout the game. In `553cd6d`, forward distance always increases and steering only changes the sideways offset. Moving the walls farther apart would still leave the course in charge of direction.
- **Next step** — Run [1.2a](#phase-12a-swim-freely-in-any-direction) before tuning the turtle. Try a full range of headings, a following camera and release that preserves heading. Keep the safe hands-free introduction, clear ascent, fan sizes and landmark. Use 1.2 for comparison. Revisit the steering feel with the player before 1.3. The original blind bend checks remain open as a test of optional guidance.
- **Preview** — The player initially had trouble seeing the change. Ports 8752 and 8764 served matching game files. The right passage was visible on 8764 with caching disabled. A stale browser copy was possible but unconfirmed. Carry the fresh-port preview practice into the phase handoff.
- Planning only. No free-swim implementation or verification yet. Turn rate, camera follow and scenery coverage on long swims are open. Physical phone timings and new-player navigation checks remain outstanding.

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

### 2026-12-21 · Phase 1.3a planned · Turtle surface

The player asked whether subtle grain, scales and folds could make the turtle feel more natural while keeping it appealing to children. Compare finishes in a short solo session before changing depth lighting. No textures changed in this planning step. Keep the approved motion at `bebe114` and revisit the combined phone review after 1.4.

### 2026-12-21 · Phase 1.3a · Turtle surface comparison

- **Finish for 1.4** — Keep the second trial. Shallow shadows inside the shell seams and faint olive and amber grain break up the flat centres without obscuring the plates at 11 m. The pale rim still separates the shell from the water. Stronger flipper markings read best during recovery and in the greeting. Halved the first trial’s crown contrast to keep attention on the unchanged eyes. Dropped the neck folds and shoulder creases because they added little at play size. Keep the original neck, brow, eye highlights, muzzle and smile.
- **Comparison** — Matched the game canvas against `bebe114` at 390 × 844 and 844 × 390, forced high and low. Used the [Phase 1.3 stills](#phase-13-reference-views) including air and all four 11 m stroke times. For the 10 s comparison run 2.5 s each from ready, `?at=4`, `?at=18&depth=11&time=0.5` and `?at=16&depth=6&up` without input. Sampled at 30 fps in high landscape and 10 fps in the other three combinations. No distracting sparkle or sliding markings seen in the sampled sweeps. The underside stays simple against daylight. Geometry, flex, stroke, swimming, depth, water, lighting and camera are unchanged.
- **Player feedback and open checks** — The player approved the 2.5 s stroke and asked to try natural detail. Verified the ready pose on the Mac in a fresh integrated browser tab via Wi-Fi port 63927. Keep the combined physical phone review in both orientations after 1.4, including sustained pacing, first coral noticed, opening visibility, blind bend predictions and finding the reef again. High DPR, other browsers, tablets and GPU time remain open.
- **Tests and pacing** — All 19 tests passed with `node --test turtle-tide/tests/*.test.mjs`. Mac, headless Chrome 159 at DPR 1, full right from `?at=33&depth=6&stats`, keyboard on high and emulated touch on low. Measured separately from capture. Both finishes averaged 16.7 ms in every second 180-frame block after warm-up. Original → selected p95 in ms was 16.8 → 16.8 portrait high, 16.8 → 16.7 portrait low, 16.7 → 16.7 landscape high and 16.7 → 16.8 landscape low. No consistent slowdown at 60 Hz.

### 2026-12-21 · Phase 1.3a · Finish approved

The player checked the finish on mobile too and said “This looks good. Keep this finish”. Use `a4c3015` as the appearance reference for Phase 1.4. Keep the combined phone review after depth tuning to check visibility on descent and return, sustained frame pacing and the remaining Phase 1 playtest questions.

### 2026-12-21 · Phase 1.4 · Deeper water and ascent

- **Choice** — Keep 30 m for review. The [matched comparisons](#phase-14-reference-views) displayed 11.0, 30.0 and 40.0 m and returned to 0.0 m in both layouts and qualities. At 11 m the upper ledges still dominate. At 30 m the shafts thin out, the blue darkens and the walls continue below the flippers. The extra 10 m added about 2.2 s of mostly bare wall. At 40 m the 9 m/s climb took about 4.8 s. Trying 12 m/s brought it down to about 3.7 s but rushed past the fans. The old 3.15 m/s takes 3.50, 9.53 and 12.70 s respectively.
- **Timing** — At 30 m the descent from air settles in 933 steps (7.775 s). Down builds from 3.15 to 4.6 m/s. Full Up climbs at 9 m/s and eases toward 3.15 over the last 4 m. Worst full return to zero depth took 436 steps (3.6333… s). In 60 ascents across five starts, three steering choices and four stroke times both nostril centres stayed above local swell from 3.625 s at the latest. Keep a **3.64 s** Phase 2 budget before refill. That leaves 6.36 s at the proposed 10 s warning or 2.36 s at 6 s urgent, assuming full Up. Child reaction and partial touch input still need testing. No air rules implemented.
- **Appearance and routes** — Kept `turtle.js` at `a4c3015` and the 2.5 s motion at `bebe114`. Capped pitch to use the existing stronger climbing stroke. Added cool fill, retained the light gap and continued guiding streams below 11 m. Compared both loops, upward views, reverse approach, wide excursions and both shelf starts at each depth. Ledges regained colour on ascent. No exposed bases, floor at the open-water limit or sudden light cuts seen. Extended the submerged rock and sand geometry and rounded the transition to the slope. The shelf can lift a released swimmer at up to 5.56 m/s in the straight return test.
- **Geometry** — An initial steep dive looking up cropped the turtle in short landscape. Adjusted the look-up angle with dive pitch. Two browser sweeps sampled 3,864 and 4,692 poses per layout, including starts facing away from both pillar faces, alternating look-up and chase, turns and reversals. With squared-span shader flex (up to 7.0 cm), horizontal fin reach stayed below 0.937 m and total reach below 0.941 m. Absolute projected vertex coordinates stayed below 0.742 horizontally and 0.899 vertically on a ±1 scale. The boom shortened to 1.10 m in the moving samples. The body cleared dunes by 30 cm, the camera segment by 24 cm and the camera stayed over 39 cm below swell. At zero depth both nostrils cleared swell by at least 3.8 cm.
- **Verification** — `node --test turtle-tide/tests/*.test.mjs` passed 22/22 including dive reversal, release, easing and diagonal ascent. Mac Chrome 159, DPR 1, full right from `?at=33&depth=30&stats`. Second 180-frame blocks averaged 16.7 ms with p95 16.7 ms in both layouts at both qualities (keyboard high, emulated touch low). Fixed-step captures were separate. Verified 30 m in a fresh integrated browser tab on Wi-Fi port 63954. No physical device, high DPR, other browser or GPU timings in this pass.
- **Handoff** — Leave 1.4 open for player assessment of the ascent and reaction margin. The player also reported losing all reef after steering wide. Confirmed that the channel repeats only along Z and the guide stays near the original course. Plan 1.4a before placing pickups. Colourful schools around coral are already in Phase 3. No change to scenery distribution or wildlife in this step.

### 2026-12-21 · Phase 1 · Combined review still open

The blind-approach regression test still passes. Asked for the first coral noticed, turtle and opening visibility, phone model, browser and sustained stats in both orientations. Requested first-time guesses on both blind approaches with and without streams and a return after steering away. No new physical-phone measurements or first-time answers received. Earlier phone approvals cover steering and finish. Keep Phase 1 open and repeat the combined review with the wider reef.

### 2026-12-21 · Phase 1.4 · Depth and ascent approved

The player approved the 30 m dive and the feel of the ascent at `c3b3a71`. This completes Phase 1.4. Keep the 3.64 s full-Up budget and test child reaction to the actual warning in Phase 2. Phone timings and first-time navigation remain open under Phase 1. Start Phase 1.4a in a fresh session.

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

### 2026-12-21 · Phase 1.4b · Coral gardens

- **Look** — Planted instanced antlers, finger clusters, scalloped plates and lobed heads over the shelf, original walls and ten banks. A separate seed favours different shapes and patches of colour. Deep terraces follow the buttresses. Kept the pinnacle pink and gold available for pickups. Shaded the roots and kept both hard coral and fan tips still. The silhouettes read in stills without fish, and the moving light already picks out the tips. No sway trial.
- **Comparison** — Against `62ca2c0` at 390 × 844 and 844 × 390, high and low, with `&particles=0`. Sample the first four seconds at one-second intervals from the three [1.1 starts](#phase-11-comparison), [split](../turtle-tide.html?at=33&depth=6), [reverse pinnacle](../turtle-tide.html?at=42&depth=6&heading=135), [rose](../turtle-tide.html?at=46&depth=6&x=53&heading=90&particles=0) and violet (x=-48, heading=-90). Repeat rose from 30 m with Up, the reverse shelf from 18 s at 30 m and the 1.4 retracted camera at x=1. At the shelf, landscape shows both gardens together. Portrait keeps more blue in the centre. The reverse approach frames the pink crown in both. No conspicuous detached growth, distracting flicker or obscured turtle in sampled passes.
- **Routes** — Checked the generated circles directly against the baseline. All identical. Both [pillar loops](#phase-12a-reference-views) and the 55 s hands-free route matched sampled positions and headings in all four comparisons. The [unguided return](#phase-14a-reference-views) brought rose back on the right at 103 s, X = 91.41, Z = −156.40. Used keyboard on high and emulated touch on low. This is a known bearing.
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

### 2026-12-21 · Phase 1.4c planned · Reef performance, realism and colour

The player asked to retain the current density and spacing while improving realism and colour variety. The original wall reached 8.63 million submitted triangles in portrait high despite 60 fps on the Mac. Measure that view first and recheck it after visual tuning. Use Astra medium solo for this bounded rendering pass. The 1.4b checks remain complete. All 1.4c checks and the combined Phase 1 phone and navigation review remain open. This change updates the plan only.

### 2026-12-21 · Phase 1.4c · Coral detail and rendering cost

- **Build** — `46b68cd` on `codex/turtle-tide`. Profiled the original wall first. Large patches sent many invisible colonies through both cameras. Each pass now checks individual root spheres against its own frustum and compacts visible instances by form. The mirror uses simpler geometry through its 28 m fade. The main view keeps colonies to 52 m in haze, using full detail within 20 root radii on high and 10 on low. The trade-off is CPU visibility work and buffer uploads per pass. Every measured start used fewer draws and triangles. Low now reduces wall geometry in both layouts.
- **Look** — Kept the growth still. Varied fork spread, lobe width, height and scalloped margins. Ring colours shade the roots and lift tips and edges. Kept occasional pale accents and biased salmon back towards red after an early pass approached gold. Separate garden shading keeps rock dark. No change to the turtle, steering, camera, dive, wildlife or pickup scope.
- **Method** — Apple M4 Mac, headless Chrome 159.0.8154.113, DPR 1, portrait 390 × 844 and landscape 844 × 390. Forced each quality. Reset Three.js counters once before drawing the initial pose with automatic resets disabled, summing light map, optional reflection and main view. Repeat the [wall](../turtle-tide.html?at=29&depth=6), [shelf](../turtle-tide.html?at=4) and [rose](../turtle-tide.html?at=46&depth=6&x=53&heading=90&particles=0) at their default light and stroke times. Separately swim hands-free with `&stats` and read the second real-time 180-frame block. The intermediate build used the original growth and colours with visibility and detail changes only. Its counts matched the final build exactly. Timings below are mean / p95 frame intervals in ms. All 36 blocks averaged 60 fps. No consistent regression at this refresh rate.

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

### 2026-12-22 · Phase 2 · Playable dive, phone review pending

- **Build** — The consolidated Phase 2 commit adds air and session rules and integrates play, controls, the air gauge, countdown, pause, depletion, break, replay, sound, best score, golden fish, glints and bubbles. The worktree rebase onto `35e215c` preserved the committed game files and pending changes. The 1.4c runtime reference is now `ca05adc` (previously `46b68cd`). Water, reef, steering rules, camera and cruise stroke are unchanged.
- **Review first** — Earlier phone feedback approved free steering, look-up and the turtle finish. The player approved the 30 m ascent. Phase 1 still needs sustained physical phone stats, tip and reflection checks at device resolution, first-time direction predictions with and without guidance, and an unaided return. Compared the old blind views before adding pickups. Use `&fish=0` for a new player's blind trials.
- **Pickups** — Trails use absolute world anchors, an explicit copy and a fish index. Regenerating nearby sectors consults the dive's collected IDs. The opening arcs out beside the shell, dips to 10.7 m and returns to 1.35 m. Deep trails reach about 29.4 m. A wide undulation initially made most of the rose ribbon hard to catch on the eastbound pass. Tightened the shallow bank ribbon and tapered missed fish near the lens. The first ribbon can be followed back up with time to spare. Fish never add air. The deeper turn leaves more than the 3.64 s ascent budget after a two-second reaction in the test swim.
- **Breathing** — The posed nostril midpoint is compared with the local moving swell at 120 Hz. Entry needs contact, exit allows 4 cm of bobbing. The 0.15 s exhale holds the remaining reserve. The inhale fills from that reserve by 1 s. A new dive keeps the partial refill and releases a short trail of translucent rings. At the surface the measured clearance was 6.2 cm. From 30 m allow 436 ticks (3.64 s rounded up) before the refill. The 10 s arrow and 6 s urgent warning are provisional. A 29.35 px drag after about 1.1 s of reaction in landscape emulation reached contact after roughly 7.23 s of climbing. At half input the 6 s cue alone is too late. Full Up took about 3.61 s to first contact in the keyboard trial.
- **Tests** — `node --test turtle-tide/tests/*.test.mjs` passed 55/55. Includes exact-zero loss, final-tick contact, interrupted refill, 16 pickup bearings, sector continuity, both bank axes, the repeated channel, the opening return and an out-and-back at rose. From `?at=46&x=53&heading=90&depth=6&particles=0` glide 6 s, Right 1.5 s, Left 4.5 s and glide 8 s. The return crossed the same line with 10 s left and no duplicate awards.
- **Browser play** — Chrome 159.0.8154.113 on Apple M4. Used a controlled frame clock for whole dives with portrait keyboard and landscape emulated touch. Both collected, reached 30 m, took a partial breath, dived, refilled fully, ran out, replayed and kept their session time (9:03 keyboard, 8:59 touch at replay). Verified the 10-minute limit and one-minute break with clock advances. Tested capture loss, blur, pause, held-key release, sound preference, best score, same-tab reload and inspection isolation. A separate real-time Chrome tab emitted hidden, freeze, resume and visible. Air stayed at 27 s, score at 2 and session at 9:57 until explicit resume. Reloading a live dive returned to ready with the remaining session intact. The session survives reload, the current dive does not.
- **Matched views** — Compared 390 × 844 and 844 × 390 at DPR 1 with particles on and off. The shell, shelf, wall, rose, deep water, blue and reef bends and upward sky kept their framing. Gold remained distinct against pink, mint and violet colonies and the shafts at the wall. Try `&time=6&still` at [shelf](../turtle-tide.html?at=4.2&x=-3&heading=42&depth=2.2&time=6&still), [wall](../turtle-tide.html?at=29&x=-3&heading=55&depth=6&time=6&still), [sunbeam](../turtle-tide.html?at=29&depth=6&time=6&still) and [rose](../turtle-tide.html?at=45&x=65&heading=33&depth=6&time=6&still). Inspected the ready, play, warning, urgent, breathing, dive, paused and out-of-air views. Bright bubble rims and gold glints stayed visually separate.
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

Run three solo refinements before wildlife. Start [2.1](#phase-21-underwater-sound-design) in a fresh GPT-6.2 Sol medium session. Listen to the ocean and effects on their own first. Use GPT-6.3 Astra medium for [2.2](#phase-22-original-music) and [2.3](#phase-23-gameplay-presentation) separately. Phase 6 retains final balancing and integration. This entry records planning only. All three refinements and the outstanding phone and navigation checks remain open. The consolidated Phase 2 commit preserves the tested runtime and preview above.

### 2026-12-22 · Phase commits and energy experiment planned

Consolidated the existing history by phase and subphase, preserving the final game files. Future phase refinements should amend the phase commit, with a `Phase <number>:` title. Standalone work can keep its own commit.

The player proposed that catching more fish restores energy and increases swimming speed. Added Phase 2.4 after presentation and before wildlife to explore that loop, separate energy and oxygen bars, and start-screen guidance for keeping both topped up. Energy values, speed limits and low-energy behaviour remain playtest decisions. No energy mechanic is implemented by this planning update.

### 2026-12-22 · Phase 2 accepted · Handoff to 2.1

The player confirms that the playable dive is done. Marked all Phase 2 tasks and its top-level checkbox complete on that acceptance. The earlier open status is superseded. Physical-phone reaction/partial-drag measurements and remaining Phase 1 navigation/performance observations are still unrecorded; carry them as follow-up validation rather than claiming new measurements. Revisit oxygen warnings with the Phase 2.1 sound changes, with audio on and muted.

Next: start Phase 2.1, underwater sound design, in a fresh session on `codex/turtle-tide` in `/Users/anup/git-repos/games`. Use its prompt and checklist below the Phase 2 section. Continue with 2.2, 2.3 and 2.4 before wildlife.
