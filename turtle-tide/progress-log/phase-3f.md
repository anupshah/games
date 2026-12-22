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

- [x] Replace the pearl with the rainbow fish, and introduce it with the shared hint line from Phase 3e.
- [x] Add the start, the speed, the countdown and the ending. Keep the values together in one file.
- [x] Add the bait ball and make it a joy to swim through. Count each fish once.
- [x] Write the race music, with clean joins at the start, the end, pause, a breath and low oxygen.
- [ ] Widen and quicken the strokes for a race, and ease in and out of them without a jump. Check that the flippers clear the shell, sand and reef, that they don't look frantic, and that the swimming sounds still match.
  - Built, measured and seen in pictures. Whether it looks frantic, and whether the sounds match, needs eyes and ears on a real race.
- [x] Make speed visible, for example with a wider view and streaks of bubbles, and tone it down for reduced motion.
- [x] Test collisions with reefs and sand, area loading, oxygen, pause, Finish and replay at full speed. Measure frame times.
- [x] Let one dangerous animal turn up in some races, with "Watch out!", and test that it can be dodged at full speed.
- [ ] Player review.

**Pass when** a new player knows what to catch and why, sees how long the race lasts, and finds it clearly faster and more exciting than ordinary swimming.

## Waiting for the player

On the same Wi-Fi as the Mac:

- http://192.168.1.36:64550/turtle-tide.html?rainbow brings the first rainbow fish after about 5 seconds, and another 15 seconds after each race.
- http://192.168.1.36:64550/turtle-tide.html?rainbow=shark does the same, and tries to bring a shark into every race. About 8 in 10 races have one. The rest have no room for it.
- http://192.168.1.36:64550/turtle-tide.html is the ordinary game. The first rainbow fish is due after 30 to 42 seconds, once 6 fish are caught.

Things to try:

1. Catch the rainbow fish. Was it clear what it was, and why to catch it?
2. Swim through the big ball of fish. Is it fun, and is it big enough?
3. Race for the whole 20 seconds. Is it fast and exciting, or too fast to steer? Do the flippers look strong or frantic?
4. **Listen to the race music.** Nobody has heard it, only measured it. Does it feel like a nature documentary? Is it loud enough next to the fish sounds, and do the start and the end sound clean? Do the swimming sounds fit the faster strokes?
5. Steer away from a shark after "Watch out! A shark!". Is there enough time?
6. Hold the phone sideways. The race time is on the right and the words are on the left, so the middle stays clear. Are they still easy to notice?
7. Play on a phone and look out for stutters. Frame times have only been measured on the Mac.

## Changing it

The values are at the top of `race.js`, unless another file is named.

| Name | Now | What it changes |
| --- | --- | --- |
| `windup`, `lasts` | 3 s, 20 s | The "3, 2, 1", and the race. The music is written for 20 seconds |
| `pace.speed`, `turn` | 10 m/s, 1.4 | The speed, and how much more sharply the turtle turns |
| `pace.start`, `finish` | 1 s, 2.5 s | How long it takes to speed up and to slow down |
| `pace.climb` | 9 m/s | The race slows on a steep sand slope to stay near this |
| `pace.stroke`, `wider` | .78 s and .22 s, 1.38 | Sweep and glide, which is 60 strokes a minute, and how much wider they are |
| `view.wider`, `streaks` | 11 degrees, .5 | The wider view, and how bright the speed lines are |
| `words` | | Every line of text except the last, "What a race!", which is in `Race` |
| `coming.first`, `fish` | 30 to 42 s, 6 fish | When the first rainbow fish is due |
| `coming.again`, `missed` | 80 to 115 s, 40 to 60 s | The wait after a race, or after a miss |
| `coming.air`, `low` | 45 s, 34 s | None comes with less oxygen than the first, and one leaves below the second |
| `coming.reach` | 2.1 m | How close the turtle has to be. A small fish is 1.4 m |
| `groups.sizes` | 3 (45%), 5 (35%), 8 (20%) | The sizes, and how likely each is |
| `groups.first`, `gap` | 20 to 26 m, 18 to 23 m | How far to the first group, and from one to the next |
| `groups.almost`, `waits` | 17 m, 4 s | A group this close ahead when the time ends waits this long for the turtle |
| `ball.fish`, `radius`, `tall` | 180, 4 m, 11 m | The size of the ball |
| `ball.every` | 8 s | The shortest wait between balls |
| `danger.chance`, `kind` | 35%, shark | How many races may have an animal, and which |
| `danger.scatter`, `by` | .9 s, 11 s | When there's a shark to come, the ball swims off this long after the first mouthful, or with this much of the race left |
| `danger.round`, `wide` | 9 m, 8 degrees | Groups lead to a point this far behind the shark, give or take this much |
| `danger.turn` | 40 degrees | A shark comes only when the next group is this close to straight ahead |
| `danger.open`, `deep` | 54 m with 9 m of room, 36 m | Before a shark comes, groups lead towards water this open and this deep |
| `crossing` in `encounters.js` | | The other lines a shark can take across a race |
| `danger.notice` | 3 s | In a race, a touch counts only after this long in view |
| `loud`, `levels` in `race-music.js` | .95 | How loud the race music and each of its parts are |
| `score`, `beats` in `race-music.js` | | The tune, one row for each second, and the drums |
| `mouthfuls` in `audio.js` | .42 | How loud one mouthful of the ball is, next to one fish |

