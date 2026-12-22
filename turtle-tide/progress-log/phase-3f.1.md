# Phase 3f.1. Words by the turtle and a bigger race

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#review-of-phase-3f-2026-12-22) · [Progress log](#progress-log)

## Plan

**Goal** - Nobody misses an instruction, and the race is a little faster, longer and more dramatic.

**Opus 5.6 · high** · Work solo.

**What the player asked for** (2026-12-22)

- **Words by the turtle** - Instructions show just above the turtle's head first, then zoom up to where they are now, out of the way. On a large screen they're too far from the turtle to notice at speed. This is for most instructions, including "Watch out!".
- **Better words** - "Follow the rainbow fish!" is wrong, because the turtle follows by itself. Tell the player to find the big schools of fish for more points.
- **Race music** - It's good. Make it more dramatic, energetic and orchestral, with strings, slightly more bass and perhaps deep drums.
- **Speed** - A tiny bit faster.
- **Length** - 30 seconds, as in Meadow Hop. The player likes whole, round numbers for children.
- **Time to read** - About 1 second for every 3 words, so longer messages stay longer. The player suggested one reusable piece for this.

**Choices made by the coordinator** (the player can change them)

- **Starting values** - 11 m/s and 30 seconds. Adjust the speed by playing, but keep 30 seconds. The music is written for 20 seconds, so extend it properly rather than looping a piece of it.
- **How words arrive** - They appear above the head at a size that's easy to read, stay long enough to read, then shrink up to their usual place. They never cover the head, the way ahead, a dangerous animal or the arrow. With reduced motion they fade from one place to the other.
- **One reusable piece** - Every message uses the same piece, which counts the words and works out how long they stay by the turtle, with a sensible shortest time. The "What is this?" boxes in Phase 3k can use it too. Leave the turtle's speech bubble from Phase 3e.1 looking as it does, but it can share the timing. A message that ends early, because danger or low oxygen comes first, still gives way at once.
- **Original race music** - The player named the punchy, dramatic tune from Pirates of the Caribbean as inspiration. Its score is still in copyright, so use the general style (a driving rhythm, low strings, bold drums) and none of its tune or its exact rhythm. Record how the new music differs.
- **Enough oxygen** - A 30 second race uses a third of a full 90 seconds. Check that the rainbow fish still only comes when there's enough left to race and reach the surface.
- **Low oxygen** - Its warning is already large and keeps its approved look. Try it near the head too only if that doesn't make it less urgent, and record what was decided.
- **Safe at the new speed** - Repeat every safety check from Phase 3f at the new speed and length: dodging a shark, reefs, sand, the climb, and enough oxygen for a whole race.

## Phase 3f.1 tasks

- [x] Let the shared hint line start by the turtle, then move up, on a phone held both ways and on a large screen.
- [x] Change the words for the race.
- [x] Raise the speed, and the length to 30 seconds, and repeat the safety checks.
- [x] Rework the race music and extend it to the new length, with joins as clean as before. (Measured only. Nobody has listened to it.)
- [ ] Player review.

**Pass when** a player on a large screen reads every instruction without looking away from the turtle, and the race feels bigger than in Phase 3f.

## Waiting for the player

On the same Wi-Fi as the Mac:

- http://192.168.1.36:64612/turtle-tide.html?rainbow brings the first rainbow fish after about 5 seconds, and another 15 seconds after each race.
- http://192.168.1.36:64612/turtle-tide.html?rainbow=shark does the same, and tries to bring a shark into every race.
- http://192.168.1.36:64612/turtle-tide.html?guide=1 starts the arrow and its words again, as for a new player.
- http://192.168.1.36:64612/turtle-tide.html is the ordinary game. The first rainbow fish is due after 22 to 32 seconds, once 6 fish are caught.

Things to try:

