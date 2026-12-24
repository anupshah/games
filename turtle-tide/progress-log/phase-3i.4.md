# Phase 3i.4. Big gentle animals

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#whales-the-great-white-and-the-octopus-2026-12-23) · [Progress log](#progress-log)

## Plan

**Goal** - Three big animals that are harmless. The two sharks look alarming at first.

**Opus 5.6 · high** · Work solo.

**What the player asked for** (2026-12-23)

- **A bigger harmless shark** near the reefs, just larger than a person, with its mouth open and rows of teeth showing.
- **A giant whale shark.**
- **A sunfish.**

**Choices made by the coordinator** (the player can change them)

- **A sand tiger shark** - It fits the player's description. It hangs almost still, or cruises slowly, near pillars, overhangs and later the wreck. Its size, shape, colours, teeth and nature are in [the research](research-big-animals-and-ships.md). Look at a few photographs before building it, without saving any.
- **Which shark is which** - The great white shows its teeth too, so the sand tiger needs its own outline with two back fins of nearly the same size, brown colour, spots and slow way of swimming. It has no warning sign and no danger music, and never comes near the turtle or a dangerous shark. Only the danger warning means danger.
- **What to call it** - Its other name, grey nurse shark, is less likely to be confused with the tiger shark, which is dangerous in this game. Use that name for players and in the code.
- **A whale shark** - It's as long as a real one, with its pattern of pale spots, a wide mouth and small fish swimming with it. A few of the game's gold fish can be near its mouth, because young golden trevally do that. It's slow enough to swim beside from tail to face. It uses the catching up, the nudge and the camera made for the humpback.
- **An ocean sunfish** - A huge flat, round fish with a tall fin above and below and hardly any tail. It drifts slowly in open water, and sometimes lies on its side near the surface. The turtle can swim up and round it. It gets the usual gentle nudge. Research its size, shape and swimming first, with sources, because it isn't in the research yet.
- **How often** - The whale shark is rare, so it stays special. None of them crowds out the dolphins or humpbacks.

## Phase 3i.4 tasks

- [x] Research both animals, and note the sources. See [the research](research-big-animals-and-ships.md).
- [x] Build the grey nurse shark, and put it near pillars and reefs.
- [x] Build the whale shark, and let the turtle swim beside it.
- [x] Research and build the ocean sunfish, and let the turtle swim round it.
- [x] Compare all the sharks side by side at both phone sizes, near and far.
- [x] Test that none of them can end a dive, start a warning or keep the turtle from air.
- [x] Add `?try=nurse`, `?try=whaleshark` and `?try=sunfish`.
- [x] Add their facts to the list for Phase 3k.
- [ ] Player review.

## Waiting for the player

Add each of these to the end of the game's address.

- `?try=whaleshark` - A whale shark comes towards you from the right, a few seconds after you start. Swim down a little, level with its tail or its side, and keep going the same way as it. The turtle slows down and then stays by its face for about 8 seconds. Climb or turn away in the middle, and check that it lets go at once.
- `?try=sunfish` - A sunfish is ahead and to the right. Swim round it. If you stay near, it comes up after about 12 seconds and lies on its side for 16 seconds.
- `?try=nurse` - A grey nurse shark is by the pillars ahead, a little to the right. Swim down for a second, turn slightly right, and it's beside you in about 7 seconds.

Questions for the player:

- Does each one look real, near and far? Is it clear that the grey nurse shark isn't the great white?
- Is 8 seconds by the whale shark's face right, and is it slow enough beside it?
- Is about one dive in four right for the whale shark? It's meant to be rare.
- Does it run as smoothly as before on a phone, and do touch and tilt work beside the whale shark?

## Progress log

### 2026-12-24 · The three animals

Built by a subagent on codex/turtle-tide after 3046d86, uncommitted. The player hasn't seen it yet.

**Where things are**

- How each one behaves is in `nurse-shark.js`, `whale-shark.js` and `sunfish.js`, with its values at the top. `visitor.js` has what the whale shark and the sunfish share. `harmless.js` decides when each can come. The models of the whale shark, the sunfish and the striped fish are in `gentle-bodies.js`, and the grey nurse shark's is in `sharks.js` with the others.

**The grey nurse shark**

- It's 2.9 m long, bronze above and pale below with brown spots, with two back fins of nearly the same size and thin teeth that always show.
- Half of the pillars and reefs without divers have one, and the same place has it for the whole dive. It hangs almost still, or goes along at up to 0.42 m/s. It moves on at 1.15 m/s when the turtle comes close behind it, and waits when the turtle is in front.
- It fades into the haze between 27 and 37 m. It also fades out when a dangerous animal or a race comes.

**The whale shark**

- It's 10 m long, with pale spots and bars, ridges, a wide mouth at the front that opens now and then, three suckerfish and nine young golden trevally by its head.
- Three dives in ten are due one, between 75 and 190 seconds in. In 150 pretend dives of 5 minutes it came in 37, because it only comes where there's room.
- It swims at 1.1 m/s. Beside it the turtle slows to 1.2 m/s more than that, and then keeps level with its face for 8 seconds. The view turns to its face, as with the humpback. The whale shark doesn't turn its head, because a fish can't.

