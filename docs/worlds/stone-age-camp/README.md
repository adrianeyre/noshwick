# Stone Age camp

The Stone Age camp's Signature Mechanic is boulders that must be sorted by size, the smallest first, and its Landmark is the Stone circle. It is in the History Region. It reuses the [`sorting`](../../../packages/levels/README.md#special-rules) Special Rule from the Supermarket. The Levels are data in [`packages/levels/worlds/stone-age-camp`](../../../packages/levels/worlds/stone-age-camp/).

![The start of the Finale on a desktop and a phone](finale.jpg)

## Levels

| Level | Seconds | Tiers | Targets | Objects | Sorting | Ground |
|---|---|---|---|---|---|---|
| 1. Small before medium | 90 | 2 | boulder small, boulder medium | 45 | 2 sizes | meadow and earth |
| 2. The river camp | 90 | 3 | mammoth bone, wild boar, dugout canoe | 81 | none | river, path |
| 5. Three sizes of boulder | 120 | 4 | boulder small, boulder medium, boulder large | 104 | 3 sizes | path |
| 8. The herd | 120 | 5 | giant deer, woolly rhino, mammoth | 126 | none | sand, path |
| 10. The Stone circle, the Finale | 150 | 6 | boulder small, boulder medium, boulder large, stone circle | 206 | 3 sizes, then the Landmark | earth, sand, paths |

The names are only used here: the game numbers its Levels. A Level downloads only what it draws. `pnpm worlds:check` shows how much its Levels take at each quality.

![Plans of the five designed Levels, coloured by the Tier at which each object fits](levels.jpg)

**1. Small before medium.** Four small boulders lie round the start, and two medium ones behind them. The small ones come first. A Magnet lies behind. The Bot cleared it with 75%, 75%, 73%, 74%, 73% of the time left, with seeds 551 to 555.

**2. The river camp.** Dugout canoes lie along the river, and wild boars walk between the river and the tents. There is no order here, because Endless plays this Level. There are a Magnet and a Freeze. The Bot cleared it with 33%, 29%, 31%, 29%, 29% of the time left, with seeds 552 to 556.

**5. Three sizes of boulder.** Five small boulders, three medium and three large lie along a path to the painted rocks, so the order also leads the hole outwards as it grows. There are a Magnet and a Radar. The Bot cleared it with 58%, 56%, 58%, 56%, 54% of the time left, with seeds 553 to 557.

**8. The herd.** Three mammoths, four woolly rhinos and four giant deer stand on the plain. The mammoth bones in the middle are heavy, and the Weight rule lets the hole carry three of them. There are a Giant, a Magnet and a Freeze. The Bot cleared it with 54%, 48%, 49%, 46%, 45% of the time left, with seeds 554 to 558.

**10. The Stone circle, the Finale.** Every boulder comes in its order, and then the Stone circle that they stand round. There are a Magnet, a Freeze and a Radar. There is no Giant, because at the fifth Tier it would make the hole wide enough for the Stone circle. The Bot cleared it with 25%, 30%, 23%, 27%, 18% of the time left, with seeds 555 to 559.

The Bot used no Power-ups. [`other-regions.test.ts`](../../../packages/levels/test/other-regions.test.ts) checks the plan that all of these Worlds share, and that the Bot can still clear each Level.

![The closest view of Levels 1, 2, 5 and 8 on a desktop and a phone](closest.jpg)

## Generated Levels

