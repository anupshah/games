# Handover for the next coordinating session

[Overview](../PLAN.md) · [The player's words](review-after-3d.md)

Written on 2026-12-25. The latest game pushed to `codex/turtle-tide` is `5a79b55`, with all 1034 tests passing. No phase is being built.

## How the run works

- **The coordinator** starts one subagent per phase, reads its changes, plays the result, commits, pushes and gives the player a link. It makes small changes itself. The player prefers subagents when they're away.
- **Approved:** one commit per phase, pushed to `codex/turtle-tide` once it's checked. Never push to `main`, merge, deploy or change `worker.js`. Stop before Phase 6.
- **Exciting, not cautious.** Build the bold version first, from the first dive on. The player will say if it's too much.
- **Usage:** check it before starting anything, and start nothing new at 95% of the weekly limit. It resets on 2026-12-26 at 15:00. Use high effort only for hard gameplay, medium for ordinary work and reviews, and Sonnet for moving files.
- **Reviews** cover a few phases at a time, and only what changed. Read `review-notes/` first, where another reviewer may have left findings.
- **Links:** `https://rawcdn.githack.com/anupshah/games/<full commit>/turtle-tide.html`, with an ending such as `?try=current` for one feature. Ask for comments with a short list, newest first.

## What to do, in order

1. **Animals, pace and waiting.** The list is at the end of [the player's words](review-after-3d.md#fifteen-minutes-of-play-and-too-much-caution-2026-12-25).
   - The whale's meeting in `face.js` ends when the turtle turns more than about 40 degrees away, and any push upwards cancels it (`vertical<0`). `whale-shark.js` has similar rules. The other animals haven't been checked.
   - `renew` in `main.js` passes `first` to several features, which makes the first dive gentler.
   - The great current keeps other things away within 30 metres and for 8 seconds after (`beside` in `current.js`).
   - One simulated ordinary dive had its first ring at 194 seconds and its first great white at 538. That's only one dive.
2. **Fast rides.** Deeper dives and sharper turns in ride 3, a large sparkly sound for each ring, and nets like the fishing ship's. The list is in [Phase 5f](phase-5f.md#the-players-changes-to-make-next).
3. **A lean review** of the great current's rebuild and the two items above.
4. **[Phase 4b](phase-4b.md)**, currents to ride. The player has now tried the waves, and they feel better at twice the strength. The great current may already cover much of this phase, so decide with the player what's still wanted.
5. **[Phase 5b](phase-5b.md)**, sorting the files into folders, once the features are finished.
6. The player's own testing, before Phase 6.

Phases 3m and 3o are only ideas. Ask before starting them.

## Approved, so keep as they are

The people paddling, the other turtles, the fishing ship's net, the waves at their present strength and the great current with its five rolls. Earlier approvals are in [the player's words](review-after-3d.md).

## Waiting for the player

- Does the great current stay smooth on the player's phone and the Samsung A16? It takes about 4 ms more to draw each frame on the computer.
- Are the current's music and splash right, and loud enough?
- Are fast rides 1 and 2 hard enough now?
- Which animal were they near when a rainbow fish or a challenge started?
- Older questions are under "Waiting for the player" in each phase file.
