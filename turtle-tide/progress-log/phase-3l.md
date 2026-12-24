# Phase 3l. Things to find

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#whales-the-great-white-and-the-octopus-2026-12-23) · [Progress log](#progress-log)

## Plan

**Goal** - There's always something to look forward to in a dive, besides the next fish.

**Opus 5.6 · high** · Work solo. It comes after Phase 3k, because it uses the same animals, pictures and boxes.

**What the player asked for** (2026-12-23)

- **A more exciting game** - "more rainbow fish? More challenges? That needs thought". The coordinator proposed what's below, and the player said "Yes, build those after the what is this boxes".

**What the player asked for after trying the boxes on a phone** (2026-12-24)

- **A way to the book while playing** - "The answers in the pause screen are good but no-one knows they are there. Maybe opened box closed animated towards an icon on the game so people can tap on that - if empty it can explain. It could also mention gameplay in general".
- **Quick animals** - "Some animals like flying fish went past quickly but no box. A lingering What was that could help".

**What the player agreed to**

- **What's missing** - The races are the only build-up in a dive. Most of the best things in the sea, such as a whale or an octopus, are met by luck, and nothing marks having found them.
- **One small challenge at a time** - A picture and a few words, such as "Find the octopus", "Swim beside a whale" or "Follow the gold fish". They're chosen so they can be done from where the turtle is. There's no timer and no penalty, and a new one comes after a short rest. Finishing one gives fish and a small celebration.
- **An ocean book** - A page of animals and places that fills in as they're found, and is kept between dives. A shadow stands for one that hasn't been found yet. It opens the boxes from Phase 3k.
- **Big surprises, rarely** - A humpback leaping out of the water, or a pod of dolphins that races the turtle.
- **Rainbow fish** - A little more often at most, because they're special for being rare. Vary the races instead: through a wreck, alongside dolphins, or down into the deep.

**Not proposed** - Levels, lives, daily rewards or anything that punishes a child for stopping.

## Phase 3l tasks

- [x] Add the challenges, one at a time, and only ones that can be done from where the turtle is.
- [x] Test that a challenge never leads to danger, or away from air when it's low, and never hides a warning.
- [x] Add the ocean book, keep it between dives, and cope with storage that's missing or damaged.
- [x] Add the big surprises, and vary the races.
- [ ] Check that a player who ignores the challenges still has a good dive.
- [x] Add a book icon to the game screen. A panel that closes flies into it, and it opens the ocean book over a paused dive. An empty book explains itself, and it has a short "How to play" part.
- [x] Offer a "What was that?" box for animals that go past quickly, such as flying fish.
- [ ] Check it all without reading, with a screen reader and at both phone sizes.
- [ ] Player review.

## Progress log

**2026-12-24, the ocean book.** Done: the "Animals" button and list are now the ocean book, with a shadow and a clue for each of the animals and places not found yet. A link with `?try=` saves nothing. Next: the challenges.

**2026-12-24, the challenges.** Done: one small challenge at a time, in `challenges.js` with its card in `challenge-card.js`. `?try=challenge` shows them straight away. Next: the big surprises.

**2026-12-24, the big surprises and the races.** Done: a leaping humpback (`leap.js`), and races that go through a ship, down into the deep or beside dolphins (`routes.js`). `?try=leap`, `?try=wreckrace`, `?try=deeprace` and `?try=dolphinrace` show them. Next: the last checks, screenshots and notes.

**2026-12-24, the player's two requests.** Started: the book icon and the box for quick animals come before the last checks.

**2026-12-24, quick animals.** Done in `what.js` and tested with the real motion of flying fish, a leaping whale and dolphins that leave. Flying fish were in clear view for 3 to 4 seconds. No box came because a dive has none for its first 9 seconds, and there are 24 between them. Next: look at it in the browser, and build the book icon.

**2026-12-24, the book icon.** Done in `book-icon.js`, `what-panel.js` and `book.js`: the icon, the panel that flies into it, the words for an empty book and "How to play". Next: check it with the keyboard, tilting and reduced motion, then the last checks and notes for the whole phase.

**2026-12-24, everything is built and waiting for the player.** All 823 tests in 59 files pass. The two checks still open need a person: a real screen reader, and whether a dive still feels as good when every challenge is ignored.

### How it works

