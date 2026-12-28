# Coral reef

The Coral reef's Signature Mechanic is currents that carry objects along, and its Landmark is the Shipwreck. It is in the Nature Region. Its [`current`](../../../packages/levels/README.md#mechanics) shares its pushing with the Beach's waves. The Levels are data in [`packages/levels/worlds/coral-reef`](../../../packages/levels/worlds/coral-reef/).

![The start of the Finale on a desktop and a phone](finale.jpg)

## Levels

| Level | Seconds | Tiers | Targets | Objects | Currents | Speed | They carry up to |
|---|---|---|---|---|---|---|---|
| 1. One stream | 90 | 2 | clownfish, angelfish, brain coral | 61 | 1 | 1.1 m/s | mass 12 |
| 2. Round and round | 90 | 3 | pufferfish, octopus, treasure chest | 99 | 1 loop | 1.6 m/s | mass 20 |
| 5. Crossing streams | 120 | 4 | sea turtle, manta ray, staghorn coral | 129 | 3, one a loop | 1.9 m/s | mass 34 |
| 8. The deep | 120 | 5 | dolphin, reef shark, submarine | 173 | 2, one a loop | 2.2 m/s | mass 44 |
| 10. The Shipwreck, the Finale | 150 | 6 | shipwreck | 237 | 4, one a loop round the Landmark | 2.4 m/s | mass 50 |

The names are only used here: the game numbers its Levels. A Level downloads only what it draws. `pnpm worlds:check` shows how much its Levels take at each quality.

![Plans of the five designed Levels, coloured by the Tier at which each object fits](levels.jpg)

**1. One stream.** One gentle stream carries clownfish and angelfish past the start and gathers them at its end. A Magnet lies behind. The Bot cleared it with 72%, 76%, 75%, 75%, 73% of the time left, with seeds 571 to 575.

**2. Round and round.** One stream goes round and round with pufferfish and octopuses in it, so what is missed comes past again. There are a Magnet and a Freeze. The Bot cleared it with 66%, 56%, 66%, 64%, 58% of the time left, with seeds 572 to 576.

**5. Crossing streams.** Turtles and rays ride three streams, two of which cross. There are a Magnet and a Radar. The Bot cleared it with 57%, 55%, 54%, 57%, 53% of the time left, with seeds 573 to 577.

**8. The deep.** Dolphins and reef sharks ride a wide loop past small submarines. The anchors on the sea bed are heavy, and the Weight rule lets the hole carry three of them. There are a Giant, a Magnet and a Freeze. The Bot cleared it with 54%, 54%, 53%, 48%, 54% of the time left, with seeds 574 to 578.

**10. The Shipwreck, the Finale.** A stream runs round the Shipwreck and brings its cargo out, and three more carry the reef's animals past. There are a Magnet, a Freeze and a Radar. There is no Giant, because at the fifth Tier it would make the hole wide enough for the Shipwreck. The Bot cleared it with 47%, 52%, 54%, 55%, 57% of the time left, with seeds 575 to 579.

The Bot used no Power-ups. [`other-regions.test.ts`](../../../packages/levels/test/other-regions.test.ts) checks the plan that all of these Worlds share, and that the Bot can still clear each Level. [`coral-reef.test.ts`](../../../packages/levels/test/coral-reef.test.ts) lets the currents of each Level run for its whole time and checks that every Target is still in reach.

![The closest view of Levels 1, 2, 5 and 8 on a desktop and a phone](closest.jpg)

## Generated Levels

