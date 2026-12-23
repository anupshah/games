# Phase 3i.3. A pod of dolphins

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#dolphins-and-finding-the-shallows-2026-12-22) · [Progress log](#progress-log)

## Plan

**Goal** - A big, fast, noisy pod races in, plays with the turtle for a while and races off again.

**Opus 5.6 · high** · Work solo.

Read [animal bodies and movement](research-animal-bodies.md) first. It has real sizes, markings and swimming for these animals, with what to change in the present models. Figures marked as estimates are only a starting point. Read [the draft words, pictures and sounds](research-animal-facts.md) first. The player approves a dolphin recording before it is downloaded.

**What the player asked for** (2026-12-22)

- **A real pod** - Many more than two.
- **Fast** - The turtle could easily swim past them. Dolphins are much quicker than a turtle.
- **Excited clicks** - Echolocation and clicking sounds as they get near.
- **Meeting from the side** - The turtle would never catch them from behind. It meets them from the side and turns to swim along, or they turn and swim with the turtle for a bit.
- **Playful** - Some bob their heads and bodies, and one or two wave, with the turtle waving back, before they all swim off.
- **Realistic** swimming and sounds. The player suggested looking on the site they shared earlier, which was Pixabay.

**Choices made by the coordinator** (the player can change them)

- **Why they were slow** - They swim at 2.7 m/s now, and the turtle at 3.4 m/s or more. The pod should arrive and leave at about 9 to 10 m/s, and slow down to stay with the turtle.
- **How many** - About 8 to 12, with a calf beside its mother. Fewer at low quality, but never fewer than 6.
- **How long** - About 20 seconds together, so there's time to enjoy it. The dolphins do the work of staying close, so a child only has to keep swimming. Steering away ends it kindly.
- **How they move** - The tail beats up and down, not side to side. They roll, cross over each other, leap when near the surface, and breathe out through the blowhole. A dolphin waves by rolling and lifting a flipper. Use the turtle's flipper wave from Phase 3i.2.
- **Sounds** - Make the clicks, buzzes and whistles in code, building on the present ones in `audio.js`. Clicks speed up as the pod gets near. If a recording would clearly be better, list a few with links, licences and what each would be used for, and leave the player to approve them. Download nothing.
- **Safe and calm** - No danger arrives while the pod is there. It keeps clear of the way up to air, and low oxygen comes before it. Bumping into a dolphin does no harm (Phase 3g).
- **In a race** - The pod can cross in the distance, but doesn't join in.

## Phase 3i.3 tasks

- [x] Study how real dolphins swim and play, and record what was learnt, with sources.
- [x] Build the pod, its swimming, and its fast arrival and exit.
- [x] Let it join the turtle from the side and stay alongside, with bobbing, rolling, leaps and a wave.
- [x] Add the clicks and whistles, which get busier as the pod comes near.
  - Measured, not heard.
- [x] Make it give way to low oxygen, and end kindly when the player steers away.
- [x] Test it from both sides, near reefs, near the surface and over many simulated dives.
- [x] Measure frame times with the whole pod in view against the last commit, `dc60872`.
  - Measured on this Mac. No phone was measured.
- [x] Player review. "Dolphins are awesome" on 2026-12-23. The questions below about the sounds, a phone and a child are still open.

**Pass when** a child feels that a pod of fast, friendly dolphins came to play, and wants to meet them again.

## Waiting for the player

The preview is on this computer at port 65150 until it restarts: `http://localhost:65150/turtle-tide.html`, or `http://192.168.1.36:65150/turtle-tide.html` on the same Wi-Fi.

