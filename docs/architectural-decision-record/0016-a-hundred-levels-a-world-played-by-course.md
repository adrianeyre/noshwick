# Each World has 100 Levels, played by Course

The plan was 50 Worlds of five Levels, played one World after another. When this was decided ten Worlds were built, and nearly all of their size is models. A World is about 100 MB to download at high quality, and needs its own objects, Landmark and Mechanic. A Level takes 6 to 24 kB before it is compressed, and uses models that its World already has.

So each World grows to 100 Levels, starting with the ten Everyday Worlds. The other 40 Worlds are still planned for after launch, and the first eight are on the Map already, with 100 Levels each. They need the hosting in [ADR-0015](0015-the-whole-site-on-cloudflare.md).

A hundred Levels of the City in a row would be dull, and somebody who doesn't like the School would be stuck there. The game is therefore played by **Course**: Level 1 of every World, then Level 2 of every World, up to Course 100. Every Level is in a different place from the one before, and a player has seen every World after the first Course.

Clearing any 7 Levels of a Course opens the next, however many Worlds there are, so nobody is held up by a Level or a World that they don't enjoy. Every tenth Course is a Finale Course, in which each World's Landmark falls.

The five Levels that each World already had became Levels 1, 2, 5, 8 and 10. That keeps the first two and the Finale in their places and spreads the others out, and generated Levels fill the gaps. Saves are converted when they are read.

We rejected:

- **More Worlds instead of more Levels.** Each needs new models and a new Mechanic for five Levels of play, and has to wait for the new hosting.
- **100 Levels of one World after another.** It would hide the other Worlds from most players.
- **Needing every Level, or a number of Stars, to open the next Course.** One hard Level would stop a player, and Relaxed Mode, which earns 1 Star, would lock them out.
- **Fewer or smaller models to make room for more Worlds.** Quality comes before scope.

## Consequences

- A player needs every World almost at once, so downloading a World whole before it opens ([ADR-0012](0012-first-level-opens-before-its-world.md)) no longer suits the game. Each Level is downloaded by itself instead ([ADR-0017](0017-each-level-is-downloaded-by-itself.md)).
- A Level's number says how hard it is and whether it is a Finale. Released Levels keep their numbers, because saves are kept by them. Changing one again needs another version of the save.
- Rules must hold while a Course has only some of its Levels, or none. Fewer than ten need 70%, rounded up, and an empty one is passed over.
- A World opens in Endless once its Level 1 is cleared, because Worlds no longer open on the Map.
- 950 Levels are too many to make by hand, so they are generated, and the Bot and a sample of playtests must show that they are good enough. If they aren't, fewer Courses are made.
- A World that is added later puts new Levels in Courses that players have already played. It locks nothing, because 7 clears are always enough, and nobody loses an achievement or a Cosmetic. Somebody who hasn't finished a Course yet has more to clear for them, so a Finale Course asks for 18 Levels with the Worlds that are built now.