Levels 3, 4, 6, 7 and 9 were laid out by a script from the patterns in [`coral-reef.ts`](../../../packages/levels/src/generator/worlds/coral-reef.ts), as the [Levels guide](../../../packages/levels/README.md#generated-levels) explains. They use only the models of the designed Levels. The last column is how much of the time the Bot had left with each of its five seeds.

| Level | Seconds | Tiers | Targets | Objects | Adds | The Bot's time left |
|---|---|---|---|---|---|---|
| 3. Coral gardens | 100 | 3 | brain coral, fan coral | 100 | – | 54%, 55%, 50%, 44%, 55% |
| 4. The great whirl | 110 | 4 | jellyfish, octopus, sea turtle | 113 | Sorting | 41%, 44%, 49%, 44%, 44% |
| 6. The long river | 120 | 4 | angelfish, fan coral, dolphin | 132 | – | 38%, 33%, 44%, 39%, 37% |
| 7. Crossing currents | 120 | 5 | jellyfish, treasure chest, submarine | 142 | bombs | 28%, 33%, 38%, 39%, 37% |
| 9. Twin whirls | 135 | 5 | manta ray, submarine | 165 | Weight | 22%, 38%, 27%, 31%, 34% |

![Plans of the five generated Levels, coloured by the Tier at which each object fits](generated-levels.jpg)

**3. Coral gardens.** Corals grow in four thick beds, and currents run through the lanes between them. The beds stay as they are, so the hole clears one at a time and catches what drifts by on the way.

**4. The great whirl.** One current goes right round the start and never ends. Whatever is in it comes past again and again, so the hole can wait in one place and let the shoals swim in.

**6. The long river.** A single current winds from one side to the other in wide bends. Everything light ends up where it ends, so the hole can chase it down the stream or go ahead and wait.

**7. Crossing currents.** Two currents cross ahead of the start, and shoals that come from both sides mix where they meet. That is the busiest place in the reef, and it never stays the same for long.

**9. Twin whirls.** A current goes round on either side, one each way, and the two run side by side up the middle. The hole sits between them, where both bring what they have.

The five patterns that the first ten Levels choose from, each as the script lays it out for an early, a middle and a late Course:

![Plans of every pattern in Courses 3, 46 and 97](patterns.jpg)

### Levels 11 to 100

The first Levels of a block add nothing, and its last is a Finale with the Landmark.

| Levels | Size | Seconds | Objects | The Bot's time left |
|---|---|---|---|---|
| 11 to 20 | 45 × 39 to 78 × 66 m | 105 to 160 | 115 to 220 | 51% to 27% |
| 21 to 30 | 46 × 41 to 78 × 66 m | 110 to 160 | 122 to 226 | 44% to 29% |
| 31 to 40 | 48 × 42 to 79 × 66 m | 110 to 165 | 133 to 234 | 49% to 23% |
| 41 to 50 | 50 × 44 to 79 × 66 m | 115 to 165 | 138 to 242 | 42% to 22% |
| 51 to 60 | 52 × 45 to 79 × 66 m | 120 to 170 | 144 to 249 | 39% to 24% |
| 61 to 70 | 54 × 46 to 79 × 66 m | 125 to 170 | 152 to 256 | 42% to 25% |
| 71 to 80 | 56 × 48 to 80 × 66 m | 125 to 175 | 159 to 262 | 41% to 27% |
| 81 to 90 | 58 × 49 to 80 × 66 m | 130 to 175 | 167 to 272 | 43% to 26% |
| 91 to 100 | 60 × 51 to 80 × 66 m | 135 to 180 | 177 to 277 | 40% to 23% |

Four more patterns join the first five, one in every second block:

| Pattern | Levels | How it plays |
|---|---|---|
| Treasure trench | 11, 17, 23, 29, 36, 44, 52, 58, 66, 74, 89 | Chests, jars and anchors lie in a line along the bottom, with a current on each side of it that runs the other way. The treasure is too heavy to drift, so only the food has to be caught. |
| The lagoon | 31, 37, 43, 49, 59, 65, 72, 82, 95 | A small whirl turns round the start and two currents pass by outside it. What the whirl holds is easy, and the hole leaves it only when it has grown enough for the large swimmers beyond. |
| Opposite lanes | 51, 57, 68, 75, 81, 87, 93, 100 | Currents run straight across the reef in lanes, each the other way from the next. Light things gather at both sides by turns, and the hole crosses from end to end to be where the most is. |
| The delta | 71, 77, 88, 98 | Three currents set off from one place and part, each to another side. Whatever is missed at the source is spread over the whole reef a moment later, so it pays to start there. |

| The others | Levels |
|---|---|
| The great whirl | 12, 18, 24, 30, 38, 48, 61, 73, 79, 86, 96 |
| Twin whirls | 13, 19, 25, 32, 41, 47, 54, 64, 80, 91, 99 |
| The long river | 14, 20, 26, 35, 42, 50, 56, 62, 70, 78, 85, 94 |
| Crossing currents | 15, 21, 27, 33, 39, 45, 53, 60, 67, 84, 92 |
| Coral gardens | 16, 22, 28, 34, 40, 46, 55, 63, 69, 76, 83, 90, 97 |

![Plans of an early, a middle and a late Level with each of the four new patterns](later-levels.jpg)

## The currents

A current is a band on the sea bed with moving arrows, so its direction never depends on colour. It carries objects up to the mass that its Level sets and never moves the hole. What leaves the end of a stream comes to rest there, where the hole can reach it, and the streams that loop bring everything round again. [`ground-mechanics.test.ts`](../../../packages/simulation/test/ground-mechanics.test.ts) checks that even the widest hole can swallow what a stream has pushed against a wall or into a corner.

## The reef's animals

They are all animals of warm reefs: clownfish, angelfish, pufferfish, seahorses, jellyfish, octopuses, turtles, manta rays, reef sharks and dolphins. The sharks look friendly. The octopus is red and the sea urchin blue, because the [style guide](../../model-style-guide/README.md#palette) keeps purple for Nosh. The fish swim just above the sea bed, so that they fall into the hole as everything else does. The World is under water, but nothing in it hides the hole or the objects.

## The Shipwreck

It fits at the sixth Tier and not at the fifth. It is an old wooden ship that has lain there long enough for coral to grow on it. [`shipwreck.test.ts`](../../../packages/simulation/test/shipwreck.test.ts) sends holes of both sizes at it from every side, and checks that it goes down slowly, upright and without sticking.

![The Shipwreck going down at the sixth Tier](shipwreck-falls.jpg)

## Objects

26 kinds and the Shipwreck. 7 are reused from other Worlds. The rest were made for this World by Claude Code, so all are original work and need no credit. Sizes are in metres, and mass is the volume of the shape. Each name links to pictures of it from every side, at each level of detail, at the closest view on a desktop and a phone, and with its collision shape.

"Moves" is how a kind moves while it stands, which is only drawn.

| First Tier | Kind | Width × height × depth | Shape | Material | Mass | Moves | Levels |
|---|---|---|---|---|---|---|---|
| 1 | [Seashell](../beach/models/seashell.jpg) (reused) | 1.08 × 0.56 × 0.7 | box | stone | 0.4 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Seahorse](models/seahorse.jpg) | 0.54 × 1.3 × 0.76 | box | soft | 0.5 | sway | 1, 2, 3, 4, 5, 6, 7, 8, 10 |
| 1 | [Starfish](../beach/models/starfish.jpg) (reused) | 1.1 × 0.48 × 1.1 | box | stone | 0.6 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Crab](../harbour/models/crab.jpg) (reused) | 1.25 × 0.75 × 0.7 | box | soft | 0.7 | breathe | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Sea urchin](models/sea-urchin.jpg) | 1.1 × 0.76 × 1.1 | cylinder | stone | 0.7 |  | 1, 2, 3, 5, 6, 7, 8, 9, 10 |
| 1 | [Angelfish](models/angelfish.jpg) | 0.6 × 1.32 × 1 | box | soft | 0.8 | breathe | 1, 2, 3, 5, 6, 7, 8, 9, 10 |
| 1 | [Lobster pot](../harbour/models/lobster-pot.jpg) (reused) | 1.2 × 0.8 × 0.85 | box | wood | 0.8 |  | 3, 5, 6, 7, 8, 9, 10 |
| 1 | [Amphora](models/amphora.jpg) | 1.02 × 1.14 × 1.02 | cylinder | stone | 0.9 |  | 1, 2, 4, 5, 6, 7, 8, 10 |
| 1 | [Barrel](../harbour/models/barrel.jpg) (reused) | 1 × 1.2 × 1 | cylinder | wood | 0.9 |  | 2, 4, 5, 7, 8, 9, 10 |
| 1 | [Jellyfish](models/jellyfish.jpg) | 1.04 × 1.16 × 1.04 | cylinder | soft | 1.0 | breathe | 2, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Trunk](../airport/models/trunk.jpg) (reused) | 1.55 × 0.85 × 1 | box | wood | 1.3 |  | 4, 6, 7, 9, 10 |
| 1 | [Clownfish](models/clownfish.jpg) | 1.08 × 1.08 × 1.14 | box | soft | 1.3 | breathe | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Pufferfish](models/pufferfish.jpg) | 1.2 × 1.15 × 1.2 | box | soft | 1.7 | breathe | 2, 3, 5, 6, 7, 8, 9, 10 |
| 1 | [Tube sponge](models/tube-sponge.jpg) | 1.66 × 2 × 1.66 | cylinder | soft | 4.3 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Brain coral](models/brain-coral.jpg) | 1.92 × 1.25 × 1.92 | cylinder | stone | 3.6 |  | 1, 2, 3, 4, 5, 6, 8, 9, 10 |
| 2 | [Anchor](../harbour/models/anchor.jpg) (reused) | 2 × 2.3 × 0.95 | box | metal | 4.4 |  | 3, 7, 8, 10 |
| 2 | [Treasure chest](models/treasure-chest.jpg) | 1.75 × 1.6 × 1.75 | box | wood | 4.9 |  | 1, 2, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Octopus](models/octopus.jpg) | 2.1 × 1.5 × 2.1 | cylinder | soft | 5.2 | breathe | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Fan coral](models/fan-coral.jpg) | 2.7 × 2.05 × 0.95 | box | stone | 5.3 |  | 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Staghorn coral](models/staghorn-coral.jpg) | 3.2 × 3 × 3.2 | cylinder | stone | 24.1 |  | 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 4 | [Sea turtle](models/sea-turtle.jpg) | 2.5 × 1 × 2.8 | box | soft | 7.0 | breathe | 4, 5, 6, 7, 8, 9, 10 |
| 4 | [Manta ray](models/manta-ray.jpg) | 3 × 1.05 × 2.7 | box | soft | 8.5 | breathe | 5, 6, 7, 8, 9, 10 |
| 4 | [Dolphin](models/dolphin.jpg) | 1.7 × 2.4 × 3.4 | box | soft | 13.9 | breathe | 5, 6, 8, 9, 10 |
| 4 | [Reef shark](models/reef-shark.jpg) | 2.4 × 1.9 × 4.4 | box | soft | 20.1 | breathe | 4, 6, 7, 8, 9, 10 |
| 5 | [Reef arch](models/reef-arch.jpg) | 5 × 4.6 × 2.2 | box | stone | 50.6 |  | 7, 8, 9, 10 |
| 5 | [Submarine](models/submarine.jpg) | 2.7 × 4.25 × 4.6 | box | metal | 52.8 |  | 7, 8, 9, 10 |
| 6 | [Shipwreck](models/shipwreck.jpg) | 7 × 5.8 × 4 | box | wood | 162.4 |  | 10 |

