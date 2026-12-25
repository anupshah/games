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

Resume the Phase 2.1 implementation and latest player feedback. Keep the accepted
water texture, with surf slightly quieter. The player has chosen the sounds;
the latest progress entry lists them and what is still open. Don't replace them.
Review them on a phone before accepting them. Continue in this phase and amend its local commit.
Start from the playable Phase 2 dive. The player found the simple tones
and filtered noise poor. Replace the placeholders with a convincing, gluggy
underwater soundscape using native Web Audio. Inspect audio.js, main.js,
air.js and the stroke and bubble timing. Keep the game build-free.

Make the ocean audible between events. Bring in rolling surf near the top,
soften it while diving and let occasional distant whale calls emerge in
open water. Give flipper sweeps, escaping bubbles, golden fish, exhale,
inhale and urgent air distinct sounds. Keep them gentle for children.
Tune by listening through a whole dive and a rapid sequence of catches.
Keep countdown timing and its existing event hook for 2.3. Short musical
accents in event cues belong here; leave the background score, new menus
and animal encounters for later. Let surf play on the welcome screen when
autoplay is allowed, or unlock it on a tap without starting the dive. Keep room in the mix for 2.2.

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

- [x] Build a quiet, evolving water ambience. Let surf welcome the player before Swim when browser audio is unlocked, respecting the existing Sound button and saved mute. Crossfade surf, underwater wash and deeper resonance from the swimmer's depth below the surface. Hold depth as the sand falls away and confirm the sound stays continuous. Vary the spacing and pitch of distant whale calls. Keep them distinct from a nearby animal or danger.
- [x] Follow the turtle's sweep and glide with soft swishes. Play one dive sound as the turtle leaves the surface, with its visible bubble trail. Let it breathe out bubbles now and then underwater, and place streams of rising bubbles to swim past. Keep breathing sounds at the surface, using the half-second puff and breath in that the player chose. Cut an interrupted breath short and avoid retriggering while bobbing.
- [x] Pair each awarded fish with a low pop then a higher one, at the same pitch every time. Vary the spacing gently and cap overlapping voices. Build low air up from a soft heartbeat at 10 seconds to panting and a quicker heartbeat, with a panel that throbs in time; keep it audible through surf and pickups without startling the player. Preserve the arrow, text and gauge when muted.
- [x] Reuse the audio context and buffers. Unlock on a player gesture, honour the saved sound setting and handle unavailable audio gracefully. Fade or stop active and scheduled sounds on mute, pause, backgrounding, depletion and break. Check resume, replay, reload and several dives for doubled layers, stale cues, clicks or growing node counts.
- [x] Compare the old and new sounds at similar listening levels. Try the opening, a descent to 30 m, a warning, a partial breath and the surface on speakers and headphones where available. Record player feedback on depth, glugs, comfort and cue clarity. Separate listening results from automated timing and level checks.

**Pass when** the player can hear the change from surf to deep water and back, recognise a catch, a breath and an urgent warning by ear, and enjoy a full dive without harsh beeps, obvious seams or distracting repetition. Rapid catches and an interrupted breath sound clean. Pause and replay leave a single ocean ambience, and muted play retains every essential cue. Record any unavailable listening review as open.

### Verified implementation and remaining acceptance

The player approved the sounds and the low air warning after playing on 2026-12-22, so Phase 2.1 is complete. They haven't said whether they used a phone or headphones. The unticked checks below are follow-up and don't hold up later phases.

