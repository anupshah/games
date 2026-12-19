# Meadow Hop

A kid-friendly 3D endless runner built with vanilla HTML, CSS and JavaScript. Load Three.js from a pinned ES module CDN URL through an import map. Generate every model from geometric primitives and every sound with Web Audio. No external asset files or build step.

## Game loop

- Keep a cute rabbit near the bottom center of the screen. Follow from low behind, looking forward across a wide, gently rolling green meadow. Recycle terrain and scenery as the rabbit advances, with nearby trees passing faster than distant hills and clouds.
- Steer smoothly across the field with Left/Right, A/D or horizontal swipes. Jump with Space, Up, a tap or an upward swipe. Measure jump height relative to the ground.
- Place floating carrots near the ground and along reachable jump arcs. Make them bob and spin. Award one point per carrot and remove it on pickup.
- End the run immediately on contact with a rock, spotted red mushroom, spiky hedgehog or cluster of gently bobbing bees. Keep bees at jump height so the rabbit can run underneath. Always leave a safe route.

## Ten-minute session

1. On page open, save the start time in `sessionStorage` under `meadowHopSessionStart` if absent. Display a countdown from 10:00 using elapsed wall time, including time on menus and in background tabs.
2. After a collision, show the score and **Play Again**. Reset only the run. Reloading the page also preserves the session.
3. Check expiry on every frame, on return to the tab and before starting a run. At 00:00, stop gameplay and sound, show **Break time! Great job playing!** and block new runs even after reload.
4. A fresh tab with empty session storage starts a new session. Have a 1-minute countdown timer before you can resume again. It should not automatically resume, instead a button to resume (in case person is looking away!).

## File responsibilities

| File | Responsibility |
| --- | --- |
| `index.html` | Import map, game canvas, score, timer and screen controls |
| `./meadow-hop/style.css` | Responsive layout, overlays and touch targets |
| `./meadow-hop/main.js` | Game states, session clock, input, camera, movement, spawning, collisions and scoring |
| `./meadow-hop/entities.js` | Procedural models, terrain, scenery, animations and collision bounds |
| `./meadow-hop/audio.js` | Synthesized jump, pickup and game-over cues |

## Play checks

Test keyboard and touch steering, jump arcs, pickups and every hazard. Verify that repeated restarts and reloads preserve the deadline, expiry overrides game over and backgrounding, and after the 1 minute countdown is over there is a resume option. If you tab away from this browser tab or the browser at all, actions are paused also, and resumed when you come back - like with the 1 minute timer, the pause should freeze the screen and resume is when the person is ready (so a dialog offers a resume button)
