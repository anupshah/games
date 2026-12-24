# Phase 5c. Fishing nets and ships

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#nets-ships-and-fast-courses-2026-12-23) · [Progress log](#progress-log)

## Plan

**Goal** - The turtle meets a real danger from people at sea, and learns to steer around it.

**Opus 5.6 · high** · Work solo. It comes after Phase 5, because it uses the same way of getting free from litter.

**What the player asked for** (2026-12-23)

- **Fishing nets to avoid** - Large fishing ships put in huge nets, which are a real risk for turtles.
- **Ships' hulls and propellers to avoid**, perhaps.

**Choices made by the coordinator** (the player can change them)

- **A net you can see coming** - A big net hangs below a ship, with floats along the top. The ship's shadow and engine come first, then a warning with words and the sign. There's always a way round, under or through a gap.
- **Getting caught isn't the end** - The turtle is held, and the player wriggles it free as with a bag in Phase 5, losing some oxygen and energy. Only sharks and jellyfish end a dive. It can always be done with the oxygen that's left.
- **An escape hatch** - Some real trawl nets have a way out for turtles inside them, called a turtle excluder device. So a turtle that's caught in a trawl gets out through the hatch, and a "What is this?" box explains it. The way past a net, for a turtle that isn't caught, is a separate gap around it. See [the research](research-big-animals-and-ships.md).
- **Ships** - The hull is a dark shape at the surface that rumbles louder as it gets near. The propeller's wash pushes the turtle away before it can touch the blades. Nothing is ever hurt.
- **Room to breathe** - A ship never covers the only place to come up. It doesn't come near while oxygen is low.
- **Rare in an ordinary dive**, and never in a player's first one.

## Phase 5c tasks

- [x] Check the facts about nets, turtles and ships, and note the sources.
- [x] Build the net, with a clear way past it, and the ship above it.
- [x] Add the warnings, and getting caught and free again.
- [x] Test with players who dodge, who ignore warnings and who are slow, and that nobody runs out of air because of a net or a ship.
- [x] Add `?try=net` and `?try=ship`.
- [ ] Player review.

## Progress log

### 2026-12-24 - steps along the way

- **Done** - `trawler.js` (the rules and every value) with `tests/trawler.test.mjs`, which pass. `Energy.tire` in `energy.js`.
- **Next** - join it to `main.js`, then the words and boxes, the drawing (`trawler-bodies.js`), the sound, and the tests of the whole game.
- **Half finished** - nothing. The game doesn't use `trawler.js` yet, so it works as before.
- **Joined up, later the same day** - ships and nets are in the game: `main.js`, the hints and the sign, the red edge and "Swim up to get free!", the boxes, book pages and pictures, the engine sound (`audio.js`) and the first drawing (`trawler-bodies.js`). The tests for those files pass. **Next** - open it in a browser for the first time, fix the drawing, and write the tests of the whole game. **Not checked yet** - anything you'd see, the frame times and the sound's levels.
- **Seen in a browser, same day** - the net, the hatch, the ship and the warning show properly at 390 x 844 and 844 x 390, with no errors. **Next** - the tests of the whole game, book pictures, reduced motion, sound levels, frame times and how often one really comes. Nothing is half finished.
- **After the pause, same day** - smaller holes, floats, ropes and bars, so that they're believable beside the turtle. Tests of the whole game in `tests/main.test.mjs` (both links over 8 worlds, a pause and a saved dive while caught, the next dive, nothing saved by the links, a first dive). In 100 simulated dives of about 6 minutes, with the real game code, one came in 16. **Next** - the shimmer, frame times, sound levels and reduced motion. Nothing is half finished.
- **Finished, same day** - everything below. Nothing is half finished.

### 2026-12-24 - built

**What there is**

- **One kind of net**, a trawl that a fishing ship pulls beside it from a long pole. It has a turtle hatch. I built this one well and left out a second kind.
- **Ways past it** - Round it, or under it (the bottom is 6.2 m down). The front is open at the top too, so nothing is ever over a turtle that swims up from in front of it.
- **Caught** - The turtle stops at the bars, under a hatch with a yellow edge. "Swim up to get free!" shows, as for the plastic bag. Holding up opens the hatch and goes straight on to the air. Oxygen goes twice as fast until then, and energy drops by 10 points once.
- **It never holds a turtle that needs air** - Below 30 seconds of oxygen it isn't held at all. One that's held slips out by itself after 10 seconds, or sooner if oxygen falls below 25. There's no wriggling or tapping, because swimming up already does it.
- **The ship** - A dark hull that rumbles louder as it comes. The water in front moves the turtle aside, and the wash behind the propeller pushes it away.

