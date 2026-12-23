# Phase 3g.2. Review and tidy the code so far

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Goal** - Find real bugs and needless repetition in everything built so far, before the later phases add more on top. The game plays exactly as before, apart from bugs that are fixed.

The player asked for this on 2026-12-23. It was first meant for the end, but smaller reviews along the way are easier to fix. This one catches up on everything up to Phase 3h, and 3f.3 if it is finished first. The reef went first on 2026-12-23, to use what was left of a usage limit while the review waited for the reset.

Two sessions, one after the other. Start them only after a usage reset, because the reviews start other agents, which could be cut off partway.

1. **Bugs: Opus 5.6 · high.** Run `/code-review high` on what this branch adds under `turtle-tide` compared with `main`. Fix the findings that are real and matter.
2. **Repetition: Opus 5.6 · medium.** Run `/simplify` on the same files, once the first is checked and committed.

**What to share, and what to leave alone** - The player's rule is to balance reuse against tying unrelated things together.

- Share code or CSS when the things really are the same, and would have to change together. The pills in the bar at the top are an example.
- Leave two things apart when they only look alike today. A jellyfish and a fish can each have their own movement code.
- Prefer a few clear repeated lines to one shared function with many options.
- In `style.css`, nest selectors where it cuts repetition, as parts of the file already do. This is minor. The player doesn't expect cascade layers to help much in a game with one stylesheet, so don't add them.

**Limits**

- Keep every approved feature, value and sound as it is.
- Act on the main findings. List the rest with a reason for leaving them.
- Leave moving files into folders to [Phase 5b](phase-5b.md).
- Don't post anything to GitHub.

**Work in small parts** - The player asked for this on 2026-12-23, so that a usage limit can't lose the review or make it look finished when it isn't.

- Split the files into small groups that belong together, and list the groups in the table below before starting. Review one group at a time. Finish with how the groups work together, because some bugs only show up between files.
- After each group, save its findings in this file before starting the next.
- Check that every subagent really finished: it has a final report that names the files it read. Run again any that stopped at a limit or an error.
- An empty result isn't a pass. A group with no findings only counts once its report says what was read and checked. Otherwise, run it again.
- A session that takes over from one that was cut off reads the table, and carries on from the first group that isn't finished.

| Group and files | Bugs: agents finished | Findings saved | Repetition: agents finished | Findings saved |
| --- | --- | --- | --- | --- |
| 1. Controls and saved things: `steering`, `sensor`, `motion`, `phone`, `screen`, `preferences`, `session`, `state`, `dives` | 1 of 1, all 9 files read | yes | 4 of 4, all 9 files read | yes |
| 2. Swimming, fish and races: `swim`, `air`, `energy`, `effort`, `fish`, `catching`, `race`, `streams` | 1 of 1, all 8 files read | yes | 4 of 4, all 8 files read | yes |
| 3. Sound and music: `audio`, `music`, `race-music`, `danger-music`, `heartbeat`, `instruments`, `tune` | 1 of 1, all 7 files read | yes | 4 of 4, all 7 files read | yes |
| 4. Animals and danger: `encounters`, `creatures`, `wildlife`, `jellyfish`, `danger`, `nudge`, `sculpt` | 1 of 1, all 7 files read | yes | 4 of 4, all 7 files read | yes |
| 5. The reef: `reef`, `coral-bank`, `coral-reef`, `coral-forms`, `reef-places`, `outcrops`, `banks`, `gardens`, `sand`, `areas` | 1 of 1, all 10 files read | yes | 4 of 4, all 10 files read | yes |
| 6. The turtle, water and effects: `turtle`, `beak`, `water`, `effects`, `streaks`, `rainbow` | 1 of 1, all 6 files read | yes | 4 of 4, all 6 files read | yes |
| 7. Words and the page: `turtle-tide.html`, `style.css`, `hud`, `guide`, `hints`, `message`, `reading`, `sign`, `speech`, `arrow` | 1 of 1, all 10 files read | yes | 4 of 4, all 10 files read | yes |
| 8. How they work together: `main` and `state`, with what it calls in the other groups | 1 of 1, main.js, state.js and 14 more read | yes | 4 of 4, both files read | yes |

**Later reviews** - A quick one after each big phase, covering only what's new since the last review. The steps are in [the rules for the run](review-after-3d.md#rules-for-the-run).

## Phase 3g.2 tasks

