# Phase 3d. A glowing pearl

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Goal** - An occasional treat that makes a short part of the dive livelier.

**Opus 5.6 · medium** · Work solo.

**What the player agreed to** (2026-12-22, after playing Phase 2.4)

- **The pearl** - It glows inside a drifting bubble and is caught like a fish. It should look nothing like the gold fish or the jellyfish. The idea comes from Meadow Hop's golden carrot.
- **For about 20 seconds** - Energy goes to 100 and stays there. Fish appear in groups of 3, 5 or 8, and touching a group catches all of it for that many points. The music plays at its fastest, with a little extra sparkle.
- **Top speed** - No higher than now (5 m/s), because the animals are tested up to that speed.
- **How often** - Occasional, and never close to an animal or during the low oxygen warning.
- **The end** - It fades out gently, and energy then falls as usual.

## Phase 3d tasks

- [x] Add the pearl, with how often it comes, how long it lasts and the group sizes in one place.
- [x] Add the groups of fish. Count each fish once, and keep the ones already caught when the player leaves an area and returns.
- [x] Show the time left without crowding the screen, and add the sparkle.
- [x] Test pause, Finish, a breath, low oxygen, an animal, replay and the session break while it's active.
- [ ] Player review: is it exciting without spoiling the calm? Do the bigger scores make the top 10 less fair?

**Pass when** the pearl is easy to recognise, gives a clear reward for a short time, and changes nothing about safety.

## Waiting for the player

Built and checked in the desktop browser. Nobody has listened to it or tried it on a phone. Scores belong to each address, so this preview starts with none.

1. **Catch a pearl** - Open <http://192.168.1.36:64513/turtle-tide.html?pearl> on a phone on the same Wi-Fi. One appears a few seconds into the dive. Can you tell at once that it's something special to swim into?
2. **Enjoy the 20 seconds** - Swim into the groups of fish. Is it exciting without spoiling the calm? Is it clear that a group is caught all at once?
3. **Watch the Energy bar** - The pearly light round it drains as the time goes. Do you notice it, and does it make sense?
4. **Look at each group** - Add a size to see only that one: <http://192.168.1.36:64513/turtle-tide.html?pearl=3>, `?pearl=5` or `?pearl=8`. Is 8 too many?
5. **Listen** - Is the run of chimes for a group gentle, or too busy? Can you hear the sparkle over the music, and is it too much or too little?
6. **Miss one** - Swim away from the pearl. It should float up and fade. With `?pearl` another comes about 15 seconds later.
7. **Play an ordinary dive** - Open <http://192.168.1.36:64513/turtle-tide.html> and play for three or four minutes. Is one or two pearls about right? You'll also meet slightly fewer animals than before. Is that all right?
8. **Decide about the top 10** - A pearl adds about 20 fish to a dive. Does that still feel fair? See the scores below.
9. **Watch a child** - Give a child the `?pearl` address without explaining. Do they go for the pearl, then the groups?

A dive with `?pearl` counts for the best score and the top 10, like `?try`.

## Changing it

The values are at the top of `pearl.js`, unless another file is named.

| Name | Now | What it changes |
| --- | --- | --- |
| `lasts` | 20 s | How long energy stays full |
| `coming.first`, `fish` | 30 to 42 s, 6 fish | When the first one is due |
| `coming.again`, `missed` | 80 to 115 s, 40 to 60 s | The wait for another, after the time ends or after a miss |
| `coming.air` | 45 s | None comes with less oxygen than this |
| `coming.apart` | 4 s | Open water between a pearl and an animal, either way round |
| `coming.away`, `wide`, `high` | 21 to 26 m, 12 degrees, 1.5 m | Where it appears |
| `coming.stays` | 16 s | How long it waits |
| `coming.reach` | 1.7 m | How close the turtle has to be. A fish is 1.4 m |
| `groups.sizes` | 3 (45%), 5 (35%), 8 (20%) | The sizes, and how likely each is |
| `groups.gap`, `wide`, `high` | 12 to 15 m, 20 degrees, 2.4 m | The way from one group to the next |
| `groups.almost`, `late` | 7 m, 1 s | Which group waits for the turtle at the end, and how late the last can be |
| `groups.apart` | .075 s | Between fish, and between chimes |
| `hurry` in `music.js` | 3 | The most the tempo changes from one bar to the next during a pearl |
| `chimes` in `audio.js` | .9 | How loud a group is, next to one fish |

## Progress log

### 2026-12-22 - Built

**The pearl**

