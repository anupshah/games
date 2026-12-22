# Phase 1.2. Explore both sides of a pinnacle

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Collaboration** — Work solo. Tune the steering, camera and rock clearance together.

**GPT-6.3 Astra · high** · [Back to checklist](../PLAN.md#phase-checklist)

**Copy only the text in the box below.** Use a fresh top-level session.

```text
Read the Plan section of turtle-tide/progress-log/phase-1.2.md and the
shared overview and handoff in turtle-tide/PLAN.md. Append dated results under
Progress log in this phase file; read historical entries only when needed.

Implement only Phase 1.2 of Turtle Tide on codex/turtle-tide. Read AGENTS.md and
turtle-tide/progress-log/phase-1.2.md, especially its tasks and relevant reference views.
For the Phase 1 and 1.1 results, consult only the relevant entries in
turtle-tide/progress-log/phase-1.md and phase-1.1.md in that folder. Inspect how steering, reef placement and camera heading
work together. Work solo.

Prototype one wider passage with a genuine choice of swimming either side of a
standalone reef pillar. Keep forward swimming, simple controls, a safe hands-free
path and a clear ascent. Rejoin open water naturally. Compare against the old
passage using the same Phase 1.1 lighting and coral on both routes. Check the
exposed fans as well as rock when testing clearance and the view from below.
Use the Phase 1.2 comparison and &passage=old. Keep the original 4.4 m
reference for fan sizes in outcrops.js independent of the steering limits.
Defer turning back, scoring, hazards and procedural course generation.

Add movement and clearance tests. Run node --test turtle-tide/tests/*.test.mjs.
Try keyboard and touch in portrait and short landscape. Share a repeatable
approach, both routes, timings, remaining issues and untested devices.

Tick only verified Phase 1.2 tasks in turtle-tide/progress-log/phase-1.2.md. Tick checklist item 1.2 in turtle-tide/PLAN.md only when its tasks and Pass when checks pass. Append a dated progress entry even
if incomplete. Record player feedback, what to retain, open checks and the next
step. Update affected prompts. Commit only this step locally using short single-line
messages. Stop before 1.3. Leave worker versioning, merge, push and deployment
for later.
```

## Phase 1.2 tasks

- [x] Compare the original ±4.4 m steering range with a wider opening in one later stretch. Leave the opening shelf and an unmodified bend available for comparison. Decouple the landmark position from the steering limit so widening the swim brings it within reach.
- [x] Place one off-centre pinnacle early enough to see both options. Give each side a distinct view and space to steer continuously at every depth. Leave the default glide clear. Test whether gently following the player's chosen heading helps the camera show the passage.
- [x] Keep the turtle and camera clear of rock, including on late approaches straight at it. Try gentle deflection along the nearer side. Avoid snapping onto a path, pulling the player back to centre or forcing a dive. Preserve released offset and depth wherever there is open water.
- [x] Verify both sides, both outer edges, changes of mind and hands-free travel. Test shallow and maximum-depth starts, full ascent within four seconds, camera clearance, release and return to blue. Check that the new guidance never implies an impassable opening.
- [x] Record a common starting view and steering instructions for both routes. Compare the sense of freedom with the original passage. Carry the accepted steering and clearance rules into later prompts.

**Pass when** from the same approach a player can deliberately take either side using the usual controls, see the difference and continue into open blue. Neither path traps the player, hides the turtle behind rock or blocks air. A hands-free swim also passes safely. Test full turns and return visits separately in [1.2a](phase-1.2a.md#phase-12a-swim-freely-in-any-direction).

## Phase 1.2 comparison

Start at [the split](../../turtle-tide.html?at=33&depth=6) in either reference layout. Reload between passes. Full steering means an arrow key or a drag of about 60 CSS pixels held from the same starting point. Add `&hold` and press **H** to start on cue with a keyboard. For matched wave times start directly without holding.

| Pass | Input from 33 s | What to watch |
| --- | --- | --- |
| [Original](../../turtle-tide.html?at=33&depth=6&passage=old) | Hold Right for 4 s and release. | Sideways travel stops at +4.4 m alongside the right wall. |
| Left | Glide hands-free or hold Left for ½ s and release. | The tall pink fan passes on the right. A short turn leaves the turtle at −1.65 m. |
| Right | Start immediately, hold Right for 4 s and release. | The tall pillar passes on the left and a lower garden comes into view on the right. The turtle stays at +13.2 m. |
| Below the ledges | Use `?at=33&depth=11` and repeat with `&up`. Glide or hold Right for 3½ s. | Look past the forks and rock toward the surface at 37–39 s. **U** restores the chase view. |
| Late change | Use `?at=36.2&depth=11&x=5.45` or `x=5.75`. Hold Up and steer toward the opposite side. | The turtle slides along the nearer face and reaches air by 39.7 s. Start at 35.9 s instead to change sides before the split. |

Pass the pillar at 39.3 s. By 43.4 s the paths connect across the full width again. Continue to 46 s to see open blue. Add `&passage=old` for the original geometry, steering, camera and streams on any reference view. Both versions use Phase 1.1 light, colours and fan sizes.

## Progress log

Later dated entries supersede earlier status. Keep the current tasks above and the overview checklist up to date.

### 2026-12-20 · Phase 1.2 · Both sides of the pinnacle

- **Player feedback** — The earlier phone and desktop review found the steering restrictive and liked the brighter reef. That prompted a single wider passage. The observations below are from developer trials. See the subsequent player review at the end of the log.
- **Comparison** — Used the [same approach](#phase-12-comparison) for the old wall and both paths. At 33 s both gaps are visible. Holding Right on the old course left the turtle alongside the wall. In the wider passage the same input took it around the far side, with room to move back toward the pillar. On the left the pink forks stood out against blue. On the right the darker face passed on the left and the lower pink and violet garden opened ahead. Looking up from 11 m showed the ledges and fans to the sides with daylight overhead. Portrait crops the outer ledges sooner. No rock obscured the turtle in the chase view.
- **Keep** — Move the seeded pillar at 133.71 m inward by 3.6 m and spread its neighbours outward. All 4,140 branch instances retain their dimensions. The left edge stays at −4.4 m and the right opens to +15.5 m. The centre glide stays at zero. The guiding particles divide into two streams before the rock. Steering remains continuous inside each opening. Release holds offset and depth through blue. The extra width tapers only on approach to the next repeating reef.
- **Steering** — The first trial committed too early. Starting the buffer at 123 m instead of 120 m gives about 1.5 s from the reference start to begin a full right turn from centre. At 36.18 s the nearer side takes over only if steering would enter the rock buffer. It widens smoothly around +5.6 m, leaving centre travel from −4.4 to +0.35 m and +10.85 to +15.5 m alongside the pillar. Keep it at every depth and allow for the trailing camera before reopening. Compared fixed course heading, 0.15 rad and 0.095 rad of steering follow. The last showed more of the intended gap in portrait without losing the pillar as early. Follow actual sideways motion so pressing into a boundary settles the camera.
- **Verification** — `node --test turtle-tide/tests/*.test.mjs` passed 15/15. Covered both edges, changes of mind, late deflection, release, repeated passages, guidance, ascent and clearance. The sweep used horizontal bounds around every later rock, coral and branch through the whole water column. Sampled minimum distances from the turtle centre were 1.24 m to rock, 1.39 m to coral ledges and 1.30 m to branches. Checked the entire sightline out to the 3.44 m boom, allowing for yaw. In 1,728 browser poses per layout, animated flippers including shader flex reached 0.93 m. The camera stayed at least 0.40 m below the sampled swell and breathing nostrils at least 0.04 m above. Holding Up from 11 m reached zero depth in 3.50 s, including diagonal reversals.
- **Preview** — Headless Chrome 159 on Mac, DPR 1. Tried keyboard at high quality and emulated single-touch drags at low in 390 × 844 and 844 × 390. Both gave the same offsets, held them on release and surfaced from either side. Saved a local comparison outside the repo using matched 50 ms simulation frames. Ten fixed frames matched `6d0a504` pixel for pixel across both layouts, using the default shelf and open bend at 4 and 13 s and the old passage at 29, 33 and 38 s.
- **Pacing** — Used real-time `?at=33&depth=6&stats` separately with each forced quality. Recorded the second 180-frame block per pass. Held Right for about 4 s for the original and right passes, hands-free for the left. All runs averaged 16.7 ms (60 fps). No repeatable slowdown in this sample.

| Layout and quality | Original p95 | Left p95 | Right p95 |
| --- | ---: | ---: | ---: |
| 390 × 844 high | 16.7 ms | 16.8 ms | 16.7 ms |
| 390 × 844 low | 16.7 ms | 16.7 ms | 16.7 ms |
| 844 × 390 high | 16.7 ms | 16.7 ms | 16.8 ms |
| 844 × 390 low | 16.8 ms | 16.7 ms | 16.8 ms |

**Open checks and next step** — The right route needs an early turn. Ask a new player whether they spotted it and felt free to choose. Physical phones and tablets, other browsers, high DPR, sustained mobile pacing and GPU time remain untested in 1.2. Keep Phase 1 open for measured phone performance and first-time bend predictions. Start 1.3 in a fresh session with both routes and remeasure the flipper reach. Include `outcrops.js` with the runtime modules in Phase 6. Turning back remains a separate design question.

### 2026-12-21 · Player review after 1.2 · Free swimming

- The player confirmed they can swim on either side of the pillar. Keep 1.2 checked for that experiment. They want to turn and swim across a much wider ocean throughout the game. In `553cd6d`, forward distance always increases and steering only changes the sideways offset. Moving the walls farther apart would still leave the course in charge of direction.
- **Next step** — Run [1.2a](phase-1.2a.md#phase-12a-swim-freely-in-any-direction) before tuning the turtle. Try a full range of headings, a following camera and release that preserves heading. Keep the safe hands-free introduction, clear ascent, fan sizes and landmark. Use 1.2 for comparison. Revisit the steering feel with the player before 1.3. The original blind bend checks remain open as a test of optional guidance.
- **Preview** — The player initially had trouble seeing the change. Ports 8752 and 8764 served matching game files. The right passage was visible on 8764 with caching disabled. A stale browser copy was possible but unconfirmed. Carry the fresh-port preview practice into the phase handoff.
- Planning only. No free-swim implementation or verification yet. Turn rate, camera follow and scenery coverage on long swims are open. Physical phone timings and new-player navigation checks remain outstanding.
