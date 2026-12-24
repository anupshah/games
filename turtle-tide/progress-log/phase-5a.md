# Phase 5a. People in the shallows

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#the-beak-and-friendly-divers-2026-12-22) · [Progress log](#progress-log)

## Plan

**Goal** - Near the beach the turtle meets people paddling, seen and heard from underwater, and some of them drop litter.

**Opus 5.6 · high** · Work solo.

**What the player asked for** (2026-12-22)

- **People wading and walking** in the shallows, some of them littering.
- **Warnings** come with the ones who litter.
- **Muffled sounds** of children and adults, as heard underwater.

**Choices made by the coordinator** (the player can change them)

- **What's seen** - Legs and feet below the surface, with splashes, sand puffs and ripples at each step, and a blurred shape above the water. Children's feet and adults' feet, in different sizes and skin tones, with swimming things.
- **Most people are nice** - Most just paddle. Now and then one drops a cup or a bag, which becomes a piece of litter from Phase 5. That keeps the lesson about litter and not about being afraid of people. Now and then somebody picks a piece up.
- **The warning** - It uses the reusable message piece and points to the falling litter, for example "Watch out! Litter!". It appears early enough to steer away.
- **People aren't a danger** - Bumping into a leg nudges the turtle aside, like the divers and whales. Nobody grabs, chases or steps on the turtle.
- **Room to breathe** - Nobody stands where the turtle needs to come up, and the opening dive stays clear.
- **Sounds** - Muffled laughter, voices with no clear words, and splashes, made in code or from sounds already in the project whose licence allows it. Download nothing. Never use the saved child's voice clips.

## Phase 5a tasks

- [x] Build the people, seen from below, with their steps, splashes and ripples.
- [x] Place them in the shallows, clear of the opening dive and the way up to air.
- [x] Let a few of them drop litter, with a warning in good time, and now and then have somebody pick some up.
- [x] Add the muffled sounds, louder when nearer, and never over the low oxygen warning.
- [x] Move them with the waves from Phase 4a where that looks right.
- [x] Measure frame times, and check it at both phone sizes and with reduced motion.
- [ ] Player review.

**Pass when** a child can tell what the legs and sounds are, avoids the litter, and isn't frightened of the people.

## Waiting for the player

Add one of these to the end of the game's address, such as `turtle-tide.html?try=people`. They save nothing. Try them on your phone if you can.

- **`?try=people`, people paddling.** It starts facing a few of them. Press "Swim!" and swim straight on through their legs. One of them soon picks up a cup.
  - Do they look friendly, and do their legs and steps look real to you?
  - Is it smooth on your phone? I could only measure it on a Mac.
- **The sounds, in the same place.** Nobody has heard any of them yet. Listen for the steps, and for a soft murmur of people talking.
  - Does the murmur sound like people heard from underwater, or is it strange? If it's strange, `murmuring = 0` in `audio.js` turns it off and leaves the splashes.
- **`?try=dropped`, somebody drops litter.** Swim straight on, and one of them drops a cup or a bag ahead of you.
  - Does "Watch out! Litter!" come early enough for a child to steer away?
  - Is it clear that a person dropped it, without making people seem scary?
- **The words.** Tap "What is this?" beside a person, or open the ocean book. The words are drafts for you to change.
- **An ordinary dive, with nothing added to the address.** It has to be after a player's first dive. Turn right round at the start and swim back towards the beach, a little to the left or right, for about 15 seconds.
  - Will children find the people there, or should something point the way?

## Progress log

### 2026-12-24 - built and tested, waiting for the player

**Not done**

- Nobody has heard the sounds. Only their levels and timing were measured.
- It hasn't been run on a phone.
- The people weren't compared side by side with underwater beach photographs. The browser blocked the page of photographs, so the look was only judged by eye.
- There's no laughter. A made-up laugh can easily sound wrong, and nobody could listen to it.

**Where they are**

- The sand was 5.2 m deep everywhere near the beach, so there was nowhere to stand. Two low sandbanks were added (`sandbanks` in `sand.js`), 50 m from the start, behind it and to each side. The water over them is 1.15 m deep.
- Every gold fish, stingray, diver and reef shark is where it was before, and no reef moved.
- Over the top of a bank the turtle is always within about 0.4 m of the air.

