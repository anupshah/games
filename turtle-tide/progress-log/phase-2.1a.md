# Phase 2.1a. Take a breath before the dive

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Goal** - Make the turtle's movement match the splash at the start of a dive. It rises for air during the 3-2-1 countdown, then dives as the splash plays.

This is a small follow-up to [Phase 2.1](phase-2.1.md) with its own commit straight after it. The countdown sounds and their timing stay as the player chose them.

## Phase 2.1a tasks

- [x] Rise to the surface during the countdown, take one breath and dive at zero.
- [x] Settle at the usual starting depth of 1.65 m, with the opening fish still caught without steering.
- [x] Use the same start on replay and after a timed break. Resuming from pause doesn't repeat it.
- [x] Keep the air reserve at 30 s until the dive ends. Leave session timing alone.
- [x] Player review of the movement.
- [ ] Follow-up: check it on a phone. This doesn't hold up later phases.

**Pass when** the player is happy that the dive and the splash happen together and the rise looks calm.

## Progress log

### 2026-12-22 - Rise, breath and dive added

- **Countdown** - The turtle rises for the first 1.6 seconds, still facing the camera. It takes a one-second breath using the existing breathing pose, then makes its usual turn away from the camera. `ascend()` in `swim.js` sets the depth and pitch from the time left.
- **Dive** - `plunge()` in `swim.js` supplies the downward steering, so the dive uses the same movement as normal play. It starts on the first step after zero and takes about a second. The player can turn or go deeper straight away, and steering up towards the surface ends the dive early.
- **Air** - The reserve isn't used or refilled until the dive ends. That is about one second more air than before at the start.
- **Pausing** - Pausing during the countdown goes back to the start screen, as before, with the turtle at its usual depth. Pausing during the dive and resuming finishes the dive.
- **Tests** - All 76 pass, including four new ones in `tests/entry.test.mjs`. They cover a smooth rise and breath, the dive and its final depth, the same opening fish as a level start, and the player taking over.
- **Checked in the browser** - Stepped through frame by frame with Sound off, in a 1024 x 768 window and at 375 x 812. Tried a first start, a replay after running out of air, a start after a timed break, a pause in the countdown, and a pause and resume both during the dive and later.
- **Second check** - The Phase 2.1 session played a start at normal speed with sound off, stopping three times for screenshots. The turtle was at the surface 1.5 seconds after Swim and stayed there until zero. It was .7 m down a quarter of a second after the countdown ended, and at its usual depth about a second after that point.
- **Not checked** - How it feels with the sounds, and a real phone.
- **Preview** - [Turtle Tide](http://192.168.1.36:64336/turtle-tide.html), port **64336**, snapshot `/tmp/turtle-tide-21a-game`, from uncommitted work on top of `feb0154`.
- **Player review** - The player said the new start looks good. They didn't say whether they had tried it on a phone, so that check stays open.
- **Accepted** - After more play the player called the breath at the start great. Phase 2.1a is ticked in the plan.
- **Next** - Phase 2.2.
