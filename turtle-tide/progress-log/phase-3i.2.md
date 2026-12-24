# Phase 3i.2. Friendly divers

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#the-beak-and-friendly-divers-2026-12-22) · [Progress log](#progress-log)

## Plan

**Goal** - Meeting a diver is a warm moment that a child enjoys and remembers.

**Opus 5.6 · high** · Work solo.

Read [animal bodies and movement](research-animal-bodies.md) first. It has real sizes, markings and swimming for these animals, with what to change in the present models. Figures marked as estimates are only a starting point.

**What the player asked for** (2026-12-22)

- **They notice the turtle** - Divers look at it, and smile if that can be seen.
- **A gentle touch** - First asked for as a pat on the head. The player then preferred this: the diver holds out an open hand and keeps still, and the turtle chooses to nuzzle it, turning its head to show that it likes it.
- **Ask the player** - A funny question such as "Humans are weird. Want to touch?", or a mysterious one such as "Are these friendly humans? Go closer if you think so". They always are friendly.
- **Swimming together** - The divers swim alongside for a while but can't keep up. The turtle waves goodbye with a flipper.
- **Time to enjoy it** - It mustn't be over before a child has taken it in.
- **More bubbles** - They're easier to see, and perhaps with the crackle from the earlier radio sounds, but no words. The player also shared scuba breathing sounds.

**Choices made by the coordinator** (the player can change them)

- **How long** - About 15 to 20 seconds in all: a look and a wave as they meet, the nuzzle, swimming together, then goodbye. Adjust it by watching at normal speed.
- **How often** - About once in a dive at most. Divers seen at other times look, wave and swim on. Phase 3i.1 decides how often divers appear.
- **The question** - Use the reusable message piece from Phase 3f.1. Swimming closer means yes and swimming away means no, so there are no buttons. Use the funny one for the first meeting and take turns after that. Keep the mysterious one playful, in the same friendly colours as other hints and never like "Watch out!".
- **The child stays in charge** - The nuzzle only happens if the player steers close to the divers. Steering away at any time ends it kindly, with the goodbye. Never take over the controls.
- **Nothing goes wrong during it** - It only starts with plenty of oxygen, away from reefs, and with no race or animal on the way. No danger arrives until it's over. Low oxygen still comes before everything else.
- **Seeing the smile** - The camera follows from behind, so a face is hard to see. The divers can swim a little ahead and look back, with clear masks and friendly eyes. Try a small, slow camera move only if it doesn't disturb steering.
- **What real divers do** - Divers are asked to look at wild turtles and not touch them. So no diver ever reaches for, holds or follows the turtle: the turtle comes to them. Add the diver to the "What is this?" boxes in Phase 3k, with a kind line saying that real divers keep their distance.
- **Sounds** - Breathing in and out through a regulator, with bubbles in time with the breath out, and a soft radio crackle now and then. Start from `scuba-in`, `scuba-out`, `radio-1` and `radio-2` in `turtle-tide/listening/clips`, whose sources are in [the Phase 2.1 notes](phase-2.1.md). Check that each source's licence allows it, and put only short edited clips in the game. Never use the child's voice clips. Leave the `listening` folder itself unchanged, and download nothing.

## Phase 3i.2 tasks

- [x] Give the divers faces, eyes and a smile that can be seen at both phone sizes.
- [x] Build the meeting: the look and wave, the question, the open hand, the nuzzle and head turn, swimming together, falling behind and the flipper wave.
- [x] Make it give way at once to low oxygen, and end kindly when the player steers away.
- [x] Make the bubbles bigger and in time with each breath out.
- [x] Add the breathing and the crackle, and check their levels against the music and fish sounds.
  - Measured, not heard.
- [x] Check it with reduced motion, and measure frame times against the Phase 3i.1 build.
- [x] Say in both questions that you answer by swimming to the hand, and put a soft glow round the open hand.
- [x] Wave goodbye to the diver the player can see best, with the flipper on that side.
- [x] Player review. "Yes, diver adjustments seem good" on 2026-12-23. No child has tried it yet.

**Pass when** a child smiles at it, and nobody feels that it got in the way of their dive.