1. **The pod** - Open the address with `?try=dolphins` on the end, and press Swim. The dolphins set out after about 4 seconds and reach you about 5 seconds later. Just keep swimming. Does it feel like a pod of friendly dolphins came to play? Is about 20 seconds long enough?
2. **The sound, with headphones and then a phone speaker** - Listen to the clicks and whistles as they come near. Nobody has heard them yet. Are they excited and friendly, or too loud, too shrill or too electronic?
3. **The wave** - A dolphin beside you rolls on its side and lifts a flipper, about 5 seconds after they gather. Does the turtle look at that dolphin and wave the flipper on its side? Is it clear that the dolphin is waving?
4. **Leaps** - Swim within about 3 m of the surface. Dolphins rush up through it and dive back in with bubbles. The sea's surface can't be seen through from below, so they're out of sight while they're in the air. Is that all right?
5. **Going your own way** - Turn right round while they play. They should race off and leave you to it. Then chase a fish with a smaller turn. They should stay.
6. **On a phone, both ways up** - Is it smooth on the Samsung A16 with the whole pod there?
7. **An ordinary dive** - Leave out `?try=dolphins`. The pod should come about 1 to 3 minutes in. Is that often enough, or too often?
8. **A recording** - If the made sounds aren't good enough, choose one from [the recordings](#recordings-to-choose-from) below.

## What real dolphins do