**Values**, all in `trawler.js`

- **How often** - Due in half of dives (`some`), and 6 in 10 of those have a net. It comes after 40 to 150 seconds, once at most, with at least 50 seconds of oxygen, in deep water with open sea all along its way. Other things often leave no room for it. In 100 simulated dives of about 6 minutes, one came in 12, and the warning showed in 2 of those, because the simulated player swims deep.
- **Never** in a first dive or a lesson, with a race, another animal, a visit, paddlers or litter, or near a reef, the kelp or a wreck.
- **The warning** shows 5.2 seconds before the turtle would reach it.

**Sizes** - The turtle is nearly twice life size. The floats, weights, ropes and bars are about that too. The ship is life size (26 m long, 7 m wide), so beside this turtle it looks like a boat of about 14 m, a small fishing boat. The net is 12 m wide. Its holes are 0.36 m, a few times too big, so that they can be seen on a phone. They were 0.62 m, which was nearly as wide as the turtle's shell.

**Measured on a Mac**

- **Frame times at 390 x 844** - 9.3 ms with nothing, 9.8 with a net ahead, 10.2 inside a net and 9.4 with a ship. That includes waiting for the graphics chip, and the runs vary by about 1 ms. A net with its ship adds 6 draw calls, and there are none when no ship is about.
- **Shimmer** - From 16 to 40 m, fewer than 1 pixel in 100 changed much from one frame to the next. Far off, the string fades to an even tint.
- **Engine** - Beside the turtle it's about 8 dB above the quiet sea, and it can just be heard from 60 m. It stops for the low oxygen warning. The player couldn't hear it on 24 December, so it was made louder and clearer (see the last note).

**Sources** - The NOAA pages about turtle excluder devices, midwater trawls and vessel strikes, and Wikipedia's Fishing trawler, Trawling and Turtle excluder device. They're beside the words in `animal-facts.js`.

**For Phase 5d** - `ships.put('net',{x,z,yaw},{speed,ship:false})` puts a net at a chosen place, and `'ship'` does the same for a ship. `waysPast` gives the two clear ways past a net, for the rings.

### 2026-12-24 - Review

Three bugs in `trawler.js`, found by another reviewer. Each was shown by a failing test first, and is fixed:

- **Holding dive kept the turtle in the net** - The net lets the turtle go by lifting it at 3 m/s, but diving is at least 3.15 m/s. A player who held dive stayed there with oxygen going twice as fast. The lift now counts from where the turtle was after the last step, so it always gets out. Climbing is still faster than waiting. The tests hold dive from inside the net and from the bars, with 20 to 90 seconds of oxygen and at three speeds.
- **No warning for a net met slowly** - One closing at less than 0.5 m/s gave none. Now only a net that isn't getting nearer is left out.
- **No warning for the ship after its net** - Once the turtle had been in the net, its ship gave no warning either. Now only the net is left out. A turtle that has just come out of the hatch isn't warned unless it swims at the ship.

A plastic bag doesn't lift the turtle, so there's nothing for dive to work against. It still only comes off at the top. In a fast ride, the stream lifts at 6 m/s and the fastest dive is 4.6, and rides take no oxygen.

## Waiting for the player

Add one of these to the end of the game's address, such as `turtle-tide.html?try=net`. They save nothing. Try them on your phone if you can.

- **`?try=net`, a net.** Press "Swim!" and don't steer. The warning shows after about 4 seconds, and the turtle is caught after about 10. Then swim up. After that, dive again and press the box that asks "How did I get out?".
  - Is it clear what to do, and does it feel fair and not frightening?
  - Try it again and swim round it or under it. Is it easy to see where to go?
- **`?try=ship`, a ship.** Press "Swim!" and don't steer. The warning shows after about 2 seconds, and the ship reaches the turtle after about 8.
  - Is the ship exciting without being scary?
  - Does the engine sound like a ship heard from under water? Nobody has heard it yet. If it's too loud, `rumbling` in `audio.js` sets it.
- **On the phone, for both** - Is it smooth, and do the net's lines stay steady?
- **A little less rare** - Due in 8 dives in 10 (`some`), up from half. In the same 100 simulated dives, one came in 18, and 9 of those had a net. The warning showed in 3.
- **The engine couldn't be heard** (the player, 24 December) - It was nearly all low sound. Through a filter like a phone's speaker, which plays little below 450 Hz, it was about 15 dB below the music and quieter than the water. It now has a knock on each beat and churning water above that. Filtered the same way, it's at -39 dB one second in, -29 when the warning shows and about -21 beside the turtle, where the music is at -23. It never clips. Nobody has heard the new one yet.
