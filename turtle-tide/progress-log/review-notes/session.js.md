Status: finished
Version: 5f784ea

Medium • Game reachable • Lines 8–10, 40, 53–58. Reach a break in a trial link, then open the ordinary game in the same tab and start playing. Saving the normal timer deletes the trial timer as redundant fallback data. If local storage is full, the two modes instead read each other’s time. Use distinct storage keys for trial play and ordinary fallback.

Low • Game reachable • Lines 53–70. Open the game after a completed break, then switch away and focus the tab before starting. Construction resets used only in memory. The focus handler calls read again and restores the expired timer, sending the player back to the rested screen. Persist the fresh session when consuming an already completed break or ignore that same stale record on refresh.

Checked: First finding (trial links): real. Fixed: trial links keep their time under their own name. Tested with the storage working and full.
Checked: Second finding (a finished break coming back): real. Fixed: the fresh session is saved when the page opens. Tested.
