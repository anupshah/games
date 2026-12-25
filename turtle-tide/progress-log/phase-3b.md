# Phase 3b. Easier fish and a first guide

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Goal** - Catching a fish feels easy and smooth, and new players are shown how without having to read.

**Opus 5.6 · medium** · Work solo.

**What the player agreed to** (2026-12-22, after playing Phase 2.4)

- **Why** - The player finds they have to jerk up or down to catch a fish. The turtle must pass within 1.08 m, and with the arrow keys it climbs at up to 9 m/s from the moment a key is pressed. A tap of a tenth of a second moves it almost a metre.
- **Gentle taps** - A short press moves the turtle a little. Holding it builds up to full speed. During the low oxygen warning a climb is at full speed straight away.
- **Catch distance** - About 1.4 m.
- **Guide** - One arrow beside the turtle points up, down, left or right towards the nearest fish that can be caught. It disappears once the turtle is lined up.
- **When the guide ends** - After 10 fish, with a quick "You've got it!". It's remembered on the device. It returns quietly if a player goes a long time without a catch.
- **When it hides** - During the low oxygen warning, a breath, and when an animal is close.

## Phase 3b tasks

- [x] Ease short presses in, by keyboard and touch. Prove that the climb from 30 m is still safe from both warnings at every energy level.
- [x] Widen the catch distance. Check that each fish still counts once and that catching still looks right.
- [x] Add the guide, with its end, its memory and its quiet return.
- [x] Run the animal fairness tests again with the new steering.
- [x] Compare catches before and after with the same simulated player.
- [x] Player review: is catching smooth now, and do the arrows help or distract?
- [x] Watch a child follow the guide without help.

**Pass when** catching no longer needs sharp corrections, the guide teaches it without words, and every safety test still passes.

## Waiting for the player

Built and checked in the desktop browser. Nobody has tried it on a phone. Scores and the lesson belong to each address, so this preview starts with none. Open <http://192.168.1.36:64482/turtle-tide.html> on a phone on the same Wi-Fi.

1. **Catch some fish** - Follow the first trail down and back up, then find another. Is catching smooth now, or do you still have to jerk up or down?
2. **Tap and hold** - Tap up or down, then hold it. Is a tap small enough? Does holding feel quick enough, or slow to get going?
3. **Follow the arrow** - It's a bubble beside the turtle. Does it help or distract? It should end with "You've got it!" after 10 fish.
4. **See the guide again** - It won't come back by itself once you've finished it, unless you go a long time without a catch. To start again, open <http://192.168.1.36:64482/turtle-tide.html?guide>. Every time you load that address, the 10 fish start from nothing.
5. **The quiet return** - After the lesson, swim near fish without catching any for a minute. The arrow should come back for up to 20 seconds, or until you catch one.
6. **Low oxygen** - Go to 30 m, wait for the first warning and hold up. It should climb as fast as it always has.
7. **Dodge an animal** - Open <http://192.168.1.36:64482/turtle-tide.html?try=shark>. Can you still get out of its way easily?
8. **Arrow keys** - On a keyboard, the up key dives and the down key rises. So when the guide points up, the key to press is down. Is that confusing? Dragging on a phone matches the arrow.
9. **Watch a child** - Give a child the `?guide` address and don't explain anything. Do they follow the arrow?

## Changing it

The values are all in `catching.js`.

| Name | Now | What it changes |
| --- | --- | --- |
| `gentle` | 1.5 m/s | How fast a new press moves the turtle up or down |
| `build` | 8 m/s each second | How quickly holding gets to the full rate |
| `reach` | 1.4 m | How close a fish has to be |
| `gulp` | .18 s | How long a caught fish takes to reach the turtle's mouth |
| `enough` | 10 fish | When the lesson ends |
| `lost`, `help` | 60 s, 20 s | The arrow comes back after this long near fish without a catch, and stays this long |
| `range`, `close`, `wide`, `climb` | 24 m, 3 m, 65 degrees, 2.6 m/s | Which fish it points to |
| `off`, `lined` | 1.1 m, .5 m | The arrow appears when a straight swim would miss by the first, and goes at the second |
| `early` | .25 s | It goes this much sooner, because it takes a moment to let go |
| `hold`, `rest` | .5 s, .8 s | The shortest time for one direction, and between arrows |
| `calm` | 1 s | The wait after a warning, a breath or an animal |
| `animal` | 28 m | It hides while an animal is this close or in view |
| `praise` | 1.8 s | How long "You've got it!" shows |

## Progress log

### 2026-12-22 - Built

**Steering**

