# Phase 3i.7. More kinds of fish

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#more-kinds-of-fish-2026-12-23) · [Progress log](#progress-log)

## Plan

**Goal** - Some fish that are fun to find because of what they do, not only their colours.

**Opus 5.6 · medium** · Work solo.

**What the player asked for** (2026-12-23)

- Pufferfish, sunfish and many other fish. The sunfish is in [Phase 3i.4](phase-3i.4.md).

**Choices made by the coordinator** (the player can change them)

- **Pufferfish** - It potters about near a reef. When the turtle comes close it puffs up into a round, spiky ball with a surprised face, then slowly shrinks and swims off. It never hurts the turtle.
- **A few others with an outline or a habit of their own** - The reefs already have about 15 kinds of small fish, so more colours alone wouldn't be noticed. Suggested: a lionfish with its fan of fins, a boxfish, a seahorse holding on to a plant, a moray eel looking out of a hole, and a shoal of flying fish leaving the water in the open sea.
- **Not for eating** - These are to look at. Only the gold fish give energy and score, as now, so they mustn't look like them.
- **No danger** - Only sharks and jellyfish end a dive. A lionfish has venomous spines, so its box in Phase 3k says to look and not touch.
- **Where they are** - Different kinds near different reefs, so there's a reason to explore. The rarer ones suit [Phase 3l](phase-3l.md), things to find.

## Phase 3i.7 tasks

- [x] Research each one's size, shape, colours and habits, and note the sources. Compare with photographs, without saving any.
- [x] Build the pufferfish, and test that it puffs up and shrinks again every time.
- [x] Build the others, using the reef fish's drawing where it fits.
- [x] Look at them near and far at both phone sizes.
- [x] Compare frame times at a busy reef with the build before.
- [x] Add a `?try=` link for each kind.
- [x] Add their facts to the list for Phase 3k.
- [x] Player review.

**Pass when** a child laughs at the pufferfish, and can find a fish they haven't seen before.

## Waiting for the player

Open the game's page on a phone with each ending below, tap Play, and swim straight ahead. Each fish is just to the right of the turtle, except the flying fish.

- `?try=puffer` - Does it make a child laugh? Swim away until it has shrunk, then come back. It should puff up again.
- `?try=lionfish` - It should turn to the turtle and spread its striped fins.
- `?try=boxfish` - It should spin round twice as the turtle comes near.
- `?try=seahorse` - It's below the turtle, holding on to a green plant. Can a child who looks for it find it?
- `?try=moray` - It's below the turtle, in a rock with small corals on it. Swim down to it, and it should slip back into its hole. Is it friendly enough, or a little scary?
- `?try=flyingfish` - Stay near the surface. A shoal should leap out and cross in front after a few seconds, from the left or the right. They're drawn as if the surface were clear, which it isn't in the rest of the game. Does that look right?

Please also say whether the game still runs smoothly over a reef on the phone. Only a computer was tested.

## Progress log

### 2026-12-24 - One fish at a time

Uncommitted, on codex/turtle-tide after e95a708. The values, homes and habits are in `curious-fish.js`, the models in `curious-bodies.js`, and `wildlife.js` draws them.

- **Pufferfish: done.** It puffs up in three gulps when the turtle is about 9 m away, turns to it with wide eyes and a round mouth, slides out of its way, and takes about 5 seconds to go back. `?try=puffer` works.
- **Lionfish: done.** It drifts slowly with its fins half folded, then turns to the turtle and spreads them all. `?try=lionfish`.
- **Boxfish: done.** It moves in short straight hops, and spins round twice on the spot when the turtle comes near. With reduced motion it only looks. `?try=boxfish`.
- **Seahorse: done.** Its tail is round the stem of a plant that sways. It turns to look at the turtle and bows. `?try=seahorse`.
- **Moray eel: done.** It looks out of a hole in a rock, opening and shutting its mouth, slips back in when the turtle is very close, and then looks out again. `?try=moray`.
- **Flying fish: done.** Up to 16 cross in front of the turtle in the open sea. They burst out of the water, glide for about 2 seconds and dip back in, and about 6 in 10 go twice. `?try=flyingfish`.

