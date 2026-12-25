# Phase 3a. Settings and matching bars

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Goal** - Any button or future settings panel can change Music or Sound by setting one value, and the two bars look like a pair.

**Sonnet 5.6 · medium** · Work solo.

**What the player agreed to** (2026-12-22, after playing Phase 2.4)

- **Settings** - `music` and `sound` stay in `state.js`. A button only changes the value. Saving it, the button's label and the audio each react by watching the state, as `bindSetting` in `meadow-hop/audio.js` does. The audio works out what should play from the settings and the phase, so `main.js` no longer starts or stops it in several places.
- **No change to hear** - What plays, and when, stays exactly as it is. That includes the start screen, where browsers block sound until the first tap. The player doesn't want a "Tap for music" line.
- **Left out** - Movement, oxygen and energy. They have their own files and change many times a second.
- **Bars** - One design used for both Oxygen and Energy, with the same text size and height, and the label and number above the bar. Energy keeps its lightning bolt.
- **Energy number** - 0 to 100 with no unit, for example "Energy 40". A dive starts at 40, each fish adds 5 and it never falls below 20.
- **Energy colours** - Green at 40 and above, amber from 25 to 39 and soft red below 25. No throbbing or flashing, because that means "go up now" on the oxygen warning.
- **"speed" on the start screen** - A soft coral pink. "energy" and "oxygen" keep the colours that match their bars.

## Phase 3a tasks

- [x] Write tests for when music and sound start and stop in every phase, before changing the code. Then move saving, labels and audio to watch the state.
- [x] Use one bar design for Oxygen and Energy, with the energy number and colours.
- [x] Give "speed" its own colour.
- [x] Check both bars, the low oxygen warning and the pause screen at upright and sideways phone sizes. The warning must not cover the turtle.
- [x] Player review: are the bars easy to read, and do the energy colours help?

**Pass when** Music and Sound behave as before, each is set in one place, and both bars can be read at a glance on a phone.

## Waiting for the player

Built and checked in the desktop browser. Nobody has heard it, and it hasn't been on a phone. Open <http://192.168.1.36:64470/turtle-tide.html> on a phone on the same Wi-Fi.

1. **Sound starts** - Open the page and don't touch it. It should be silent. Tap the water and the ocean and music should start.
2. **Sound and music** - Press Sound off, then on, then the same with Music. Do it on the start screen and on the pause screen. Then reload and check the buttons remember. It should all behave as it did before.
3. **Leaving** - Switch to another app during a dive and on the start screen. It should go quiet, and come back on your next tap (or Keep swimming).
4. **Bars** - Swim a dive with the phone upright, then sideways. Can you read both bars at a glance?
5. **Energy colours** - Catch a few fish, then swim without catching any. The bar goes amber below 40 and soft red below 25 (about a minute without fish). Do the colours help?
6. **Amber at the start** - A dive starts at a green 40 and turns to an amber 39 after about a second if no fish has been caught. Is that fine, or should the green start lower (say 35)?

## Progress log

### 2026-12-22 - Built

**Settings**

- A button only sets `music` or `sound` in the state. `preferences.js` saves it, `hud.js` labels the button and `audio.js` starts or stops the sound, each by watching the state.
- `audio.js` watches `phase` too, so `main.js` no longer mutes it when the phase changes or a break starts.
- `main.js` still calls `audio.unlock()` for a tap or key press, and `audio.mute()` when the game is paused or loses focus. The state doesn't record either of those, and a browser only allows sound after a tap.
- A setting changed before the game has ever called `unlock` starts nothing, which keeps study views silent.

**Bars**

- Both bars have the label and number on top and the gauge below, at the same text size and height.
- Upright they're stacked, 40 pixels each. That makes the top of the screen 14 pixels taller than before, so the low oxygen warning is 14 pixels lower. Its words, look and timing are the same.
- From 700 pixels wide, and on short sideways screens from 540 wide, they're side by side at 44 pixels.
- The energy number is the level rounded to a whole number. The colour thresholds are `plenty` and `short` in `energy.js`.
- "speed" on the start screen is coral pink. "energy" stays green, which matches the bar when it has plenty.

**Tests**

- `tests/settings.test.mjs` runs the real game loop, audio and music against a fake Web Audio that stays silent until a tap. Its first 19 tests passed on the code before the change and pass unchanged after it.
- Added there: a setting changed only in the state, and opening the game saving nothing over the loaded settings. Added to `hud.test.mjs`: the energy number and colours.
- The stand-in game in `audio.test.mjs` and `music.test.mjs` needed an empty `watch()`.
- 210 tests pass.

**Browser checks**

- Looked at 320 x 568, 390 x 844, 568 x 320, 844 x 390 and 1280 x 800, with the low oxygen warning and the pause screen. The warning didn't touch the turtle or cover the bars.
- Played a start, catches, all three energy colours (two of them by holding the level in the console), low oxygen, a breath, pause, Finish, out of oxygen and replay. Animals were switched off in the console for the long swims.
- Measured the output at 844 x 390 with an analyser: music only 0.050, both 0.052, ocean only 0.022 and both off 0.000 on the start screen, then 0.080 playing, 0.000 paused and 0.050 after resuming. These only show whether something is playing.
- Not checked: a real phone, a child, a screen reader, or a session break in the browser (the tests cover it).

**Preview** - A copy of the game in `/tmp/turtle-3a-a`, served on port 64470. It's the uncommitted Phase 3a build on top of `661a94c`.
