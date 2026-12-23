# Phase 3f.3. Drag and tilt together, and easier racing on a phone

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#the-phone-fixes-and-danger-warnings-2026-12-23) · [Progress log](#progress-log)

## Plan

**Goal** - On a phone, dragging and tilting both work without choosing one, and swimming into schools of fish during a race is as easy as it is on a computer.

**Opus 5.6 · medium** · Work solo. Run it after Phase 3h, and before the code review in 3g.2.

### Drag and tilt together

The player expected both to work at once and prefers that. The tick was confusing, because it wasn't clear that they were two choices.

- **Both are always on** where the phone allows it. Nothing to choose, and no tick.
- **Keep the pills and icons**, as labels that say "Drag or Tilt" near Swim and on the pause screen. They aren't buttons any more, so they mustn't look pressable or be reachable by keyboard as buttons.
- **A finger comes first.** While a finger is dragging, tilting does nothing, as now.
- **After a drag, swim straight.** When the finger lifts, the way the phone is held at that moment becomes level. Otherwise the turtle would lurch, and someone who only drags would be steered by how they hold the phone. Never set level again like this with little oxygen left if it could get in the way of rising.
- **Someone who only drags** shouldn't drift as their hands move. Test this with made-up readings of a phone held loosely, and widen the still area for them if it's needed.
- **An iPhone asks for permission** only straight after a tap, so ask when the player taps Swim. If they say no, or there's no sensor, or the page isn't secure, show only Drag and never ask again in that visit.
- **An old saved choice** of Drag or Tilt mustn't switch either of them off.
- **Leave alone** the tilt speed, which the player likes, the way a screen turn is handled, and keeping the screen on.

### Easier racing on a phone

What the coordinator found by reading the code, before any measuring:

- The race itself hasn't changed since the evening of 2026-12-22. It has changed since the player first raced on a phone: it's faster (11 m/s instead of 10), up and down were swapped for dragging, and a drag ignores the smaller direction until it's about a third of the larger one. That last one makes small corrections on a slant harder.
- An upright phone shows about 51 degrees from side to side in a race. A computer shows about 96, and a phone on its side about 113. So fish leave the side of an upright phone much sooner.

- **Measure first.** Make a pretend player with a thumb's delay and unsteadiness, and another for tilting. Compare how many schools each one reaches with this build, with the build from Phase 3f and with keys, on an upright phone and on its side.
- **Then make it easier on a phone.** Try these in order, and keep what works: let small corrections through on a slant during a race, keep the next school nearer the middle on a narrow screen, make the reach a little wider for a finger or tilt, and let a school drift gently towards a turtle that only just misses it.
- **Keep the race as it is with keys**, and keep its speed and music. It should still take some skill.
- **Low oxygen, sharks and reefs** come first, as now. Nothing may pull the turtle towards a danger or a reef.

## Phase 3f.3 tasks

- [x] Make dragging and tilting work together, with level set again after a drag.
- [x] Replace the choice with "Drag or Tilt" labels, on the start, pause and end screens, at both phone sizes.
- [x] Ask an iPhone for permission when Swim is tapped, and handle a no, no sensor and an insecure page.
- [x] Test a loosely held phone with someone who only drags, and low oxygen with both.
- [x] Measure racing with a thumb, tilt and keys, against the Phase 3f build.
- [x] Make schools easier to reach on a phone, and measure it again.
- [ ] Player review on a phone.

**Pass when** the player uses either one without thinking about it, and says that swimming into schools in a race feels right on a phone.

## Waiting for the player

The build is at https://192.168.1.36:64784/turtle-tide.html. Tilting needs https, so the browser warns about the certificate as before. It also has the reef from Phase 3h and the second version of the danger music.

1. **The labels.** Under **Swim** (beside it with the phone on its side) it says "Drag or Tilt". Is it clear that both work and there's nothing to tap?
2. **An iPhone.** Tap **Swim**, and it asks about motion. Tap **Allow**, and tilting works. Close the page, open it again and say no: only Drag is shown, and the dive starts. Safari may remember a no, so do that last.
3. **Only dragging.** Swim for a minute using only a finger. Does the turtle ever turn by itself after you lift it?
4. **Only tilting.** Does it feel just as it did?
5. **Both.** Drag, let go, then tilt. The first tilt after a drag has to be a clear one. Is it easy to get going?
6. **Low oxygen.** Drag down, let go, and tilt towards you. Does the turtle keep rising when you ask it to?
7. **Racing.** Open https://192.168.1.36:64784/turtle-tide.html?rainbow and catch the rainbow fish. Race with a finger and then by tilting, upright and on its side. Is it easier to swim into the schools? Is it too easy?
8. **A race with a shark.** The same, with `?rainbow=shark`. Can you still see the shark in time?
9. Try the Samsung Galaxy A16 as well.

## Changing it

| Name | Now | What it changes |
| --- | --- | --- |
| `easier.reach` in `race.js` | .5 m | How much further away a school is caught, with a finger or tilting |
| `easier.wide`, `high` | 14 degrees, 1.8 m | How far to the side, and up or down, the next school can be on an upright phone (20 and 2.4 otherwise) |
| `easier.drift`, `most` | 1.6 m/s, 1.2 m | How fast and how far a school swims towards a turtle that only just misses it |
| `easier.miss`, `close` | 2 m, 12 m | How big a miss that helps with, and how near the school has to be |
| `tilting.wake` in `steering.js` | 10 degrees | How clear the first tilt after a drag has to be. Half that is enough to rise with little oxygen left |
| `tilting.held`, `creep` | .15 s, 1.5 s | How long that tilt lasts, and how quickly level follows the phone until then |
| `dragging.far` | 12 pixels | How far a finger goes before it counts as a drag, not a thumb that slipped |

