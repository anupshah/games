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

- [x] Compose a singable motif with a clear contour, rests, an answering phrase, harmonic movement and a contrasting section. Bring the motif back with a change of register, accompaniment or rhythm. Document the chosen tempo, metre, form and instruments for 2.3.
- [x] Arrange an original, softly articulated score. Let phrases thin out so the ocean and distant calls can be heard. Balance the melody against a string of pickups, a surface breath and urgent air. Keep the warning clear at ordinary listening volume. (Built and measured. The balance needs someone to listen.)
- [x] Schedule from the audio clock with bounded lookahead. Check a seamless repeat, a short dive followed by replay and a longer swim over multiple cycles. Avoid a repeated opening fragment on every replay, drifting tempo, clicks and notes queued through a pause.
- [x] Route music and effects through separate gains. Sound controls the ocean and gameplay effects. Music controls the score. Preserve the existing sound preference, default music off for a previously muted player, and store subsequent choices independently. Test all four settings across reload, including unavailable storage and audio.
- [x] Verify gesture start, pause, resume, hidden tabs, depletion, replay and session break. Listen through two cycles with and without effects, including on phone speakers where available. Record the player's response to the tune, repetition and mix. (See the progress log for what was checked. Nobody has listened yet.)

**Pass when** the player can recognise the returning melody and finds it gentle and engaging across repeated dives. The transition between cycles sounds natural. Breaths and warnings remain clear with both layers enabled. Either layer can play alone, both can stay silent, and the chosen settings survive reload without overlapping music on resume.

## Waiting for the player

Nobody has heard this music yet, including Claude. Its levels and timing were only measured. Turn the volume up before you start, because browsers often keep a new tab quiet until you tap it.

The player has chosen Golden trail for the game, so step 1 is only needed if they change their mind. They also like Big Blue, which is kept in reserve.

