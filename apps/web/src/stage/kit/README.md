# The stage kit

This folder is the kit of [Stageshow](https://github.com/benjitaylor/skills), by Benji Taylor, under the MIT licence
(`apps/web/licences/stageshow.txt`). It came from commit 299140f and is kept as it came, so that a later version can replace it.
That is why the linter leaves it out and why some files start with `@ts-nocheck`: this repo's settings are stricter.

Two things are different here:

- `reduced-motion.ts` follows the player's own setting for motion instead of only the device's.
- Only the parts that the game uses are here.

What the game shows with it is in the folder above.
