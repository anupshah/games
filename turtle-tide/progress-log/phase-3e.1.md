# Phase 3e.1. Stronger signals and a real beak

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#review-of-phase-3e-2026-12-22) · [Progress log](#progress-log)

## Plan

**Goal** - Nobody misses the arrow or a low energy bar, and the turtle's mouth looks like a turtle's.

**Opus 5.6 · high** · Work solo. Run it after Phase 3f is committed and before Phase 3g, because it changes files that 3f also uses.

**What the player asked for** (2026-12-22, after playing Phase 3e)

- **Arrow** - It's better, but should throb a lot more. It's still too subtle to notice.
- **Energy bar** - The throbbing is a bit too subtle to notice.
- **Mouth** - Gasping is better, but the lower jaw doesn't look realistic, open or closed. It should look closer to a real turtle, perhaps with a beak, even though the style is simplified.
- **A speech bubble** - While the bar is red and the turtle looks back, once or on the second look, it says to find more fish for energy.
- **Both sides** - Keep looking back over the left or the right.
- **Off key** - It's good, and could go further. Exaggerate it slightly, so it's clear that something isn't right.
- **A sparkle** - The first fish after that could bring a sparkling sound.

**Choices made by the coordinator** (the player can change them)

- **A beak** - Real sea turtles have a horny beak and no teeth. The lower jaw is a firm, V-shaped piece that hinges at the back and fits inside the upper one. Study photographs of olive ridleys and other sea turtles, open and closed, before changing the model.
- **The start screen too** - The same head is used everywhere. Keep the friendly look the player approved: the soft eyes, the shell and the overall head shape. Show before and after pictures of the welcome pose, because this is the change the player was unsure about.
- **Clear but not alarming** - Amber should be noticed within a couple of seconds without looking for it, and red should be stronger still. The low oxygen warning stays the most urgent thing on screen.
- **The bubble comes from the turtle** - Show it beside the head, with words such as "More fish, please! I need energy". Show it on the second look back at red in a dive, and only for the first few dives. It gives way to low oxygen, danger and a race.
- **The sparkle is earned** - It plays only for the first fish after the music has gone clearly off key, along with the usual fish sound. The usual sound doesn't change.
- **Reduced motion** - Use brightness and colour in place of movement, and make that easy to notice too.

## Phase 3e.1 tasks

- [ ] Make the arrow throb much more, and check that it's noticed at both phone sizes. (Built, and seen in still pictures at both sizes. It needs a person to say whether it's noticed.)
- [x] Make the energy bar throb more at amber, and more again at red.
- [x] Study real turtle heads, then rebuild the jaw and beak. Compare the closed, half open and wide open mouth with photographs, from the front, the side and the player's view.
- [x] Compare the welcome pose, breathing and swimming with Phase 3e.
- [x] Add the speech bubble for a tired turtle.
- [x] Take the music further off key, then bring it back with a sparkle on the first fish.
- [ ] Player review.

**Pass when** a new player notices the arrow and a low bar without being told, and the open and closed mouth both look like a real sea turtle's.

## Waiting for the player

On the same Wi-Fi as the Mac:

- http://192.168.1.36:64587/turtle-tide.html is the ordinary game. Look at the start screen first.
- http://192.168.1.36:64587/turtle-tide.html?energy=20&guide=1 starts with a red bar and the arrow. Don't catch any fish at first. The turtle looks back, then looks back again and asks for fish, usually within 40 seconds.
- http://192.168.1.36:64587/turtle-tide.html?energy=33&guide=1 starts with an amber bar and the arrow.
- http://192.168.1.36:64587/turtle-tide.html?tired only shows the tired turtle, looking back every few seconds. The bubble comes on the second look, after about 11 seconds. It has no sound.

`guide=1` starts the arrow and the bubble again, as for a new player.

Things to try:

1. **The start screen.** Is the turtle still as friendly with a beak?
2. The tired face. Does it look worn out, or does it ever look like laughing?
3. The arrow. Did you notice it without looking for it? Is it too much now? A left arrow should always be on the left of the turtle, and a right arrow on the right.
4. The bar at amber, then at red. Did you notice each one, and is red clearly stronger?
5. The bubble. Is there time to read it, and is three dives about right?
6. **Listen to the music at red**, then catch a fish. Nobody has heard it, only measured it. Is it clearly wrong without being horrible? Can you hear the sparkle over the fish sound?
7. Turn on Reduce Motion on the phone. Are the arrow and the bar still easy to notice?
8. Play on a phone and look out for stutters. No frame times were measured in this phase.

