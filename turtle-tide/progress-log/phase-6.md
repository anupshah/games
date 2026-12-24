# Phase 6. Polish and integrate

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**This phase also changes Meadow Hop.** Three.js goes in `third-party/` at the repo root, not inside `turtle-tide/`, so that both games load the same files and a player downloads them once. Read [meadow-hop/AGENTS.md](../../meadow-hop/AGENTS.md) before editing `meadow-hop.html` or anything under `meadow-hop/`.

**Start after [Phase 5b](phase-5b.md)**, which sorts the JavaScript files into folders. List every file for offline use from where it is then, not from the names below.

**Collaboration** — Sol can handle the launcher, README and worker asset list once runtime filenames are stable. The lead owns screenshots, visual tuning, final cache version and offline verification.

**GPT-6.3 Astra · high** · [Back to checklist](../PLAN.md#phase-checklist)

**Copy only the text in the box below.** The session will read and update the Phase 6 tasks in this file.

```text
Read the Plan section of turtle-tide/progress-log/phase-6.md and the
shared overview and handoff in turtle-tide/PLAN.md. Append dated results under
Progress log in this phase file; read historical entries only when needed.

Implement only Phase 6 of Turtle Tide on codex/turtle-tide. Read AGENTS.md and
turtle-tide/progress-log/phase-6.md, including its tasks and acceptance checks. Inspect
the current code and complete the full Phase 6 checklist and acceptance checks.

Review the 2.1 soundscape, 2.2 score, 2.3 presentation and 2.4 energy/speed with all encounters
enabled. Balance the final mix and verify both saved audio settings offline.
Polish the game, check accessibility and performance, and integrate the launcher,
gallery, README and offline cache. Include motion.js, outcrops.js, banks.js and
electricity.js in the runtime asset list. Serve Three.js from this site instead of the CDN:
download three.module.min.js and three.core.min.js from
https://cdn.jsdelivr.net/npm/three@0.180.0/build/ and the LICENSE file from
https://cdn.jsdelivr.net/npm/three@0.180.0/ into third-party/three-0.180.0/ at the repo
root, so that both games share one download. This changes Meadow Hop too, so read
meadow-hop/AGENTS.md first. Point both games' import maps and worker.js at them. The whole game must work offline, with sound, including for
someone who only ever opened turtle-tide.html. Document turning and release. Compare long
swims away from the opening and return visits against the Phase 1 visual and
frame-time baseline.

Once filenames are stable, you may delegate the launcher, README and worker asset list
to one GPT-6.2 Sol child agent. Keep screenshots, visual tuning, the single cache
version change and offline verification with the lead.

Run Turtle Tide and Meadow Hop regression suites. Test fresh installs and upgrades at
both the root and /games/, with the CDN blocked. Follow the plan's
main-plus-one cache rule and record the main revision used. Leave final rebase and
release verification for the separate merge step.

Run relevant tests and preview in portrait and short landscape. Report untested devices
or checks.

In turtle-tide/progress-log/phase-6.md, tick each verified item under “Phase 6 tasks” below this
prompt. Tick item 6 in the “Phase checklist” in turtle-tide/PLAN.md only when all Phase 6 tasks
and the “Pass when” checks pass. Leave unverified items unchecked. Append a dated
Phase 6 entry to turtle-tide/progress-log/phase-6.md with results, open checks and the next step, even
if the phase is incomplete. Revise the plan and affected prompts as you learn.

Commit only the phase changes locally following the phase commit convention in turtle-tide/PLAN.md. Share
the preview, test results and remaining issues. Leave rebase, merge, push and deployment
for a separate request.
```

## Phase 6 tasks

- [ ] Tune pace, presentation and the final balance of ocean, music, pickups and hazard warnings after playtesting. Check all four audio settings offline. Check focus, accessible labels, reduced motion, muted play, safe areas, rotation, storage failures and repeated runs for leaks.
- [ ] Add the launcher card, gallery screenshot and README including controls, Three.js pin and offline behaviour. Register the entry and every runtime module in `worker.js`. Include `turtle-tide/electricity.js`, the jellyfish's sound, and `turtle-tide/tank.js` and `turtle-tide/palm.js`, which draw the map. The map has no picture files. Bump `CACHE_NAME` once per deployment changing cached files.
- [ ] Serve Three.js 0.180.0 from `third-party/three-0.180.0/` at the repo root, shared by both games, with its licence, without npm or a build step. Use the minified `three.module.min.js` and `three.core.min.js`. Change the import maps in `turtle-tide.html` and `meadow-hop.html`, list both files with the other assets in `worker.js` and remove the worker's CDN code. Run the Meadow Hop tests and check it still plays.
- [ ] Make the whole game work offline, with sound. Cache everything it loads in `worker.js`: the page, `style.css` and `lesson.css`, every script it imports, the recordings in `sounds/` and Three.js. The `listening/` and theme preview pages aren't part of the game. Register the service worker from `turtle-tide.html` as `meadow-hop.html` does, so that someone who opens the game directly gets offline play without visiting the launcher.
- [ ] Verify at both the site root and `/games/`. Install from the launcher on a fresh origin and open the game offline for the first time. Test a cache upgrade from the CDN version with the CDN blocked, then confirm that Meadow Hop and the other games still work offline.

**Pass when** tests and browser checks pass, the launcher works offline and the final water still meets the performance and visibility goals. Record any remaining issues before release.

## Progress log

Later dated entries supersede earlier status. Keep the current tasks above and the overview checklist up to date.

**2026-12-24** - Added serving Three.js from this site, at the player's suggestion. The CDN has been fairly reliable. The reasons to move are that the worker can currently finish installing without Three.js, there is one less server to depend on, and players' browsers stop contacting jsdelivr. The trade-off is that GitHub Pages caches for 10 minutes with gzip, where jsdelivr caches for a year with Brotli, so players will probably download it again after a release. Nothing is downloaded or changed yet.
