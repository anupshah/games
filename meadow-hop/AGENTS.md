# Meadow Hop (3D Rabbit Endless Runner)

## Tech Stack & Constraints

- Use vanilla HTML, CSS and JavaScript modules, with `meadow-hop.html` at the repo root and styles and modules under `meadow-hop/`.
- Prefer the existing reactive `GameState` in `state.js` for shared state that needs to keep UI and game behavior synchronized.
- Load Three.js 0.180.0 via the pinned CDN import map in `meadow-hop.html`. Do NOT use npm, Vite, Webpack, or external build tools.
- Zero external assets: build all 3D models (rabbit, carrots, rocks, mushrooms, hedgehogs, bees, hills, trees, clouds) using procedural Three.js geometries and generate all sounds via the Web Audio API.
- Keep the local assets and the full pinned Three.js module graph in the root `worker.js` cache list. Bump `CACHE_NAME` in `worker.js` only once per deployment that changes cached files or dependencies, even if you make several changes before pushing. If CDN precaching fails, an online load under worker control fills the missing modules for offline play.

## Token & Context Efficiency Rules

- Keep replies concise (under 6 bullet points) unless asked for detailed explanations.
- Only read and edit the specific file(s) required for the current task. Do not rewrite untouched files or output entire files when a targeted change suffices.
- Keep each JavaScript module clean, well-structured, and under ~350 lines where practical.

## Core Gameplay & Kid-Safety Invariants

- Preserve the persistent 10-minute session countdown stored in `sessionStorage` (`meadowHopSessionStart`). Clicking "Play again" after a game over must NEVER reset the 10-minute timer.
- Keep controls responsive for both desktop (Arrow keys / Space) and mobile/tablet (touch swipe left/right/up + tap).

## UI Design

- Reuse the panel in `meadow-hop.html` for Play, Nice run, and Break Time. Place it in the upper third below the scoreboard and keep the relevant action inside it.
- Keep the rabbit fully visible. On short landscape screens, align result and break panels under the timer badge to leave room for the rabbit.

## Test Meadow Hop

From the repo root, run the regression suite with a recent Node.js release (22.7+). No install or build step is needed.

```sh
node --test meadow-hop/tests/*.test.mjs
```

Keep tests in `meadow-hop/tests/`. They cover session timing and storage failures, keyboard and pointer controls, and reactive state updates. For rendering and accessibility changes, also check the browser preview in portrait and short landscape. Verify keyboard focus, the menu, pause and replay, and confirm the session countdown survives a same-tab reload.

For offline changes, test both the root preview and the `/games/` path by serving the repo's parent directory. On a fresh origin, let the launcher install the worker before opening Meadow Hop offline for the first time. For a cache upgrade, also block the CDN during installation, check the other games offline, then restore the CDN and verify that an online Meadow Hop load repairs its offline cache.

## Play Meadow Hop locally

After major changes, show Meadow Hop in the integrated browser on a fresh port to avoid cached versions.

From the repo root, run the following command.

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Keep the server running and open [Meadow Hop](http://127.0.0.1:8765/meadow-hop.html) in the integrated browser. If the sandbox blocks port binding, retry the same command with `require_escalated`.

The integrated browser sometimes shows outdated JavaScript modules even after a reload. If edits are missing, start a second server from the same directory on an unused port.

```sh
python3 -m http.server 8766 --bind 127.0.0.1
```

Open [the fresh preview](http://127.0.0.1:8766/meadow-hop.html) in a new tab and verify the change there. If 8766 is busy, change the port in both the command and URL. Each port has separate session storage, so test countdown persistence in the same tab on the same port.