1. **On a large screen**, race with `?rainbow`. Did you read every message without looking away from the turtle?
2. Do the words stay long enough, and is the move up to their usual place smooth?
3. "Find big schools of fish for more points!" Is it clear what to do?
4. Is 11 m/s a tiny bit faster and still easy to steer? Is 30 seconds the right length?
5. **Listen to the race music with headphones, then on a phone.** Nobody has heard it. Is it dramatic and punchy? Are the drums deep enough? Does the quiet part after 16 seconds build up well, or does it lose energy?
6. With `?rainbow=shark`, does "Watch out! A shark!" by the turtle give you enough time?
7. Let the oxygen run low in a race. "Swim up for air" is still at the top, as before. Is that easy enough to notice at race speed?
8. Play on a phone and look out for stutters. No frame times were measured in this phase.

## Changing it

| Name | Now | What it changes |
| --- | --- | --- |
| `timing.rate`, `least` in `reading.js` | 3 words a second, 1.5 s | How long every message stays by the turtle, and the shortest time |
| `timing.arrive`, `leave` there | .2 s, .6 s | How quickly words appear, and how long they take to move up |
| `timing.bigger` there | 1.35 | The most the words grow while they're by the turtle |
| `headroom` in `screen.js` | .27 m | How far above the turtle's mouth its messages and speech bubble start |
| `slides`, `lifts`, `glide` in `message.js` | Up to 2.25 of its half widths, 2 of its heights, 420 pixels a second | How far words can move to keep clear of something, and how fast |
| `wary` there | 5% of the screen's height, then 1.5% | The extra room words leave round an animal as they arrive, and after that |
| `words` in `race.js` | | The race's words |
| `words.read` there | 4 s | How long the race's words stay once it starts |
| `lasts` there | 30 s | The race. The music has one row for each second, so change both |
| `pace.speed` there | 11 m/s | The speed |
| `coming.first`, `again` there | 22 to 32 s, 70 to 105 s | When the first rainbow fish is due, and the wait after a race |
| `coming.air`, `low` there | 55 s, 44 s | None comes with less oxygen than the first, and one leaves below the second |
| `danger.between`, `by` there | 7 to 26 s, 21 s | When a shark may come, and when the ball of fish has to swim off for it |
| `score`, `beats` in `race-music.js` | | The tune and chords, one row for each second, and the drums |
| `levels`, `loud` there | | How loud each instrument is, and all of them |

## Progress log

### 2026-12-22 · Built

**The words** appear just above the turtle's head, up to a third bigger than usual, and stay about 1 second for every 3 words. Then they shrink up to their usual place. This covers the arrow's words, the rainbow fish, the race, "What a race!" and "Watch out! A shark!". They stop moving while the game is paused. Something more important still replaces them at once.

- They move sideways or up to keep clear of an animal, the rainbow fish and the fish the arrow points to. They never cover the head.
- With reduced motion they fade out by the turtle and fade in at their usual place.
- `message.js` moves the words and `reading.js` works out how long they stay. `message()` takes any element on the page, so the "What is this?" boxes can use it.

**The race** lasts 30 seconds at 11 m/s. Its words are "Find big schools of fish for more points!", from the "3" until 4 seconds into the race.

**The music** is a new piece of 30 bars, one for each second. Horns play the tune over low strings and deep drums. Violins take it higher. It drops to shivering strings and one deep drum, which build up to everyone playing together for the last 8 seconds. No pair of bars is repeated.

**How it differs from Pirates of the Caribbean** - I worked from the general style only and didn't listen to or look at the score. The well-known theme gallops in groups of three (6/8). This has two beats to a bar at 120 beats a minute, split into eight quick notes that lean on the first, fourth and seventh. The tune, the chords and the order of its parts were written for this game. It's in D minor, like the Phase 3f piece, because Golden trail and the fish sounds fit that key. As far as I know, the film's theme is in D minor too, but a key isn't a tune.

**Choices made**

