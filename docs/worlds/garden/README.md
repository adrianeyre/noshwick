# Garden

The Garden's Signature Mechanic is sprinklers that push objects along, and its Landmark is the Shed. The Levels are data in [`packages/levels/worlds/garden`](../../../packages/levels/worlds/garden/), and [`sprinkler`](../../../packages/levels/README.md#mechanics) sets the pattern of the water in each of them.

![The start of the Finale on a desktop and a phone, with the Shed in view](finale.jpg)

## Levels

| Level | Seconds | Tiers | Targets | Objects | Of which spray water |
|---|---|---|---|---|---|
| 1. Mind the hoses | 90 | 3 | garden gnome, raised bed | 57 | 2 |
| 2. Round and round | 90 | 3 | wellies, hedge | 71 | 2 |
| 5. Garden visitors | 120 | 4 | hedgehog, snail, garden swing | 104 | 5 |
| 8. A wave across the lawn | 120 | 5 | lawn mower, greenhouse | 137 | 6 |
| 10. The giant shed, the Finale | 150 | 6 | shed | 213 | 7 |

A Level downloads only what it draws. `pnpm worlds:check` shows how much all ten take at each quality.

![Plans of the five designed Levels, coloured by the Tier at which each object fits, with the ground that the water reaches in blue](levels.jpg)

**1. Mind the hoses.** Two coiled hoses stand well away from the start. Each sprays one way for four seconds and then rests for four, and never turns. A gnome, a pot and some tulips stand in the water, so the first thing to see is that they slide along. The raised beds only fit at the last Tier. The Bot cleared it with 67%, 73%, 65%, 68% and 66% of the time left, with seeds 2111 to 2115.

**2. Round and round.** Two sprinklers with three arms go round and round, one on each side. Wellies stand inside and outside their circles, and the darker grass shows how far the water reaches. The hedges are Targets for the last Tier. A Magnet helps with what the water has scattered. The Bot cleared it with 60%, 63%, 58%, 62% and 61% of the time left, with seeds 2222 to 2226.

**5. Garden visitors.** Hedgehogs and snails are light, so the water carries them off. Three hoses swing from side to side, and two sprinklers go on and off without turning. A Radar points to the nearest Targets, wherever they have got to. The Bot cleared it with 46%, 45%, 42%, 33% and 46% of the time left, with seeds 2333 to 2337.

**8. A wave across the lawn.** Four hoses along the north come on one after another, so that the water crosses the lawn like a wave, and two sprinklers turn beside the path. Lawn mowers can be pushed only a little, and the greenhouses not at all. A Giant and a Freeze are there for anyone who is short of time. The Bot cleared it with 41%, 38%, 37%, 35% and 35% of the time left, with seeds 2444 to 2448.

**10. The giant shed, the Finale.** The Shed stands ahead of the hole, in view from the start, and is the only Target. Three sprinklers turn in the middle, and four hoses swing across the corners. What the water sweeps together is worth finding, because it helps the hole to grow. There is a Magnet and a Freeze. There is no Giant, because at the fifth Tier it would make the hole wide enough for the Shed. The Bot cleared it with 31%, 29%, 45%, 45% and 43% of the time left, with seeds 2555 to 2559.

The Bot collects no Power-ups in these runs. [`garden.test.ts`](../../../packages/levels/test/garden.test.ts) also lets the water run in each Level for 40 seconds, to check that it pushes objects about and leaves every Target standing where the hole can reach it.

## Generated Levels