- [x] List the groups of files in the table, and fill it in as each one is finished.
- [x] Review for bugs, fix the ones that matter, and add a test for each where it makes sense.
- [x] Review for repetition, and tidy what the rule above says to share.
- [x] Record what was found, fixed and left, with reasons.
- [x] Run all the tests, and play a dive, a race, a breath, pause and replay.

**Pass when** the tests pass, the game plays as before, and every finding is fixed or has a reason for being left.

## Progress log

### 2026-12-23 · Bugs, one group at a time

`/code-review` at high starts one reviewer for each group. A group counts as finished only when that reviewer reached its final answer without an error and its record shows it opened every file in the group. Every finding was checked against the code before anything was changed.

#### Group 1. Controls and saved things

The reviewer finished and read all nine files. It had seven findings and three nits. Four are fixed.

**Fixed, each with a test**

- **A resting thumb could switch tilting off.** If it slipped 5 to 12 pixels and stayed down, tilting did nothing until it lifted, even to reach air. A tilt that's steering now carries on until a finger has clearly dragged.
- **Lifting one finger could leave the turtle turning or diving.** A second thumb that had crept along meanwhile took over and steered by all of that movement. Now only what it does after that counts.
- **Someone who only drags could be steered by the phone after a pause or in the next dive.** Putting the phone down counted as the clear tilt that wakes tilting. It now rests again when swimming starts.
- **Two tabs could lose dives from the top 10.** Each tab wrote back the list it had read when it opened. It now reads the saved list again first.

**Also done** - `tilt:false` is gone from `preferences.js` and from the tests that compare the whole list.

**Left**

- **Tilting while lying on one side with the screen locked upright** doesn't steer properly, because left and right look the same to it there. Dragging works. A fix means changing how every tilt is measured, and the player likes how tilting feels now.
- **A climb begun just after turning the phone round can be taken as level** if it's gentle and held still. Phase 3f.3 kept this on purpose, so that a phone leaned back differently is level. It never happens with little oxygen left.
- **A clock that's set back stops the game** until the tab is closed. `session.js` blocks any timing that doesn't add up, a test checks it, and Meadow Hop does the same. It's rare. The message on that screen does give the wrong advice for it.
- **Nits** - `Tilt.clear()` is only used by its test, `snagged` in `state.js` is there for Phase 5, and one comment in `phone.js` could be plainer. None affect a player.

#### Group 2. Swimming, fish and races

The reviewer finished and listed the eight files as read in full, with most of the files around them. It had two findings, and an answer about the lift over reefs.

**Fixed, with a test**

- **The low oxygen warning could start in the last second of a race.** A rainbow fish that was already swimming off, because oxygen was getting low, could still be caught for two seconds. Now it can only be caught while a whole race still fits in before the warning.

**The lift over a reef in a race** - The comment was wrong, and the game is right. 9 m/s is where the turtle starts to slow down for a slope, and was never a hard limit. Its speed is set from the average slope over about 33 cm, and coral can be steeper than that for a moment. In 1.9 million racing steps near reefs, the lift was over 10 m/s in 237 of them and never over 12. The turtle can't tip up any further at that rate, so it looks the same. A hard limit would push it into the coral. The comment beside `climb` now says this.

**Left**

- **There are no loose fish straight ahead for about 220 m after the first channel of rock**, which is around a minute's swim, and there are longer gaps further out. `fish.js` leaves out every loose trail within 54 m of the middle. The player approved the open stretches in Phase 1.4a, to be looked at again once there was more to do between reefs. Rainbow fish now come in between. Adding fish changes the game, so this is one for the player, perhaps with 3h.1 or 3i.

#### Group 3. Sound and music

The reviewer finished and listed the seven files as read in full. It had seven findings. Six are fixed, with tests, and one is outside the game.

**Fixed**

- **In Firefox, a pause or the end of a dive showed no menu, and the music carried on.** Fading the sound used a call that Firefox doesn't have, which stopped everything after it. Checked in Firefox 162: the call throws. The game no longer uses it, and the tests' stand-in for the browser's audio doesn't have it either.
- **A sound that was cut short clicked.** The fade was worked out from when the sound began. The heartbeat at the surface is an example. It now fades over about the same 25 ms from where it is.
- **A phone call could leave the rest of a dive silent**, warning included. The audio now starts again by itself where the browser allows it, and otherwise at the next touch or key.
- **The "3" could be missing from the first countdown on a phone**, because the audio takes a moment to start. It now waits for that.
- **Tapping the sea on the start screen didn't start the surf and music on a phone.** Phones only allow sound as the finger lifts, and the game listened for it going down.
- **The audio kept running behind the pause and end screens**, which uses battery. It's now turned off after 5 seconds of silence (`idle` in `audio.js`), and comes back with Keep swimming or Swim.

