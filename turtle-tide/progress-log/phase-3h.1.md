# Phase 3h.1. Finding the way

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#dolphins-and-finding-the-shallows-2026-12-22) · [Progress log](#progress-log)

## Plan

**Goal** - The turtle always has a sense of where the shallows are, and so does the player.

**Opus 5.6 · medium** · Work solo.

**What the player asked for** (2026-12-22)

- **A map, or a sense of direction** - At least where the shallows are, because the player isn't sure how to get back to them.
- **Like a real turtle** - A turtle knows where it is, even in the deep blue.

**Choices made by the coordinator** (the player can change them)

- **A small compass while swimming** - A little beach picture at the edge of the screen shows which way the shallows are, and moves as the turtle turns. When the turtle faces them, it's in the middle. It stays quiet and small, so that it isn't mistaken for the fish arrow. It isn't shown in the shallows, and it hides during low oxygen and a race.
- **A simple map on the pause screen** - It shows the beach, the turtle and which way it faces, and the reefs and pillars already found. The landmarks are in the same place in every dive, so finding them means something. Keep the places found between dives.
- **The turtle's own sense** - Sea turtles can sense the Earth's magnetic field and use it to find their way. Check this against a reliable source and offer it as a fact for the turtle's box in Phase 3k.
- **How far** - Work out how long the swim back takes from far out. If it's so long that a child would give up, say so in the notes and suggest something, but don't move the turtle for them.
- **No reading needed** - Pictures first, with few words. It works with a screen reader too.

## Phase 3h.1 tasks

- [x] Add the compass, and check that nobody could confuse it with the fish arrow. They look different and are in different places. Whether a child mixes them up is a question for the player's review.
- [x] Add the map to the pause screen, with the places found so far.
- [x] Save the places found, and cope with storage that's missing or damaged.
- [x] Test that following it from many places leads back to the shallows, around reefs and pillars.
- [ ] Check it at both phone sizes, on a large screen and with reduced motion. The three sizes are done in the browser. Reduced motion is only checked by reading the code (see the progress log).
- [ ] Player review.

**Pass when** a player far out in deep water can find their way back to the beach without help.

## Waiting for the player

The preview is http://192.168.1.36:64874/turtle-tide.html. Tilting needs https.

- [ ] **Can you find your way back?** Open http://192.168.1.36:64874/turtle-tide.html?try=map and press Swim. The dive starts 490 m out. Look at the bottom of the screen for a small beach with a palm tree. Turn towards it until it's in the middle, then keep it there. It goes away once you're in the shallows, after about two and a half minutes. Nothing you do at this address is saved.
- [ ] **Does a child work out what the beach picture means?** Say nothing about it first. If they don't notice it, or don't see that they should turn towards it, it could get bigger or have a few words the first time.
- [ ] **Is it ever mistaken for the fish arrow?** The same address shows both to someone who hasn't caught 20 fish yet.
- [ ] **Is it quiet enough?** In an ordinary dive it appears about 13 seconds in, as the seabed drops away, and stays from then on.
- [ ] **Does the map make sense?** Press Pause at any time. The turtle's light patch shows which way it faces.
- [ ] **Are you happy that the map replaces the two goals on the pause screen?** "Fish give energy and speed" and "Swim up for oxygen" are still on the start screen.
- [ ] **Do the places stay?** In an ordinary dive, swim past a few reefs, pause and press Finish. Reload the page, start again and pause. The same reefs are on the map.
- [ ] **On the Samsung Galaxy A16** - Is it still smooth, and is the beach picture clear of your thumbs, the turtle and the bar at the bottom of the phone?
- [ ] **On an iPhone** - Is the beach picture above the home bar, and is the map clear of the notch with the phone sideways?
- [ ] **The long way back** - Is it fun, or do you want one of the ideas under "How long the way back takes"?

## A fact for Phase 3k

Ready for the turtle's box:

> Sea turtles can feel the Earth's magnetic pull. It's like having a compass inside, and it helps them find their way across the ocean.

