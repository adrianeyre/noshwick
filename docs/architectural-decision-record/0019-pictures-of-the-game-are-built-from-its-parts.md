# Pictures of the game are built from its own parts

The website explained the game with a photograph of a World and four cards of text. It now shows it: a finger drags the hole and it swallows larger and larger things, on the Map and in small pictures on other screens.

These are HTML and CSS in the page, made with the kit of [Stageshow](https://github.com/benjitaylor/skills), and not films or 3D scenes. The objects and the Avatar's options in them are pictures that `pnpm objects:photograph` and `pnpm items:photograph` take of the real models.

We rejected:

- **Films.** They are blurred at most sizes, need one for each layout, and couldn't show the player's next World without 18 of them.
- **Drawing the options of the Avatar live in 3D.** Their parts are about 40 MB together, and a browser allows only a few 3D contexts at once.
- **The kit as a package.** It isn't published as one. Its files are copied in, unchanged but for how they ask about movement.

## Consequences

- The first load grows by about 0.65 MB, to 4.0 of the 5 MB that ADR-0015 and `first-load.json` allow.
- A model that changes needs its picture taken again. A test finds a missing picture, but not an old one.
- The linter and the type checks leave the kit out, because it follows other rules.