**Checked for a long visit** - Every note, recording and ocean layer disconnects itself when it ends. The echo and the controls that bend the pitch are made once and used again.

**Left**

- **`themes/page.js` stops with an error**, so the old page for comparing tunes is empty. The game doesn't load it. Adding `watch() {}` to the `game` it makes would fix it.

#### Group 4. Animals and danger

The reviewer finished and listed the seven files as read in full. It had ten findings. Seven are fixed.

**Fixed**

- **Shaders were made in the middle of a dive.** Animals need a second version for the reflection on the water, and it was made when one first came near the surface. In the same 20 second dive, the old build made 16 after Swim was pressed and this one makes none. They're now made while the game loads.
- **A jellyfish could start in a trail of fish**, because the check only knew about fish near the turtle. It happened to 3 of 600 made-up jellyfish, and now to none. A child following the trail would have been stung.
- **Divers near the shore could swim into the sand.** They're only placed where the water stays deep enough along their way.
- **Fins, tails and octopus arms were lit from the inside.** The tops of the great white's front fins were white, and the undersides grey. Compared before and after in the browser: the tops are now dark like its back, and the undersides are white. The rainbow fish's fins use the same code.
- **A reef fish could fill the screen** as the camera followed the turtle through a school. It now shrinks as it gets close, as the gold fish already do.
- **Looking for room for an animal took up to 7.4 ms in one go** on this computer, so probably much longer on a phone. It asked for the same few reef places thousands of times. Keeping the last answer brings the longest to 4.6 ms, with the same results.
- **The light on jellyfish tentacles could break into specks on some phones**, from tiny rounding differences. The number behind it is now exactly the same all over one jellyfish. Nobody has seen this happen. It looks the same as before here.

The first, the shrinking fish and the specks have no test, because the tests don't draw anything.

**Checked for a long visit** - Each kind of animal is made once and used again. The list of reef places empties itself when it gets long.

**Left**

- **The turtle can swim through a whale's or dolphin's tail** without a nudge, because the solid part stops before it. Phase 3i.1 remakes the whale's body and its nudge, and 3i.3 the dolphins, so fix it there.
- **The camera can pass through a whale's head** if the player crosses just in front of one. It needs a rule for the camera and large animals, which also belongs with the new whales in 3i.1.
- **A shark behind a reef counts as seen**, so it could end the dive soon after it comes out. The sign and the music do warn about it while it's hidden. Changing it would change when every warning starts.

#### Group 5. Reefs and sand

The reviewer finished and listed the ten files as read in full. It had three findings. All three are fixed.

**Fixed**

- **A whole reef could appear out of clear water.** Only the nearest reef of each kind was drawn. Near the beach, two can be as little as 80 m apart, middle to middle, with about 20 m of clear water on each side of a turtle halfway between them. I went to that spot: the old build shows empty sand, and this one shows the reef ahead. The turtle was already lifted over the one that wasn't drawn. All the reefs in sight are drawn now, up to four of a kind.
- **Sea fans disappeared when seen from behind**, so about half were missing from any one place, and one could vanish as the turtle went past. They show from both sides now. The backs are a little darker than the fronts.
- **The sand was slow to rebuild near the shelf.** It's done in one go for every 12 m of swimming, about every 3.5 seconds. It took 6.5 ms here, and 13 ms at worst. It now takes 1.2 ms, and 1.5 ms at worst. The heights are exactly the same, and the light on the ripples differs by half a degree on average.

The tests don't draw anything, so these were checked in the browser and have no test of their own.

**Checked for a long visit** - Every reef shape is built once while the game loads and shared by all its copies. Nothing here is made during a dive, apart from the list of reef places, which empties itself when it gets long.

#### Group 6. The turtle, the water and the effects

The reviewer finished and listed the six files as read in full. It had two findings. Both are fixed.

**Fixed**

