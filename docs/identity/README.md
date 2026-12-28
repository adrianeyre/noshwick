# Visual identity

How Noshwick looks outside its Worlds: the logo, the icon, the colours, the typefaces and the interface. The rules for models are in the [model style guide](../model-style-guide/README.md), and Nosh has [its own page](../nosh/README.md).

"-wick" ends the names of real English villages, so Noshwick is a place, and its logo is the enamel sign on the way in. The rest of the interface is quieter, so that the sign and the toys of the game stand out.

![Every main screen on a desktop and a phone](screens.jpg)

## How it was chosen

Three directions were drawn: a village sign, a pie shop and a bite. The owner chose the village sign on 24 December 2026.

![The three directions, each with a logo, an icon at three sizes, colours and the Map](directions.jpg)

## Logo and icon

| File | Use |
|---|---|
| [`logo.svg`](../../apps/web/src/identity/logo.svg) | The logo, on every screen and message. Its letters are outlines, so it needs no typeface |
| [`icon.svg`](../../apps/web/public/icon.svg) | The icon that all the others are drawn from |
| [`favicon.svg`](../../apps/web/public/favicon.svg), [`favicon.ico`](../../apps/web/public/favicon.ico) (16, 32 and 48 pixels) and [`favicon-96.png`](../../apps/web/public/favicon-96.png) | The icon of the browser tab. Nosh is larger in it and has no small lines, which would blur |
| [`apple-touch-icon.png`](../../apps/web/public/apple-touch-icon.png) (180 pixels), and the same for 120, 152 and 167 | The icon on the home screen of iPhones and iPads |
| [`icon-192.png`](../../apps/web/public/icon-192.png) and [`icon-512.png`](../../apps/web/public/icon-512.png) | The icon of the installed game elsewhere |
| [`icon-maskable-192.png`](../../apps/web/public/icon-maskable-192.png) and [`icon-maskable-512.png`](../../apps/web/public/icon-maskable-512.png) | The same for Android, which cuts icons to a shape of its own. The green goes to the edge, without the line of the sign |
| [`icon-monochrome-512.png`](../../apps/web/public/icon-monochrome-512.png) | The shape alone, which Android colours to match the player's wallpaper |
| [`social-card.jpg`](../../apps/web/public/social-card.jpg) (1200 × 630 pixels) | The picture that messages and social media show with a link to the game |

All were drawn for this game. `pnpm icons:draw` makes the icons from `icon.svg`, and `pnpm card:draw` the card from the logo, the tagline and the picture of the City. Keep them whole: don't recolour, stretch or turn them. The logo needs a light ground and at least 6 rem of width.

### Compared with other hole games

Looked at on 24 December 2026, in their app shop pages.

| Game | Its icon | What ours does instead |
|---|---|---|
| Hole.io | A green mouth with teeth, and two frog eyes on its rim | No eyes and no teeth |
| All in Hole | A blue creature that looks out of a white ring, on blue | A golden crust, on bottle green, with nobody inside |
| Attack Hole | A white ring that swallows bullets | No white ring, and nothing falling in |
| Hole Em All, Hole Master, Eat All, Hole Them All | A plain white or lilac ring with fruit, on bright blue | The same |

None has a sign, a crimped edge, a tongue or green and mustard, and all of their names are in thick rounded capitals.

This is a comparison and not legal advice. The [trade mark search](https://github.com/adrianeyre/temp/issues/153) has not been done and must be before launch.

## Colours

They are at the top of [`style.css`](../../apps/web/src/style.css), and nothing in the interface should use another.

| Colour | Value | Use |
|---|---|---|
| Bottle green | `#123f33` | Headings, buttons and the lines of a sign |
| Ink | `#14231d` | Text |
| Soft ink | `#41554b` | Less important text |
| Enamel white | `#ffffff` | Signs, and text on dark colours |
| Verge | `#d9ecd9` | The page |
| Hush | `#edf4ed` | What is locked or not found yet |
| Faint | `#76907f` | Lines around what can't be used. Never text |
| Mustard | `#f5b93a` | Stars, Coins and the Level that is next |
| Jam | `#a8203f` | Warnings and mistakes |
| Good | `#1c6b38` | What is done |
| Deep | `#0b2a22` | The side of a green button |
| Bottle green and mustard under a mouse | `#1d5c49`, `#ffd06b` | Buttons that the mouse is over |

Colour never says anything alone. WCAG 2.2 AA asks for a contrast of 4.5 for text:

| Text | On | Contrast |
|---|---|---|
| Ink | Verge, mustard | 13.2, 9.2 |
| Bottle green | White, verge, mustard | 11.8, 9.5, 6.7 |
| Soft ink | White, hush, verge | 8.0, 7.1, 6.5 |
| White | Bottle green, jam, good | 11.8, 7.1, 6.5 |

[`accessibility.spec.ts`](../../apps/web/e2e/accessibility.spec.ts) checks every screen and dialog in a browser too.

## Typefaces

| Typeface | Use | Licence | Source |
|---|---|---|---|
| Caprasimo | The logo and headings, always at its one weight | [SIL Open Font License 1.1](../../apps/web/licences/caprasimo.txt) | [docrepair-fonts/caprasimo-fonts](https://github.com/docrepair-fonts/caprasimo-fonts) |
| Figtree | Everything else | [SIL Open Font License 1.1](../../apps/web/licences/figtree.txt) | [erikdkennedy/figtree](https://github.com/erikdkennedy/figtree) |

The licence allows both to be used and served on the web at no cost. The [credits page](../../apps/web/src/screens/CreditsScreen.tsx) shows its words. They come with the game, so no other site hears of a visit and they work offline.

## Interface

- **Surfaces:** cards, Worlds and dialogs are white, with round corners, a hairline at the edge and a soft shadow. Only the logo is still an enamel sign. A picture in a card goes to its edges.
- **Every screen** has a white bar at the top with the logo, the way to the other screens, the Coins and the settings, and the footer at the bottom.
- **The Map** opens with one button that starts the next Level, beside a phone on which a finger plays the game with things of that World. The player can stop it. A new player also reads what the game is. Below that is one Course as a trail of its Worlds, each with a picture of its own. A Finale Course is the other way round, light on dark green inside a line of mustard. `pnpm worlds:photograph` makes them again when a World changes.
- **The footer** stays in sight. It leads to the source of the website, and each of its other items opens a dialog: the changelog, the privacy policy, the terms, the cookie policy and accessibility. Their words are in [`policies.ts`](../../apps/web/src/information/policies.ts).
- **Buttons** are bottle green with white text, with a side that goes down when they are pressed. The less important one of two is white with a thin line, and only the button that starts the next Level is mustard. Each is at least 44 pixels high.
- **Pictures of the game** explain a screen without more words: objects falling into larger and larger holes, a new find going into the Album, a Wave that adds time. They are made of the game's own parts, play once, and say nothing that the words beside them don't. [`src/stage`](../../apps/web/src/stage) has them, and [`REHEARSAL.md`](../../apps/web/src/stage/REHEARSAL.md) says how they were checked. The Album, achievements, Endless and All Courses each have one at the top, and so has a download.
- **On the Avatar screen** every option with a shape of its own has a picture of an Avatar that wears it. `pnpm items:photograph` makes them again when a part changes.
- **In a Level** the panels are plain, so that nothing competes with the World.
- **Words** are short, plain and British. Headings are in sentence case.

[`identity.spec.ts`](../../apps/web/e2e/identity.spec.ts) opens every main screen on a phone and a desktop, checks the logo and typefaces, and puts a picture of each in the Playwright report. `pnpm identity:photograph docs/identity` makes the picture above.