#### Where they are

- Each place has the same kinds on every visit. The headland has pufferfish, seahorses and lionfish on the pillars beyond, the terrace has boxfish and moray eels, and the garden has seahorses and lionfish. The pillars at the way out have pufferfish.
- The first wreck has moray eels and lionfish, the second lionfish and pufferfish, and the third moray eels and boxfish. Other reefs and pillars get a mix chosen from their place in the sea.
- Seahorses and moray eels are only where the turtle always passes above them, so it can't swim through them.
- The flying fish come 45 to 85 seconds into a dive at the earliest, only over deep water, near the surface, with at least 35 seconds of air and when nothing else is about. If something else starts, the ones still under the water stay there.

#### Choices

- All of them are bigger than real ones, so that a child can see them on a phone.
- The pufferfish is modelled on the long-spine porcupinefish, because its spines make the change easier to see.
- The boxfish's spin and the seahorse's bow are made up. With reduced motion the boxfish only turns to look.
- The surface is drawn as a solid mirror, so a fish above it would be hidden. The flying fish are drawn over it, with a slight wobble.
- No new sounds, warnings, score or energy.

#### Sources

The facts and their sources are in [Phase 3k](phase-3k.md#facts-for-the-fish-from-phase-3i7). The shapes were compared with photographs on the Wikimedia Commons pages for Diodon holocanthus, Pterois volitans, Ostracion meleagris, Hippocampus kuda, Gymnothorax favagineus and Exocoetidae. None was saved.

#### Results

- All 712 tests in 52 files pass. 19 of them are new, in `curious-fish.test.mjs` and `flying-fish.test.mjs`.
- The small reef fish are in exactly the same places as before, checked at nine places, although their code was rearranged to share the pillars.
- At the headland reef at 390 x 844 on the computer, two runs each: 13.7 and 13.1 ms a frame before, 13.0 and 14.2 ms after. Draw calls went from 78 to 81, and triangles from 1,127,000 to 1,149,000. That's within the difference between runs.
- Each fish was seen in play at 390 x 844 and 844 x 390, with no errors. The pufferfish, boxfish and flying fish were also run with reduced motion.
- Not checked: a real phone, and a whole dive played to its end.

New files to cache in Phase 6: `curious-fish.js`, `curious-bodies.js` and `flying-fish.js`.

### 2026-12-24 - After the player's first look, on a phone

- **White page while loading** - The player saw white behind the loading screen for a long time. Everything on the page is fixed, so the page had no height and its blue background wasn't drawn. `html` is now as tall as the screen, so the blue shows as soon as the style sheet has loaded.
- **Seahorse** - The player saw it once, face on, and asked for it side-on. It now keeps its side to the turtle, with its face a little towards it.
- **Moray eel** - The player didn't see it, and said that may be fine for now.
- **Download** - About 1.25 MB in all: 0.36 MB for the game's own code, 0.3 MB for Three.js and 0.6 MB for the sounds.
- **Progress bar** - The player asked for a styled `<progress>` with the word Loading. It takes one step for each script that arrives, up to 97 of 100, and goes when the button turns into Swim. With reduced motion its stripes keep still. A test fails if the number of scripts no longer fits the bar.
- **Loading is a label** - The player pointed out that it isn't really a button. While the game loads, the word Loading and its bar take the button's place.
- **What the game is** - The player suggested explaining it on the same screen. Three pairs of short sentences take turns until the turtle appears: being a sea turtle and meeting animals up close, races and danger, then energy and oxygen. The player asked for danger to be mentioned without listing the kinds, since more will come later. Each pair stays up long enough to read at three words a second, as the player asked. On a fast connection there may be no time to read them all, so [Phase 3n](phase-3n.md) shouldn't count on them having been read.

### 2026-12-24 - Review

- **Pufferfish** - One that was frightened again while it was still half puffed up snapped down to its first gulp before it grew. It grows from the size it already is.
- **Nothing else needed a fix** - The other fish, the flying fish, their drawing, the loading screen and Retry were read through. Finding the homes at a new reef takes under 1.5 ms on the computer.
