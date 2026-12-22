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
- [ ] Generate seeded areas. Keep reefs in place on return. Check reachable positions over time using actual turning and swimming speeds, moving obstacles, air remaining (from a full 90 seconds down to the 10 second warning) and a reaction allowance. Reserve a way to breathe, reject impossible layouts and fall back to open water. Increase complexity gradually while keeping warnings in view.

**Pass when** near misses are safe, each impact ends the run once with the correct reason, and seeded tests find a reachable breath at maximum pace. Inspect approaches on a narrow screen with sound muted.

## Progress log

Later dated entries supersede earlier status. Keep the current tasks above and the overview checklist up to date.

No progress recorded yet.