## Progress log

### 2026-12-22 · Before starting · How fast real turtles stroke

Figures come from search summaries. The full papers haven't been read, and none of them cover olive ridleys.

- Green turtles travelling calmly make about 11 to 13 strokes a minute ([0.18 to 0.21 Hz](https://int-res.com/abstracts/meps/v386/p275-286)), and about 19 while swimming down on a dive.
- Green turtles make about 60 to 80 in the [first moments of a dive](https://repository.kulib.kyoto-u.ac.jp/dspace/bitstream/2433/185127/1/13thseastar_059.pdf), then 25 to 40. This is where the limit of 60 comes from.
- [Hatchlings](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4197437/) speed up partly with bigger strokes, so rate alone isn't the whole picture.
- No measured flipper angles were found. In the game they move about 30 degrees up and down, and 41 degrees forwards and back.

### 2026-12-22 · Built

**What it does**

- A rainbow fish about 3 m long swims to and fro ahead. The hint says "Catch the rainbow fish for a boost of fish and speed!".
- Catching it fills the energy bar and starts "3, 2, 1, Go!". The rainbow fish then swims ahead and leads the way to the next fish.
- The race lasts 20 seconds at 10 m/s, with the seconds shown in a rainbow pill. The last five beat. It ends with "What a race! 76 fish!" and the turtle eases back to its usual speed.
- A ball of 180 fish comes about twice a race. They part around the turtle, and each fish counts once.
- About a third of races have a shark, with "Watch out! A shark!" from when it's first in view until the turtle has passed it.
- The pearl is gone, with all its code and words.

**Choices made while building**

- **Only a shark, and only one.** It always stays on its own line and never follows the turtle.
- **In a race with a shark to come, the ball of fish swims off** just after the turtle has been through it, and the next ball waits. A ball would hide the shark, and a player who keeps turning back to it never swims straight enough to be shown one fairly. In other races the ball stays, as before.
- **The fish lead round the shark.** The groups go behind it, and the rainbow fish moves aside, so they don't lead into it and seldom hide it.
- **A rainbow fish leaves once there's under 34 seconds of oxygen,** so a race always ends before the low oxygen warning. The warning still works in a race and is tested.
- **The race slows on steep sand slopes,** because the slope would otherwise throw the turtle upwards.
- **On a sideways phone the race time and hints are at the sides.** In the middle they covered the fish and the shark.
- **A race that finishes the first lesson doesn't also say "You've got it!".** The race has its own ending.
- **The old tune fades quickly under the race's first drum,** instead of finishing its beat. Two tempos at once would sound untidy.

**Faults found and fixed by the tests**

- After a sharp turn, new groups of fish could appear as far as 148 m away. They now start from where the turtle is heading.
- A group just ahead often swam off as the time ran out. One up to 17 m ahead now waits.

- A group beside the turtle, inside its turning circle, stayed there for as long as the player kept turning towards it. It now swims off.
- A shark hardly ever came for a player who turns a lot. See "A shark that nobody met" below.

**Tests** - All 321 pass. The race's own are in `race.test.mjs` and `race-safety.test.mjs`.

- **Usual swimming** - Compared with Phase 3e number for number over 7 minutes of simulated swimming and 7,203 poses. Strokes, speed and steering are identical, at 17, 24 and 33 strokes a minute.
- **Reefs** - 57 swims close to reefs. The least room was 1.20 m at both 5 and 10 m/s, and the longest hold-up was 1.0 s in a race and 1.4 s at the usual speed.
- **Shark** - 120 meetings from every direction. A straight swim touched it in 96, with at least 3.18 s of warning. All 8 simple moves avoid it, from first sight after a second to react, and from 1.6 s away.
- **Meeting one** - 40 dives from the real start, with a player who turns hard for every fish and back to the ball. A shark came into view in 35 of 40 first races and 29 of 30 later ones.
- **Being touched** - In those dives it touched nobody, whether or not the player dodged, because the fish lead round it. The closest was .9 m. Players who miss the fish and swim straight on can still be touched.
- **How often** - 161 of 475 ordinary races had one, which is 34%.
- **Climb** - 10 seconds of oxygen is enough from any depth, at race speed and near reefs.
- **Fish** - In simulated dives with the race and without it, the same player caught 171 and 113 in 3 minutes with keys, and 169 and 97 by touch. A race brought 39 to 105 fish.
- **Flippers** - They go lower in a race, but close to the sand they reach no lower than an ordinary stroke in open water. The shell stays clear in the pictures.

**Sound** - Measured from renders of the real sound code. Nobody has listened.

| What | Average | Peak |
| --- | --- | --- |
| Golden trail | .045 | .20 |
| Race music, first 12 seconds | .042 to .048 | .34 |
| Race music, last 8 seconds | .053 to .061 | .38 |
| One fish | .058 | .43 |
| One mouthful of the ball | .025 | .18 |
| Mouthfuls one after another | .074 | .25 |
| Catching the rainbow fish | .020 | .14 |

- The music is original, in D minor, at one bar a second (180 beats a minute). D and A are the strongest notes. It has no B or C sharp, because fish ring on C.
- Without a race, Golden trail is the same as in Phase 3e to within .0000001.
- No join has a bigger jump than Golden trail has by itself. A pause is silent within half a second, and the music comes back at the next bar. Low oxygen fades it to the usual held chords within half a second. After a breath it starts again within a second.
- Golden trail returns about a second after the last chord.

**Seen in the browser** - Races played by a script at 390 x 844 and 844 x 390, with pictures and no page errors: the fish and its words, the count, the ball, the countdown, the ending, a waiting group, a shark, low oxygen, a breath, pause and Finish and a replay. The breath and low oxygen were seen by making the race last longer. Reduced motion was seen at 844 x 390 only, by telling the game's code that it was on. It has no speed lines or wider view. The style sheet's own reduced motion rules weren't tried in the browser.

**Frame times** - On the Mac at 390 x 844 with double pixels, waiting for each frame to finish drawing. Phones haven't been measured.

| Build | Middle | Slowest 5% | Slowest |
| --- | --- | --- | --- |
| Phase 3e, two runs | 12.6 and 14.6 ms | 17.8 and 17.9 ms | 33 and 34 ms |
| Now, outside a race | 14.1 ms | 17.8 ms | 36 ms |
| Now, in a race, two runs | 15.6 and 16.3 ms | 17.8 and 17.9 ms | 33 and 35 ms |

**A shark that nobody met** - The coordinator played four races with `?rainbow=shark` and saw no shark.

- **Why** - The first simulated player swam gently, which hid the problem. With one who turns hard, a shark came in 2 of 72 races. In 9 of every 10 tries the turtle was turning, mostly round and round to get back to the ball. The rest were too close to a reef.
- **What changed** - The ball swims off, the groups lead to open water, and a shark can take more lines across. The room it needs and the rules for dodging are the same. A touch now needs 3 seconds in view, up from 2.2.
- **Not perfect** - Near the first reef, about 1 or 2 first races in 10 still have no room for one. "Watch out!" shows for about 2 seconds in a typical race, because the fish soon lead away from the shark.
- **A test** - One in `race-safety.test.mjs` plays 30 dives this way, with and without dodging. The earlier build fails it, with a shark in 3 of 30 first races.
- **Seen** - In the browser with seeds 3, 9 and 21, at the two phone sizes between them. Each first race had a shark, in clear view in the pictures.

**For Phase 3g** - `beware()` in `main.js` decides when "Watch out!" shows, and `words.danger` in `race.js` is the text. **For Phase 6** - The new files to cache are `race.js`, `race-music.js`, `rainbow.js` and `streaks.js`. `pearl.js` and `glow.js` are gone.

**Preview** - Port 64550, from `/tmp/turtle-3f-64550`, with these changes uncommitted on top of 38b025b. The frame times above are from the build before the shark was fixed. Looking for a place for one takes about .3 ms and at most about 4 ms, up to four times a second.
