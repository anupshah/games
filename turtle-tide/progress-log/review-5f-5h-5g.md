# Review of phases 5f, 5h and 5g

The code that changed from 5972f6e to 3d6b0c1: harder fast rides, other turtles, the great current and "only the best try counts". Reviewed on 2026-12-24.

`review-notes/` has no notes for version 5972f6e. All twelve there are for 5f784ea.

## 1. `rides.js`, `way.js` and their part of `main.js`

- **Fixed: words could cover a jellyfish on ride 3** (`rides.js`, `#float`, used by `inTheWay` in `main.js`). A message by the turtle is meant to keep off the jellyfish near it. The ones on a ride had no distance and no pitch, so they were never counted. It matters most for the words after leaving a second try. Sure: a script showed the missing values. The test is in `tests/rides.test.mjs`.
- **Nothing found** in the best try counts. I read through a first try left early and then tried again, a first try with no fish, a later ring for the same ride, and a dive saved during a second try.
- **Nothing found** about the ten minutes. A stand-in player steering at random took at most 57 seconds for a ride, in 75 rides. A ring goes at 75 seconds left, and Try again at 85. Many pauses in one ride weren't tried.

## 2. `current.js`, `current-bodies.js`, `vortex.js` and their part of `main.js`

- **Fixed: a whale could ask for a look at its face during a ride in the current** (`main.js`, `faraway.pace`). Humpbacks more than 40 metres away don't stop the current from taking the turtle. If it then went past one, "Swim up to the whale's face" could show. The code would have let the view swing round to the whale too. A race stops both, and now the current does. Sure about the words, which a script showed with a whale moved beside the turtle. It's rare in a real dive, and I haven't seen it happen by itself. The test is in `tests/main.test.mjs`.
- **New test, no bug: visitors leaving.** Dolphins and other turtles leave at once when the current takes the player, and are gone within 25 seconds.
- **Nothing found** in the rest:
  - Six simulated dives were put into the current at up to five places each, and nothing else was about while it carried the turtle.
  - Running out of air in it ends the dive, and the next dive starts without it.
  - By reading: litter, a net, the guide, sharks and ships that are due, a dive saved in it, and reduced motion.
- **For the coordinator:** humpbacks can still be in the current's way, because only ones within 40 metres stop it. The turtle would be nudged round one. I didn't test that.

## 3. `turtles.js`, `turtle-bodies.js`, `zap.js`, `zap-body.js` and `ride-bodies.js`

Nothing found, by reading and with the simulated visits above. I checked when the turtles come and go, their turns with the dolphins, the way up to air, the zap in a ride and before the end of a dive, a pause or a new dive during it, and that nothing drawn is added again and again.

## 4. `audio.js`, `hud.js`, `saved-dive.js`, `chart.js`, `tank.js`, `hints.js`, `style.css` and `turtle-tide.html`

Nothing found, by reading only. I checked that the rushing water stops at a pause, at the end of a dive and with the sound off, that the Try again button and the veil never stay on the screen, that older saved dives still open, and that the current is kept on the map.

## Not checked

The game wasn't opened in a browser, so nothing drawn was looked at. Nobody has heard the sounds, and no phone was used.

## Tests

All the tests together after the fixes: 1031 in 69 files, none failed. The tests for the two fixes fail on the code from before them.
