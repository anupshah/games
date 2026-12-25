# Phase 3h.2. A more detailed map

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#a-more-detailed-map-2026-12-23) · [The map so far](phase-3h.1.md#the-map) · [Progress log](#progress-log)

## Plan

**Goal** - The map on the pause screen looks like the same world as the game, and a child sees at once which picture is them.

**Opus 5.6 · medium** · Work solo. It comes after the second round of 3i.1 and its quick review, because they may change the same files.

**What the player asked for** (2026-12-23)

- **More detail on the map** - The pictures are too simple next to the detail in the game, so the map feels disconnected from it.
- **"You are here"** - A little speech bubble that points to the turtle.

**Choices made by the coordinator** (the player can change them)

- **Pictures that match the game** - Try making them from the game's own turtle, coral and pillars first, drawn once from a little above. If that's slow or unclear at this size, draw detailed pictures in the game's colours instead.
- **Places that look different from each other** - A reef's picture has the shape and main colours of that reef, so a child can recognise one they've visited. Pillars look like the rock with coral on it.
- **A richer sea and beach** - The sea goes from pale to deep blue with soft sand and light in the shallows. The beach has some texture. Keep it calm enough that the places and the turtle stand out.
- **The bubble** - It looks like the game's other speech bubbles and says "You are here". It always points to the turtle, stays inside the map, and moves to whichever side covers the fewest places.
- **The compass** - Its beach picture still matches the one on the map, and is still clear at its small size.
- **As big as the room allows** - The map still fits between the title and the buttons, with no scrolling and nothing overlapping.

**Not in this phase** - Moving or zooming the map, new kinds of place, and animals on the map.

## Phase 3h.2 tasks

- [x] Redraw the turtle, reefs, pillars, sea and beach to match the game.
- [x] Add the "You are here" bubble, and test it with the turtle at every edge and next to other places.
- [x] Check that it's still clear which way the turtle faces. It's clear to me in the pictures. Whether a child sees it is under "Waiting for the player".
- [x] Check the map at 390 x 844, 844 x 390, 320 x 568, 568 x 320 and 1440 x 900, with few places and with many.
- [x] Measure how long the map takes to appear after pressing Pause, and check that it doesn't slow down the dive. This is on a computer only, not a phone.
- [x] Check that the screen reader words still make sense. I read the words on the page, and haven't listened to a screen reader.
- [x] Player review.

**Pass when** - The player says the map looks as if it belongs to the game, and a child can point to where they are.

## Waiting for the player

The preview is http://192.168.1.36:65031/turtle-tide.html. Nothing you do at the two addresses with `?try=` is saved.

- [x] **Does the map look as if it belongs to the game?** Open http://192.168.1.36:65031/turtle-tide.html?try=map and press Swim. The dive starts far out with a few places found. Swim for a few seconds and press Pause.
- [x] **Can a child point to where they are?** On the same screen, ask "Where are you?" and then "Which way are you going?" Don't point at anything first.
- [x] **Is it still clear with lots of places?** Open http://192.168.1.36:65031/turtle-tide.html?try=places, press Swim, then Pause. This is as busy as the map gets.
- [x] **Do you recognise a place?** In an ordinary dive, swim up to a reef or some pillars and pause. Does the picture beside the turtle look like what you just saw?
- [x] **On the Samsung Galaxy A16** - Press Pause several times in one dive. Does the map appear at once, the first time too? Does the dive feel as smooth as before?
- [x] **Turn the phone round while paused.** The map should change shape to fit, with the bubble still pointing to the turtle.

## For later phases

- **Phase 6, offline use** - `turtle-tide/pictures/map.webp` has to be in the offline list in `worker.js`. The other two files in that folder make the picture and aren't part of the game.
- **When the turtle, coral or pillars change** - The map's pictures don't change by themselves. Serve the game, open `turtle-tide/pictures/`, press "Save map.webp" and put the file in that folder.

## Progress log

### 2026-12-23 · Built, waiting for the player

#### What's on the map

- **Pictures of the game's own models** - The turtle, the opening pillars, the pillars further out, the wide reefs and ten different deep reefs. They were drawn once and saved in one file of 170 KB, so the game does no extra 3D work.
- **A richer sea and beach** - The sea goes from pale to deep blue, with light on the sand in the shallows. The beach has grains, foam along the edge, and a palm with a trunk, coconuts and a starfish. The compass uses the same palm.
- **"You are here"** - A cream bubble like the game's others. It tries 24 directions and picks the one that covers the least of the turtle, the way ahead, the palm and the other places.
- **A bigger map where there's room** - It measures the space left between the title and the buttons and fills it, with more sea showing on a tall or wide screen. It does that again when the phone is turned.

#### Choices made

- **Fewer and larger corals than the real reefs** - At their real size they were specks. The colours and outlines are the game's.
- **One pair of pillars for each row** - A whole row was too small to make out.
- **The turtle is larger than the places and has a glow** - Without that it was hard to find among many reefs.
- **The place the turtle is at is moved beside it** - Otherwise the turtle hides it, and that's the place the player is most likely to look for.
- **Places are further apart than before** - So a crowded map leaves out more of the far ones. The nearest are always kept first.
- **On a phone held sideways, the map is narrower** - The old one went under the Music and Sound buttons.
- **On the smallest screens the bubble can cover part of a nearby place.** I saw this at 320 x 568 with the score and the "more fish" line both showing, when the map is only 222 x 114. There's no empty side for it there.

#### Tests

- **All 561 pass**, on the final build. Five are new. They cover the bubble at every edge and beside other places, the size of the map, a picture for every place, and turning the phone.
- **Ten dives in headless Chrome**, steered by a script, with three pauses in each. At every size there was one ordinary dive with 3 to 5 places found and one with 134. Nothing overlapped or went off the screen, the bubble stayed inside the map, and there were no errors in the page.
- **The busiest pause screen** - I made the score and "3 more fish for your 10th best dive!" show at every size by changing the page. Everything fitted.
- **Two first loads failed** when two new browsers opened the preview at the same moment. The small test server dropped some files. The old version loses files in the same way, and one browser at a time was fine. If the preview ever stays blank, reload it.

#### How long the map takes

From pressing Pause to the picture on the screen, in Chrome on a computer, with a window the size of a phone. These were measured on the build before the last one. Only the space around the map on a sideways phone has changed since.

| | Before | Now |
| --- | --- | --- |
| First pause | 32 to 40 ms | 48 to 80 ms |
| Later pauses | mostly 16 to 24 ms | mostly 16 to 24 ms, one of 48 |
| First pause, processor 6 times slower | 48 ms | 72 ms, or 88 with 134 places |
| Later pauses, processor 6 times slower | 16 to 32 ms | 16 to 48 ms |
| Average frame in a dive | 16.7 ms | 16.7 ms |

**One first pause took 776 ms, and I don't know why.** It didn't happen again in five more runs. That's why the A16 check asks about the first pause.

#### Not checked

- Any real phone, including the Galaxy A16. Slowing the processor doesn't slow the graphics, so it's only a rough guide.
- Safari and Firefox.
- A real screen reader. The words are the same as before, such as "Map. The shallows are 520 metres away, to your right. You've found 9 places." The bubble's words are inside the picture, so they shouldn't be read out as well.
- A child.

**Preview** - Port 65031, from `/tmp/turtle-tide-3h2-65031`, with these changes uncommitted on top of eadbea9. The Wi-Fi address was checked with curl only.

**Next** - 3i.2.
