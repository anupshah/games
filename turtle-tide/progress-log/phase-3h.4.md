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

- [ ] Make the dial, and compare it with the line at both phone sizes before finishing it.
- [ ] Test that a quarter, half and full turn each way move the beach by the same amount, with no jump, fade or change of side.
- [ ] Test that following it still leads home from many places. If rocks now get in the way, say so and suggest something, but keep the direction true.
- [ ] Keep it clear of the turtle, the fish arrow, messages, thumbs and the phone's own bar, at 390 x 844, 844 x 390, 320 x 568, 568 x 320 and 1440 x 900.
- [ ] Make sure it agrees with the map: the same beach picture, and the same direction when the game is paused.
- [ ] Remove code that only the line used.
- [ ] Player review.

**Pass when** the player can say which way the beach is, and whether they've turned half way or all the way round, without pausing.

## Waiting for the player

Fill this in at the end, with exact addresses and steps to try.

## Progress log

No progress recorded yet.
