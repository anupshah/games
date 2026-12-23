# Phase 5b. Sort the files into folders

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Goal** - Someone new to the code can find the part they need from the folder names. The game plays exactly as before.

**Sonnet 5.6 · medium** · Work solo.

There were 49 JavaScript files in one folder on 2026-12-23, and later phases add more. The player asked whether subfolders were worth it, and agreed to do it here, just before Phase 6. By then the features are finished, and Phase 6 can list each file for offline use once, in its final place.

Suggested folders, with `main.js` and `state.js` staying at the top:

- `turtle/` - swimming, steering, the beak, oxygen and energy
- `sea/` - water, reef, currents and effects
- `life/` - fish, jellyfish, sharks, the rainbow fish, and people such as divers
- `sound/` - sound effects, music and instruments. The recordings stay in `sounds/`.
- `screen/` - the display, messages, arrow and signs

Settle the list by reading what each file does then. A file that fits nowhere can stay at the top.

- **Only move files** - Change the import paths and nothing else. Don't rename, split, join or tidy any code.
- **Use `git mv`**, so each file keeps its history.
- **Check everything that names a file** - the page, the tests, the music pages in `themes/`, and any address built in code, such as the ones for the recordings. Old progress entries keep the old names, because they describe what was true then.
- **Leave `worker.js` alone** - Phase 6 updates it.

## Phase 5b tasks

- [ ] Agree the folders with what the code does, and list where each file goes.
- [ ] Move the files and update every import.
- [ ] Check that nothing but paths changed, by comparing each file with its old version.
- [ ] Run all the tests, and play a dive, a race, a breath, pause and replay with no errors or missing files.
- [ ] Update the file names in `PLAN.md` and in the Phase 6 plan.

**Pass when** every test passes, no file fails to load, and the only changes inside the files are paths.

## Progress log
