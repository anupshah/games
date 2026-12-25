# Phase 3h.4. A round compass

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#a-round-compass-2026-12-23) · [The first compass](phase-3h.1.md) · [Progress log](#progress-log)

## Plan

**Goal** - At a glance, the player can tell which way the beach they started from is, and how far round they've turned.

**Opus 5.6 · medium** · Work solo. Start it once 3h.3 is finished, because both change the page and its styles.

**What the player asked for** (2026-12-23)

- The beach picture on a straight line "isn't quite working", and "It is still not clear the orientation".
- "A compass would be better rather than a straight line".
- North, south, east and west may not be useful. "Perhaps the starting point is what the compass points to and rotates to as you turn???"
- "It is also hard to tell if you have turned all the way round or half way round or what."

**Why the line doesn't work** - The beach picture reaches the end of its line at 100 degrees, so everything from there to directly behind looks nearly the same. When the turtle keeps turning, the picture fades out and comes back at the other end.

**Choices made by the coordinator** (the player can change them)

- **A small round dial** - It replaces the line, at the bottom of the screen. A little turtle seen from above stays in the middle and always points up, the way the player is looking.
- **The beach goes round the edge** - The same beach picture as on the map moves round the rim as the turtle turns. At the top, the beach is straight ahead. At the bottom, it's directly behind. A full turn takes it once round, back to where it began.
- **The whole rim turns with it** - Marks on the rim move too, so even a small turn shows. The beach is the only picture, and there are no letters.
- **It points to the real direction of the beach** - The first compass bends its direction to lead past rocks, which would make a turn look bigger or smaller than it was. The shore runs straight along the whole sea, so its direction never changes and the dial can't spin when the turtle is close.
- **Shown for more of the dive** - It's there in the shallows too, because knowing how far you've turned is useful everywhere. It still hides for low oxygen, a breath, a danger warning, a race and "Follow the arrow".
- **Not like the other signs** - It can't be mistaken for the fish arrow or the round danger sign's pointer. It never throbs.

## Phase 3h.4 tasks

- [x] Make the dial, and compare it with the line at both phone sizes before finishing it.
- [x] Test that a quarter, half and full turn each way move the beach by the same amount, with no jump, fade or change of side.
- [x] Test that following it still leads home from many places. If rocks now get in the way, say so and suggest something, but keep the direction true.
- [x] Keep it clear of the turtle, the fish arrow, messages, thumbs and the phone's own bar, at 390 x 844, 844 x 390, 320 x 568, 568 x 320 and 1440 x 900.
- [x] Make sure it agrees with the map: the same beach picture, and the same direction when the game is paused.
- [x] Remove code that only the line used.
- [x] Player review. "All good" on 2026-12-23. The questions below about a child and particular phones are still open.

**Pass when** the player can say which way the beach is, and whether they've turned half way or all the way round, without pausing.

## Waiting for the player

The preview is http://192.168.1.36:65136/turtle-tide.html. Tilting needs https.

- [x] **Can you tell which way the beach is?** Open http://192.168.1.36:65136/turtle-tide.html?try=map and press Swim. The dive starts far out, with the beach behind you, so the palm tree is at the bottom of the dial. Turn until it's at the top, then swim. It takes about two and a half minutes to get back.
- [x] **Can you tell how far you've turned?** At the same address, hold a turn one way. The palm tree goes a quarter of the way round for a quarter turn, and comes back to where it was after a full one.
- [x] **Does a child work it out?** Say nothing first, then ask "Which way is the beach?" and "Which way are you facing?"
- [x] **Is it the right size?** It's about 120 pixels wide upright, and 104 with the phone sideways.
- [x] **Is it in the right place?** Upright it's below the turtle. Sideways it's at the top right, under Pause. Try both, and see whether a thumb ever covers it or it gets in the way of anything you're looking at.
- [x] **Does it agree with the map?** Press Pause at any time. The way from the turtle's beam round to the beach is the same on both.
- [x] **Do you mind it in the shallows?** In an ordinary dive it's there from just after "Swim!".
- [x] **Does it get in the way of "Follow the arrow"?** Add `?guide` to the first address to have the lessons again. The dial waits while the words are showing, then both can be there.
- [x] **On the Samsung Galaxy A16** - Is it still smooth, and is the dial clear of the bar at the bottom?
- [x] **On an iPhone** - Is the dial above the home bar, and clear of the notch with the phone sideways?

## Progress log

### 2026-12-23 · Built, waiting for the player

#### The dial

- **What's on it** - The turtle in the middle is the real one, drawn from straight above as the game loads. It has a beam in front, as on the map. The palm tree is the map's too, and it always stays upright.
- **The rim** - It has twelve marks, one for every 30 degrees, and the part by the beach is the colour of sand. All of that turns with the palm tree.
- **Facing the beach** - The beam gets brighter when the beach is straight ahead. Nothing throbs.
- **Which way it turns** - When the beach is to the turtle's right it's on the right of the dial, and turning right brings it to the top. That's checked in the tests and against the screen.
- **What it follows** - The camera's direction, because that's what the player sees. In a hard turn the turtle's heading is up to 12 degrees ahead of it. The map used the heading, so `main.js` now gives it the camera's direction too, and the two agree even when the game is paused in the middle of a turn.

#### Choices

- **At the top right on a wide screen** - Sideways, there are only about 75 pixels under the turtle, and thumbs are likely to be in both bottom corners. Under Pause there's nothing else while the dial shows. A computer's screen has it there too, because the turtle's back foot reached the dial at the bottom in a hard turn.
- **Two sizes** - I compared 104 and 132 pixels with the line. At 104 the palm tree was a bit small upright, and 132 was more than it needed. So it's 14.2% of the screen's height, from 104 up to 132.
- **It hides for any message, not only two kinds** - With the phone sideways, the words about the rainbow fish start across the dial. At 568 x 320 they still cross it for a tenth of a second while it fades out.
- **The fish arrow avoids it** - It used to stay above the line. Now it keeps clear of the dial wherever that is.

#### Following it home

It points straight at the beach, even when there's a rock in the way. **Rocks aren't a problem**, because the turtle slides round them.

- **1,200 made-up swims** from up to 990 m out all got back. From more than 150 m out they took about 2% longer than a straight line, and the slowest took 19% longer. With the line, which led past rocks, it was about 5% and 28%.
- The longest any of them was nearly stopped by a rock was two seconds.

#### Checked

- **All 599 tests pass**, on the whole folder, which has another session's unfinished danger music in it. The new ones turn a full circle each way in small steps, and check that every step moves the beach by the same amount.
- **Played by a script in the browser** at 390 x 844, 844 x 390, 320 x 568, 568 x 320 and 1440 x 900: a full turn each way, a swim home, a pause in the middle of a turn, low oxygen and a breath, a shark warning, and a race. There were no errors. The swim home was 500 m at the first two sizes and 100 m at the others.
- **In both full turns** the dial was never more than 0.2 degrees from the screen, and never faded.
- **Nothing covered it** at any size, apart from the tenth of a second above. That includes the fish arrow and the turtle's own words.
- **Not checked** - A real phone, a real thumb, how smooth it is on a phone, and a child. Reduced motion doesn't change it, because it only moves when the player turns.

#### Removed

The line and its styles, the fade between its two ends, and everything in `homeward.js` that found a way past rocks.
