Status: finished
Version: 5f784ea

Low • Test only • Lines 206–225. Call advance with zero elapsed time on a stationary-depth swimmer, as a pause simulation might. The unchanged depth gives 0/0 for incline, and NaN propagates into pitch and persists on later steps. Return early for dt <= 0. The game passes a fixed positive 1/120 second step.

Checked: Real only in a test, because the game never passes zero. Fixed in one line. Tested.
