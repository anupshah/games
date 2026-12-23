# Phase 3c. Music, flippers and a tired turtle

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Goal** - The turtle and the music show how much energy there is, without a word.

**Opus 5.6 · medium** · Work solo.

**What the player agreed to** (2026-12-22, after playing Phase 2.4)

- **Effort** - One shared value for how hard the turtle is swimming, taken from its energy. Music, flippers and later effects follow it. Speed over the ground is not used, so that a turtle riding a current in Phase 4 can go fast while it relaxes.
- **Music** - From 84 beats a minute at low energy to about 92 with a full bar, changing gradually. The low oxygen warning keeps its own timing.
- **Flippers** - They beat faster with more energy. The player has approved this change to the turtle's movement.
- **Tired** - When energy is low, strokes are slower and smaller, glides are longer and the head is slightly lower.
- **A look back** - Now and then a tired turtle looks back at the player with sleepy eyes and pink cheeks, and lets out a few slow bubbles. It keeps swimming and the player keeps control. Meadow Hop's tired rabbit is the inspiration.
- **Perking up** - A fish brings it back straight away, with stronger strokes and a lifted head.
- **Not during a warning** - No panting at any time, because that's the low oxygen sound. No look back during the low oxygen warning or when an animal is close.

## Phase 3c tasks

- [x] Add the shared effort value, with its settings in one place.
- [x] Let the music follow it without clicks, gaps or doubled notes, including at the repeat and after a pause.
- [x] Let the strokes follow it without jumps, and check that the swimming sounds still match them.
- [x] Add the tired pose, the look back and the perking up. Look at them from the player's view at both phone sizes, and with reduced motion.
- [x] Let the tired turtle ask for fish in every dive, not only the first three on a browser, and more than once in a long tired spell without nagging. The player missed the words on 2026-12-23.
- [x] Play an ordinary dive with low energy, and check that it looks back more than once. In a test of the timing alone it looks back about every 15 seconds.
- [ ] Player review: does the tired turtle look sweet, not sad or ill? Is the music change noticeable but gentle?

**Pass when** a player can tell a lively turtle from a tired one with the bars covered, and low energy still feels relaxed.

## Waiting for the player

Built and checked in the desktop browser. Nobody has listened to it or tried it on a phone. Scores belong to each address, so this preview starts with none.

1. **Meet the tired turtle** - Open <http://192.168.1.36:64500/turtle-tide.html?tired> on a phone on the same Wi-Fi. It looks back about every 7 seconds here, much more often than in a dive. Does it look sweet, or sad or ill? Can you see its sleepy eyes and pink cheeks at that size?
2. **Compare it with a lively one** - Open <http://192.168.1.36:64500/turtle-tide.html?tired=100>, then <http://192.168.1.36:64500/turtle-tide.html?tired=40> for a normal swim. Do the flippers look right at each speed, or too busy at the fastest?
3. **Get tired in a real dive** - Open <http://192.168.1.36:64500/turtle-tide.html> and swim for a bit over a minute without catching anything, until the Energy bar is soft red. Does a tired turtle still feel relaxed to play?
4. **Perk it up** - Then catch one fish. Do you notice it lift its head and swim harder?
5. **Listen to the music** - Catch fish until the bar is nearly full, then let it fade. Is the change of tempo noticeable but gentle?
6. **Cover the bars** - Can you, or a child, tell a lively turtle from a tired one without them?

## Changing it

Most values are at the top of `effort.js`.

| Name | Now | What it changes |
| --- | --- | --- |
| `settling` | 3 s | How slowly effort follows energy |
| `strokes` | Tired 2.3 + 1.3 s, normal 1.9 + .6 s, lively 1.45 + .35 s | How long the flippers sweep, then glide |
| `tiring` | Energy 22 and 40 | Fully tired at the first, not at all from the second |
| `perking` | 2.6 s, .8 | How long a fish perks it up, and how hard it swims then |
| `lookingBack.below` | Energy 25 | It only looks back below this |
| `lookingBack.first`, `every` | 3 s, 14 to 22 s | The wait for the first look back, and between them |
| `lookingBack.turn`, `hold`, `hurry` | .9 s, 2.4 s, .3 s | Turning, looking, and turning back early |
| `lookingBack.calm` | 2 s | The wait after a warning, a breath, an animal or an arrow |
| `lookingBack.bubbles`, `apart` | 4, .42 s | The slow bubbles |
| `asking.again` | 40 s | The shortest wait before it asks again |
| `tempo`, `lively` in `tune.js` | 84, 92 | Beats a minute with the least and the most effort |
| `quicken` in `music.js` | 1.5 | The most the tempo changes from one bar to the next |

