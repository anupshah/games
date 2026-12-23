# Phase 3g.2. Review and tidy the code so far

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Goal** - Find real bugs and needless repetition in everything built so far, before the later phases add more on top. The game plays exactly as before, apart from bugs that are fixed.

The player asked for this on 2026-12-23. It was first meant for the end, but smaller reviews along the way are easier to fix. This one catches up on everything up to Phase 3h, and 3f.3 if it is finished first. The reef went first on 2026-12-23, to use what was left of a usage limit while the review waited for the reset.

Two sessions, one after the other. Start them only after a usage reset, because the reviews start other agents, which could be cut off partway.

1. **Bugs: Opus 5.6 · high.** Run `/code-review high` on what this branch adds under `turtle-tide` compared with `main`. Fix the findings that are real and matter.
2. **Repetition: Opus 5.6 · medium.** Run `/simplify` on the same files, once the first is checked and committed.

**What to share, and what to leave alone** - The player's rule is to balance reuse against tying unrelated things together.

- Share code or CSS when the things really are the same, and would have to change together. The pills in the bar at the top are an example.
- Leave two things apart when they only look alike today. A jellyfish and a fish can each have their own movement code.
- Prefer a few clear repeated lines to one shared function with many options.
- In `style.css`, nest selectors where it cuts repetition, as parts of the file already do. This is minor. The player doesn't expect cascade layers to help much in a game with one stylesheet, so don't add them.

**Limits**

- Keep every approved feature, value and sound as it is.
- Act on the main findings. List the rest with a reason for leaving them.
- Leave moving files into folders to [Phase 5b](phase-5b.md).
- Don't post anything to GitHub.

**Work in small parts** - The player asked for this on 2026-12-23, so that a usage limit can't lose the review or make it look finished when it isn't.

- Split the files into small groups that belong together, and list the groups in the table below before starting. Review one group at a time. Finish with how the groups work together, because some bugs only show up between files.
- After each group, save its findings in this file before starting the next.
- Check that every subagent really finished: it has a final report that names the files it read. Run again any that stopped at a limit or an error.
- An empty result isn't a pass. A group with no findings only counts once its report says what was read and checked. Otherwise, run it again.
- A session that takes over from one that was cut off reads the table, and carries on from the first group that isn't finished.

| Group and files | Bugs: agents finished | Findings saved | Repetition: agents finished | Findings saved |
| --- | --- | --- | --- | --- |

**Later reviews** - Do the same, in small parts, after Phase 3i.3, after 5a and after 4b. Those only cover what's new since the last review.

## Phase 3g.2 tasks

- [ ] List the groups of files in the table, and fill it in as each one is finished.
- [ ] Review for bugs, fix the ones that matter, and add a test for each where it makes sense.
- [ ] Review for repetition, and tidy what the rule above says to share.
- [ ] Record what was found, fixed and left, with reasons.
- [ ] Run all the tests, and play a dive, a race, a breath, pause and replay.

**Pass when** the tests pass, the game plays as before, and every finding is fixed or has a reason for being left.

## Progress log
