# Phase 3n. Learning to play

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#learning-to-play-2026-12-23) · [Progress log](#progress-log)

## Plan

**Goal** - Someone new can turn, dive and come up for air within their first minute, without stopping to read.

**Opus 5.6 · medium** · Work solo. Explore first, show the player some choices, and build the one they pick.

**What the player asked for** (2026-12-23)

- More guidance on finding your way up and down, because it can be confusing.
- Words such as "pull back to go up" and "go forward to dive".
- A look at how games usually teach this, ideally as a natural part of playing.

**What stays the same**

- **The controls** - Up dives and down rises, for keys, dragging and tilting. The player chose this and finds it natural, so this phase only changes how it's explained. Don't suggest swapping it.
- **The turtle can always reach air**, and the low oxygen warning comes before any lesson.

**What the game teaches now**

- The start screen shows the keys, or "Drag to steer. Up dives, down rises." on a phone. It only mentions tilting when that's on.
- "Swim into the gold fish!" and "Follow the arrow to a fish!" come up in the first dives, then a warning for each kind of danger, "Swim up for air" and the tired turtle asking for fish.
- Nothing in the dive itself teaches diving and rising.
- The arrow to a fish points up when the fish is above, but pressing up dives. This may be part of the confusion.

**Ideas to compare**

- **Forward and back** - "Push forward to dive, pull back to rise". It fits tilting, dragging and the arrow keys, and is how a plane is flown. Try it against the words there now, with people who haven't played.
- **Learn by doing** - The first dive has a few small steps that wait for the player: turn to a fish, push forward to one below, then pull back to the surface for a breath. Each one ends as soon as it's done, and none needs a button press to carry on.
- **Show it with the turtle** - A see-through hand or key moves the way the player should, while the turtle does the same.
- **Someone to follow** - A friendly fish or a baby turtle goes first, down and then up, so the sea teaches it and not a sign.
- **Help only when it's needed** - Someone who already plays well sees nothing. Someone who keeps going the wrong way sees the words again.

## Phase 3n tasks

- [x] Look at how a few well-known games for children teach moving up and down, and write a short list of what works, with sources.
- [x] Decide what to do about an arrow that points up while the key for it is down.
- [x] Make two or three versions that the player can try from links, on a phone and a keyboard.
- [x] **Stop here and ask the player which one they like.** They chose the picture, and said it may vanish too soon.
- [ ] Build it, with keys, dragging and tilting each using their own words.
- [ ] Add a way to skip it, and to see it again later.
- [ ] Check it with a screen reader's text, reduced motion, and at 320 x 568.
- [ ] Check that a first dive is still gentle and that low oxygen comes first.
- [ ] Player review, ideally with someone who hasn't played before.

**Pass when** a child who has never played dives, catches a fish and comes up for air without being told how.

## Waiting for the player

Which way of teaching do you like? Add one of these to the end of the game's address, such as `turtle-tide.html?try=learn1`. They work with keys, dragging and tilting, and save nothing. To start again, reload the page.

- **`?try=learn1`, a picture by the turtle.** Do nothing for a second or two and it shows what to do. Then dive the wrong way on purpose.
  - Does the picture make it clear that pushing forward dives?
  - Is it in a good place, or does your thumb cover it?
- **`?try=learn2`, a baby turtle to follow.** It goes first and says a few words. The picture only comes if you wait about six seconds or go the wrong way.
  - Would a child follow it without being told what to press?
  - Would you like it to come back later in the game?
- **`?try=learn3`, rings to swim through.** There are no words unless you need help.
  - Is it clear that you should swim through the rings?
  - Do they feel like part of the sea?

It would help most to watch someone who hasn't played before, without telling them anything. Two of these can also be put together, such as the baby turtle with the picture coming sooner.

## Progress log

### 2026-12-24 - What other games do, and the arrow

All of this is from reading, not from playing the games.