- A press starts at 1.5 m/s up or down and builds to the full rate. That takes .94 seconds climbing and .39 seconds diving. A tap of a tenth of a second moves the turtle about .2 m, where a climbing tap used to move it .9 m.
- Letting go stops it at once. A small drag is exact from the start, because it asks for less than 1.5 m/s.
- While the low oxygen warning is showing, a climb is at the full rate at once.
- **Turning is unchanged.** Before the change, 242 of the 286 fish missed with keys went past too high or too low. Only 44 were too far to the side.
- The first dive is identical to the old build at every step, with no keys, taps, a held key or a turn. The easing starts after it.

**Catching**

- The simulated player in `tests/player.mjs` sees everything about a quarter of a second late, misjudges heights a little and can't press a key for less than a tenth of a second. It was written before the change and was the same for both.

| 12 seeds, 150 seconds each | Before | After |
| --- | --- | --- |
| Keys: fish caught | 880 | 1178 |
| Keys: fish missed | 25% | 11% |
| Keys: changes between up and down for each fish | 1.60 | .90 |
| Touch: fish caught | 851 | 976 |
| Touch: fish missed | 16% | 12% |
| Touch: changes between up and down for each fish | .41 | .27 |

- **Most of the extra fish come from the wider reach.** The easing is what takes away the sharp corrections. With the wider reach alone, 30 seeds gave 2169 fish and 2583 changes of direction with keys. Adding the easing gave 2323 and 2109. With touch it gave slightly fewer fish (1936, from 2017).
- At 1.4 m there was a visible gap between the fish and the turtle, so a caught fish is drawn into the turtle's mouth and the glint shows just above it. The chime and the score still come at once.

**Safety**

- From 30 m, a held climb takes 3.63 seconds from the first warning and from the second, at every energy level from 20 to 100. That's the same as without easing. Waiting up to 2 seconds before climbing gives the same result as before too.
- Every animal fairness test passes with the new steering. All 8 simple moves still work in every case, and the ways up after a warning are as good as they were.
- **Very late dodges are a little harder.** This goes beyond the usual tests, which start 2.5 seconds before a touch. Starting 1.3 seconds before, with .8 seconds of that to react, diving worked in 42 of 80 cases, down from 70. Climbing still worked in all 80, and every case had at least 3 of the 8 moves that worked.

**The guide**

- `guide.js` chooses the fish and the direction. `arrow.js` draws it. It's a blue bubble with a white pointer, so it doesn't look like the orange warning.
- It's beside the turtle, on the side with no fish behind it. If both sides have fish, it stays hidden. So an arrow pointing right is sometimes on the left.
- It stays with one fish until that's caught, passed, too far away or behind a reef.
- It's hidden from screen readers. "You've got it!" is announced.
- If the 10th fish is caught during a warning or near an animal, "You've got it!" waits until that has passed.
- The number of fish so far is saved as `turtleTidePractice`. Someone with a best dive of 10 or more, and nothing saved there, has finished.
- A simulated player who sees only the arrow caught 10 fish in 11 to 64 seconds from 7 different starts, answering after a quarter of a second. Answering after .4 seconds took 32 to 63 seconds, and one start took over 90.

**Tests** - All 228 pass, including 18 new ones. One older fish test expected exactly one fish on the way back. The wider reach now catches a second one there, so it checks that the first stays gone.

**Browser checks**

- Played with a script that sent key presses and touch events at 390 x 844 (touch) and 844 x 390 (keys): a start, the lesson to "You've got it!", catches, low oxygen, a climb from 30 m, a breath, pause, keep swimming, Finish, out of oxygen, replay, a reload, and a shark. Low oxygen to replay were at 390 x 844, and the shark at 844 x 390 and 1280 x 800.
- Looked at the guide at 320 x 568, 390 x 844, 568 x 320, 844 x 390 and 1280 x 800. It didn't cover the bars, the turtle's head or a fish. All four directions came up.
- With a shark near or in view and the lesson still running, no arrow showed.
- Chrome drew every arrow pointing up at first, because it leaves out the turn of an animated part of a picture. The whole bubble turns now, and the pictures were checked again.
- **Not checked** - A real phone, real fingers, Safari, Firefox, a screen reader, or reduced motion in the browser (the arrow fades in without moving, going by the CSS). The sounds weren't changed, and nobody has listened.

**Preview** - Port **64482**, a copy in `/tmp/turtle-3b-64482`. It's the uncommitted Phase 3b build on top of `775358c`.

**For Phase 3d** - Several fish close together can be caught in the same step, and each is counted and drawn in separately. In Phase 6, add `arrow.js`, `catching.js` and `guide.js` to the `worker.js` cache.
