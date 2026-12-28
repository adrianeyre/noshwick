# Development

Every command, what the address can add, and how the tests run. [Setup](../setup/README.md) comes first, and [CONTRIBUTING.md](../../CONTRIBUTING.md) says what a pull request needs.

Run every command from the top folder of the repository.

## Run and build

| Command | What it does |
|---|---|
| `pnpm dev` | Runs the app and reloads it as you edit |
| `pnpm editor` | Opens the [Level editor](../../packages/levels/README.md#the-level-editor), which is not part of the site |
| `pnpm build` | Builds the app into `apps/web/dist` |
| `pnpm --filter @noshwick/web preview` | Serves what `pnpm build` made, at http://localhost:4173 |

## Check

| Command | What it does |
|---|---|
| `pnpm lint` | Lints with oxlint |
| `pnpm typecheck` | Checks types in every package |
| `pnpm test` | Runs the Vitest tests |
| `pnpm test:e2e` | Builds the app and tests it in real browsers with Playwright |

## Levels

| Command | What it does |
|---|---|
| `pnpm bot <Level file>` | Has the Bot play a Level, or a variation such as `daily/city-5-…`, with five seeds, to show whether it can be beaten |
| `pnpm levels:generate` | Makes the Levels between the designed ones: see [generated Levels](../../packages/levels/README.md#generated-levels) |
| `pnpm kinds:collect` | Lists what players can make Levels from, after an object has been added to a World: see [Player Levels](../../packages/levels/README.md#player-levels) |
| `pnpm plans:draw <picture> <Level files>` | Draws plans of Levels, seen from above and coloured by Tier |
| `pnpm bot:check` | Has the Bot play every Level, and reports how hard each one is. Add `--since main` for only the Levels that a branch affects |
| `pnpm worlds:check` | Checks how much a player downloads for all of each World, and shows what has changed since `main` |

## Models and the Avatar

| Command | What it does |
|---|---|
| `pnpm models:build <name>` | Builds a 3D model with Blender. The [models guide](../../packages/models/README.md) explains it |
| `pnpm models:check` | Checks every model's licence, size, levels of detail and collision shape |
| `pnpm models:photograph <folder>` | Makes the pictures that a model pull request must show, while `pnpm dev` is running |
| `pnpm avatar:build <part>` | Builds a part of the Avatar with Blender. The [Avatar guide](../../packages/models/avatar/README.md) explains it |
| `pnpm avatar:photograph <folder>` | Makes the pictures that an Avatar pull request must show, while `pnpm dev` is running |
| `pnpm nosh:photograph <folder>` | Makes the pictures of Nosh's reactions, sizes and Cosmetics, while `pnpm dev` is running |

## Pictures and icons

| Command | What it does |
|---|---|
| `pnpm icons:draw` | Draws the icons of browser tabs, home screens and the installed game from `icon.svg` |
| `pnpm card:draw` | Draws the picture that messages and social media show with a link to the game |
| `pnpm worlds:photograph [<name>...]` | Makes the pictures of the Worlds on the Map, the one on the social card and the screenshots of the installed game, while the built app is running |
| `pnpm items:photograph [<item>...]` | Makes the picture of every option on the Avatar screen, while `pnpm dev` is running. Run it when a part of the Avatar changes |
| `pnpm objects:photograph [<object>...]` | Makes the pictures of objects that the interface's own pictures use, while `pnpm dev` is running. `src/stage/worlds.ts` lists them |
| `pnpm identity:photograph <folder>` | Makes the picture of every main screen, while the built app is running with `pnpm preview` |
| `pnpm starters:photograph <folder> [<World>...]` | Makes the pictures of the starters in the Level maker, while the built app is running. They are in [`docs/level-maker`](../level-maker/README.md) |
| `pnpm readme:photograph <folder>` | Makes the pictures in the README, while the built app is running. They are in `docs/screenshots` |

## Speed and size

| Command | What it does |
|---|---|
| `pnpm first-load:check [<earlier build>]` | Checks how much everybody downloads the first time, after `pnpm build`, and shows the largest files. Give it the `dist` folder of an earlier build to see what has changed |
| `pnpm site:check` | Checks after `pnpm build` that the whole site [fits on its host](../deployment/README.md#the-size-of-the-site), and shows how large each World's Levels are |
| `pnpm start:measure` | Times how long a new player waits for the first Level, while the built app is running |
| `pnpm course:measure` | Times how long Level 1 of every World takes to open on a phone, and what each downloads, while the built app is running |

Commands that need "the built app running" look for it at http://localhost:4173. Set `BASE_URL` if it is somewhere else.

## What the address can add

| Address | What it does |
|---|---|
| `?details` | Shows the frame rate and other measurements while playing, with the average and the worst of the Level so far |
| `?unlocked` | [Unlocks everything](../progression/README.md#unlocking-everything). Shift and `` ` `` turn it on and off |
| `?nosh` | Shows everything that Nosh does |

They can be used together, as in http://localhost:5280/?details&unlocked.

## Browser tests

Before the first `pnpm test:e2e`, install the browsers:

```sh
pnpm --filter @noshwick/web exec playwright install
```

Add `--project=chromium` to test in one browser. The projects are `chromium`, `firefox`, `webkit` and `phone`, and `editor` for the Level editor.

On Linux, the browsers need some libraries of the system too. This installs both, and asks for your password:

```sh
pnpm --filter @noshwick/web exec playwright install --with-deps
```

Without a graphics card the browser draws every frame with the processor. The tests are then slow, and those that play a Level in real time can fail on a busy computer. Give them less to do at once with `--workers=2`.
