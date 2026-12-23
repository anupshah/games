# Phase 3i.6. Face to face with a humpback

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#face-to-face-with-a-humpback-2026-12-23) · [How the whales were made](phase-3i.1.md) · [Progress log](#progress-log)

## Plan

**Goal** - When the turtle reaches a humpback's head, there's time for a good look, and the whale notices the turtle.

This can be built by a different LLM while other phases are being built, in its own copy of the project. See "Working beside other sessions" below.

**What the player asked for** (2026-12-23)

- Near the head, swim at the same speed as the whale for a few seconds, for "a chance to look at it". "Else it is over too quick".
- "maybe it's mouth opens slightly (important to get mouth shape correct - compare to photos on the web of how it should look)".
- "Maybe eye can wink or head can turn toward turtle slightly on approach".

**Why it's over so quickly** - The whales in the family swim at 1.5 m/s (`horizon.speed.humpbacks` in `faraway.js`), and the slowest turtle swims at 3.4 m/s.

**Choices made by the coordinator** (the player can change them)

- **Swimming together** - Near the head of a grown whale in the family, and going roughly the same way, the turtle eases to the whale's speed for about 6 to 8 seconds, then eases back. `Meeting.pace` and `slowing` in `meeting.js` already do this for the divers, so follow the same idea.
- **The player is always in charge** - It only changes the speed, never the steering. Turning away or climbing for air ends it at once. It doesn't start with low oxygen, near a danger, in a race or while meeting the divers. It doesn't start again until the turtle has been well away from the head.
- **Noticing the turtle** - As the turtle comes near, the whale's head turns towards it a little and its eye closes and opens slowly, once or twice. Then the mouth opens slightly and closes again. These happen one after another, so each can be seen, and all of it is slow, like an animal that size.
- **The mouth** - A humpback has no teeth. Baleen plates hang from the upper jaw, and the lower jaw is wide and bowed, with the throat grooves under it. Compare photographs from the side, front and below. Check how a mouth that's only slightly open looks, because most open-mouth pictures show a whale lunging for food with its throat stretched, which is not what we want here. Check how far a humpback can really turn its head too.
- **Keep what the player likes** - The whale's shape, skin, barnacles, song, size and place in the family stay the same. With its mouth closed and head straight, it looks just as it does now.
- **Reduced motion** - The turtle still slows down, and the whale's movements are smaller.

**Not in this phase** - The lone whale that crosses in front of the turtle, new sounds, words on the screen and a "What is this?" box.

## Working beside other sessions

- Work in a separate git worktree on a new branch, made from `codex/turtle-tide`. Never edit files in the main checkout, because other sessions are changing it.
- **Files to change** - `humpback.js`, `creatures.js`, `faraway.js`, their tests, this file, and new files if needed. Put the timing and speed in a new file with its own tests.
- **`main.js`** - Only the few lines that connect it. Another session is changing other parts of it. The speed is set where `visit.pace(...)` is used.
- **Leave alone** - `water.js`, `reef.js`, `coral-bank.js`, `hud.js`, `map.js`, `style.css`, `turtle-tide.html`, `danger-music.js`, `electricity.js`, `compass.js`, `encounters.js`, `companions.js`, `worker.js`, `PLAN.md`, `turtle-tide/listening` and every sound. If one of them has to change, say why and stop there.

## Phase 3i.6 tasks

- [ ] Compare the mouth, eye and head turn with photographs, and note the links and what they show. Don't save any photographs.
- [ ] Slow the turtle near the head, and test every way it can start, end and be stopped.
- [ ] Add the head turn, the eye and the mouth, with the inside of the mouth and the baleen.
- [ ] Look at it from the side, front, above and below, closed and open. Check that the skin doesn't tear or crease, and that barnacles and throat grooves move with the jaw.
- [ ] Play it from `?try=humpbacks` at 390 x 844 and 844 x 390, coming from behind and from each side.
- [ ] Check that the turtle can always reach air, and is still pushed gently aside when it touches the whale.
- [ ] Compare frame times beside all three whales with the build before.
- [ ] Player review.

**Pass when** the player gets a good look at the whale's face, and feels that it looked back.

## Waiting for the player

Fill this in at the end, with exact addresses and steps to try.

## Progress log

No progress recorded yet.
