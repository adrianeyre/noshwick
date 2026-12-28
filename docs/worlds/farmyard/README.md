# Farmyard

The second World. Its Signature Mechanic is animals that run away, and its Landmark is the Barn. The Levels are data in [`packages/levels/worlds/farmyard`](../../../packages/levels/worlds/farmyard/), and [`flee`](../../../packages/levels/README.md#mechanics) is set differently for each kind of animal in each of them.

![The start of the Finale on a desktop and a phone, with the Barn in view](finale.jpg)

## Levels

| Level | Seconds | Tiers | Targets | Objects |
|---|---|---|---|---|
| 1. The hen yard | 90 | 3 | chicken, pumpkin | 44 |
| 2. The paddock | 90 | 3 | sheep, chicken | 62 |
| 5. The kitchen garden | 120 | 4 | pig, duck, round bale | 111 |
| 8. The harvest | 120 | 5 | cow, sheep, tractor | 136 |
| 10. The Finale | 150 | 6 | barn | 180 |

A Level downloads only what it draws. `pnpm worlds:check` shows how much all ten take at each quality.

### 1. The hen yard

Slow hens in the open teach that animals run, tire and can be cornered.

The Bot cleared it with 80%, 78%, 78%, 78%, 78% of the time left, with seeds 11 to 15.

![Level 1 from above](level-1.jpg)

### 2. The paddock

A quicker flock behind a fence with two gaps, and hens on the other side of the lane.

The Bot cleared it with 73%, 74%, 74%, 72%, 68% of the time left, with seeds 21 to 25.

![Level 2 from above](level-2.jpg)

### 5. The kitchen garden

Pigs run fast among the beds, with fences to corner them against. Ducks run too.

The Bot cleared it with 58%, 56%, 54%, 60%, 55% of the time left, with seeds 31 to 35.

![Level 5 from above](level-5.jpg)

### 8. The harvest

Cattle run fastest of all and fit from the third Tier, sheep and pigs graze by the mud, and the tractors need the fourth.

The Bot cleared it with 31%, 39%, 37%, 35%, 40% of the time left, with seeds 41 to 45.

![Level 8 from above](level-8.jpg)

### 10. The Finale

The whole farm. Everything is food for growing until the Barn, the only Target, fits.

The Bot cleared it with 47%, 52%, 39%, 20%, 49% of the time left, with seeds 51 to 55.

![Level 10 from above](level-10.jpg)

## Generated Levels

Levels 3, 4, 6, 7 and 9 were laid out by a script from the patterns in [`farmyard.ts`](../../../packages/levels/src/generator/worlds/farmyard.ts), as the [Levels guide](../../../packages/levels/README.md#generated-levels) explains. They use only the models of the designed Levels. The last column is how much of the time the Bot had left with each of its five seeds.

| Level | Seconds | Tiers | Targets | Objects | Adds | The Bot's time left |
|---|---|---|---|---|---|---|
| 3. Paddocks | 100 | 3 | pig, cow | 98 | – | 68%, 66%, 66%, 65%, 64% |
| 4. Open pasture | 110 | 4 | sheep, round bale, tractor | 111 | walls | 56%, 61%, 56%, 55%, 63% |
| 6. Stackyard | 120 | 4 | pitchfork, cow, tractor | 145 | – | 43%, 50%, 46%, 42%, 46% |
| 7. Crop fields | 120 | 5 | sheep, round bale, silo | 147 | a gate and its keys, walls | 43%, 40%, 35%, 38%, 49% |
| 9. Orchard | 135 | 5 | pumpkin, cow, windmill | 174 | walls | 36%, 36%, 35%, 34%, 41% |

![Plans of the five generated Levels, coloured by the Tier at which each object fits](generated-levels.jpg)

**3. Paddocks.** The animals live in pens with gaps in the fence. The hole can corner them there, but whatever gets out through a gap has the whole farm to run in.

**4. Open pasture.** Herds stand on open grass with hardly any cover, so every animal is a chase. Going round a herd to drive it into a corner is quicker than following it.

**6. Stackyard.** Lines of bales make lanes that lead away from the start. Pigs and sheep run along the lanes, so the player chooses which end to come in from.

**7. Crop fields.** Fields of crops with tracks between them. The rows give a quick start, and the animals wait in the tracks, where they have a long way to run.

**9. Orchard.** Trees stand in rows, with chickens and ducks loose between the trunks. The birds dodge behind trees that the hole can only pass until it has grown enough to take them.

The five patterns that the first ten Levels choose from, each as the script lays it out for an early, a middle and a late Course:

![Plans of every pattern in Courses 3, 46 and 97](patterns.jpg)

### Levels 11 to 100

The first Levels of a block add nothing, and its last is a Finale with the Landmark.

| Levels | Size | Seconds | Objects | The Bot's time left |
|---|---|---|---|---|
| 11 to 20 | 38 × 37 to 68 × 61 m | 105 to 160 | 124 to 220 | 52% to 35% |
| 21 to 30 | 40 × 38 to 69 × 61 m | 110 to 160 | 125 to 226 | 54% to 30% |
| 31 to 40 | 42 × 40 to 71 × 62 m | 110 to 165 | 129 to 255 | 53% to 32% |
| 41 to 50 | 44 × 41 to 72 × 63 m | 115 to 165 | 146 to 242 | 52% to 30% |
| 51 to 60 | 46 × 43 to 74 × 63 m | 120 to 170 | 145 to 249 | 46% to 28% |
| 61 to 70 | 49 × 44 to 75 × 64 m | 125 to 170 | 152 to 278 | 46% to 27% |
| 71 to 80 | 51 × 46 to 77 × 65 m | 125 to 175 | 158 to 281 | 45% to 32% |
| 81 to 90 | 54 × 48 to 78 × 65 m | 130 to 175 | 167 to 270 | 45% to 30% |
| 91 to 100 | 57 × 50 to 80 × 66 m | 135 to 180 | 175 to 277 | 41% to 23% |

Four more patterns join the first five, one in every second block:

| Pattern | Levels | How it plays |
|---|---|---|
| Sunflower maze | 11, 17, 23, 29, 35, 41, 49, 55, 61, 68, 75, 81, 92 | Sunflowers and corn stand in squares, one within another, with gaps on different sides. An animal that runs into the maze has to come out through a gap, where the hole can wait. |
| Market day | 31, 37, 43, 50, 56, 63, 69, 82, 88, 96 | Animals wait in small pens along the north, and carts and crates stand in rows to the south. The player loads up among the carts and then opens the pens one by one. |
| Harvest | 51, 58, 64, 76, 83, 89, 97 | Bales lie in slanting lines over one great field, just as the baler left them. Animals graze between the lines and run along them, so the hole does best by coming across. |
| Farmhouse green | 71, 79, 85, 94, 100 | Buildings and machines stand round a green, each with a small flock of its own behind it. Every flock runs outwards and round the back, so the player picks one and goes round the other way. |

| The others | Levels |
|---|---|
| Crop fields | 12, 18, 24, 30, 36, 44, 59, 67, 73, 84, 90, 98 |
| Paddocks | 13, 19, 25, 33, 42, 48, 54, 60, 72, 78, 91 |
| Open pasture | 14, 20, 26, 32, 38, 45, 57, 66, 74, 87, 93, 99 |
| Orchard | 15, 21, 27, 39, 46, 52, 65, 77, 95 |
| Stackyard | 16, 22, 28, 34, 40, 47, 53, 62, 70, 80, 86 |

![Plans of an early, a middle and a late Level with each of the four new patterns](later-levels.jpg)

## Objects

28 kinds and the Barn. Five are reused from the [Reference Set](../../model-style-guide/README.md#the-reference-set); the other 24 were made for this World by Claude Code, so all are original work and need no credit. Sizes are in metres, and mass is the volume of the shape. Each name links to pictures of it from every side, at each level of detail, at the closest view on a desktop and a phone, and with its collision shape.

| First Tier | Kind | Collision shape | Material | Moves while standing | Levels |
|---|---|---|---|---|---|
| 1 | [Apple crate](models/apple-crate.jpg) | Box 1.1 × 0.85 × 0.9 | wood |  | 1, 2, 3, 4, 5, 6, 8, 9, 10 |
| 1 | [Beehive](models/beehive.jpg) | Cylinder 1 across, 1.15 high | soft |  | 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Bucket](models/bucket.jpg) | Cylinder 0.8 across, 0.75 high | metal |  | 1, 2, 3, 4, 5, 6, 8, 9, 10 |
| 1 | [Cabbage](models/cabbage.jpg) | Sphere 1 across | soft |  | 2, 3, 4, 5, 6, 7, 9, 10 |
| 1 | [Chicken](models/chicken.jpg) | Box 0.62 × 0.95 × 0.95 | soft | peck | 1, 2, 3, 8, 10 |
| 1 | [Duck](models/duck.jpg) | Box 0.6 × 0.85 × 1 | soft | breathe | 5, 9, 10 |
| 1 | [Fence](models/fence.jpg) | Box 2.4 × 1.15 × 0.34 | wood |  | 1, 2, 3, 5, 8, 10 |
| 1 | [Milk churn](models/milk-churn.jpg) | Cylinder 0.72 across, 1.2 high | metal |  | 1, 2, 3, 4, 6, 8, 9, 10 |
| 1 | [Pitchfork](models/pitchfork.jpg) | Box 0.62 × 0.14 × 2.1 | wood |  | 2, 3, 4, 5, 6, 8, 9, 10 |
| 1 | [Pumpkin](../../model-style-guide/pumpkin.jpg) (reused) | Sphere 1.2 across | soft |  | 1, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Scarecrow](models/scarecrow.jpg) | Box 1.6 × 2.2 × 0.72 | soft | sway | 1, 2, 5, 7, 8, 9, 10 |
| 1 | [Sheep](../../model-style-guide/sheep.jpg) (reused) | Box 0.95 × 1.25 × 1.5 | soft | breathe | 2, 3, 4, 6, 7, 8, 10 |
| 1 | [Sunflower](models/sunflower.jpg) | Cylinder 0.95 across, 2.1 high | soft | sway | 1, 3, 5, 6, 7, 8, 9, 10 |
| 1 | [Sweetcorn](models/sweetcorn.jpg) | Cylinder 1 across, 2.1 high | soft | sway | 4, 5, 6, 7, 8, 10 |
| 1 | [Watering can](models/watering-can.jpg) | Box 0.75 × 0.9 × 1.25 | metal |  | 1, 2, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Hay bale](models/hay-bale.jpg) | Box 1.6 × 1.1 × 1.2 | soft |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Pig](models/pig.jpg) | Box 1 × 1.1 × 1.8 | soft | breathe | 3, 4, 5, 6, 7, 8, 10 |
| 2, or 3 on its side | [Round bale](models/round-bale.jpg) | Cylinder 2.4 across, 1.5 high | soft |  | 5, 8, 10 |
| 2 | [Water trough](models/water-trough.jpg) | Box 1.3 × 0.98 × 2.3 | metal |  | 2, 3, 4, 5, 7, 8, 9, 10 |
| 2 | [Wheelbarrow](models/wheelbarrow.jpg) | Box 1.1 × 1 × 2 | metal |  | 1, 2, 5, 8, 9, 10 |
| 3 | [Apple tree](../../model-style-guide/apple-tree.jpg) (reused) | Cylinder 3.2 across, 4.2 high | wood | sway | 1, 3, 4, 6, 7, 8, 9, 10 |
| 3 | [Chicken coop](../../model-style-guide/chicken-coop.jpg) (reused) | Box 2.2 × 2.5 × 2.6 | wood |  | 1, 2, 3, 6, 7, 10 |
| 3 | [Cow](models/cow.jpg) | Box 1.1 × 1.9 × 2.6 | soft | breathe | 3, 4, 6, 7, 8, 9, 10 |
| 3 | [Water tank](models/water-tank.jpg) | Cylinder 2.6 across, 2.4 high | metal |  | 3, 5, 6, 7, 8, 10 |
| 4 | [Hay trailer](models/hay-trailer.jpg) | Box 2.1 × 1.95 × 3.9 | wood |  | 4, 6, 7, 8, 9, 10 |
| 4 | [Tractor](../../model-style-guide/tractor.jpg) (reused) | Box 2 × 2.4 × 3.4 | metal | rumble | 4, 6, 7, 8, 9, 10 |
| 5 | [Silo](models/silo.jpg) | Cylinder 4.9 across, 6.4 high | metal |  | 7, 9, 10 |
| 5 | [Windmill](models/windmill.jpg) | Box 4.2 × 6.2 × 3.8 | wood |  | 7, 9, 10 |
| 6 | [Barn](models/barn.jpg) | Box 5.6 × 6.8 × 6.2 | wood |  | 10 |

