# Phase 3f.2. Easier steering on a phone

[Overview and handoff](../PLAN.md) · [The player's words](review-after-3d.md#review-of-phase-3f-on-a-phone-2026-12-22) · [Progress log](#progress-log)

## Plan

**Goal** - Steering on a phone feels natural, by tilting it or by dragging.

**Opus 5.6 · high** · Work solo.

**What the player asked for** (2026-12-22, after playing Phase 3f on a phone)

- **Tilt to steer** - Steering by dragging is a bit hard. Try steering by tilting the phone.
- **Up and down like the keyboard** - Tilting the top of the phone away dives. Tilting it towards the player rises.
- **Dragging the same way round** - Dragging up dives and dragging down rises, so the keyboard, tilt and dragging all match.

**Choices made by the coordinator** (the player can change them)

- **Tilt is a choice** - A button on the start and pause screens turns it on, and the choice is saved. Dragging always works too, and wins while a finger is down.
- **Starts from how it's held** - Whatever angle the phone is at when the dive starts counts as level, and there's a way to set it again. It works with the phone upright and both ways round on its side. Leave a small still area in the middle, and smooth out shaky hands.
- **Dragging gets easier too** - Not every device has the sensor and not everyone will allow it. Find out what makes dragging hard: how far a finger has to move, how quickly the turtle answers, or a finger covering the view.
- **Teach the new direction** - Players have learnt the old one, and "Swim up for air" could make someone drag up, which now dives. Change the words on the start and pause screens, and make sure that the low oxygen warning shows a phone player which way to drag, without changing its approved look more than that needs.
- **Permission** - An iPhone asks before a page can read the sensor, and only after a tap. If the answer is no, dragging carries on and nothing nags.
- **Trying it out** - Browsers only allow the sensor on a secure (https) page or on localhost, so it won't work on the usual Wi-Fi links. Work out the simplest safe way for the player to try it, and write down the steps. Don't publish anything, install anything or create an account. Test with made-up sensor readings meanwhile.
- **Low oxygen** - Reaching the surface must stay as easy with tilt as without it.

## Phase 3f.2 tasks

- [x] Reverse dragging up and down, everywhere it's used or described, including the tests.
- [x] Measure what makes dragging hard, and improve it.
- [x] Add steering by tilt, with its button, starting angle, still area and smoothing.
- [x] Handle turning the phone, no sensor, no permission and a page that isn't secure.
- [x] Change the words on the start screen to match how the player is steering.
- [x] Test with made-up readings in every position, including low oxygen and a race.
- [x] Find out why tilting didn't work on the player's phone over https. The phone (Chrome on Android) allows the sensor and sends sensible readings both ways up. Tilt was never turned on: the button says "Tilt steering off", which looks like a message that tilt isn't available.
- [x] Replace that button with a clear choice near Swim on a phone: **Drag** or **Tilt**, both visible, with the chosen one marked. Drag stays the first choice, because an iPhone asks for permission before tilting. Offer the same choice when paused.
- [x] See tilt working on a real phone. The player steered by tilting in Chrome on Android on 2026-12-23.
- [x] Stop the screen turning during a dive while tilting, where the browser allows it, and let it turn again on the other screens. From what the coordinator knows, Chrome on Android only allows this in full screen, and Safari on an iPhone doesn't allow it, so check both. Where it isn't allowed and the screen turns, steering must not stop or jump. Don't go full screen without the player choosing it.
- [x] Keep the screen on from the countdown until the player pauses or the dive ends, whether they tilt or drag, and let it sleep as usual after that. It dimmed on the player's phone while tilt was off.
- [x] Player review on a phone. On 2026-12-23 the player said that it swims straight again after a screen turn and that the screen stays on. The tick on Drag or Tilt was confusing, and racing was harder on a phone, so [Phase 3f.3](phase-3f.3.md) follows.

**What the player's phone reported** (Chrome on Android over https, 48 seconds of tilting)

- All four directions reached full steering, in portrait and landscape.
- The screen turned twice in the dive. Each time, the angle at that moment became the new level. After the first turn, the phone was read as leaning towards a dive in 16 of the next 34 readings, taken a second apart, probably because it was still moving when level was set.
- The screen was kept on from the start of the dive until the pause, so that part works while tilting.
- The game drew about 47 to 60 frames a second in portrait, and mostly 35 to 60 in landscape.

**Pass when** a player on a phone can follow a line of fish, dive and reach air without thinking about the controls.

## Waiting for the player

**Open:** https://192.168.1.36:64665/turtle-tide.html. It has the danger warnings from Phase 3g too. The link on port 64630 is the build before these changes. Tilting and keeping the screen on both need https.

The browser warns about the link, because the certificate was made on the Mac and no company vouches for it. Nothing needs installing, and it works only on the home Wi-Fi.

- **Android (Chrome):** tap **Advanced**, then **Proceed to 192.168.1.36**.
- **iPhone (Safari):** tap **Show Details**, then **visit this website**, then **Visit Website**.

### What to check first

Leave auto-rotate on.

1. **The choice.** Next to **Swim**, tap **Tilt**. The tick moves to it. An iPhone asks for permission, so tap **Allow**. Is it easy to spot?
2. **Leaning too far.** In a dive, lean the phone a long way to one side until the screen turns, then bring it back upright. The turtle should keep turning the way you lean, then swim straight.
3. **Turning it round.** In a dive, turn the phone on its side and hold it comfortably. The turtle veers a little while you turn it. Within about a second it should swim straight, and tilting should feel as before. Do the same going back to upright.
4. **The screen staying on.** Set the phone's screen timeout to 30 seconds. Tap **Drag** and swim for a minute, touching the screen as little as you can. It shouldn't dim. Then pause, and it should dim as usual.
5. **Pausing.** Pause, change between Drag and Tilt, and tap **Keep swimming**. Close the page and open it again. Your last choice should still have the tick.

The two Android ways below are only needed if the https link doesn't work.

### Android, the quickest way (no cable)

This changes one setting in the phone's Chrome, so it's yours to do or not. It tells Chrome to treat that one address as secure. I haven't tried it on a phone. Chrome's own page describes the setting, but doesn't say whether it works on Android.

1. In Chrome on the phone, open `chrome://flags/#unsafely-treat-insecure-origin-as-secure`.
2. In the box, type `http://192.168.1.36:64625`, set it to **Enabled**, then tap **Relaunch**.
3. Open http://192.168.1.36:64625/turtle-tide.html and tap **Tilt**, next to Swim.
4. When you've finished, set it back to **Disabled**.

### Android, with a USB cable

Use this if the first way doesn't work. Google documents it for Chrome. It needs a setting on the phone too, which is also yours to turn on.

1. On the phone, turn on **USB debugging** under Developer options.
2. Plug it into the Mac, and accept the question on the phone.
3. In Chrome on the Mac, open `chrome://inspect/#devices`, tick **Discover USB devices** and click **Port forwarding**.
4. Enter port `64625` and address `localhost:64625`, tick **Enable port forwarding** and click **Done**.
5. In Chrome on the phone, open http://localhost:64625/turtle-tide.html and tap **Tilt**, next to Swim.
6. Turn USB debugging off again afterwards.

### iPhone

Try the https link above first. If it doesn't work, **the next way needs your approval**. It is a separate GitHub repository, only for previews, with GitHub Pages turned on. Anyone with the address could open it. It wouldn't touch `main` or the live site. Nothing has been set up.

### Things to try

1. **Drag up to dive and down to rise.** Does it soon feel natural? Is a sideways drag easier to keep level?
2. **Tilt.** Follow a line of fish, dive and come up for air. Is it too quick, too slow or about right?
3. Hold the phone upright, then on its side both ways.
4. **Set level again:** pause, hold the phone how you like, then tap Keep swimming. Is that easy to find?
5. Let the oxygen run low, once dragging and once tilting. Is it clear which way to go?
6. Race by adding `?rainbow` to the end of the link, dragging and then tilting.
7. The arrow for a fish still points up when the fish is above you, and a drag up dives. The keys work the same way. Is it confusing on a phone?
8. Try the Samsung Galaxy A16 as well.

## Changing it

Everything about how steering feels is at the top of `steering.js`.

| Name | Now | What it changes |
| --- | --- | --- |
| `dragging.share`, `full` | 14% of the narrower side, 68 pixels at most | How far to drag for full steering (about 55 pixels on a phone) |
| `dragging.still` | 5 pixels | How far a finger moves before anything happens |
| `dragging.slant` | .35 | How crooked a drag can be before it does two things at once |
| `dragging.leash` | 1.6 | How far a finger can go too far before the middle follows it |
| `tilting.full` | 17 degrees | How far to tilt for full steering |
| `tilting.still` | 3 degrees | The still area in the middle |
| `tilting.slant` | .3 | The same as `dragging.slant`, for tilting |
| `tilting.smooth` | .07 s | More is steadier and slower to answer |
| `tilting.settle`, `wait` | .25 s, 1 s | How long the phone is held still to set level, and the longest it takes |
| `tilting.square`, `nearer` | 12 degrees, 1 s | When steering follows a page that has turned: once the phone is this close to square with it, or after this long |
| `tilting.blend` | .3 s | How gradually steering changes over then |
| `tilting.again`, `sure` | 2 s, .6 s | How long level can still change after a turn, and how still the phone must be |
| `hurry` | 2 | With low oxygen, half a drag or tilt rises at full speed |
| `warnings`, `moves`, `reasons` in `hud.js` | | The words in the warning, and why tilting is off |

## Progress log

### 2026-12-22 · Built

**Dragging** up dives and dragging down rises. The keys are unchanged.

**Tilting** is a button on the start, pause and end screens. The choice is saved. Right side down turns right, the top away dives, and the top towards you rises. A finger takes over once it moves, until it's lifted.

**The low oxygen warning** has one extra line on a phone, "Drag down" or "Tilt towards you", with a small picture. It keeps its colours and throb, and is one line taller. For a drag, the ↑ is gone, because following it with a finger would dive. With the keyboard it's exactly as it was.

**What made dragging hard**

| Measured | Before | Now |
| --- | --- | --- |
| Climb or dive caused by a sideways drag that slants 15 degrees | 23% of full | none |
| Distance back to turn fully the other way, after dragging 160 pixels | 215 pixels | 143 pixels |
| Unwanted steering, in a made-up thumb | 7% to 8% | about 4% |
| Changes between climbing and diving, for the same thumb | 100% | about 70% |
| A thumb resting on the screen | stopped the other thumb from steering | ignored |

- **The distance isn't the problem.** Shorter and longer drags caught no more fish, so it's still about 55 pixels.
- **The turtle's answer isn't either.** A drag reaches full speed about .05 s after a key does.
- **A finger can stay clear of the turtle**, because a drag can start anywhere. The turtle is about two thirds of the way down an upright phone, with roughly a quarter of the screen free below it.
- The made-up thumb is a model with a guessed wobble and slant. It caught about as many fish as before, so the gain is steadier swimming. Only a real thumb can say if it feels easier.

**Choices made**

- **A resting thumb doesn't stop tilting.** The plan says a finger wins while it's down. People hold a phone with their thumbs on the glass, so it wins once it moves.
- **Pausing sets level again.** There's no extra button in the dive, because it would be easy to press by accident while climbing for air.
- **After the phone is turned**, the turtle swims straight until the phone is held still, for a second at most. Then that's level.
- **The screen stays on while tilting in a dive.** Nobody touches it then, so the phone would dim and lock. A phone that's low on battery can refuse.
- **On a page that isn't secure the button shows and explains itself**, so nobody wonders where it went. A computer without a touchscreen doesn't show it.
- **If the player says no**, one line says to drag instead. It's gone from the next dive on, and the choice is saved as off.
- **If tilting was on last time**, a phone that has to ask does so on Swim, and the dive starts after the answer.

**Rules for the sensor, and where they come from**

- **Secure pages only**, with localhost allowed: MDN's pages on [the event](https://developer.mozilla.org/en-US/docs/Web/API/Window/deviceorientation_event) and [secure contexts](https://developer.mozilla.org/en-US/docs/Web/Security/Secure_Contexts).
- **Asking first**, straight after a tap: MDN on [requestPermission](https://developer.mozilla.org/en-US/docs/Web/API/DeviceOrientationEvent/requestPermission_static), and [WebKit's code](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/dom/DeviceOrientationEvent.cpp). WebKit keeps a no and doesn't ask again. I couldn't find how long for. The built-in browser, which is Chromium, has this call too.
- **Which way the axes point**: the [W3C text](https://www.w3.org/TR/orientation-event/). They stay with the phone when the screen turns, so the game allows for it.
- **Which way the screen turned**: the [W3C text](https://www.w3.org/TR/screen-orientation/) and MDN on [window.orientation](https://developer.mozilla.org/en-US/docs/Web/API/Window/orientation), for older iPhones.
- **Keeping the screen on**: MDN on [wake locks](https://developer.mozilla.org/en-US/docs/Web/API/Screen_Wake_Lock_API).
- **Trying it on Android**: Chromium on [insecure pages](https://www.chromium.org/Home/chromium-security/deprecating-powerful-features-on-insecure-origins/) and Chrome on [port forwarding](https://developer.chrome.com/docs/devtools/remote-debugging/local-server).
- Apple's Safari 13 release notes wouldn't load, so nothing here relies on them.

**Checked**

- **Tests** - All 379 pass. The nine new or changed test files each passed 15 times in a row, and so did the main and settings tests.
- **Reaching air** - From 30 m, starting a second after the warning, a key, a drag, half a drag and a full tilt all leave 5.29 s of oxygen. Half a tilt leaves 5.24 s.
- **Played by a script** at 390 x 844 and 844 x 390, with made-up fingers and sensor readings and no page errors:
  - **Tilting** - Upright and both ways on its side, each held nearly flat, half way and nearly upright. Level was set again each time. The phone was also turned in the middle of a dive.
  - **A whole race** - Tilting upright (135 fish), and dragging on its side with reduced motion (140 fish). Each went on to low oxygen, a breath, pause, Finish and a replay.
  - **Permission and sensor** - Yes, no, a saved choice that has to ask again, no sensor, and a page that isn't secure.
- **By hand** in the built-in browser: a real click on the button, which that browser refused, then the keys, dragging and pause.
- **The layout** also fits 360 x 740 and 568 x 320.

Reduced motion, permission and the insecure page were switched on in the test page's code, not with a phone's own settings.

**Not checked** - A real phone, a real sensor, an iPhone's question, the steps for trying it on Android, whether the screen really stays on, frame times, and whether it feels easier.

**For Phase 3g** - A warning that tells the player which way to go should use `game.steering`, which is `keys`, `drag` or `tilt`. **For Phase 6** - The new files to cache are `steering.js` and `sensor.js`.

**Preview** - Port 64625, from `/tmp/turtle-3f2-64625`, with these changes uncommitted on top of 63bd6b2.

### 2026-12-23 · The phone fixes

**Drag or Tilt** is a choice beside Swim, Keep swimming and Dive again, on devices with a touchscreen. The chosen one has a tick, a thick gold edge and a light background. If tilt can't be used, the reason appears just above, and Drag gets the tick back.

**The screen stays on** from the countdown until a pause or the end, whether dragging or tilting. If the phone lets go of it in a dive, the game asks again when the page is next shown. It's all in `phone.js`, with the turn lock.

**Stopping the screen turning isn't possible in an ordinary tab**, on either kind of phone.

- **Chrome on Android** refuses unless the page is in full screen. [Chromium's code](https://github.com/chromium/chromium/blob/main/content/browser/screen_orientation/screen_orientation_provider.cc) makes no exception for a game opened from the home screen in the way ours would be. The [W3C text](https://www.w3.org/TR/screen-orientation/) and [MDN](https://developer.mozilla.org/en-US/docs/Web/API/ScreenOrientation/lock) say the same about full screen.
- **Safari on an iPhone** doesn't have it, according to [MDN's support data](https://github.com/mdn/browser-compat-data/blob/main/api/ScreenOrientation.json). [WebKit's notes for 16.4](https://webkit.org/blog/13966/webkit-features-in-safari-16-4/) call it an experiment that's off by default. I found nothing newer.
- The game still asks in each tilting dive, so it works for anyone who is already in full screen. It lets the screen turn again on every other screen.

**When the screen turns in a dive**, steering carries on:

- **It steers as before until the phone has gone round too.** Leaning too far and coming back changes nothing.
- **How far back the phone leans stays level.** Nothing is measured while the phone is still moving, which is what probably went wrong on the player's phone.
- **If the player leans it back differently that way up**, level is set again once the phone has been still for .6 s. That only happens within 2 s of the turn. It never happens while oxygen is low, or if they were diving or climbing before the turn.
- **The turtle still veers while the phone is being turned**, because rolling a phone is also how you steer. In one made-up turn it veered about 45 degrees and sank 2.3 m. Then it swam straight.

| Made-up turns, with the page turning while the phone moves | Before | Now |
| --- | --- | --- |
| Tipped by 22 degrees on the way round, then held level | stuck climbing at full speed | level |
| Leaned to 64 degrees and back | turned the wrong way for a moment | never turned the wrong way |
| 2,000 different turns, held level afterwards: still steering 3 s later | 0 | 2 |
| The same with very shaky hands | 2 | 127 |

The last two rows are a cost of not measuring too early. Pausing sets level again.

**Choices made**

- **Two buttons, not a switch**, so both words are always there to read.
- **Drag and Tilt are also on the end screens**, because the old button was.
- **Tilt shows even without a sensor**, and says why after a tap.
- **The words for steering stay under Swim**, and follow the choice.
- The tilt values the player liked are unchanged.

**To consider: a full screen button.** On Android it would stop the screen turning, and hide the address bar. It could be a third small button by Music and Sound, on phones that allow it. An iPhone doesn't allow it for a page like this, according to MDN. Leaving full screen lets the screen turn again. I'd wait to see whether turning still bothers the player, now that steering carries on.

**Checked**

- **Tests** - All 421 pass. The three changed test files each passed 15 times in a row.
- **Played by a script** with a made-up sensor, wake lock and turn lock, and no page errors: a turn onto its side and back in a dive, permission refused and then allowed, no sensor, and a whole race each way (tilting upright, dragging on its side), with low oxygen, a breath, pause, Finish and a replay.
- **Layout** at 390 x 844, 844 x 390, 360 x 740 and 568 x 320, on the start, pause and end screens, with nothing overlapping or off the edge. The choice is hidden at 1280 x 800 with a mouse.
- **By hand** in the built-in browser, at 375 x 812: tapping Tilt, which that browser refuses, then choosing Drag with the keyboard. The names and the group are there for a screen reader.

**Not checked** - A real phone, a real screen reader, whether the screen really stays on while dragging, and an iPhone's question.

**For Phase 6** - `phone.js` is another new file to cache.

**Preview** - http://192.168.1.36:64664/turtle-tide.html, from `/tmp/turtle-3f2b-64664`, with these changes uncommitted on top of 104fe83. Tilting and keeping the screen on need https, or http://localhost:64664 on the Mac.