**The people** (`paddlers.js` for how they behave, `paddler-bodies.js` for drawing them)

- There are eight different people. Four to six of them are on a bank in 85 of 100 dives.
- They're drawn 1.5 times life size, because the turtle is nearly twice life size.
- A foot that's down stays where it is. They lose nearly half their speed with the water up to their hips.
- They stop for a turtle that comes close, and never put a foot down on it. Bumping one nudges the turtle aside and turns it only a little, because a stronger turn sent it back the way it came.
- Their arms, and the child in the swimming ring, move with the shared wave from Phase 4a.
- They don't come in a player's first dive, a race, a danger or another visit.

**Litter**

- Somebody drops a piece in about one visit in three, 8 to 17 m ahead of the turtle. Somebody picks up a piece about as often. There's never more than one piece.

**The words**, for the "What is this?" box and the ocean book

- "I'm playing in the shallow water. I won't chase you or touch you."
- "Turtles like you lay eggs on some beaches. We keep those dark at night."
- "I take my rubbish home, and fill in any holes I dig in the sand."
- Sources: [NOAA on olive ridley turtles](https://www.fisheries.noaa.gov/species/olive-ridley-turtle) and [NOAA on helping sea turtles](https://www.fisheries.noaa.gov/feature-story/what-can-you-do-help-sea-turtles).
- The box can now show over a sandbank, where the turtle is never 1 m deep.

**Sound levels** (highest level of all the effects together)

- With nobody about it was 0.11 to 0.12, and beside people 0.18 to 0.23.
- From 20 m away the people couldn't be told apart from the sea.
- One step 3 m away was 0.13, and a piece dropping in 10 m away was 0.14. The nudge sound was 0.19.
- A test checks that the steps and the murmur stop for the low oxygen warning. This wasn't checked in the browser.

**Frame times** on a Mac, high quality, middle value

| Where | Before | After |
| --- | --- | --- |
| Opening, 390 x 844 | 13.9 ms | 14.0 ms |
| Opening, 390 x 844, second run | 13.3 ms | 14.6 ms |
| Opening, 844 x 390 | 15.9 ms | 16.6 ms |

- The opening has the same number of draw calls as before. It was 0.1 to 1.3 ms slower in these runs, which may be the extra work in the water and sand shaders or only the difference between runs.
- Beside four people it was 12.0 ms, against 11.2 ms in the same place with nobody. At low quality it was 11.2 ms against 10.0 ms. They add five or six draw calls.

**Tests**

- All 895 tests in 64 files passed. Two more were added to `tests/main.test.mjs` after that, and that file passes with them.
- Two limits in the new tests were loosened while the walk was adjusted: a step can be up to 0.9 of a leg long, and people keep at least 2 m apart.
- Both links were run with the real swimming over 20 seeds with nobody steering. A piece was dropped after 2.5 to 4 seconds, and one was picked up after 2 to 7 seconds.
- Seen in the browser at both phone sizes, at low quality, and with reduced motion. The reduced motion pictures are from before the last change to the sand puffs.

**For Phase 6** - Add `turtle-tide/paddlers.js` and `turtle-tide/paddler-bodies.js` to the files to cache. Nothing that's saved has changed.

### 2026-12-24 - after the player tried it

- **More litter** - On nine visits in ten, somebody drops a piece within a few seconds, and there's another every 2.5 to 5 seconds. On three visits in four, a piece or two were there already. It was about one visit in three for each. One swim straight through usually meets about two pieces, and at most three.
- **Never too much** - There are at most three pieces in the water at once, at least 3 m apart. In the tests, a turtle that steers away from what the sign points at touches less than one piece in every five visits.
- Every value is in `dropping` in `paddlers.js`.

### 2026-12-24 - Review

- **A piece stuck in the air** - If the turtle swam out of range while somebody was lifting a piece out of the water, the piece stayed there for the rest of the dive. It now goes once the turtle is 48 m away, like other litter. The fix is in `litter.js`, with a test.
- Two values that nothing used are gone from `paddlers.js`.
