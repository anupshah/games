# Mini games

Quick fun little games. [**Play them!**](https://anupshah.github.io/games/)

Intentions:

- Kid-friendly - no ads, no dark patterns to keep kids hooked, no gamification/manipulation to buy stuff, etc.
- Prefer single-file games and native browser APIs. Larger games can use local CSS and JavaScript modules and documented, pinned runtime dependencies. All games run without a build step.
- Not for redistribution/resale etc - just a fun way to explore some AI capabilities

## [🎮 Block Drop](https://anupshah.github.io/games/block-drop.html)

Like many Tetris-style games, but has some differences; slightly different piece set, and even a bomb to clear some space!

Every 10 minutes it will ask you to take a break. Not good for a kid to glue their eyes to a screen!

Mobile and desktop friendly.

[**Play Block Drop ⏩**](https://anupshah.github.io/games/block-drop.html)

[![Block Drop gameplay](./screenshots/block-drop/block-drop-dark-desktop.webp)](./screenshots/block-drop/block-drop-dark-desktop.webp)

## [🔢 Maths Quest](https://anupshah.github.io/games/maths-quest.html)

This was built to make number skills fun - while you're too busy jumping between platforms to notice you're doing maths! No ads, no subscriptions, no badges, no leaderboards pulling you back, no dark patterns - just a clean game that respects your time and attention.

It's a retro arcade platformer where you control a pixel-art character across a multi-floor Donkey Kong/Chucky-Egg -style stage, collecting numbers and mathematical operators to build an equation that hits a target number - before the clock runs out. As levels progress, the maths gets harder (multiplication, division, squares, square roots), the map fills with more distractors, and time pressure mounts. Inspired by a kid at high school who made something much better, in the 1990s for the BBC Micro!

Like the other games, every 10 minutes it will ask you to take a break.

Should work across devices, though might not be easiest on mobile phones. Tablet and desktop is easier.

[**Play Maths Quest ⏩**](https://anupshah.github.io/games/maths-quest.html)

[![Maths Quest gameplay](./screenshots/maths-quest/maths-quest-desktop.webp)](./screenshots/maths-quest/maths-quest-desktop.webp)

## [🐰 Bunny Hop](https://anupshah.github.io/games/bunny-hop.html)

An endless runner where a little rabbit hops over hedgehogs, rocks, toadstools, tree stumps and the odd swarm of bees, collecting carrots on the way. It speeds up the further you go.

One button does everything: tap for a small hop, or hold for a bigger jump. Space bar on a keyboard, or tap anywhere on a touch screen.

Like Block Drop, every 10 minutes it will ask you to take a break.

Works on desktop, tablet and mobile - best with the phone turned sideways.

[**Play Bunny Hop ⏩**](https://anupshah.github.io/games/bunny-hop.html)

[![Bunny Hop gameplay](./screenshots/bunny-hop/bunny-hop.webp)](./screenshots/bunny-hop/bunny-hop.webp)

## Meadow Hop

Switch lanes and jump over obstacles to collect carrots in a 3D meadow. Use Left and Right to steer and Space or Up to jump. On a touchscreen, drag left or right to steer and tap or swipe up to jump. The ten-minute break timer continues across runs and reloads in the same tab.

The game uses [Three.js 0.180.0](#threejs), which is saved with the other files for playing offline.

[**Play Meadow Hop**](https://anupshah.github.io/games/meadow-hop.html)

[![Meadow Hop gameplay](./screenshots/meadow-hop/meadow-hop.webp)](./screenshots/meadow-hop/meadow-hop.webp)

## Turtle Tide

Be a sea turtle in a big 3D ocean. Swim wherever you like, catch golden fish for energy and speed, and come up for air before your oxygen runs out. There are reefs, a kelp forest and shipwrecks to explore, and whales, dolphins and other animals to meet. Watch out for sharks and purple jellyfish! Catching a rainbow fish starts a race.

The turtle always swims forward, and carries on the way it's facing when you let go:

| | Turn | Dive | Rise |
| --- | --- | --- | --- |
| Keyboard | Left and Right | Up | Down |
| Touchscreen | Slide a finger sideways | Slide forward (up the screen) | Pull back (down the screen) |
| Tilting a phone or tablet | Tilt sideways | Tilt the top away from you | Tilt the top towards you |

Press Esc or the pause button for the map. Settings has switches for music, sound and tilting. A dive is saved when you leave, so you can carry on with it later.

Like the other games, it asks you to take a break after ten minutes of play.

The game uses [Three.js 0.180.0](#threejs). Everything it loads is saved for playing offline, including the sounds. Opening either the home page or the game once is enough to set that up.

[**Play Turtle Tide**](https://anupshah.github.io/games/turtle-tide.html)

[![Turtle Tide gameplay](./screenshots/turtle-tide/turtle-tide.webp)](./screenshots/turtle-tide/turtle-tide.webp)

---

### Technical stuff

This was mostly built using single non-descript prompts using just Claude Chat.

Some follow-up prompts were used to improve game play and provide some technical direction where it got stuck/muddled, for example:

- Refactor Block Drop to use a reactive state management approach (but dependency-free, so no React/Vue etc just a light-weight native implementation) where it struggled to keep track of all the different things to update.
- Help it where it was getting its CSS mixed up,

The intent was to see what it could build with browser APIs and few dependencies, while providing some games for my kids away from online distractions and dark patterns.

I am not experienced in creating games or using `canvas`, so I mostly let it do what it needed in terms of rendering.

#### Offline play

`worker.js` saves every file in its `ASSETS` list the first time you open the home page, Meadow Hop or Turtle Tide. After that, the games work without a connection. If you add, rename or remove a file that a game loads, change the list too. This test fails if Meadow Hop or Turtle Tide has a file that isn't in it:

```sh
node --test turtle-tide/tests/offline.test.mjs
```

#### Three.js

Meadow Hop and Turtle Tide share one copy of [Three.js](https://threejs.org/) 0.180.0, in `third-party/three-0.180.0/` with its MIT licence. The two minified files are unchanged from the `build` folder of the npm package. Each game's import map points at them, so nothing is loaded from another site.

---
<small>Emoji graphic for favicon and app icon by [Twemoji](https://github.com/jdecked/twemoji), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)</small>