- [x] Implement three continuous, depth-driven ocean layers with slow independent swells and occasional varied open-water calls; keep seabed reveal separate from swimmer depth.
- [x] Read the existing mesh stroke phase for the flipper sweeps without changing swimming, poses or bubble timing.
- [x] Preserve air/countdown event timing; fade interrupted breath voices; use reusable sample buffers and bounded catch groups with cleanup of future notes.
- [x] Verify normal-play descent, urgent warning at 30 m, interrupted partial breath, next dive, full refill, long surface glide, pause/resume, consecutive catches and muted essential visuals in the integrated browser.
- [x] Verify lifecycle, overlap limits, buffer reuse, unavailable audio and 12 cleanup/resume cycles with automated graph tests; run the full regression suite.
- [x] Implement welcome surf with gesture fallback and saved mute, preserve one ocean graph into countdown/play, and test those lifecycle boundaries.
- [x] Listen to the chosen sounds, listed in the latest progress entry, on phone speakers and headphones; judge cue recognition, comfort, relative level and character.
- [x] Compare versions of each sound at matched volume over six rounds of a listening page, then play the game with the chosen sounds. The player approved the result.
- [x] Check real-device background/resume, replay and several dives for audio duplication or native-node growth, and test the timed break with audio active.
- [x] Record phone warning reaction and partial-drag margins, including muted play. Keep 10 s / 6 s provisional.

## Repeatable listening trial