- **"Swim up for air" stays at the top.** It throbs and stays until the turtle breathes, so it doesn't need to start somewhere else. Its place is also on the way to the air, and the player has approved its look.
- **One message for the race, not two.** "Follow the rainbow fish!" and "Swim into all the fish!" are both gone. Two messages in a few seconds would leave no time to read either.
- **The "3, 2, 1" is a little higher**, because the words are where it used to be. "Go!" comes as the words move away. The words are always in front.
- **The first rainbow fish comes sooner**, after 22 to 32 seconds. A longer race needs 55 seconds of oxygen, and at the old time most first fish had to wait until after a breath, at about 87 seconds.
- **Races come a little less often** in the same dive, but each one brings more fish.
- **A race's shark leaves for good** once the turtle has passed it. At the new length, a player who turned back could meet it again after the race.
- **"Watch out! A shark!" is slightly smaller on an upright phone**, so it fits on one line.
- **The speech bubble shares the reading time**, so it counts as read after 2 seconds, not 2.5. It looks the same and stays as long.

**Checked**

- **Tests** - All 350 pass. The ten test files for new or changed code each passed 15 times in a row. New ones cover the reading time, where the words go at each size, keeping clear of things, a pause, reduced motion, and giving way to low oxygen.
- **Reefs** - 57 swims close to reefs at 11 m/s. The least room was 1.20 m, the same as at the usual speed, and the longest hold-up was 1.2 s.
- **Shark** - 120 meetings from every direction. A straight swim touched it in 95, with at least 3.01 s of warning (3.18 s at 10 m/s). All 8 simple moves avoid it, from first sight after a second to react, and from 1.6 s away.
- **Meeting one** - For a player who turns hard all the time, a shark came into view in 29 of 30 first races. It touched nobody, whether or not the player dodged.
- **Sand and climb** - A sand slope never throws the turtle up, and 10 seconds of oxygen still reaches the air from anywhere at race speed.
- **Oxygen** - In 64 simulated dives of 5 minutes, the least left at the end of a race was about 19 seconds. The low oxygen warning starts at 10.

| 64 simulated dives | Phase 3e.1 | Now |
| --- | --- | --- |
| First rainbow fish | about 36 s | about 29 s |
| Races in 5 minutes | 2.1 | 1.75 |
| Fish in each race | 69 | 117 |

**Seen in the browser** - Played by a script at 390 x 844, 844 x 390 and 1920 x 1080, with pictures and no page errors. At each size that was the start screen, the arrow and its words, a whole race with and without a shark, low oxygen in a race, a breath, a pause while the words were moving, Finish, a replay and reduced motion. Reduced motion was switched on in the game's code, not with a phone's own setting.

- **24 more races with a shark** at the three sizes. The words never covered the turtle's head or the arrow and never left the screen.
- In 2 of the 24, the warning covered the edge of the shark for a few frames as it moved aside.
- If the player steers sharply up as the race starts, the words rise in front of the "3" for about half a second.

**Sound** - Measured from renders of the real sound code. Nobody has listened.

| What | Phase 3f, average and peak | Now, average and peak |
| --- | --- | --- |
| Whole race | .049, .36 | .058, .44 |
| Bass, below 150 Hz | .027 | .037 |
| With many fish caught | .084, .51 | .091, .58 |

- The quiet part averages .044 and the ending .067.
- A pause is silent within half a second, and the music comes back at once.
- Low oxygen fades it within half a second. It starts again within a second of a breath.
- Golden trail returns about a second after the last chord.
- The sharpest jump between two samples is .067, up from .041, because the drums hit harder. Joins are no sharper than the music around them.

**Not checked** - A real phone, how it sounds, frame times, and whether anyone notices the words more easily.

**For Phase 3g** - Say a warning with `hints.say('danger', words)` in `main.js` and it starts by the turtle. Add anything it mustn't cover to `inTheWay()`. **For Phase 3g.1** - Each bar in `race-music.js` has a level from 0 to 3, and there's no part for danger yet. **For Phase 6** - The new files to cache are `message.js`, `reading.js` and `screen.js`.

**Preview** - Port 64612, from `/tmp/turtle-3f1-64612`, with these changes uncommitted on top of ddc9ab5.