## Changing it

| Name | Now | What it changes |
| --- | --- | --- |
| `--swell`, `--pace` on `#energy` in `style.css` | Amber 6% every 1.3 s, red 13% every .85 s | How much the bar grows, and how often |
| `--lit`, `--glow`, `--ring` there | Amber 82%, 14 px, 7 px. Red 100%, 30 px, 14 px | How much of it changes colour, its glow, and how far the ring spreads |
| `pound`, `flash`, `spread` in `style.css` | 36% bigger, gold, once a second | The arrow. Change `swell` in `arrow.js` to match `pound` |
| `slides`, `glide` in `arrow.js` | Up to 3 of its half widths up or down, 260 pixels a second | How far the arrow can slide to get clear of something, and how fast |
| `least`, `tiny` in `arrow.js` | 60%, 8 pixels | The smallest the arrow gets, and how small another fish has to look to stay behind it |
| `asking.words` in `effort.js` | "More fish, please! I need energy" | What the turtle says |
| `asking.look`, `again` | 2, 40 s | Which look back at red it first speaks on in a dive, and the shortest wait before it asks again |
| `asking.hold`, `read` | 4.6 s, 2.5 s | How long the bubble stays, and how long counts as said |
| `offKey` in `music.js` | Tune 38 flat and sways 16, chords 6 sharp and sway 8 | How far off key, in hundredths of a semitone |
| `drifting.plain` in `effort.js` | .6 | How far off key counts as clearly wrong, for the sparkle |
| `sparkle` in `audio.js` | .15 | Its notes and how loud it is |
| `widest`, `smile` in `beak.js` | .35 radians, .024 m | How far the jaw drops, and how far the mouth turns up |
| `upper`, `lower`, `hinge` in `beak.js` | | The size and shape of each half of the beak |

## Progress log

### 2026-12-22 · Before starting · What real heads look like

These come from looking at photographs on Wikimedia Commons, mostly of olive ridleys, Kemp's ridleys, loggerheads and green turtles. Nothing was downloaded or added to the project. Two searches found no text that describes an olive ridley's jaw, so this rests on the pictures.

