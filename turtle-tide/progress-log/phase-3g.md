# Phase 3g. Danger you can read

[Overview and handoff](../PLAN.md) · [The player's review](review-after-3d.md) · [Progress log](#progress-log)

## Plan

**Goal** - A player knows an animal is dangerous before it reaches them, and knows what to do.

**Opus 5.6 · high** · Work solo.

Read the player's own words in [the review](review-after-3d.md) first. They win over this plan where the two differ.

**What the player asked for** (2026-12-22, after playing Phase 3d)

- **Jellyfish warning** - It wasn't clear whether to eat it or avoid it. Warn the player as they approach, again like a first lesson.
- **Jellyfish movement** - The tentacles move more, and the body pulses as a real jellyfish does when it swims. The player compared it to the legs in breaststroke.
- **Jellyfish shimmer** - White light runs up and down some of the tentacles, like electricity, on different ones at different times.
- **Shark warning** - The shark is great, and needs a warning too.
- **Distinctive sharks** - After playing Phase 3f, the player suggested a great white, a tiger shark or both, which also gives Phase 3k something interesting to say about each.
- **Warnings by the turtle** - They start near the turtle's head, because the usual place is too far away to notice. Phase 3f.1 builds this for the shared hint line.

**Choices made by the coordinator** (the player can change them)

- **All dangerous animals are for avoiding** - The player mentioned that some real turtles eat jellyfish and can bite back at sharks. Both would make the rule harder for a child to learn, so they're kept as ideas for later.
- **Words the first few times** - Use the shared hint line, such as "Jellyfish sting! Swim around it". After a few meetings with each kind, a small sign is enough. Remember this on the device.
- **Only sharks and jellyfish end a dive** - The player decided on 2026-12-22 that bumping into a whale, a dolphin or a person doesn't cost a turn. The turtle is gently nudged aside instead, with a soft sound, and it never gets stuck or pushed into a reef. "Watch out!" is only for sharks and jellyfish, so it always means real danger. Remove the ending screens for whales and dolphins.
- **In a race too** - The "Watch out!" from Phase 3f uses the same warnings, timed for the faster speed.
- **Make it easy to find** - In a race "Watch out! A shark!" shows for 2 to 3 seconds, while the shark is still small and hazy about 25 to 30 m away. The coordinator couldn't see it in one of two pictures. The sign should point to the animal, and the animal should stand out from the water sooner.
- **Low oxygen always wins** - Its words, colour and sound stay the most urgent.
- **Two sharks** - A great white, with its heavy body, sharp line between grey and white, and tall fin. A tiger shark, with its blunt head and stripes. They swim and behave in the same way, so the rule for a child is the same.
- **Danger music comes next** - [Phase 3g.1](phase-3g.1.md) adds it. Leave one value for how near the danger is, which it can follow.
- **The touch area stays honest** - If the jellyfish moves more, its danger area has to match what the player sees.

## Phase 3g tasks

- [x] Add the warnings for each kind, early enough to act on at any energy, and show which way the animal is.
- [x] Rework the jellyfish: pulsing body, trailing tentacles, and light that runs along some of them.
- [x] Model the great white and the tiger shark, and check that each is easy to recognise at a distance and up close. Keep their danger areas inside the visible body.
- [x] Test the warnings against real distance and time for all four kinds, and rerun the encounter tests.
- [x] Check without sound, with reduced motion, and without relying on colour.
- [x] Player review. On 2026-12-23 the player said yes, they notice a shark or jellyfish in time to get away. A new player still has to try it.

**Pass when** a new player avoids a first jellyfish and a first shark because the game told them to in time, and nobody mistakes a jellyfish for food.

## Waiting for the player

The shark, jellyfish, whale and dolphin links start a real dive in deep water. The animal comes into view about 25 to 35 seconds after **Swim**. `guide=1` starts the lessons again, so the words show.

- [Great white](http://192.168.1.36:64651/turtle-tide.html?try=white&guide=1)
- [Tiger shark](http://192.168.1.36:64651/turtle-tide.html?try=tiger&guide=1)
- [Jellyfish](http://192.168.1.36:64651/turtle-tide.html?try=jellyfish&guide=1)
- [Whale](http://192.168.1.36:64651/turtle-tide.html?try=whale) and [dolphins](http://192.168.1.36:64651/turtle-tide.html?try=dolphin)
- [Divers](http://192.168.1.36:64651/turtle-tide.html?try=diver), who come into view about 10 seconds after **Swim** and swim across in front
- [A race with a shark](http://192.168.1.36:64651/turtle-tide.html?rainbow=shark&guide=1)

**Things to try**

1. **First jellyfish and first shark** - Ideally with a child who hasn't seen them. Did they swim around it because the game told them to? Did anyone try to eat the jellyfish?
2. **The sign** - Is it clear that it points at the animal? Does it get in the way?
3. **Turn away from a shark** as it comes closer. The sign moves to that edge of the screen. Does that make sense?
4. **The two sharks** - Can you tell them apart from far away?
5. **The jellyfish** - Do the pulse, the tentacles and the white light look right?
6. **Swim into the whale, a dolphin and a diver.** Is the nudge gentle enough, and is the sound soft and friendly? Nobody has listened to it.
7. **In a race** - Do you notice the shark in time?
8. **Meet each kind four times without `guide=1`.** From the fourth time there's only the sign. Is that enough?
9. Try it on a phone, with Sound off, and with reduced motion on in the phone's settings.

- **Decide about a voice** - After playing this phase, does the game still need a spoken "Watch out!"? See [the review](review-after-3d.md) for the case for and against.

## Changing it

| Name | File | Now | What it changes |
| --- | --- | --- | --- |
| `warning.soon` | `danger.js` | 6.5 s | How early it warns, at the turtle's speed |
| `warning.close` | `danger.js` | 14 m | Nearer than this it warns even when the animal is off the screen |
| `warning.lessons` | `danger.js` | 3 | How many meetings with each kind have words |
| `words` | `danger.js` | | What the warnings say |
| `sight` | `encounters.js` | 44 m for a shark, 34 m for a jellyfish | The furthest away a warning can start |
| `start`, `near`, `calm` | `sign.js` | | How big the sign is, and how it moves to the animal |
| `cycle`, `hop`, `pinch`, `curl` | `jellyfish.js` | 2.6 s, .36 m, .27, .17 | How it pulses |
| `reach`, `wriggle`, `lag` | `jellyfish.js` | | How far the tentacles swing and how late they follow |
| `nudging` | `nudge.js` | | How hard and how far a whale, a dolphin or a diver pushes |
| `nudge` | `audio.js` | | The sound of a nudge |

## Progress log

### 2026-12-23 · Built

**Warnings** - A yellow warning sign with a "!" starts by the turtle's head and moves to the animal, with a pointer. If the animal is off the screen, the sign goes to that edge. The words show by the turtle as well, for the first three meetings with each kind. The count is saved on the device.

**Jellyfish** - The body squeezes quickly and opens slowly, and each squeeze lifts it a little. The tentacles trail behind and follow later further down. White light runs up some of them and down others, at different times. The area that stings uses the same sums as the drawing.

**Sharks** - The great white has a heavy grey body, a sharp line above a white belly, a tall fin and an even tail. The tiger shark is slimmer, with a blunt head, dark stripes, a small fin and a long top to its tail. They take turns, and swim and behave in the same way.

**Nudges** - Whales, dolphins and divers push the turtle gently aside and turn it to slide past, with a soft low sound and a few bubbles. Their ending screens are gone.

**Choices made**

- **Warnings are about 6.5 seconds away**, so they come sooner when the turtle is faster. In a race that would be 72 m, so it's as soon as the shark can be seen, at 44 m.
- **The same advice for every danger**, "Swim around it". It doesn't mention keys, dragging or tilting, because any way of steering works.
- **In a race the words are only "Watch out! A shark!"**, because there's less time to read.
- **No sound for a warning.** The danger music comes next, and two new sounds at once would be hard to judge.
- **During low oxygen the sign stays**, smaller and still, because the animal can still end the dive. The danger words go at once, and no nudge sound plays.
- **Sharks and jellyfish show through the water sooner** than anything else at the same distance. The water itself is unchanged.
- **Sharks are a little bigger**, about 4.7 m long, which also helps from far away.
- **A nudge never pushes the turtle down when it needs air.**
- **Divers no longer slide out of the turtle's way**, or it could never bump into them.
- **The bubbles** show a nudge to someone playing without sound.
- **With reduced motion** the sign fades in at the animal instead of moving there and doesn't throb, and the tentacles glow softly instead of the light running along them. The jellyfish still swims.
- **The `?try=` links for animals start in deep water**, because from the usual start an animal took 40 seconds or more.

**How early the warnings are**, for a turtle that swims straight into the animal and does nothing

| Animal and speed | Shortest time before a touch | Left after reading the words |
| --- | --- | --- |
| Jellyfish, least energy (3.4 m/s) | 6.2 s, from 22 m | 4.3 s |
| Jellyfish, most energy (5 m/s) | 6.3 s, from 32 m | 4.4 s |
| Shark, least energy | 4.9 s, from 22 m | 2.3 s |
| Shark, most energy | 5.3 s, from 32 m | 2.8 s |
| Shark in a race (11 m/s) | 3.7 s, from 44 m | 2.0 s |
| Whale or dolphin, any speed | no warning, and no touch | |

After reading every word, holding one direction for just over a second still avoided a shark in all 8 directions tried, and a jellyfish in at least 7 of 8.

**Nudges, measured** over 80 meetings with each kind at each speed: the turtle was pressed against a whale for 1.5 s at most, a dolphin for 1.1 s and a diver for .8 s. The usual turn was 17 to 36 degrees. At its usual speeds the most was 89, for a whale met head-on.

**Checked**

- **Tests** - All 409 pass. The 14 new or changed test files each passed 15 times in a row.
- **Danger areas** - The drawn body reaches at least 1.26 times as far out as the part that stings on a jellyfish, all through its pulse, and 1.11 times on both sharks.
- **Pictures** at 390 x 844, 844 x 390 and 1280 x 800, with no page errors: both sharks and the jellyfish from 40 m to 3 m, a race, low oxygen, nudges, the sign at the edge of the screen, and reduced motion on the desktop size.
- **Without sound or colour** - Every warning is a shape, words or both. The sign is a triangle with a "!", and the two sharks differ in outline.
- **The nudge sound, by measurement** - It lasts about half a second. Its average level is about a third of a caught fish's, and there are no clicks.
- **Frame times** at 390 x 844 with double pixels on this Mac, with an animal in view. No phone was tried.

| | Middle | Slowest 5% |
| --- | --- | --- |
| Jellyfish before | 9.5 ms | 13.7 ms |
| Jellyfish now | 9.7 ms | 16.0 ms |
| Shark before | 9.4 ms | 17.2 ms |
| Great white now | 10.4 ms | 16.9 ms |
| Tiger shark now | 9.8 ms | 16.9 ms |
| Race with a shark before | 12.8 ms | 17.7 ms |
| Race with a shark now, three runs | 14.0 to 15.6 ms | 17.9 to 18.2 ms |

One frame in the first of those three races took 96 ms. It didn't happen in the other two, and I don't know what caused it. The middle of a race moves about by a few milliseconds between runs.

**Not checked** - Anyone playing it, including a child. The sound of a nudge, by ear. A phone, its frame times, and a phone's own reduced motion setting (it was switched on in the test page's code).

**Worth knowing** - With the phone on its side, the words can pass over part of a shark for about half a second while they move up to their corner.

**For Phase 3g.1**

- **`threat.near`** in `main.js` is how near the danger is. It's 0 for none, starts to rise when the warning does, and is close to 1 as the animal reaches the turtle. It's already smooth, and falls back to 0 over a few seconds once the animal has passed.
- **`threat.kind`** is `shark` or `jellyfish`, and stays set until `near` is back to 0, so the music can fade out in the right version. It's empty otherwise. Whales, dolphins and divers never set it.
- **Pass both to the audio every frame**, next to the other values it follows.
- **It carries on during low oxygen and a breath**, so the music has to go quiet for `game.warning` and `game.breathing` itself.
- **It stops changing** on the pause and end screens, and starts again from 0 with a new dive.
- **In a race** `near` rises from 0 to 1 in about 4 seconds instead of 5 to 6.

**For Phase 6** - The new files to cache are `danger.js`, `jellyfish.js`, `nudge.js` and `sign.js`.

**Preview** - Port 64651, from `/tmp/turtle-3g-64651`, with these changes uncommitted on top of a2be177. The page and its new files load over the Wi-Fi address from the Mac, and a jellyfish dive ran in real time in a new tab on localhost.

### 2026-12-24 · The sign and the words

**What was wrong** - While a warning still had words, the sign crossed them on its way from the turtle to the animal, on both an upright and a sideways phone. It checked where the words were when they had just appeared, before they'd grown to their full size, and it used its own resting size and not the larger size it's drawn at as it starts.

**What it does now** - It checks the rest of its way on every frame, at the size it's drawn, against the words at their full size. If any of that would cross them, it fades in at the animal, as it does with reduced motion. If the way is clear, it starts by the turtle and moves as before. If the words pass over it later as they move up, it goes straight to its place.

**What a player will notice** - With words up, it fades in at the animal most of the time, because the animal is often level with the words. In 480 made-up warnings for each screen and animal, about 414 to 458 did. Once the three lessons are over there are no words, and it always starts by the turtle.

**Checked**

- A new test looks at every frame of the move for a jellyfish and a shark, at 390 x 844 and 844 x 390, with the real words. The old sign fails it.
- Played in the browser: a jellyfish and a great white at both sizes. The sign never crossed the words in the 1,907 readings when both were showing. In all four it faded in at the animal.