- **The gold fish could flicker away in a race.** There was room to draw 436, but balls of 180 the player has missed can still be leaving when the next arrives. I played 60 made-up races with a slow, clumsy player: 2 of them went over, up to 452. A good player got to 430. The reviewer's simple player went over more often, up to 573. A browser may refuse to draw any fish when there are too many. There's room for 796 now, and it stops there. I didn't see the flicker itself in the browser.
- **A phone short of memory can take the picture away for a moment.** The dive carried on behind a frozen picture. If it happened while the game was paused, the screen could stay blank until the player pressed Keep swimming. The game now pauses, and draws once more when the picture is back. I made the browser do this in the middle of a dive, and the whole scene came back. A test checks the pause.

**Checked for a long visit** - The effects reuse a fixed number of bubbles, rings and stars. The reflection keeps one picture, and changes its size with the window. Nothing is made again for a new dive.

#### Group 7. The page and its words

The reviewer finished. Its record shows that it opened all ten files, though it left the list out of its report. It had 13 findings: six it called important and seven small ones. Eight are fixed.

**Fixed**

- **On the smallest upright phones, the title was under the Music and Sound buttons**, and the goals had one word to a line. The styles for a phone held sideways were used for any screen under 500 pixels high. They're now only used sideways. Checked at 320 x 454, and 844 x 390 looks the same as before.
- **The Swim button looked ready while the game was loading**, and did nothing. It's pale and says "Loading" until it works.
- **The danger sign could be hidden by an iPhone's notch** when held sideways, with the animal out of view on that side. It keeps clear of the notch now, like the bars do. There's a test, but it hasn't been seen on an iPhone.
- **The danger sign from the last dive could show for a moment** at the start of the next. It goes at once now.
- **The guide's bubble could cover the rainbow fish.** It allowed for a small gold fish, and the rainbow one is about 3 m long. There's a test.
- **A screen reader wasn't told that the session had ended.** The title is now read out, with the message. There's a test.
- **A screen reader read out every new fish count**, which held up the low oxygen warning. The count is quiet now.
- **An iPad too old for the game was told to check its connection.** It now says that the browser is too old. This hasn't been tried on one.

**Left**

- **On a keyboard, the low oxygen warning shows ↑, but the ↑ key dives.** This one is worth a decision from the player. Someone could follow the arrow and run out of oxygen. Phase 3f.2 kept the keyboard's warning exactly as it was, on purpose, so I haven't changed it. My suggestion is to do what a drag does: leave out the ↑ and add "Press ↓".
- **With the page zoomed to 200%, the menu's words and buttons overlap.** Fixing it means laying out every menu again, which is too much of a change to an approved look for this phase. It suits the work on phones and layouts later on.
- **Three things about screen readers** - The clock may be read without its time, an old hint may be read again after a pause, and a returning player isn't told about a shark in words. The first two need a real screen reader to check. The game can't really be played without seeing it yet, so these belong together in a phase of their own.

#### Group 8. How it all works together

The reviewer finished. It listed both files, and the 14 they work with that I'd named, as read in full. It had three findings. All three are fixed, each with a test.

**Fixed**

