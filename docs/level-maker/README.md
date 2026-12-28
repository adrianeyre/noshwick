# The Level maker and its starters

![The Level maker on a computer and on a phone, with a beach hut selected](level-maker.webp)

## Sharing

![My Levels, the dialog that shares a Level and the preview that a link opens, on a phone](sharing.jpg)

A Level can be shared once its maker has cleared it as it is now, without Power-ups or Relaxed Mode. The link holds the whole Level, after the `#`, which browsers never send to the site ([ADR-0020](../architectural-decision-record/0020-player-levels-are-shared-as-links-without-a-server.md)). Whoever opens a link or a file sees this preview first.

## Starters

In the Level maker, a new Level begins empty or with the starter of its World. Each starter is a small Level that can be played as it is, uses less than a third of the room that a Level has, and is beaten by the Bot with every seed. They are in [`packages/levels/starters`](../../packages/levels/starters), and `pnpm starters:photograph docs/level-maker` makes these pictures.

| City | Farmyard | School |
|---|---|---|
| ![The starter of the City, seen from above](city.webp) | ![The starter of the Farmyard, seen from above](farmyard.webp) | ![The starter of the School, seen from above](school.webp) |

| Supermarket | Kitchen | Bedroom |
|---|---|---|
| ![The starter of the Supermarket, seen from above](supermarket.webp) | ![The starter of the Kitchen, seen from above](kitchen.webp) | ![The starter of the Bedroom, seen from above](bedroom.webp) |

| Garden | Building site | Airport |
|---|---|---|
| ![The starter of the Garden, seen from above](garden.webp) | ![The starter of the Building site, seen from above](building-site.webp) | ![The starter of the Airport, seen from above](airport.webp) |

| Harbour | Sushi bar | Arctic |
|---|---|---|
| ![The starter of the Harbour, seen from above](harbour.webp) | ![The starter of the Sushi bar, seen from above](sushi-bar.webp) | ![The starter of the Arctic, seen from above](arctic.webp) |

| Coral reef | Beach | Stone Age camp |
|---|---|---|
| ![The starter of the Coral reef, seen from above](coral-reef.webp) | ![The starter of the Beach, seen from above](beach.webp) | ![The starter of the Stone Age camp, seen from above](stone-age-camp.webp) |

| Ancient Egypt | Robot factory | Haunted house |
|---|---|---|
| ![The starter of Ancient Egypt, seen from above](ancient-egypt.webp) | ![The starter of the Robot factory, seen from above](robot-factory.webp) | ![The starter of the Haunted house, seen from above](haunted-house.webp) |
