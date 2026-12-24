# Review notes

A second reviewer reads one file at a time and leaves one note for each here. The coordinator checks each finding before anything is fixed.

## For the reviewer

You're looking for real bugs in Turtle Tide, a children's browser game. The player is a turtle that must reach the surface to breathe. Work from the root of the repository.

**Only read the game.** Write nothing except notes in this folder. Don't run the game or its tests, and don't use git for anything except `git show`. Someone else is changing the files at the same time, so always read the fixed version below and not the files on the disk.

Take the first file in the list that has no note yet, and repeat until the list is finished or you reach your limit. Leave the notes that are already there as they are.

1. Create its note, named after the file: `sharks.js` gets `sharks.js.md`. Start it with these two lines:
   - `Status: started`
   - `Version: 5972f6e`
2. Read the file with `git show 5972f6e:turtle-tide/sharks.js`. Open another file only if you can't judge a bug without it.
3. Add each finding to the note as soon as you're sure of it, so nothing is lost if you're cut off.
4. Change the first line to `Status: finished`. If there were no bugs, say what you checked in a line or two.

**Look for**

- Ways the turtle could get stuck, be kept from air, or be caught or hurt without fair warning. Try a player who holds one direction the whole time, and one who does nothing.
- Something that never ends, or goes wrong after a pause, a replay or a dive that's saved and carried on later.
- Sums that go wrong at the edges: dividing by zero, a missing value, or a value that's never reset.
- Lists that grow all through a dive.

**For each finding** give how serious it is, the line, what the player does, what goes wrong, a suggested fix, and whether the game itself can reach it or only a test can. At most five for each file, most serious first. Leave out style and matters of taste. The controls are meant to be that way round: up dives and down rises.

**The list, most useful first**

1. `sharks.js`
2. `catching.js`
3. `guide.js`
4. `visitor.js`
5. `harmless.js`
6. `divers.js`
7. `kelp.js`
8. `leap.js`
9. `challenges.js`
10. `preferences.js`
11. `surge.js`
12. `hints.js`
13. `energy.js`
14. `effort.js`
15. `nudge.js`
16. `curious-fish.js`
17. `flying-fish.js`
18. `wrecks.js`
19. `octopus.js`
20. `homeward.js`

`trawler.js` is done. `rides.js`, `ride-bodies.js`, `streaks.js` and `trawler-bodies.js` are about to change, so skip those.

## For the coordinator

- Read every note at each review. Skip a file whose note says `Status: finished`, apart from what has changed since its version. One that says `started` was cut off, so use what's there and read the rest of the file.
- Check each finding against the code before fixing it. Then add a line to the end of its note that starts with `Checked:` and says what was fixed, or why it wasn't.
