# Air challenge prototype

Separate local copy of the full-interior prototype. The published immersive edition and the previous local prototype remain unchanged.

- Start each dive with 8:00 of **arcade time**, shown as a countdown and meter. The clock runs while the game is visible and active; it pauses when the browser tab is hidden.
- Amber at 1:00 and critical red at 0:20. Complete all 13 wreck discoveries and 5 holiday objectives, or actually rise to the outdoor wave surface to end the dive. The latter shows the partial score instead of claiming the journal is complete.
- At 0:00, the game ends and resets all discoveries and the clock on Start another dive. The enclosed air pocket is not a refill point. This mechanic is not real-world diving advice or a model of breathing gas, decompression, or safe ascent.
- Smokestack label is visible on the ship map and portal. To reproduce the real video's sequence, choose Forward cabin, enter, swim through the rooms to the round cylinder, tap Hatch to look up, then Space to rise and R to exit at the open mouth. For a direct visit use Ship map → Smokestack, approach the opening and enter it; descend to look up.
- Existing tracker and event allowlist unchanged.

Tested in Chrome: saw the 8-minute timer, surfaced at the physical waterline and received a surface result, restarted with a full clock; separate 12-second-only test copy displayed the critical warning, 0:00 expiration and game-over screen, then restarted at full test duration. Unit tests verify completion precedence, no finishing at zero, and the surface/expiry state; entire scavenger hunt was not replayed. Both original interior circuits still pass connectivity tests. See FULL-INTERIOR-REVIEW.md for source mapping.

Marine-life edition update: the timer now starts at 10:00 (600 seconds); the earlier 8-minute browser test above describes the previous prototype.
