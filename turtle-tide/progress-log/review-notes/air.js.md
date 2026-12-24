Status: finished
Version: 5f784ea

Medium • Game reachable • Lines 41, 46, 56–57. Interrupt a refill after exhaling, get snagged by a bag, and stay underwater. Interpolation can leave fractional ticks. If the normal drain leaves 0.4 ticks, the extra drain makes it −0.6. main.js:1314 misses depletion because negative air is truthy. Surfacing on the next tick can even start refilling after exhaustion. Clamp the extra drain to zero like line 61.

Checked: Real, but it only delayed the end of the dive by one step (1/120 s). Fixed: the extra drain stops at zero. Tested.
