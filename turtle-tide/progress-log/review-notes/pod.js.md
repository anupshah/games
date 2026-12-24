Status: finished
Version: 5f784ea

Low • Game reachable • Lines 172–174, 236–241. Swim shallow enough to see several leaps. A dolphin that has never leapt has undefined leaps, so its score is NaN. Comparisons fail and the first eligible dolphin can keep winning even after it has already jumped. Initialize leaps to zero for every member or use (m.leaps ?? 0) in the score.

Checked: Real. Fixed: a dolphin that hasn't leapt counts as zero, so they take turns as the code meant. The leaps themselves are the same. Tested.