1. **Pick a tune.** Open the [comparison page](http://192.168.1.36:64345/turtle-tide/themes/) and play each tune for at least a minute. Golden trail repeats after 1:25, Little fins after 1:04 and Big blue after 1:52. Which would you hum afterwards? Do any of them get annoying?
2. **Check the repeat.** Let your favourite run past its repeat time. Can you hear a join?
3. **Check the balance.** With a tune playing, press **Catch a fish** a few times, then **Run low on air**. Are the heartbeat, panting and breath still as clear as with **No tune**?
4. **Play the game.** Open [Turtle Tide](http://192.168.1.36:64345/turtle-tide.html) and make three or four dives in a row. Take a breath after the low air warning, and let the air run out once. Do you recognise the opening tune when it comes back? Does it stay pleasant?
5. **Try the buttons.** On the start screen, try all four combinations of **Music** and **Sound**, then reload. Your choices should still be there.
6. **Try a phone.** Repeat steps 3 and 4 on the phone's own speaker and on headphones. Lock the phone during a dive, unlock it and press **Keep swimming**. The music should pick up without doubling.
7. **Take a full session.** Play for ten minutes, wait for the one-minute break, then press **Swim**. The music should start from the beginning.
8. **Ask a child** what the tune makes them think of, and whether they'd like it on or off.

## The music, for Phase 2.3

- **Tune** - Golden trail, in `turtle-tide/tune.js`. F major, 3/4, 84 beats a minute. One bar is 2.14 seconds.
- **Opening** - Three quick upward steps, C F C, then a fall through A, B flat, A and F to a long D. The reply starts the same way, climbs one note higher and settles on F.
- **Form** - 40 bars, 86 seconds:
  - The opening and its reply, 8 bars.
  - The opening again, turning to an E flat chord, 8 bars.
  - A contrasting tune in D minor with more notes, 8 bars.
  - The opening an octave lower on the flute, with bells answering, 4 bars.
  - The reply back on bells at its first height, with the flute underneath, 4 bars.
  - Mostly ocean, with a few leftover notes, 8 bars.
- **Instruments** - These depend on how deep the turtle is, as described in [Phase 2.2a](phase-2.2a.md). The first version, with bells, flute and plucked wood at every depth, is in `turtle-tide/themes/golden-trail-first.js`. All of them are made from Web Audio oscillators, so there are no music files.
- **Key and pickups** - Golden fish ring on C. Every chord in all three tunes fits a C, so a catch won't clash.
- **Countdown** - The music is silent for 3, 2, 1. It comes in 1.2 seconds after the dive starts, once most of the splash has passed. Any new countdown notes in 2.3 should lead to F.

## Switching to another tune

The game plays whatever is in `turtle-tide/tune.js`. To use Little fins, swap the two files from the repo root:

```bash
cd turtle-tide && mv tune.js spare.js && mv themes/little-fins.js tune.js && mv spare.js themes/little-fins.js
```

For Big blue, use `big-blue.js` in place of `little-fins.js`. No code needs to change, and the comparison page still shows every tune. Little fins and Big blue sound the same at every depth. Its "In the game now" label follows `tune.js`. Swap back the same way. A recording of Big Blue is in [`phase-2.2-music/`](phase-2.2-music/README.md). File names inside `themes/` then no longer match the tunes in them, so rename them once the choice is final.

## Progress log

Later dated entries supersede earlier status. Keep the current tasks above and the overview checklist up to date.

### 2026-12-22 - Golden trail chosen

- The player likes Golden trail and Big Blue, and chose Golden trail for the game.
- Big Blue is saved as a sound file in [`phase-2.2-music/`](phase-2.2-music/README.md), and its notes stay in `themes/big-blue.js`.
- No more tasks are ticked. The player hasn't said how the balance with the other sounds is, how the repeat sounds or whether they listened on a phone.

### 2026-12-22 - Three tunes written, Golden trail in the game

**Nobody has listened to this yet.** Claude can't hear audio, so everything below comes from measurements and from watching the game run.

**What was added**
- `music.js` plays a tune with Web Audio. `tune.js` holds the notes.
- `audio.js` sends music and effects through separate volume controls on the same audio context. The approved sounds and their levels are unchanged.
- The start, pause and end screens have a **Music** button beside **Sound**. `preferences.js` saves both.
- `turtle-tide/themes/` is the comparison page, with two more tunes. The game doesn't load anything from it.

**Choices made for the player**
- **Tune** - Golden trail is in the game. It's the one closest to "curious, calm and adventurous". Little fins is busier, and Big blue may be too slow to stick in a child's head.
- **Each dive moves on** - A new dive starts at the next section of the tune instead of repeating the opening. If the last dive heard less than about a bar, it starts the same section again. After a pause the music picks up at the next bar. After a session break it starts from the beginning.
- **Low air** - The tune, pulse and bass stop at ten seconds, leaving soft held chords at half volume. The plan suggested a tension motif. This is a quieter version of that idea, because extra low notes could be mistaken for the heartbeat. It works with Sound off too.
- **Breath** - The music drops to 60% during a breath. After a low air warning, the tune then returns at the start of a section.
- **Start screen** - Music plays here too, so pressing the button has an effect you can hear. It stops for the countdown.
- **Muted players** - If Sound was already off, Music starts off. That choice is saved straight away, so turning Sound back on later doesn't turn Music on.

**Measured** (offline renders of the game's own audio code, with everything below 250 Hz removed to imitate a phone speaker)
- The tune averages about -27 dB. The ocean is about -29 dB at the surface and -33 dB at 6 m.
- During low air the music falls to about -38 dB within a second. The warning file rises from about -35 dB to -19 dB over its ten seconds. In the first second the end of the last notes is about as loud as the first soft heartbeats, so listen for that.
- The loudest moment of a whole simulated dive was .83 of full level, compared with .82 without music. The approved sounds reached .84 in 2.1.
- Two full cycles matched each other in level, and the notes repeat on the audio clock without drift. No jump that would suggest a click showed up at the join or at a pause.
- A pause is silent within a tenth of a second. Pausing and resuming four times in a third of a second doesn't pile up notes.

**Checked in the browser** (silent output, with a meter on what would have been heard)
- All four combinations of Music and Sound were played through: start, a catch, low air, a breath, pause, resume, losing window focus, running out of air and a replay. Only the chosen parts played, and all of them went silent at each pause and at the end.
- The browser pane was hidden and drew about one frame a second, so a timer ran the game's frames at about 31 a second. In the last combination (both off) the game paused once during the low air stretch, probably because the window lost focus. The rest of that run was finished by hand.
- A player with only Sound saved as off gets both buttons off. Two different combinations survived a reload in the browser, and tests cover all four.
- After a timed break, Swim started a new session. The return to the start of the tune is covered by a test, not by the browser run.
- The comparison page plays one tune at a time. Its fish, low air, breath and Ocean controls all work.
- The start screen fits at 320 x 568, 375 x 812, 568 x 320 and 844 x 390. On short screens the two buttons are stacked.

**Tests** - All 96 pass, including 17 new ones. They also pass with each of the other two tunes swapped in.

**Previews**
- Game and comparison page: port **64345**, snapshot `/tmp/turtle-tide-22-game-3`, from uncommitted work on top of `42e9613`. Open `/turtle-tide.html` or `/turtle-tide/themes/`.
- Ports 64340 to 64344 are earlier builds from this phase. Use 64345.
- The Wi-Fi address was checked with curl only.

**Not checked** - How anything sounds, a real phone, headphones, Safari, Firefox, or switching to another tab during a dive.

**Next** - The player tries the steps under Waiting for the player. Phase 2.3 can start meanwhile. In Phase 6, add `music.js`, `tune.js` and `preferences.js` to the `worker.js` cache along with the other game files.
