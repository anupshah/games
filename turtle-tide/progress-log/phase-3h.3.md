# Phase 3h.3. A 3D map

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#a-3d-map-and-real-electricity-2026-12-23) · [The map so far](phase-3h.2.md) · [Progress log](#progress-log)

## Plan

**Goal** - Pausing shows a small 3D model of the sea the turtle is swimming in, so the map feels like part of the same world.

**Opus 5.6 · high** · Work solo. It comes after 3i.2, because both change `main.js`, and before 3i.3.

**What the player asked for** (2026-12-23) - The map from Phase 3h.2 is okay, but still looks a bit cartoonish. They wondered whether it should be 3D, and weren't sure how to improve it.

**Why it looks like a cartoon now** (the coordinator's view) - The reefs and pillars are flat pictures that float on a plain blue background. Nothing stands on the sea floor or has a shadow. The palm tree, beach and waves are drawn with outlines, unlike anything in the dive.

**Choices made by the coordinator** (the player can change them)

- **A model seen from above and behind** - Like looking down into a fish tank. The sea floor slopes from the beach to the deep, the places stand on it, and the light and haze match the dive.
- **Made from the game's own models** - The game's renderer draws it once when the player pauses, and again if the phone is turned. It doesn't need to move. If a slow, gentle movement looks much better and costs little, it can be added, but not with reduced motion.
- **The beach too** - The sand, water's edge and palm tree are 3D, with no outlines. The compass picture matches the new palm tree.
- **What stays** - "You are here", the turtle being easy to find, the way it faces, places the player can recognise, the words for a screen reader, and which places are shown.
- **Try it before finishing it** - Make a quick version first and compare it with the present map at 390 x 844 and 844 x 390. If it's harder to understand or too slow, keep the present map and make it less like a cartoon in other ways: a sea floor under the places, shadows, and a beach with no outlines.

**Not in this phase** - Turning, moving or zooming the map by hand, and animals on the map.

## Phase 3h.3 tasks

- [x] Make a quick version, and compare it with the present map at both phone sizes.
- [x] Build the sea floor, places, beach and turtle, with light, shadows and haze that match the dive.
- [x] Keep "You are here" clear and pointing to the turtle at every edge and beside other places. The tests try it all over the map. In the browser I only saw it in the dives listed below.
- [x] Check it at 390 x 844, 844 x 390, 320 x 568, 568 x 320 and 1440 x 900, with few places and with many.
- [x] Measure the first pause and later ones against Phase 3h.2, with the processor slowed down too. Check that the dive is as smooth afterwards.
- [x] Remove the old pictures and their code if nothing uses them, and update Phase 6's offline list.
- [ ] Player review.

**Pass when** the player says that the map looks like the sea they've been swimming in, and a child can still point to where they are.

## Choices made while building it

- **3D, not the fallback** - Side by side at both phone sizes, the 3D map looks much more like the dive, and it's as easy to read.
- **Places are still spread out as before** - `chart.js` lays the map out flat, and each place then goes on the sea floor wherever it will be seen at that spot. So the tilt can't push near places in front of far ones, and the distant ones are only a little smaller.
- **The turtle is always on top** - It swims near the top of the water, bigger than life, with a soft light round it and a beam the way it's facing.
- **The palm tree moves aside** - When the turtle is close to the beach, the tree is further along the sand.
- **It doesn't move** - A still picture costs nothing while the game is paused.
- **The picture is only kept while the game is paused** - It's drawn on the game's own canvas, copied to the page, and dropped when the player carries on.

## What I measured

All in Chrome on the Mac, at 390 x 844 with many places. Times are from pressing pause until the map is on screen, over two runs of four pauses each.

| | Phase 3h.2 | Now |
|---|---|---|
| First pause | 29 to 30 ms | 30 to 41 ms |
| Later pauses | 25 to 29 ms | 19 to 28 ms |
| First pause, processor 6 times slower | 62 to 90 ms | 87 to 129 ms |
| Later pauses, processor 6 times slower | 34 to 49 ms | 44 to 61 ms |

- **The odd slow one** - An earlier build had two pauses of 313 and 408 ms with the slower processor. I didn't find out why. It didn't happen in the eight slowed pauses above.
- **Loading** - The game takes roughly 0.1 seconds longer to load, because one map is drawn then to make the first pause quick. With the processor 4 times slower the times varied too much to give a figure.
- **After a pause** - The dive's picture is exactly the same before and after, also after turning the phone while paused and turning it back. Frames take as long as they did before the pause, and as long as in Phase 3h.2.
- **The dive itself** - Four of six still pictures match Phase 3h.2 exactly. In the other two, one dot is different by the smallest step there is.

## Checked

- Dives at all five sizes with three pauses each, turning the phone in the second, then carrying on, finishing and a replay with another pause. The map stayed on the screen and clear of the buttons, with no errors.
- If the phone takes the graphics away while paused, the map comes back.
- All 597 tests passed. After that I only took the mound of sand from under the map's palm tree and tidied `tank.js`, and ran the 154 tests that go with the map again.

**Not checked** - Safari, Firefox, any phone, a real screen reader, a child, and how much graphics memory it uses.

## Waiting for the player

Both addresses need the same Wi-Fi as the Mac, and only work while it's on.

1. **On the A16**, open `http://192.168.1.36:65115/turtle-tide.html?try=map` and press Play, then pause. Does it look like the sea you've been swimming in?
2. **Compare it with the old map** at `http://192.168.1.36:65100/turtle-tide.html?try=map`.
3. **With many places**, use `?try=places` at the end instead. Can you still find yourself at once?
4. **Is pausing quick?** Pause and carry on five times. The first may be a little slower than the rest.
5. **Turn the phone while paused**, then carry on. The map should fill its frame again, and the dive should be as smooth as before.
6. **Ask a child**, without helping: "Where are you? Which way are you going? Where's the beach?"

## For later phases

- **Phase 3h.4, the round compass** - The compass has its own small canvas, and `picture` in `tank.js` draws the palm tree on it once while the game loads. `palm.js` makes the tree. To draw it at another size, change the canvas's `width` and `height` in `turtle-tide.html`.
- **Phase 6, offline use** - The list has `tank.js` and `palm.js` now, and no picture. The note about `map.webp` in [Phase 3h.2](phase-3h.2.md) is out of date.
- **When the turtle, coral or pillars change** - The map follows by itself, because it's made from the same models. A new kind of place has to be added to `looks` in `tank.js`, or the first pause that shows it will be slower.
- **When the water's colours or the sun change** - The map has its own copy of the sun's direction in `tank.js`, and its water colours are in `immerse` in `water.js`.

## Progress log

- A quick 3D version is better than the present map at both phone sizes, so 3D it is. `tank.js` builds and draws it, `palm.js` is the palm tree, and `map.js` only lays it out and adds the words. The old pictures are deleted.
- The map is drawn once while the game loads, so the first pause is quick. Its picture is dropped when the player carries on, and it's drawn again if the graphics are lost while paused.
- Played at all five sizes, timed against the old map, and tested. It's ready for the player.
- **2026-12-24, turning the phone while paused** - The map was drawn before the game's own canvas had its new size, so it could be blurred or cut to the old one. The canvas is resized first now. A new test checks the order. Played with a pause at 390 x 844, a turn to 844 x 390 and a turn back: the map filled its frame, was as sharp as the screen allows each time, and the dive carried on.
