# Phase 5. Make litter a recoverable emergency

[Overview and handoff](../PLAN.md) · [Progress log](#progress-log)

## Plan

**Collaboration** — Work solo by default. If bag animation needs substantial work, Astra can build the procedural litter models and snag animation against agreed attachment points while Sol handles escape rules and tests.

**GPT-6.2 Sol · medium** · [Back to checklist](../PLAN.md#phase-checklist)

**Penalties to playtest** - The first plan took 2 seconds for a cup or shoe and 3 for a pen, from 30 seconds of air. A breath now lasts 90 seconds, so those would hardly be noticed. These are proposals, not decisions:
- **Cup or shoe** - 6 seconds.
- **Pen** - 9 seconds.
- **Bag** - Air still drains at double speed. That takes longer to matter with 90 seconds, so check that the bag still feels worth escaping without being frightening.
- **Low air** - A penalty of 6 or 9 seconds during the 10 second warning could end the dive at once, or leave less than the 3.64 seconds needed to climb from 30 m. Try leaving at least 6 seconds after any penalty, and taking nothing below that.

If the player chooses 180 seconds of air, change these to match.

**Explain the danger** - The player would like each kind of litter to have a "What is this?" box, as the animals have in [Phase 3k](phase-3k.md), which explains why it's dangerous.

**People come next** - [Phase 5a](phase-5a.md) adds people in the shallows who drop litter. Leave one way to add a piece of litter at a chosen place, which it can use.

**Copy only the text in the box below.** The session will read and update the Phase 5 tasks in this file.

```text
Read the Plan section of turtle-tide/progress-log/phase-5.md and the
shared overview and handoff in turtle-tide/PLAN.md. Append dated results under
Progress log in this phase file; read historical entries only when needed.

Implement only Phase 5 of Turtle Tide on codex/turtle-tide. Read AGENTS.md and
turtle-tide/progress-log/phase-5.md, including its tasks and acceptance checks. Inspect
the current code and complete the full Phase 5 checklist and acceptance checks.

Add the recoverable litter encounters, including small air penalties and the bag
emergency. Keep the escape simple and accessible. Trial the pen only if it reads clearly
at phone size. Record the decision.

Work solo unless the bag animation warrants separate work. After defining attachment
points, you may delegate procedural litter models and snag animation to one GPT-6.3
Astra child agent. Keep escape rules, HUD, simulation and tests with the lead.

Use the Phase 1.3 motion table for the snagged flipper and recovery. Verify
simultaneous contacts, one penalty per item even after turning back, a clear
ascent on any heading, pause during a snag, release, depletion and replay.

Run relevant tests and preview in portrait and short landscape. Report untested devices
or checks.

In turtle-tide/progress-log/phase-5.md, tick each verified item under “Phase 5 tasks” below this
prompt. Tick item 5 in the “Phase checklist” in turtle-tide/PLAN.md only when all Phase 5 tasks
and the “Pass when” checks pass. Leave unverified items unchecked. Append a dated
Phase 5 entry to turtle-tide/progress-log/phase-5.md with results, open checks and the next step, even
if the phase is incomplete. Revise the plan and affected prompts as you learn.

Commit only the phase changes locally following the phase commit convention in turtle-tide/PLAN.md. Share
the preview, test results and remaining issues. Stop before the next phase. Leave worker
versioning, merge, push and deployment for later.
```

## Phase 5 tasks

- [x] Give cups and shoes distinct, dull silhouettes. Charge air once on contact (try 6 seconds), then tumble the item away. Trial a striped pen with a clear cap as a choking hazard only if recognisable at phone size. Have the turtle spit it out with a brief cough and a larger penalty (try 9 seconds). Omit it if it looks like a fish or a speck.
- [ ] Limit the snagged flipper’s sweep slightly. Keep the animation calm and upward control intact. Blend back into the current swimming rhythm on release, including when surfacing mid-stroke.
- [x] Give a translucent bag obvious handles and a crumpled outline distinct from a jellyfish. On contact, snag a flipper, double air drain and show a steady red border, bag icon and “Swim up to get free!” Keep steering responsive. At the surface the bag slips off and breathing resumes. No rapid tapping or flashing.
- [x] Allow only one penalty per object. Avoid overlapping emergencies. Suppress new hazards and wakes during escape and reserve a clear ascent when placing bags. Introduce the first bag with ample air. Only zero air or a dangerous animal ends a run.

**Pass when** children can tell what to avoid without relying on colour, escape with a single sustained gesture and understand why air changed. Check that the affected flipper returns smoothly to its normal sweep. Test simultaneous contacts, pause during a snag, release, depletion and replay.

## Progress log

Later dated entries supersede earlier status. Keep the current tasks above and the overview checklist up to date.

### 2026-12-24 - built, waiting for the player

Built and not committed. The flipper task is left unticked, because it has only been seen in still pictures. Nobody has played it, and nobody can hear the two new sounds.

**What's in it**

- `litter.js` has the rules and every value. `litter-bodies.js` draws the cup, shoe and bag.
- A cup or shoe takes 6 seconds of oxygen once, then tumbles away. It never takes the turtle below 6 seconds, and takes nothing below that.
- A bag catches a flipper. Oxygen drains twice as fast until the turtle breathes. A red border and "Swim up to get free!" stay up, and everything else waits or gives way.
- People in Phase 5a can add a piece with `litter.drop(kind, {x, z}, {depth})`. It falls from the surface. It returns null while a turtle is caught, or for a bag that couldn't come on its own.
- No pen, so no `?try=pen` and no 9 second cost. At 10 m on an upright phone a pen would be about 30 by 3 pixels, the same shape and size as a fish.
- The ocean book has the cup, shoe and bag under "Things and places", as litter isn't an animal. The white coral's words are unchanged.

**How often**

- The first piece is due 30 to 80 seconds into a dive, and the next 60 to 130 seconds later. There are 3 at most, and none in a player's first dive or a lesson.
- A quarter of dives have none. About a third of turns are for a bag, and a dive has one bag at most.
- A bag only comes with 45 seconds of oxygen or more (75 for a player's first), so its turn waits up to 100 seconds for that. Other animals aren't held back while it waits.
- In 8 simulated dives of 6 minutes (a plain autopilot that swims straight and breathes at 35 seconds), 7 had one to three pieces, one had none, and 5 had a bag. Other animals often leave no room for litter, so real play may differ.

**Words and sources**

- Cup: "Humans’ rubbish! In the sea, plastic breaks into bits that animals eat by mistake." ([NOAA, microplastics](https://oceanservice.noaa.gov/facts/microplastics.html), [NOAA, plastics in the ocean](https://oceanservice.noaa.gov/hazards/marinedebris/plastics-in-the-ocean.html)) "Humans can help by using a cup again and again, and putting rubbish in a bin." ([NOAA, ten things](https://oceanservice.noaa.gov/news/marinedebris/ten-things.html), [NOAA Fisheries, help sea turtles](https://www.fisheries.noaa.gov/feature-story/what-can-you-do-help-sea-turtles))
- Shoe: "Humans’ rubbish! Many shoes are plastic, which breaks into bits that animals eat." ([Wikipedia, Shoe](https://en.wikipedia.org/wiki/Shoe), and the microplastics page) "Humans can help by taking their things home from the beach." (help sea turtles)
- Bag: "It looks like a jellyfish! Turtles eat bags by mistake, or get caught in them." (help sea turtles, [NOAA Fisheries, entanglement](https://www.fisheries.noaa.gov/insight/entanglement-marine-life-risks-and-response)) "Humans can help by using a bag again and again, and not letting it blow away." (help sea turtles)
- On screen: "Watch out! Litter!", "Bump! Litter took some oxygen", "Bump! That’s litter" and "Swim up to get free!".

**Checked**

- All tests pass (63 files, 881 tests). They cover one cost for each piece, two pieces at once, release on every heading and depth a bag can be, running out of oxygen while caught, a pause, a dive closed and reopened while caught, and a new dive afterwards. In 5040 simulated snags the slowest climb took 3.63 seconds.
- In the desktop browser, using screenshots. At 390 x 844: the cup and bag from far, near and touched, the shoe near, the bag coming free, the cup's box and the ocean book. At 844 x 390: the cup and bag near, the bag caught, and low oxygen while caught, with reduced motion stubbed on in script for the bag. The bag beside moon and purple jellyfish was placed by hand.
- Frame time at 390 x 844: 12.3 to 13.7 ms on average before, 13.0 ms after with no litter and 13.2 ms with three pieces in view.
- Sound levels, measured: bump peaks at 0.09 and the bag slipping off at 0.08, against 0.20 for a nudge and 0.41 for a fish.

**Not checked**

- A real phone, a child, or anyone playing it.
- The flipper in motion by eye, as the browser checks used still frames.
- The shoe in landscape, and reduced motion in portrait.

**For Phase 6** - add `turtle-tide/litter.js` and `turtle-tide/litter-bodies.js` to the cached files.

### 2026-12-24 - the trying links fixed

`?try=bag` brought a bag that went underneath the turtle. A bag could only be 3 m deep or more, a turtle that isn't steering swims at 1.6 m, and the bag passed 1.4 m below it, often a metre or two to one side. The warning flickered or didn't show. After 15 seconds or so there was too little oxygen for another first bag.

- A bag can now be as shallow as a cup (1.2 m), in ordinary dives too.
- A link puts its piece 16 m dead ahead at the turtle's depth, and it doesn't wait for other animals. It still waits for the things that keep the way up clear (rocks, reef, kelp, the low oxygen warning, the breath and the opening dive). A bag from a link needs 45 seconds of oxygen and catches with 30, without the gentler start for a first bag.
- From the link itself, in the browser: a bag is in view at "Swim!", warns, and catches at about 5 seconds. A cup hits at about 5 seconds and a shoe at about 11.
- A caught bag now hangs beyond the flipper's tip so the flipper shows, and slides there instead of jumping.
- The flipper's tip was measured every frame through a catch and a release. No step was larger than in ordinary swimming.

**How often an ordinary second dive has a bag** (simulated with 40 seeds, a plain autopilot, and no bag met before)

- 4 of 40 dives of 3 minutes, and 14 of 40 dives of 6 minutes. The shallower bag didn't change this much.
- The main reason is that a player's first bag needs 75 seconds of oxygen, which is only true for a short while after each breath. In that while, people, challenges, animals or the guide are often about.
- Lowering the first bag to 65 seconds (tried in a test only) gave 6 of 40 and 15 of 40. It's left at 75.
- A player who hasn't yet caught 20 fish gets no litter at all.

Checked in the browser too: the bag's and the shoe's "What is this?" boxes at 390 x 844, and the whole catch and release at 844 x 390.

## Waiting for the player

Add these to the end of the game's address. They save nothing.

- `?try=litter` brings a cup, then a shoe. Can you tell each is rubbish before you reach it? Is 6 seconds enough to make you steer round it?
- `?try=bag` brings a bag, straight at you. Hold to swim up once it catches you. Does it look enough like a jellyfish to make the mistake fair, and different enough to learn? When caught, is it clear what to do, and does the flipper look right as it comes free?
- An ordinary dive, after the first: is there too much litter, or too little? A bag turns up in only about 1 short dive in 10. Should it be more often?

### 2026-12-24 - after the player tried it

- **Sizes** - A cup with its straw was 1 m tall, nearly as long as the turtle. It's now half that, and the shoe is 0.55 of what it was. They're still two or three times life size, so that they can be seen on a phone. `sizes` in `litter-bodies.js` has them.
- **The bag** - Its handles were round loops, like wire. They're now flat straps that run up from the sides of the bag and fold over, and the bag is taller.
- **Checked** - Up close, then at 390 x 844 from the links: far, near, and the bag on a flipper.
