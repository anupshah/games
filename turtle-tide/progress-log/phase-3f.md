# Phase 3f. A race for fish

[Overview and handoff](../PLAN.md) · [The player's review](review-after-3d.md) · [Progress log](#progress-log)

## Plan

**Goal** - The treat becomes a short, fast race that a new player understands at once.

**Opus 5.6 · high** · Work solo.

Read the player's own words in [the review](review-after-3d.md) first. They win over this plan where the two differ.

**What the player asked for** (2026-12-22, after playing Phase 3d)

- **Say what it is** - Text explains it, such as "Get it for a boost of fish and speed". The glow alone was unclear.
- **Maybe not a pearl** - A pearl doesn't usually float about, so something else may be better.
- **A countdown** - Once it's caught, the screen shows how long is left.
- **Much faster** - It becomes a race against time, urgent and fun. See how Meadow Hop does its golden carrot.
- **Energetic music** - Perhaps a new track, with the drama of a nature documentary where dolphins, whales, tuna and sharks all descend on a huge tower of fish.
- **A rainbow fish instead of the pearl** - One large, shimmering fish that swims in the open and leads the turtle to a feast. The player agreed to this on 2026-12-22. It must look very different from the small gold fish.
- **An occasional dangerous animal** - The player is happy for one to turn up during a race, because it adds to the adventure. It needs a "Watch out!" warning.
- **Bigger, faster strokes in a race** - The flippers sweep wider as well as faster, up to about 60 strokes a minute. The player agreed to this on 2026-12-22. Normal swimming keeps its approved strokes: 17 a minute when tired, 24 normally and 33 at full energy.

**Choices made by the coordinator** (the player can change them)

- **A bait ball** - Catching it brings a big, swirling tower of fish, along with the groups of 3, 5 and 8. This is the scene the player described.
- **About double speed** - Aim for about 10 m/s, after a short "3, 2, 1" like Meadow Hop's. This replaces the 5 m/s limit from Phase 3d.
- **Fair at full speed** - One animal at most in a race, and not in every race. Dodging is only tested up to 5 m/s so far, so show "Watch out!" early enough to steer away at the race speed, and test it from every direction. Phase 3g adds the full warnings and danger music, so keep this one simple and easy to replace.
- **Still safe** - Steering, reefs, the sea floor, the climb to air and the low oxygen warning all have to work at the new speed.
- **An original track** - Fast drums, low strings and brass, written for this game in the same key as Golden trail so the two can join on a beat. Don't copy a known score. The sounds and music already approved stay the same outside the race.

## Phase 3f tasks

- [ ] Replace the pearl with the rainbow fish, and introduce it with the shared hint line from Phase 3e.
- [ ] Add the start, the speed, the countdown and the ending. Keep the values together in one file.
- [ ] Add the bait ball and make it a joy to swim through. Count each fish once.
- [ ] Write the race music, with clean joins at the start, the end, pause, a breath and low oxygen.
- [ ] Widen and quicken the strokes for a race, and ease in and out of them without a jump. Check that the flippers clear the shell, sand and reef, that they don't look frantic, and that the swimming sounds still match.
- [ ] Make speed visible, for example with a wider view and streaks of bubbles, and tone it down for reduced motion.
- [ ] Test collisions with reefs and sand, area loading, oxygen, pause, Finish and replay at full speed. Measure frame times.
- [ ] Let one dangerous animal turn up in some races, with "Watch out!", and test that it can be dodged at full speed.
- [ ] Player review.

**Pass when** a new player knows what to catch and why, sees how long the race lasts, and finds it clearly faster and more exciting than ordinary swimming.

## Waiting for the player

Fill this in at the end, with exact addresses and steps to try.

## Progress log

### 2026-12-22 · Before starting · How fast real turtles stroke

Figures come from search summaries. The full papers haven't been read, and none of them cover olive ridleys.

- Green turtles travelling calmly make about 11 to 13 strokes a minute ([0.18 to 0.21 Hz](https://int-res.com/abstracts/meps/v386/p275-286)), and about 19 while swimming down on a dive.
- Green turtles make about 60 to 80 in the [first moments of a dive](https://repository.kulib.kyoto-u.ac.jp/dspace/bitstream/2433/185127/1/13thseastar_059.pdf), then 25 to 40. This is where the limit of 60 comes from.
- [Hatchlings](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4197437/) speed up partly with bigger strokes, so rate alone isn't the whole picture.
- No measured flipper angles were found. In the game they move about 30 degrees up and down, and 41 degrees forwards and back.
