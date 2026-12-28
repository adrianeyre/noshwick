# Each Level is downloaded by itself, not with its World

This replaces [ADR-0012](0012-first-level-opens-before-its-world.md).

A World used to be downloaded whole before any of its Levels opened. A Course goes through every World in turn, so a new player would have downloaded every World, 398 MB at medium quality for the 18 that are built, to play one Level of each. With 50 Worlds it would be more than a gigabyte.

So a Level now opens once every file that it draws is on the device, and not before: the models it uses, those of the Avatar, and the file that its World's Levels are packed in. Models are kept under a name made from their contents, so one that several Levels or Worlds share is downloaded once. The next two Levels in order of play are fetched ahead, unless the browser asks to save data.

Course 1 is now 160 MB at medium quality instead of 387 MB, and each of its Levels 5 to 19 MB. On a phone with 9 Mbit/s they open after 6 to 20 seconds instead of 9 to 29 if nothing was fetched ahead, and after 1 to 2 seconds if it was.

## What ADR-0012 said against this

- **"From the second Level on, a World is nearly always on the device already."** That was true while the next Level was in the same World. In a Course it is in the next one, so a whole World would have to arrive during every Level.
- **"The rule that an open World is complete is worth more than the seconds."** The rule stays, for each Level: it never stops to wait for a file, can be finished if the connection goes, and never mixes two versions of the site.

## The first Level is still the only exception

The first Level opens as soon as the simplest version of each model that it draws is there, and better ones replace those as they arrive. Each of those files is also only drawn once it is on the device. A new player waits for 2.6 MB of models instead of 9.4 MB, and nothing else is downloaded beside them. No other Level does this, because it has usually been fetched ahead.

When the connection goes and only the simplest models of a Level are there, it opens with those. A Level that looks simpler is better than one that can't be played.

We rejected:

- **Keeping whole Worlds, and downloading Course 1 specially.** There would be two rules for the same files, and the second Course would still need all of every World.
- **A bundle of models for each Level.** Levels share most of their models, so the same ones would be downloaded and kept many times.
- **Downloading a whole Course before it opens.** The wait would be many times as long, for Levels that may not be played today.
- **Opening every Level with its simplest models.** Nearly every Level would change its looks while it is played, to save a wait that fetching ahead already hides.

## Consequences

- A World no longer becomes playable offline by playing one of its Levels. Without a connection the Map marks the Levels that need one, the button at the top suggests one that can be played, and Settings can download everything.
- What the device should hold is worked out from the Levels that are complete. After an update, the new files of those Levels are fetched, and files that no Level on the device uses are deleted.
- An update that changes one Level changes the pack of its World. That is a few kilobytes, so nobody notices.
- Something that only appears during play must be in the list of what its Level draws, or it would be missing offline. The Playwright tests play Levels with every kind of Mechanic without a connection.
- `pnpm course:measure` measures what Course 1 downloads and how long its Levels take to open. `pnpm start:measure` still times the first visit.
