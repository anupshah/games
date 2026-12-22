# Big Blue, kept in reserve

`phase-2.2-big-blue.m4a` is a recording of Big Blue, a slow, dreamy tune in G minor written for Turtle Tide. The player likes it, but chose Golden trail for the game.

- **Length** - 1:56. That's one full pass of the tune (1:52) and the last notes fading.
- **Format** - 1.5 MB, stereo AAC at 44.1 kHz.
- **Level** - The loudest moment is -3 dB and the average is -16 dB. That's 14 dB louder than in the game, so it's comfortable to listen to on its own.
- **Source** - Made from `turtle-tide/themes/big-blue.js` with the game's own `music.js`. It's all generated, so there are no outside recordings or licences.

Nobody has listened to this file yet. Its length and level were measured.

## Using it in the game

The game plays the notes in `tune.js`, not this file. Run this from the repo root to swap the tunes. Run it again to swap back.

```bash
cd turtle-tide && mv tune.js spare.js && mv themes/big-blue.js tune.js && mv spare.js themes/big-blue.js
```

No code needs to change. Big Blue sounds the same at every depth, because only Golden trail has different instruments for deeper water.

## Making the recording again

Play the tune through `createMusic()` in an `OfflineAudioContext`, calling `play()` every tenth of a second and stopping after one pass. Raise the level to a -3 dB peak, save it as a WAV file, then convert it:

```bash
afconvert -f m4af -d aac -b 128000 -q 127 big-blue.wav phase-2.2-big-blue.m4a
```
