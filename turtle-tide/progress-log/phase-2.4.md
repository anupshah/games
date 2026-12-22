# Phase 2.4. Fish, energy and swimming speed

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Collaboration** — Work solo. Tune fish rewards, energy, speed, oxygen safety and the two meters together.

**GPT-6.3 Astra · medium** · [Back to checklist](../PLAN.md#phase-checklist)

**Air lasts 90 seconds** - Read For Phase 2.4 in [the Phase 2.3a file](phase-2.3a.md#for-phase-24) before choosing energy values. A breath lasts three times as long as when this phase was planned, a dive can last the whole 10 minute session, and fish can run out in a small area. The player likes how calm the game is, so energy shouldn't make it feel rushed. They may still choose 180 seconds, so check the values with `capacity` in `air.js` at both.

This is a proposed playtest experiment. Keep the energy curve, speed range and depletion behaviour open until we have tried them in motion.

**Copy only the text in the box below.** The session will read and update the Phase 2.4 tasks in this file.

```text
Read the Plan section of turtle-tide/progress-log/phase-2.4.md and the
shared overview and handoff in turtle-tide/PLAN.md. Append dated results under
Progress log in this phase file; read historical entries only when needed.

Implement only Phase 2.4 of Turtle Tide on codex/turtle-tide. Work solo.
Read AGENTS.md and turtle-tide/progress-log/phase-2.4.md, including its Phase 2.4 tasks and acceptance checks. Inspect the current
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
Tick only verified Phase 2.4 tasks and tick 2.4 in the Phase checklist in turtle-tide/PLAN.md only
when all tasks and Pass when checks pass. Append a dated progress entry,
including chosen values, feedback, tests and open checks. Update affected
prompts. Commit following the phase commit convention in turtle-tide/PLAN.md. Stop before
Phase 3. Leave worker versioning, merge, push and deployment for later.
```

## Phase 2.4 tasks

- [ ] Prototype energy replenished by fish and used during swimming. Compare starting energy, reward per fish and drain rate over the 90 seconds between breaths and over a whole session. Include a player who stays in one area after its fish have gone. Keep score and collected fish IDs intact; each pickup awards energy once, capped at the maximum. Fish never refill oxygen.
- [ ] Let higher energy increase swimming speed within a bounded range. Ease speed changes so pickups feel rewarding without jerking the camera. Playtest low energy and missed fish; retain useful movement and avoid a spiral where a slow turtle cannot catch food. Record the chosen curve and revisit it with player feedback.
- [ ] Show two distinct, labelled bars: **Energy** and **Oxygen**. Keep score, both meters and urgent oxygen cues readable in portrait and short landscape, including muted play. Explain on the start screen how catching fish keeps energy up and swimming faster, and how surfacing restores oxygen. Ask a child to explain the two meters before coaching.
- [ ] Recheck fish trails, turning room, reef clearance, camera motion and later encounter budgets across the full speed range. Measure the worst return from 30 m at low energy, including turning, partial touch input and reaction time. Preserve a dependable ascent and revise warnings or speed coupling if needed; the existing 3.64 s budget must be reverified if vertical speed changes.
- [ ] Test energy caps, pickup awards, smooth speed changes, pause, countdown, replay and session breaks. Keep study/reference views reproducible. Compare desktop and physical-phone play, record whether collecting fish feels rewarding and leave unavailable checks open.

**Pass when** catching fish visibly restores energy and gives a noticeable, controllable speed reward. A child understands how to refill both meters. Low energy still allows recovery and a safe return to air, with verified warning margins. The two bars stay legible, movement and camera remain comfortable, and pause, replay and session timing retain their existing behaviour. Settle values through player feedback rather than treating the first prototype as final.

## Progress log

Later dated entries supersede earlier status. Keep the current tasks above and the overview checklist up to date.

### 2026-12-22 · Phase commits and energy experiment planned

Consolidated the existing history by phase and subphase, preserving the final game files. Future phase refinements should amend the phase commit, with a `Phase <number>:` title. Standalone work can keep its own commit.

The player proposed that catching more fish restores energy and increases swimming speed. Added Phase 2.4 after presentation and before wildlife to explore that loop, separate energy and oxygen bars, and start-screen guidance for keeping both topped up. Energy values, speed limits and low-energy behaviour remain playtest decisions. No energy mechanic is implemented by this planning update.