**The ocean sunfish**

- It's 2.2 m long and 3 m from fin to fin, a little bigger than the average. Its fins row together to the same side. It has a scalloped edge where a tail would be.
- 45 dives in 100 are due one. In the 150 pretend dives it came in 61. It drifts at 0.5 m/s.
- About every 50 seconds it comes up and lies on its side for 16 seconds. If the turtle needs to climb there, it stands on edge again and comes no lower.

**Sharing the sea**

- There's only ever a whale shark or a sunfish, not both. Neither comes during a danger, a race, a pod, a family of humpbacks close by or a meeting with the divers. While one is there, no other animal or race starts until it turns to leave. If there's no room for one that's due within 12 seconds, the other animals get at least 45 seconds to themselves.
- 80 pretend dives of 5 minutes before and after: 115 and 115 pods of dolphins, 183 and 186 families of humpbacks, 55 and 57 races, and 164 and 158 meetings with divers. Close visits from humpbacks went from 138 to 117, sharks from 150 to 122 and jellyfish from 154 to 133. Those fell because the new animals take some of the time.

**Sources**

- The two sharks are in [the research](research-big-animals-and-ships.md). The shapes were compared with photographs of each animal on Wikimedia Commons. None was saved.
- Sunfish size and shape: [Wikipedia](https://en.wikipedia.org/wiki/Ocean_sunfish). The average is 1.8 m long and 2.5 m from fin to fin.
- Sunfish swimming: [Watanabe and Sato, 2008](https://pmc.ncbi.nlm.nih.gov/articles/PMC2562982/). They cruise at 0.4 to 0.7 m/s with 0.3 to 0.6 strokes a second, and the top and bottom fins stroke together.
- Lying near the surface: it warms up again there after deep dives for food ([Nakamura, Goto and Sato, 2015](https://datadryad.org/dataset/doi:10.5061/dryad.84393)), and birds and small fish pick parasites off it ([FISHBIO](https://fishbio.com/ocean-sunbathers/)).

**What was tested**

- All 663 tests pass. `harmless.test.mjs` is new. It checks that nothing appears or vanishes in clear water, that none of them starts a warning, that climbing for air is as quick as in open water, that none swims into the turtle or rock, and that a climb or a turn beside the whale shark lets go at once.
- Looked at each animal from the side, the front, three-quarters, above, below and behind, and far off. Compared the great white, tiger shark, blacktip reef shark, grey nurse shark and whale shark side by side at 390 x 844 and 844 x 390, near and far.
- Played all three links in the desktop app's browser at both sizes, and an ordinary dive for 25 seconds, with no page errors. Reduced motion was played with the whale shark at 844 x 390, and with the other two at 390 x 844.
- The grey nurse shark adds one draw call, and the other two add two each, on top of 38 to 115. The whale shark adds about 13,600 triangles, the sunfish 11,400 and the grey nurse shark 5,000, on top of 300,000 to 1,750,000. The middle frame time was 8.5 ms before and 9.2 ms after with the whale shark, 16.6 and 15.7 ms at the pillars, and 9.1 to 10 ms before and 9.9 to 12.6 ms after with the sunfish. The same scene varies by 2 to 3 ms from one run to the next on this computer, so a small cost for the sunfish can't be ruled out.

**Not checked** - A real phone, touch and tilt. Nobody could hear the audio, and nothing new makes a sound. In the game, the sunfish on its side was only seen from far off. Up close it was seen in a test page.

### 2026-12-24 · Review

Reviewed by a subagent after 5248266, uncommitted.

- **Following an animal kept everything else away** - A child who followed the sunfish past its time to leave had no dolphins, races or dangerous animals for as long as they followed it, which was 400 seconds in a test. The same went for the whale shark and the submarine. They now stop holding the others back when they turn to leave, after 80 to 100 seconds.
- **The waiting time was counted wrongly** - When there was no room for one animal, the next one due started its own wait straight away. The dolphins, sharks and jellyfish could be held back several times in a row. Now they get their 45 seconds first.
- **Sharks, jellyfish and humpbacks come more often again** - The wait for room went from 28 to 12 seconds, and the time left to the others from 30 to 45. In 240 pretend dives of 5 minutes:

| | Before the new animals | With the submarine | Now |
|---|---|---|---|
| Sharks | 431 | 348 | 363 |
| Jellyfish | 446 | 382 | 393 |
| Close visits from humpbacks | 423 | 347 | 384 |
| Sunfish | - | 93 | 72 |
| Submarine | - | 65 | 49 |

  Counts vary by about 20 by chance.
- **The tests** - Many tests in `main.test.mjs` ran with the other animals held back, because earlier tests didn't put the game's own code back properly. Each test now starts with the real code. New tests check that each harmless animal is drawn, moves the turtle aside, holds the others back and goes when a danger comes.

**Still to consider** - A grey nurse shark never leaves, so nothing else comes while the turtle stays within 26 m of it.
