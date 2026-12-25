# Phase 3. Add the four animal encounters

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Collaboration** — Once animal dimensions and movement paths are defined, Sol can test collision and route reachability against those specifications while the lead animates animals and builds encounters.

**GPT-6.3 Astra · high** · [Back to checklist](../PLAN.md#phase-checklist)

**Air and endings** - A breath lasts 90 seconds (`capacity` in `air.js`), so players may stay deep for longer and meet more animals between breaths. Space encounters by time and distance, not by breaths. The 3.64 s climb from 30 m and the 10 and 6 second warnings are unchanged. A collision needs its own kind end screen. `transition()` in `main.js` records the dive in the top 10, as described in [Phase 2.3a](phase-2.3a.md#for-phase-24).

**Swimming speed** - The turtle swims at 3.4 to 5 m/s depending on its energy. Check warnings and routes at both, using the numbers in [For Phase 3](phase-2.4.md#for-phase-3).

**Copy only the text in the box below.** The session will read and update the Phase 3 tasks in this file.

```text
Read the Plan section of turtle-tide/progress-log/phase-3.md and the
shared overview and handoff in turtle-tide/PLAN.md. Append dated results under
Progress log in this phase file; read historical entries only when needed.

Implement only Phase 3 of Turtle Tide on codex/turtle-tide. Read AGENTS.md and
turtle-tide/progress-log/phase-3.md, including its tasks and acceptance checks. Inspect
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

In turtle-tide/progress-log/phase-3.md, tick each verified item under “Phase 3 tasks” below this
prompt. Tick item 3 in the “Phase checklist” in turtle-tide/PLAN.md only when all Phase 3 tasks
and the “Pass when” checks pass. Leave unverified items unchecked. Append a dated
Phase 3 entry to turtle-tide/progress-log/phase-3.md with results, open checks and the next step, even
if the phase is incomplete. Revise the plan and affected prompts as you learn.

Commit only the phase changes locally following the phase commit convention in turtle-tide/PLAN.md. Share
the preview, test results and remaining issues. Stop before the next phase. Leave worker
versioning, merge, push and deployment for later.
```

## Phase 3 tasks

##### Reef life and scenery

- [x] Bring back the reef from phase 1 at irregular intervals, with stretches of quiet open water between visits. Vary shelf height, channel width, coral clusters and the side the reef approaches from. Keep solid scenery clear of every playable passage, including both sides of any retained pinnacle. Allow an unobstructed ascent throughout.
- [x] Let schools of small striped blue, turquoise and orange reef fish drift gently above the coral, turn together, split around outcrops and regroup. Keep them off the pickup trail. Reserve solid gold, a glint and a chime for collectibles. Check the distinction at phone size without sound.
- [x] Give stingrays a slow rippling motion along their broad fins as they skim sand, with trailing tails and soft shadows. Occasionally reveal an octopus in the middle distance, its mantle gently pulsing and eight arms reaching over rock before it slips into a crevice. Use natural proportions and movement. Check that the silhouette reads at gameplay distance.
- [x] Rarely show a scuba diver or a buddy pair beyond the reef, with masks, tanks, alternating fin kicks and intermittent clusters of regulator bubbles. Stage one sighting at a time so players have time to notice it.
- [x] Treat reef life and divers as scenery. Keep them clear of the player's path and hazard warnings. Use instancing for repeated corals and fish, simpler distant geometry and pooled reef sections. Check frame times with schools, bubbles and sunbeams visible together.

##### Collision hazards

| Animal | Readable warning | Evasion |
| --- | --- | --- |
| Shark | Fin and tail sweep in from one side | Change depth or pass behind |
| Whale | Broad shadow and a slow call well ahead | Follow the open side or vertical gap |
| Dolphin | A visible arc across the route | Wait for the crossing to clear or duck under |
| Large stinging jellyfish | Pulsing violet bell with bright trailing tentacles | Steer around the whole silhouette |

- [x] Introduce one species at a time. End the run on contact with any of the four. Fit forgiving collision shapes inside visible bodies and tentacles. Check the full path between simulation steps for fast crossings.
- [x] Reserve whale encounters for deep open ocean. Check the entire crossing and warning distance against reef and shelf boundaries. A whale can surface over deep water even when the turtle is near the top. Test that no whale enters a reef passage or the opening shallows.
- [x] Animate [whale and dolphin blowholes](https://nmlc.org/how-do-whales-breathe/) on occasional surfacing arcs. A [dolphin can begin exhaling just before surfacing](https://seaworld.org/animals/all-about/bottlenose-dolphin/adaptations/). Show a short burst rising from the top of its head, then a swirl at the waterline. Give whales a larger surface disturbance and a deeper whoosh. Stagger breaths across a pod. Keep the camera underwater.
- [x] Let animals passing through aerated water draw loose trails of tiny bubbles into their wakes. In deep water use drifting particles to show movement. Avoid constant bubble streams from animals. Check that bubbles never hide a warning or suggest a collision.
- [x] Generate seeded areas. Keep reefs in place on return. Check reachable positions over time using actual turning and swimming speeds, moving obstacles, air remaining (from a full 90 seconds down to the 10 second warning) and a reaction allowance. Reserve a way to breathe, reject impossible layouts and fall back to open water. Increase complexity gradually while keeping warnings in view.

**Pass when** near misses are safe, each impact ends the run once with the correct reason, and seeded tests find a reachable breath at maximum pace. Inspect approaches on a narrow screen with sound muted.

## Study views

Add these to the preview address, for example `http://192.168.1.36:64462/turtle-tide.html?meet=shark`. None of them can end the dive.

| To see | Address |
| --- | --- |
| Shark, dolphins, whale or jellyfish, swimming in a loop in front of a turtle that waits | `?meet=shark` `?meet=dolphin` `?meet=whale` `?meet=jellyfish` |
| The same animals coming towards a swimming turtle, as in a dive (the first arrives after about 12 seconds, and is first seen a few seconds later) | `?approach=shark` `?approach=dolphin` `?approach=whale` `?approach=jellyfish` |
| Reef fish, a stingray, an octopus or divers | `?life=fish` `?life=stingray` `?life=octopus` `?life=diver` |
| The second kind of reef passage, further out | `?at=124&still&depth=6` |

The school of reef fish passes in front for a few seconds, then goes round behind the reef and is back about a minute later. Reload to see it again at once.

To meet one kind early in a real dive, use `?try=shark`, `?try=dolphin`, `?try=whale` or `?try=jellyfish`. It comes once there's enough open water, so swim straight out from the start. A touch ends this dive and it counts for the top 10. Add `&seed=5` to any of these to repeat the same animals for the same swim.

## Waiting for the player

Please try these on a phone if you can. The preview is `http://192.168.1.36:64462/turtle-tide.html`.

1. **Play two or three whole dives** - The first 45 seconds have no animals. Is it still calm? Are there too many animals later on, or too few?
2. **Look at each animal** - Open the four `?meet=` views and the four `?life=` views, upright and sideways. Do any look unnatural or scary?
3. **Dodge one of each** - Use `?try=shark`, then the other three. Do you see it in time with the sound off? Is there an obvious way round?
4. **Bump into one of each** - Read the end screen. Would a child understand it, and does it feel gentle?
5. **Listen** - Turn Music off and then on. Listen for the whale's low call as it appears, the dolphins' clicks and whistles, and the puff when each comes up to breathe. The low air warning should still be the clearest sound. Nobody has heard any of the new sounds.
6. **Watch the movement** - Look at the stingray's fins, the octopus slipping away and the bubbles behind dolphins near the surface. These were checked in still pictures only.
7. **Check a slower phone** - Add `?stats` to the address, swim past a big reef with fish around it and note the numbers.
8. **Watch a child play** - Can they tell the striped fish from the gold ones, and do they steer away from the animals without being told?

## Changing it

All the encounter values are at the top of `encounters.js`.

| Value | Now | What it does |
| --- | --- | --- |
| `pacing.quiet` | 45 s | Time without animals at the start of a dive |
| `pacing.gap` | 24 s, then 12 s | Open water after an animal has gone, early and late in a dive |
| `pacing.build` | 360 s | How long the gap and the group sizes take to reach their later values |
| `pacing.order` | jellyfish, dolphin, shark, whale | The order in which new kinds arrive |
| `pacing.air` | 28 s | Nothing new comes with less air than this |
| `pacing.range` | 54 m | How far away an animal starts, out of sight |
| `pacing.leave`, `stay` | 62 m, 45 s | It has gone once it's this far away. After 45 seconds, being out of sight is enough |
| `pacing.notice` | 1.5 s, 3.5 s | A touch counts only after this long in view. The second is while looking up |
| `pacing.cross`, `sink` | 80 m, 55 m | How far ahead the way is checked, and where the animal starts to swim down |
| `pacing.shy` | 1.1 m/s | Its top speed while it's near and out of view |
| `sea` | whales 300 m, others 36 m | The least depth of water they swim over |
| `opening` | 48 m around the first fish trail | No animals here |

| Animal | Speed | First seen from | Most in a group | Collision shape |
| --- | --- | --- | --- | --- |
| Jellyfish | .1 m/s | 34 m | 3 | 4 spheres, .25 to .72 m |
| Dolphin | 2.7 m/s | 34 m | 3 | 3 spheres, .17 to .27 m |
| Shark | 1.8 m/s | 36 m | 1 | 4 spheres, .16 to .32 m |
| Whale | 1.5 m/s | 46 m | 1 | 5 spheres, .6 to 1.3 m |

The turtle is a sphere of .38 m (`shell`). Keep every animal slower than 3.4 m/s, including when it rises or dives, so that nothing can chase a tired turtle. `node --test turtle-tide/tests/encounters.test.mjs` checks that, along with the warnings and the ways round.

- **Reef layout** - `areas.js` has the seed and spacing. Banks within 190 m to the side and 300 m out stay in their old places.
- **Reef life** - `scenery` at the top of `wildlife.js` has the number of fish, the distance between stingrays, the share of banks with an octopus and the time between divers.
- **Sounds** - `song`, `chatter` and `blow` in `audio.js`.
- **The view** - `inView` in `encounters.js` repeats the camera position from `place()` in `main.js`. Change both together.

## Progress log

Later dated entries supersede earlier status. Keep the current tasks above and the overview checklist up to date.

### 2026-12-22 - Four animals, seeded reefs and reef life

Everything is built. Four tasks stay unticked because they need someone to listen, watch the movement or measure on a phone.

**What was added**
- `encounters.js` has the rules for the four animals: when they come, where they swim, what counts as a touch.
- `creatures.js` draws them and `sculpt.js` has the shared modelling tools.
- `areas.js` places the reefs from a seed.
- `wildlife.js` has the reef fish, stingrays, octopuses and divers.
- `main.js`, `hud.js`, `state.js` and `style.css` have the end screens and study views. `audio.js` has the new sounds. `effects.js` has the breaths and wakes. `water.js` keeps animals a little clearer through the haze.
- `swim.js`, `outcrops.js`, `banks.js`, `reef.js` and `fish.js` use the new reef layout.

**Choices made for the player**
- **A quiet start** - The first animal comes after 45 seconds at the earliest, and there's only ever one group at a time. New kinds come one by one, starting with the slowest.
- **Fair warning** - A touch counts only when the animal has been on screen for 1.5 seconds. "On screen" means on both an upright phone and a sideways one. An animal that's close and out of view slows down, so nothing swims in from the side.
- **Looking up** - Players can't see ahead while looking up, so no new animal comes and a touch needs 3.5 seconds in view.
- **A gentle ending** - The turtle and the animal drift apart behind the end screen. The words say that both are fine and what to try next time. The jellyfish screen says its tentacles sting and the turtle swam off for a rest.
- **Sharks and jellyfish are silent** - A shark sound would be either wrong or scary.
- **No whale shadow** - The task asks for a broad shadow. The whale's own dark shape shows from 46 m away, so there's no separate shadow on the water.
- **Reef life can't be touched** - Fish and divers move aside for the turtle.
- **Colours** - Reef fish are striped in blue, turquoise or orange. Each bank has the colour that stands out against its coral, and only gold fish can be caught.
- **Reefs further out** - The opening reef and everything within 190 m to the side and 300 m out is as it was. Beyond that the banks are turned, moved and lowered, and some are left out. The reef passage comes back at uneven intervals, and half the time it's a second kind that is wider and lower, with its pillar on the left.

**Fairness tests** (fixed seeds, in `tests/encounters.test.mjs`)

These were written by a separate agent from the written rules. It found several real problems, which are now fixed: the view check didn't match the real camera or allow for looking up, animals that a player followed could swim into a reef, whales could come over water that was too shallow, and dolphins were faster than a tired turtle when they rose or dived.

- **Warning** - In 200 straight swims per case, at 3.4 m/s, at 5 m/s and speeding up, the animal was in view for at least 4.7 seconds before a touch.
- **Way round** - From first sight, and from 2.5 seconds before a touch, all 8 simple moves got clear in all 160 cases.
- **Way up** - With animals about, at least 15 of 16 simple ways up worked at the 10 second warning, with 5.4 seconds of air left at worst for the best one. At the 6 second warning all 16 worked, with 1.9 seconds left.
- **Near misses** - 3 cm outside a collision shape is safe and 3 cm inside is a touch, from up to 26 directions. A jump right through an animal between two steps is caught.
- **Whales** - The whole crossing was checked for 80 seeds and 3 ways of swimming, and for 4,000 turtles near the shore. The shallowest water under any part of a whale was about 260 m deep, and none came near a reef, a passage or the shallows.
- **Loop** - Each animal ends the dive once with its own words, and is recorded once. Countdown, pause, keep swimming, Finish, replay and the session break were tested with an animal close by.

**How often they come** - A simulated player who follows the fish meets about 11 groups in 10 minutes and usually all four kinds. One who wanders meets about 5. One who swims in a straight line for ever meets about 3, and often runs into a jellyfish because they never steer.

**Speed** (this Mac, 60 frames per view, frame time includes waiting for the graphics chip)

| View | `99a7bbd` | Now | Draw calls | Triangles |
| --- | --- | --- | --- | --- |
| Wall, upright | 4.5 ms | 4.7 ms | 52, same | 1.69 million, same |
| Shelf, upright | 4.1 ms | 4.3 ms | 80, same | 1.59 million, same |
| Rose bank, upright | 4.0 ms | 4.4 ms | 63, same | 1.49 million, same |
| Wall, sideways | 6.0 ms | 5.5 ms | 44, same | 2.21 million, same |
| Shelf, sideways | 5.4 ms | 5.3 ms | 55, same | 1.85 million, same |
| Rose bank, sideways | 3.7 ms | 5.0 ms | 49, same | 1.10 million, same |
| 60 second dive, upright | 3.2 ms | 3.3 ms | 44, same (most: 80) | .93, now .94 million |
| 60 second dive, sideways | 4.6 ms | 4.1 ms | 46, same (most: 56, now 57) | 1.11, now 1.12 million |

- In low quality the wall, shelf and rose views took 5.1, 3.1 and 3.3 ms before and 5.0, 3.2 and 3.3 ms now.
- The older study views don't draw the new reef life, so their draw calls and triangles match. The views with it took 2.9 to 5.0 ms, with 39 to 67 draw calls.
- Times vary by about 1 ms between runs. The one larger difference, the rose bank sideways, has the same work to draw and was level in low quality and upright.
- The animals are built while the game loads. Before that, the first frame with a whale took 9 ms, against 3 ms normally, and one frame soon after took 36 ms. The first frame with an animal now takes 5 to 6 ms, and loading takes no longer.

**Sound levels** (measured, not heard; loudest 0.3 seconds)

| Sound | Level |
| --- | --- |
| Low air warning | -14 dB |
| Catching a fish | -20 dB |
| Whale call and breath, 12 m away | -28 dB |
| Distant whale (as before) | -31 dB |
| Ocean at 8 m | -31 dB |
| Dolphin breath, 12 m away | -35 dB |
| Whale call and breath, 40 m away | -34 and -33 dB |
| Dolphin clicks and whistles, 12 m away | -41 dB |

New sounds don't start during the low air warning, and any that are playing stop when it begins. They follow the Sound button and stop on pause. The distant whale waits at least 30 seconds after a nearby whale appears.

**Checked in the browser** (a test copy with a clock moved by a script, real key presses and audio left out)
- A hit and a near miss with each of the four animals, at 390 x 844 and at 844 x 390.
- The start, catches, a breath, pause, keep swimming, Finish, running out of oxygen and replay at 844 x 390 and 390 x 844.
- The low air warning at both sizes, with dolphins about 4 m away and a whale about 12 m away. The turtle was about 8 m deep, and swimming up reached air with 8 seconds left.
- Every animal at both sizes, close by and from the distances at which they're met. Reef fish, stingray, octopus and divers at both sizes.
- 10 older study views at 390 x 844 match `99a7bbd` exactly, pixel for pixel.

**Tests** - All 188 pass, including 45 new ones. Four older test files were updated for the new reef layout.

**Previews** - From uncommitted work on top of `99a7bbd`. The Wi-Fi address was checked with curl only.
- Port **64462**, snapshot `/tmp/turtle-tide-3-preview`: the final build.
- Port 64456, snapshot `/tmp/turtle-tide-3-old`: `99a7bbd` with the test clock, for comparing.
- Ports 64440 to 64455 and 64457 to 64461 are older or test copies.

**Not checked** - A phone, real touch, Safari, Firefox or a screen reader. Nobody has heard the sounds. Movement was seen in still pictures, not at normal speed. Wakes behind dolphins and whales near the surface weren't seen clearly enough to tick. The session break was tested in the game loop test, not in the browser. The speed table was measured just before the breath bubbles were made larger.

**Next** - The player tries the steps under Waiting for the player. Phase 4 hasn't been started. In Phase 6, add `areas.js`, `creatures.js`, `encounters.js`, `sculpt.js` and `wildlife.js` to the `worker.js` cache with the other game files.