Levels 3, 4, 6, 7 and 9 were laid out by a script from the patterns in [`stone-age-camp.ts`](../../../packages/levels/src/generator/worlds/stone-age-camp.ts), as the [Levels guide](../../../packages/levels/README.md#generated-levels) explains. They use only the models of the designed Levels. The last column is how much of the time the Bot had left with each of its five seeds.

| Level | Seconds | Tiers | Targets | Objects | Adds | The Bot's time left |
|---|---|---|---|---|---|---|
| 3. Boulder path | 100 | 3 | boulder small, boulder medium, boulder large | 98 | – | 53%, 49%, 52%, 50%, 53% |
| 4. Rings of stone | 110 | 4 | boulder small, boulder medium, boulder large | 114 | – | 51%, 49%, 47%, 48%, 44% |
| 6. River camp | 120 | 4 | boulder small, boulder medium, boulder large | 134 | bombs | 40%, 35%, 35%, 30%, 35% |
| 7. Tent camp | 120 | 5 | boulder small, boulder medium, boulder large | 143 | – | 27%, 30%, 39%, 45%, 36% |
| 9. Three fields | 135 | 5 | boulder small, boulder medium, boulder large | 164 | Weight | 30%, 33%, 31%, 25%, 28% |

![Plans of the five generated Levels, coloured by the Tier at which each object fits](generated-levels.jpg)

**3. Boulder path.** The boulders lie along a path, the small ones at its near end and the large ones at its far end. Following it puts them in their order, and grows the hole on the way.

**4. Rings of stone.** The boulders stand in rings round the start, the smallest inside and the largest outside. The hole can't go wrong as long as it finishes one ring before it goes on to the next.

**6. River camp.** A river runs along one side with canoes drawn up beside it. The small boulders are on the bank and the larger ones inland, so the order leads away from the water.

**7. Tent camp.** Tents stand in circles round their fires, and the boulders lie between the circles. The camps are where the hole grows, and it has to look out for boulders that aren't next on its way through.

**9. Three fields.** Each size of boulder has a field of its own, each on another side of the start. The order is easy to see and long to walk, and what stands between the fields makes the walk worth it.

The five patterns that the first ten Levels choose from, each as the script lays it out for an early, a middle and a late Course:

![Plans of every pattern in Courses 3, 46 and 97](patterns.jpg)

### Levels 11 to 100

The first Levels of a block add nothing, and its last is a Finale with the Landmark.

| Levels | Size | Seconds | Objects | The Bot's time left |
|---|---|---|---|---|
| 11 to 20 | 45 × 39 to 78 × 66 m | 105 to 160 | 115 to 220 | 48% to 27% |
| 21 to 30 | 46 × 41 to 78 × 66 m | 110 to 160 | 122 to 226 | 42% to 25% |
| 31 to 40 | 48 × 42 to 79 × 66 m | 110 to 165 | 137 to 234 | 44% to 25% |
| 41 to 50 | 50 × 44 to 79 × 66 m | 115 to 165 | 137 to 242 | 46% to 24% |
| 51 to 60 | 52 × 45 to 79 × 66 m | 120 to 170 | 144 to 249 | 43% to 24% |
| 61 to 70 | 54 × 46 to 79 × 66 m | 125 to 170 | 155 to 256 | 41% to 26% |
| 71 to 80 | 56 × 48 to 80 × 66 m | 125 to 175 | 158 to 262 | 39% to 22% |
| 81 to 90 | 58 × 49 to 80 × 66 m | 130 to 175 | 177 to 270 | 40% to 25% |
| 91 to 100 | 60 × 51 to 80 × 66 m | 135 to 180 | 175 to 277 | 41% to 20% |

Four more patterns join the first five, one in every second block:

| Pattern | Levels | How it plays |
|---|---|---|
| The great herd | 11, 17, 23, 29, 35, 41, 47, 55, 65, 74, 82, 89, 96 | Here the animals have to be taken by size, from the hedgehogs to the largest of the herd. They stand all mixed up on the plain, and only the order says which of them is next. |
| Painted gallery | 31, 37, 44, 52, 58, 64, 75, 81, 87, 93 | Painted rocks stand in rows, and they are the last of the four sizes to be sorted. The boulders lie in the aisles between them, where the pictures on the rocks help to find the way back. |
| Round village | 51, 59, 68, 77, 84, 91, 100 | Roundhouses stand about a green, with pots and drums at their doors. The boulders were rolled out to the corners, a different size in each, so the hole crosses the green again and again. |
| The rockslide | 71, 78, 85, 94 | All the boulders came down together, and every heap has some of each size in it. A quick hole swallows the wrong one, so for once it pays to go slowly and pick them out. |

| The others | Levels |
|---|---|
| Boulder path | 12, 18, 24, 30, 36, 43, 50, 57, 63, 69, 79, 86, 98 |
| Rings of stone | 13, 19, 25, 33, 42, 49, 56, 62, 80, 95 |
| Tent camp | 14, 20, 26, 32, 39, 48, 61, 70, 76, 88, 97 |
| River camp | 15, 21, 27, 38, 45, 53, 60, 67, 73, 92, 99 |
| Three fields | 16, 22, 28, 34, 40, 46, 54, 66, 72, 83, 90 |

![Plans of an early, a middle and a late Level with each of the four new patterns](later-levels.jpg)

## Sorting the boulders

Each size of boulder has a colour and a painting of its own: red hands on tan stone, a pale deer on brown-grey and a red bull on grey. The painting is on three sides, so one can always be seen from the game's camera. The bar above the game shows the order, and the boulders that are next have an outline. So the order never depends on judging size alone.

A boulder swallowed too soon costs 3 seconds and comes back, as `sorting` does everywhere, so a mistake never makes a Level impossible. [`stone-age-camp.test.ts`](../../../packages/levels/test/stone-age-camp.test.ts) makes that mistake in Levels 1, 5 and 10, and checks that the Bot can still clear them.

## What is from which time

The Stone Age lasted for more than two million years, and this camp gathers things from different parts of it that no one person saw together. Dates are for Europe, and rough.

| From | Things |
|---|---|
| The Ice Age, until about 12,000 years ago | Hide tents, painted rocks and boulders, mammoths and their bones, woolly rhinos |
| The end of the Ice Age and a few thousand years after it | Giant deer |
| After the Ice Age, about 10,000 years ago or later | Dugout canoe |
| The last part, when people farmed, from about 8,000 years ago | Grain pots, axes with a ground stone head, roundhouses, stone circles |
| All or much of it | Campfires, spears with stone points, dried hides, berries, wolves, wild boars and the small animals |

Baskets and drums of skin rot away, so few or none are left from most of that time. The basket and the drum are likely, not certain.

The paintings show animals and hands, as most real ones do. Nobody is drawn as a "caveman": there are no people at all, and the camp shows what people made. There are no dinosaurs, which had died out more than 60 million years before. The stone circle is like many that stand in Europe and isn't a copy of any one.

## The Stone circle

It fits at the sixth Tier and not at the fifth. It is a ring of standing stones, some joined by a stone laid across the top. [`stone-circle.test.ts`](../../../packages/simulation/test/stone-circle.test.ts) checks that, and that it goes down slowly, upright and without sticking.

![The Stone circle going down at the sixth Tier](stone-circle-falls.jpg)

## Objects

24 kinds and the Stone circle. 4 are reused from other Worlds. The rest were made for this World by Claude Code, so all are original work and need no credit. Sizes are in metres, and mass is the volume of the shape. Each name links to pictures of it from every side, at each level of detail, at the closest view on a desktop and a phone, and with its collision shape.

"Moves" is how a kind moves while it stands, which is only drawn.

| First Tier | Kind | Width × height × depth | Shape | Material | Mass | Moves | Levels |
|---|---|---|---|---|---|---|---|
| 1 | [Mammoth bone](models/mammoth-bone.jpg) | 1.2 × 0.3 × 0.46 | box | plastic | 0.2 |  | 1, 2, 3, 5, 6, 7, 8, 9, 10 |
| 1 | [Flint axe](models/flint-axe.jpg) | 0.8 × 1.2 × 0.52 | box | stone | 0.5 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Duck](../farmyard/models/duck.jpg) (reused) | 0.6 × 0.85 × 1 | box | soft | 0.5 | breathe | 1, 2, 3, 4, 6, 9 |
| 1 | [Berry basket](models/berry-basket.jpg) | 0.92 × 0.8 × 0.92 | cylinder | soft | 0.5 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Snail](../garden/models/snail.jpg) (reused) | 0.58 × 0.82 × 1.2 | box | soft | 0.6 | breathe | 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Skin drum](models/skin-drum.jpg) | 0.88 × 1 × 0.88 | cylinder | wood | 0.6 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Hedgehog](../garden/models/hedgehog.jpg) (reused) | 0.85 × 0.75 × 1.15 | box | soft | 0.7 | breathe | 2, 3, 4, 5, 7, 8, 9, 10 |
| 1 | [Toadstool](../garden/models/toadstool.jpg) (reused) | 1 × 0.95 × 1 | cylinder | soft | 0.7 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Grain pot](models/grain-pot.jpg) | 0.94 × 1.08 × 0.94 | cylinder | stone | 0.7 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Boulder small](models/boulder-small.jpg) | 1.2 × 1 × 1.2 | cylinder | stone | 1.1 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Wolf](models/wolf.jpg) | 0.62 × 1.6 × 2 | box | soft | 2.0 | breathe | 1, 2, 3, 4, 5, 6, 8, 9, 10 |
| 2 | [Campfire](models/campfire.jpg) | 1.9 × 1.4 × 1.4 | box | stone | 3.7 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Wild boar](models/wild-boar.jpg) | 0.95 × 1.55 × 2.55 | box | soft | 3.8 | breathe | 2, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Boulder medium](models/boulder-medium.jpg) | 1.8 × 1.55 × 1.55 | box | stone | 4.3 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Spear rack](models/spear-rack.jpg) | 1.9 × 2.2 × 1.1 | box | wood | 4.6 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Hide rack](models/hide-rack.jpg) | 2.45 × 2.3 × 0.8 | box | wood | 4.5 |  | 2, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Dugout canoe](models/dugout-canoe.jpg) | 1.15 × 1 × 5.2 | box | wood | 6.0 |  | 2, 3, 4, 6, 8, 9, 10 |
| 3 | [Boulder large](models/boulder-large.jpg) | 2.5 × 2.3 × 2.1 | box | stone | 12.1 |  | 3, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Hide tent](models/hide-tent.jpg) | 3.1 × 3.42 × 3.1 | cylinder | soft | 25.8 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 4 | [Painted rock](models/painted-rock.jpg) | 3.3 × 3.3 × 1.5 | box | stone | 16.3 |  | 5, 6, 7, 8, 9, 10 |
| 4 | [Woolly rhino](models/woolly-rhino.jpg) | 2 × 2.55 × 4.4 | box | soft | 22.4 | breathe | 4, 6, 7, 8, 9, 10 |
| 4 | [Giant deer](models/giant-deer.jpg) | 2.6 × 4 × 3.4 | box | soft | 35.4 | breathe | 4, 5, 6, 7, 8, 9, 10 |
| 5 | [Mammoth](models/mammoth.jpg) | 2.5 × 4.2 × 5.6 | box | soft | 58.8 | breathe | 7, 8, 9, 10 |
| 5 | [Roundhouse](models/roundhouse.jpg) | 5.4 × 4.85 × 5.4 | cylinder | wood | 111.0 |  | 7, 8, 9, 10 |
| 6 | [Stone circle](models/stone-circle.jpg) | 7.4 × 3.9 × 7.4 | cylinder | stone | 167.6 |  | 10 |