- **An iPhone could lock in the middle of the first dive.** An iPhone only agrees to keep the screen on within about five seconds of a tap (the reviewer looked this up in Safari's code). The game asked after the question about tilting, which can take longer than that to read. It asks during the tap on Swim now, and again on the next touch if the phone has let go.
- **A dive could start by itself on a hidden page.** If the player switched apps while the iPhone's question was open, the answer could start the countdown with nobody watching. It stays on the start screen now, and the next tap on Swim starts it.
- **Going back to an old copy of the page used its old session clock.** That could give extra time without a break, or leave the next visit stuck on "Clock unavailable". The page reads the clock again when it's brought back.

**When a phone locks, a call comes in or the page is hidden**

| Moment | What happens |
|---|---|
| Start and end screens | The sound stops until the next tap. |
| iPhone's question | It stays on the start screen. |
| Countdown | It goes back to the start screen. |
| Dive, breath, race and its countdown | It pauses, and carries on from the same moment. |
| Just after bumping into an animal | The dive is already over, and its end screen is there on the return. |

This is from the code and the tests. None of it has been tried with a real call or lock.

**Checked for a long visit** - The reviewer looked for anything left over from one dive to the next and found nothing.

### 2026-12-23 · The bug review is finished, the repetition review is next

All eight groups are reviewed, and every reviewer finished. The first two tasks are ticked. The last two are done for the bugs only, so they stay open until the repetition review has done its part.

**Tests** - All 473 pass, in 36 files. There were 456 at the start.

**Played** in the built-in browser on the final build, with a small script pressing the real arrow keys:

- **A dive and a race** - 125 fish by the end of the race. The race paused halfway when the page lost focus, and carried on with the same 22.4 seconds left.
- **A low oxygen breath** - I used up most of the oxygen to get there sooner. The warning came, the breath filled the oxygen, and the warning went.
- **Pause, Finish and a new dive** - Nothing moved during the pause. The new dive started with full oxygen and none of the last one's words.
- **Ten dives in a row** - No new textures, buffers, shaders or listeners were made after the first. Sounds weren't counted.

**Open:** http://192.168.1.36:64817/turtle-tide.html. Tilting and keeping the screen on need https.

**For the player to decide** - Should the low oxygen warning still show ↑ on a keyboard, when the ↑ key dives? See group 7.

**Not checked**

- A real phone: frame times, tilting, a call, a lock, the iPhone's question, the notch and the screen staying on.
- An old iPad, and a real screen reader.
- The sound by ear. The tests cover when each sound starts and stops.

#### Coordinator's check of the bug half

All 473 tests pass. Played in the browser with a made-up sensor at 390 x 844 and with keys at 844 x 390. A thumb that slipped 7 pixels no longer stopped a tilt, and putting the phone down during a pause didn't wake tilting. The audio turned off 6 seconds into a pause, came back with Keep swimming, and started again by itself after being stopped in the middle of a dive. A low oxygen breath beside a shark, a touch, a replay and a race with a pause in the middle all worked, with no page errors. The player's build is at https://192.168.1.36:64786/turtle-tide.html.

### 2026-12-23 · Repetition, four parts and then a look across them

`/simplify` starts four reviewers for each part. One looks for code that's written twice, one for code that could be simpler, one for wasted work, and one for things done in the wrong place. The eight groups are joined into four parts: 1 and 2, 3 and 4, 5 and 6, 7 and 8. A part counts as finished only when all four have given a final report that lists every file they read. The reviewers only read, and I made the changes.

To show that nothing moves differently, a script plays the same 24 made-up dives in the old and new versions, with fish, races, animals, the guide and the danger warnings. It compares about 1.7 million numbers, down to the last digit.

#### Part 1. Controls, saved things, swimming, fish and races (groups 1 and 2)

All four reviewers finished and listed all 17 files as read in full.

**Shared or removed**

- **The camera's view was worked out in two places.** `main.js` drew with it and `encounters.js` used a copy to decide whether an animal is on the screen, which decides whether a touch is fair. Both now use `lens`, `cameraAngle` and `cameraPitch` in `swim.js`.
- **Where a fish or an animal is from the turtle** (ahead, to the side, below) was written in `race.js`, `guide.js` and `danger.js`. It's now `from` in `swim.js`.
- **Easing a value towards a target** was in `effort.js`, `race.js`, `energy.js` and `danger.js`. It's now `near` in `sand.js`, beside `smooth`.
- **How the nose lifts near the surface** was worked out three times in `swim.js`. The countdown and the dive after it have to match, so there's one `pitchAt` now.
- **How far energy is above resting** was written three times. It's `above` in `energy.js`.
- **The way from one point to another** was written five times in `race.js`. It's `bearing` there.
- **The names that things are saved under** were listed twice in `preferences.js`, and reading a count was written four times. There's one list and one `count`. The best score is saved the same way as the rest now, where `main.js` used to save it by itself.
- **The ten minutes of a session** were typed again in `main.js`. It uses the length in `session.js` now.
- **Two leftovers in `swim.js`** are gone: `reefPeriod`, which it only passed on, and `reefOrigin`, which only a test used.

**Faster** - Every speck that drifts past the reef asked for the nearest channel of rock on each frame, about 9,600 times, and the search began at the start each time. `nearestChannel` now checks the last answer first. The reviewer measured 0.3 ms a frame before and 0.1 ms after, on this computer.

**Left**

- **`wanted` in `effort.js`** isn't used by the game, but [Phase 3c](phase-3c.md) added it for the currents in a later phase.
- **`snagged` in `state.js`** is for Phase 5.
- **The point a certain distance along a heading** is written out four times in `race.js`. Each is two short, clear lines.
- **`Tilt.read` in `steering.js`** could be a few lines shorter. It's clear enough, and the player likes how tilting feels.
- **`cameraRise` works without its last value only for two tests.** Changing it would change what those tests check.
- **Fish that are still nearby are checked for open water again** every 36 m. It takes half a millisecond, every 7 seconds or so.
- **Small files import `clamp` from `swim.js` and not `sand.js`.** It makes no difference to the game.
- **Turning angles in `steering.js` and `race.js`**, and the grids in `fish.js` and `streams.js`, look alike but work differently.

**Results are the same** - The script found no difference in any number.

#### Part 2. Sound, music, animals and danger (groups 3 and 4)

All four reviewers finished and listed all 14 files as read in full.

**Shared or removed**

- **`smooth` and `clamp` had been written out again** in `music.js`, `danger-music.js`, `audio.js` and `sculpt.js`, where it was called `ease`. They all use `sand.js` now.
- **Turning a note into a pitch, and making a wave from its overtones**, were each in several music files. They're `hz` and `overtones` in `instruments.js`.
- **When an animal may arrive** was written twice in `encounters.js`, once for a race and once for the rest of a dive. It's `#settled` now.
- **How far the water hides things** was repeated in the stingray's shadow. Both use `haze` in `water.js`, so they fade together.
- **When the low oxygen warning starts** was a separate 10 in `air.js`. It uses `lowAir`, the same number that times the heartbeat.
- **The danger music worked out its place in a race's bar again**, with its own 8. The race's music tells it now.
- **Small repeats** - The rising hiss in `race-music.js`, the reset for a new dive in `music.js`, and finding the sounds that are playing in `audio.js`.
- **Leftovers nobody used** - A count in `sculpt.js`, a start time and a phase in `wildlife.js`, a check in `danger-music.js` that could never be true, and a flag kept on each animal that only mattered within one step.

**Left**

- **The race and danger music are made the first time they're needed**, in the middle of a dive. The reviewer measured about 5 ms each on this computer. That could be 40 ms on a phone, once a visit. Making them in the countdown would only move it, and the player saw no lag on a Samsung A16. Worth a look in [Phase 6](phase-6.md) if a phone shows a hitch there.
- **The three music files start and stop their notes in much the same way.** Each is tuned by itself, and they differ in the details.
- **The third danger theme, `creeping`**, is only for the page that compares them.
- **Where stingrays are is worked out on each frame** near the shore. It takes about 0.02 ms.
- **`creatures.js` treats any name it doesn't know as a shark.** The sharks are rebuilt soon.

**Results are the same** - The dives match as in part 1. A second script plays about four minutes of music and sounds in both versions, with a race, both kinds of danger and a breath. It compares every call made to the browser's audio, about 210,000 of them, and they're identical.

#### Part 3. The reef, the turtle, water and effects (groups 5 and 6)

All four reviewers finished and listed all 16 files as read in full.

**Shared or removed**

- **Making a mesh from its corners and faces** was written out in five files. It's `surface` in `sculpt.js`.
- **Sending only the drawn part of a buffer to the graphics card** was in `reef.js` and `coral-bank.js`. It's `send` in `sculpt.js`, and the fish, bubbles and motes use it too. That saves up to 128 KB a frame in low quality.
- **Random numbers that depend on a place** were made the same way in `areas.js` and `reef-places.js`. It's `chance` in `outcrops.js`, and each file keeps its own seed so that nothing moves. `water.js` uses `randomSource` from there instead of its own copy.
- **The middle of a channel, 105 m along it,** was typed in three files. It's `middle` in `areas.js`.
- **What the camera can see** was worked out twice for each picture. `reef.js` passes it to `coral-bank.js`.
- **Coral and the ground under it pick their colours the same way**, so `coral-bank.js` does that in one place.
- **The ground of each wide reef** was set up four times. `coral-reef.js` does it once, and finds how deep the turtle can go with less work. The reviewer measured about 30 ms saved out of 225 ms while the game loads.
- **Motes too faint to see** aren't worked out. That's about a third of the guiding ones by the route and all of them far from it.
- **`effects.js`** - Making a bubble returns it, so nothing has to look for it afterwards. Bubbles, glows and streams are drawn by one small function.
- **`turtle.js`** - The size of the head is named once, and its eyelids and brows are one list. It no longer allows for a turtle without a mood, which never happens.
- **Leftovers nobody used** - An import, how sandy each coral's place is, and a slope setting that always had the same value.

**Left**

- **Joining rings into tubes** in `coral-forms.js`, `gardens.js`, `sculpt.js` and `effects.js`. The waves, ends and shading differ, so one function would need many options.
- **The turtle's drooping mouth changes the shader's text after it's made.** It could use a setting that's already there. It works and has been approved, so it can wait until the turtle's face changes.
- **How far a reef can be from its square** is written as 12, 27 and 70 in `reefsNear`. They're worked out from the numbers above them, so change both together.
- **Every coral on a channel's walls is checked against the camera.** Sorting them into squares wouldn't help the busiest view.
- **The two small lookups called `remember`**, in `areas.js` and `reef-places.js`. The second one also adds a name and a size to each place.

**Results are the same** - A script compared every coral, reef, pillar and channel, and 80,000 depths over them, and found no difference.

The pictures match too. 48 fixed views in the old and new versions, 24 upright and 24 sideways, came out the same in every pixel. They show the reefs, the turtle tired and lively, each big animal, low quality and looking up.

One mistake was found this way. `coral-bank.js` was missing an import, so the game didn't start, while every test passed. The tests don't draw anything, so **open the game in a browser after changing a file that draws**.

#### Part 4. Words, the page and how it all works together (groups 7 and 8)

A usage limit stopped the four reviewers the first time. They carried on afterwards, and all four finished and listed all 12 files as read in full.

**Shared or removed**

- **What starts again with each dive** was listed twice in `main.js`, once for loading and once for Swim. Forgetting one of them would have kept something from the last dive. It's all in `renew` now.
- **"The first dive, low oxygen and a breath come first"** was written four times. It's `pressing`.
- **Smaller repeats in `main.js`** - Settings for the study views, the length of a frame, starting the frame timing again, and which side something is on, which uses `from` like the other files.
- **Whether the guide shows an arrow** was worked out in three places. It's `pointing` in `guide.js`.
- **Whether the danger sign covers something** was written twice in `sign.js`.
- **`message.js` skips places that can't be the best one**, so it usually checks far fewer than 95.
- **A cue that has faded out is taken off the page.** "Swim!" went on bobbing unseen until the next cue.
- **`style.css`** - The rainbow edge, the gold fish's colours and the space around the top bars are each written once. The rules for a race's numbers are nested.
- **Leftovers nobody used** - A value called `snagged` in `state.js` and an import in `main.js`.

**Left**

- **The guide's arrow, the danger sign, the turtle's speech and the messages** each choose where to go in their own way. The part that's the same is already in `screen.js`.
- **The gold fish's drawing is in the page twice.** Sharing it could go wrong where one copy is hidden, for a saving of one line.
- **The long `[data-warning]:not([data-warning=''])` selectors.** A shorter form would work, but it's easier to get wrong.
- **The arrow's biggest size** is in `arrow.js` and `style.css`. A test checks that they match.

**Results are the same** - The browser's final styles were compared for every part of the page, at 7 screen sizes with 40 mixes of screens, warnings, races and hints. All 13.7 million values match. The 48 pictures match again.

#### A last look across the groups

A search through all the game's files found no unused imports, and no other piece of code that has to stay the same in two places. The lines that still repeat are the short ones for starting a note in the music files, and a few one-line sums. They're clearer where they are.

No files were added, so [Phase 6](phase-6.md) has nothing new to cache.

#### Tests and play for the repetition half

All 473 tests pass. One of them also checks that a faded cue leaves the page.

A dive, a race, a low oxygen breath, a pause and a replay were played by a small script in the built-in browser, at 390 x 844 and at 844 x 390. There were no errors. The upright race dive ended by swimming into a jellyfish, with the right words.

The preview is on port 64824, from a copy of the uncommitted files in `/tmp/turtle-3g2-simplify-64824`.

**Not checked** - A real phone, Safari and Firefox. How much smoother it is hasn't been measured on a phone either.

#### Coordinator's check of the repetition half

All 473 tests pass. Read the changes to the game loop, swimming, animals and saved settings. Played in the browser at 390 x 844 (a dive over the reef, a race, Finish, and a new best that was saved) and at 844 x 390 (a jellyfish close by, a low oxygen breath, a pause, Finish and a replay). No page errors.