Levels 3, 4, 6, 7 and 9 were laid out by a script from the patterns in [`garden.ts`](../../../packages/levels/src/generator/worlds/garden.ts), as the [Levels guide](../../../packages/levels/README.md#generated-levels) explains. They use only the models of the designed Levels. The last column is how much of the time the Bot had left with each of its five seeds.

| Level | Seconds | Tiers | Targets | Objects | Adds | The Bot's time left |
|---|---|---|---|---|---|---|
| 3. Round garden | 100 | 3 | bench, hedge | 99 | – | 48%, 54%, 52%, 51%, 48% |
| 4. Formal garden | 110 | 4 | hedge, garden pond | 110 | walls | 42%, 50%, 44%, 51%, 48% |
| 6. Wide lawn | 120 | 4 | snail, hedge, ride on mower | 131 | a gate and its keys, walls | 35%, 37%, 38%, 38%, 38% |
| 7. Kitchen garden | 120 | 5 | wellies, raised bed, greenhouse | 148 | – | 36%, 37%, 41%, 37%, 39% |
| 9. Winding path | 135 | 5 | bird bath, garden pond, cherry tree | 164 | walls | 29%, 29%, 31%, 24%, 30% |

![Plans of the five generated Levels, coloured by the Tier at which each object fits](generated-levels.jpg)

**3. Round garden.** Hedges, flowers and seats stand in rings round the start, broken by the water that turns between them. The hole eats its way outwards, one ring at a time.

**4. Formal garden.** Four square beds lie either side of gravel paths that cross, with a sprinkler in each. The water drives the light things out of the beds and onto the paths.

**6. Wide lawn.** Nothing but grass and light things on it, with hoses along both sides that sweep it from edge to edge. What the player wants is never where it was a moment ago.

**7. Kitchen garden.** Vegetables grow in long rows, and a hose at the end of each row washes along it. Coming in from the far end, the player meets the crop on its way.

**9. Winding path.** A path winds past ponds, arches and sheltered corners, and water crosses it at every bend. Following the path is slow and calm, and cutting across it is quick and wet.

The five patterns that the first ten Levels choose from, each as the script lays it out for an early, a middle and a late Course:

![Plans of every pattern in Courses 3, 46 and 97](patterns.jpg)

### Levels 11 to 100

The first Levels of a block add nothing, and its last is a Finale with the Landmark.

| Levels | Size | Seconds | Objects | The Bot's time left |
|---|---|---|---|---|
| 11 to 20 | 40 × 33 to 73 × 61 m | 105 to 160 | 123 to 220 | 52% to 30% |
| 21 to 30 | 42 × 35 to 74 × 61 m | 110 to 160 | 122 to 246 | 46% to 31% |
| 31 to 40 | 44 × 37 to 75 × 62 m | 110 to 165 | 129 to 234 | 46% to 28% |
| 41 to 50 | 46 × 38 to 76 × 63 m | 115 to 165 | 135 to 242 | 46% to 24% |
| 51 to 60 | 49 × 40 to 76 × 63 m | 120 to 170 | 144 to 249 | 42% to 25% |
| 61 to 70 | 51 × 42 to 77 × 64 m | 125 to 170 | 152 to 256 | 44% to 26% |
| 71 to 80 | 53 × 44 to 78 × 65 m | 125 to 175 | 158 to 262 | 42% to 24% |
| 81 to 90 | 55 × 46 to 79 × 65 m | 130 to 175 | 167 to 275 | 41% to 23% |
| 91 to 100 | 58 × 48 to 80 × 66 m | 135 to 180 | 184 to 277 | 39% to 24% |

Four more patterns join the first five, one in every second block:

| Pattern | Levels | How it plays |
|---|---|---|
| Hedge maze | 11, 17, 23, 29, 36, 43, 49, 55, 63, 77, 90, 96 | Hedges stand in squares, one inside another, with the gaps on different sides. Water turns in the lanes between them and washes light things from corner to corner. |
| Water avenue | 31, 37, 44, 57, 69, 76, 84, 95 | Sprinklers stand in two lines from north to south, and their jets meet over the path between them. Going down the avenue is quick, but everything light is on its way out to the sides. |
| Orchard lawn | 51, 64, 70, 78, 86, 94 | Fruit trees stand in rows on the grass, with beehives in their shade. Hoses in the corners reach in between the trunks, and only the open lanes are really dry. |
| Stepping stones | 71, 82, 88 | Ponds lie in a slanting line across the garden, with a dry side and a wet one. The dry side is short of food, so sooner or later the hole goes round the ponds and into the spray. |

| The others | Levels |
|---|---|
| Formal garden | 12, 18, 24, 30, 39, 45, 52, 58, 65, 72, 85, 91 |
| Wide lawn | 13, 19, 25, 32, 38, 46, 53, 60, 66, 75, 83, 92, 98 |
| Round garden | 14, 20, 26, 33, 41, 48, 54, 61, 73, 79, 87, 97 |
| Kitchen garden | 15, 21, 27, 34, 40, 47, 59, 67, 81, 93, 100 |
| Winding path | 16, 22, 28, 35, 42, 50, 56, 62, 68, 74, 80, 89, 99 |

![Plans of an early, a middle and a late Level with each of the four new patterns](later-levels.jpg)

## Sprinklers

![Water that pushes objects, on a desktop and a phone](sprinklers.jpg)

Water pushes an object the way that it runs, and the lighter the object is, the further it goes. Every sprinkler repeats one simple pattern that never changes: it turns, or goes on and off, or both. The ground is darker wherever its water ever reaches, a brighter strip with ripples shows which way a jet pushes, and a sprinkler gurgles and sputters just before it comes on again. With reduced motion, the drops hang still in the air and the strip still shows where the water is.

Water never pushes the hole, stops at walls, and never leaves an object where the hole can't reach it. A sprinkler is an object of the second Tier, so swallowing one is a way to turn it off. How water pushes is in [`water.ts`](../../../packages/simulation/src/mechanics/water.ts), apart from the sprinklers, so that the Harbour's tide can use it too: see [ADR 0009](../../architectural-decision-record/0009-water-moves-objects-at-a-speed.md).

The closest view, at the start of the first Level:

![The start of the first Level on a desktop and a phone](closest.jpg)

## Landmark

The Shed's collision shape is 6.2 m wide, 6.6 m tall and 4.9 m deep. It fits at the sixth Tier and not at the fifth, which [`shed.test.ts`](../../../packages/simulation/test/shed.test.ts) checks from many directions. It stays upright and goes down in between one and three seconds.

![The Shed going down at the sixth Tier](shed-falls.jpg)

[Pictures of the Shed from every side](models/shed.jpg).

## Objects

37 kinds and the Shed. Nine are reused from earlier Worlds: beehive, bench, bucket, cabbage, flower tub, football, pumpkin, watering can, wheelbarrow. The other 28 were made for this World by Claude Code, so all are original work and need no credit. Sizes are in metres, and mass is the volume of the shape. Each name links to pictures of it from every side, at each level of detail, at the closest view on a desktop and a phone, and with its collision shape.

"Moves" is how a kind moves while it stands, which is only drawn.

| First Tier | Kind | Width × height × depth | Shape | Material | Mass | Moves | Levels |
|---|---|---|---|---|---|---|---|
| 1 | [Bucket](../farmyard/models/bucket.jpg) (reused) | 0.8 × 0.75 × 0.8 | cylinder | metal | 0.4 |  | 2, 6, 9 |
| 1 | [Football](../school/models/football.jpg) (reused) | 0.9 × 0.9 × 0.9 | sphere | plastic | 0.4 |  | 1, 3, 4, 6, 7, 8, 9, 10 |
| 1 | [Seed tray](models/seed-tray.jpg) | 1.2 × 0.5 × 0.8 | box | wood | 0.5 |  | 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Cabbage](../farmyard/models/cabbage.jpg) (reused) | 1 × 1 × 1 | sphere | soft | 0.5 |  | 3, 4, 5, 7, 8, 9, 10 |
| 1 | [Snail](models/snail.jpg) | 0.58 × 0.82 × 1.2 | box | soft | 0.6 | breathe | 3, 5, 6, 7, 8, 9, 10 |
| 1 | [Garden gnome](models/garden-gnome.jpg) | 0.8 × 1.25 × 0.8 | cylinder | stone | 0.6 |  | 1, 2, 3, 4, 5, 6, 8, 9, 10 |
| 1 | [Wellies](models/wellies.jpg) | 0.85 × 1 × 0.78 | box | soft | 0.7 |  | 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Hedgehog](models/hedgehog.jpg) | 0.85 × 0.75 × 1.15 | box | soft | 0.7 | breathe | 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Toadstool](models/toadstool.jpg) | 1 × 0.95 × 1 | cylinder | soft | 0.7 |  | 1, 3, 4, 5, 6, 8, 9, 10 |
| 1 | [Plant pot](models/plant-pot.jpg) | 0.95 × 1.1 × 0.95 | cylinder | stone | 0.8 | sway | 1, 2, 3, 4, 5, 6, 8, 9, 10 |
| 1 | [Tulips](models/tulips.jpg) | 0.95 × 1.15 × 0.95 | cylinder | soft | 0.8 | sway | 1, 2, 3, 4, 7, 8, 9, 10 |
| 1 | [Watering can](../farmyard/models/watering-can.jpg) (reused) | 0.75 × 0.9 × 1.25 | box | metal | 0.8 |  | 1, 3, 5, 6, 7, 8, 10 |
| 1 | [Tool basket](models/tool-basket.jpg) | 1.2 × 0.9 × 0.8 | box | wood | 0.9 |  | 2, 3, 4, 5, 6, 7, 8, 10 |
| 1 | [Lavender](models/lavender.jpg) | 1.1 × 0.95 × 1.1 | cylinder | soft | 0.9 | sway | 1, 2, 3, 4, 5, 7, 9, 10 |
| 1 | [Beehive](../farmyard/models/beehive.jpg) (reused) | 1 × 1.15 × 1 | cylinder | wood | 0.9 |  | 5, 8, 9, 10 |
| 1 | [Pumpkin](../../model-style-guide/pumpkin.jpg) (reused) | 1.2 × 1.2 × 1.2 | sphere | soft | 0.9 |  | 3, 6, 7, 9, 10 |
| 1 | [Flower tub](../city/models/flower-tub.jpg) (reused) | 1.2 × 1.1 × 1.2 | cylinder | stone | 1.2 | sway | 3, 4, 6, 7, 8, 9, 10 |
| 1 | [Bird bath](models/bird-bath.jpg) | 1.5 × 1.45 × 1.5 | cylinder | stone | 2.6 |  | 3, 5, 6, 8, 9, 10 |
| 2 | [Wheelbarrow](../farmyard/models/wheelbarrow.jpg) (reused) | 1.1 × 1 × 2 | box | wood | 2.2 |  | 1, 2, 3, 5, 6, 7, 8, 10 |
| 2 | [Sprinkler](models/sprinkler.jpg) | 2 × 0.95 × 2 | cylinder | metal | 3.0 |  | 2, 3, 4, 5, 7, 8, 9, 10 |
| 2 | [Cold frame](models/cold-frame.jpg) | 2 × 1.2 × 1.36 | box | wood | 3.3 |  | 2, 5, 7, 8, 9, 10 |
| 2 | [Lawn mower](models/lawn-mower.jpg) | 1.28 × 1.5 × 2 | box | metal | 3.8 | rumble | 1, 2, 3, 5, 6, 7, 8, 9, 10 |
| 2 | [Compost bin](models/compost-bin.jpg) | 1.7 × 1.5 × 1.7 | box | wood | 4.3 |  | 1, 3, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Hose sprinkler](models/hose-sprinkler.jpg) | 2 × 1.7 × 2 | cylinder | plastic | 5.3 |  | 1, 3, 5, 6, 7, 8, 9, 10 |
| 2 | [Barbecue](models/barbecue.jpg) | 1.8 × 2.15 × 1.4 | box | metal | 5.4 |  | 1, 2, 4, 5, 6, 8, 10 |
| 2 | [Topiary](models/topiary.jpg) | 2 × 2.8 × 2 | cylinder | soft | 8.8 | sway | 1, 2, 3, 4, 5, 7, 8, 9, 10 |
| 3 | [Bench](../city/models/bench.jpg) (reused) | 2.4 × 1.1 × 1 | box | wood | 2.6 |  | 1, 2, 3, 5, 6, 7, 8, 9, 10 |
| 3 | [Sun lounger](models/sun-lounger.jpg) | 1.4 × 1.3 × 3 | box | wood | 5.5 |  | 1, 2, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Raised bed](models/raised-bed.jpg) | 2.86 × 1.2 × 1.66 | box | wood | 5.7 |  | 1, 4, 5, 7, 8, 9, 10 |
| 3 | [Hedge](models/hedge.jpg) | 3 × 2 × 1.3 | box | soft | 7.8 |  | 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Rose arch](models/rose-arch.jpg) | 3 × 3.4 × 1.3 | box | wood | 13.3 | sway | 2, 3, 4, 5, 8, 9, 10 |
| 4 | [Ride on mower](models/ride-on-mower.jpg) | 2 × 2.2 × 3.2 | box | metal | 14.1 | rumble | 4, 5, 6, 7, 8, 9, 10 |
| 4 | [Garden pond](models/garden-pond.jpg) | 4.4 × 0.95 × 4.4 | cylinder | stone | 14.4 |  | 4, 5, 6, 7, 8, 9, 10 |
| 4 | [Garden swing](models/garden-swing.jpg) | 3.6 × 3.1 × 2.3 | box | wood | 25.7 |  | 5, 6, 8, 9, 10 |
| 5 | [Greenhouse](models/greenhouse.jpg) | 3.8 × 4.2 × 4.6 | box | metal | 73.4 |  | 7, 8, 9, 10 |
| 5 | [Cherry tree](models/cherry-tree.jpg) | 5.2 × 6.2 × 5.2 | cylinder | wood | 131.7 | sway | 7, 8, 9, 10 |
| 5 | [Summer house](models/summer-house.jpg) | 5.8 × 5.8 × 5.8 | cylinder | wood | 153.2 |  | 7, 9, 10 |
| 6 | [Shed](models/shed.jpg) | 6.2 × 6.6 × 4.9 | box | wood | 200.5 |  | 10 |

