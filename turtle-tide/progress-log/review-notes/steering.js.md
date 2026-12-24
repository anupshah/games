Status: finished
Version: 5f784ea

Medium • Game reachable • Lines 225–233. Swim level, rotate the phone, then hold a 12° rise with ordinary air. After 0.6 seconds still, the new calibration absorbs the rise and stops the climb. Even a full dive is absorbed because the comparison is one-sided. Skip recalibration for sustained vertical steering in either direction, including partial input.

Low • Game reachable in a very small viewport • Lines 39–47, 83–88. Resize to 35 CSS pixels high and drag. Full reach becomes 4.9, below the 5-pixel dead zone. The denominator turns negative and an axis near rest can give a stronger response than a longer drag. At full equal to still, an exact threshold input yields NaN in a direct test. Enforce full greater than still and keep the leash long enough to pass the drag threshold.

Checked: First finding (a climb just after turning the phone): real, not fixed. It only happens when the climb starts before the phone has been still for 0.6 s that way up, and never with little air left. A held 12 degree climb gives the same readings as someone who leans the phone back 12 degrees differently that way up, and the test "leaning the phone back differently once it is on its side is level too" needs that to become level. Telling them apart would change how turning the phone feels.
Checked: Second finding (a tiny window): real, but no phone has a window that small. Fixed in one line: full steering is never less than twice the distance where it starts. Nothing changes above 72 pixels. Tested.
