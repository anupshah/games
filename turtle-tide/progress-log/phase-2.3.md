# Phase 2.3. Gameplay presentation

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Collaboration** — Work solo. Judge motion, copy, countdown sounds and the first playable frame together.

**GPT-6.3 Astra · medium** · [Back to checklist](../PLAN.md#phase-checklist)

**Copy only the text in the box below.** The session will read and update the Phase 2.3 tasks in this file.

```text
Read the Plan section of turtle-tide/progress-log/phase-2.3.md and the
shared overview and handoff in turtle-tide/PLAN.md. Append dated results under
Progress log in this phase file; read historical entries only when needed.

Implement only Phase 2.3 of Turtle Tide on codex/turtle-tide. Work solo.
Read AGENTS.md and turtle-tide/progress-log/phase-2.3.md, especially its Phase 2.3 tasks and acceptance checks. Inspect the current
game before editing. Preserve the approved swim, water, reef, turtle, world
pickup IDs, air rules, pause and session timing. Keep Study separate.

Give the opening, countdown and replay a playful underwater character.
Review the approved face and chase views, the 2.1 sound palette and the
2.2 melody. Let the turtle greet the player. Explain the goal in a short
line a child can understand. Keep Swim easy to spot and steering obvious.

Animate 3, 2, 1, Swim! with buoyant, readable numerals, a few rising
bubbles and an answer that fits the theme. Start with the existing 2.1
watery countdown gestures and their small musical accents; review them
with the 2.2 score before changing the approved sound character. Synchronise the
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
checklist in turtle-tide/PLAN.md only after every task and Pass when check passes. Leave other
open checks visible. Append a dated Phase 2.3 progress entry with decisions,
tests, preview, feedback, outstanding checks and the next step even if
incomplete. Update affected prompts and handoffs as needed.

Commit only this refinement locally following the phase commit convention in turtle-tide/PLAN.md. Stop
before Phase 2.4. Leave worker versioning, merge, push and deployment for later.
```

## Phase 2.3 tasks

- [ ] Frame the title, turtle face and **Swim** action together. Try a welcome such as “Catch golden fish. Swim up for air!” with a brief control hint. Keep both audio controls reachable. Check keyboard focus, accessible labels, touch targets, safe areas and rotation.
- [ ] Give each numeral a distinct entrance and a calm settling motion. Time three watery notes and a resolving **Swim!** flourish to the animation. Use the Sound preference for countdown cues and coordinate with the music entrance. Offer a simple reduced-motion version. Confirm the countdown remains legible when muted.
- [ ] Keep the three seconds free of air loss, session cost, movement and scoring. Preserve the face-to-chase transition. Check a held arrow and drag on the first playable step, rapid repeated starts, pause during countdown and tab suspension. Prevent duplicate starts, lingering cues or delayed sound.
- [ ] Make the score respond to the pickup glint and chime once per award. Keep the turtle, approaching fish, air and warnings visible. Give pause, depletion, replay and the break clear, gentle messages and actions. Keep resume immediate and preserve the session across replay.
- [ ] Compare ready, countdown, first catch, low air and end screens in motion at 390 × 844 and 844 × 390, including muted and reduced-motion runs. Check a new player's understanding of the goal, when to steer and how to take a breath. Record device, feedback and any open checks.

**Pass when** a new player understands the goal and when to swim, can start and replay without coaching, and sees the turtle throughout the transition. The countdown feels playful and lands on control handoff. Muted and reduced-motion runs communicate the same information. No flourish hides urgent air, delays input, changes the score twice or resets the session.

## Progress log

Later dated entries supersede earlier status. Keep the current tasks above and the overview checklist up to date.

No progress recorded yet.
