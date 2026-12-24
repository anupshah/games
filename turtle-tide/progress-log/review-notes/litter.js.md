Status: finished
Version: 5f784ea

Low • Game reachable • Lines 113, 123–136. Swim with enough air for ordinary litter but too little for a bag when a random bag is selected. Approach paddlers and refill so someone can drop a bag. Once that bag is gone and the beach is behind you, the pending #kind can still spawn a second bag. The busy check clears #ready but preserves #kind, and ||= skips the one-bag check. Clear a pending bag choice when #add records a real bag outside trial mode.

Checked: Real. Fixed: a bag that somebody drops replaces the one that was still to come. Tested.
