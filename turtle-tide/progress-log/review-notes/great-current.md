Status: finished
Version: 5a79b55

# Great current rebuild

Reviewed only the Turtle Tide changes from `021e77f` to `5a79b55`. The detached worktree at `56b86c8` has identical game JS and tests. All 195 tests in `current.test.mjs`, `main.test.mjs` and `music.test.mjs` passed. The reproductions below used the real swim and current modules at 120 steps per second, starting at `startBeside()` with normal speed 3.4 m/s. Paths are relative to `turtle-tide/`.

No high-severity finding. I found no blocked full climb, failure to leave with full steering, or lingering ride effect across a new dive. I didn't test on a phone or listen to audio.

## 1. Medium — Steady partial steering makes the roll reverse abruptly

`current.js:231–237,262` and `main.js:792`. Reproduced in simulation. Reachable by dragging or tilting.

Swim straight in, then hold 40% right from 100 m along, with no vertical input. Around 133 m the shell abruptly reverses and the view banks back with it. Peak roll speed over the ride was 16.1 rad/s versus 3.53 hands off. The turtle stayed aboard to the end in both runs.

At this input, steering halves the angle **after** it wraps from +π to −π. That makes the target jump by π even though the input and path are continuous. The shortest-turn smoothing can't undo that jump.

Apply steering to continuous angular increments before wrapping, with a continuous return to upright when steering takes over. Keep the five hands-off rolls. In `tests/current.test.mjs:94–117`, check wrapped step-to-step changes in `lean` at intermediate steering strengths too. The existing test measures the turtle's orbit and only checks lean outside the screws. Also assert five rolls independently of the length of the configuration array.

## 2. Medium — Enabling reduced motion in the deepest drop throws the turtle out

`current.js:170,225–236,243–256` and `main.js:1121`. Reproduced in simulation by changing the live preference input. Reachable when the system setting changes during play or a pause.

Ride hands off and turn on reduced motion at 342 m. The next step emitted `out` at 342.16 m with the turtle 19.76 m deep. The middle moves from 18 m to 11.76 m while the turtle stays at its old depth. That puts it outside the 7 m radius and triggers the exit push and splash without steering.

Preserve the turtle's offset when changing paths, or interpolate the centre used by both physics and drawing while immediately disabling roll and bank. Keep the low-air and climbing protections. Add a mid-drop toggle test in both directions, including on resume, and check for an unintended exit. `tests/current.test.mjs:90–120` keeps the preference fixed for each run.

## 3. Low — Low quality still pays the full cost of the new foam and spray

`current-bodies.js:21,31,78–94,154–177,185–200`, `vortex.js:59–68` and `main.js:828`. Code inspection only. The workload is reachable on phones. Actual frame loss is unverified.

Use `?try=current&quality=low` and cross the side. Even in low quality, every nearby frame places 220 flecks individually along the curve and uploads both attributes. A side splash adds 369 ring vertices and 110 drops. The tunnel still samples the two extra foam textures per surviving fragment. The lower pixel budget helps fill rate, but the renderer never receives the economy flag to reduce this geometry work.

Pass the live economy setting to the renderer. Reduce both the loop bounds and instance counts for flecks and drops on low quality. Compare frame-time p95 on a phone for approach, side crossing and riding before deciding whether to simplify the foam shader. The main tests stub this renderer, so they cannot detect a regression here.
