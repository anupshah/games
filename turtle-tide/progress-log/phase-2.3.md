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

- [ ] Frame the title, turtle face and **Swim** action together. Try a welcome such as “Catch golden fish. Swim up for air!” with a brief control hint. Keep both audio controls reachable. Check keyboard focus, accessible labels, touch targets, safe areas and rotation. (Built and checked in the browser. Safe areas and real touch need a phone.)
- [x] Give each numeral a distinct entrance and a calm settling motion. Time three watery notes and a resolving **Swim!** flourish to the animation. Use the Sound preference for countdown cues and coordinate with the music entrance. Offer a simple reduced-motion version. Confirm the countdown remains legible when muted. (The approved bubble and plunge recordings are the countdown sounds. No notes were added. See the progress log.)
- [x] Keep the three seconds free of air loss, session cost, movement and scoring. Preserve the face-to-chase transition. Check a held arrow and drag on the first playable step, rapid repeated starts, pause during countdown and tab suspension. Prevent duplicate starts, lingering cues or delayed sound.
- [x] Make the score respond to the pickup glint and chime once per award. Keep the turtle, approaching fish, air and warnings visible. Give pause, depletion, replay and the break clear, gentle messages and actions. Keep resume immediate and preserve the session across replay.
- [ ] Compare ready, countdown, first catch, low air and end screens in motion at 390 × 844 and 844 × 390, including muted and reduced-motion runs. Check a new player's understanding of the goal, when to steer and how to take a breath. Record device, feedback and any open checks. (Compared in the browser. A new player and a phone are still needed.)

**Pass when** a new player understands the goal and when to swim, can start and replay without coaching, and sees the turtle throughout the transition. The countdown feels playful and lands on control handoff. Muted and reduced-motion runs communicate the same information. No flourish hides urgent air, delays input, changes the score twice or resets the session.

## Waiting for the player

Open [Turtle Tide](http://192.168.1.36:64351/turtle-tide.html). Nobody has heard this build, including Claude.

1. **Ask someone new.** Show a child the start screen and say nothing. Can they tell you what to catch, and how to get air?
2. **Watch the countdown with sound.** Press **Swim**. Do the numbers feel like they belong with the bubbles? Does **Swim!** arrive with the splash? Would you like quiet notes added under the bubbles?
3. **Steer straight away.** Drag down, or hold the up arrow, before the countdown ends. The turtle should go deeper as soon as **Swim!** appears.
4. **Catch a few fish.** The score should hop and glow gold once for each fish. Is it fun, or distracting?
5. **Run out of air, then press Dive again.** Does the message feel kind? Is it clear what to do next time?
6. **Try a phone, upright and sideways.** Check that nothing is under the notch or the bar at the bottom. Turn the phone during the countdown. Only the drag hint should show, unless a mouse or trackpad is connected.
7. **Turn on Reduce Motion** in the phone's settings and start again. The numbers should appear without moving, with no bubbles around them.
8. **Turn off Music and Sound** and start again. Is it still clear when to swim?

## For Phase 2.4

- The start screen's goals are a list, `#goals` in `turtle-tide.html`. Each line has an icon and a few words. Edit a line or add one to explain energy.
- The same list shows on the pause screen and after a break, so it only needs changing once.
- On short landscape screens the goals share a row until they run out of width. Two already wrap at 568 px. Check a third at 844 x 390.
- The score's hop and glow is in the `score` watcher in `hud.js`. It runs once for each fish.

## Progress log

Later dated entries supersede earlier status. Keep the current tasks above and the overview checklist up to date.

### 2026-12-22 - Welcome, countdown and end screens

**What the player sees**
- **Start screen** - The title and two goals are above the turtle: "Catch golden fish" and "Swim up for air", each with an icon. **Swim** and one line about steering are below it. Phones show the drag hint and computers show the keys. A device with both shows both.
- **Countdown** - 3 rises, 2 swings in from the side and 1 swells up. Each has a few bubbles around it, then bobs gently until the next number replaces it.
- **Swim!** - It appears as the dive starts and goes after 1.1 seconds. It's above the turtle and the first fish. The numbers are below the turtle, because the turtle is high on the screen until it dives.
- **Catching a fish** - The score hops and glows gold.
- **Out of air** - "Good swim! When your air runs low, swim up and stay for one big breath."
- **Break** - "Rest your flippers. Swim again in 0:56".
- **Scores** - The pause and end screens say "4 fish" and the best score. A dive that beats the old best says "New best!" when it ends.

**Choices made for the player**
- **No new countdown sounds** - The approved bubbles and plunge already mark each number. Extra notes could cover them, and nobody can listen yet. Step 2 above asks the player about this.
- **No spoken or written hello** - The turtle already looks at the player and turns its head. That stays as approved.
- **Reduced motion** - The numbers and **Swim!** appear without moving, with no bubbles around them. The score glows without hopping. The turtle's own movement is unchanged.
- **Keyboard** - The main button is selected when a dive stops, so Enter or Space works straight away.
- **Short landscape screens** - The score is at the top left on menu screens, so it doesn't cover the turtle.

**Checked in the browser**
- One real-time run had Music and Sound on, with the output silenced and measured. It covered a start, catches, low air, a breath, pause, resume and running out of air. A muted replay followed.
- In that run, each number and **Swim!** appeared within about 10 ms of its sound starting. The plunge started 3.02 seconds after pressing **Swim**. Music came in about a second later, as before.
- Pause and the end of the dive were silent. The muted replay played nothing and still showed every number.
- The up arrow or a downward drag held through the countdown took the turtle to about 3.4 m by the time **Swim!** went, compared with 1.6 m without steering.
- Pressing **Swim** and Enter eight times during the countdown didn't restart it.
- Escape, the pause button, losing focus and leaving the page each went back to the start screen, and the next start began at 3. Hiding the page did the same in the countdown and paused a dive. The focus and page events were sent by a script, not by really switching tabs.
- Pausing during **Swim!** and resuming doesn't show it again.
- Air stayed at 30 seconds and the session clock didn't move during the countdown. The session carried on across replays. It ended in a break partway through a dive, and a start after the break got a new ten minutes.
- No controls or text overlapped or ran off the screen at 320 x 568, 375 x 667, 390 x 844, 568 x 320, 844 x 390 or 1280 x 800.
- Reduced motion was tested by switching off the page's motion rules, because the browser pane can't change the system setting.
- Many of the visual checks advanced the game's frames by script instead of playing in real time.

**Tests** - All 105 pass, including nine new ones in `tests/hud.test.mjs`.

**Preview** - Port **64351**, snapshot `/tmp/turtle-tide-23-game-4`, from uncommitted work on top of `3c955ad`. The Wi-Fi address was checked with curl only. Ports 64346, 64347 and 64349 are earlier builds. Ports 64348, 64350 and 64352 are test copies with the sound silenced, so don't use them to listen.

**Not checked** - How it sounds, a real phone, a notch, Safari, Firefox, a screen reader, the real Reduce Motion setting, or what a new player understands.

**Next** - The player tries the steps under Waiting for the player. Phase 2.4 can start meanwhile. See the notes for it above.