Together with the Reference Set:

![Every model together](set.jpg)

Animals also bounce as they run. Trees, silos, windmills, fences, machinery and, in two Levels, the Barn stand beyond the edge as scenery.

![The closest view on a desktop and a phone](closest.jpg)

![The Barn going down at the sixth Tier](barn-falls.jpg)

## Measurements

For high, medium and low detail. All are within [the limits](../../../packages/models/limits.json), which CI checks.

| Model | Category | Triangles | Texture sizes | Kilobytes |
|---|---|---|---|---|
| Apple crate | small | 10,324, 2,876, 828 | 1024, 512, 256 | 850, 270, 80 |
| Beehive | small | 11,592, 3,714, 624 | 1024, 512, 256 | 1,129, 322, 79 |
| Bucket | small | 4,312, 1,690, 838 | 1024, 512, 256 | 658, 201, 67 |
| Cabbage | small | 7,128, 2,280, 736 | 1024, 512, 256 | 647, 191, 63 |
| Chicken | small | 11,218, 3,727, 996 | 1024, 512, 256 | 870, 259, 77 |
| Duck | small | 11,486, 3,916, 970 | 1024, 512, 256 | 868, 251, 78 |
| Fence | large | 3,684, 1,692, 244 | 2048, 1024, 512 | 2,469, 798, 210 |
| Milk churn | small | 4,392, 1,884, 918 | 1024, 512, 256 | 574, 200, 67 |
| Pitchfork | large | 3,218, 911, 422 | 2048, 1024, 512 | 1,649, 588, 173 |
| Scarecrow | large | 20,592, 8,122, 3,082 | 2048, 1024, 512 | 3,882, 1,132, 295 |
| Sunflower | large | 4,504, 1,442, 858 | 2048, 1024, 512 | 2,048, 755, 235 |
| Sweetcorn | large | 15,104, 3,864, 1,338 | 2048, 1024, 512 | 3,084, 869, 240 |
| Watering can | small | 6,908, 3,486, 803 | 1024, 512, 256 | 646, 195, 62 |
| Hay bale | large | 7,404, 2,616, 888 | 2048, 1024, 512 | 3,723, 1,044, 286 |
| Pig | large | 16,132, 5,076, 2,196 | 2048, 1024, 512 | 2,626, 732, 212 |
| Round bale | large | 12,224, 4,584, 1,800 | 2048, 1024, 512 | 2,839, 833, 238 |
| Water trough | large | 4,060, 1,318, 506 | 2048, 1024, 512 | 3,327, 942, 243 |
| Wheelbarrow | large | 10,508, 3,344, 1,330 | 2048, 1024, 512 | 2,506, 807, 205 |
| Cow | large | 23,942, 7,906, 3,096 | 2048, 1024, 512 | 2,706, 797, 244 |
| Water tank | large | 19,612, 6,982, 2,596 | 2048, 1024, 512 | 2,174, 651, 195 |
| Hay trailer | large | 36,524, 14,740, 3,264 | 2048, 1024, 512 | 3,695, 1,181, 252 |
| Silo | large | 22,812, 8,736, 3,672 | 2048, 1024, 512 | 2,137, 771, 234 |
| Windmill | large | 32,056, 10,702, 3,746 | 2048, 1024, 512 | 3,779, 1,181, 303 |
| Barn | landmark | 69,260, 31,130, 8,944 | 3072, 2048, 1024 | 8,474, 3,956, 1,066 |