- **Ocean book** (`book.js`, `what-panel.js`) - 43 animals and places. The animals met are saved as before, and the places are the ones already on the map, so nothing new is saved. The facts about places come from Wikipedia and NOAA, and each address is beside its sentence in `book.js`.
- **Book icon** (`book-icon.js`) - 44 pixels. The top row has no room for it on an upright phone, so there it's under the pause button. It's in the row on a phone held sideways. It hides during the low oxygen warning. A new find bounces it, at most once every 6 seconds.
- **Challenges** (`challenges.js`, `challenge-card.js`) - The first comes after 45 seconds of a dive, and the next 55 to 85 seconds after one is done, or 90 to 130 after one is ignored. One goes away after 45 seconds. Doing one gives 3 fish. A saved dive doesn't remember a challenge.
- **Leaping whale** (`leap.js`) - The first is due 130 to 240 seconds into a dive, and the next 380 to 560 seconds later. The leap is longer and lower on a wide screen, or the top row would hide it. With reduced motion only its back comes up.
- **Races** (`routes.js`) - Rainbow fish come as often as before. In 4,000 random places, 73% of races were the usual kind, 13% had dolphins, 10% went down deep and 5% went through a ship. A ship race needs 52 seconds of oxygen, a deep one 62 and one with dolphins 44. A race takes 33. A shark only comes in the usual kind.
- **Dolphins in a race** - They come from behind on both sides. When the turtle turns towards one, it ducks underneath.
- **Quick animals** (`what.js`) - A quarter of a second in clear view is enough. The box can come up to 3.5 seconds later, says "What was that?" and stays for 5 seconds. It's used for flying fish, a whale that leapt, dolphins that are leaving, a startled octopus, a reef shark that's hurrying off and small silver fish that burst apart.

### What was measured

- A frame in a race took 11.8 ms before this phase and 12.0 ms after, at 390 x 844 on a computer. A dolphin race took 8.1 ms and a leap 7.5 ms. This was before the book icon was added.
- In 8 simulated dives of up to 4 minutes, there were 9 challenges.
- The loudest effect during a leap was 0.42 and the music 0.19, where 1 is the limit. Nobody has listened to it.

## Waiting for the player

Add each of these to the end of the game's address. None of them changes anything that's saved.

- [ ] `?try=flyingfish` - Press Swim and wait. A "What was that?" box should come after about 6 seconds. Tap it, then tap Keep swimming. Did you see the panel fly into the book? Is 5 seconds long enough to notice the box and tap it?
- [ ] Tap the book icon during a dive. Is it easy to find and to press? Open "How to play". Would a young child follow the pictures?
- [ ] `?try=book` - Tap a few shadows. Are the clues right for a young child: not too easy, and not too hard? Please read the words for the places too.
- [ ] `?try=challenge` - Can a child who can't read follow the picture and the arrow?
- [ ] `?try=leap` - Hold the phone upright, then sideways. Does the whale look heavy enough? Does the splash sound right?
- [ ] `?try=dolphinrace`, `?try=wreckrace` and `?try=deeprace` - The race starts by itself and steers itself until you touch it. Then try steering. Is the ship race too hard?
- [ ] Play an ordinary dive and ignore every challenge. Is it still as good as before?
- [ ] Turn on VoiceOver or TalkBack, and open the book from the icon.

**2026-12-24, checked by the coordinator.** All 823 tests pass. Played in the browser with no page errors: the flying fish box and panel, the book from its icon, the challenge card, the leap, and the ship and dolphin races. `?try=leap` now skips the beginner's guide too, because a tip there replaced "What was that?" after a second. In an ordinary dive a whale only leaps once the guide is done. The book was seen at 568 x 320, and nothing overlaps.

**2026-12-24, code review.** Read the book, its icon, the challenges, the leap, the race routes and the racing dolphins.

- **Fixed: the book in the first moments of a dive** - Opening it while the turtle was still going under stopped that dive. The turtle stayed at 0.4 m when the book closed. It now goes on down to 1.6 m as usual, checked in the browser.
- **Fixed: the book during a race's "3, 2, 1"** - "Swim!" got in the way of the numbers, and one number sounded twice. The numbers now carry on by themselves.
- **New tests** - Four deliberate breaks went unnoticed, so each has a test: the book closes when another page takes the dive, a pause ends a challenge, no dangerous animal starts during a leap, and racing dolphins go at once when the turtle needs air.
- **Tidied** - Took out a condition in `main.js` that was never used, and put a comment in `pod.js` back beside its own function.
