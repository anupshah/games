# Phase 5. Make litter a recoverable emergency

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Collaboration** — Work solo by default. If bag animation needs substantial work, Astra can build the procedural litter models and snag animation against agreed attachment points while Sol handles escape rules and tests.

**GPT-6.2 Sol · medium** · [Back to checklist](../PLAN.md#phase-checklist)

**Penalties to playtest** - The first plan took 2 seconds for a cup or shoe and 3 for a pen, from 30 seconds of air. A breath now lasts 90 seconds, so those would hardly be noticed. These are proposals, not decisions:
- **Cup or shoe** - 6 seconds.
- **Pen** - 9 seconds.
- **Bag** - Air still drains at double speed. That takes longer to matter with 90 seconds, so check that the bag still feels worth escaping without being frightening.
- **Low air** - A penalty of 6 or 9 seconds during the 10 second warning could end the dive at once, or leave less than the 3.64 seconds needed to climb from 30 m. Try leaving at least 6 seconds after any penalty, and taking nothing below that.

If the player chooses 180 seconds of air, change these to match.

**Explain the danger** - The player would like each kind of litter to have a "What is this?" box, as the animals have in [Phase 3k](phase-3k.md), which explains why it's dangerous.

**People come next** - [Phase 5a](phase-5a.md) adds people in the shallows who drop litter. Leave one way to add a piece of litter at a chosen place, which it can use.

**Copy only the text in the box below.** The session will read and update the Phase 5 tasks in this file.

```text
Read the Plan section of turtle-tide/progress-log/phase-5.md and the
shared overview and handoff in turtle-tide/PLAN.md. Append dated results under
Progress log in this phase file; read historical entries only when needed.

Implement only Phase 5 of Turtle Tide on codex/turtle-tide. Read AGENTS.md and
turtle-tide/progress-log/phase-5.md, including its tasks and acceptance checks. Inspect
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

In turtle-tide/progress-log/phase-5.md, tick each verified item under “Phase 5 tasks” below this
prompt. Tick item 5 in the “Phase checklist” in turtle-tide/PLAN.md only when all Phase 5 tasks
and the “Pass when” checks pass. Leave unverified items unchecked. Append a dated
Phase 5 entry to turtle-tide/progress-log/phase-5.md with results, open checks and the next step, even
if the phase is incomplete. Revise the plan and affected prompts as you learn.

Commit only the phase changes locally following the phase commit convention in turtle-tide/PLAN.md. Share
the preview, test results and remaining issues. Stop before the next phase. Leave worker
versioning, merge, push and deployment for later.
```

## Phase 5 tasks

- [ ] Give cups and shoes distinct, dull silhouettes. Charge air once on contact (try 6 seconds), then tumble the item away. Trial a striped pen with a clear cap as a choking hazard only if recognisable at phone size. Have the turtle spit it out with a brief cough and a larger penalty (try 9 seconds). Omit it if it looks like a fish or a speck.
- [ ] Limit the snagged flipper’s sweep slightly. Keep the animation calm and upward control intact. Blend back into the current swimming rhythm on release, including when surfacing mid-stroke.
- [ ] Give a translucent bag obvious handles and a crumpled outline distinct from a jellyfish. On contact, snag a flipper, double air drain and show a steady red border, bag icon and “Swim up to get free!” Keep steering responsive. At the surface the bag slips off and breathing resumes. No rapid tapping or flashing.
- [ ] Allow only one penalty per object. Avoid overlapping emergencies. Suppress new hazards and wakes during escape and reserve a clear ascent when placing bags. Introduce the first bag with ample air. Only zero air or a dangerous animal ends a run.

**Pass when** children can tell what to avoid without relying on colour, escape with a single sustained gesture and understand why air changed. Check that the affected flipper returns smoothly to its normal sweep. Test simultaneous contacts, pause during a snag, release, depletion and replay.

## Progress log

Later dated entries supersede earlier status. Keep the current tasks above and the overview checklist up to date.

No progress recorded yet.
