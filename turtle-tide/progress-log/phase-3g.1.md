# Phase 3g.1. Danger music

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#review-of-phase-3f-2026-12-22) · [Progress log](#progress-log)

## Plan

**Goal** - The music tells the player that something dangerous is near, and how near.

**Opus 5.6 · medium** · Work solo.

**What the player asked for** (2026-12-22)

- **A sinister theme** - Something with the feel of the famous shark film theme when a shark is nearby. Research how that kind of music works.
- **Other animals** - It could play near jellyfish too.
- **Drama, suspense and mystery** as danger approaches.
- **Punchy and dramatic** - The player named the tune from Pirates of the Caribbean as more inspiration.

**Choices made by the coordinator** (the player can change them)

- **An original theme** - The film came out in 1975 and its score is still in copyright, so its notes and rhythm can't be copied. The same goes for borrowing from a recording of the nursery song. What can be used is the general technique: low strings, a short repeated figure, and a pace that quickens as the animal gets closer. The Pirates of the Caribbean score is in copyright too. Record how the new theme differs from both.
- **It follows distance** - It starts as a faint pulse when the animal is first noticed, grows as it approaches, and clears once it has passed. It uses the warnings from Phase 3g.
- **A version for each kind** - Sharks get the full theme. Jellyfish get a thinner, eerie one. Whales and dolphins don't end a dive after Phase 3g, so they get none. A gentle touch of wonder as they appear is enough.
- **In a race** - Danger joins the race music instead of stopping it.
- **Not too frightening** - Tense, but suitable for a young child. Music off, Sound off and low oxygen all work as they do now.

## Phase 3g.1 tasks

- [x] Research how suspense music builds tension, and record what was learnt, with sources.
- [x] Write the danger theme and its versions, and compare it with the film theme to make sure that it's different.
  - Compared with written descriptions of the film themes, not by listening to them.
- [x] Join it to Golden trail, the race music, tired music and low oxygen without clicks or sudden jumps. (Measured only. Nobody has listened to it.)
- [x] Make a simple page where the player can hear each version from far to near.
- [x] Player review of the first version. It isn't frightening enough, and the glassy jellyfish doesn't suggest danger. The race works.

## Second version

The player's words are in [the review](review-after-3d.md#the-danger-music-2026-12-23). They win over the plan above where the two differ. **Opus 5.6 · medium** · Work solo, after Phase 3h.

- **The shark is two low notes** - One note, then another just above it that sounds off key against it, again and again. The pair stays low. It gets louder, faster and heavier as the shark comes closer, but it never climbs into higher notes. So the four-note figure, the horn call and the high trembling strings all go. Weight can come from more low strings, the low octave, a rougher edge and the drums.
- **"Slowly rising in a pair"** - The coordinator took this as the second note of each pair rising from the first, while the whole thing builds up slowly. It could also mean that the pair creeps upwards. Put a version on the listening page in which the pair moves up by no more than two semitones in all from far to near, so that the player can compare. The game uses the one that stays put.
- **Frightening** - Clearly more than the first version. Use near silence between the first pairs, then less and less space. Still no shrieks or sudden loud bangs.
- **Close to Jaws in feel, but not a copy** - Two neighbouring low notes that alternate and speed up are an old technique, used long before the film. The film's own notes, rhythm, accents, orchestral chords and melody aren't free to use. So choose a different pair of notes, an uneven rhythm of your own and a different build, and record in words how each one differs. Replace the test that forbids neighbouring notes with one for the new rules.
- **The jellyfish is electric** - Take out the glass. Use the same low pair as the shark, so it says danger, but played by an electric buzz, with crackles and small zaps that come more often as it gets closer. Someone should be able to tell which animal it is with their eyes shut.
- **In a race** - It works, so keep how it joins. Give it the new pair, on the race's beat and in tune with its chords where it can be, without the higher notes.
- **Unchanged** - Low oxygen and a breath still come first. The first sounds can still be told from the low oxygen heartbeat, now that they're low and in pairs. Golden trail and the race music keep every note.

### Second version tasks

- [ ] Write the shark's two-note theme, and the electric one for the jellyfish.
- [ ] Give the race the new pair.
- [ ] Update the listening page, with the version whose pair creeps upwards to compare.
- [ ] Check levels, clicks, clipping, low oxygen, a breath, pause and replay again, and that the low notes can be heard on a small phone speaker.
- [ ] Player review of the second version.

**Pass when** a player with their eyes on the fish can tell from the music that something dangerous is getting closer.