Beyond the edge of the Levels, as scenery, stands [reef wall](models/reef-wall.jpg).

The [example Level "coral reef yard"](../../../packages/levels/examples/coral-reef-yard.json) has all of the objects that were made for this World. Run `pnpm dev` and open http://localhost:5280/#examples/coral-reef-yard.

![The Level coral reef yard on a desktop and a phone](coral-reef-yard.jpg)

## Measurements

For high, medium and low detail. All are within [the limits](../../../packages/models/limits.json), which `pnpm models:check` checks.

| Model | Category | Triangles | Kilobytes |
|---|---|---|---|
| Seahorse | large | 6,856, 1,988, 734 | 782, 229, 72 |
| Sea urchin | small | 4,992, 1,640, 904 | 823, 215, 64 |
| Angelfish | large | 5,780, 1,388, 680 | 665, 202, 68 |
| Amphora | small | 6,298, 2,458, 956 | 841, 264, 76 |
| Jellyfish | small | 7,216, 1,996, 776 | 772, 195, 66 |
| Clownfish | small | 11,648, 3,800, 964 | 892, 265, 88 |
| Pufferfish | small | 7,384, 2,416, 904 | 612, 200, 64 |
| Tube sponge | large | 3,456, 1,668, 924 | 2,684, 867, 273 |
| Brain coral | large | 5,528, 688, 232 | 2,849, 925, 274 |
| Treasure chest | large | 15,626, 5,446, 2,194 | 2,990, 939, 250 |
| Octopus | large | 17,256, 5,326, 1,054 | 2,469, 835, 215 |
| Fan coral | large | 9,468, 2,796, 1,228 | 3,216, 891, 236 |
| Staghorn coral | large | 15,172, 5,468, 1,186 | 3,166, 1,039, 291 |
| Sea turtle | large | 9,172, 1,866, 916 | 2,185, 673, 195 |
| Manta ray | large | 5,676, 1,896, 618 | 1,231, 400, 134 |
| Dolphin | large | 14,584, 4,396, 1,308 | 2,277, 701, 182 |
| Reef shark | large | 9,364, 3,370, 732 | 1,173, 426, 127 |
| Reef arch | large | 24,444, 7,528, 2,732 | 3,270, 1,010, 290 |
| Submarine | large | 15,240, 5,440, 2,752 | 2,177, 654, 205 |
| Shipwreck | landmark | 36,340, 11,866, 5,224 | 7,228, 3,504, 1,087 |
| Reef wall | large | 33,768, 11,179, 3,551 | 3,516, 1,110, 338 |