- **Let the player choose which way up is.** In Star Fox 64, pushing the stick up made the ship go down. Nintendo's own team was split over it, and the 3DS version lets the player choose. ([Iwata Asks, Star Fox 64 3D](https://www.nintendo.com/en-gb/Iwata-Asks/Iwata-Asks-Star-Fox-64/Vol-1-Star-Fox-64-3D/7-It-Feels-Great-to-Play-with-the-Gyro-Sensor/7-It-Feels-Great-to-Play-with-the-Gyro-Sensor-221136.html)) So other people have been confused by this too. Our player has already chosen, so we only explain it.
- **Practise flying first, somewhere safe.** The same game gives the player a chance to practise flying before the first mission. ([Star Fox 64 3D manual, page 7](https://www.nintendo.com/eu/media/downloads/games_8/emanuals/nintendo_3ds_2/star_fox_64_3d/ElectronicManual_Nintendo3DS_Starfox643D_EN.pdf))
- **Make the first stretch the lesson.** Miyamoto wanted the first level of Super Mario Bros. to let players "gradually and naturally understand what they're doing". ([Game Developer](https://gamedeveloper.com/design/how-miyamoto-built-i-super-mario-bros-i-legendary-world-1-1))
- **One thing at a time, by doing it.** Apple's advice for games is short, clear words, one step at a time, letting players show they can do it, and a way to skip it and see it again. ([Apple, Onboarding for games](https://developer.apple.com/app-store/onboarding-for-games/))
- **Don't rely on reading.** Google's advice for children's apps is to use pictures and sound with words, because many can't read yet, and to point the way with arrows, highlights or something that pulses. ([Google, Designing engaging apps](https://developers.google.com/building-for-kids/designing-engaging-apps))
- **A moving hand works from about four.** In a study of 34 children aged two to five, no two-year-old understood a cartoon hand that shows a movement, and by four most did at once. Plain drawings that look like the real thing worked better than decorated ones. ([Hiniker and others, 2016](https://faculty.washington.edu/alexisr/HiddenSymbols.pdf))

I looked for how Endless Ocean, ABZÛ and Ecco the Dolphin teach diving, and for a proper account of the Subway Surfers and Temple Run tutorials. I found no source good enough to use.

**The arrow that points up while the key for it is down**

- An arrow in the water always means a place: up is towards the surface. That stays as it is.
- What to do with a hand is never shown as an arrow alone. It's shown as the real thing being moved: a thumb on a phone, a key being pressed, or a phone being tilted.
- That picture lies flat, as if on a table, so its far edge is further away. Moving towards the far edge then looks like pushing forward, and not like going up.
- The words say the movement first and then what happens: "Push forward to dive", "Pull back to go up".
- If the player likes this, the later part of the phase can put the same small picture under the guide's bubble when it points up or down. The ordinary game's arrow hasn't changed.

**What's next** - Three versions: the picture by the turtle (`learn1`), a baby turtle to follow (`learn2`) and rings to swim through (`learn3`). The steps and their values go in `lesson.js`, and the drawing in `lesson-view.js`.

### 2026-12-24 - Three versions to try

**What they share**

- Four steps: turn, dive, catch a fish and come up for a breath. Each ends as soon as it's done, and the next starts half a second later.
- Going the wrong way for 0.6 seconds brings the picture at once, with "Other way!".
- A step that isn't done in 16 seconds is left, so nobody is stuck and all four are over before oxygen is low.
- Low oxygen, danger and the start of a breath hide the lesson. It carries on afterwards.
- The guide's arrow, other animals, races, "What is this?" boxes, challenges and the compass wait until it's over.

**How they differ**

- **`learn1`** shows a small picture after 1.3 seconds: a thumb, the keys or a phone, with a turtle doing what that does. Someone who has already climbed by themselves skips the last step.
- **`learn2`** has a baby turtle that goes first. The picture comes after 6 seconds.
- **`learn3`** has rings of bubbles, 1.5 metres in radius. The last is partly out of the water, so that aiming for it reaches the air. The picture comes after 6 seconds.

**Choices made while testing**

- Going up before the first dive doesn't count as knowing how to go up, because it may be a mistake.
- The baby's words go below it on the way down, so they don't cover the player's turtle.
- The ring to turn to only counts if the player steered.

**Results**

- All 831 tests pass. The new ones use the real swimming: someone who does what's shown, someone who does nothing, someone who goes the wrong way, someone who can already play, and low oxygen.
- In the browser, a script that follows what's shown finishes `learn1` in about 19 seconds, `learn2` in 12 and `learn3` in 11 to 13. A child will take longer.
- Every step of all three was looked at with dragging at 390 x 844 and keys at 844 x 390. `learn1` was also tried the other way round.
- At 320 x 568 with reduced motion, `learn1` was tried with dragging, and `learn2` and `learn3` with keys. Nothing overlapped the bars or went off the screen.
- Tilting was tried with a pretend sensor, for `learn1` only.
- Low oxygen on the screen was tried with `learn2`, in a copy where each step waits longer.
- The script for each frame takes about 5 ms with or without a lesson, on a computer. That leaves out the graphics card's time.
- The ordinary game makes no lesson and doesn't load its styles.

**Not checked** - Nobody has heard it. It hasn't been tried on a real phone, with real tilting, or by someone new to the game.

**New files to cache in Phase 6** - `lesson.js`, `lesson-view.js` and `lesson.css`.

**What's next** - Stop until the player chooses. Then build that one, take the others out of `lesson.js` and `lesson-view.js`, and add a way to skip it and see it again.

### 2026-12-24 - Code review

Read `lesson.js` and `lesson-view.js` only for whether they can affect the ordinary game, and for serious bugs. Without one of the three links no lesson is made, nothing is drawn and the styles aren't loaded. Nothing was changed.
