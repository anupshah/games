# Turtle Tide

This is a working plan. Start with the smallest playable experiment that answers the current design question. Watch it in motion, try it on different screens and use player feedback to decide what to keep. For example, if the reef and lighting already make a bend easy to read, try fewer guiding particles or drop them altogether.

The phases describe our current best guess. As we learn, we can revisit earlier choices, change the order of work, split or combine phases, or retire ideas. Later phases are especially open to revision.

## Phase checklist

- [ ] [1. Prototype the water, swimming route and turtle](#phase-1-prototype-the-water-swimming-route-and-turtle)
- [ ] [2. Make one complete dive playable](#phase-2-make-one-complete-dive-playable)
- [ ] [3. Add the four animal encounters](#phase-3-add-the-four-animal-encounters)
- [ ] [4. Give the water a push](#phase-4-give-the-water-a-push)
- [ ] [5. Make litter a recoverable emergency](#phase-5-make-litter-a-recoverable-emergency)
- [ ] [6. Polish and integrate](#phase-6-polish-and-integrate)

By default, start with the first unchecked phase. Tick individual tasks as you verify them. Tick a phase here once its tasks and acceptance checks pass. Use the [progress log](#progress-log) for evidence, decisions and unfinished work. All timings are initial playtest values.

Start a fresh top-level session for each phase on `codex/turtle-tide`. See [Running a phase](#running-a-phase) for model choices and handoff instructions. Keep feedback and refinements in the same session until the phase is ready for handoff.

## The swim

An olive ridley sea turtle glides over sunlit sand. Ahead, a ribbon of golden fish curls over the lip of a reef. The sand falls away into blue while sunlight still dances on the turtle's shell. The fish disappear below. Do you follow them down or take a breath first?

### From the shallows to the open ocean

| Time from gaining control | What the player sees |
| --- | --- |
| First 5 seconds | Start about 1–2 metres below the surface with another 3–4 metres of clear water down to the sand. Moving sunlight and the turtle's soft shadow give a sense of speed. Leave room to try steering without hazards. |
| 5–12 seconds | Pass between low coral outcrops. At the shelf edge, the sandy floor slopes away until the bottom disappears. Let the player hold depth and see the reveal without touching the controls. |
| From about 12 seconds | Open blue water becomes the main setting. Give the player room for a first dive and breath before introducing large crossings. Guiding currents and distant silhouettes carry the route across the blue. |
| Later in the run | Aim for roughly three quarters of swimming time in open ocean. Break it up with occasional short passes beside reef walls or over submerged pinnacles. Return to blue without replaying the opening. |

Keep seabed depth separate from the turtle's depth below the surface. Crossing the shelf changes what lies beneath the turtle. Diving changes how much sunlight reaches it. Keep the playable dive range within the ascent budget even over bottomless-looking water. Near sand, ease downward movement to a stop above the floor. Keep later reef formations clear of the player's path at every playable depth.

- Auto-swim forward. Steer continuously across and up/down with arrow keys or a relative one-finger drag. Allow diagonals. Release to hold position and depth. Holding up always reaches air. Keep the turtle low in frame with space to see what's coming.
- Collect small golden fish for points. Each fish picked up disappears with a glint while its neighbours scatter and regroup. [NOAA documents small fish in the olive ridley diet](https://media.fisheries.noaa.gov/dam-migration/bio_op_11-1-06_purse_seine.pdf#page=74). Keep all jellyfish dangerous so children can read the difference at a glance. Fish never refill air. Put richer trails deeper, leave breathing stretches mostly empty and send occasional visible traffic near the top so skimming isn't the whole game.
- Aim for believable light and motion with gently stylised animals. Give the turtle a [heart-shaped olive shell](https://www.fisheries.noaa.gov/species/olive-ridley-turtle) with individually shaded plates, a pale rim, soft eyes, long sweeping foreflippers and small steering flippers. Let it bank into turns, glide between strokes and lift its nose to breathe. Show its face in the ready pose before the camera settles behind it.
- Use sound sparingly. Muffled swishes, fish chimes, a breath at the surface and a low-air cue should all have visual equivalents. End with a gentle explanation and replay, without showing injury.

## Art direction — stylised realism

Give the water the most realistic treatment. Keep animal silhouettes and movement close to life, with softer shapes and simplified surface patterns. Use the same underwater light on every animal so the turtle feels at home among the reef and its wildlife.

- Give the turtle slightly larger eyes with small highlights, a rounded brow and a readable shell pattern. Let a curious head turn in the ready pose do the work of a smile. Avoid exaggerated expressions and fine skin detail that shimmers at phone size.
- From behind, show personality through timing. Let the head lead a turn, the shell bank gently and the flipper tips flex behind the stroke. Follow a strong sweep with a relaxed glide. Respond to steering immediately, even mid-glide.
- Give other animals distinct rhythms. A whale's slow tail beat should convey its scale, a dolphin should arc fluidly and a shark should look calm and purposeful. Signal danger through silhouette and trajectory. Keep faces natural.

## Technical choices

Keep Meadow Hop's pinned Three.js 0.180.0 and WebGLRenderer. The existing worker already knows both core module URLs. The main visual challenge is looking *up* through moving water. Use a custom [ShaderMaterial](https://threejs.org/docs/pages/ShaderMaterial.html) for the underside. The [r180 Water helper](https://github.com/mrdoob/three.js/blob/r180/examples/jsm/objects/Water.js) spends a render pass on planar reflection. Here a procedural sky and underwater colour approximation let us spend that budget on moving light and silhouettes. Test on a phone before investing in more effects.

- Use `turtle-tide.html` at the root and `turtle-tide/` for CSS, native JS modules and tests. Use a pinned import map, procedural geometry and Web Audio. Keep the site build-free. Leave Meadow Hop independent.
- Follow [Meadow Hop's state pattern](../meadow-hop/state.js). Let `main.js` coordinate the loop. Publish phase, score, displayed air, urgent cue, snag status, end reason, session seconds and audio preferences through a local `GameState`. Apply a whole update before notifying watchers. Bind the HUD once.
- Keep precise air, movement, collision and current timers in testable simulation modules. Advance in bounded fixed steps during play only. Reset elapsed time on resume. Keep mesh transforms and shader time out of reactive state.
- Mirror [session timing](../meadow-hop/session.js) with game-specific storage keys. Keep the 10-minute session across replay and same-tab reload, exclude paused time and enforce a 1-minute break. Store best score and sound preferences separately in localStorage.
- Run `node --test turtle-tide/tests/*.test.mjs` from the repo root once tests exist. Add tests alongside each phase. Use browser checks for visuals, input and frame pacing.

## Running a phase

Use a single line for every commit message, with no body or trailers. Follow Meadow Hop's style with a short imperative summary of the change, such as `Add guiding currents to Turtle Tide`.

Select the lead model when opening each session. These are recommendations. The prompt conveys the intended split of work, and the session's model selector determines the lead. Use GPT-6.3 Astra for visual judgement and tightly coupled simulation work, and GPT-6.2 Sol for well-defined rules, state transitions and regression tests.

| Phase | Suggested lead | Parallel work worth considering |
| --- | --- | --- |
| 1 · Water and route | GPT-6.3 Astra, high | Work solo. Tune the camera, water, route cues and turtle together in one preview. |
| 2 · Complete dive | GPT-6.3 Astra, high | Once the state interface is agreed, Sol can implement air, session timing and their tests while the lead handles swimming, HUD and integration. |
| 3 · Wildlife and hazards | GPT-6.3 Astra, high | Once animal dimensions and movement paths are defined, Sol can test collision and route reachability against those specifications while the lead animates animals and builds encounters. |
| 4 · Currents | GPT-6.3 Astra, high | Work solo. Tune the warning, drift and camera response together. |
| 5 · Litter | GPT-6.2 Sol, medium | Work solo by default. If bag animation needs substantial work, Astra can build the procedural litter models and snag animation against agreed attachment points while Sol handles escape rules and tests. |
| 6 · Integration | GPT-6.3 Astra, high | Sol can handle the launcher, README and worker asset list once runtime filenames are stable. The lead owns screenshots, visual tuning, final cache version and offline verification. |

### Phase handoff

When a playtest changes the direction, record what you observed and why the decision changed in the progress log. Update the affected tasks, acceptance checks, phase order, model recommendations and prompts together. Distinguish retired ideas from verified work. Keep unresolved checks visible and flag design choices that need the player's feedback.

If using a child agent, give it the agreed interface, files, constraints and test command. Keep integration, PLAN.md and commits with the lead. Review the child's work and rerun combined checks. Work solo if scopes overlap or the suggested model is unavailable.

Keep each phase's decisions in this file so a fresh session can resume without the previous conversation. Mark only verified items complete. Record the date, changes, tests, preview views and devices, unverified checks and any decisions affecting later phases. For visual work include a reproducible scene or camera position so the next session can compare the result.

## Phases

### Phase 1. Prototype the water, swimming route and turtle

**GPT-6.3 Astra · high** · [Back to checklist](#phase-checklist)

**Copy only the text in the box below.** The session will read and update the Phase 1 tasks in this file.

```text
Implement only Phase 1 of Turtle Tide on codex/turtle-tide. Read AGENTS.md and
turtle-tide/PLAN.md, including the progress log and phase handoff instructions. Inspect
the current code and complete the full Phase 1 checklist and acceptance checks.

Work solo. Build the playable water and swimming study with the approved stylised
turtle, gently curving route, guiding currents and sandy shelf drop-off. Keep scoring
and encounters for later phases.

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

Commit only the phase changes locally using short single-line messages. Share
the preview, test results and remaining issues. Stop before the next phase. Leave worker
versioning, merge, push and deployment for later.
```

#### Phase 1 tasks

- [ ] Build a playable visual study with a simple turtle, forward motion, steering, a sandy bottom, reef landmarks and a temporary depth readout. Include a repeatable upward-looking view for inspection. No scoring yet.
- [ ] Prototype a broad, invisible swimming corridor with gentle left and right bends. Follow the course heading automatically and ease the camera towards a point ahead on the curve. Keep the horizon level. With controls released, preserve the player's sideways offset and depth through each bend. Leave the full ascent open.
- [ ] Prototype guiding currents with loose, intermittent streams of fine particles flowing forward around the next bend at several depths. They exert no force. Reinforce the heading with distant landmarks, sunlit gaps and reef contours. Avoid bright lines, hard edges and evenly spaced tracks.
- [ ] Test an open-water bend and a reef bend without fish trails. Check whether a new player can anticipate each turn before the camera turns, even from the outer edge or deep water. Compare with particles switched off to judge how much guidance they add.
- [ ] Prototype the approved stylised turtle with a short stroke, glide and bank cycle. Review the ready pose and rear gameplay view on a phone. Tune eye size, shell contrast and flipper movement so it feels friendly up close and swims convincingly at play size. Record the result before Phase 2.
- [ ] Prototype the opening above, then one later reef passage and return to blue. Cross the shelf once hands-free and once while diving. Check that the bottom fades naturally, the turtle never clips the sand and the shallow water stays sunlit over the drop-off. Keep the sky visible overhead for breathing.
- [ ] Combine broad displaced swells with finer ripples travelling in different directions. Use the local surface normal and viewing angle to show a refracted patch of bright sky overhead (Snell's window), transitioning into reflected underwater colours at shallow viewing angles. Break the sun into shifting glints. Anchor patterns in world space so they don't follow the camera.
- [ ] Fade warm light with depth and contrast with distance. Project moving patches of focused light (caustics) across sand and shell, strongest in the shallows. Use the same sun direction and moving wave pattern for glints, beams and caustics. Keep enough fill light for a dark fin against the deepest background.
- [ ] Make multiple shimmering sunbeams a core feature. Let ripples focus sunlight into shifting clusters of narrow bright streaks within broader, soft shafts. Vary their widths and brightness smoothly as they split and merge. Leave darker water between them. Fade with depth and let occasional suspended specks catch the light.
- [ ] Prototype by sampling a moving surface light pattern along the underwater part of each viewing ray, projecting samples toward the sun. Stop at the nearest solid object so distant light stays behind the turtle. Try a low-resolution pass with depth-aware upsampling if needed. Keep the beams anchored in the scene as the camera turns.
- [ ] Ease the camera upward on ascent while keeping it submerged below wave troughs. Let the nose reach air without the camera crossing the surface. Use the same broad wave height for breathing and drawing, with tolerance for small ripples.
- [ ] Cap pixel ratio, reuse scenery and measure frame times. On slower devices reduce particle count, beam samples and ripple detail while retaining several distinct shafts. Preserve the shimmering surface and gameplay sight distance.

**Pass when** a dive, upward turn and surfacing look convincing in motion without flicker, clipping or disorienting roll. Swim across multiple moving beams, then hold still and watch the ripples change them. Check that the shell and approaching silhouettes stay readable without banding or flashing. Compare shallow, deep and upward views in portrait and short landscape. Record device and frame times, aiming for 60 fps and a sustained 30 fps on a representative phone. Flag untested devices. Review this look before building the full course.

### Phase 2. Make one complete dive playable

**GPT-6.3 Astra · high** · [Back to checklist](#phase-checklist)

**Copy only the text in the box below.** The session will read and update the Phase 2 tasks in this file.

```text
Implement only Phase 2 of Turtle Tide on codex/turtle-tide. Read AGENTS.md and
turtle-tide/PLAN.md, including the progress log and phase handoff instructions. Inspect
the current code and complete the full Phase 2 checklist and acceptance checks.

Build a complete playable dive with turtle animation, golden fish, air and breathing,
HUD, session timing, pause, replay and best score. Preserve the Phase 1 water and
steering.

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

Commit only the phase changes locally using short single-line messages. Share
the preview, test results and remaining issues. Stop before the next phase. Leave worker
versioning, merge, push and deployment for later.
```

#### Phase 2 tasks

- [ ] Finish turtle animation, responsive steering, camera framing, fish trails, score and best score. Clear held inputs on blur, pause and lost pointer capture. Make the first fish trail guide a dive and safe return.
- [ ] Start with 30 seconds of air and a maximum ascent of 4 seconds. Refill in about 1 second with the nose above water. Smooth the transition so bobbing doesn't interrupt a breath. Show a persistent air gauge with seconds, a surface marker and an upward arrow at 10 seconds. Make the last 6 seconds urgent with text, shape and sound.
- [ ] Animate a [quick exhale and inhale at the surface](https://www.nhm.ac.uk/discover/sea-turtles-serene-marine-marvels.html). Lift the snout, show a tiny ripple at the nostrils and time the breath sound and gauge refill to that motion. Hold breath underwater. Let a few bubbles caught around the shell and flippers trail away on the next dive.
- [ ] Pool small translucent bubbles with bright rims. Give each a brief push from the swimmer, then let it drift with the current, wobble upward and vanish at the surface. Vary size and spacing. Keep bubbles distinct from golden pickups and avoid covering the camera.
- [ ] Add countdown, pause, resume, replay, session break and oxygen depletion. Pause on backgrounding. Keep the air gauge visually distinct from the session clock.

**Pass when** a player can dive, collect, refill, run out of air and replay on keyboard and touch. Test partial refills, exact-zero transitions, suspended tabs and session persistence.

### Phase 3. Add the four animal encounters

**GPT-6.3 Astra · high** · [Back to checklist](#phase-checklist)

**Copy only the text in the box below.** The session will read and update the Phase 3 tasks in this file.

```text
Implement only Phase 3 of Turtle Tide on codex/turtle-tide. Read AGENTS.md and
turtle-tide/PLAN.md, including the progress log and phase handoff instructions. Inspect
the current code and complete the full Phase 3 checklist and acceptance checks.

Build the reef wildlife and the four collision hazards. Keep scenery distinct from
pickups and threats. Reserve whales for deep open ocean. Implement seeded course
generation with reachable breathing routes.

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

Commit only the phase changes locally using short single-line messages. Share
the preview, test results and remaining issues. Stop before the next phase. Leave worker
versioning, merge, push and deployment for later.
```

#### Phase 3 tasks

##### Reef life and scenery

- [ ] Bring back the reef from phase 1 at irregular intervals, with stretches of quiet open water between visits. Vary shelf height, channel width, coral clusters and the side the reef approaches from. Keep solid scenery outside the reachable swim corridor. Allow an unobstructed ascent throughout.
- [ ] Let schools of striped blue, turquoise and orange reef fish turn together, split around outcrops and regroup. Keep them off the pickup trail. Reserve solid gold, a glint and a chime for collectibles. Check the distinction at phone size without sound.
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
- [ ] Generate seeded stretches. Check reachable positions over time using actual steering speeds, moving obstacles, air remaining and a reaction allowance. Reserve a way to breathe, reject impossible layouts and fall back to open water. Increase complexity gradually while keeping warnings in view.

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
counterable. Update route checks to account for drift.

Test both edges, surfacing in waves, reduced motion and maximum-speed encounters.
Demonstrate that a wake cannot force a collision or prevent a breath.

Run relevant tests and preview in portrait and short landscape. Report untested devices
or checks.

In turtle-tide/PLAN.md, tick each verified item under “Phase 4 tasks” below this
prompt. Tick item 4 in the “Phase checklist” at the top only when all Phase 4 tasks
and the “Pass when” checks pass. Leave unverified items unchecked. Append a dated
Phase 4 entry to “Progress log” with results, open checks and the next step, even
if the phase is incomplete. Revise the plan and affected prompts as you learn.

Commit only the phase changes locally using short single-line messages. Share
the preview, test results and remaining issues. Stop before the next phase. Leave worker
versioning, merge, push and deployment for later.
```

#### Phase 4 tasks

- [ ] Distinguish physical currents from Phase 1's gentle forward flow. Show a denser, turbulent band of bubbles crossing the route and plants bending sideways before the push begins. Test that players can tell which flow requires steering. Start with a gentle, short push that steering can overcome. Broad waves add slight near-surface bobbing without taking away a breath.
- [ ] Let a dolphin pod overtake outside the playable corridor. Show it alongside before its foamy wake crosses the path. Only visible crossing dolphins can hit the turtle. Never hit the player from behind.
- [ ] Include drift in route checks. Cap displacement, keep upward control and leave recovery space. Reduce camera motion independently of physics.

**Pass when** the player can predict and counter a push, including near either edge. A wake alone cannot force a collision or deny air.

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

Verify simultaneous contacts, one penalty per item, a clear ascent, pause during a snag,
release, depletion and replay.

Run relevant tests and preview in portrait and short landscape. Report untested devices
or checks.

In turtle-tide/PLAN.md, tick each verified item under “Phase 5 tasks” below this
prompt. Tick item 5 in the “Phase checklist” at the top only when all Phase 5 tasks
and the “Pass when” checks pass. Leave unverified items unchecked. Append a dated
Phase 5 entry to “Progress log” with results, open checks and the next step, even
if the phase is incomplete. Revise the plan and affected prompts as you learn.

Commit only the phase changes locally using short single-line messages. Share
the preview, test results and remaining issues. Stop before the next phase. Leave worker
versioning, merge, push and deployment for later.
```

#### Phase 5 tasks

- [ ] Give cups and shoes distinct, dull silhouettes. Charge 2 seconds of air once on contact, then tumble the item away. Trial a striped pen with a clear cap as a choking hazard only if recognisable at phone size. Have the turtle spit it out with a brief cough and a 3-second penalty. Omit it if it looks like a fish or a speck.
- [ ] Give a translucent bag obvious handles and a crumpled outline distinct from a jellyfish. On contact, snag a flipper, double air drain and show a steady red border, bag icon and “Swim up to get free!” Keep steering responsive. At the surface the bag slips off and breathing resumes. No rapid tapping or flashing.
- [ ] Allow only one penalty per object. Avoid overlapping emergencies. Suppress new hazards and wakes during escape and reserve a clear ascent when placing bags. Introduce the first bag with ample air. Only zero air or a dangerous animal ends a run.

**Pass when** children can tell what to avoid without relying on colour, escape with a single sustained gesture and understand why air changed. Test simultaneous contacts, pause during a snag, release, depletion and replay.

### Phase 6. Polish and integrate

**GPT-6.3 Astra · high** · [Back to checklist](#phase-checklist)

**Copy only the text in the box below.** The session will read and update the Phase 6 tasks in this file.

```text
Implement only Phase 6 of Turtle Tide on codex/turtle-tide. Read AGENTS.md and
turtle-tide/PLAN.md, including the progress log and phase handoff instructions. Inspect
the current code and complete the full Phase 6 checklist and acceptance checks.

Polish the game, check accessibility and performance, and integrate the launcher,
gallery, README and offline cache. Compare against the Phase 1 visual and frame-time
baseline.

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

Commit only the phase changes locally using short single-line messages. Share
the preview, test results and remaining issues. Leave rebase, merge, push and deployment
for a separate request.
```

#### Phase 6 tasks

- [ ] Tune pace, cue priority, effects and Web Audio after playtesting. Check focus, accessible labels, reduced motion, muted play, safe areas, rotation, storage failures and repeated runs for leaks.
- [ ] Add the launcher card, gallery screenshot and README including controls, Three.js pin and offline behaviour. Register the entry and every runtime module in `worker.js`. Reuse both pinned CDN entries. Bump `CACHE_NAME` once per deployment changing cached files.
- [ ] Verify at both the site root and `/games/`. Install from the launcher on a fresh origin and open the game offline for the first time. Test a cache upgrade with the CDN blocked, confirm other games still work, then restore the CDN and check that one controlled online load restores offline play.

**Pass when** tests and browser checks pass, the launcher works offline and the final water still meets the performance and visibility goals. Record any remaining issues before release.

## Merge and deployment

1. Keep individual commits on `codex/turtle-tide`. Defer the worker version change to the final integration commit for the deployment. Planning alone needs no bump.
2. Fetch `origin` and rebase the feature branch onto the latest `origin/main`. Preserve each commit in order. Resolve worker conflicts by keeping main’s latest assets and behaviour plus Turtle Tide’s additions.
3. Read `CACHE_NAME` from the updated main branch. For a deployment changing cached files, set the final value to **main’s version plus one**. Replace any stale feature-branch bump, even if Git reports no conflict. For example, if main advanced from v43 to v45, ship v46. Verify the final diff against main contains a single version change.
4. Rerun the regression suites and offline upgrade checks after rebasing. Once approved for release, fast-forward main to the rebased tip with `git merge --ff-only codex/turtle-tide` from an up-to-date main. Preserve individual commits without squashing or creating a merge commit. If main advances again, repeat the rebase, version check and verification before publishing.

## Progress log

Add dated notes here after each phase with decisions, evidence and the next open task.
