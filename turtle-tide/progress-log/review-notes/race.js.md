Status: finished
Version: 5f784ea

Medium • Game reachable • Lines 219–221, 339–345, 428–430. Finish a shark race, then race again elsewhere with another animal ahead (for example a nearby whale). #meet still points behind the previous shark. Without a route override, new schools can steer toward that old location instead of following the present race. Reset #meet on every #catch.

Low • Test-only reproduction • Lines 480, 500, 522. Set up a departing ball with one fish in reach on its final tick and another school waiting. Eating the last fish removes the ball. The expiration check then splices at index −1, deleting the other school too. Continue the loop immediately after emptying a ball or centralize removal. Clearing all 180 fish at that exact moment seems unlikely in play.

Checked: First finding (the old meeting place): real. Fixed: each race forgets the last one's meeting place. Tested.
Checked: Second finding (the removed ball): real in the code, and very unlikely in play. Fixed in one line: only the ball itself can be removed. There's no test of its own for it.
