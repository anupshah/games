# Phase 2.3a. Finish a dive

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Goal** - Let the player stop a dive when they want to, with a kind ending and a place among their ten best dives. Give the turtle enough air to swim without rushing.

**What the player asked for**
- They played the build from commit `9e53cbd` and said the gameplay is good, and much calmer than they expected. They like that, so nothing here should add pressure.
- They agreed to a **Finish** choice on the pause screen, a saved top 10, and a friendly line when the next place is close.
- They suggested 3 minutes of air. They agreed to start at 90 seconds and compare the two.
- They like Golden trail and Big Blue. Golden trail is their choice for the game, and Big Blue is kept in reserve.

### Finishing

- The pause screen has **Keep swimming**, the main button, and **Finish**. The pause screen is the "are you sure?" step, so there's no other dialog and no new button during play. Escape and P still resume.
- Finishing shows "Lovely dive!", the number of fish and the dive's place in the top 10. It never mentions air.
- The ten best dives are saved on this device. A dive is recorded once, when it's finished, runs out of air or is stopped by the session break. Dives with no fish aren't recorded.

### Air

- A full breath lasts 90 seconds. It's `capacity` in `air.js`, and nothing else sets it.
- The warnings stay at 10 and 6 seconds, and a breath still takes 1 second.
- A session is 10 minutes. With 30 seconds of air that's about 20 breaths, with 90 it's 6 or 7, and with 180 it's about 3. At 90 seconds, going up for air is still a regular part of the game.
- Real olive ridleys dive for far longer. [Four tracked females averaged about 24 to 48 minutes](https://int-res.com/abstracts/meps/v329/p239-252).

## Phase 2.3a tasks

- [x] Add **Keep swimming** and **Finish** to the pause screen. Check mouse, Enter, Space, Escape and P. (Touch needs a phone.)
- [x] Show a warm end screen with the fish count and place. Show the place when air runs out or the session ends too.
- [x] Save the ten best dives, starting with any old best score. Record each dive once. Handle blocked, full and damaged storage.
- [x] Show one line on the pause screen when the next place is within 3 fish, and nothing otherwise.
- [x] Set the air to 90 seconds in one place. Check the gauge, warnings, breath, fish trails and how many fish there are on a long dive.
- [x] Update the later phases that relied on 30 seconds.
- [x] Save Big Blue as a sound file, with a note on how to use the tune again.
- [ ] Player review: compare 90 and 180 seconds of air, and choose.
- [ ] Player review: does finishing feel kind, and is the extra line friendly rather than pushy?
- [ ] Check Finish by touch on a phone, upright and sideways.

**Pass when** the player can stop at any point and feels good about it, their best dives are still there next time, and they've chosen how long a breath should last. The game still feels calm.

## Waiting for the player

Scores belong to each address, so both previews start with no saved dives.

1. **Finish a dive.** Open [Turtle Tide with 90 seconds of air](http://192.168.1.36:64425/turtle-tide.html). Catch a few fish, pause, then press **Finish**. Does the ending feel kind?
2. **Look for the extra line.** Dive again and pause when you're 2 or 3 fish behind your last dive. It should say how many more you need. Does it feel friendly, or does it make you feel you shouldn't stop?
3. **Keep swimming.** Pause, then press **Keep swimming**. The dive should carry on from the same place.
4. **Compare the air.** Play a few minutes with 90 seconds, then open [the same game with 180 seconds](http://192.168.1.36:64426/turtle-tide.html). Which is more fun? Do you forget about air with 180?
5. **Check the scores stay.** Close the tab, open the same link and look for your best score on the start screen. Then finish a dive with fewer fish and check that its place makes sense.
6. **Try a phone, upright and sideways.** Is **Finish** easy to tap, without pressing it by accident?
7. **Listen to Big Blue** in `turtle-tide/progress-log/phase-2.2-music/`. Nobody has heard this recording. Does it sound like the tune on the comparison page?

## Changing it

- **Air** - `capacity` in `air.js`, in seconds. The gauge, the start of each dive and the tests use it. One test checks that it's 90, so change that too.
- **How close the next place must be** - `near` in `dives.js`.
- **Words** - `screens` and `nearly` in `hud.js`.

## For Phase 2.4

- **Fish can run out in a small area** - Caught fish don't come back during a dive. In a simulation, a turtle that stayed within about 70 m of one spot caught 35 fish in two minutes and then found no more. One that explored caught about 290 in ten minutes, with no gap over 20 seconds. If energy comes only from fish, a player who stays in one place will run low.
- **Dives last longer** - The energy values should suit about 90 seconds between breaths and dives of up to ten minutes.
- **Ending a dive** - `transition()` in `main.js` records a dive when it moves to any screen other than playing, paused, the countdown or the start. A new ending needs a screen in `hud.js` and its phase name in the list in `start()`.

## Progress log

### 2026-12-22 - Finish, top 10 and 90 seconds of air

**What was added**
- `dives.js` ranks the dives and makes sure each is recorded once. `preferences.js` loads and saves them as `turtleTideDives`.
- `turtle-tide.html`, `style.css`, `hud.js`, `state.js` and `main.js` have the new button, screen and words.
- `air.js` exports `capacity`. `state.js`, `main.js`, `hud.js` and the tests use it.

**Choices made for the player**
- **Ties** - The older dive keeps its place, so a dive has to beat another to move above it. That matches **New best!**, which has always needed a higher score. It also means the pause line gives the exact place the player will get.
- **Fewer than ten dives** - Any dive with a fish gets a place. The pause line still only talks about beating a saved dive, so a first ever dive shows nothing. With a full list, it can also mention reaching 10th.
- **What the end screens say** - For example, "8 fish · 4th best dive · Best 12". A new best says **New best!** instead of its place. A dive outside the top 10 shows only its fish and the best score.
- **No list of all ten** - The place is enough, and a table of scores would make the game feel more like a contest.
- **Closing the tab** - The best score is still saved with each fish. If the tab closes partway through a record dive, that score joins the list at the next visit. Any other dive that's cut short this way isn't recorded.
- **Old best score** - It becomes the first entry. If the saved list is damaged, the best score is used to start it again.
- **Holding Enter** - Holding Enter on **Finish** doesn't also press **Dive again**.
- **Keyboard** - Pausing with the pause button now selects **Keep swimming**, so Tab goes straight to **Finish**.

**Air at 90 seconds**
- **Gauge** - At the 10 second warning the bar is about a ninth full, and at 6 seconds about a fifteenth. That's a small bar, but the number, the colour and the large panel are all clear at both screen sizes.
- **Trails** - They still end near the surface or climb towards it. The opening trail comes back up after about 17 seconds, with about 73 seconds of air left. It now works as a gentle route up instead of a rescue, so the trails are unchanged.
- **Fish** - See the simulation under For Phase 2.4.
- **Later phases** - Phase 5 has larger litter penalties to try. Phases 2.4 and 3 have notes about the longer air.

**Checked in the browser** (a test copy with silent output, a timer to run the frames, and keys pressed by a script to steer)
- At 390 x 844 and 844 x 390: pause and the end screens. A start, catches, low air and a breath were played at 390 x 844. The run changed to 844 x 390 for the last 6 seconds of air.
- An old best of 9 became the first entry. A dive finished with 7 fish was saved as 2nd best.
- The pause line was missing at 4 fish and said "3 more fish for a new best!" at 7. With a full list it said "1 more fish for your 10th best dive!".
- Finish worked with a mouse click, Enter and Space. P and Escape paused, and Escape resumed.
- The warnings came at 10 and 6 seconds. A breath filled the air to 90 seconds in about a second. Running out of air saved 8 fish as 8th best.
- The session break stopped a dive, saved it once and gave a new ten minutes afterwards. The clock was moved forward by a script.
- Scores were still there after a reload. A record dive cut short by a reload was added to the list.
- Parts of the long dives ran at 3 or 4 times normal speed. The warnings, breath and last seconds ran at normal speed.
- With long scores, nothing overlapped at 375 x 667, 390 x 844, 844 x 390 or 1280 x 800. At 568 x 320 the score covered the title, so it now goes below it there. At 320 x 568 the title's box still touches the Music and Sound buttons by about a pixel, which isn't visible.

**Tests** - All 124 pass, including 12 new ones. Nine are in `tests/dives.test.mjs`.

**Previews** - From uncommitted work on top of `9e53cbd`. The Wi-Fi addresses were checked with curl only.
- Port **64425**, snapshot `/tmp/turtle-tide-23a-game-1`: 90 seconds of air.
- Port **64426**, snapshot `/tmp/turtle-tide-23a-game-180`: the same files, except that `capacity` is 180.

**Not checked** - Real touch, a phone, Safari, Firefox, a screen reader, or how anything sounds. The 180 second copy was opened but not played through.

**Next** - The player tries the steps under Waiting for the player. Phase 2.4 can start meanwhile, with the notes above. In Phase 6, add `dives.js` to the `worker.js` cache with the other game files.