## Progress log

### 2026-12-23 · Built

**Steering**

- Dragging and tilting are both on, with nothing to choose. Labels say "Drag or Tilt", or only "Drag" where tilting can't work.
- When a finger lifts, that angle becomes level and tilting rests. A clear tilt wakes it, and then it's exactly as before. Someone who never drags never meets this.
- With little oxygen left, lifting a finger never stops a climb by tilting, and never starts a dive.
- An iPhone is asked once, in the tap on Swim. The old saved choice is ignored.

**Racing, measured with a pretend player**

The share of schools reached, in 120 races each. This player is 1.8 times slower and rougher than the usual one in the tests, and only goes for fish on the screen. The thumb and the tilting hand have a guessed delay, wobble and slant.

| Steering and screen | Phase 3f | Before this phase | Now |
| --- | --- | --- | --- |
| Keys, 1280 x 800 | 69% | 68% | 68% |
| Keys, 390 x 844 | 73% | 64% | 64% |
| Keys, 844 x 390 | 70% | 67% | 67% |
| Finger, 390 x 844 | 66% | 66% | 81% |
| Finger, 844 x 390 | 63% | 60% | 75% |
| Tilt, 390 x 844 | not there yet | 48% | 66% |
| Tilt, 844 x 390 | not there yet | 41% | 57% |

- **Little changed for a finger since Phase 3f.** The faster race and the ignored slant made hardly any difference.
- **Tilting was the hard one**, on both screens. The player may have been tilting, but we don't know.
- **The narrow screen wasn't a clear cause** for this pretend player. A person may still find it so.
- A quick, careful player reached 86% to 90% before and 88% to 92% now, so the help mostly goes to people who miss.
- With keys, every number is identical to before.

**What was tried**

| Change, on its own | Finger, upright / on its side | Tilt, upright / on its side | Kept |
| --- | --- | --- | --- |
| None | 66% / 60% | 48% / 41% | |
| Small corrections on a slant | 63% / 59% | 50% / 40% | No, it didn't help |
| Next school nearer the middle | 68% / 60% | 50% / 41% | Yes, on narrow screens. A small gain |
| Wider reach | 72% / 70% | 55% / 51% | Yes |
| Schools drift towards a near miss | 74% / 70% | 57% / 48% | Yes |

**Dangers and reefs**

- A school never drifts during a warning or a breath, near where an animal is going, or to within 2.6 m of a reef or down into a wide one. Tests check this.
- In about 700 pretend races with a shark, each way, the pretend player saw it in 96% with and without the help. It touched the shark twice in total, once with the help and once without. That player never tries to dodge.

**Choices made**

- **A clear tilt after a drag.** Without this, a loosely held phone steered someone who only drags for 29% to 89% of the time in the tests. With it, 0%. Very restless hands can still wake it, until the next drag.
- **It rests in the next dive too**, until the page is closed.
- **Before the first drag of a visit, tilting is fully awake**, because someone who only tilts must find it as before. So a phone that moves about can steer until that first drag.
- **Turning the phone round after a drag** still veers a little, because it starts like a tilt. In the tests it was always under 60 degrees.
- **The low oxygen warning** shows "Tilt towards you" until someone drags, then "Drag down".
- **A laptop with a touchscreen** isn't steered by its own tilt while the keys are in use. A computer without one never reads the sensor.
- **"Hold it how you like" is gone** from the start screen, to keep the words to two lines. Level is still set by itself.
- **In full screen, the screen is held from turning in any dive where tilting works**, because there's no choice to go by any more.
- Dragging with a mouse gets the easier race too.

**Checked**

- **Tests** - All 454 pass. The three steering and screen test files passed another five times each.
- **Reaching air from 30 m**, starting a second after the warning: a key, a drag and a full tilt all leave 5.29 s of oxygen. Half a tilt leaves 5.24 s, or 5.12 s just after a drag.
- **Played by a script** in the built-in browser with no page errors: a whole race tilting at 390 x 844 (141 fish) and dragging at 844 x 390 (160 fish), then low oxygen, a breath and pause on both. The upright one also went on to a drag and lift during the warning, Finish and a replay. Permission was asked once. After a no, only Drag was shown.
- **Layout** at 390 x 844, 844 x 390, 360 x 740 and 568 x 320, with nothing overlapping or off the edge, on a mix of the start, pause and end screens. Not every screen was looked at in every size. With a mouse at 1024 x 768 the labels are hidden.

The browser was drawing only about one frame a second, so for these runs the test copy used a timer to draw instead. The two sideways sizes needed the test copy to pretend to have a touchscreen.

**Not checked** - A real phone, a real sensor, an iPhone's question, a screen reader, frame times, and whether racing feels right.

**Left over** - `preferences.js` still returns `tilt:false`, because the music tests compare the whole list and another session is changing those. It's never read from storage. Remove it, and from the tests, in the code review (3g.2).

**For Phase 6** - No new files to cache.

**Preview** - http://192.168.1.36:64800/turtle-tide.html, from `/tmp/turtle-3f3-64800`, with these changes uncommitted on top of 031dcea.

### 2026-12-23 · Coordinator's check

All 456 tests pass together with the second version of the danger music. Played in the browser at 390 x 844 with a made-up sensor: it asked once, tilted all the right ways, and swam dead straight after a finger lifted with the phone held 6 degrees off. Near the start, the reef's own steering can turn the turtle, which looks like drifting but isn't. Raced at 740 x 360 with a pretend thumb past a shark and caught 109 fish. Low oxygen, a breath, a pause and a replay were played with keys. No page errors.