- `pearl.js` has the rules and `glow.js` draws it. It's a white pearl in a large clear bubble with a rainbow edge and a soft white light.
- It was easy to see 20 m away in the shallows and the blue on an upright phone size, and at 23 m deep on a sideways one.
- The same seed gives the same pearls. They have their own random numbers, so they don't change which animals a seed gives.
- While a pearl is new to the player, the guide's arrow points to it.

**Animals**

- No new animal or diver starts while there's a pearl, during its time, or for 4 seconds after. A pearl waits until 4 seconds after an animal has gone. Nothing in `encounters.js` changed.
- **The player meets fewer animals.** In four simulated minutes they met 2.5 kinds on average, down from about 3. The first animal often comes at about 1:25 instead of 0:55.

**The 20 seconds**

- Energy is held at 100, then fades from there as usual. Top speed is still 5 m/s.
- Two groups wait ahead at a time. They swim in from the side, so none appears at full size.
- A touched group counts at once, for the score, the best and the lesson. Its fish are then drawn in one by one. Pausing or finishing in the middle can't lose any.
- Ordinary fish stay where they are and still count. Groups keep 4 m away from them where there's room.
- At the end, a group within 7 m waits up to 3 seconds for the turtle. Others swim off.
- No new group comes during a low oxygen warning or a breath. The time carries on.

**What the player sees and hears**

- There are no words on the screen for a pearl, so nothing clashes with "You've got it!". A screen reader hears "A pearl! Full energy, and groups of fish." once.
- During the low oxygen warning the light on the bar and round the turtle fades back, and the sparkle stops.
- With reduced motion the bubble and the light keep still, and the turtle has no drifting motes.
- The music reaches 92 by the third bar. It still changes only at the start of a bar.

**Scores with and without a pearl** - The simulated player in `tests/player.mjs`, 24 seeds each. It always goes for the pearl and never dodges animals, so a real player will probably gain less.

| Dive | Without | With | Pearls |
| --- | --- | --- | --- |
| 3 minutes, keys | 115 | 139 | 1 or 2 |
| 3 minutes, touch | 98 | 132 | 1 or 2 |
| 4 minutes, keys | 158 | 197 | Nearly always 2 |
| 4 minutes, touch | 142 | 185 | Nearly always 2 |

- One pearl's 20 seconds gave 25 to 45 fish, about 33 on average. That's about 20 more than the same player catches without it.
- **For the top 10** - Everyone gets a pearl at about the same rate, so longer dives still do best. The luck is in the group sizes, which is worth up to about 20 fish for each pearl. Scores from before this phase will be easier to beat.
- At least one group was on screen 98% of the time, by the check that an upright and a sideways phone both show it. The longest wait without a group ahead was 2.2 seconds.

**Sound levels** - Measured from renders of the real sound code. Full volume is 1.

| Sound | Highest peak |
| --- | --- |
| One fish | .43 |
| A group of 3, 5 or 8 | .32, .31, .25 |
| Picking up the pearl | .12 |
| Everything together, with a group of 8 every 2.6 s | .36 |
| Music with the sparkle, at 2, 13 and 28 m | .21, .20, .22 |

- Nothing clips. The sparkle adds 1 to 2% to the average level of the music.
- The low oxygen warning measured exactly the same with and without a pearl, with a highest peak of .82.

**Tests** - All 276 pass, including 23 new ones. `tests/pearl.test.mjs` covers the rules. The animal fairness tests pass unchanged at full speed.

**Browser checks** - Driven by a script with a clock that could move faster than real time.

- At 390 x 844: spotting and catching a pearl, a missed one, groups of 5 and 8, the end, pause and Keep swimming, low oxygen, a breath, out of oxygen, Finish, replay and reduced motion.
- At 844 x 390: a pearl at 23 m, groups of 3 and 8, the end, and the session break.
- At 390 x 844, an ordinary dive of nearly three minutes that ignored every pearl. Pearls and animals took turns, and never came together.
- For low oxygen and out of oxygen the script used up the air, because a pearl never comes that late.
- Reduced motion was checked by making the page report it.

**Not checked** - Nobody has listened. A real phone, fingers, Safari, Firefox, a screen reader and frame rate on a phone weren't tried.

**Preview** - Port **64513**, a copy in `/tmp/turtle-3d-64513`. It's the uncommitted Phase 3d build on top of `c4c854b`.

**For later phases**

- **4** - `pearl.busy` is true while nothing else should start.
- **6** - Add `pearl.js` and `glow.js` to the `worker.js` cache.
