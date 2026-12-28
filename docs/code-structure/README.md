# Code structure

A pnpm workspace in TypeScript. The game is kept apart from what draws it.

| Path | Contents |
|---|---|
| `packages/simulation` | The game itself, in plain TypeScript. It must not use React, three.js or browser APIs ([ADR-0001](../architectural-decision-record/0001-simulation-independent-of-react.md)); lint, types and a test enforce this |
| [`packages/levels`](../../packages/levels/README.md) | Every Level, as a JSON file, with its checks and the format |
| [`packages/models`](../../packages/models/README.md) | Every 3D model, with its source, its licence and its finished files |
| `apps/web` | The web app, which draws the simulation with React and react-three-fiber. [More below](#the-web-app) |
| `release` | Works out the next version from the commits, and publishes it ([ADR-0014](../architectural-decision-record/0014-the-version-is-planned-before-the-build.md)) |
| [`CHANGELOG.md`](../../CHANGELOG.md) | What changed in each version. CI writes it, and the version in the site's footer opens it |
| [`docs/model-style-guide`](../model-style-guide/README.md) | What every model must look like, and the Reference Set to compare it with |
| [`GLOSSARY.md`](../../GLOSSARY.md) | The project's terms |
| [`docs/`](../README.md) | Every other document |

## The web app

| Path in `apps/web` | Contents |
|---|---|
| `src/play` | Playing a Level. Only `game.ts` may change the simulation, and lint enforces this |
| `src/screens` | The Map and the other screens, with the bar at the top |
| `src/stage` | The pictures of the game on the Map and at the top of other screens. `kit` in it is by someone else, and is kept as it came |
| `src/information` | The footer, with its policies and the changelog |
| `src/progress`, `src/settings` | What the player keeps between Levels, and their settings |
| `src/identity`, `src/style.css` | The logo, typefaces, pictures and colours. The [visual identity](../identity/README.md) explains them |
| `src/text.ts` | All of the interface's words |
| `src/worlds` | Downloading what each Level draws, the Levels after it and everything ([ADR-0017](../architectural-decision-record/0017-each-level-is-downloaded-by-itself.md)) |
| `src/offline`, `service-worker` | Opening the game without the network. Only a build has the service worker ([ADR-0013](../architectural-decision-record/0013-updates-wait-for-the-player.md)) |
| `src/drafts` | Arranging a Level that is being made: changes to a draft, undo, what the view shows and test play. Both the Level editor and the Level maker use it, so a test keeps Level files and the editor's own code out of it |
| `src/maker` | The Level maker, in which players make Levels. It is downloaded only when it is opened |
| `src/my-levels` | The Levels that a player has made: their list, keeping them on the device and in files, and playing them ([ADR-0020](../architectural-decision-record/0020-player-levels-are-shared-as-links-without-a-server.md)) |
| `src/editor` | The Level editor. It has its own page, `editor.html`, which `pnpm build` leaves out |
| `credits.json` | What the credits page can't take from the records of models and sounds and from the packages installed. The build fails if a library has no credit |
| `index.html`, `public` | What search engines and links in messages show, the icons and the web app manifest |
| `*-plugin.ts` | What the build adds: packs of Levels, credits and the service worker |
| `scripts` | The commands that draw, photograph and measure |
| `test`, `e2e` | The Vitest tests, and those in real browsers |