## Waiting for the player

Nobody has heard this music, including Claude. It was only measured.

The links use https, so tilting works on a phone too. The browser warns about the certificate, as before.

**The listening page** - https://192.168.1.36:64690/turtle-tide/themes/danger.html

1. Play **Shark** and drag the slider slowly from far to near. Does it sound like something is coming? Is it tense and punchy, or too frightening for a young child?
2. Press **Swim past**. Does it clear away naturally once the shark has gone?
3. Do the same with **Jellyfish**. Is it eerie, and easy to tell from the shark?
4. Do the same with **Shark in a race**. Can you hear the shark join in, and is the race still exciting?
5. Press **Very near**, then **Run low on oxygen**. Is the warning clear from the first heartbeat?
6. Tick **Tired turtle**, then play the shark. Does it sound right with the off-key tune?
7. Try it with headphones, then on a phone's own speaker. Can you hear the first faint pulse on the phone?

**In the game** - The shark or jellyfish comes about 25 to 35 seconds after **Swim**.

- [Great white](https://192.168.1.36:64690/turtle-tide.html?try=white&guide=1)
- [Jellyfish](https://192.168.1.36:64690/turtle-tide.html?try=jellyfish&guide=1)
- [A race with a shark](https://192.168.1.36:64690/turtle-tide.html?rainbow=shark&guide=1)

8. Ask someone to keep their eyes on the fish. Can they tell from the music alone that something dangerous is getting closer?
9. Do the whales and dolphins need any music, or are their own calls enough?

## Changing it

These are all at the top of `danger-music.js`.

| Name | Now | What it changes |
| --- | --- | --- |
| `loud` | .85 | How loud all the danger music is |
| `levels` | | How loud each part is |
| `steps` | Shark .3 to .15 s, jellyfish .42 to .2 s | How long one step lasts, from far to near |
| `parts` | | How near the danger is when each part starts, and when it's at its full level |
| `under` | Shark .12, jellyfish .4, race .68 | How much of the other music is left. `by` is how near the danger is by then |
| `shark`, `jellyfish`, `race` | | The notes, the rhythms and the drums |

When it starts and how quickly it rises come from `warning` in `danger.js`.

## Progress log

### 2026-12-23 · Before starting · How suspense music works

- **Speed and loudness** - [No Film School](https://nofilmschool.com/suspense-music) lists raising the tempo, because a scared heart beats faster, and getting gradually louder.
- **A sound that gets louder draws attention** - In [a 2019 study](https://pmc.ncbi.nlm.nih.gov/articles/PMC6345893/), sounds that rose in volume, as if they were approaching, held people's attention for longer than steady or fading ones. The people tested were adults as far as I know, so it doesn't show how a child feels.
- **Low notes, and quickening** - [The University of Sydney](https://www.sydney.edu.au/news-opinion/news/2025/06/20/jaws-at-50-how-two-notes-terrified-the-world.html) says the Jaws theme uses very low instruments that get faster and louder, so the shark is there before it's seen. It says that speeding up a repeated pair of notes is an old technique, used by Dvořák in 1893.
- **Not knowing what comes next** - [The Conversation](https://theconversation.com/45-years-on-the-jaws-theme-manipulates-our-emotions-to-inspire-terror-136462) says the theme sounds incomplete and is neither major nor minor, so the listener waits for something.
- **Eerie glass** - [Wikipedia on the glass harmonica](https://en.wikipedia.org/wiki/Glass_harmonica) says its sound is disorienting partly because it's hard to tell where notes at that pitch come from.
- **The nursery song isn't a way round the copyright** - The New York Times, quoted by [Wikipedia](https://en.wikipedia.org/wiki/Baby_Shark), reports that the song itself is believed to be in the public domain. The recordings are separate, so nothing was taken from it.
- **Adding parts as things change** - A search summary of articles by Berklee and Game Developer calls this the most common way for game music to follow play. I didn't read the articles themselves.

### 2026-12-23 · Built

**The shark's theme** starts as a faint, uneven pulse on low strings. A figure of four notes grows out of it, then drums, then a two-note horn call, then trembling violins. By the time the shark arrives it's twice as fast. Golden trail drops to about an eighth of its level underneath.

**The jellyfish's theme** is a few high, glassy notes that waver, with tiny prickles like the light on its tentacles. It has no bass and no drums, and more of Golden trail stays.

**In a race** the shark's low strings, drums and horn play on the race's own beat and chords. The race can't speed up, so they play more notes instead. The race music drops to about two thirds, and none of its notes change.

**How it differs from Jaws** - I worked from descriptions and didn't listen to either score or look at it.

- The film theme is known for two neighbouring notes that alternate evenly. This figure uses four notes, none of them neighbours, and a test checks that it never steps between two neighbouring notes.
- The rhythm is uneven, with seven steps to a bar and gaps between the notes.
- What they share is general technique: low strings, repetition, and getting faster and louder.

**How it differs from Pirates of the Caribbean** - The film's theme is a fast, galloping tune in groups of three, in D minor. This has no tune, sevens instead of threes, and a scale that isn't D minor. Only the idea of punchy low strings and drums is shared.

**Choices made**

- **It has its own tempo outside a race**, so it can speed up smoothly. Golden trail fades most of the way down as this grows, so two tempos are only heard together for about the first three seconds.
- **Golden trail carries on quietly** instead of stopping, so it comes back in the right place.
- **The first pulse is bowed, not drummed**, so it isn't mistaken for the low oxygen heartbeat.
- **It stops for low oxygen and for a breath**, and fades back in over about half a second if the danger is still near.
- **A shark is never higher than the C above middle C**, and there are no shrieks or sudden loud notes, for young children.
- **It avoids B and C sharp**, like the rest of the music, because golden fish ring on C.
- **Whales and dolphins have no new music.** The whale already sings and the dolphins already chatter as they appear, which seemed enough wonder.
- **The listening page is with the tunes page**, in `themes/`. Each links to the other, and the game loads neither.

**Checked**

- **Tests** - All 432 pass, 11 of them new. The three test files for the music and settings each passed 10 times in a row. One helper in `settings.test.mjs` changed, because the tune now goes through one more volume control.
- **Without a danger** nothing has changed. Golden trail, the race and low oxygen match the last commit to within .0000001.
- **Low oxygen** - With a shark or jellyfish very near, the music is the same as without one within half a second of the warning starting. With all the game's sounds on, there was no difference from a second in, which was as early as that render was compared.
- **Joins** - The sharpest jump between two samples was .061 or less, and the race music alone has .067. That covers a shark and a jellyfish coming and going, tiredness, a race starting or ending with a shark near, low oxygen, a breath and a pause. A pause is silent within half a second.
- **Clipping** - None. The loudest with everything on is .84 of full level, at the end of the low oxygen warning, which is the same as before.
- **Phones** - Fewer than 160 oscillators play at once in a race with a shark very near, and fewer than 90 outside one. No phone was tried.

| How near | Shark alone | Shark with Golden trail | Jellyfish alone | Jellyfish with Golden trail | Race with a shark |
| --- | --- | --- | --- | --- | --- |
| None | 0 | .039 | 0 | .039 | .059 |
| .15 | .010 | .034 | .011 | .036 | .057 |
| .3 | .018 | .025 | .022 | .032 | .052 |
| .5 | .027 | .028 | .028 | .033 | .058 |
| .7 | .037 | .037 | .033 | .037 | .064 |
| .95 | .045 | .045 | .038 | .041 | .068 |

These are average levels. The danger always grows, but the total dips a little on the way in, because Golden trail fades before the danger is at its loudest.

| Loudest peak, with all the game's sounds | Without | Danger very near |
| --- | --- | --- |
| Catching groups of fish | .51 | .52 shark, .53 jellyfish |
| A race with fish and mouthfuls | .51 | .61 |

**Played in the browser**, in real time on localhost, by a script with a meter on the sound: a shark that touched the turtle, a replay straight afterwards, a race with a shark, and a jellyfish with low oxygen and a breath while it was near. There were no page errors, and the end screen was silent. The listening page was tried at 375 x 812, with all three versions and Swim past. Tired turtle, Catch a fish and Run low on oxygen were tried at the desktop size.

**Not checked** - How any of it sounds. Whether it's right for a young child. A phone, its speaker and its frame times. Safari and Firefox.

**For Phase 6** - The new file to cache is `danger-music.js`. The pages in `themes/` aren't part of the game.

**Preview** - Port 64676, from `/tmp/turtle-3g1-64676`, with these changes uncommitted on top of 09b009d. The Wi-Fi address was checked with curl only.

### 2026-12-23 · Coordinator's check

All 432 tests pass. In real time in the browser, with a meter on the music: a shark and a jellyfish that touched the turtle, a shark very near as oxygen ran low (the danger music was silent within a second, and the breath completed), and a race that passed a shark at full speed without the music stopping. There were no page errors. Nobody has listened to it yet.
