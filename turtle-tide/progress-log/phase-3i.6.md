# Phase 3i.6. Face to face with a humpback

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#face-to-face-with-a-humpback-2026-12-23) · [How the whales were made](phase-3i.1.md) · [Progress log](#progress-log)

## Plan

**Goal** - When the turtle reaches a humpback's head, there's time for a good look, and the whale notices the turtle.

This can be built by a different LLM while other phases are being built, in its own copy of the project. See "Working beside other sessions" below.

**What the player asked for** (2026-12-23)

- Near the head, swim at the same speed as the whale for a few seconds, for "a chance to look at it". "Else it is over too quick".
- "maybe it's mouth opens slightly (important to get mouth shape correct - compare to photos on the web of how it should look)".
- "Maybe eye can wink or head can turn toward turtle slightly on approach".

**Why it's over so quickly** - The whales in the family swim at 1.5 m/s (`horizon.speed.humpbacks` in `faraway.js`), and the slowest turtle swims at 3.4 m/s.

**Choices made by the coordinator** (the player can change them)

- **Swimming together** - Near the head of a grown whale in the family, and going roughly the same way, the turtle eases to the whale's speed for about 6 to 8 seconds, then eases back. `Meeting.pace` and `slowing` in `meeting.js` already do this for the divers, so follow the same idea.
- **The player is always in charge** - It only changes the speed, never the steering. Turning away or climbing for air ends it at once. It doesn't start with low oxygen, near a danger, in a race or while meeting the divers. It doesn't start again until the turtle has been well away from the head.
- **Noticing the turtle** - As the turtle comes near, the whale's head turns towards it a little and its eye closes and opens slowly, once or twice. Then the mouth opens slightly and closes again. These happen one after another, so each can be seen, and all of it is slow, like an animal that size.
- **The mouth** - A humpback has no teeth. Baleen plates hang from the upper jaw, and the lower jaw is wide and bowed, with the throat grooves under it. Compare photographs from the side, front and below. Check how a mouth that's only slightly open looks, because most open-mouth pictures show a whale lunging for food with its throat stretched, which is not what we want here. Check how far a humpback can really turn its head too.
- **Keep what the player likes** - The whale's shape, skin, barnacles, song, size and place in the family stay the same. With its mouth closed and head straight, it looks just as it does now.
- **Reduced motion** - The turtle still slows down, and the whale's movements are smaller.

**Not in this phase** - The lone whale that crosses in front of the turtle, new sounds, words on the screen and a "What is this?" box.

## Working beside other sessions

- Work in a separate git worktree on a new branch, made from `codex/turtle-tide`. Never edit files in the main checkout, because other sessions are changing it.
- **Files to change** - `humpback.js`, `creatures.js`, `faraway.js`, their tests, this file, and new files if needed. Put the timing and speed in a new file with its own tests.
- **`main.js`** - Only the few lines that connect it. Another session is changing other parts of it. The speed is set where `visit.pace(...)` is used.
- **Leave alone** - `water.js`, `reef.js`, `coral-bank.js`, `hud.js`, `map.js`, `style.css`, `turtle-tide.html`, `danger-music.js`, `electricity.js`, `compass.js`, `encounters.js`, `companions.js`, `worker.js`, `PLAN.md`, `turtle-tide/listening` and every sound. If one of them has to change, say why and stop there.

## Phase 3i.6 tasks

- [x] Compare the mouth, eye and head turn with photographs, and note the links and what they show. Don't save any photographs.
- [x] Slow the turtle near the head, and test every way it can start, end and be stopped.
- [x] Add the head turn, the eye and the mouth, with the inside of the mouth and the baleen.
- [x] Look at it from the side, front, above and below, closed and open. Check that the skin doesn't tear or crease, and that barnacles and throat grooves move with the jaw.
- [x] Play it from `?try=humpbacks` at 390 x 844 and 844 x 390, coming from behind and from each side.
- [x] Check that the turtle can always reach air, and is still pushed gently aside when it touches the whale.
- [x] Compare frame times beside all three whales with the build before.
- [x] Player review. "All good" on 2026-12-23.

