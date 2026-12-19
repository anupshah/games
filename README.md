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

<details>
  <summary>Screenshots</summary>

  <a href="./screenshots/block-drop/block-drop-light-mobile.webp">
    <img src="./screenshots/block-drop/block-drop-light-mobile.webp" alt="Block Drop Light Mobile" width="150">
  </a>
  &nbsp;
  <a href="./screenshots/block-drop/block-drop-dark-mobile.webp">
    <img src="./screenshots/block-drop/block-drop-dark-mobile.webp" alt="Block Drop Dark Mobile" width="150">
  </a>
  &nbsp;
  <a href="./screenshots/block-drop/block-drop-light-desktop.webp">
    <img src="./screenshots/block-drop/block-drop-light-desktop.webp" alt="Block Drop Light Desktop" width="150">
  </a>
  &nbsp;
  <a href="./screenshots/block-drop/block-drop-dark-desktop.webp">
    <img src="./screenshots/block-drop/block-drop-dark-desktop.webp" alt="Block Drop Dark Desktop" width="150">
  </a>
</details>

## [🔢 Maths Quest](https://anupshah.github.io/games/maths-quest.html)

This was built to make number skills fun - while you're too busy jumping between platforms to notice you're doing maths! No ads, no subscriptions, no badges, no leaderboards pulling you back, no dark patterns - just a clean game that respects your time and attention.

It's a retro arcade platformer where you control a pixel-art character across a multi-floor Donkey Kong/Chucky-Egg -style stage, collecting numbers and mathematical operators to build an equation that hits a target number - before the clock runs out. As levels progress, the maths gets harder (multiplication, division, squares, square roots), the map fills with more distractors, and time pressure mounts. Inspired by a kid at high school who made something much better, in the 1990s for the BBC Micro!

Like the other games, every 10 minutes it will ask you to take a break.

Should work across devices, though might not be easiest on mobile phones. Tablet and desktop is easier.

[**Play Maths Quest ⏩**](https://anupshah.github.io/games/maths-quest.html)

<details>
  <summary>Screenshots</summary>

  <a href="./screenshots/maths-quest/maths-quest-mobile.webp">
    <img src="./screenshots/maths-quest/maths-quest-mobile.webp" alt="Maths Quest Mobile" width="150">
  </a>
  &nbsp;
  <a href="./screenshots/maths-quest/maths-quest-desktop.webp">
    <img src="./screenshots/maths-quest/maths-quest-desktop.webp" alt="Maths Quest Desktop" width="150">
  </a>
</details>

## [🐰 Bunny Hop](https://anupshah.github.io/games/bunny-hop.html)

An endless runner where a little rabbit hops over hedgehogs, rocks, toadstools, tree stumps and the odd swarm of bees, collecting carrots on the way. It speeds up the further you go.

One button does everything: tap for a small hop, or hold for a bigger jump. Space bar on a keyboard, or tap anywhere on a touch screen.

Like Block Drop, every 10 minutes it will ask you to take a break.

Works on desktop, tablet and mobile - best with the phone turned sideways.

[**Play Bunny Hop ⏩**](https://anupshah.github.io/games/bunny-hop.html)

<details>
  <summary>Screenshots</summary>

  <a href="./screenshots/bunny-hop/bunny-hop.webp">
    <img src="./screenshots/bunny-hop/bunny-hop.webp" alt="Bunny Hop Gameplay" width="300">
  </a>
</details>

## Meadow Hop

Switch lanes and jump over obstacles to collect carrots in a 3D meadow. Use Left and Right to steer and Space or Up to jump. On a touchscreen, drag left or right to steer and tap or swipe up to jump. The ten-minute break timer continues across runs and reloads in the same tab.

The game uses Three.js 0.180.0 from jsDelivr. Mini Games caches both Three.js modules during offline setup. If the CDN is unreachable during setup, open Meadow Hop online with offline setup already complete to cache the modules for future play.

[**Play Meadow Hop**](https://anupshah.github.io/games/meadow-hop.html)

[![Meadow Hop gameplay](./screenshots/meadow-hop/meadow-hop.webp)](./screenshots/meadow-hop/meadow-hop.webp)

---

### Technical stuff

This was mostly built using single non-descript prompts using just Claude Chat.

Some follow-up prompts were used to improve game play and provide some technical direction where it got stuck/muddled, for example:

- Refactor Block Drop to use a reactive state management approach (but dependency-free, so no React/Vue etc just a light-weight native implementation) where it struggled to keep track of all the different things to update.
- Help it where it was getting its CSS mixed up,

The intent was to see what it could build with browser APIs and few dependencies, while providing some games for my kids away from online distractions and dark patterns.

I am not experienced in creating games or using `canvas`, so I mostly let it do what it needed in terms of rendering.

---
<small>Emoji graphic for favicon and app icon by [Twemoji](https://github.com/jdecked/twemoji), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)</small>
