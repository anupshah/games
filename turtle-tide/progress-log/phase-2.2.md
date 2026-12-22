# Phase 2.2. Original music

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Collaboration** — Work solo. Compose, arrange and audition the theme against the finished ocean sounds.

**GPT-6.3 Astra · medium** · [Back to checklist](../PLAN.md#phase-checklist)

**Copy only the text in the box below.** The session will read and update the Phase 2.2 tasks in this file.

```text
Read the Plan section of turtle-tide/progress-log/phase-2.2.md and the
shared overview and handoff in turtle-tide/PLAN.md. Append dated results under
Progress log in this phase file; read historical entries only when needed.

Implement only Phase 2.2 of Turtle Tide on codex/turtle-tide. Work solo.
Read AGENTS.md and turtle-tide/progress-log/phase-2.2.md, especially its Phase 2.2 tasks and acceptance checks. Inspect the current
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
Consider whether an original, gentle tension motif can support low air; the
player raised this during 2.1 as a future music idea. Keep the standalone air
effect clear with music off and avoid making the ocean threatening.
Listen to at least two complete cycles and check how a short replay feels.
Preserve the short event cues developed in 2.1. Leave countdown screen
animation and final audiovisual alignment to 2.3.

Use native Web Audio and the existing context. Add independent, persistent
Music and Sound controls. Respect previously muted players. Test every
combination, including music alone, and check audio on tab suspension and
repeated resumes. Invite feedback on the melody and balance in normal play.

Run node --test turtle-tide/tests/*.test.mjs and relevant browser checks.
Use normal play for audio. Preview portrait and short landscape on an isolated
LAN snapshot. Verify the Wi-Fi link in a fresh integrated tab. Share it with
repeatable playtest steps, results and any untested devices or listening checks.

Tick only verified items under Phase 2.2 tasks. Tick 2.2 in the Phase
checklist in turtle-tide/PLAN.md only after every task and Pass when check passes. Leave other
open checks visible. Append a dated Phase 2.2 progress entry with decisions,
tests, preview, feedback, outstanding checks and the next step even if
incomplete. Update affected prompts and handoffs as needed.

Commit only this refinement locally following the phase commit convention in turtle-tide/PLAN.md. Stop
before Phase 2.3. Leave worker versioning, merge, push and deployment for later.
```

## Phase 2.2 tasks

- [ ] Compose a singable motif with a clear contour, rests, an answering phrase, harmonic movement and a contrasting section. Bring the motif back with a change of register, accompaniment or rhythm. Document the chosen tempo, metre, form and instruments for 2.3.
- [ ] Arrange an original, softly articulated score. Let phrases thin out so the ocean and distant calls can be heard. Balance the melody against a string of pickups, a surface breath and urgent air. Keep the warning clear at ordinary listening volume.
- [ ] Schedule from the audio clock with bounded lookahead. Check a seamless repeat, a short dive followed by replay and a longer swim over multiple cycles. Avoid a repeated opening fragment on every replay, drifting tempo, clicks and notes queued through a pause.
- [ ] Route music and effects through separate gains. Sound controls the ocean and gameplay effects. Music controls the score. Preserve the existing sound preference, default music off for a previously muted player, and store subsequent choices independently. Test all four settings across reload, including unavailable storage and audio.
- [ ] Verify gesture start, pause, resume, hidden tabs, depletion, replay and session break. Listen through two cycles with and without effects, including on phone speakers where available. Record the player's response to the tune, repetition and mix.

**Pass when** the player can recognise the returning melody and finds it gentle and engaging across repeated dives. The transition between cycles sounds natural. Breaths and warnings remain clear with both layers enabled. Either layer can play alone, both can stay silent, and the chosen settings survive reload without overlapping music on resume.

## Progress log

Later dated entries supersede earlier status. Keep the current tasks above and the overview checklist up to date.

No progress recorded yet.