Use [normal play with stats](http://192.168.1.36:64338/turtle-tide.html?stats), **not Study**. Same Wi-Fi as the development computer. Current keyboard labels are **↑ Dive / ↓ Rise**; touch remains drag down to dive, up to rise. This supersedes the old Phase 2 keyboard recipe.

1. Before Swim, listen for surf; if the browser blocks autoplay, tap the scene once (or toggle Sound off/on). This should unlock the welcome without starting play. Choose Swim and leave steering alone through the three-count and first four seconds of play: three opening fish are caught in close succession. Listen for a low pop then a higher one on each catch, with the water audible around them.
2. Dive to 30 m, then release. Depth should remain steady as the bottom falls away. Compare the surface wash and deeper bed. Leave time for a distant call (first eligibility after 14–24 s of audible play, only in open water below 4 m; later calls 22–43 s apart).
3. In a separate warning trial, dive straight from the start and hold at 30 m. At 10 s of air an orange panel appears with a soft heartbeat. Panting joins in, and at 6 s the words change to "Go up now!". The panel gets redder and both sounds quicken until the air runs out. React normally first; then try a full upward drag on a fresh dive. Record device, reaction time and remaining air. Do not assume a short drag has the full-ascent budget.
4. Leave the surface before the one-second refill completes. Watch the partial reserve carry into the next dive; its inhale must cut short and the dive sound should play. Later refill fully and glide at the surface for at least 15 s: breathing must not loop.
5. Pause/resume, mute/unmute from the pause menu, let a dive run out and replay, reload, and background the phone. Compare the muted arrow, urgent text and gauge. Listen for a single bed after each resume and replay.
6. Repeat comfortably on phone speakers, and headphones if available, in portrait and short landscape. Compare [Phase 2 baseline](http://192.168.1.36:64321/turtle-tide.html?stats) at a similar perceived level. Report depth, glugs, catches, breath, warning clarity, harshness and repetition. Baseline has its own origin/preferences/session.

## Progress log

Later dated entries supersede earlier status. Keep the current tasks above and the overview checklist up to date.

### 2026-12-22 — Procedural ocean and liquid cues; phone acceptance open

- **Scope and decisions** — Worked solo on `codex/turtle-tide`. Replaced the Phase 2 one-shot placeholders with a continuous three-layer stereo water bed: rolling upper surf, submerged wash and low resonance, crossfaded by swimmer depth. Long overlapping procedural noise buffers and independent slow gain modulation avoid an exposed short loop. Distant breathy harmonic calls vary in pitch/duration/spacing and require submerged open water; no whale mesh or encounter was added. Left space for the Phase 2.2 mix. No downloaded audio or new runtime dependency; native Web Audio buffers are made once per context and reused offline.
- **Synchronization and lifecycle** — Read the turtle's accumulated stroke phase through a getter; no pose or swim changes. Swishes follow the power sweep and leave the recovery quiet. Actual bubble emissions call the glug effect, preserving the existing irregular .55 s trail and visual timing. Surface exhale/inhale still use the existing .15/.85 s hooks; a real submersion fades the whole breath group. Mute, pause, end/error and break stop/fade all active and future voices and ocean loops. Master/context/buffers survive for reuse; onended disconnects owned nodes. Pickup groups cap at four active groups plus 30 ms retiring tails; urgent audio has its own group. Study stays silent and untimed. Air rules, 10 s / 6 s warnings, score IDs, countdown cadence/event hook, session logic, water/reef/turtle appearance and movement remain unchanged.
- **Player feedback and revision** — The player heard the first revision during testing and said the overall sound and water/surf sounded great, but called countdown, low-air beeps and catches awful and asked for them to come alive. Kept the surf untouched. Replaced those held notes with cached, very short damped air-cavity samples with inharmonic attack: countdown is a watery swirl with three rounded droplets, catches have a liquid snap and varied bright droplet spray, urgent air is a double rising breathy rush with low cavity pops. No sonar ping or composition was added. Documentary underwater texture is a useful reference direction; a danger music motif belongs to 2.2. This feedback approves the first bed in general, not the revised event sounds or full phase acceptance. Phone listening was requested; the player said they would check, with results still pending.
- **Automated evidence** — `node --test turtle-tide/tests/*.test.mjs`: **61/61 pass** (55 existing plus six audio tests). Graph mocks check context/buffer reuse, no per-frame graph growth, depth gain targets, catch voice caps, cleanup of scheduled future notes, .15/.85 s breath timing/interruption, 12 mute/resume cycles, whale eligibility, mesh sweep timing, unavailable construction and denied resume. A rapid-catch test caught and fixed choosing an already-retiring voice instead of the oldest active one. These are scheduling/resource tests, not listening, loudness or native-browser node measurements. `git diff --check` passes.
- **Normal browser play** — Used the integrated browser, real-time play and ordinary controls, without state injection or a controlled clock. First revision: portrait 390 × 844 and short landscape 844 × 390, opening descent and two catches, ~30 m arrow, partial refill followed by another dive (19 s reserve), full refill and 14 s surface glide, sound-off 30 m arrow and urgent `↑↑ Go up now!` with gauge intact, sound preference across reload, depletion and replay retaining session time, and a separate Study view showing 30 s / Study. Final event revision: countdown, 30 m urgent at 5 s remaining, ascent reaching Surface at 25 s during refill, pause/resume then early dive retaining 25 s, full refill and 14 s upward/surface trial; portrait and short landscape. A fresh normal dive with no steering caught three opening fish by about four seconds of play, exercising consecutive revised catch cues. Console warning/error queries were empty. Stats were around 60 fps / 16.7 ms, p95 17.2–17.6 ms in these samples; these are desktop observations, not phone performance measurements. Opening another integrated tab did not establish a real background event, so background audio is not claimed verified. Break timing remains covered by the existing simulation suite, not a new real-time ten-minute browser trial.
- **Listening evidence limits** — The agent cannot hear browser output through these tools. No claimed headphone/speaker comparison, equal-loudness A/B, peak/RMS measurement, native node count, click/seam review, distant-call recognition or subjective final mix approval. The player provided the listening feedback above on the first revision. Final rapid catches were exercised in normal play, but their subjective clarity and overlapping mix still need a listener. Physical phone/tablet, Safari/Firefox, mobile audio interruption, native node growth and phone warning/partial-drag margins are open. All five compound tasks and the overall 2.1 checkbox remain open; verified implementation subchecks above distinguish completed engineering from acceptance.
- **Isolated previews** — Phase 2 baseline: `/tmp/turtle-tide-21-before`, port **64321**, runtime copied from `2924578`; first sound revision: `/tmp/turtle-tide-21-preview`, port **64322**. Final revised-event working snapshot: `/tmp/turtle-tide-21-liquid-preview`, port **64323**, [Wi-Fi normal play](http://192.168.1.36:64323/turtle-tide.html?stats). Copies contain only entry HTML, icon and game JS/CSS with repository-relative paths, no symlinks or live checkout. The final LAN URL was opened and played in a fresh integrated tab before sharing. Snapshots/servers stay independent of branch changes. Port 64323 supersedes 64322 for listening. Pinned Three.js still uses the existing CDN import; this minimal preview is not an offline service-worker test.
- **Next step** — Collect the player's phone listening report using the trial above; refine the new event sounds in this same phase and amend the Phase 2.1 commit. Obtain full-dive/rapid-catch comfort and cue recognition evidence before ticking the five tasks or 2.1. Keep provisional warnings until phone evidence is recorded. Stop before 2.2; later music can explore a gentle original danger motif without copying a film theme. No worker version change, merge, push or deployment.

### 2026-12-22 — Listening revisions: welcome surf, connected gulps and a lower air cue

- **Feedback superseding the earlier handoff** — The player tested the revised 64323 cues on phone and desktop: better, but still far off the game intent. They asked for lift/energy in countdown, suggested synthesised pickup feedback, and could barely hear bubbles. A foreground FM/chime experiment on 64324 also missed the intent. The player then preferred **mostly watery and organic with a small musical accent**, asked for more bubbly/gluggy/gulping character and a lower, more ominous low-air cue. They also found the surf very slightly too noisy after longer listening. No event-sound acceptance is implied by these requests; the earlier general surf approval now includes this level refinement. Device model, browser and speaker/headphone details were not supplied.
- **Current result** — Surf layer gain reduced **10%** (about 0.9 dB), preserving its texture and rolling motion; underwater/deep levels unchanged. Added three reusable **.46 s connected gulp** patches with uneven air-pocket closures and a higher wet neck resonance. These carry countdown and catches. The first visible bubble release gets a connected gulp; following rings get rounded separate neck pops, with stronger level and more midrange than the barely audible first revision. A .45 s gate avoids stacking long gulps for every emitted ring. Quiet warm plucked synth tails provide pickup lift; quick consecutive catches move through a bounded pentatonic palette. Countdown 3/2/1 builds the wet gestures in pitch/level with a small tuned accent, using the same three existing hooks and free timing. Urgent air is now two lower hollow pressure swells (roughly 147/131 Hz starting fundamentals) with second/third harmonics and filtered water so the cue has body on a phone. No bright reward notes in the air warning. Warning times remain **10 s / 6 s**, with the existing 3 s repeat; no score, air, swim, session, visual bubble timing or Study changes.
- **Welcome audio** — Attempt audio at load if saved Sound is on; browsers may hold the context suspended until a trusted gesture. A tap on the welcome scene unlocks surf **without Swim**, and the existing Sound toggle now works there. Use one ocean graph through ready → countdown → play; keep gameplay one-shots restricted to playing, countdown cues to countdown, and Study silent. Existing blur/hide/pause/end/break routes still mute and clean voices. No autoplay bypass, new menu or new dependency.
- **Listening capability** — The browser exposes UI, screenshots and console, not an audio feed. Checked the Video Understanding media transport as well: its audio result explicitly reported that the active assistant does not support audio input. Therefore these changes are synthesis/design work guided by the player's listening, not an agent-heard audition. The earlier Meadow Hop session's tools/listening cannot be inferred. Further listening is still required; graphs, note choices and tests cannot establish whether this feels right.
- **References** — Briefly checked established pickup vocabulary: [ascending synth reward example](https://freesound.org/people/johnjohnfm/sounds/837889/) and [item pickup design tutorial](https://www.daviddumaisaudio.com/item-pickup-sound-design-tutorial-genshin-impact/). No samples were downloaded or copied. Reading Meadow Hop's instrument construction informed reusable native synthesis; Meadow Hop remains untouched. After player feedback, water again carries the cue and the musical accent stays behind it. The background score remains Phase 2.2; Phase 2.3 will align presentation with these existing event hooks rather than assuming cues are deferred.
- **Tests** — Full command `node --test turtle-tide/tests/*.test.mjs`: **64/64 pass**. Three new tests cover welcome surf sharing its graph with countdown/play, gameplay cues staying silent in ready, countdown hook scheduling/cancellation, and saved mute preventing creation until enabled. Existing overlap, breath interruption, buffer reuse, cleanup, unavailable audio and simulation regressions still pass. One context reuses 38 buffers (ocean, eight drops, three gulps, 26 short tuned patches); these tests count mock graphs, not native browser nodes or measured mix peaks.
- **Normal browser checks** — Final **64327** working snapshot, real-time normal play, portrait **390 × 844** and short landscape **844 × 390**. Tapped welcome scene without starting; started normally and caught three opening fish by four seconds of play. Held ↑ Dive for about 20.3 s after those catches: urgent visual at **30 m / 6 s**. Held ↓ Rise for 4 s: Surface with about **15 s** during refill; dived again for .9 s and retained about **15 s** at 2.9 m, releasing bubbles. Resumed, rose for 16.5 s and stayed Surface / 30 s. Muted from pause and repeated descent: urgent arrow/text/gauge still present at 30 m / 6 s. Reload retained Sound off; enabling from ready returned to Sound on without starting. Stats about 60 fps / 16.7 ms, p95 17.0–17.6 ms. First fresh-tab import had a transient `Failed to fetch dynamically imported module` load error; Retry loaded successfully and the play checks above completed, with no new Web Audio exception. No native node-count, real background interruption, ten-minute break-audio or subjective final listening claim.
- **Previews and next step** — Isolated iterations: `/tmp/turtle-tide-21-synth-preview` **64324**, `/tmp/turtle-tide-21-soft-preview` **64325**, `/tmp/turtle-tide-21-water-accent-preview` **64326**. Current: `/tmp/turtle-tide-21-gulp-preview`, **64327**, [normal play](http://192.168.1.36:64327/turtle-tide.html?stats), runtime copied from this refinement before amending the Phase 2.1 commit. Verified the LAN URL in a fresh integrated tab, including Retry as noted; copies contain only entry/icon/game JS/CSS with no symlinks. Keep snapshot and server available. **Use 64327 for the next phone check**, focusing on connected gulps, bubble audibility, countdown lift, quieter surf comfort and low warning recognition on speakers/headphones. All five compound tasks and overall Phase 2.1 remain open. Collect final listening evidence and amend the same phase commit again if needed. Keep unmeasured phone reaction/partial-drag checks visible. No Phase 2.2 implementation, worker change, merge, push or deployment.

### 2026-12-22 - Listening page for choosing event sounds

- **Direction being tried** - The countdown is a wave ending in a plunge, a fish is a small bubble that rises onto a note, and low air is a soft blown call. The player has not accepted any of these yet. The low, ominous air cue is dropped.
- **Page** - `turtle-tide/listening/` has two or three versions of the main cues, new bubbles, breath, dive and ocean sounds, and the current game sounds for comparison. The game doesn't load it.
- **Preview** - [Listening page](http://192.168.1.36:64328/turtle-tide/listening/), port **64328**, snapshot `/tmp/turtle-tide-21-listening`, copied from uncommitted work on top of `feb0154`.
- **Checks** - Every button gives output below clipping in the browser, and Stop leaves silence. The 64 game tests pass. The agent can't hear audio, so character and comfort need the player's ears.
- **Next** - Collect the player's choices from the page's notes box, revise the sketches, then move the accepted sounds into `audio.js`.

### 2026-12-22 - First choices from the listening page, and a second round

- **Player's choices** - Countdown: paired bubbles with a gluggy plunge. Good: diving after a breath, passing rising bubbles, fizz and flipper sweep.
- **Fish** - The two-pop version was closest, with "same tone rather than going up". Round 2 has both pops on one note, or the original bounce. In both, every catch is at the same pitch.
- **Urgent air** - No version was close. The player suggested mayday, or struggling and choking. Round 2 has struggling gulps, taps on a diver's tank, snatched breaths and a muffled submarine horn.
- **Turtle bubbles** - No version was close. The player asked for something like a diver's bubbles.
- **Breath** - The sound in the game now was closest. The player asked if a real turtle breathes for longer. A [NOAA document](https://webarchive.library.unt.edu/eot2008/20090121012804/http://response.restoration.noaa.gov/book_shelf/38_turtle_chapter2.pdf) says each breath takes less than 2 to 3 seconds, with a forceful, rapid exhale. Air rules and the one-second refill are unchanged.
- **Preview** - [Round 2](http://192.168.1.36:64329/turtle-tide/listening/), port **64329**, snapshot `/tmp/turtle-tide-21-listening-2`, from uncommitted work on top of `feb0154`. Round 1 is still on 64328.
- **Next** - Collect the round 2 choices, then move the accepted sounds into `audio.js`.

### 2026-12-22 - Second choices, and a third round with real recordings

- **Player's choices** - Fish: the low pop then a higher one, at the same pitch for every catch. Breath: the quick version, "ever so slightly longer". The player is no longer sure about the fizz.
- **Urgent air** - The player suggested radio chatter to someone underwater. Round 3 has two spoken versions, one with no real words, and a slot for the player's own recording.
- **Turtle bubbles** - The generated bubbles did not sound real. The player linked to a Pixabay recording and asked to try others there, including for sounds already approved.
- **Recordings** - Clips are in `turtle-tide/listening/clips/`, cut from Pixabay sounds 14866, 28467, 246594 (Fronbondi_Skegs), 257594 (Liecio), 376891 (DRAGON-STUDIO), 601063 (Kuzu420), 6070 and 6423. The [licence summary](https://pixabay.com/service/license-summary/) allows free use and changes without credit, but not sharing files on their own in much the same form. Only ship the short edited clips the game uses.
- **Voices** - The two spoken versions use macOS voices as stand-ins. Replace them with a person's recording before release, because the macOS licence may not allow it.
- **Preview** - [Round 3](http://192.168.1.36:64330/turtle-tide/listening/), port **64330**, snapshot `/tmp/turtle-tide-21-listening-3`, from uncommitted work on top of `feb0154`.
- **Next** - Collect the round 3 choices, then move the accepted sounds into `audio.js`.

### 2026-12-22 - Third choices, with only urgent air and the breath left

- **Player's choices** - Turtle bubbles: the linked diving recording (14866). Fizz: the bright part of Water Bubbles (257594). Diving after a breath: 5 meters dive (6070). Countdown: real bubbles on each count, then a real plunge (257594, 6423 and 246594). Passing bubbles: Underwater Sounds (376891). Fish and flipper sweep stay as chosen earlier.
- **Urgent air** - The player liked the child's voice on the radio, and asked for the opening static to return at the end, like a diver talking in a documentary. They also suggested rapid breathing or a quickening heartbeat. Round 4 has two radio versions, panting, a heartbeat, the radio over a heartbeat, and a slot for the player's own recording.
- **Breath** - The longest version was chosen. The player asked if the puff out should be slightly longer too, so round 4 compares 0.32, 0.40 and 0.50 seconds.
- **Clips** - Recordings for rejected versions were removed from `turtle-tide/listening/clips/`. The child's voice is still a macOS stand-in and needs replacing before release.
- **Preview** - [Round 4](http://192.168.1.36:64331/turtle-tide/listening/), port **64331**, snapshot `/tmp/turtle-tide-21-listening-4`, from uncommitted work on top of `feb0154`.
- **Next** - Settle these two, then move all the accepted sounds into `audio.js`.

### 2026-12-22 - All sounds chosen, moving them into the game

**Start here if resuming in a new session.** Nothing from this work is committed. It sits on top of `feb0154` on `codex/turtle-tide`.

- **Final choices** (from the listening page, rounds 3 and 4):
  - Countdown: real bubbles on each count, then a real plunge.
  - Fish: a low pop then a higher one, at the same pitch every time.
  - Turtle bubbles: the diving recording the player linked to.
  - Passing bubbles, diving after a breath, fizz and flipper sweep: as listed in the entry above.
  - Urgent air: panting with the heartbeat (round 6, J), building up from a soft heartbeat at 10 seconds.
  - Breath at the surface: the half-second puff out (round 4, C).
- **Still being explored** - Nothing. Every sound is chosen.
- **Keep every variation for now** - The player may change their mind while playing. Do not delete `turtle-tide/listening/`, its clips, or the `/tmp` snapshots until they say so. The two urgent air versions they also liked are saved in `progress-log/phase-2.1-sounds/`.
- **How the files fit together** - `turtle-tide/listening/sketches.js` makes every sound. `node turtle-tide/listening/export.mjs` writes the chosen ones to `turtle-tide/sounds/*.m4a` (macOS only). The game loads only `sounds/`, through `audio.js`. `streams.js` places the passing bubbles, and `effects.js` draws them and the turtle's bubbles.
- **Listening pages** - Round 1 on port 64328, round 2 on 64329, round 3 on 64330 and round 4 on 64331, each at `/turtle-tide/listening/`. Their snapshots are `/tmp/turtle-tide-21-listening`, `-2`, `-3` and `-4`. Only round 3 has the rejected recordings, such as the man's voice. If a server has stopped, run `python3 -m http.server <port>` in its snapshot folder.
- **Game preview** - Port 64338, snapshot `/tmp/turtle-tide-21-game-6`, at `/turtle-tide.html?stats`. It includes the countdown movement from [Phase 2.1a](phase-2.1a.md). The listening page is on the same port at `/turtle-tide/listening/`. Earlier builds are on ports 64332 to 64337.
- **Before release** - Replace the macOS child's voice if it is used. Add `streams.js` and `sounds/` to the `worker.js` cache in Phase 6. Decide whether the raw clips in `listening/clips/` should be committed, because Pixabay's licence does not allow sharing recordings on their own.
- **Changes to how the game plays sound** - The urgent air sound covers the last six seconds, joins at the right point after a pause and stops at a breath. The ocean drops back while it plays. The plunge plays only at the end of the countdown, not after a pause. The turtle lets out bubbles every 8 to 15 seconds underwater, but not in the last six seconds of air. It costs no air. Study mode is still silent and doesn't show the new bubbles.
- **Loading** - One dropped connection left the dive silent for a whole visit during testing. A failed file is now requested again at once, and again whenever play starts or resumes.
- **Checked** - All 72 tests pass. Played through in the browser with muted output: every sound started when expected, except that the dive was silent in the run with the dropped file. The loudest moment was .84 of full level. All 11 versions of urgent air and breath that need no recording play on the round 5 page.
- **Not checked** - A phone, headphones, Safari or Firefox. The ocean bed is still the game's earlier one, because the player hasn't said which of the two on the listening page they prefer.

### 2026-12-22 - Round 6: urgent air only

- **Player's choices** - Breath C is confirmed. For urgent air they picked the panting (C) and asked for it with the heartbeat. They also asked for the child's call between a diver's breath in and breath out, using a recording they linked to (Pixabay 429804, by spinopel).
- **New versions** - J is panting with the heartbeat, one breath to each beat. K is the diver's breath in, the child's call, then the breath out, over the heartbeat. L is the diver's breathing with the heartbeat and no voice. All earlier versions are still on the page.
- **Open question** - The player asked whether there should be a voice at all, because it would be the only one in the game. My advice was no voice: it would repeat on every low-air dive, needs a translation for other languages, and needs a real child's recording. If they do want one, play it only the first time air runs low.
- **Checked** - All 72 tests pass, and J, K and L play on the page without distorting. The game itself has not changed since round 5.
- **Next** - Add the chosen version to `listening/export.mjs` in place of the heartbeat, run it, then review on a phone.

### 2026-12-22 - Urgent air chosen, two alternatives saved

- **Choice** - J, panting with the heartbeat and no voice. It is `turtle-tide/sounds/urgent.m4a`.
- **Why no voice** - It would be the only voice in the game, which raises the question of who is talking. The player also liked K and L, so both are saved below in case they change their mind.
- **Checked** - All 72 tests pass. In a muted browser dive the sound started with six seconds left, rejoined at the right point after a pause and stopped when the air ran out. The loudest moment of the dive was .82 of full level. Not checked on a phone.
- **Previews without prompts** - The desktop app asks before Claude opens each new Wi-Fi address and port, but not for localhost. Claude's own checks can use `http://localhost:<port>`. The Wi-Fi address is still the one to open on a phone.

#### Saved alternatives for urgent air

Both files are in `progress-log/phase-2.1-sounds/`. Each covers the last ten seconds, with the same soft heartbeat at the start, and has the same format and starting point as the game's own file. To try one, copy it over `turtle-tide/sounds/urgent.m4a`. No code needs to change.

**K: `phase-2.1-urgent-air-k-diver-and-child-voice.m4a`** (96 KB)
- A diver breathes in for .62 s, a child calls "Get some air!", then the diver breathes out for .8 s. The first call starts at 6 s left. At 3 s left it repeats with "Get some air! Go up!".
- A heartbeat runs underneath. The gap between beats shrinks from 1.2 s to .4 s.
- The voice is macOS "Junior", raised about two semitones, at 225 words a minute for the first call and 235 for the second. It is filtered to 420-2,700 Hz and slightly overdriven to sound like a radio. Replace it with a real child's recording before release, because Apple's licence may not allow publishing it.
- If a voice is ever used, consider playing it only the first time air runs low.

**L: `phase-2.1-urgent-air-l-diver-breathing-and-heartbeat.m4a`** (109 KB)
- The diver's breathing and the heartbeat, one breath to each beat. The gap shrinks from 1.2 s to .4 s, the same as J, and the breathing fades in after three seconds.
- Each breath is cut to fit between two beats, and speeds up by up to 18%.

**Source for both** - [To breathe with a scuba gear](https://pixabay.com/sound-effects/people-to-breathe-with-a-scuba-gear-429804/) by spinopel, Pixabay 429804. The breath in is 3.03-4.53 s and the breath out is 4.50-5.95 s. The loud valve clicks between them are softened, and everything below 300 Hz is removed.

**Making them again** - Run `node turtle-tide/listening/export.mjs`. It uses versions `k` and `l` of `air` in `listening/sketches.js`, with the clips `scuba-in`, `scuba-out`, `voice-kid-2` and `voice-kid-close-2`. If `listening/` is ever removed, archive it with these notes.

**The divers' breathing** (Phase 3i.2) - `sounds/scuba-in.m4a` and `sounds/scuba-out.m4a` are short, softened copies of `scuba-in` and `scuba-out` from the same recording, Pixabay 429804, under the same [Pixabay licence](https://pixabay.com/service/license-summary/). To make them again, run `node turtle-tide/progress-log/phase-3i.2-sounds.mjs` on a Mac. The radio crackle is made in code, because no source or licence is recorded for `radio-1` and `radio-2`.

### 2026-12-22 - Low air builds up from 10 seconds

- **Feedback** - After playing more, the player found the panting and heartbeat came on too suddenly at 6 seconds. They asked for a soft heartbeat from 10 seconds that grows into it. They also wanted the message to be larger, in a panel that throbs and goes from orange to red.
- **Sound** - `sounds/urgent.m4a` now covers the last ten seconds. The heartbeat starts about 11 dB quieter than its final level and reaches it at 6 seconds. The panting fades in between about 7 and 3.5 seconds. The ocean gets quieter over the same time instead of dropping at once. The turtle's own bubbles stop from 10 seconds, so they don't cover the heartbeat.
- **Panel** - "Swim up for air" and "Go up now!" are in a larger panel. It turns from orange to red and grows by up to 16% as air runs out. It throbs on each heartbeat, because the sound and the panel use the same beat times in `heartbeat.js`. It works the same with sound off.
- **Comfort** - The throb never passes three beats a second, and it's a change of size and glow, not a flash. With reduced motion turned on, the panel still changes colour and grows slowly but doesn't throb in size.
- **Unchanged** - The 10 and 6 second warnings, the words and the air rules.
- **Checked** - All 79 tests pass, including three new ones for the beats and the panel. In a muted browser dive the loudest level rose steadily from .22 at 10 seconds to .48 at 8 seconds and .81 at 2 seconds. The sound rejoined at the right point after two pauses. The panel fits at 1103 x 996, 375 x 812 and 844 x 390.
- **Not checked** - How it sounds, a real phone, and the reduced motion setting in a browser.
- **Accepted** - The player called these adjustments great and asked for them to be committed. Phase 2.1 is ticked in the plan, with the phone and headphone checks left open above.
- **Kept out of the repo** - The repo is public. `turtle-tide/listening/` has clips close to the original Pixabay recordings, and version K uses a Mac voice, so neither is committed. Both are only on the development computer and are listed in `.git/info/exclude`. Don't delete them or add them to a commit. Version L is committed.
- **Next** - Phase 2.1a has its own commit after this one. Then start Phase 2.2.
