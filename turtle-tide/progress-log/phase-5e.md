# Phase 5e. Seeing what's above the water

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#ships-and-people-above-the-water-2026-12-24) · [Progress log](#progress-log)

## Plan

**Goal** - From under the water you can make out the rest of a fishing ship, and the people standing in the shallows, wobbling through the surface.

**Opus 5.6 · medium** · Work solo. It comes after Phase 5d, which changes the same files.

**Why nothing shows now**

- The surface in `water.js` works like real water. Seen at a low angle from below it's a mirror, and the world above only shows through a round window overhead. The turtle nearly always looks ahead, so it nearly always sees the mirror.
- People are drawn in that window (`standing` in `water.js`), as a head and a body, so they only show when they're nearly overhead.
- The ship isn't drawn there at all. Its cabin, mast and arms are in the model, but the surface covers them.

**Choices made by the coordinator** (the player can change them)

- **Clearer than real water.** The top of a ship and of the people shows through the surface at low angles too. It bends and wobbles with the waves, is a little paler and bluer than what's below, and joins up with the hull or the legs at the waterline. You can tell what it is at a glance.
- **Only these things.** The surface looks the same as now everywhere else, and it costs nothing when no ship or person is near.

## Phase 5e tasks

- [x] Show the ship's cabin, mast, arms and sides through the surface.
- [x] Show the people's bodies, arms and heads the same way, with the clothes and skin they already have.
- [x] Look at both from far off, close by, straight underneath and at the surface during a breath.
- [x] Check the reflection, the net's floats, a slower phone's plainer surface and reduced motion.
- [x] Measure the frame times, with and without a ship or people.
- [ ] Player review.

## Waiting for the player

Add one of these to the end of the game's address, such as `turtle-tide.html?try=ship`. They save nothing.

- **`?try=ship`** - Press "Swim!" and watch the ship come. Can you see its cabin, mast and arms through the top of the water? Is it clear enough, and does it wobble the right amount?
- **`?try=net`** - Look for the ropes that go up from the net to the ship's arm.
- **`?try=people`** - Swim up to the people, then come up for air beside them. Do they look right, heads included?
- **`?try=course1`** - Take the ride and look up at the ships at anchor.
- **On the phone** - Is it still smooth with a ship or people near?

## Progress log

**2026-12-24** - Built, and waiting for the player.

How it works:

- **One small picture** - When a ship or a person is in view and near enough, they're drawn once more from the same camera into a picture of their own. The surface shader in `water.js` puts it on the surface, moved a little by the ripples. It's drawn at 60% of the screen's size, or 45% on a slow phone, and never more than 900 pixels long. The values are in `aloft.js`.
- **The join at the waterline** - The picture is straight ahead through the water, not bent as real water would bend it, so it meets the hull and the legs. Anything in it that's nearer than the surface is left out, or the legs would show twice.
- **Taller** - What's above the water is drawn 1.33 times as tall, which is about what water does. It also shows more of the cabin over the side of the deck.
- **Wobble** - It's smaller for something that looks small. With reduced motion a fifth of it is left.

Choices that change something the player has seen:

- **People have heads.** The models stopped at the neck, and only the round window drew a plain head. They now have a simple face, with hair in `paddlers.js` for each person.
- **The round window doesn't draw people itself any more**, because they'd be there twice. The plain reflection of them on a slow phone is gone too.
- **People's legs aren't in the reflection.** Upside down above somebody's head, they looked like another person.
- **The net's ropes go to the end of the ship's arm.** They used to end in the air, which nobody could see.

Results:

- **Looked at** on this Mac at 390 x 844: a ship from 55 to 14 metres and from underneath, a net with its ship, and people from 2.5 to 12 metres. Also a ship and people during a breath, and both on the plainer surface. Reduced motion was only looked at with people. People were also looked at at 844 x 390.
- **Fast rides** - A ship like the ones at anchor was put in front of the turtle in `?try=course1`, and it shows. The ride itself wasn't swum. Its ships are drawn by the same code.
- **Frame time** at 390 x 844, as the middle of 150 frames, before and after: 4.0 to 4.1 ms and 4.5 to 4.7 ms with a ship 30 metres off, and 5.4 to 5.5 ms and 6.0 to 6.8 ms with people. With nothing in view there's no extra drawing. Those times were 3.4 to 4.5 ms before and 4.1 to 4.6 ms after, and the same view varied by up to 1 ms between runs.
- **The first ship** - One picture with everything in it is taken before the dive starts. The first frame with a ship took 8 ms, and the next ones 3 ms.
- **Tests** - The full set had 969 tests and one failure: the loading bar in `turtle-tide.html` counted one script too few, because of `aloft.js`. That number is fixed and `hud.test.mjs` passes. The full set wasn't run again after it.
- **Not checked** - A real phone.
