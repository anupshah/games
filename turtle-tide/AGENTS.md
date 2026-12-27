# Turtle Tide

A 3D swimming game for children. You're a sea turtle: explore the reef, catch fish, come up for air, meet animals and ride fast currents.

These rules come from comments the player has had to make more than once. "The player" is the repo's owner, who tests the game with children. For what's being built now, read [the plan](PLAN.md) and [the handover](progress-log/handover.md). Read other files in `progress-log/` only when your task needs them.

The progress log is private to the owner's computer. `progress-log/` is a worktree of the local branch `turtle-tide-log`, and this branch ignores it. Commit changes to the log from inside that folder, separately from the game. Never push `turtle-tide-log` or `turtle-tide/post-release-plan`, and never add the log to this branch. If the folder is missing in your worktree, read a file with `git show turtle-tide-log:handover.md`.

## Exciting, not cautious

- Build the bold version first, from the very first dive. The player will say if it's too much. The danger music, waves, great current and first fast rides were all too gentle at first.
- Make signals easy to notice on a phone during play. A faint throb or a small colour change gets missed.
- Mix calm and exciting moments close together. Don't make one event wait for another without a good reason.
- One good reason: don't start a rainbow fish, challenge or ring while the turtle is close to an animal or interacting with one.

## Animals

- **Look at photos of the real animal before drawing or changing it.** Check its mouth, teeth, nose, eyes, markings and size next to the turtle. Then compare your screenshots with the photos, from the front and the side.
- A dangerous animal's open mouth shouldn't look like a smile. Small parts shouldn't look like plastic tubes.
- Turn an animal so that its face shows when the camera goes to it, and in the ocean book. A seahorse is easier to recognise from the side.
- Never let an animal or ship vanish while the player can see it. Let it swim or sail away until it's out of sight.
- Draw distant animals smaller than near ones of the same kind.
- Give a new animal a "What is this?" box, with facts you've checked.

## Steering near animals

- Light steering, or a phone held a little off level, mustn't cancel a meeting or a trick.
- Don't pull the turtle towards an animal while the player is steering. If they let go beside a whale or whale shark, lead the turtle to a good view of its eye.
- Make it easy to look round at an animal that's close.
- Climbing for air always works at once.

## Messages

- Put a message where the player is already looking: near the turtle during a dive, or beside the buttons when they have a choice to make. On a large screen, the edges are easy to miss.
- Use a few short words that a young child understands. Add a word to an icon if its meaning isn't obvious.
- Leave a message up long enough to read while swimming fast.

## Keep what's approved

- Up dives and down rises, for keys, dragging and tilting. Never swap them.
- Only a great white, a tiger shark and purple jellyfish end a dive.
- Dragging and tilting both work without choosing one. Tilting can be turned off in Settings.
- Don't change approved sounds, animals or rides as a side effect of other work. The handover has the full list. If your task needs one changed, ask first.
- No fast flashing, and respect reduced motion.

## Asking the player to try something

- Give a short list, newest first. For each item, give the link, what to do once it opens, and one question to answer.
- Use a `?try=` link for a single feature. Say that it changes what appears, so it isn't a fair test of a normal dive. Give the plain link for judging pace or excitement.
- Check that the feature really appears from that link before you send it.
- Follow [Previews](../AGENTS.md#previews) for which address to use.
- Say what nobody has checked, such as how something sounds or how it runs on a real phone.

## Code and tests

- [Technical choices](PLAN.md#technical-choices) says which folder each script goes in.
- Add each new file that the game loads to `ASSETS` in `worker.js`, and each new `try` mode to `screen/try-menu.js`. Tests fail if one is missing.
- If several agents are working at once, only the coordinating session changes `worker.js`. The others list their new files in their report.
- While you work, run only the test files you need, such as `node turtle-tide/tests/run.mjs book main`. Once at the end, and again after a rebase, run it without names:

```sh
node turtle-tide/tests/run.mjs
```

- Without names it leaves out each test file that has already passed with exactly the same code, in any worktree. That counts as running all the tests, so don't use `--all` to be sure. Changing something that most of the game uses, such as `turtle/swim.js`, still takes about 3 minutes.
- Give a new test no more cases than it needs to catch the fault it's for. If it takes more than about 3 seconds by itself, use fewer.

- The tests don't load the files that draw, so also open the game after changing one. Check it upright and on its side, at 390 x 844 and 844 x 390.
- If you add something that's drawn, compare the frame time before and after.
- If the Browser pane is hidden, page scripts can time out. Keep each script under about 30 seconds.
- Any Chrome that a script starts needs `--use-mock-keychain` and a temporary `--user-data-dir`. Without the first, macOS keeps asking the player for a password.

## Finishing

- Commit checked work without asking, as one line with no body or trailers. Start it with `Phase <number>:` if it belongs to a phase. Aim for one commit per phase: while it's being built, amend that commit with each tweak. Add a second commit only when amending isn't worth the trouble, such as after the branch has been pushed for testing on a phone. A subagent leaves its changes for the coordinating session to commit.
- Never push to `main` or merge into it without the player's yes.
- Tick finished tasks in the phase file. Tick the phase in `PLAN.md` once its checks pass. These have been missed several times.
- Save the player's comments in the progress log before acting on them.
