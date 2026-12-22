# Phase 3e. Clearer bars, hints and a tired turtle

[Overview and handoff](../PLAN.md) · [The player's review](review-after-3d.md) · [Progress log](#progress-log)

## Plan

**Goal** - The screen explains itself, and a tired turtle really looks worn out.

**Opus 5.6 · medium** · Work solo.

Read the player's own words in [the review](review-after-3d.md) first. They win over this plan where the two differ.

**What the player asked for** (2026-12-22, after playing Phase 3d)

- **Matching pills** - The session time is smaller than the other items in its row. Every item there should use one shared set of pill styles, so they all have the same height and text size.
- **Energy bar** - It throbs at amber, and more strongly at red.
- **Arrow guide** - The arrow was rarely seen and its meaning wasn't clear. It needs text with it.
- **Looking back, the face** - The pink blush blends in smoothly. The mouth is open in a gasp. The eyes look anguished.
- **Looking back, the music** - It starts to drift off key as the turtle gets tired.
- **Air** - 90 seconds is right for now. It must stay easy to change.
- **Looking back, how often** (answered after 3e was first built) - "Tired turtle looking back sooner - yes please. Maybe more frequently also? In real game a child isn't going to do that too often, so frequency being bit more is probably not too annoying".
- **Up and down keys** (answered at the same time) - They stay as they are: up dives and down rises. It feels natural to the player.

**Choices made by the coordinator** (the player can change them)

- **One hint line** - Build one short line of text on screen that later phases can use too, with a priority so a low oxygen warning always wins. The arrow is its first use, with words such as "Follow the arrow to a fish!".
- **When the arrow shows** - It lasts for the first 20 fish instead of 10. Find out why it was rarely seen in ordinary play, and fix that.
- **Green from 35** - A dive starts at 40 energy, so with green from 40 the bar would start throbbing after about a second.
- **Gasping is a look, not a sound** - The low oxygen warning keeps its own sound and stays the more urgent of the two.
- **Off key stays pleasant** - A slight, slow drift in pitch that grows with tiredness and clears soon after a fish. Look at how Meadow Hop handles its tired and poorly rabbit.
- **Reduced motion** - The bar changes brightness slowly or stays still instead of throbbing.

## Phase 3e tasks

- [x] Give the row of pills one shared style, and check the row at 320, 390 and 844 pixels wide.
- [x] Make the energy bar throb at amber and more at red, without distracting from low oxygen.
- [x] Add the shared hint line and use it with the arrow. Check that the arrow is seen in an ordinary first dive.
- [x] Rework the tired face: smooth blush, open mouth, anguished eyes. Compare close-up pictures and the player's view with Phase 3d.
- [x] Let the music drift off key with tiredness, with no clicks and a clean return.
- [x] Check that `capacity` in `air.js` is the only place that sets the air, including text, bars and tests.
- [x] Let the tired turtle look back below 33 energy and more often, with the arrow and anything urgent still first.
- [x] Keep the up and down keys, and check that the words on screen match them.
- [ ] Player review.

**Pass when** a new player understands the arrow without help, the row of pills matches, and a tired turtle is plain to see and hear.

## Waiting for the player

Built and checked in the desktop browser. Nobody has listened to it or tried it on a phone. Scores belong to each address, so this preview starts with none.

1. **Meet the arrow** - Open <http://192.168.1.36:64532/turtle-tide.html?guide> on a phone on the same Wi-Fi and play. `?guide` starts the lesson again. Do you see the arrow, and do its words make sense? It turns into a small fish when you're heading the right way. Is that clear?
2. **Look at the top row** - Do all the pills match now, held upright and sideways?
3. **Get tired** - Open <http://192.168.1.36:64532/turtle-tide.html?energy=36>. The dive starts just above amber. Swim without catching fish and the bar throbs at amber within a few seconds, then more at red below 25. Is red strong enough, and is amber gentle enough?
4. **See the tired face** - Open <http://192.168.1.36:64532/turtle-tide.html?energy=33> and avoid the fish. The turtle looks back after 3 to 7 seconds, then about every 15 seconds while it's tired. Is that often enough, or too often? Is the blush smooth, and does it look worn out rather than cross or frightening?
5. **Listen to the tired music** - Open <http://192.168.1.36:64532/turtle-tide.html?energy=24> with Music on and avoid the fish. The tune drifts slightly flat over a few seconds. Then catch a fish, and it should come back in tune at once. Is it too much, too little, or unpleasant?
6. **Run low on oxygen while tired** - The bar stops throbbing and the music is in tune, so the warning stands out. Does it?
7. **Watch a child** - Give a child the `?guide` address without explaining. Do they follow the arrow?

A dive with `?energy` counts for the best score and the top 10, like `?pearl`.

## Changing it

| Name | Where | Now | What it changes |
| --- | --- | --- | --- |
| `capacity` | `air.js` | 90 s | The air. Text, bars and tests all follow it |
| `plenty`, `short` | `energy.js` | 35, 25 | Green from the first, red below the second |
| `--swell`, `--glow`, `--pace` | `#energy` in `style.css` | Amber 2.5%, 9px, 1.7 s. Red 5.5%, 20px, .95 s | How far, how brightly and how fast the bar throbs |
| `--tall` | `.instruments` in `style.css` | 44px | The height of every pill in the row |
| `guiding.enough` | `catching.js` | 20 fish | How long the lesson lasts |
| `guiding.words` | `catching.js` | 8 s | How long the words stay, in each dive |
| `guiding.hold`, `rest` | `catching.js` | .5 s, .8 s | The shortest time for one arrow, and between arrows |
| `least` | `hints.js` | 1.2 s | The shortest time a hint stays |
| `drifting.energy` | `effort.js` | 22 and 35 | Furthest off key at the first, in tune from the second |
| `drifting.away`, `back` | `effort.js` | 2.5 s, .4 s | How slowly it drifts, and how quickly it returns |
| `offKey` | `music.js` | Tune 22 flat, swaying by 12. Chords swaying by 6 | How far off key, in hundredths of a semitone |
| `lookingBack.below` | `effort.js` | Energy 33 | It only looks back below this. It was 25 in 3c |
| `lookingBack.every` | `effort.js` | 9 to 14 s | The wait from one look back to the next. It was 14 to 22 s |
| `lookingBack.patience` | `effort.js` | 4 s | How much longer a look back waits while an arrow points |
| `gasping` | `turtle.js` | 6.2 | How fast the mouth gasps |

`?energy=` takes a number from 20 to 100 and starts every dive with it.

## Progress log

### 2026-12-22 - Built

**Why the arrow was rarely seen** - Two causes, both measured by playing the 3d build with a script.

- It hid whenever the turtle was lined up with a fish, which is most of the time for anyone who steers. It also hid when there were fish on both sides of the bubble.
- The lesson ended quickly. A quick player caught 10 fish in 8.1 seconds and saw the arrow for .6 of a second. A player who reacts half a second late took 23.8 seconds and saw it in flashes of about a third of a second.

**The arrow now**

- The bubble stays while there's a fish to swim to. It shows a gold fish when the turtle is lined up, and an arrow when it needs to turn.
- The quick player sees it for 17.3 of the 21.1 seconds the lesson takes. The late one sees it for 26.1 of 38.8 seconds. Both first see it about a second into the measured part of the dive.
- The words are "Follow the arrow to a fish!" from the first arrow, and "Swim into the gold fish!" before it. They stay for 8 seconds a dive.
- The bubble is a little larger, and stays below the bars and the hint.
- A player whose saved lesson stopped at 10 carries on to 20. A best score of 20 or more counts as finished.

**The hint line** - `hints.js` holds one line of text. Later phases call `hints.say('treat', ...)` or `hints.say('danger', ...)`, and danger wins over a treat, which wins over the guide. Low oxygen, a breath, the first dive and "You've got it!" clear it at once.

**The row** - One `.pill` style covers every rounded panel. In the row, each is 44 px high with the same text size. It fits at 320, 390 and 844 px wide, including "90s", "30.0 m", 888 fish and 100 energy at 320 px.

**The energy bar** - It keeps still during a low oxygen warning. With reduced motion it only changes brightness, over 4 seconds.

**The face**

- The blush fades out smoothly across the cheeks. The jaw drops, with a dark red mouth and a tongue that move as it gasps. Raised inner brows and sloping lids make the eyes look worried. My first versions looked angry or smiling, so I redid them.
- I compared close-ups and the player's view with 3d. Away from a look back the face is the same as before.
- The look back no longer waits for the arrow. With the longer lesson, the old rule stopped it from happening at all. The arrow and its words wait instead.
- Green starts at 35, but the tired pose still starts below 40, as in 3d.
- With reduced motion there's no look back, as in 3c.

**The music**

- Meadow Hop has no off-key music for its tired rabbit, only a drooping pose, so this is a new design.
- When fully tired the tune is 10 to 34 hundredths of a semitone flat, about 25 on average. The chords stay within 14.
- After energy returns it was 6 flat after half a second, and in tune at the next note measured, 2.5 seconds after.
- At rest the music matches 3d, to within the difference between two recordings of 3d. The largest jump between samples rose by no more than .003, so there's no sign of clicks. The highest peak at 28 m is .225, from .199.
- **Nobody has listened to it.**

**Air** - `capacity` is the only place that sets it. The whole test suite passes with 60 and 120 as well as 90.

**Tests** - All 289 passed, from 276 before. One new look-back test failed once because it depended on random timing. It's now two tests with fixed conditions, and that file passed eight times in a row.

**Played in the browser** - With a script that presses the keys and moves the clock, at 844 x 390 and 390 x 844. There were no page errors.

- At 390 x 844: the start, the first fish with the arrow and words, pause, resume, the end of the lesson, running out of air, and a replay.
- At 844 x 390: amber, red, the look back, a fish that perks it up, low oxygen, a breath, pause, resume, Finish and a replay.

**Preview at this point** - Port 64530, from `/tmp/turtle-3e-64530`, a copy of the uncommitted files on top of 2a8e3bf.

**Not checked** - Listening, a real phone, touch, Safari, Firefox, a screen reader and phone frame rates. The arrow was only tested with simulated players, so nobody has shown yet that a new player understands it.

### 2026-12-22 - Looks back sooner and more often

The player answered the two open questions. The coordinator suggested below 33 energy and a wait of 9 to 14 seconds, and I kept both.

**Taking turns with the arrow** - A look back that's due waits up to 4 more seconds while an arrow points. It starts at once if the arrow goes, or turns into a fish. Without a limit, a child who ignores the arrow would never see the turtle look back. Low oxygen, an animal, a breath and a fish still stop or delay it as before.

**From amber** - I looked at close-ups at 33, 28 and 21 energy, and at the player's view at 390 x 844. The face works at each, with the eyelids a little higher in amber. The music is almost in tune at the first look, at 32 energy, and about halfway to fully off key by the second, at 29. So the face changes first and the music follows.

**Measured in the browser with a script**

- **An ordinary tired swim** - Starting at 36 energy and turning in circles without a fish, it looked back at 32, 29, 26 and 24 energy, about 15 seconds apart. In 3d's settings only the last would have happened.
- **A long tired swim** - Held at 24 energy for four minutes with three breaths, it looked back 14 times and spent 23% of the time doing it. The arrow or its fish showed for 69 seconds, and never during a look.
- **A player who catches fish** - It never looked back in 80 seconds and 60 fish.
- It never looked back during a low oxygen warning, and there were no page errors.

About a quarter of the time is a lot, but only for someone who catches nothing for minutes. Raise `lookingBack.every` if it's annoying.

**Keys** - No change. The start screen says "↑ dive ↓ rise", which matches. On a touch screen, dragging up still rises, and its words say so. The arrow's words don't mention keys.

**Tests** - All 291 pass. Two are new: one fixes the new values, and one checks that the arrow gets its turn but not for ever.

**Preview** - Port 64532, from `/tmp/turtle-3e-64532`. Port 64530 has the build before this change.

**Next** - [Phase 3f](phase-3f.md).
