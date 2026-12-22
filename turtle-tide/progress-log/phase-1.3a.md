# Phase 1.3a. Refine the turtle’s surface

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Collaboration** — Work solo. Compare subtle changes to the shell and skin at play size with the approved stroke.

**GPT-6.3 Astra · medium** · [Back to checklist](../PLAN.md#phase-checklist)

**Copy only the text in the box below.** Use a fresh top-level session.

```text
Read the Plan section of turtle-tide/progress-log/phase-1.3a.md and the
shared overview and handoff in turtle-tide/PLAN.md. Append dated results under
Progress log in this phase file; read historical entries only when needed.

Implement only Phase 1.3a of Turtle Tide on codex/turtle-tide. Read AGENTS.md
and turtle-tide/progress-log/phase-1.3a.md, including its tasks. Use the art direction in turtle-tide/PLAN.md and the
Phase 1.3 reference views in turtle-tide/progress-log/phase-1.3.md. For the approved motion feedback, consult only the relevant
entries in turtle-tide/progress-log/phase-1.3.md. Work solo. Inspect turtle.js.

Try a subtle increase in natural surface detail on the shell, head, neck and
flippers. Keep the friendly expression and eyes exactly as they are. Preserve
the geometry, silhouette, approved 2.5 s stroke at bebe114, swimming, water,
lighting and camera. Leave depth tuning for 1.4.

Compare with bebe114 at matched wave and stroke times. Share paired ready,
sunlit chase, 11 m and look-up views and a short moving comparison. Check
portrait and short landscape at both quality levels. Keep only details that
help at play size. Retain the original finish if it reads better.

Run node --test turtle-tide/tests/*.test.mjs. Record devices, frame times,
player feedback and open checks. Verify a fresh LAN preview and share the
Wi-Fi link for phone testing. Keep the combined phone review after 1.4.

Tick verified Phase 1.3a tasks in turtle-tide/progress-log/phase-1.3a.md and tick item 1.3a in turtle-tide/PLAN.md only
when its tasks and Pass when checks pass. Append a dated progress entry even
if incomplete. Record the chosen finish for 1.4 and update affected prompts.
Commit only this step locally following the phase commit convention in turtle-tide/PLAN.md. Stop before 1.4.
Leave worker versioning, merge, push and deployment for later.
```

## Phase 1.3a tasks

- [x] Capture the [Phase 1.3 reference views](phase-1.3.md#phase-13-reference-views) at `bebe114`. Match those poses, light and framing for the comparison.
- [x] Try slight grain and irregular olive and amber tones within the shell plates. Suggest shallow relief along the seams through shading. Preserve the pale rim and readable plate boundaries in shade.
- [x] Try soft scales on the head, a few shallow neck folds and clearer flipper markings with faint creases near the shoulders. Keep the brow, eyes and highlights intact. Avoid fine pores, deep wrinkles and heavy weathering.
- [x] Compare stills and movement at 390 × 844 and 844 × 390 on high and low quality. Watch for shimmer under moving sunlight, texture sliding during flex and lost contrast at 11 m. Compare frame intervals with the same settings and record what to keep or revert.

**Pass when** the selected finish keeps the face friendly up close and the shell and flippers easy to read in motion at phone size. Added detail should look natural without distracting sparkle or a repeatable performance loss. Keeping the original finish is a valid outcome if the comparison favours it. Carry the chosen appearance and unchanged `bebe114` motion into 1.4.

## Progress log

Later dated entries supersede earlier status. Keep the current tasks above and the overview checklist up to date.

### 2026-12-21 · Phase 1.3a planned · Turtle surface

The player asked whether subtle grain, scales and folds could make the turtle feel more natural while keeping it appealing to children. Compare finishes in a short solo session before changing depth lighting. No textures changed in this planning step. Keep the approved motion at `bebe114` and revisit the combined phone review after 1.4.

### 2026-12-21 · Phase 1.3a · Turtle surface comparison

- **Finish for 1.4** — Keep the second trial. Shallow shadows inside the shell seams and faint olive and amber grain break up the flat centres without obscuring the plates at 11 m. The pale rim still separates the shell from the water. Stronger flipper markings read best during recovery and in the greeting. Halved the first trial’s crown contrast to keep attention on the unchanged eyes. Dropped the neck folds and shoulder creases because they added little at play size. Keep the original neck, brow, eye highlights, muzzle and smile.
- **Comparison** — Matched the game canvas against `bebe114` at 390 × 844 and 844 × 390, forced high and low. Used the [Phase 1.3 stills](phase-1.3.md#phase-13-reference-views) including air and all four 11 m stroke times. For the 10 s comparison run 2.5 s each from ready, `?at=4`, `?at=18&depth=11&time=0.5` and `?at=16&depth=6&up` without input. Sampled at 30 fps in high landscape and 10 fps in the other three combinations. No distracting sparkle or sliding markings seen in the sampled sweeps. The underside stays simple against daylight. Geometry, flex, stroke, swimming, depth, water, lighting and camera are unchanged.
- **Player feedback and open checks** — The player approved the 2.5 s stroke and asked to try natural detail. Verified the ready pose on the Mac in a fresh integrated browser tab via Wi-Fi port 63927. Keep the combined physical phone review in both orientations after 1.4, including sustained pacing, first coral noticed, opening visibility, blind bend predictions and finding the reef again. High DPR, other browsers, tablets and GPU time remain open.
- **Tests and pacing** — All 19 tests passed with `node --test turtle-tide/tests/*.test.mjs`. Mac, headless Chrome 159 at DPR 1, full right from `?at=33&depth=6&stats`, keyboard on high and emulated touch on low. Measured separately from capture. Both finishes averaged 16.7 ms in every second 180-frame block after warm-up. Original → selected p95 in ms was 16.8 → 16.8 portrait high, 16.8 → 16.7 portrait low, 16.7 → 16.7 landscape high and 16.7 → 16.8 landscape low. No consistent slowdown at 60 Hz.

### 2026-12-21 · Phase 1.3a · Finish approved

The player checked the finish on mobile too and said “This looks good. Keep this finish”. Use `a4c3015` as the appearance reference for Phase 1.4. Keep the combined phone review after depth tuning to check visibility on descent and return, sustained frame pacing and the remaining Phase 1 playtest questions.
