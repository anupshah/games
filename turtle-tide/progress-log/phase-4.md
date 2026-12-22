# Phase 4. Give the water a push

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Collaboration** — Work solo. Tune the warning, drift and camera response together.

**GPT-6.3 Astra · high** · [Back to checklist](../PLAN.md#phase-checklist)

**Added on 2026-12-22** - The player asked for these after playing Phase 2.4. They're ideas to try, and extend the tasks below.
- **Movement in the shallows** - Small waves carry everything back and forth together: the turtle, fish, plants and sand. It's strongest near the beach and fades out in deeper water.
- **Currents to ride** - Visible streams further out. Swimming with one is faster and energy fades more slowly. Swimming against one is slower and uses more energy.
- **Limits** - A current never takes energy below 20 and never slows the climb to air. Keep the strongest ones away from animals, whose warnings are only tested up to 5 m/s.
- **Effort** - Music and flippers follow the effort value from Phase 3c. A turtle riding a current swims in a relaxed way, and one swimming against it works harder.
- **Hints** - One short line when it helps, such as "Ride the current to save energy!" near a stream or "Catch fish for energy" when it's low. Each one appears only a couple of times ever.

**Copy only the text in the box below.** The session will read and update the Phase 4 tasks in this file.

```text
Read the Plan section of turtle-tide/progress-log/phase-4.md and the
shared overview and handoff in turtle-tide/PLAN.md. Append dated results under
Progress log in this phase file; read historical entries only when needed.

Implement only Phase 4 of Turtle Tide on codex/turtle-tide. Read AGENTS.md and
turtle-tide/progress-log/phase-4.md, including its tasks and acceptance checks. Inspect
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

In turtle-tide/progress-log/phase-4.md, tick each verified item under “Phase 4 tasks” below this
prompt. Tick item 4 in the “Phase checklist” in turtle-tide/PLAN.md only when all Phase 4 tasks
and the “Pass when” checks pass. Leave unverified items unchecked. Append a dated
Phase 4 entry to turtle-tide/progress-log/phase-4.md with results, open checks and the next step, even
if the phase is incomplete. Revise the plan and affected prompts as you learn.

Commit only the phase changes locally following the phase commit convention in turtle-tide/PLAN.md. Share
the preview, test results and remaining issues. Stop before the next phase. Leave worker
versioning, merge, push and deployment for later.
```

## Phase 4 tasks

- [ ] Distinguish physical currents from Phase 1's gentle forward flow. Show a denser, turbulent band of bubbles crossing the route and plants bending sideways before the push begins. Test that players can tell which flow requires steering. Start with a gentle, short push that steering can overcome. Broad waves add slight near-surface bobbing without taking away a breath.
- [ ] Let a dolphin pod overtake at a safe distance beside the turtle. Show it alongside before its foamy wake crosses the path. Only visible crossing dolphins can hit the turtle. Never hit the player from behind.
- [ ] Blend in stronger, more frequent corrective strokes when resisting a physical current. Ease back into the normal rhythm without resetting the stroke. Check that passive guiding streams leave the stroke alone.
- [ ] Include drift in route checks. Cap displacement, keep upward control and leave recovery space. Reduce camera motion independently of physics.
- [ ] Add the shared movement in the shallows, for the turtle and everything around it.
- [ ] Add currents to ride, with their effect on speed and energy, and check them against the animals and the climb.
- [ ] Add the hints, each with a limit on how often it appears.

**Pass when** the player can predict and counter a push, including when circling a reef, and the stroke returns smoothly to cruising. A wake alone cannot force a collision or deny air.

## Progress log

Later dated entries supersede earlier status. Keep the current tasks above and the overview checklist up to date.

No progress recorded yet.