- **Source** - [A study in Proceedings of the Royal Society B, 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4132683). It says that young sea turtles use the magnetic fields of different places as markers for finding their way in the open ocean. The [Lohmann Lab at the University of North Carolina](https://lohmannlab.web.unc.edu/research-publications/) has more.
- **Careful with the words** - The study is about loggerheads, and I found nothing that tests olive ridleys, which is the kind of turtle in the game. So say "sea turtles", not "olive ridleys". Scientists still don't know how the sense works.

## Progress log

### 2026-12-23 · Quick review

This covers the compass and the map, between 19149bc and 7100136. The rest of the review is in [Phase 3i.1](phase-3i.1.md#2026-12-23--quick-review).

**No bugs found.** I read all of `compass.js`, `homeward.js`, `chart.js` and `map.js`, and where the rest of the game uses them. That included damaged or full storage, a second tab, a pause, a replay and the screens where the compass has to be hidden.

I played a pause with the map in the finished build, and it's right. No tidying was done here, because the next phase changes the map.

### 2026-12-23 · Built, waiting for the player

#### The compass

- **What it is** - A small beach with a palm tree and a sun, which slides along a thin line at the bottom of the screen. It has no arrow, no ring and no words, and it never throbs. It lights up softly in the middle, when the turtle faces the way home.
- **With the shallows behind** - The picture waits at the end of the line on the side to turn to. It stays on that side until the other way round is at least 70 degrees shorter, so a wobble doesn't move it. Then it fades out and back in at the other end. It never slides across the middle, which would look like facing home.
- **When it's hidden** - In the shallows, in the first dive after "Swim!", during low oxygen, a breath, a danger warning and a race, and for a second afterwards. It also waits while "Follow the arrow to a fish!" is showing.
- **Along the surface** - It shows while the turtle swims at the surface, because that's an easy way home. Only the breath hides it. The first version hid it the whole time there, and the test player got lost.
- **What counts as the shallows** - From 28 m out, where the sand is about 7 m deep. The compass first appears 52 m out. The gap stops it from flickering at the edge.
- **Which part of the shore** - The nearest, which is always straight back. The shore goes on for ever in both directions, so there's no need to return to the start.

#### The way it points

It looks up to 75 m ahead for reefs and pillars, four times a second, and picks the way closest to straight home that's clear. It keeps to one side of a reef once it has chosen. Wide reefs don't matter, because they only lift the turtle.

- **1,200 made-up swims** from up to 960 m out, facing any way, all got back. From more than 150 m out they took about 5% longer than a straight line, and the slowest took 28% longer. The test files repeat a smaller version, with a second player who steers roughly.
- **From between the ridges of the deep reefs**, and from right beside the pillars, every swim got back too.

#### How long the way back takes

From made-up swims, with a turtle that starts roughly facing out to sea. The slow speed is with almost no energy, and the fast one is with a full bar.

| From the shallows | Slow, 3.4 m a second | Middling, 4.2 | Fast, 5 |
| --- | --- | --- | --- |
| 100 m | 35 s | 29 s | 27 s |
| 250 m | 1 min 21 s | 1 min 6 s | 58 s |
| 500 m | 2 min 34 s | 2 min 6 s | 1 min 47 s |
| 800 m | 4 min 6 s | 3 min 19 s | 2 min 48 s |
| 1,500 m | 7 min 36 s | 6 min 10 s | 5 min 10 s |

It takes about as long as the way out did. **Two and a half minutes is probably fine for a child, but four or more is too long without anything new to see.** A session is ten minutes, so someone who swims straight out for more than five can't get back in time. These are ideas only, and nothing is built:

- **Finish, then Dive again** already starts in the shallows, so nobody is ever stuck. It's the quickest way today.
- **A current that flows home** in [Phase 4b](phase-4b.md). A turtle far out could ride one towards the shore at about twice the speed. I'd try this first, because it's still the child who finds the way.
- **Friends going the same way** - The dolphins in [Phase 3i.3](phase-3i.3.md) could swim along towards the shore now and then.

#### The map

- **What it shows** - The beach along the bottom, the pale shallows and the deep sea. The turtle has a light patch in front of it that shows which way it faces. Out to sea is always up. The palm tree is straight across from the turtle, because that's the way home. A pink and purple reef stands for a wide reef, and two grey columns for pillars.
- **What counts as found** - The turtle has been within 18 m of its edge, over any number of dives. That's near enough to have had a good look at it.
- **Far-off turtles** - The map zooms out to fit the turtle and the beach. When pictures would cover each other, the opening pillars and then the places nearest to the turtle are shown, and the rest are left out.
- **It takes the place of the two goals** on the pause screen, to keep that screen calm. The controls stay.
- **It fits whatever room is left** between the title and the buttons. No part of the screen overlaps another at 390 x 844, 844 x 390, 375 x 667, 667 x 375, 320 x 568, 568 x 320 and 1440 x 900, with the score and "3 more fish for your 10th best dive!" both showing. Nothing needs scrolling.
- **For a screen reader** - Keep swimming reads out something like "Map. The shallows are 510 metres away, to your right. You've found 8 places." The compass is hidden from screen readers.

#### What's saved

- Only a list of names such as `deep/0/1`, under `turtleTidePlaces`. The game works out where each one is.
- It's written when a dive stops or pauses, and never in the middle. At most 300 places are kept, which is under 6 KB. The ones found longest ago go first.
- Missing, blocked, full or damaged storage gives a map for this visit. Names that make no sense are left out. If a later version moves a reef, the map shows its new place.
- Places found in another tab are added, not lost.
- `?try=map` reads the player's settings but saves nothing at all.

#### Speed

On this computer, finding the way and looking for new places took 0.03 s in total over a 4 minute swim, and never more than 0.7 ms at once. The compass changes the page only when its place, brightness or light changes, and a test checks that. This hasn't been measured on a phone.

#### Small changes to other files

- `arrow.js` - The fish arrow keeps above the compass when it slides down.
- `style.css` - The title and buttons use `dvh` instead of `%` for their distance from the edges, so that the pause screen can share it. They're in the same place as before.
- `swim.js`, `areas.js` and `reef-places.js` - They share a few things they already worked out. Nothing in the water moves.

**For Phase 6** - The new files to cache are `homeward.js`, `compass.js`, `chart.js` and `map.js`.

#### Tests

All 522 pass, in 41 files. There were 498 in 38.

#### Played

In the built-in browser, with a script that presses the real arrow keys and only knows what the compass shows. It draws every frame, but faster than real time.

- **From `?try=map` home**, at 390 x 844 and at 844 x 390, in about two and a half minutes. A jellyfish hid the compass on the way.
- **A low oxygen breath** at 844 x 390, on the way home. The compass hid for "Swim up for air" and the breath, came back a second later, and led home from there. Nothing was saved.
- **An ordinary dive** at 390 x 844: 170 seconds outwards, a pause with the map, then home by the compass in 87 seconds.
- **A race** at 844 x 390, with the rainbow fish moved in front of the turtle. The compass was hidden all through it and came back afterwards.
- **Finish and a new dive** - The map was gone from the end screen, and the places were still there at the next pause.
- The compass never overlapped the fish arrow, a message or the countdown. It was still fading out for about a tenth of a second as a warning faded in.
- No page errors.

**Not checked**

- A real phone, a notch, a thumb over the compass, Safari, Firefox or a real screen reader.
- Reduced motion in a browser, because the built-in one can't turn it on. Neither the compass nor the map has an animation. The picture still slides as the turtle turns, because that's how it shows the way.
- Whether the compass ever covers a gold fish. From the camera's angles, a fish that low on the screen is one the turtle is already passing over.
- Frame times on a phone.

#### Coordinator's check

All 522 tests pass. In the browser at real speed, a script that saw only the compass on the screen turned the turtle round far out and swam 145 m straight towards the shallows. It wasn't left to swim the whole way. The compass was hidden during low oxygen, a race and in the shallows, and came back after a breath. The map fitted at 390 x 844 and 844 x 390. Places were kept into the next dive, `?try=map` saved nothing, and damaged storage did no harm. No page errors.
