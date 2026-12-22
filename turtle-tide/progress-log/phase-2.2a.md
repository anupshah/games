# Phase 2.2a. Music that changes with depth

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Goal** - Make the music suit exploring the sea. It uses a small orchestra whose instruments change as the turtle dives, while the Golden trail tune from [Phase 2.2](phase-2.2.md) stays recognisable.

**What the player asked for**
- Meadow Hop's music matches the tone of its game. Turtle Tide's should match the sea and exploring in the same way, without copying the sound.
- Make the music change with depth.
- Look into other kinds of music than flute and bells. Would an orchestra suit the water better? Can the deep have some mystery?

**The three depths**
- **Bright shallows, down to about 5 m** - Rippling harp, bells and flute, with the full tune.
- **Open blue, about 11 to 16 m** - Strings that take turns to swell, with the full tune on an oboe-like reed.
- **Deep water, below about 23 m** - Low strings, a soft wordless choir and pieces of the tune on glassy tones, with echoes. It should feel curious and a little mysterious, never frightening.

Between those depths, two sets of instruments overlap.

**Rules**
- No drum or low pulse in the deep, because it could be mistaken for the low air heartbeat.
- The tune still stops when air is low. Only quiet held chords stay, at every depth.
- Everything is made with Web Audio. There are no recordings.

This direction came from the research below. The player has since played the game with this music and chose Golden trail. They haven't commented on the instruments at each depth.

### Research

