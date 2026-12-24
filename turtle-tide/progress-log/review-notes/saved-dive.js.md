Status: finished
Version: 5f784ea

High • Game reachable with full storage • Lines 55–60, 69–73. Continue a saved dive on a nearly full device and catch enough fish that an autosave fails. Open another tab and continue the last successful save there. The first tab now ignores ownership changes because works is false. Ending there can count the dive twice and delete the second tab’s save, or a later retry can overwrite it. Preserve the last confirmed storage ID across write failures and compare it before retrying or clearing, including when the initial claim failed.

Checked: Real. Fixed: a page remembers which saved dive was last in the storage, including when its own first save failed, and leaves the dive alone once another page has it. Tested. If neither page can save anything, they still can't tell each other apart.