The size of the tired pose and of the turn are in `motion.js`.

## Progress log

### 2026-12-22 - Built

**Effort**

- `effort.js` has the value and nearly all of its settings. It runs from 0 at energy 20 to 1 at energy 100, so a dive starts at .25.
- Tiredness is a second value, taken straight from energy. A turtle resting on a current in Phase 4 can then have low effort without looking tired.
- Tiredness is 0 at energy 40, about .34 at 33, .93 at 25 and 1 at 22. It changes gradually, so nothing flips at a boundary of the bar.

**Music**

- The tempo changes only at the start of a bar, by at most 1.5 beats a minute. That lets every note in a bar have its exact length. Going from 84 to 92 takes about six bars, or 12 seconds.
- A dive starts at 86, because it starts with energy 40.
- The echo in the deep has a fixed gap for 88 beats a minute, because changing it would bend the pitch. It's 48 ms early at 84 and 45 ms late at 92. Those notes fade in over about 200 ms.
- The oboe and the voice waver on notes longer than .7 seconds. Above about 86 beats a minute, some notes would have become just too short and lost it. The limit is .6 seconds, which changes nothing at 84 or in the other tunes.

**Flippers**

- The sweep and the glide have their own rates, so a tired turtle glides for longer. The flippers are still at both joins, so nothing jumps.
- A climb, a breath, the first dive and the low oxygen warning use at least the normal stroke and never the tired pose.

**The tired turtle**

- Strokes are about a third smaller. The flippers trail back a little and hang lower, and the head is slightly lower.
- The first version lowered the head so far that it disappeared behind the shell. It's now visible in every part of the stroke.
- To look back, the body turns 40 degrees and the head another 138. With a smaller turn the shell hid the face. The turtle's path doesn't change.
- The eyelids stay level, because lids that slope down at the outside looked sad.
- A look back ends within .3 seconds if a warning, a climb, a breath, an animal, a diver, an arrow or a fish comes along. The guide's arrow isn't drawn until the head is forward again.
- **It's fairly rare** - From the start of a dive it takes 62 seconds without a fish to reach soft red. The arrow also comes back after about a minute without a catch, and takes priority. Raise `lookingBack.below` to see it more often.
- With reduced motion the pose stays and it never looks back.
- `?tired` is the study view. Add a number for the energy, such as `?tired=30`. `?tired&still` stops in the middle of a look back.

**Measured in the running game**

| Energy | Tempo | One stroke |
| --- | --- | --- |
| 20 | 84 | 3.6 s |
| 40 | 86 | 2.5 s |
| 100 | 92 | 1.8 s |

- **Music in real time** - With energy moved from 20 to 100 and back, bars went from 84.1 to 91.9 and back to 84.1. After a pause it carried on at 84.
- **The swimming sound** - All 19 in that run started at the same point in the stroke. At full energy one plays every 1.8 seconds, and each lasts 1.1.
- **The same music** - With the least effort, every note, length and volume matches the last commit at 2, 13 and 28 m, and for the three other tunes. A changing tempo plays the same notes in the same order.
- **Clicks and levels** - 50 second renders at 2, 13 and 28 m had no jumps larger than before. The average was .038 to .045 with a changing tempo and .041 to .042 before. The highest peak was .22, compared with .20.

**The game itself** - A whole dive from start to empty, with fish, gives exactly the same position, depth, speed and catches with the effort code switched off. At the surface the pose is the same too, so breaths start when they did. The camera and the animals use the turtle's path and never its pose.

**Tests** - All 253 pass, including 25 new ones. `tests/effort.test.mjs` covers the rules and the pose.

**Browser checks** - Driven by a script with a clock it could move faster than real time, except for the music run.

- At 390 x 844: a start, catches to energy 95, tired swimming, a look back, pause and Keep swimming in the middle of one, a climb and breath while tired, and perking up from real fish.
- At 844 x 390: a look back, low oxygen and a climb while tired, out of oxygen, replay, sharks while tired, and Finish.
- For some of these the script set the energy, to save waiting.
- No look back happened near a shark. None was under way when one arrived, so ending it early for an animal was only checked in the game loop test.
- Reduced motion was checked by making the browser report it.

**Not checked** - Nobody has listened. A real phone, fingers, Safari, Firefox and frame rate on a phone weren't tried.

