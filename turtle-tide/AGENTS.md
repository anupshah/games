# Turtle Tide

A 3D swimming game for children. You're a sea turtle: explore the reef, catch fish, come up for air, meet animals and ride fast currents.

"The player" is the repo's owner, who tests the game with children.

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
- Don't pull the turtle towards an animal while the player is steering. If they let go beside a whale that's crossing, lead the turtle to a good view of its eye.
- Make it easy to look round at an animal that's close.
- Climbing for air always works at once.
- The visits to a family of three humpbacks and to a whale shark are the only exceptions to these. The game steers the turtle to each of them, and the player's steering does nothing until the visit ends, even to climb. "Swim on" (or Enter) is on the screen the whole time and ends it at once. So do low oxygen and danger. No oxygen or energy is used up meanwhile, and nothing else starts. After "Swim on" or a whole visit, the same animals don't start another.

## Messages

- Put a message where the player is already looking: near the turtle during a dive, or beside the buttons when they have a choice to make. On a large screen, the edges are easy to miss.
- Use a few short words that a young child understands. Add a word to an icon if its meaning isn't obvious.
- Leave a message up long enough to read while swimming fast.

## Keep what's approved

- Up dives and down rises, for keys, dragging and tilting. Never swap them.
- Only a great white, a tiger shark and purple jellyfish end a dive.
- Dragging and tilting both work without choosing one. Tilting can be turned off in Settings.
- Don't change approved sounds, animals or rides as a side effect of other work. If your task needs one changed, ask first. The player has approved:
  - **The turtle and controls:** the friendly head, soft eyes and shell, the swimming strokes, how tilting steers (the values in `tilting`), and the tilt switch.
  - **Learning and words:** the welcome, the quick lesson, the first lesson's pictures and words, "You can swim with them!", "Swim up for air" and the low oxygen warning, the written "Watch out!" with no voice, the words about the animals, and "Show me" on a challenge.
  - **Animals:** how easy fish and the rainbow fish are to catch, the stingrays and sharks, the sea otter, the other turtles, the octopus, the moray eel, when the great white arrives and how it attacks, its body and its music, the humpbacks' looks and song, the leaping humpback's looks, and the whale shark's size, eyes, food and camera views.
  - **Sea and people:** the coral pillars, the reef's speed, the kelp forest and the map with it, the waves at their present strength, the fishing ship, its engine sound, its net and the white water round it, the zap, the people paddling and the children heard there.
  - **Sounds and music:** what was in the game on 2026-12-22, and how loud the danger music is.
  - **Rides:** the sound of the rings and what they give, the difficulty of training ride 1, training ride 3's drops, turns and difficulty, the storm ride, the race against your best run, the great current with its five rolls, and the second current.
  - **Night dives and the ocean book:** how night looks, and the book's pictures, which face the player. Nobody has said how the night sounds and music are to listen to.
- No fast flashing, and respect reduced motion.

## Asking the player to try something

- Give a short list, newest first. For each item, give the link, what to do once it opens, and one question to answer.
- Use a `?try=` link for a single feature. Say that it changes what appears, so it isn't a fair test of a normal dive. Give the plain link for judging pace or excitement.
- Check that the feature really appears from that link before you send it.
- Follow [Previews](../AGENTS.md#previews) for which address to use.
- Say what nobody has checked, such as how something sounds or how it runs on a real phone.

## Technical choices

Use Three.js 0.180.0 and WebGLRenderer. Both games share one copy, in `third-party/three-0.180.0/`. The main visual challenge is looking *up* through moving water. Use a custom [ShaderMaterial](https://threejs.org/docs/pages/ShaderMaterial.html) for the underside. The [r180 Water helper](https://github.com/mrdoob/three.js/blob/r180/examples/jsm/objects/Water.js) spends a render pass on planar reflection. The refined study refracts a procedural sky and uses a small reflection pass near the surface on high quality. Low quality keeps the sky, ripples and reflected water colours without that pass. Check the trade-off on a phone before investing in more effects.

- Use `turtle-tide.html` at the root and `turtle-tide/` for CSS, native JS modules and tests. Use a pinned import map, procedural geometry and Web Audio, with short edited recordings in `turtle-tide/sounds/`. Keep the site build-free. Leave Meadow Hop independent, apart from the shared copy of Three.js.
- Put each new script in the folder that suits it. `main.js`, `state.js` and `sculpt.js`, which every drawn thing is made with, stay at the top of `turtle-tide/`.
  - `turtle/` - the player's turtle: swimming, steering, oxygen, energy and catching fish
  - `sea/` - water, sand, reefs, kelp, wrecks and effects
  - `life/` - the animals, how they behave and how they're drawn
  - `people/` - divers, paddlers, the submarine, the fishing ship and litter
  - `rides/` - races, fast rides and the great current
  - `sound/` - sound effects and music. The recordings are in `sounds/`.
  - `screen/` - everything on top of the picture: the bars, messages, map, ocean book, "What is this?" and "Show me"
  - `dive/` - how a dive goes: the lesson, challenges, hints, whose turn is next, scores and saving
- Add each new file that the game loads to `ASSETS` in `worker.js`, so the game works offline. A test fails if one is missing.
- Add each new `try` mode to the list in `screen/try-menu.js`, which is the menu behind the **Try** button in the Settings panel on test addresses. A test fails if a mode is missing.
- Follow [Meadow Hop's state pattern](../meadow-hop/state.js). Let `main.js` coordinate the loop. Publish phase, score, displayed air, urgent cue, snag status, end reason, session seconds and audio preferences through a local `GameState`. Apply a whole update before notifying watchers. Bind the HUD once.
- Keep precise air, movement, collision and current timers in testable simulation modules. Advance in bounded fixed steps during play only. Reset elapsed time on resume. Keep mesh transforms and shader time out of reactive state.
- Mirror [session timing](../meadow-hop/session.js) with game-specific storage keys. Keep the 10-minute session across replay and same-tab reload, exclude paused time and enforce a 1-minute break. Store the best score, the ten best dives and sound preferences separately in localStorage.

## Code and tests

- Before writing something new, look for code or a pattern that already does it. Reuse or refactor where that makes the code simpler to follow and change.
- When what's on screen has to follow a value, use the reactive state in `state.js` where it suits, not code that updates each element by hand. Keep it plain JavaScript, with no third-party libraries. Values that change every frame, such as positions and shader time, stay out of it.
- Add tests alongside each change. Use browser checks for visuals, input and frame pacing.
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

- Commit checked work without asking, as one line with no body or trailers. Aim for one commit per piece of work: while it's being built, amend that commit with each tweak. Add a second commit only when amending isn't worth the trouble, such as after the branch has been pushed for testing on a phone. A subagent leaves its changes for the coordinating session to commit.
- Never push to `main` or merge into it without the player's yes.
