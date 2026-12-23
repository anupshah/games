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
- [ ] Replace that button with a clear choice near Swim on a phone: **Drag** or **Tilt**, both visible, with the chosen one marked. Drag stays the first choice, because an iPhone asks for permission before tilting. Offer the same choice when paused.
- [x] See tilt working on a real phone. The player steered by tilting in Chrome on Android on 2026-12-23.
- [ ] Stop the screen turning during a dive while tilting, where the browser allows it, and let it turn again on the other screens. From what the coordinator knows, Chrome on Android only allows this in full screen, and Safari on an iPhone doesn't allow it, so check both. Where it isn't allowed and the screen turns, steering must not stop or jump. Don't go full screen without the player choosing it.
- [ ] Keep the screen on from the countdown until the player pauses or the dive ends, whether they tilt or drag, and let it sleep as usual after that. It dimmed on the player's phone while tilt was off.
- [ ] Player review on a phone.

**What the player's phone reported** (Chrome on Android over https, 48 seconds of tilting)

- All four directions reached full steering, in portrait and landscape.
- The screen turned twice in the dive. Each time, the angle at that moment became the new level. After the first turn, the phone was read as leaning towards a dive in 16 of the next 34 readings, taken a second apart, probably because it was still moving when level was set.
- The screen was kept on from the start of the dive until the pause, so that part works while tilting.
- The game drew about 47 to 60 frames a second in portrait, and mostly 35 to 60 in landscape.

**Pass when** a player on a phone can follow a line of fish, dive and reach air without thinking about the controls.

## Waiting for the player

**Dragging and tilting:** https://192.168.1.36:64630/turtle-tide.html

The browser warns about this link, because the certificate was made on the Mac and no company vouches for it. Nothing needs installing, and it works only on the home Wi-Fi.

- **iPhone (Safari):** tap **Show Details**, then **visit this website**, then **Visit Website**.
- **Android (Chrome):** tap **Advanced**, then **Proceed to 192.168.1.36**.
- Then tap **Tilt steering off**, so it says on. An iPhone asks for permission, so tap **Allow**.

The page and its files were checked over https from the Mac. Nobody has tried it on a phone yet.

**Dragging only, with no warning:** http://192.168.1.36:64625/turtle-tide.html. Tilting can't work there, because browsers only allow the sensor on an https page or on localhost. The player tried it on 2026-12-22 and asked for https instead.

The two Android ways below are only needed if the https link doesn't work.

### Android, the quickest way (no cable)

This changes one setting in the phone's Chrome, so it's yours to do or not. It tells Chrome to treat that one address as secure. I haven't tried it on a phone. Chrome's own page describes the setting, but doesn't say whether it works on Android.

1. In Chrome on the phone, open `chrome://flags/#unsafely-treat-insecure-origin-as-secure`.
2. In the box, type `http://192.168.1.36:64625`, set it to **Enabled**, then tap **Relaunch**.
3. Open http://192.168.1.36:64625/turtle-tide.html and tap **Tilt steering off**, so it says on.
4. When you've finished, set it back to **Disabled**.

### Android, with a USB cable

Use this if the first way doesn't work. Google documents it for Chrome. It needs a setting on the phone too, which is also yours to turn on.

1. On the phone, turn on **USB debugging** under Developer options.
2. Plug it into the Mac, and accept the question on the phone.
3. In Chrome on the Mac, open `chrome://inspect/#devices`, tick **Discover USB devices** and click **Port forwarding**.
4. Enter port `64625` and address `localhost:64625`, tick **Enable port forwarding** and click **Done**.
5. In Chrome on the phone, open http://localhost:64625/turtle-tide.html and tap **Tilt steering off**, so it says on.
6. Turn USB debugging off again afterwards.

### iPhone

Try the https link above first. If it doesn't work, **the next way needs your approval**. It is a separate GitHub repository, only for previews, with GitHub Pages turned on. Anyone with the address could open it. It wouldn't touch `main` or the live site. Nothing has been set up.

### Things to try

1. **Drag up to dive and down to rise.** Does it soon feel natural? Is a sideways drag easier to keep level?
2. **Tilt.** Follow a line of fish, dive and come up for air. Is it too quick, too slow or about right?
3. Hold the phone upright, then on its side both ways. If it turns by itself while you steer, tell me.
4. **Set level again:** pause, hold the phone how you like, then tap Keep swimming. Is that easy to find?
5. Let the oxygen run low, once dragging and once tilting. Is it clear which way to go?
6. Race with https://192.168.1.36:64630/turtle-tide.html?rainbow, dragging and then tilting.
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
