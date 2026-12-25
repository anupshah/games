# Player review after Phase 3d

Received on 2026-12-22, after playing the Phase 3d build (`2a8e3bf`). The player's words are copied exactly, typos included. Check new phases against this text, not against a summary of it.

## The review

> Pearl:
>
> * Should be some text to explain its'a pearl (the glow around it is unclear, and pearl - while nice idea - doesn't usually just float (so maybe something other than pearl). But text should help with gameplay/onoarding - say things like Get it for a boost of fish and speed. When obtained, music should change (below) and on screen countdown should show so you know how long all that lasts
> * Go much faster - now its a game/race against time/urgency/fun - see how we did it in Meadow Hop
> * Music should be energetic - maybe new track - Blue Planet or some other famous documentary had drammatic music when huge pods of dolphins, killer whales, tuna, sharks all descended on huge tower of fish that banded together and they started to feast on it - that drammatic music is the kind of effect here maybe
>
>
> I happened to see a jelly fish - kinda cool (its tentacles could perhaps move more - and body - like doing breaststroke of the legs going up, and body doing similar motion like real jelly fish moving through the ocean? But there should be some warning or danger as you approach it (again, like onboarding) else not clear what to do - to try and eat (some turtles each some kinds of jelly fish) or avoid. Maybe tentacles could have shimmer of white light going down, and up them like electricity - different tentacles (not all) at different times or something?
>
> Looking back
>
> * pink blush could be smoother blended in
> * mouth open in gasping look, and
> * eyes in anguished fact
> * music could start to get off key also
> * I didn't see energy bar throbbing at orange and getting more at red
>
>
> Other
>
> * The game time remaining is smaller than other items in that row - all those items have a pill like shape so I assume a resuable pill or whatever you are calling it with reused CSS maintained just once for them all that will give them the same size?
> * I saw some stingray, they seem great
> * I think other creates need to be more frequent - vibrancy of life - schools of very colourful fish around the coral - lots, some scrambling at speed, like a real reef - maybe a reef shark also, but lots and lots of little fish variety - turtle cannot catch those (they speed away if you approach). Maybe one or two crabs also
> * Reefs - there aren't any real reefs like I was imagining - lots and lots of reefs perhaps along parts of the sand, or shallows - just so much colour and vibrancy and shimmer due to sunlight hitting it. There's lots of those pillars with bits of coral which are great, but a proper reef is needed now and again
>
>
> Catching fish is easier
>
> Shark - great
>
> * Similar point as with jelly fish - some warning (some turtles can bit back at sharks, for example)
> * Maybe approaching danger switches music - like the famous JAWS theme tune (though of course you can't use that exactly
>
>
> Arrow guide - I didn't see them that often - they probably need some text with it; it wasn't clear
>
> Your questions:
>
> * Top 10 is fine (once game is released, those older scores aren't relevant)
> * Air - 90 seems fine for now (make it easy to change in case we change our minds in future)
> * My reviews: all my above notes
> * New sounds are great for now
>
>
> Many of my suggestions need new plans - some may be tweaks to active phases. Plan as needed and work on them all (current context is 87% - so ensure this feedback isn't lost)

## What this settles

- The top 10 stays as it is.
- Air stays at 90 seconds, set by `capacity` in `air.js`. It must stay easy to change.
- The sounds and music in the 3d build are approved. New music is only for the boost, danger and tiredness.
- The stingrays, the shark, the coral pillars and the easier catching are approved.
- The energy bar should throb at amber and more strongly at red. This replaces the "no throbbing" choice in Phase 3a.
- The boost should be much faster. This replaces the 5 m/s limit in Phase 3d.
- The tired turtle should gasp with an open mouth. This replaces the "no panting" choice in Phase 3c.

## Asked before this review, not answered in it

The coordinator suggested four small changes. The review only touches the second.

1. Energy bar turns green at 35 instead of 40, because a dive starts at 40.
2. Arrow guide lasts for 20 fish instead of 10. The player says the arrow was rarely seen and needs text.
3. Swap the up and down keys, so they match the arrow on screen.
4. Tired look back starts at 33 energy instead of 25.

The coordinator is making the second change in Phase 3e, and also the first, because a throbbing amber bar would otherwise start a second into every dive. The player has since answered the third and fourth: the keys stay as they are, and the fourth is in Phase 3e.

## Said after the review (2026-12-22)

- The rainbow fish replaces the pearl: "Yes, rainbow fish".
- On dangerous animals during a race: "Occassional one is okay - adds to sense of adventure - but some kind of "Watch out" can be warranted".
- On a voice: "with more of the text things like watch out, steer left, etc etc - are those worth having that child diver's voice we have tried before - it may be too much (separate plan if we want it, anyway - plan itself could help decide if we want or not? Or we decide here first)".
- On the keys: "Current keys (up to dive down, and down key to surface upwards) actually feels natural to me." Don't suggest swapping them again.
- On the look back: "Tired turtle looking back sooner - yes please. Maybe more frequently also? In real game a child isn't going to do that too often, so frequency being bit more is probably not too annoying".

**The voice is decided after Phase 3g.** The player agreed to play it with words and music first, so no phase adds a voice yet. Ask again when 3g is ready to play. The case for a voice is that it helps children who can't read yet. The case against is that it could repeat too often, and it needs a real child's recording, because the one tried in Phase 2.1 is a Mac voice.

## Where each point is planned

| Point | Phase |
| --- | --- |
| Session time pill, energy bar throb, arrow text, tired face, off-key music, easy air setting | [3e](phase-3e.md) |
| The treat's text, countdown, speed and music | [3f](phase-3f.md) |
| Jellyfish movement and light, warnings, danger music | [3g](phase-3g.md) |
| Proper reefs with colour and shimmer | [3h](phase-3h.md) |
| Schools of colourful fish, crabs, perhaps a reef shark | [3i](phase-3i.md) |

## Rules for the run

- **Go-ahead** - On 2026-12-22 the player said "Yes, you can run as many of the phases as you can", and asked for "a clear list of things to play to comment on". Later the same day: "Build it all as much as you can before asking me to review". So carry straight on from one phase to the next, make sensible choices, and save questions for the end.
- One session at a time, in this checkout on `codex/turtle-tide`, in this order: 3f, 3e.1, 3f.1, 3f.2, 3g, 3g.1, 3h, a second version of the danger music (in the 3g.1 file), 3f.3 (drag and tilt together, and easier racing on a phone), 3g.2 (a code review), 3i, 3h.1, 3i.1, 3h.2 (a more detailed map), 3i.2, 3i.3, 3i.4 (big gentle animals), 3i.5 (a shipwreck and a submarine), 3j, 3k, 3l (things to find), 4a, 5, 5a, 5c (fishing nets and ships), 5d (fast courses), 4b, 5b. Stop before Phase 6, which prepares the game for release.
- For 3k, build everything except the real photographs. The player approves the list of pictures before any are downloaded.
- 4b is last, because it's planned for extra high effort and changes the approved swimming. If the coordinator can't start a session at that level, finish everything else first, then ask the player.
- **Code reviews** - The player asked for `/code-review` and `/simplify` along the way, acting on the main findings that make sense. [Phase 3g.2](phase-3g.2.md) is the first, and covers everything before it. Balance reuse against tying unrelated things together.
- **A quick review after each small group of phases** - Later on 2026-12-23 the player asked whether a review after every big phase used too many tokens, and suggested leaving it until after a cluster of phases. It did: the review of the compass, whales and sharks took more of the usage limit than building the detailed map. Two or three phases at a time also keeps each review small, because the first one had grown too large.
- **The groups** - 3h.2, 3i.2, 3h.3, 3h.4, 3h.5, the new jellyfish sound and 3i.3. Then 3i.4 and 3i.5. Then 3j, 3k and 3l. Then 4a, 4c and 5. Then 5a, 5c and 5d. Then 4b, before 5b moves the files. The coordinator still reads, tests and plays every phase before committing it.
  - The agent that runs it uses medium effort, not high, because the player wants reviews to use less of the limit.
  - It only looks at what changed since the last review: `/code-review medium` for bugs, then `/simplify` on the same changes.
  - It runs once the coordinator has checked and committed the group's last phase, and before the next group starts. Its fixes get their own commit.
  - Each finding goes in the file of the phase it's about, and the rules below about small parts and finished subagents apply.
  - Check the usage limit first. If too little is left, wait for the reset.
- **Reviews in small parts** - On 2026-12-23 the player asked for the code review to "work in small parts and save the findings after each one. Check that every subagent really finished, and rerun any that stopped at a limit. Don't treat an empty result as a pass." The steps are in [Phase 3g.2](phase-3g.2.md), and apply to the later reviews too.
- **Side by side when it's safe** - On 2026-12-23 the player asked not to waste a usage limit that's about to reset. So work that doesn't change the same files can run at the same time, in its own copy of the project or as research that only adds a new file. Phases that change the same code still go one at a time. Measure frame times again when nothing else is running.
- **If a session can't be started** - Also on 2026-12-23: "If the app won't let you start a session, use a subagent for that phase instead. Same brief, one at a time. If one is cut off by a limit, check what it finished and carry on from there. Don't wait for me."
- **Effort** - On 2026-12-23 the player asked that sessions don't use high effort when they don't need it. So the phone fixes, 3g.1, 3h.1, 3h.2 and 3j run at medium, and 5 runs on Sonnet 5.6 at medium. The rest stay at high. If a medium phase fails the coordinator's checks, the fix can use high. 4b still needs extra high, and waits until the player has tried 4a and raised the coordinator's own effort.
- The decision about a child diver's voice waits for the final report. Build nothing for it.
- For 5, use the penalties proposed in its plan and keep them easy to change.
- Keep one list of what to play, newest phase first. Give it to the player at the end, or whenever they ask.
- The phase sessions leave their changes uncommitted. The coordinator reads the diff, runs the tests, plays it, then makes one local commit per phase: one line, `Phase <number>: <summary>`, with no body and no trailer.
- **Pushing** - On 2026-12-23 the player said yes to pushing everything up to Phase 3f.2, and then each phase as it's committed. The first push is done. Only the coordinator pushes, only `codex/turtle-tide`, never by force, and only after checking that nothing private is in it. Phase sessions never push.
- Never merge, rebase, deploy, push to `main` or change `worker.js`. Never use git stash, reset, restore, checkout or clean.
- Leave `turtle-tide/listening` and `progress-log/phase-2.1-sounds` alone. Keep everything in `turtle-tide/sounds`, the low oxygen warning, the opening breath and dive, the water and Golden trail as they are.
- Don't download or install anything, or use the player's accounts.
- Each build gets a new folder in `/tmp` and a new port from 64520 up. Test on localhost, and check the Wi-Fi address with curl only. Leave other servers running.
- Tick only what was really checked. Anything that needs the player, a child, a phone or ears goes under Waiting for the player.

## New idea: learning about the animals, and coming back to a dive (2026-12-22)

Sent while Phase 3e was being checked. The player's words, copied exactly:

> Another idea:
>
> * Education
>    * When we show some animals we could have a pointer appear to it (like a line to a box - that line moves a bit like those futuristic HUDs, with the animal). The box is something like - What is this? A quick explainer with a link to learn more that links to Wikipedia (warns it opens in new tab and game will pause for you to come back
>    * Maybe the panel opens further before linking for more - so panel slides open, shows image(s) of creature (from Wikimedia commons and other free to use sources?) with super simple summary for children
>    * This could apply to those dangers in later phases (what you call litter) - those explanations could explain more about the dangers
> * When game is paused, I presume all state is in local storage to resume even the next day or similar - or is that hard to do (I can imagine game state is easy to save, but not sure how you get back to the scene you were at, unless there's a trick there that can be used)

## Review of Phase 3e (2026-12-22)

After playing the 3e build. The player's words, copied exactly. The first line of each is what they were replying to.

> **The arrow with its words. It turns into a small gold fish when you're lined up.**
>
> This is better - the arrows could throb a lot more - its too subtle to notice
>
> **The tired turtle. Avoid the fish and it soon looks back, gasping. The energy bar throbs at amber, then more strongly at red.**
>
> Energy bar throbbing is a bit too subtle to notice
>
> The gasping looks is better - bottom jaw closed and open, don't look realistic at all though - even though this is stylised, should look closer to real - I don't know if mouth needs to be more like a beak? This impacts how it may look at the start of the game, unsure. Research if you need, for inspiration. Use separate session on High, if needed
>
> Maybe during red and looking back, once or maybe on second time, also a speech panel saying find more fish for more energy?
>
> Looking sometimes around via left, or via right, is a good touch to keep
>
> **The off-key music. Avoid the fish for a few seconds, then catch one to bring it back in tune.**
>
> This is good - it could go even more off key - slightly exaggerated so clear something is not right. Getting first fish after that could include some kind of sparkle type of sound?

These points are planned in [Phase 3e.1](phase-3e.1.md).

## Review of Phase 3f (2026-12-22)

After playing the 3f build on a computer, not yet on a phone. The player's words, copied exactly:

> **The race (Phase 3f).**
>
> General: very cool
>
> Specifics:
> * The box with the words explaining what to do is great, but on large desktop at least is quite far away from the turtle so I miss it, given the speed at which things happen. I wonder if it should be quite close above the turtle's head ? I don't know what other games do in this situation: can it be just above turtle's head and then zoom up to where it sits now when it starts so it gets out of the way?
>
> It says to follow the rainbow fish, but actually you have to navigate yourself and you autoatically follow - so should it say to find the big schools of fish for more points?
>
> Music - good: but could be even more drammatic - strings (slightly more base perhaps, maybe some deep drums
>
> Could be even faster (tiny bit)
>
> How long did it last? could be a bit longer
>
> **A race with a shark.**
>
> This seemed fine. The shark itself could be a great white, or tiger shark - something distinctive - or both - allows for later phase to have some interesting specific insights maybe.
>
> That JAWS like theme when nearby would be very good to have. As JAWS is 50 years old, its theme tune may not be copyright any more but public domain - various samples and similarities exist e.g. in the common Shark Do Do Do Do children's nursery song, so we should be able to make something similarly sinister. Separate session could research that. That could then be used near jelly fish also
>
> The warning - it is far on the screen compared to turtle position - per my earlier comment most of these instructions could be useful nearer the turtle's head, initially at least
>
> Music is good; per above, more drama/suspense/mystery when approaching danger, and more energetic and orchestral or something when in speed mode. I have not tried any of these on phone. I will do that next. (Context limit approaching)

Later answers to the plan (2026-12-22), copied exactly:

> > stay for about a second
>
> That could be too short for kids - iirc, 1 second per 3 words is recommended formula. So depends on what words are put into this - this suggests reusable component, btw
>
> > Speed and length: the race lasts 20 seconds now. I'll start with about 26 seconds and a speed 10% faster, then adjust from there.
>
> 20 seconds too short - 30 was what we did in Meadow Hop, so start with that. 26 is ... random ... from kids' point of view (whole rounded number makes more sense for these things)
>
> > Music: more strings, more bass and deep drums, with new music for the extra seconds
>
> Yes, another example is Pirates of the Caribbean - there punchy tune is another source of inspiration
>
> > The Jaws music is still in copyright. [...] Sharks get the full theme and jellyfish an eerie version. In a race, the danger theme joins the race music instead of stopping it.
>
> Sounds good - see also my earlier comment for Pirates of the Carribean that has a punchy drammatic tune also
>
> > For the phone, the same race link works if it's on your Wi-Fi.
>
> Checking now - high end phone. I will have to try mid/low end Samsung Galaxy A16 later tomorrow I think

The words near the turtle, and the race's music, speed and length, are planned in [Phase 3f.1](phase-3f.1.md). The sharks are in [Phase 3g](phase-3g.md), and the danger music is in [Phase 3g.1](phase-3g.1.md). Phone comments are still to come.

## Review of Phase 3f on a phone (2026-12-22)

On the player's own high-end phone. A mid-range Samsung Galaxy A16 is still to be tried. The player's words, copied exactly:

> Mobile was great. Few things:
>
> * Steering bit hard - perhaps need orientation detection for steering (gyroscope thing)
> * Going down should be like keyboard I think - tilt away goes down; tilt towards you goes up
> * I couldn't see shark, but I saw two divers during high speed - that was great!
>
> Other
>
> * More frequent divers around reefs and pillars
> * More frequent sharks and other dangers - the ecosystem should look more alive, in effect. Did we talk about whales in the distant too? Those can have their whale sounds of course (is it humpbacks that have the iconic sounds, so a school of those). And dolphins - a fun pod - could even swim with them for a bit - bumping into whales and dolphins and humans do not lose you your turn like jellyfish and shark

Asked whether dragging up should dive too, like the keyboard:

> I think that should reverse also - so it is all consistent (up goes down, down goes up! Yeah, sounds odd, but flight controls work like this, as I think could submarines - it seems common enough in many games like this)

Steering is planned in [Phase 3f.2](phase-3f.2.md). Whales and dolphins stop ending a dive in [Phase 3g](phase-3g.md). The humpbacks, the pod, and more divers and sharks are in [Phase 3i.1](phase-3i.1.md).

## The beak, and friendly divers (2026-12-22)

After seeing Phase 3e.1. The player's words, copied exactly:

> Beak is awesome
>
> Diver idea: more interaction: they look at turtle, and try to pet maybe gently on the head - smile (if possible to even see it). Turtle responds to the pet with gentle head turn towards the petting diver as if to say they like it. Divers try to swim alongside turtle for a bit - they can't keep up, turtle waves goodbye with a flipper. Not too short that it is all over without child being able to enjoy that moment though. Diver's bubbles should show more - maybe with that crackly sounds we had earlier for the child's voice (but without words)? I shared some links earlier that had scuba diver breathing sounds

The coordinator pointed out that real divers are asked not to touch turtles, and suggested that the diver holds out a hand for the turtle to nuzzle. The answer:

> Yes, I did think about not touching. Your suggestion is good. Could even ask turtle (user) do you want to touch? And even humorously say "Human's are weird - want to touch?" or ominously "Are these friendly humans? Go closer if you think so" (and they will be) - maybe litter ones will include human walking in the shallows, littering and those will come with warnings. That will be interesting. Wading, walking, comes with childrens and adults muffled noises and sounds while underwater ...

The divers are planned in [Phase 3i.2](phase-3i.2.md), and the people in the shallows in [Phase 5a](phase-5a.md).

## Dolphins, and finding the shallows (2026-12-22)

After meeting the dolphins in one of the builds. The player's words, copied exactly:

> I saw dolphins in one of the session already. That was great. But pod has many more than just two - and turtle was too easily able to swim past them. Those guys are fast - there should be excited echo-location/clicking sounds as we near them. We should perhaps approach from the side (else we'd never catch up with them) and then turn to swim along side, or they choose to turn and swim with the turtle for a bit - some bob their heads/body excitedly for a bit before they all swim off - maybe or a bit of fun one or two somehow wave (and turtle waves back). As realistic swimming motions and sounds as possible (that site I showed earlier will likely have dolphin sounds). This is worth a separate session also
>
> One other idea: some kind of map or orientation or at least where the shallows are, as not sure how to get back to them (and a turtle has a sense of where they are even in the deep blue!)

The dolphins are planned in [Phase 3i.3](phase-3i.3.md), and the map in [Phase 3h.1](phase-3h.1.md).

## The race music, and thriving reefs (2026-12-22)

Sent after Phase 3f.1 was ready to play. The player's words, copied exactly:

> Drammatic music is decent for now. I saw a school of fish too which was nice to see - there should be LOTS of those near most of the reefs, to show a thriving ecosystem (our reefs at the moment are not bleached like so many around the world are at the moment - that's another thing we can add into our education phase later, btw)

Then, about when the coral box appears:

> Yes, makes sense. It could be that occassionally you see bleached coral where the what's this shows up? Else a what's this for every reef is quite busy

So the race music is good enough for now, and needs no more work unless the player asks. The schools are in [Phase 3i](phase-3i.md), and coral bleaching is in [Phase 3k](phase-3k.md).

## Trying tilt over https (2026-12-22)

The player opened Phase 3f.2 on a phone, and tilting didn't work because the link wasn't https. Their words, copied exactly:

> Tilt - yes, not https - can you use https (i usually prefer that) - does the python server support that? even if it comes with warning that I have to say to continue

So previews for the player use https from now on. The coordinator makes these links. Phase sessions still test on localhost.

After trying the https link:

> Tilt still not working (landscape or portait) - and interestingly trying that natural phone screen saver starts to appear - page needs to prevent that if that is allowed. Unsure why tilt not allowed - because untrusted cert?

So the screen should stay on for a whole dive, however the player steers. Both are listed in [Phase 3f.2](phase-3f.2.md).

After running the check page both ways up:

> My phone has auto rotate on so if I rotate too much then orientation changes. Real users will have this also

Once they tapped the tilt button in the pause screen:

> Yes, tilt works now. I had missed that button. So with that, then those other UX things are needed - prevent auto rotation (if that is possible), prevent screen timeout (until paused) if that is possible on devices that have rotation/tilt steering going on etc

Asked whether tilting was too quick, too slow or about right:

> Tilt speed felt about right. it was enjoyable for the short time I tried it

So keep the values in `tilting` in `steering.js` as they are.

## Whales and the great white (2026-12-23)

The player's words, copied exactly:

> Sorry, one other - Whales, depending which ones, will be enourmous, often bulging. So look for realism - humpbacks and others often have barnacles - details matter. Great White is quite bulky etc

Both are in [Phase 3i.1](phase-3i.1.md).

## The phone fixes and danger warnings (2026-12-23)

After trying the build on port 64665. The player was asked:

1. Is the choice next to Swim easy to spot?
2. Turn the phone on its side during a dive. Does it swim straight again within about a second?
3. Swim for a minute using Drag. Does the screen stay on?
4. Do you notice a shark or jellyfish in time to get away?

Their words, copied exactly:

> 1. Saw the choice. Tick confused me. Didn't know it was selection one or three other. Expected both to work, and they did. Would prefer that way so we can keep the pill look and icons but just say or
> 2. Yes
> 3. Yes
> 4. Yes
>
> Side note, on phone I found it harder to swim into the schools of fish during speed up. Not sure if something changed or because screen is smaller.

The first and the last are [Phase 3f.3](phase-3f.3.md).

## The danger music (2026-12-23)

After trying the build on port 64690. The player was asked whether the shark's theme is tense and punchy or too frightening for a young child, whether they can tell that it's getting closer, whether the jellyfish is eerie and easy to tell from the shark, and whether they can hear the shark join a race. Their words, copied exactly:

> Not frightening enough! The shark one, where tone gets higher, don't do that. Leave it two toned - a key followed by off key, slowly rising in a pair, very very similar to jaws but not a copy of it
>
> Jellyfish. Glassy doesn't work. Doesn't imply danger. Either do something electric sounding, or use same as for sharks
>
> Race seemed good (barring improvements I just suggested)

The second version is planned in [Phase 3g.1](phase-3g.1.md#second-version).

## Little fish that swim along (2026-12-23)

The player's words, copied exactly:

> Another idea. Occasionally have some fish join the turtle and swim away. Their bodies have very fast swim motions as they are small as they wriggle rapidly side to side. More small schools in from of turtle that wriggle rapidly like this as they momentarily swim in same direction but then disperse as turtle approaches closely because they can't keep up.

This is in [Phase 3i](phase-3i.md).

## The reef (2026-12-23)

The player's words, copied exactly, after four questions about the reef (does it look real, can you find it, is the deep reef a nice surprise, does it stay smooth on a phone):

> Looks great
>
> Missing lots of life there, shall colourful fish going about their lives, or is that separate plan

It's a separate plan, [Phase 3i](phase-3i.md). Because the player missed the fish straight away, the coordinator moved 3i ahead of 3h.1 (finding the way). The reef stayed smooth on the player's own phone, a high-end one.

### A mid-range phone (2026-12-23)

The player tried commit `5cc77bb` (the reef, the second danger music, and Drag or Tilt) on a Samsung Galaxy A16 4G:

> midrange phone works very well. No lags noticed.

They didn't say which parts they played. That phone is on another Wi-Fi network, so it used a link that loads a pushed commit from GitHub: `https://rawcdn.githack.com/anupshah/games/<full commit>/turtle-tide.html`. `?try=reef` and the other endings go after it. It works on any network over https, but only for what's been pushed. After each push, give the player this link as well as the Wi-Fi one.

## The low oxygen warning on a keyboard (2026-12-23)

The code review found that the warning says "↑ Swim up for air" on a keyboard, where the ↑ key dives. The player's answer:

> Yes, remove the arrow and add "Press ↓"

Then, a few minutes later:

> Will that press down for air to drain up look confusing? Should we just leave it as swim up without the press key?

So the keyboard warning is only words, "Swim up for air" and then "Go up now!", with no arrow and no key. If a child is seen pressing the wrong key, "Press ↓" could show only then.

Done the same day, in `hud.js`. Dragging and tilting have their own words and pictures, and stay as they were. Tilting still shows an arrow up above "Tilt towards you".

## Gold fish after the first channel (2026-12-23)

The code review found that there are no loose fish straight ahead for about 220 m after the first channel of rock. The coordinator asked whether the player would like some fish there now. The player's answer:

> Yes

This is in [Phase 3i](phase-3i.md).

## The reef shark (2026-12-23)

Phase 3i left out a harmless reef shark, because a shark has always meant danger in this game. The player disagreed:

> Yes to reef shark. Not all are dangerous so warning is only over big ones like great white, tiger/bull sharks (if they are even in the game. Ok if not).

The game has a great white and a tiger shark, and both keep their warning. It has no bull shark. [Phase 3i.1](phase-3i.1.md) adds the reef shark, because it already works on the other sharks.

In the same message, about the quick reviews: "If review takes lots of context each time ensure it uses medium effort instead of high". They already ran at medium, and that's now in the rules above.

## A more detailed map (2026-12-23)

The player tried the map from Phase 3h.1:

> Map idea is nice - when paused, looking at full map, can it be made a bit more detailed - the icons in the map are a bit too simplistic compared to the details in the game, so creates a bit of a disconnect. A little "You are here" could be nice too - like a speech bubble pointing to the turtle

This is [Phase 3h.2](phase-3h.2.md). It comes after the second round of 3i.1 and its quick review, and before 3i.2. The player hasn't said yet whether the map can replace the two goals on the pause screen.

## Whales, the great white and the octopus (2026-12-23)

The player tried commit `da824e0`, the first build of Phase 3i.1:

> I used Whale up close link but instead (as in a pleasant surprise) I saw lots of great white which is great - their mouths should be open showing rows of teeth - their mouths were closed which is not realistic. Bulk was better though.
>
> Great white danger music - good - should start a bit slower (closer to the way JAWS does) and then build up.
>
> Whale up close - they weren't very close, mostly light silhouttes - and they suddenly vanished, not even fade away. I can't tell if they were far away (must have been because of their expected size, but they swim slowly so turtle should be able to catch up an maybe come close to the face - then you can the details. Just part of the barnacled face and mouth would show, but of course if you swim from behind to the side to do that then you see the other details - worth researching properly what a humpback looks like.
>
> I saw a large octopus on top of a reef which was cool, but it just shrunk in size while still - I presume to hide, but it had no octopus movement like you should expect.

The player confirmed that this was the whale link (`?try=whale`). A simulation of 24 dives for each way of swimming explains it. A turtle that swims straight out meets the detailed whale every time. One that keeps turning rarely gets within 33 m of it, and mostly sees the far-off animals, which that link doesn't limit: about as many great whites and tiger sharks together as whales. Those are pale and can't be reached. The only shark that link can bring close is one that crosses a race.

The fixes are in [Phase 3i.1](phase-3i.1.md#second-round-after-the-players-comments).

Later the same day, after swimming straight out on the same link:

> Whale up close I now see
>
> I notice on different links sometimes distant silhouette group of humpback whales would just vanish which is odd.
>
> THe reef shark looked too tiny unless I am getting confused with nursing shark - larger ones that are around reefs that looks scary at first site (mouth open with rows of teeth, just larger than human) but are actually not?
>
> Other ideas:
>
> * When doing submarine, also do shipwrecks
> * Giant whaleshark
> * How do we make game more exciting - more rainbow fish? More challenges? That needs thought

- **The whales that vanish** - The cause is known, and it's in the second round of [Phase 3i.1](phase-3i.1.md#second-round-after-the-players-comments).
- **The bigger shark** - The description fits the sand tiger shark, which is called the grey nurse shark in Australia and the ragged-tooth shark in South Africa. It's in [Phase 3i.4](phase-3i.4.md) with the whale shark. The blacktip reef shark is the right size for its kind, so it stays as it is.
- **Submarine and shipwrecks** - No submarine was in the plan before this. Both are in [Phase 3i.5](phase-3i.5.md).
- **More exciting** - The coordinator's proposal is in [Phase 3l](phase-3l.md). The player has agreed to it.

## Nets, ships and fast courses (2026-12-23)

About the far-off whales:

> Its also bigger/similar size to the one you get close to, so proportions are wrong. If they are in the distance then they should be smaller, but also appear in the distance, not in front of the humpback that you can get close to!

About a small yellow research submarine with lights and a friendly pilot:

> Yes, I had mentioned it a long time ago - but exactly that - yellow research one with lights and pilot! Maybe couple of research robot arms out front (bent rather than extended)

About the challenges, the ocean book, different races and rare surprises in [Phase 3l](phase-3l.md):

> Yes, build those after the what is this boxes
>
> Other dangers could be fishing nets that you have to avoid - large fishing ships putting in huge nets (a real risk for turtles) and maybe propeller/hull of ships to avoid also. But some of these could be particular obstacle courses - high speed, currents, challenges, more points or fish, faster music etc. This keeps older kids/young teenagers engaged.

The nets and ships are in [Phase 5c](phase-5c.md), and the courses in [Phase 5d](phase-5d.md).

## A 3D map and real electricity (2026-12-23)

After trying the map from Phase 3h.2 and the jellyfish music:

> Map is okay - still looks a bit cartoonish - should it be in 3d somehow. Not really sure how to improve it.
>
> Jellyfish music is just the shark one electrified a bit. The electricity could be made to sound more electric, static, cackles, buzzing etc. Perhaps it is separate background sound to the shark like sound, so not an electrical tune, but just sounding more like real electricity

- **The map** - It becomes a small 3D model of the sea in [Phase 3h.3](phase-3h.3.md).
- **The jellyfish** - The electricity becomes a sound of its own, in the [third version of Phase 3g.1](phase-3g.1.md#third-version-the-jellyfish).

## A kelp forest (2026-12-23)

> Idea for another phase: kelp forest that sways with the currents etc

This is [Phase 4c](phase-4c.md), straight after the waves in 4a. The currents in 4b bend it more.

## A round compass (2026-12-23)

> While swimming around the location at the bottom isn't quite working. It is still not clear the orientation. A compass would be better rather than a straight line; but I am not sure if N, S, E, W is useful - perhaps the starting point is what the compass points to and rotates to as you turn??? It is also hard to tell if you have turned all the way round or half way round or what. Maybe compass will help with that?

This is [Phase 3h.4](phase-3h.4.md), straight after the 3D map.

## Face to face with a humpback (2026-12-23)

> Yes, diver adjustments seem good.
>
> Another tweak: when swimming up to the humpback, when nearer its head, perhaps for a few seconds can swim at the same speed so a chance to look at it - maybe it's mouth opens slightly (important to get mouth shape correct - compare to photos on the web of how it should look). Maybe eye can wink or head can turn toward turtle slightly on approach. Else it is over too quick.

This is [Phase 3i.6](phase-3i.6.md). A different LLM may build it in its own copy while the other phases go on.

## Distance on the map, and choosing where to go (2026-12-23)

> The map is better - seems very close to shore, everything. Maybe I didn't go far enough out - would it have made the shore line thinner if that had happened, and each reef/wall I passed even smaller, to get a sense of that distance.
>
> Idea for future phase: also show on map where some things like wrecks, whales, etc are - could be far too busy though. Maybe instead an interactive things like where do you want to go - you choose, and it charts a course, and asks if you would like to go there; when in the game, the compass is replaced by some kind of navigation aide (or map stays to help). There's much more to this and may not be worth doing at the moment.

The first is [Phase 3h.5](phase-3h.5.md), straight after the round compass. The second is an idea for later, written up as [Phase 3m](phase-3m.md) and not scheduled.

## The break, and the tired turtle asking for fish (2026-12-23)

> One to also queue - after resuming from the 10 minute break, it looks like you restart. However, that may have been as I was starting from a game with a specific querystring to test a specific feature. I also noticed when tired the turtle does turn to me, but it doesn't do it another time and with no speech to ask for more fish. Again that may have been a feature test I was running and not the full game maybe.

Neither is caused by the test links.

- **The break** - The game starts a new dive after it, in the full game too. The dive is finished and scored when the ten minutes are up. Carrying on in the same dive needs the saved dive from [Phase 3j](phase-3j.md), so it's a task there.
- **The words** - The turtle only says them in the first three dives on each browser, once a dive, on its second look back with energy below 25. After that it never says them again.
- **The second look** - It should look back about every 15 seconds while its energy is below 33, but not during a climb, near an animal, or just after a fish. Follow-up tasks are in [Phase 3c](phase-3c.md).

## More kinds of fish (2026-12-23)

> More ideas: puffer fish, sun fish, many other fish

The sunfish is as big as the grey nurse shark or bigger, so it's in [Phase 3i.4](phase-3i.4.md). The pufferfish and the others are [Phase 3i.7](phase-3i.7.md).

## A wall of jellyfish, and the dolphins (2026-12-23)

> Another idea: wall of jelly fish - some danger some that this type of turtle eats (so needs a text thing to explain that, and to swim with care!)
>
> Dolphins are awesome

The jellyfish are [Phase 3i.8](phase-3i.8.md). The dolphins are [Phase 3i.3](phase-3i.3.md).

> These various fish including those 15 can also have What's this

This is about the small reef fish as well as the new ones. It's in [Phase 3k](phase-3k.md).

## Learning to play (2026-12-23)

> Another idea: game onboarding - more guidance on navigation (up/down confusion - terminology can be to pull back to go up, and go forward to dive down, or something like that). The possibilities on normal game onboarding (naturally as part of the game maybe) needs exploring

This is [Phase 3n](phase-3n.md).

## Finding the humpback's face, and saying goodbye (2026-12-23)

> Approaching humpback, have text to say go close to see what happens, to guide user there. Before swimming away whale and turtle should wave goodbye to each other

This is a second part of [Phase 3i.6](phase-3i.6.md#second-part-words-and-a-wave).

## The loading screen, help and settings (2026-12-24)

> When game is loading background is white for a long time. [...] Maybe prioritise rendering the blue sea so it's not white for long time?
>
> Seahorse I saw once. Maybe render it sideways [...]
>
> Didn't see Moray eel. Maybe that's fine for now (phone only)

> Loading phrase could have styled progress bar with it (animating, ideally using that progress bar element in html5)

> Side note, loading button: not really a button to be clicked... Screen might be opportunity to explain game in few words also

> On sharks and jellyfish, yes maybe if it fits into challenges bit with race to also watch out for danger (maybe not explain all as we will add more things later like boat propeller, litter etc)

These are done, in [Phase 3i.7](phase-3i.7.md).

> This can be further improved in future phase. Capture things like help screens, via pause and via future settings dialog (cog icon on top area while playing)

This is [Phase 3o](phase-3o.md), an idea for later.

## Coming back to a dive and "What is this?" (2026-12-24)

> Like the fish that the turtle can eat where they get drawn in at close proximity we should do same with the edible jellyfish so it's easier to catch them

This is done, in [Phase 3i.8](phase-3i.8.md).

> This is ok but on the phone the text is at the top but gaze is at the bottom on the buttons. I didn't even see it and only thought to look because we are talking about it

This was about "This dive with 12 fish will end." It's done, in [Phase 3j](phase-3j.md). The same goes for every later screen: a question about a button goes beside it.

> Can say What's happened, in this case. Should mention globally warming and climate change also.

> Kids are learning about this. Some children will be young teen-agers. Can even say humans have caused it but we are suffering. People can help line - is good but the type of pollution is important here. Burning/using less fossil fuels (we will have other pollution later like litter)

These are about the white coral, and are done with the player's own words, in [Phase 3k](phase-3k.md). The player is still looking through the proposed photographs.

> The answers in the pause screen are good but no-one knows they are there. Maybe opened box closed animated towards an icon on the game so people can tap on that - if empty it can explain. It could also mention gameplay in general

> Some animals like flying fish went past quickly but no box. A lingering What was that could help

These two are part of [Phase 3l](phase-3l.md).

## Litter and learning to play (2026-12-24)

> Picture for learning. It may vanish too soon though, currently. Litter should be more frequent when amongst the paddlers. The cup looked very big. The handles of the carrier bags didn't look right but not sure how

The litter is done, in [Phase 5](phase-5.md) and [Phase 5a](phase-5a.md). The picture is now in a new player's first dive, and stays for longer, in [Phase 3n](phase-3n.md).

## Ships and people above the water (2026-12-24)

> (About the ship's engine) I couldn't hear it at all, if it was there

> Can hear it now. One thing, the part of the ship above the surface, there's not hint of it. I would imagine you see a view of it, somewhat distorted, but clearly make out rest of the ship. Can't see (similar may apply to people on the beach)

The engine is done, in [Phase 5c](phase-5c.md). The rest is [Phase 5e](phase-5e.md).

## Fast courses, nets and new ideas (2026-12-24)

> The courses - they are okay - the course 1 and 2 are a bit too simple - you basically swim straight. Course 3 is reasonable. I'd expect that to be course 1 or 2 (kids are not so young they cannot do these. But you could have course 2 as course 1, and then a new hard course that involves far more turning left/up/down and right up/down. Perhaps some dangers too

> Nets look too perfect. Should look like real twisted rope, some texture. Should perhaps wave/undulate a bit in the water, also. Maybe some frayed bits here and there also.

> Once completed, maybe a Want to try again? Or Tap/click to try again, or just Try again in case it was a bit tough or over too soon

> There are some jet looking things to the side in the water but they don't really move or swirl. There should be some swirl maybe large vortex like around the whole thing

> Other ideas: Joining more turtles in a swim, waving to each, like with dolphins before going off separate ways

> Like in Finding Nemo when nemo joins that huge current that waves are in, we should have similar effects - how the current sways you round and round, you can join the current or exit. Exiting splashes out and you swim as normal. Joining either from the start, or from the side - from the side means with a splash and you are taken by those currents. This could be part of the tide phase, or its own phase, not sure

> (On touching a jellyfish in the hard course) Only lose fish - maybe turtle can be a bit electrified - a bit of buzzing/lightening coursing around its body or something to show it is zapped (that should really happen when you touch it any time, even in normal swim)

The first four and the zap are [Phase 5f](phase-5f.md). The big current is [Phase 5g](phase-5g.md), and the other turtles are [Phase 5h](phase-5h.md).

> Try again: use highest score. Make that clear.

Only the best try of each ride counts in a dive. It's the first task of [Phase 5g](phase-5g.md).

## The waves can't be seen (2026-12-24)

About `?try=waves` from [Phase 4a](phase-4a.md): "I didn't see anything different and swam around for quite a few minutes".

The waves were running at full strength there, with no errors, in a check on the computer. They move the water about 40 cm each way every 7 seconds, at about 0.2 m a second, and the turtle swims at 3.4 or more, so its own movement hides them.

They were asked about making the waves twice as strong: "Yes, let's try twice as strong". That's done, and its details are in Phase 4a.

After trying them: "Feels better". Keep them at this strength. They don't use reduced motion.

## The great current should be a roller coaster (2026-12-24)

> It's too relaxed. It should be like a roller coaster. Maybe the same day pace and music like chasing the rainbow fish. I said that going in and out of the current should be like a splash through it. The current itself doesn't move or swirl. It looked static

The results go in [Phase 5g](phase-5g.md). The water turned once in 29 seconds, and not at all with reduced motion.

## Paddlers, other turtles, nets and fast ride 3 (2026-12-24)

> People paddling is great
>
> Fast ride 3 is good but doesn't have much in way of deeper dives and sharper turns. Each ring you go through should have large sparkly sound also
>
> Other turtles is great
>
> Fishing nets are good. Should be like that in the fast rides also

- **Approved, so keep them as they are:** the people paddling, the other turtles, and the fishing ship's net.
- **To do:** the changes to the fast rides are listed in [Phase 5f](phase-5f.md#the-players-changes-to-make-next).

## The roller coaster looks good (2026-12-24)

> Looks good. Could be tossed upside down a little bit more maybe. I saw one movement like that which was great

The details are in [Phase 5g](phase-5g.md).

## Fifteen minutes of play, and too much caution (2026-12-25)

> I played that one for 15 minutes
> - never saw a great white
> - never saw the fast rides (with the rings)
> - swimming with whales if you steer even slightly you don't get to go next to them and interact, I think it should automatically do that even if you are steering (as no-one will know to stop strong to see what happens). Same for alongside any other creature in the same way (can't remember if you can with anyone else)
> - didn't see many other game features

> No need for caution of first game. Children need the game to be exciting. Too gentle and they'll get bored. Gentleness and excitement in good combination and quickly succession is useful I think.

The five upside-down rolls are good. This was played with `?try=current`, which starts beside the current, where other things wait.

To do, before the other changes to the fast rides:

- [ ] Meeting a whale, a whale shark or any other animal alongside goes on while the player steers. Only a hard turn away or a real climb ends it (`face.js`, `whale-shark.js`).
- [ ] A great white and a fast ride come early in every dive, the first one too, with no gentler rules for a first dive.
- [ ] Shorten the quiet waits between events, and look at which of the rules that make one thing wait for another are really needed.
- [ ] No rainbow fish, challenge or fast ride ring starts while the turtle is close to an animal or interacting with one. The player saw this happen a couple of times: "be mindful to avoid rainbow and other challenges if close to or interacting with animals". They can follow soon after the meeting ends. Find out how it happened, because some rules for this already exist.