- The upper beak is a smooth, pale plate of horn. It starts below the nostrils, drops almost straight, and ends in a small hook in the middle. ([An olive ridley](https://commons.wikimedia.org/wiki/File:Sea_turtle_head_(closeup).jpg))
- The lower jaw is paler, shallower and narrower. Its tip sits behind the hook, and its underside slopes back to the throat.
- From above or in front, the lower jaw is a clear V. ([A loggerhead's skull](https://commons.wikimedia.org/wiki/File:Caretta_caretta_scull.jpg))
- There are no lips or teeth. A thin dark line shows where the two halves meet. It runs back to a corner below or behind the eye, where the jaw hinges.
- The tongue is broad and flat.

### 2026-12-22 · Built

**The arrow** grows by about a third once a second, flashes from blue to gold, and sends out a ring. It's calmer once the turtle is lined up with a fish. A left arrow stays on the left of the turtle and a right arrow on the right. It slides up or down, or gets smaller for a moment, to keep clear of the turtle's head, the fish it points to and any animal. Up and down arrows use whichever side is clearer.

**The energy bar** grows, changes colour and sends out a ring. Amber fills with orange. Red fills completely, moves more than twice as far and is quicker. It keeps still during the low oxygen warning, so that stays the most urgent thing on screen.

**The beak** has a horn-coloured upper half with a small hook, and a separate V-shaped lower jaw that closes inside it and turns at the corners of the mouth. The mouth has a pink and dark lining and a flat tongue.

**The bubble** says "More fish, please! I need energy" above the turtle's head, on its second look back at red in a dive. The arrow waits for it. Low oxygen, an animal, a rainbow fish or a race ends it at once, and the turtle asks again on its next look.

**The music** puts the tune flat and the chords slightly sharp. The next fish plays its usual sound and a run of tiny bells, and the tune comes back.

**Choices made**

- The turtle holds its head a little higher on the start screen and in the countdown. The camera is above it, and without this the beak hides its smile.
- The corners of the mouth drop when it's worn out, and the jaw opens about 20 degrees. With a wider jaw it looked like laughing.
- Only dives where the bubble stayed long enough to read count towards the three. Someone who has already played a lot still sees it.
- With reduced motion the turtle still asks for fish, but without turning round. The arrow and bar change colour at the same speed and don't move.
- The sparkle needs Music on. Without it there's no tune to bring back.
- A tired turtle that catches one fish and stays at red goes off key again after about 5 seconds, so the next fish can sparkle too.

**Still not right about the face**

- There's a hard edge where the beak meets the cheek, most of all from the side with the mouth open. A real turtle has a soft fold of skin there.
- From straight in front with the mouth wide open, tiny pale slivers show at the corners of the mouth. They weren't visible at the size the turtle has in the game.
- The eyes are much bigger, and the mouth turns up more, than on a real turtle. That's on purpose, to keep it friendly.

**Checked**

- All 341 tests pass. New ones cover how the jaw fits and hinges, the throbs, the bubble, the sparkle and when each gives way. The new and changed test files each passed 20 times in a row. The tests for the bubble and the sparkle use a dive with nothing else in it and fixed random numbers, because a fish, an animal or a race ends the bubble early, as it should.
- Played by a script in the built-in browser at 390 x 844 and 844 x 390, with no page errors. Between the two sizes that covered the start screen, the arrow, amber and red, two looks back with the bubble, low oxygen, a breath, a race, pause, Finish, a replay and reduced motion. The race was played only in landscape, and pause, Finish and the replay mostly in portrait.
- The throbs were looked at as still pictures at chosen moments. Nobody has watched them move. Reduced motion was switched on by changing the page, not with a phone's own setting.
- The first fish after the music goes off key was checked in the tests, with the sound measured separately.
- Compared with the build before this phase, swimming looks the same. A scripted dive reached its breath at the same second, with the same fish and energy.
- In the rendered music the tune is about 33 hundredths of a semitone flat, up from 21, and 54 at the furthest. The chords are within about 2 of their usual pitch in the middle of their sway. The level is unchanged.
- The sparkle starts a tenth of a second after the fish sound and lasts about .8 seconds. Its peak is .13, the same as the rainbow fish's sound, and one fish is .44.

**Not checked:** a real phone, how it sounds, whether a new player notices the arrow and the bar, and frame times.

### 2026-12-22 · Which side the arrow is on

A left arrow on the right of the turtle points back at the turtle, which is a mixed message for a child. A script played 15 whole dives at each size: five seas, each with a player who follows the arrow, one who wanders and one who never steers. It noted the arrow 20 times a second. The first column is the arrow that moved to the other side whenever a fish was behind it.

| | Changes sides for a fish | Stays on its own side |
| --- | --- | --- |
| Left arrow on the left, 390 x 844 | 64% (1,713 of 2,690) | 100% (2,224 of 2,224) |
| Right arrow on the right, 390 x 844 | 51% (1,284 of 2,508) | 100% (2,484 of 2,484) |
| Left arrow on the left, 844 x 390 | 47% (1,015 of 2,171) | 100% (2,302 of 2,302) |
| Right arrow on the right, 844 x 390 | 65% (1,325 of 2,027) | 100% (2,268 of 2,268) |
| Over the fish it points to | 67 of 16,986 | 4 of 17,449 |
| Over another fish wider than about 24 pixels | 113 | 49 |
| Over the turtle's head or the instruments | 0 | 0 |
| Over an animal | 0 | 2 |

- The arrow was smaller than usual in 1% of the samples.
- The two over an animal were one jellyfish, 35 m away in the haze on a sideways phone. The arrow was clear of it in under a tenth of a second.
- To go from left to right it fades out on one side and in on the other, which takes .4 seconds.
- The new tests fail with the first column's arrow. Both test files that use the arrow passed 20 times in a row.
- There were no page errors. Nobody has tried it on a real phone.
