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

- [ ] Make dragging and tilting work together, with level set again after a drag.
- [ ] Replace the choice with "Drag or Tilt" labels, on the start, pause and end screens, at both phone sizes.
- [ ] Ask an iPhone for permission when Swim is tapped, and handle a no, no sensor and an insecure page.
- [ ] Test a loosely held phone with someone who only drags, and low oxygen with both.
- [ ] Measure racing with a thumb, tilt and keys, against the Phase 3f build.
- [ ] Make schools easier to reach on a phone, and measure it again.
- [ ] Player review on a phone.

**Pass when** the player uses either one without thinking about it, and says that swimming into schools in a race feels right on a phone.

## Waiting for the player

Fill this in at the end, with exact addresses and steps to try.

## Progress log

No progress recorded yet.