Beyond the edge of the Levels, as scenery, stands [camp cliff](models/camp-cliff.jpg).

The [example Level "stone age camp yard"](../../../packages/levels/examples/stone-age-camp-yard.json) has all of the objects that were made for this World. Run `pnpm dev` and open http://localhost:5280/#examples/stone-age-camp-yard.

![The Level stone age camp yard on a desktop and a phone](stone-age-camp-yard.jpg)

## Measurements

For high, medium and low detail. All are within [the limits](../../../packages/models/limits.json), which `pnpm models:check` checks.

| Model | Category | Triangles | Kilobytes |
|---|---|---|---|
| Mammoth bone | small | 2,600, 900, 260 | 431, 139, 48 |
| Flint axe | small | 3,044, 780, 272 | 708, 223, 60 |
| Berry basket | small | 9,736, 2,760, 972 | 891, 288, 98 |
| Skin drum | small | 4,174, 1,468, 884 | 900, 278, 87 |
| Grain pot | small | 5,108, 1,304, 544 | 855, 227, 72 |
| Boulder small | small | 6,216, 869, 406 | 592, 146, 50 |
| Wolf | large | 13,760, 5,126, 1,454 | 3,593, 1,006, 234 |
| Campfire | large | 10,952, 3,048, 2,010 | 2,499, 760, 228 |
| Wild boar | large | 14,336, 5,038, 1,684 | 3,876, 1,154, 319 |
| Boulder medium | large | 6,390, 839, 367 | 1,748, 489, 148 |
| Spear rack | large | 6,308, 2,382, 1,304 | 2,305, 709, 200 |
| Hide rack | large | 6,732, 2,924, 1,288 | 2,069, 605, 184 |
| Dugout canoe | large | 7,970, 3,032, 1,336 | 2,670, 832, 229 |
| Boulder large | large | 8,361, 2,222, 1,126 | 1,819, 523, 165 |
| Hide tent | large | 13,649, 3,686, 1,865 | 2,296, 688, 211 |
| Painted rock | large | 11,892, 1,858, 619 | 2,505, 686, 198 |
| Woolly rhino | large | 16,948, 5,448, 1,196 | 3,883, 1,163, 296 |
| Giant deer | large | 15,950, 5,430, 1,688 | 3,167, 860, 198 |
| Mammoth | large | 25,368, 7,316, 1,712 | 3,899, 1,144, 269 |
| Roundhouse | large | 18,056, 4,824, 3,072 | 3,727, 932, 257 |
| Stone circle | landmark | 38,736, 8,216, 528 | 7,579, 3,345, 825 |
| Camp cliff | large | 7,992, 2,342, 578 | 2,428, 751, 212 |
