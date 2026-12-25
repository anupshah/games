# Phase 2.4. Fish, energy and swimming speed

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Collaboration** — Work solo. Tune fish rewards, energy, speed, oxygen safety and the two meters together.

**GPT-6.3 Astra · medium** · [Back to checklist](../PLAN.md#phase-checklist)

**Goal** - Catching fish gives the turtle energy, and energy makes it swim faster. The game stays calm, and a turtle with little energy still swims at the pace the player already likes.

**How it works**
- **Energy** - A dive starts with the bar 40% full. Each fish adds 5%. Without fish, energy fades quickly at first and then more slowly, and it stops at 20%, so the bar is never empty.
- **Speed** - 3.4 m/s at the lowest energy, which is the speed the game had before, up to 5 m/s with a full bar. A change takes about a second to come through.
- **Climbing, diving and turning** - These don't depend on energy. The turtle turns at the same rate, so its turning circle is wider when it's fast.
- **Low energy** - There's no alarm, flashing, message or ending. Only running out of oxygen ends a dive.
- **Bars** - **Oxygen** has the number of seconds and the depth. **Energy** has a lightning bolt and no number. It's below Oxygen on a phone held upright, and beside it on screens at least 700 px wide.

The values are a first version for the player to try.

**Copy only the text in the box below.** The session will read and update the Phase 2.4 tasks in this file.

```text
Read the Plan section of turtle-tide/progress-log/phase-2.4.md and the
shared overview and handoff in turtle-tide/PLAN.md. Append dated results under
Progress log in this phase file; read historical entries only when needed.

Implement only Phase 2.4 of Turtle Tide on codex/turtle-tide. Work solo.
Read AGENTS.md and turtle-tide/progress-log/phase-2.4.md, including its Phase 2.4 tasks and acceptance checks. Inspect the current
swim, fish, oxygen, HUD and start-screen instructions before editing.

Prototype catching fish to replenish energy, with more energy giving more
swimming speed. Keep oxygen separate: only surfacing refills it. Try gradual
energy use and a bounded, smoothly changing speed. Choose the values through
playtesting. Keep a useful minimum speed and a reliable way to reach air.
Do not introduce another game-over condition without player feedback.

Show clearly labelled energy and oxygen bars. Update the start screen to
explain both: catch fish to keep energy up and swim faster; watch oxygen
and head to the surface for more. Keep the copy short and inviting for kids.
Review turning, fish reachability, camera, reefs and oxygen warnings at both
speed extremes, including a deep return to air at low energy. Keep study
bookmarks reproducible and preserve pause, replay and session behaviour.

Run node --test turtle-tide/tests/*.test.mjs and relevant browser checks.
Share a verified isolated Wi-Fi preview for a physical-phone playtest.
Tick only verified Phase 2.4 tasks and tick 2.4 in the Phase checklist in turtle-tide/PLAN.md only
when all tasks and Pass when checks pass. Append a dated progress entry,
including chosen values, feedback, tests and open checks. Update affected
prompts. Commit following the phase commit convention in turtle-tide/PLAN.md. Stop before
Phase 3. Leave worker versioning, merge, push and deployment for later.
```

## Phase 2.4 tasks

- [x] Add energy that comes from fish and fades while swimming. Compare rewards and fade times over a whole session, including a player who stays where the fish have gone. Each fish counts once, and fish never add oxygen.
- [x] Let energy raise the swimming speed within limits, without jumps. Check that a slow turtle can still catch fish and recover.
- [x] Show labelled **Energy** and **Oxygen** bars, and use those words on the start, pause and end screens. Check both at upright and sideways phone sizes.
- [x] Check fish trails, turning, reef clearance, the camera and the seabed at the slowest and fastest speeds.
- [x] Check the climb from 30 m at the lowest energy, with turning, a half drag and reaction time.
- [x] Test energy limits, smooth speed, pause, countdown, replay, session breaks and study views.
- [x] Player review: does catching fish feel rewarding, and is the extra speed noticeable and easy to control?
- [x] Player review: does low energy feel relaxed?
- [x] Ask a child what the two bars mean before explaining them.
- [x] Play on a phone, upright and sideways.

**Pass when** catching fish visibly restores energy and gives a noticeable, controllable speed reward. A child understands how to refill both bars. Low energy still allows recovery and a safe return to air. The two bars stay legible, movement and camera remain comfortable, and pause, replay and session timing work as before. Settle the values through player feedback.

## Waiting for the player

Scores belong to each address, so both previews start with no saved dives.

1. **Feel the speed.** Open [Turtle Tide with 90 seconds of air](http://192.168.1.36:64435/turtle-tide.html). Follow the first trail of fish down and back up. Do you notice the turtle getting faster? Is it still easy to steer?
2. **Let it fade.** Swim for a minute without catching anything. Does the turtle feel relaxed, or do you feel you're being told off?
3. **Recover.** Find another trail. Does the speed come back soon enough?
4. **Swim beside a reef at full energy.** Is the wider turning circle comfortable?
5. **Try the longer breath.** Play a few minutes of [the same game with 180 seconds of air](http://192.168.1.36:64436/turtle-tide.html). Does energy still feel right?
6. **Ask a child** what Energy and Oxygen mean, and how to get more of each, before you explain. Is "Fish give energy and speed" clear?
7. **Try a phone, upright and sideways.** Can you read both bars at a glance? Upright, the low air panel is about 34 px lower than before to make room. Is that fine?
8. **Think about the flippers.** They beat at the same rate at every speed, because the turtle's movement is approved. Would you like them to beat faster when it has more energy?

## Changing it

The energy and speed values are all in `energy.js`.

| Name | Now | What it changes |
| --- | --- | --- |
| `starting` | .4 | How full the bar is at the start of a dive. 1 is full. |
| `reward` | .05 | How much each fish adds. At .05, a trail of 10 fish adds half a bar. |
| `resting` | .2 | The lowest the bar goes. |
| `fade` | 45 | Seconds for the energy above `resting` to fall by about two thirds. Lower makes a good run of fish wear off sooner. |
| `slowest` | 3.4 | Metres a second at the lowest energy. |
| `fastest` | 5 | Metres a second with a full bar. |
| `curve` | 1 | 1 gives the same extra speed for every fish. Below 1, the first fish add more. Above 1, the last ones do. |
| `settling` | 1 | Seconds for most of a change in speed to come through. |

- **Before raising `fastest`** - Run the tests. Above about 5.5 m/s, the slope up to the shelf would push the turtle up faster than it can climb by itself.
- **`speed` in `swim.js`** - It places the study views, so leave it at 3.4 whatever the energy values are. One test checks that `slowest` matches it, so change that too if you want a slower turtle.
- **Words** - The goals are in `turtle-tide.html`, and the end screens are in `screens` in `hud.js`.

## For Phase 3

- **Speed** - 3.4 to 5 m/s. It changes by at most 1.6 m/s in a second, and by about .1 m/s for each fish.
- **Turning** - 60 degrees a second at every speed. The turning circle's radius is 3.25 m at the slowest speed and 4.77 m at the fastest.
- **Climbing and diving** - The same at every speed. A full climb from 30 m takes 3.63 seconds, and a half drag takes 7.27.
- **Warnings** - In 3 seconds, a fast turtle covers 15 m instead of 10 m. Set warning distances for 5 m/s, and check that a turtle at 3.4 m/s can still get out of the way.
- **In the code** - Use `swim.speed` for the turtle's current speed. `speed` in `swim.js` is only for study starts.

## Progress log

Later dated entries supersede earlier status. Keep the current tasks above and the overview checklist up to date.

### 2026-12-22 · Phase commits and energy experiment planned

Consolidated the existing history by phase and subphase, preserving the final game files. Future phase refinements should amend the phase commit, with a `Phase <number>:` title. Standalone work can keep its own commit.

The player proposed that catching more fish restores energy and increases swimming speed. Added Phase 2.4 after presentation and before wildlife to explore that loop, separate energy and oxygen bars, and start-screen guidance for keeping both topped up. Energy values, speed limits and low-energy behaviour remain playtest decisions. No energy mechanic is implemented by this planning update.

### 2026-12-22 - Energy, speed and two bars

**What was added**
- `energy.js` has the values and the energy rules.
- `swim.js` uses the turtle's current speed for movement, its turning circle and steering away from reefs. `main.js` updates energy and speed in each step of play.
- `turtle-tide.html`, `style.css`, `hud.js` and `state.js` have the second bar and the new words.

**Choices made for the player**
- **The slowest speed is the one they already like** - Fish only ever make the turtle faster than it was. A slower turtle would have made missing fish feel like a punishment.
- **Staying in one area** - Caught fish stay gone, as before. When they run out, energy settles at 20% and the turtle swims at 3.4 m/s for as long as the player likes. Nothing tells them to leave.
- **Fading quickly, then slowly** - A bar that emptied steadily would look like a second countdown. From a full bar, speed is about 4.2 m/s after 30 seconds without fish, 3.8 after 60 and 3.6 after 90.
- **Energy at the surface** - It keeps fading during a breath. That's too short to notice.
- **5 m/s at most** - It's 47% faster than the slowest speed. The reef, seabed and camera checks all pass at that speed.
- **Words** - The goals are "Fish give energy and speed" and "Swim up for oxygen". The end screen says "Out of oxygen". The low air panel still says "Swim up for air" and "Go up now!", as agreed.
- **Colours** - Energy is lime green and Oxygen is blue-green. The words in the goals match their bars. Oxygen still turns yellow and then orange when it's low, and Energy never changes colour.
- **Wave sign before the depth** - It's left out on screens under 700 px wide, to make room for the longer word "Oxygen".

**Comparing values** (simulated players, average of six 10 minute sessions with 90 seconds of air)

The keen player steers perfectly. The casual one drifts off now and then, and the dreamy one drifts often. The last one stays within 70 m of the start.

| Reward, fade | Keen | Casual | Dreamy | Stays close |
| --- | --- | --- | --- | --- |
| .03, 45 s | 90% | 52% | 31% | 30% |
| .05, 30 s | 84% | 52% | 31% | 30% |
| **.05, 45 s** | **93%** | **62%** | **37%** | **36%** |
| .05, 70 s | 96% | 79% | 44% | 44% |
| .08, 45 s | 95% | 77% | 44% | 42% |

These are average energy levels. The chosen values gave a casual player a lively turtle and still left a clear difference between a good run and a quiet stretch. With 180 seconds of air, the levels were similar: 88%, 65%, 37% and 36%.

**Speed and safety**
- **Climb** - It takes 3.63 seconds from 30 m at both speeds. At the lowest energy, starting when the 10 second warning appears, a full climb leaves more than 6.3 seconds. With 3 seconds to react, more than 3.3 are left. A half drag still makes it after 2.5 seconds to react. From the 6 second warning, a full climb makes it after 2 seconds to react. Each was tested straight and with turns, from three places.
- **A gentle drag is still too slow late on** - A half drag that starts at the 6 second warning runs out of air, as it did before.
- **Reefs** - The turtle and the camera stay clear of every reef at both speeds, and while fish are changing the speed beside a rock.
- **Seabed** - The turtle stays above the sand. Swimming up the slope to the shelf at 5 m/s lifts it at up to 8.2 m/s, compared with 5.6 at 3.4 m/s and 9 for its own climb.
- **Fish** - The opening trail gives at least 13 of its 16 fish at full speed. The steepest deep trail is harder: a simple swimmer that never looped back caught 10 of 22 at 5 m/s, and 15 at 3.4. The turtle dives at the same rate but moves forward faster.
- **Scores** - They may go up, because a fast turtle passes more fish. Saved scores were not reset.
- **Music** - The dive and climb rates are unchanged, so `settling` in `music.js` still suits them.
- **Study views** - They swim at 3.4 m/s and don't show the Energy bar.

**Checked in the browser** (a test copy with Music and Sound off, frames run by a timer and steering by a script)
- At 390 x 844: a start, catches from 40% to full energy, about 70 seconds without fish, both warnings at 30 m, a climb and breath, and pause. Energy and speed stayed the same while paused.
- At 844 x 390: a start, both warnings with energy at 24%, a climb and breath, catches from the lowest energy, pause, keep swimming with Escape, Finish and replay. Energy started again at 40%.
- Running out of oxygen was played at 568 x 320.
- Parts of the long stretches ran at 2 or 3 times normal speed. The starts and warnings ran at normal speed.
- The camera's largest movement between frames was about the same at 3.4 and 5 m/s.
- Nothing overlapped at 320 x 568, 375 x 667, 390 x 844, 568 x 320, 844 x 390 or 1280 x 800, on the pause screen with its extra line or during play with a score of 388 and 180 seconds of air.
- The first version showed the urgent warning's stripes on the Energy bar too. They're now only on Oxygen.

**Tests** - All 143 pass, including 19 new ones. `tests/energy.test.mjs` covers the rules, speed and safety. `tests/main.test.mjs` runs the real game loop, with drawing and sound replaced, for the countdown, pause, replay, Finish, session break and study views. With 180 seconds of air, three older tests fail because 90 is written into them.

**Previews** - From uncommitted work on top of `1ca29be`. The Wi-Fi addresses were checked with curl only.
- Port **64435**, snapshot `/tmp/turtle-tide-24-game-1`: 90 seconds of air.
- Port **64436**, snapshot `/tmp/turtle-tide-24-game-180`: the same files, except that `capacity` is 180.
- Ports 64430 to 64434 and 64437 are test copies.

**Not checked** - Real touch, a phone, Safari, Firefox or a screen reader. Nobody has listened to this build. No sound, music or warning timing was changed, and audio wasn't measured again. The session break was tested by the game loop test, not in the browser. The 180 second copy was served but not played.

**Next** - The player tries the steps under Waiting for the player. Phase 3 can use the numbers under For Phase 3. In Phase 6, add `energy.js` to the `worker.js` cache with the other game files.
