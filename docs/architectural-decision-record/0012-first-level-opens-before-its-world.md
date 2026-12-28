# The first Level opens before its World is complete

**Replaced by [ADR-0017](0017-each-level-is-downloaded-by-itself.md).** Levels are no longer downloaded a World at a time.

A World is downloaded whole before any of its Levels opens. It can then be played without the network, never mixes two versions, and never stops in the middle of a Level to wait for a file. For the City that is about 30 MB at medium quality, which took 24 seconds after the tap on a slow phone connection. That is a long wait for someone who has never seen the game, and the first Level is where most players would give up.

So the very first Level, and no other, opens as soon as its own file, the simplest version of each model that it draws, and the code are there. The rest of its World follows while it is played, and better versions of the models replace the simple ones as they arrive, as they already did when a player raised the quality.

What the first Level needs is downloaded before anything else. The rest of the World waits until the code has arrived, because on a slow connection the two would share it and both come late.

With a processor slowed to a quarter and 9 Mbit/s, the first Level is ready 2.7 seconds after the tap instead of 7.8. At 4 Mbit/s it is 9 to 10 seconds instead of 24.

We rejected:

- **Opening every Level this way.** From the second Level on, a World is nearly always on the device already, because the next one is downloaded ahead of time. The rule that an open World is complete is worth more than the seconds.
- **A tiny first World.** The first Level should look as good as the rest of the game.
- **Putting the first Level's models in the page.** Everyone would download them again with each new version of the site, whichever Level they play.

## Consequences

- If the network goes in the middle of the first Level, it can still be finished, with simpler models. The other Levels of the City then show the usual message until the download is complete.
- Anything that the first Level draws must have a small low detail version, because a new player waits for it.
- `pnpm start:measure` times the first visit. The files that come first are chosen from the first Level on the Map, so nothing has to be changed if another takes its place.
