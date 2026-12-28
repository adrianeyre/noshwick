# The hole's growth waits where walls would trap it

A hole can reach the next Tier in a place that it could then never leave: between two walls that are as far apart as it is wide, or in a yard whose only gap is now too narrow. The player would have to start again, for something that they could not have foreseen.

So the simulation knows, for every Tier of a Level, which parts of the ground are cut off from the rest. While growing would shut the hole in, it keeps its present width, and it grows as soon as it has moved to where there is room. The Tier itself is reached at once: only the width waits. Giant is limited only by the walls beside the hole, because it ends by itself and lets the hole out again. Beside a single wall nothing waits, because the hole is moved aside as it widens.

We rejected:

- **Letting designers avoid it.** Level checks do report where a hole could be trapped by its Tier. But a player can arrive anywhere at any moment, also during a Shrink, so a check alone could only allow Levels without any narrow place.
- **Pushing the hole through the wall to the larger side.** It would look like a fault, and would be a way past a gate.
- **Breaking walls as the hole grows.** Walls would then no longer decide the route, which is what they are for.

## Consequences

- The hole can't be trapped by growing in any Level, including one that no check has seen.
- What the player sees can be narrower than the Tier says, for as long as the hole stays in a narrow place. Whether objects fit is decided by the width that is drawn, so nothing contradicts what the player sees.
- The parts of the ground are found on a grid of 0.25 m, once for each Level. Gaps that are wider than the hole by less than about that may count as shut, so designers are told to leave 0.5 m.