Sizes, colours and swimming come from [the research](research-animal-bodies.md#dolphins), which has the sources: SeaWorld, NOAA, and Fish's and Rohr's studies of how they swim. The model is a **bottlenose**, 2.5 m long, with a calf of 1.3 m.

- **The tail beats up and down** by about a fifth of the body's length. It keeps the same swing and beats faster at speed. The game does the same, up to 3.5 beats a second, because faster would be a blur.
- **They ride in a loose group**, with a calf close beside its mother. Each has its own beat, speed and place in the game.
- **They breathe at the top** through one blowhole, with a quick puff.
- **They click faster as they close in on something**, until the clicks run together into a buzz. Each dolphin has a whistle of its own and repeats it. This is general knowledge, not from a source I checked.
- **Real dolphins don't wave.** Ones that swim on their side and look at you are the nearest thing to it.

The model was compared with photographs from the side, the front and above, on Wikimedia Commons, Wikipedia and NOAA's site. None were saved.

## Recordings to choose from

The sounds are made in code, so none of these are needed. They're here in case the player prefers a recording. Nobody has listened to them in this phase, and none were downloaded. Their pages say they're all CC0, which means free to use with no credit.

- [Dolphins, by felix.blume](https://freesound.org/people/felix.blume/sounds/161691/) - 44 seconds of excited calls. It's the first choice, for the pod as it arrives and plays.
- [Dolphins, by geraldfiebig](https://freesound.org/people/geraldfiebig/sounds/385796/) - 3 minutes of chatter and a breath through the blowhole. It could be used for the chatter or the breath.
- [Dolphin whistles, by craigsmith](https://freesound.org/people/craigsmith/sounds/437947/) - 25 seconds of whistles, as a spare.

## Where the values are

- `podding` in `pod.js` - when the pod comes, how many there are, how fast they go and when they leave.
- `places`, `acts` and `lasts` in `pod.js` - where each one swims, and what they do and when.
- `dolphin.js` - how the body and tail move. The drawing and the nudge both use it.
- `bottlenose.js` - the model.
- `clicking` and `whistling` in `audio.js` - how loud they are. `trains` and `whistles` are the sounds themselves.

## Progress log

- **2026-12-23 22:02** - Built a bottlenose dolphin (`bottlenose.js`, `dolphin.js`) with a tail that beats up and down, and compared it with photographs from the side, the front and above.
- **2026-12-23 22:02** - Built the pod's visit (`pod.js`): it races in from one side, plays and races off. `?try=dolphins` brings it. It has clicks, whistles, leaps, breaths and a wave, all still to be checked and tuned. The 99 tests for the game loop, sound, divers and effects pass.
- **2026-12-23 22:14** - Tuned the visit: the dolphins keep up with a turtle that weaves, climbs or dives, stay out of each other and off the way up, and wave where the whole dolphin is on the screen, upright and sideways. Turned the clicks and whistles up after measuring them. Added `tests/pod.test.mjs` and tests for the sounds and the game loop, and they pass.
- **2026-12-23 22:40, finished and waiting for the player**
  - **How it goes** - 9 to 12 dolphins race in from one side at about 9.6 m/s, and reach the turtle in about 5 seconds. They play round it for 20 seconds, then race off and are out of sight within about 12. They bob, roll, cross over, leap, breathe and look at the turtle, and one or two wave.
  - **The child's choice** - Nothing changes the steering or the speed. A test compares every step with a turtle on its own, and a turtle that swims straight on isn't moved at all. One that chases about can bump into a dolphin and gets the usual gentle nudge.
  - **The way up** - The dolphins slide aside from the water above and ahead of the turtle. In 35 simulated climbs from the middle of a visit, the turtle reached the air as quickly as it does alone, to within a tenth of a second.
  - **The wave** - The turtle picks its flipper from where the waving dolphin is on the screen at that moment. If the turtle spins and the dolphin ends up on the other side, the flipper comes down and doesn't wave at nobody. It was checked on both sides, upright and sideways.
  - **Leaps** - On a sideways screen they leap further ahead, and only while the turtle is no deeper than about 5 m, or they'd be off the top of the screen. Upright, it's 9 m. Deeper than that they roll in place of leaping.
  - **What comes first** - The pod leaves at once for the low oxygen warning, a breath, a danger, a race, the divers or a close look at a whale's face. It also leaves if a reef closes in, or if the turtle turns more than about 110 degrees and keeps going. A turn after a fish doesn't end it.
  - **Two or three crossing dolphins** no longer come in ordinary dives, because the pod replaces them. `?try=dolphin` still brings them. The pod doesn't cross in the distance during a race, which the plan allowed but didn't ask for.
  - **No words** were added. The dolphins fill the screen, and the wave needs no explaining.
  - **How often** - From 60 made-up dives of 5 minutes, by a player who follows fish and breathes on time, the pod came in 58, with 1.4 visits a dive. The first came about 2 minutes in on average, never before 40 seconds or after 4 minutes 10. Half of the visits lasted the whole 20 seconds. Most of the others ended because the turtle turned right round or a reef was close.
  - **A player who wanders about** met the pod in 60 of 60 dives, but only 1 visit in 10 lasted the whole 20 seconds, because that player often turns round and often goes up for air.
  - **What it does to the others** - In the same made-up dives, dangers went from 2.1 to 1.9 a dive, the divers from 0.67 to 0.50 meetings, and races from 0.45 to 0.43. Other animals wait up to 20 seconds when it's the pod's turn.
  - **Loudness** - Average levels, measured from the game's own audio code: the pod is at -49 dB far off, -39 dB half way and -30 dB beside the turtle. The music is at -27 dB and the sea at -32 dB. The clicks and whistles stop within a tenth of a second for the low oxygen warning, and for a danger.
  - **Bubbles** - Dolphins only leave a wake within 0.8 m of the surface. Before, a pod left rows of bubbles like strings of beads.
  - **The tail nudges now** - The parts that push the turtle follow the same movement as the drawn tail, and a test compares the two.
  - **Frame times** - On this Mac, with 10 dolphins there for most of the run, the middle frame took 8.0 and 8.5 ms at 390 x 844, and 7.3 and 8.4 ms in `dc60872`. At 844 x 390 it took 9.8 ms both times, and 9.3 ms in `dc60872`. So the pod adds about half a millisecond. A third round was slow for both, because the computer was busy, so I left it out. Working out where the dolphins go takes 0.05 ms a frame. The small change to where they leap came after this.
  - **Slower phones** - With `quality=low`, or when the game lowers its own quality, there are 6 or 7 dolphins.
  - **Played in the browser** - A whole visit from both sides, turning away, low oxygen in the middle, past a reef, near the surface, a pause, reduced motion, low quality, `?try=dolphin` and `?meet=dolphin`. Everything up to the pause was played at both 390 x 844 and 844 x 390, and the rest at 844 x 390. There were no errors.
  - **Tests** - All 629 pass on a copy of the committed game (`03d5db7`, which has the new map) with only this phase's files added. 19 of them are new.
  - **A test that counts animals** in `encounters.test.mjs` played only 6 dives, which was too few. The longer dolphin shifted the made-up dives a little, and it fell just under its limit. Over 24 other dives, later dives had 1.49 times as many dangers as first dives, and 1.47 without this phase. So the test now plays 12, and its limit is the same.
  - **For Phase 6** - The new files to cache are `pod.js`, `dolphin.js` and `bottlenose.js`.
- **2026-12-23, checked by the coordinator** - Played `?try=dolphins` at 844 x 390 and 390 x 844: the arrival, a wave with the flipper on the dolphin's side, a leap, a pause, a climb and turning away. No page errors.