## Waiting for the player

The preview is on this computer at port 65058 until it restarts: `http://localhost:65058/turtle-tide.html`, or `http://192.168.1.36:65058/turtle-tide.html` on the same Wi-Fi.

1. **The whole meeting** - Open the address with `?try=hello` on the end, and press Swim. Two divers appear after about 3 seconds, and stop about 10 seconds in. Swim to the glowing hand. Is it warm and funny? Is it long enough to enjoy, and not too long?
2. **Saying no** - Do the same, but turn away from the hand. Does it feel fine to say no?
3. **Sound, with headphones and then a phone speaker** - Listen to the breathing in and out, the bubbles and the short radio crackle. Nobody has heard these yet. Is anything too loud, too quiet or unpleasant?
4. **On a phone, both ways up** - Can a child see the smile? The second diver is at the edge of an upright screen during the nuzzle.
5. **An ordinary dive** - Leave out `?try=hello`. After a first dive or two, a meeting should come about once in five minutes. Is that often enough?
6. **How to say yes** - Is it clear now that you answer by swimming to the hand? Is the glow easy to see from the start, and gentle enough? Watch a child too, if you can.
7. **The goodbye** - Does the turtle always look at the diver you're looking at, and wave the flipper on that side? Try swimming straight on, and turning left or right while you swim together.

## Progress log

- **2026-12-23, first version** - The whole meeting plays in the browser, from the first look to the goodbye, with new divers whose faces can be seen. `meeting.js` holds the meeting and its values, and `diver-bodies.js` draws the divers. Next: landscape, swimming away, low oxygen, new tests, sound levels and frame times.
- **2026-12-23, tuned and tested** - The hand is now out of the way of a turtle that swims straight on, so only a player who steers to it gets the nuzzle. The bubbles no longer hide the faces, and both divers show on an upright phone. All 582 tests pass, 21 of them new. Next: how often a meeting comes, sound levels, reduced motion, frame times and playing it through.
- **2026-12-23, finished and waiting for the player**
  - **How it goes** - The two divers come out of the haze, notice the turtle, look and wave, and the question shows. The nearer one holds out an open hand and keeps still. If the turtle swims to it, it nuzzles the hand with its eyes half closed. They swim together, the divers fall behind, and everyone waves. It takes about 20 seconds from the question to the end.
  - **The child's choice** - Steering and climbing are never changed, and a test compares every step with a turtle on its own. Only the forward speed eases down, while the turtle faces the hand. A turtle that swims straight on passes the hand without touching it.
  - **The divers keep to the rule** - Once they've noticed the turtle, they never move towards it before the nuzzle. Afterwards they swim on a fixed course and leave on another. They don't turn to follow.
  - **How often** - It was measured with a simulated player who looks at divers it sees and breathes on time. A meeting came in 10 of 12 five-minute dives, usually about 2 minutes in, and never twice. No danger and no race came during one. A player who ignores the divers has far fewer.
  - **New players** - It waits until they've learnt to catch fish, so a very first dive has none.
  - **Oxygen** - They only set out with 46 seconds or more. When the warning starts, the meeting ends in the same frame, and the turtle is back to full speed within half a second.
  - **The faces** - Heads are about a third bigger than real ones, and the masks are clear over the whole face. At a real size, the smile was too small to see on a phone.
  - **The camera** - It moves in slowly by up to 30%, and doesn't with reduced motion. The nuzzle and the wave stay, because they're small.
  - **Loudness** - Average levels, measured from the game's own audio code: music and sea 0.044, a breath in beside the turtle 0.036, a breath out 0.054, one fish 0.084, the crackle 0.010.
  - **Frame times** - On this Mac at 390 x 844, an ordinary dive took 6.9 to 8.9 ms a frame, and 6.8 to 9.1 ms in the Phase 3i.1 build. A meeting took 2.1 to 2.4 ms, because it's in open water. No phone was measured.
  - **Played in the browser** - A whole meeting at both phone sizes, turning away, low oxygen during the nuzzle, three ordinary dives, a race, a pause during the nuzzle and a replay. There were no errors.
  - **Tests** - Another session was changing the jellyfish music in this folder at the same time, and two tests of that music were failing. So this phase was also tested in a copy of the committed version with only this phase's files added: all 582 pass, 21 of them new.
  - **The link ending** is `?try=hello`, because `?try=friends` already brings fish that swim along.
  - **For Phase 3k** - Add the diver to the "What is this?" boxes, with the line about real divers keeping their distance.
  - **For Phase 6** - The new files to cache are `meeting.js`, `diver-bodies.js`, `sounds/scuba-in.m4a` and `sounds/scuba-out.m4a`.