Together with every other model:

![Every model together](set.jpg)

The [example Level "garden yard"](../../../packages/levels/examples/garden-yard.json) has all of the Garden's new objects in the game, with both kinds of sprinkler running. Run `pnpm dev` and open http://localhost:5280/#examples/garden-yard.

![The Level garden yard on a desktop and a phone](garden-yard.jpg)

Hedges, apple trees and cherry trees stand around each Level as scenery, with tulips and lavender along the south, where anything taller would be in the way. The ground is a lawn mown in stripes, with gravel paths, paved patios and beds of soil.

## Measurements

For high, medium and low detail. All are within [the limits](../../../packages/models/limits.json), which CI checks. Textures are 1024, 512 and 256 pixels for small models, 2048, 1024 and 512 for large ones, and 3072, 2048 and 1024 for the Landmark.

| Model | Category | Triangles | Kilobytes |
|---|---|---|---|
| Plant pot | small | 9,250, 3,066, 770 | 522, 192, 68 |
| Garden gnome | small | 11,952, 3,976, 992 | 829, 262, 83 |
| Tulips | small | 6,436, 2,114, 792 | 514, 195, 77 |
| Lavender | small | 8,442, 1,578, 892 | 677, 157, 70 |
| Toadstool | small | 6,300, 2,492, 746 | 710, 210, 69 |
| Seed tray | small | 8,520, 3,128, 808 | 860, 264, 75 |
| Tool basket | small | 8,664, 2,152, 996 | 1,015, 276, 85 |
| Wellies | small | 7,642, 2,934, 941 | 716, 216, 78 |
| Hedgehog | small | 11,844, 3,970, 826 | 779, 250, 74 |
| Snail | small | 10,748, 2,838, 936 | 611, 206, 73 |
| Bird bath | large | 12,858, 4,268, 1,220 | 2,260, 723, 210 |
| Sprinkler | large | 9,572, 3,460, 1,412 | 2,125, 677, 193 |
| Hose sprinkler | large | 10,600, 2,940, 1,090 | 1,029, 459, 174 |
| Topiary | large | 19,866, 6,256, 2,442 | 2,005, 694, 242 |
| Lawn mower | large | 26,868, 6,352, 2,052 | 2,515, 758, 199 |
| Cold frame | large | 5,312, 2,032, 1,072 | 2,172, 777, 241 |
| Compost bin | large | 8,000, 2,644, 960 | 2,744, 941, 231 |
| Barbecue | large | 11,180, 4,070, 1,794 | 2,502, 803, 211 |
| Sun lounger | large | 10,732, 2,576, 988 | 2,406, 832, 218 |
| Hedge | large | 16,688, 6,950, 3,132 | 640, 291, 124 |
| Rose arch | large | 40,660, 13,496, 3,958 | 3,146, 959, 266 |
| Raised bed | large | 10,748, 4,524, 2,520 | 3,362, 1,020, 291 |
| Garden swing | large | 20,400, 5,476, 2,872 | 2,994, 939, 251 |
| Ride on mower | large | 31,036, 7,828, 2,636 | 2,691, 761, 193 |
| Garden pond | large | 18,918, 5,592, 3,843 | 2,429, 779, 272 |
| Greenhouse | large | 21,240, 7,712, 2,856 | 2,802, 947, 242 |
| Summer house | large | 41,064, 10,012, 4,000 | 3,415, 952, 276 |
| Cherry tree | large | 43,088, 13,730, 3,837 | 2,115, 682, 260 |
| Shed | landmark | 64,296, 27,098, 8,744 | 7,505, 3,681, 1,016 |