**Preview** - Port **64500**, a copy in `/tmp/turtle-3c-64500`. It's the uncommitted Phase 3c build on top of `4e5f0ce`.

**For later phases**

- **3d** - Holding energy at 100 is enough for the fastest music and strokes. From a dive's starting energy the music gets within a quarter of a beat of its fastest in about 12 seconds. Raise `quicken` if that's too slow for a 20 second treat.
- **4** - Pass `wanted`, from 0 to 1, to `effort.advance()` for an effort that doesn't come from energy.
- **6** - Add `effort.js` to the `worker.js` cache.

### 2026-12-23 - Asking for fish in every dive

The player saw the tired turtle look back once, with no words. The words stopped for good after three dives on a browser. The turtle now asks in any dive where it gets tired enough, and asks again in a long tired spell.

**When it asks**

- **The first time** - On its second look back with energy below 25, as before.
- **Again** - On its next look back at red once 40 seconds have passed since the last words (`asking.again`). With nothing in the way, that's about 45 to 65 seconds from one to the next, with at least two quiet looks back in between.
- **After a fish** - The words stop at once. It doesn't ask again until it's back at red, and the 40 seconds still apply. One fish at very low energy only keeps it out of red for about 10 seconds, so starting the wait again there would nag.
- **Cut short** - Words that were up for less than 2.5 seconds don't count, so it says them again on its next look back at red.

The saved count, `turtleTideAsked`, isn't used any more. An old one in a browser is ignored.

**How often it looks back** - Measured in the game loop, with the drawing and sound replaced. A made-up player wandered about, climbed for air and mostly caught fewer than six fish. There were 24 dives of 4 minutes with the guide's lessons finished, and 24 as a new player.

| | Lessons finished | New player |
| --- | --- | --- |
| Looks back in a dive | 6 to 10 | 5 to 9 |
| Usual time between them | 24 s | 25 s |
| Longest time between them | 72 s | 79 s |
| Dives where it asked | 22 of 24 | 21 of 24 |

- The time between looks includes any spell when energy was above 33.
- Each of the 5 dives without words had two looks back at red at most, and any second one was cut short before the words came up. Energy was only red for 8 seconds in two of them, and for 55 to 88 seconds in the rest.
- Climbing took up about 35% of the time with low energy, and it never looks back then. Animals, whales, dolphins, divers and shallow water took up about 10%. None of those rules changed, and nor did how often it looks back.
- Of 66 repeats, 26 came less than 40 seconds after the one before. In every case those words had been cut short before there was time to read them.

**Played in the browser** at 390 x 844, driven by a script, from energy 26 on a browser that had already used up its three dives.

- **First dive** - It looked back at 3 and 18 seconds, asked at 33 and looked back quietly at 50. A dangerous animal ended the dive at 60.
- **Second dive** - It looked back at 3 and 20 seconds, asked at 35, looked back quietly at 50 and 63, and asked again at 124. That gap was long because it climbed for air and then a family of whales was within 28 m. It started catching fish at 131 seconds, and there were no more looks or words up to 187. The script kept other animals away in this dive.
- The browser pane went back to its own width during parts of both dives. The words were seen on the screen at 390 x 844 once in each.

**Not checked** - A real phone. A fish caught while the words are up, and reduced motion, are only covered by the tests.

**Try it** - Port **65161**, a copy in `/tmp/turtle-asks-65161`. It's this uncommitted build on top of `2ef1d09`.

1. Open <http://192.168.1.36:65161/turtle-tide.html?energy=26> on a phone on the same Wi-Fi and tap Swim.
2. Swim about without catching fish. It looks back after a few seconds, then asks for fish on the second or third look, at about 20 to 35 seconds.
3. Carry on without fish, and come up for air when you need to. It looks back quietly, then asks again about a minute after the first time. It takes longer if you're climbing or an animal is close.
4. Catch a few fish. It stops asking.
5. Finish, and start another dive. It asks again.

Does it ask often enough, or too often? Change `asking.again` in `effort.js`.

### 2026-12-23 - Speaking on the first look back

The player tried the build above and said "Didn't see text". The turtle looked back from energy 33 but only spoke below 25, and never on its first look. A few fish were enough to wake it up before it said anything. **It now speaks on its first look back in a dive**, at any energy below 33. This replaces "The first time" and "at red" in the notes above, and the numbers there were measured with the old rule. The 40 seconds before it asks again haven't changed.