- **2026-12-23, the question moved clear of the divers** - It used to appear by the turtle, which hid both divers for the first second and a half on an upright phone. It appears under the bars straight away and stays there. On a phone held sideways it goes in the top corner above the open hand, because the other diver is on the other side. Measured on every frame of the greeting, for both questions, whether the turtle swims to the hand or straight on: never nearer to a diver than 189 pixels at 390 x 844, 76 at 320 x 568, 103 at 844 x 390 and 18 at 568 x 320. If the turtle dives hard for the whole greeting, the divers pass overhead behind the words for about a second on an upright phone. No other message moved.
- **2026-12-23, how to say yes** - The player tried it and asked: "When I am asked if I want to touch a human where do I say yes?" The words didn't say, so two things changed.
  - **The words** - "Humans are weird. Want to touch? Swim to the hand!" and "Are these friendly humans? Swim to the hand if you think so".
  - **The glow** - A soft pink light round the open hand, from when it comes out until the turtle nuzzles it, turns away or needs air. It pulses every 2.8 seconds, and is steady with reduced motion. Far away it's never less than about 30 pixels across. It's drawn behind the diver, so the hand and face are always in front of it, and the turtle covers it too. Pink isn't used by a warning, a golden fish or the arrow. The values are in `diver-bodies.js`.
  - **The words are still clear of the divers** - Measured on every frame of the greeting, for both questions, swimming to the hand or straight on: never nearer than 163 pixels at 390 x 844, 55 at 320 x 568, 103 at 844 x 390 and 14 at 568 x 320. A turtle that dives hard all through the greeting on an upright phone still sees the divers pass behind the words.
  - **Turning away and low oxygen** - Both played in the browser. The glow fades within about a second and a half of the goodbye starting, and in under half a second when the warning starts.
  - **Frame times** - 2.0 to 2.8 ms a frame during the greeting with the glow, and 2.1 to 2.8 ms without it, on this Mac at 390 x 844.
  - **Tests** - All 587 pass on a copy of the committed game with only this change added. One of them is new.
- **2026-12-23, the goodbye wave** - The player said: "When human waves goodbye, I saw them on the left, but turtle looked to the right and waved - it should have looked to the left at the human and waved with the left flipper".
  - **Why** - The turtle always waved on the side the hand had been on. If the player turned while they swam together, the divers could be on the other side by the goodbye.
  - **Now** - As the goodbye starts, the turtle picks the nearest diver on the screen. If neither is on it, it picks the nearest one that's roughly ahead, because a wide screen may still show them, and then the nearest one anywhere. It keeps that flipper for the whole wave. Its head follows that diver, up to about 57 degrees, and never turns to the other side. The wave has its own side, so the end of the nuzzle isn't changed.
  - **Tests** - A diver on the left and one on the right for each way into the goodbye: after swimming together, turning while they swim together, turning away from the hand, leaving the nuzzle early, and with no way ahead. Another checks that the turtle's head and body never jump. The tests for the side fail if the wave goes back to the hand's side. All 590 tests pass on a copy of the committed game with only this work added.
  - **In the browser** - Head, flipper and nearest diver were on the same side of the screen after swimming together and after turning while they swam together, on the left and the right, at 390 x 844 and 844 x 390. Leaving the nuzzle early and turning away were looked at when sideways only. With no way ahead was only tested in Node.
- **2026-12-24, the divers' first step** - For their first step, about a hundredth of a second, the two divers had no height or kick to be drawn with. They have both from the start now. They're out of sight in the haze then, so nobody would have seen it. A test checks it.