**Pass when** the player gets a good look at the whale's face, and feels that it looked back.

## Waiting for the player

### Second part: words and a wave

Open the preview with `?try=humpbacks&seed=1&alongside=1`, on a phone held upright and then sideways.

1. Dive to about 8 m and swim on beside the whale. Do the words "Swim up to the whale's face and see what happens!" come early enough, and are they easy to read?
2. Keep straight until the whale's mouth has closed. The turtle draws ahead a little, then the whale lifts its long flipper and the turtle waves back. Does it look like a goodbye? Is it slow enough, or too slow?
3. Do it again and climb in the middle of the wave. The turtle should go up at once.
4. Try `?try=humpbacks&seed=1` and find the whale from further off. Do the words lead you to its face?

The words stop after three whole looks. Add `&guide=1` to the address to bring them back.

### First part

[Try the close approach on Wi-Fi](http://192.168.1.36:65205/turtle-tide.html?try=humpbacks&seed=1&alongside=1) on the same network or [on the Mac](http://127.0.0.1:65205/turtle-tide.html?try=humpbacks&seed=1&alongside=1).

1. Swim straight down to about 8 m as soon as the dive starts. On the keyboard hold Up. Let go at that depth and keep going straight.
2. The camera swings out as the turtle comes alongside. Once the view settles, watch the snout lift and turn toward the turtle. The eye closes and reopens, then look for a dark gap with fine ribs under the upper lip.
3. Let the camera ease back behind the turtle, or turn away or climb for air to leave early. Reload to repeat the approach.

For the [regular approach on Wi-Fi](http://192.168.1.36:65205/turtle-tide.html?try=humpbacks&seed=1), follow the adult beside the calf at about 8 m deep. Come up beside the flipper with a turtle's width of water between you and straighten up. Swim at least 12 m from the head to try again.

Does it feel like the whale has noticed you? Is there time to enjoy the look before swimming on?

## Progress log

### 2026-12-23 · Phase 3i.6

**Looking at real humpbacks** — Viewed online in memory. No photographs saved.

- [Marine Conservation Society, side view](https://www.mcsuk.org/ocean-learning/wildlife-a-z/humpback-whale/) shows the small dark eye in folds just behind the corner of the mouth. The bowed lip rises in front of it and the grooves run back from the chin.
- [François Baelen, Ocean Tracking Network, PDF page 21](https://oceantrackingnetwork.org/wp-content/uploads/2022/11/OTN-annual-report-2020-DIGITAL-SPREAD-1.pdf#page=21) shows one head on and another from below. The narrow dark arc between the lips follows the broad snout. The pleats stay together under the jaw. The exact gap is hard to judge from this angle.
- [Whales Online, feeding](https://baleinesendirect.org/wp-content/uploads/2019/11/mno-BPJ090823_1378-grm-1.jpg) shows a dense curtain hanging from the upper jaw. Used that for the ribs and colour only. The first build showed at most about 31 cm of opening at the tip, with no feeding lunge or throat inflation.
- [Marine mammal anatomy, cervical vertebrae](https://www.sciencedirect.com/topics/agricultural-and-biological-sciences/delphinapterus-leucas) describes mobility in rorquals with unfused neck vertebrae. I found no measured maximum for a humpback turning sideways. The photos show a continuous head and shoulder profile. The first four-degree bend through the shoulders was an animation choice.

**Swimming together** — The new face.js checks position relative to each adult, direction and safety every simulation step. It eases in over 0.75 s, matches the family's 1.5 m/s for 7 s and eases back over 1.2 s. A climb, a turn away, separation, less than 20 s of air, a warning, breathing, a race, danger or divers restore normal speed immediately. The whale settles over 0.85 s if interrupted. Steering and the existing nudge remain in charge. Only the selected adult moves its face. Reduced motion keeps the timing and scales movement to 45%.

**Looking at the model** — Inspected closed and open views in Chrome from the side, front, above and below with a temporary camera in the browser. The first front view showed a pale triangle when the chin dropped. Rejoined matching heights across the tip so only the mouth lining spans the opening. On recheck I saw no tears or new creases. The barnacles and grooves followed the lower jaw. The recessed lip strip carries the dark interior and shaded baleen ribs in the existing draw.

**Playing and measuring** — Used installed Chrome on an Apple M4. No installation. Browser test hooks ran in memory only.

- At 390 × 844 and 844 × 390, scripted steering from the opening position reached the mother at about 8 m depth with seed 1. Also started near the family behind the flukes and on both sides at each size. All six close approaches reached 1.5 m/s for about 7 s, showed the blink and opening, and reached air on climbing. The reduced-motion run kept 1.5 m/s with peak shader inputs of 0.45. These are desktop viewport tests. Physical phone, touch and tilt feel remain for review.
- At 844 × 390 with the three whales present, sampled 120 animation-frame intervals after 20 warm-up frames per build, holding the same relative position and advancing six simulation steps per frame. Median / 95th percentile in ms were 16.6 / 17.6 before and 16.7 / 16.8 after. One run each at the display refresh limit.
- The before snapshot was archived from 8d0d087 in `/private/tmp/humpback.pWO2j7/before` on loopback port 65201. Stopped it and the first trial server on 65200. Port 65202 serves `/private/tmp/humpback.pWO2j7/after`, the isolated working snapshot of 8d0d087 plus this phase's runtime files. Compared the game modules with the worktree and opened the Wi-Fi URL in a fresh unmodified Chrome tab through the countdown and into the dive.
- Ran `node --test turtle-tide/tests/*.test.mjs`. The first run exposed a difference in how the headless Three.js substitute stores face indices. After accommodating both mesh formats in humpback.js, all 595 tests passed with none skipped. The new tests cover both adults and sides, timing, approach limits, interruption, rearming, contact and a climb from underneath. Rechecked the blink close up and both preview links after the fix. Player review remains open.


### Camera follow-up

The player missed the reaction in the original chase view. From directly behind, the head was foreshortened and the turtle could hide the eye. The new camera moves around the turtle for 1.95 s, holds through the blink and opening, then returns over 2.3 s. It stays on the approach side and looks slightly back from ahead of the turtle so the two faces separate. The existing camera clearance checks follow the curved path. Portrait pulls back farther, and reduced motion takes a shorter arc. A climb or turn releases speed immediately while the camera eases back over 0.85 s.

- Port 65203 serves the isolated working snapshot in `/private/tmp/humpback.pWO2j7/camera` from bada8c8 plus the camera and shortcut changes. The original preview on 65202 remains separate.
- The optional `alongside` parameter with `try=humpbacks` lines up the starting position and direction alongside the mother. The player dives and steers normally. The original approach is unchanged without that parameter.
- Inspected both sides in Chrome at 390 × 844 and 844 × 390. Checked that the turtle and eye were visible together at the blink and the lip stayed in frame when open. Replayed the shortcut at both sizes with a straight dive to 8 m. Verified the Wi-Fi and loopback URLs in fresh tabs and used the keyboard from countdown into the new camera view on Wi-Fi. The recording uses a scripted approach from the other side with the game's own camera.
- All eight face tests passed, including the framing, interruption and shortcut checks. Physical phone testing and player review of this revision are still open.

The camera and shortcut build passed all 598 tests with `node --test turtle-tide/tests/*.test.mjs`. A slow-frame music assertion failed once on the earlier camera build and passed both alone and in the full rerun. No sound files changed.

### A more visible reaction

In response to the player's next look, increased the turn from roughly 4° to 6° and added a gentle 17 cm lift toward the tip. The maximum jaw drop at the front increased from 31 cm to about 50 cm. The movements still ease in and out on the same clock, including the smaller reduced-motion version.

- Port 65204 serves `/private/tmp/humpback.pWO2j7/lift`, the camera snapshot with the updated creatures.js. The [gentler camera build](http://192.168.1.36:65203/turtle-tide.html?try=humpbacks&seed=1&alongside=1) is still available for comparison.
- Verified the new Wi-Fi and local links in fresh Chrome tabs. Played a keyboard approach and compared peak opening from the game camera with the previous build. Scripted straight dives at 390 × 844 and 844 × 390 showed both animals and seven seconds at cruise. After this shader change the 14 focused face and animal-mesh tests passed. The full suite run above was for the camera build.


### Giving the head turn its own moment

The player could still miss the turn because it finished as the camera came around. The view now settles at 1.95 s. From 2 to 3.55 s the adult lifts its head about 10° and turns about 10° toward the turtle. That raises the tip by roughly a metre on the larger adult. The head rotates as one piece, blending into the shoulders. These angles are for clarity in the game. The eye closes at 4.2 s and the mouth is widest at 5.95 s. The whale lowers its head smoothly, and the view starts easing back at 6.95 s. The seven-second cruise and immediate release of speed are unchanged.

Port 65205 serves `/private/tmp/humpback.pWO2j7/greeting`, an isolated snapshot of 5e7f113 with face.js and creatures.js from this revision. [Compare the smaller lift](http://192.168.1.36:65204/turtle-tide.html?try=humpbacks&seed=1&alongside=1). Verified the new Wi-Fi and loopback links in fresh Chrome tabs. Checked the keyboard approach at 844 × 390, a recording from the other side at 960 × 540 and a scripted approach at 390 × 844. The turtle and raised head stayed visible together during the blink. Physical phone testing and player review remain open.

All 598 tests passed with `node --test turtle-tide/tests/*.test.mjs`, including checks that the camera settles before the turn and the blink follows it.

### 2026-12-23 · Joined to the round compass

Built by a different LLM on its own branch from 8d0d087, then added on top of b1a9197 by the coordinator.

- **One change to join them** - The round compass hides while the whale looks at the turtle, and for a second afterwards. The view swings away from the way the turtle's going, so the dial wouldn't have matched the screen. There's a test for it in `main.test.mjs`.
- **Checked** - All 608 tests pass. Played with `?try=humpbacks&seed=1&alongside=1`: the whole look at 844 x 390, and at 390 x 844 a pause in the middle of it and a climb to the surface, which let go at once. No page errors.
- **Not checked** - A real phone, reduced motion, and the ordinary approach without `alongside` in this joined build.

## Second part: words and a wave

The player asked for this on 2026-12-23, after approving the first part. **Opus 5.6 · high**, because it changes the camera, the whale and the turtle's pose.

- **Words on the way in** - As the turtle nears a humpback up close, say something short such as "Swim up to its face and see what happens!". Show it early enough to steer there, and stop once the look begins or the turtle has gone past. Low oxygen, danger, a race and the divers come first. It must not cover the whale's face at either phone size.
- **How often** - Each time until the player has had the full look a few times, then not again. Someone who hasn't found the face yet keeps getting the words.
- **The whale waves** - At the end of the look it lifts the long flipper on the turtle's side, slowly, as something that size would. The flipper must not push the turtle or block the way up to air.
- **The turtle waves back** - It looks at the whale and waves the flipper on the whale's side. Use `flipper` and `gaze` as the divers and dolphins do, and check the side at the moment of the wave. Both must be on the screen, so the camera returns after the wave and not during it.
- **Leaving early** - Climbing, turning away or anything urgent still ends it at once, with no wave holding the turtle back.

- [x] Add the words, and test when they come and go.
- [x] Add both waves, and test the side with the whale on the left and on the right.
- [x] Play it at 390 x 844 and 844 x 390 from both sides, with reduced motion, a climb and a pause in the middle of the wave.
- [x] Player review.

### 2026-12-24 · Words and a wave

Built by a subagent on codex/turtle-tide after 086fa22, uncommitted. The player hasn't seen it yet. Every value is in `waving` and `inviting` at the top of `face.js`.

**The words**

- They say "Swim up to the whale's face and see what happens!". "The whale's" is clearer than "its" when there are three whales about.
- They come when a grown whale's face is within 24 m and ahead of the turtle, and the turtle is going much the same way. A turtle coming head-on doesn't get them, because the look only starts when both swim the same way.
- They go when the look starts, once the face is behind the turtle, or after 20 s. After 20 s they wait 8 s before they come again. Low oxygen, a breath, danger, a race and the divers clear them at once, even if they haven't been up long enough to read.
- They're in the same place as the divers' question, under the bars. On a phone held sideways that's the corner away from the whale. They stay there and never start by the turtle, so the way to the whale is clear.
- The arrow to a fish waits while they show.
- They stop after three whole looks, saved as `turtleTideFaces`. A look counts once the whale's flipper is down again, so one cut short doesn't.

**The goodbye**

- The look itself is the same, with the same order and times, up to when the mouth closes at 7.15 s. The slow swim and the view then last 5.8 s longer, so the whole thing takes about 14.75 s instead of 8.95 s.
- From 7.15 s the turtle draws ahead, at up to 1.6 m/s more than the whale, until it's 3.5 m ahead of the whale's middle. Before that it's right above the flipper, which would have come up through it.
- The whale lifts the flipper on the turtle's side from 8.4 to 9.8 s, moves its tip slowly up and down, and lowers it by 12.75 s. The turtle waves from 9 to 12.1 s and turns its head to the whale. Which side is worked out as the wave starts.
- The flipper that's waving never pushes the turtle. The camera and the words still keep clear of it.
- With reduced motion both waves are 65% of the usual size.

**What was tested**

- All 644 tests pass. The new ones in `face.test.mjs`, `hints.test.mjs` and `main.test.mjs` check the side of both waves with the whale on the left and the right, that both animals and the flipper are on the screen at both phone sizes, every way of leaving early, a pause in the wave, and when the words come, go and stop.
- Played in the desktop app's browser with a script that steers. At 390 x 844 and 844 x 390 it came to the whale from both sides on the ordinary approach. It also used the `alongside` link at both sizes, and reduced motion at both sizes, one side each. No page or shader errors. The framing was adjusted once more after the runs with the whale on the left at 844 x 390 and with reduced motion at 390 x 844. Those two were only checked again in the tests. The turtle, the whale's eye and the lifted flipper stayed on the screen, and the words never covered a grown whale's face.
- A climb in the middle of the wave gave back full speed on the first reading, and the turtle went from 7.3 m to the surface in 1.5 s.
- 240 simulated approaches with 30 seeds and two speeds, half with reduced motion. The side was never wrong. With one seed the turtle was low and close under the flipper, and the flipper brushed through it for a moment as it came up. It doesn't push the turtle.
- Drawing time at 844 x 390 beside the whales was the same before and after: a median of 5.7 to 8.4 ms before and 5.7 to 8.1 ms after.

**Not checked** - A real phone, touch and tilt. The calf can swim between the camera and the mother on an upright phone when the turtle is on the calf's side. It's above the turtle and doesn't hide it, but it covers some of the mother's back.

### 2026-12-24 · No rainbow fish during the look

- **What was wrong** - A rainbow fish could come while the whale was looking at the turtle or waving goodbye, and the race would have ended the look.
- **Now** - It waits until the whale has finished. A race that has already started still ends the look, as before.
- **Checked** - A new test covers both ways round, and dolphins too. In the browser, with a rainbow fish due from the start, it came 4 seconds after the look had ended. That was at 390 x 844, and at 844 x 390 with reduced motion.
