# Phase 3j. Come back to a dive

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#new-idea-learning-about-the-animals-and-coming-back-to-a-dive-2026-12-22) · [Progress log](#progress-log)

## Plan

**Goal** - A paused dive is still there after closing the page, even the next day.

**Opus 5.6 · medium** · Work solo. The player gave the go-ahead on 2026-12-22.

**What the player asked for** (2026-12-22)

- A paused game can be resumed the next day or later, back in the same scene.

**Choices made by the coordinator** (the player can change them)

- **Save a short description, not the scene** - The reefs are always built in the same places from the same starting numbers. The turtle's position, direction and speed, the time in the dive, oxygen, energy, score and the fish already caught are enough to build the same view again.
- **Animals start afresh** - A dive comes back with no dangerous animal near, and with a quiet spell before the next one. Nobody should return to a shark in front of them. A race or a pearl in progress ends.
- **A gentle return** - Show the paused scene with "Welcome back! Carry on with your dive?", and offer Carry on or New dive. Count 3, 2, 1 before moving. Never bring a dive back during the low oxygen warning with less than 20 seconds left.
- **When it saves** - On pause, when the page is hidden, and every few seconds during a dive, because a phone can close a page without warning.
- **One dive only** - The newest replaces the last. It's removed when the dive ends or a new one starts, so a dive can't be scored twice.
- **Safe with old saves** - Give the save a version number. Ignore one that's damaged, or that an update has made out of date, and start normally.

## Phase 3j tasks

- [x] Save and restore the dive, with everything about saving in one module.
- [x] Check that the restored view matches a picture taken before closing the page, near the start, by a reef and far out.
- [x] Add the welcome back choice, for touch, keyboard and screen readers.
- [x] Decide how the ten minute session works after a long gap. Today its timer is lost when the tab closes.
- [x] Carry on in the same dive after the one minute break, with the same place, score and energy. The player asked for this on 2026-12-23. Today the break ends the dive and the next one starts by the beach. Save the score once, when the dive really ends.
- [x] Test pause, a sudden close, two tabs, private browsing, full storage, a damaged save and an old version.
- [ ] Player review.

**Pass when** a dive closed on one day opens on another in the same place, with the same score, oxygen and energy, and carries on safely.

## Waiting for the player

Use the game's own address with nothing after `turtle-tide.html`, because the links for trying things don't save.

- [ ] **Close and come back** - Swim to a reef, pause, close the tab, and open the game again. It should say "Welcome back!" with the same reef behind it. Tap Carry on.
- [ ] **A sudden close on a phone** - In the middle of a dive, swipe the browser away without pausing. Open the game again. Nothing you've caught should be missing.
- [ ] **New dive** - Close and open again, then tap New dive. Is it clear that the dive will end? Would a young child understand it?
- [ ] **The next day** - Leave a dive paused overnight. It should still be there, with a fresh ten minutes.
- [ ] **The break** - Play for ten minutes. After the minute's break, tap Carry on. You should be in the same place with the same score.
- [ ] **Fresh time after a rest** - Is 10 minutes away the right length before the ten minutes start again?
- [ ] **Best scores** - A dive can now go on after a break, so scores can get much higher than the old ones. Is that all right?

## Progress log

### 2026-12-24 - Built

A paused dive is still there after closing the page, and the same dive carries on after the break. Everything about saving is in `saved-dive.js`, with its tests in `tests/saved-dive.test.mjs`.

**What's saved** - Place, direction, depth, oxygen, energy, score, the fish already caught, how long the dive has lasted, and the number that decides what lives around the reefs. Speed follows from energy, so it isn't saved. The places on the map are still saved on their own, and now also every few seconds.

**When** - On a pause, when the page is hidden, after each catch and every 5 seconds. One save took 0.01 ms with 30 fish caught, 0.03 ms with 300 and 0.16 ms with 3,000, on a computer. The slowest of 200 was 0.5 ms. It remembers 3,000 caught fish, which is 56 KB.

**Coming back**

- The turtle starts out of any rock, coral or wreck, with at least 30 seconds of oxygen. Reaching the top from the deepest water takes less than 10.
- All the animals start afresh. The first dangerous one waits 45 seconds, as in a new dive. Harmless ones can come sooner.
- After "3, 2, 1" the turtle carries on under the water, without the opening breath. The numbers are higher on the screen then, to keep off the turtle.
- New dive asks "New dive? This dive with 12 fish will end." first. Carry on is the big button both times, and Escape goes back. A second tap within 0.7 seconds doesn't count, so a double tap can't end the dive. The old dive's fish go into the best scores.

**The ten minutes and the break**

- The time is now kept for the whole browser, so closing the page or opening another tab doesn't skip the break. It used to be kept for each tab.
- After 10 minutes or more away, the next session starts with a fresh ten minutes. After a shorter time it carries on from where it was. A page that closes without warning loses 5 seconds of its time at most.
- The break is still a minute, and it no longer ends the dive. The dive is scored once, when it really ends, so one dive can now last through several sessions and reach higher scores.
- Damaged times, a changed clock or blocked storage start a normal session. The "Clock unavailable" screen is gone.

**More than one page** - Only one page has the dive. If another one has carried on with it or ended it, the first tap in the old page shows what there is now, and nothing is counted twice.

**Links for trying things** - Any address with something after the `?` never saves, brings back or ends the player's dive, and keeps its own ten minutes in its own tab. After its break the same dive carries on there too. Those links still add to the best scores, as before.

**When an update moves the reefs or the fish** - Add one to `version` in `saved-dive.js`. Saved dives from before are then left out, and a best score from one still counts.

**The "Swim!" that stayed on the screen** - The real game can't do that. The word goes when a short fade ends, and the hidden browser pane holds the fade back. In the real game, hiding the page or switching away stops the dive or the countdown, which removes the word at once. There was already a test for that, so nothing was changed.

**Checked in a browser**, with sizes set in the pane - The view before closing and after coming back was the same near the start, by a reef and 517 m out, except for things that move, such as light, bubbles and small fish. The choice fits at 320 x 568, 390 x 844 and 844 x 390. The keyboard works, and the main button's description for a screen reader has the title and the question. A real break was closed in the middle and opened again, and the dive carried on after it. There were no errors.

**Checked only in tests** - Two pages, blocked and full storage, damaged and old saves, and sudden closes. Not checked: a real phone, a real screen reader, reduced motion in a browser, or how anything sounds.

### 2026-12-24 - The question is beside the buttons

The player tried it on a phone and didn't see "This dive with 12 fish will end." It was at the top of the screen, and their eyes were on the buttons at the bottom.

- **New dive** - Pressing it opens a light box just above the buttons: "New dive? This dive with 12 fish will end." It's the same colour as the turtle's speech bubble, so it stands out from the water.
- **Coming back** - "Carry on with your dive?" is above the buttons too. Only "Welcome back!" is still at the top.
- **The number of fish** - It hides while the question shows, because the question says it.

**For later screens** - Put a question or a warning about a button beside that button, not at the top.

### 2026-12-24 - Code review

Read `saved-dive.js`, `session.js`, and the parts of `main.js` that save a dive, bring it back and take a break.

- **Fixed** - A damaged save with an impossibly large score froze the page as it opened, because the game counted up to that score. A score over a million is now treated as damage, like the other values.
- **Checked by breaking it** - The tests notice when a dive can come back with too little oxygen.
