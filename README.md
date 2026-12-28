# Noshwick

**Steer a hungry hole. Swallow everything.**

A free 3D browser game. Start with litter bins and parcels, grow with every bite, and work up to taxis, barns and skyscrapers. There are eighteen toy-like Worlds, a Daily Challenge, an Endless mode, an Avatar to dress up and a Level maker for Levels of your own. It runs on phones and computers, plays offline, and has no adverts, accounts or trackers.

It will be playable at https://noshwick.adrianeyre.co.uk.

![The Map: a picture of the next World with the button that starts its Level, and the Course that it is in](docs/screenshots/map.webp)

![A Level of the City, with skyscrapers, taxis and a red bus around the hole](docs/screenshots/level.webp)

| The Avatar | The shop |
|---|---|
| ![The Avatar as a wizard, beside its Outfits, colours and skin tones](docs/screenshots/avatar.webp) | ![A hole with a deep sea Skin, beside the Skins, Trails and Rim effects](docs/screenshots/shop.webp) |

| The Map on a phone | A Level on a phone | Settings on a phone |
|---|---|---|
| ![The Map on a phone](docs/screenshots/phone-map.webp) | ![The Farmyard on a phone, with the hole on a path](docs/screenshots/phone-level.webp) | ![Settings on a phone, with Relaxed Mode and steering](docs/screenshots/phone-settings.webp) |

## Run it

You need [Git](https://git-scm.com), Node 26.15.1 or later and [pnpm](https://pnpm.io) 12 or later. If you don't have them, follow the steps for [Windows](docs/setup/README.md#windows), [macOS](docs/setup/README.md#macos) or [Linux](docs/setup/README.md#linux). Then, on any of them:

```sh
git clone https://github.com/adrianeyre/noshwick.git noshwick
cd noshwick
pnpm install
pnpm dev
```

Open http://localhost:5280. If something fails, see [what to do](docs/setup/README.md#when-something-fails).

## How to play

Drag, tap a place, or use the arrow keys, WASD or a gamepad. Swallow the Targets before the time runs out. Whatever fits falls in, and makes the hole larger. Relaxed Mode in Settings takes the timer away.

## Commands

| Command | What it does |
|---|---|
| `pnpm dev` | Runs the app and reloads it as you edit |
| `pnpm build` | Builds the app into `apps/web/dist` |
| `pnpm editor` | Opens the Level editor |
| `pnpm lint`, `pnpm typecheck`, `pnpm test` | Checks the code |
| `pnpm test:e2e` | Builds the app and tests it in real browsers |

[Development](docs/development/README.md) has all of them.

## Documentation

| Document | What it is for |
|---|---|
| [Setup](docs/setup/README.md) | Windows, macOS, Linux, phones and what to do when something fails |
| [Development](docs/development/README.md) | Every command, and how the tests run |
| [Code structure](docs/code-structure/README.md) | What is where |
| [Deployment and releases](docs/deployment/README.md) | How a change reaches the site |
| [Contributing](CONTRIBUTING.md) | How work is planned, commit messages and when something is done |
| [Accessibility](docs/accessibility/README.md) | How the game meets WCAG 2.2 AA |
| [Changelog](CHANGELOG.md) | What changed in each version |
| [All documents](docs/README.md) | Levels, models, Worlds, design, decisions and launch |

## Made with

TypeScript, React, three.js with react-three-fiber, Rapier for the physics, and Vite. The game's credits page lists every library, model and typeface with its licence.
