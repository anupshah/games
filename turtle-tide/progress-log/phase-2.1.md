# Phase 2.1. Underwater sound design

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Collaboration** — Work solo. Tune procedural effects, depth transitions and the overall balance together.

**GPT-6.2 Sol · medium** · [Back to checklist](../PLAN.md#phase-checklist)

**Copy only the text in the box below.** The session will read and update the Phase 2.1 tasks in this file.

```text
Read the Plan section of turtle-tide/progress-log/phase-2.1.md and the
shared overview and handoff in turtle-tide/PLAN.md. Append dated results under
Progress log in this phase file; read historical entries only when needed.

Implement only Phase 2.1 of Turtle Tide on codex/turtle-tide. Work solo.
Read AGENTS.md and turtle-tide/progress-log/phase-2.1.md, especially its Phase 2.1 tasks and acceptance checks. Inspect the current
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
checklist in turtle-tide/PLAN.md only after every task and Pass when check passes. Leave other
open checks visible. Append a dated Phase 2.1 progress entry with decisions,
tests, preview, feedback, outstanding checks and the next step even if
incomplete. Update affected prompts and handoffs as needed.

Commit only this refinement locally following the phase commit convention in turtle-tide/PLAN.md. Stop
before Phase 2.2. Leave worker versioning, merge, push and deployment for later.
```

## Phase 2.1 tasks

- [ ] Build a quiet, evolving water ambience. Crossfade surf, underwater wash and deeper resonance from the swimmer's depth below the surface. Hold depth as the sand falls away and confirm the sound stays continuous. Vary the spacing and pitch of distant whale calls. Keep them distinct from a nearby animal or danger.
- [ ] Follow the turtle's sweep and glide with soft swishes. Give the next dive a short, irregular cluster of rounded glugs matched to the visible bubbles. Keep breathing sounds at the surface. Match the existing 0.15 s exhale and remaining inhale to the one-second refill. Cut an interrupted breath short and avoid retriggering while bobbing.
- [ ] Pair each awarded fish with a little liquid pop and a clear pitched sparkle. Vary consecutive catches gently and cap overlapping voices. Keep the urgent air cue audible through surf and pickups without startling the player. Preserve the arrow, text and gauge when muted.
- [ ] Reuse the audio context and buffers. Unlock on a player gesture, honour the saved sound setting and handle unavailable audio gracefully. Fade or stop active and scheduled sounds on mute, pause, backgrounding, depletion and break. Check resume, replay, reload and several dives for doubled layers, stale cues, clicks or growing node counts.
- [ ] Compare the old and new sounds at similar listening levels. Try the opening, a descent to 30 m, a warning, a partial breath and the surface on speakers and headphones where available. Record player feedback on depth, glugs, comfort and cue clarity. Separate listening results from automated timing and level checks.

**Pass when** the player can hear the change from surf to deep water and back, recognise a catch, a breath and an urgent warning by ear, and enjoy a full dive without harsh beeps, obvious seams or distracting repetition. Rapid catches and an interrupted breath sound clean. Pause and replay leave a single ocean ambience, and muted play retains every essential cue. Record any unavailable listening review as open.

## Progress log

Later dated entries supersede earlier status. Keep the current tasks above and the overview checklist up to date.

No progress recorded yet.