- [Abzû](https://www.player.one/abzu-soundtrack-composor-austin-wintory-how-music-and-gameplay-can-go-hand-hand-547959) builds on harp, then choir and orchestra, with a solo oboe. Its score was written to respond to play.
- [Saint-Saëns' "Aquarium"](https://en.wikipedia.org/wiki/The_Carnival_of_the_Animals) has a flute tune with strings, rippling pianos and glass harmonica.
- [Anna Timofeeva on game soundtracks](https://annatimofeeva.substack.com/p/what-makes-a-video-game-soundtrack) says flutes and strings alone can sound like sky. Marimba, muffled tones and small quick bursts suggest water.
- [Game Developer on underwater music](https://www.gamedeveloper.com/audio/getting-making-game-music-that-fits-classic-genre-series-underwater-music) suggests long sustained notes, tremolo strings, chimes and generous echo. Too much reverb turns to mush.
- [Jason Graves on scoring the depths](https://www.ableton.com/en/blog/jason-graves-plumbing-the-depths/) uses low notes, reverb, muffling and gradual changes for depth and pressure. That is a horror game, so only the depth is borrowed.
- [Blue Planet II](https://laughingsquid.com/how-radiohead-song-was-adapted-for-blue-planet-ii/) had players take turns, so single notes swelled and faded like the tide.

## Phase 2.2a tasks

- [x] Give each depth its own instruments, all following the same tune, chords and clock.
- [x] Move between them gradually, so a small bob changes little and a full dive is clearly followed.
- [x] Keep the average loudness close to the Phase 2.2 music at every depth, and the peaks within the approved mix.
- [x] Keep the low air behaviour at every depth, with no low pulse in the deep.
- [x] Limit how much plays at once, and record the most measured.
- [x] Add a depth slider to the comparison page and keep the first version there.
- [ ] Player review: does it suit the sea, is the tune still recognisable, and do the made-up strings and choir sound good enough?
- [ ] Check it on a phone, for both sound and smoothness.

**Pass when** the player thinks the music suits exploring the sea and can recognise the tune at every depth. The changes feel natural in a dive, the deep feels mysterious without being scary, and the low air warning is clear everywhere.

## Waiting for the player

Nobody has heard this music, including Claude. It was only measured.

1. **Compare old and new.** Open the [comparison page](http://192.168.1.36:64416/turtle-tide/themes/). Play **Golden trail**, then **Golden trail, first version**. Which suits the sea better?
2. **Try each depth.** Play Golden trail and leave the slider at 2 m, then 13 m, then 28 m, for at least 20 seconds each. Can you still pick out the tune? Is the deep mysterious, or is it scary or dull?
3. **Judge the instruments.** Listen to the strings at 13 m and the choir at 28 m. They are generated, so they may sound artificial. If either does, say which one.
4. **Listen to a dive.** Press **Dive to 30 m and back**. Does the change feel natural, too slow or too sudden?
5. **Check the warning.** Set 28 m and press **Run low on air**. Is the heartbeat clear from the start?
6. **Play the game.** Open [Turtle Tide](http://192.168.1.36:64416/turtle-tide.html), swim forward past the edge of the shelf and hold the dive down to 30 m. Pause and resume there, then come up for a breath.
7. **Try a phone**, on its own speaker and on headphones. Does the music crackle, or does the game slow down between about 6 and 10 m, or 17 and 22 m? Those depths have the most playing at once.

## Changing it

- **Depths** - `blend()` in `music.js` sets where each layer fades in and out.
- **Speed** - `settling` in `music.js` sets how quickly the music follows the turtle.
- **Who plays what** - `shallows`, `blue` and `deep` in `music.js`. The instruments are in `instruments.js`.
- **Other tunes** - A tune changes with depth only if its file has `deepens = true`. Little fins, Big blue and the first version of Golden trail don't have it, so they sound the same everywhere.
- **Going back to the first version** - Run this from the repo root. Run it again to swap back.

```bash
cd turtle-tide && mv tune.js spare.js && mv themes/golden-trail-first.js tune.js && mv spare.js themes/golden-trail-first.js
```

## Progress log

### 2026-12-22 - Golden trail chosen

- The player played the build from commit `9e53cbd`, which has this music, and chose Golden trail for the game. They also like Big Blue, which is [kept in reserve](phase-2.2-music/README.md).
- Player review stays unticked. They haven't commented on the strings and choir separately, or on whether the tune is recognisable at every depth. They haven't said whether they listened on a phone.

### 2026-12-22 - Three layers and a small orchestra

**Nobody has listened to this yet.** Everything below comes from measurements and from watching the game run.

**What was added**
- `music.js` plays up to three sets of instruments on one clock and fades between them by depth. `audio.js` passes it the turtle's depth.
- `instruments.js` has the harp, strings, oboe-like reed, choir and glass, along with the bells, flute and wood from 2.2.
- `tune.js` keeps the same notes and chords. It has a new `deepens` setting.
- The comparison page has a depth slider and a **Dive to 30 m and back** button. The first version of Golden trail is there as its own tune.

**Choices made for the player**
- **Wood stays in the open blue** - Soft wooden notes play under the strings, because strings and a reed alone might sound like sky.
- **The tune in the deep** - Glass plays the longer notes from three of every four bars, so the C, F, C, A opening is still complete. Echoes repeat half a bar later and fade.
- **Deep bass** - The low strings overlap from bar to bar instead of being plucked.
- **Start screen** - It uses the shallow sound.
- **Low air** - All three layers fade out in about a second when the warning starts, then the same quiet chords as 2.2 come in at the next bar. This clears more room for the first soft heartbeats.

**How quickly it follows a dive**

The turtle takes about 7 seconds to reach 30 m and just over 3 to come back. These are calculated times until the new layer is nearly at full volume, and how much a 1 m bob every 3 seconds changes the volume of a layer at 8 m.

| Setting | Deep, from the start of the dive | Shallows, from leaving 30 m | Bob |
| --- | --- | --- | --- |
| .8 s | 5.6 s | 3.4 s | 3.6 dB |
| **1.8 s** | **6.5 s** | **4.6 s** | **1.8 dB** |
| 3 s | 7.6 s | 6.3 s | 1.1 dB |
| 5 s | 9.6 s | 9.2 s | .6 dB |

1.8 seconds was chosen because the deep arrives with the turtle and a bob stays small. Each layer starts its notes slightly before it's heard. That halved a dip in loudness on the way down, from about 3 dB to 1.5 dB.

**Measured** (offline renders of a whole cycle of the game's own audio code)

| Depth | Average | Phone speaker | Most oscillators at once |
| --- | --- | --- | --- |
| First version, any depth | -27.9 dB | -26.6 dB | 27 |
| 2 m | -27.8 dB | -26.6 dB | 32 |
| 8 m | -26.8 dB | -26.2 dB | 60 |
| 13 m | -28.2 dB | -27.7 dB | 28 |
| 19.5 m | -27.2 dB | -27.2 dB | 60 |
| 28 m | -27.7 dB | -26.7 dB | 32 |

- "Phone speaker" means everything below 250 Hz was removed.
- One note uses between one and three oscillators. The most measured was 60, where two layers overlap, compared with 27 in the first version. This hasn't been tried on a phone.
- In the opening section, the tune is louder than its backing at every depth. The gap is about 10 dB at 2 m, 4 dB at 13 m, 3 dB at 19.5 m and 4.5 dB at 28 m.
- Five simulated dives with fish, a 30 m descent, low air and a breath peaked at .82 to .84 of full level. The first version gave .81 to .85 and no music gave .81 to .83. The sounds approved in 2.1 reached .84.
- During low air at 28 m, the music falls from -27 dB to about -42 dB within a second. The held chords then sit at about -38 dB, while the warning rises to -19 dB.
- The level below 200 Hz varies by about 5 dB in the deep, compared with 13 dB in the shallows, where the bass is plucked. That supports there being no low pulse.

**Checked in the browser** (silent output, with a meter)
- The final build was played with Music and Sound on: a start, a catch, a dive to 30 m, a pause and resume there, a return to the surface, low air from about 9 m down, a breath, running out of air and a replay. An earlier build had two longer runs, one with Sound off. Those covered low air at 30 m, with a pause and resume during the warning.
- Pauses and the end of each dive were silent.
- A timer ran the game's frames, because the hidden browser pane draws too slowly. The first attempt stopped before the dive began because its tab was in the background, so it was started again with the tab in front.
- On an earlier build, the comparison page played each tune on its own, and the slider, dive button and low air worked. It fits at 375 x 812.

**Tests** - All 112 pass, including seven new ones. They also pass with each of the other three tunes swapped into the game.

**Preview** - Port **64416**, snapshot `/tmp/turtle-tide-22a-game-3`, from uncommitted work on top of `4c840ff`. Open `/turtle-tide.html` or `/turtle-tide/themes/`. The Wi-Fi address was checked with curl only. Ports 64410 to 64415 are earlier builds.

**Not checked** - How anything sounds, a real phone, headphones, Safari or Firefox.

**Next** - The player tries the steps under Waiting for the player. Phase 2.4 can start meanwhile. In Phase 6, add `instruments.js` to the `worker.js` cache with the other game files.
