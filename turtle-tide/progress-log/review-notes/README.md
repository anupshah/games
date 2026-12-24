# Review notes

A second reviewer reads one file at a time and leaves one note for each here. The coordinator checks each finding before anything is fixed.

## For the reviewer

You're looking for real bugs in Turtle Tide, a children's browser game. The player is a turtle that must reach the surface to breathe. Work from the root of the repository.

**Only read the game.** Write nothing except notes in this folder. Don't run the game or its tests, and don't use git for anything except `git show`. Someone else is changing the files at the same time, so always read the fixed version below and not the files on the disk.

Take the first file in the list that has no note yet, and repeat until the list is finished or you reach your limit.

1. Create its note, named after the file: `litter.js` gets `litter.js.md`. Start it with these two lines:
   - `Status: started`
   - `Version: 5f784ea`
2. Read the file with `git show 5f784ea:turtle-tide/litter.js`. Open another file only if you can't judge a bug without it.
3. Add each finding to the note as soon as you're sure of it, so nothing is lost if you're cut off.
4. Change the first line to `Status: finished`. If there were no bugs, say what you checked in a line or two.

**Look for**

- Ways the turtle could get stuck, be kept from air, or be caught or hurt without fair warning. Try a player who holds one direction the whole time, and one who does nothing.
- Something that never ends, or goes wrong after a pause, a replay or a dive that's saved and carried on later.
- Sums that go wrong at the edges: dividing by zero, a missing value, or a value that's never reset.
- Lists that grow all through a dive.

**For each finding** give how serious it is, the line, what the player does, what goes wrong, a suggested fix, and whether the game itself can reach it or only a test can. At most five for each file, most serious first. Leave out style and matters of taste. The controls are meant to be that way round: up dives and down rises.

**The list, most useful first**

1. `litter.js`
2. `saved-dive.js`
3. `air.js`
4. `lesson.js`
5. `jelly-wall.js`
6. `encounters.js`
7. `session.js`
8. `steering.js`
9. `pod.js`
10. `paddlers.js`
11. `race.js`
12. `swim.js`

`trawler.js` is done, and `rides.js` is about to change, so skip both.

## For the coordinator

- Read every note at each review. Skip a file whose note says `Status: finished`, apart from what has changed since its version. One that says `started` was cut off, so use what's there and read the rest of the file.
- Check each finding against the code before fixing it. Then add a line to the end of its note that starts with `Checked:` and says what was fixed, or why it wasn't.
