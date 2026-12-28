# Kitchen

The Kitchen's Signature Mechanic is heat, and its Landmark is the Fridge. Pans and cookers heat up and cool down again and again. A hole that touches one while it is hot Shrinks for a few seconds, so the player waits for it to cool and then swallows it. The Levels are data in [`packages/levels/worlds/kitchen`](../../../packages/levels/worlds/kitchen/), and [`heat`](../../../packages/levels/README.md#mechanics) has its own kinds, times and strength in each of them.

![The start of the Finale on a desktop and a phone, with the Fridge in view](finale.jpg)

## Levels

| Level | Seconds | Tiers | Targets | Objects | What heats up |
|---|---|---|---|---|---|
| 1. Breakfast time | 90 | 3 | teapot, saucepan, breakfast table | 71 | 3 saucepans, together |
| 2. Baking day | 90 | 3 | jelly, frying pan, stand mixer | 106 | 6 frying pans, one after another |
| 5. Sunday lunch | 120 | 4 | stockpot, dining table | 149 | stockpots, saucepans, frying pans |
| 8. The busy kitchen | 120 | 5 | cooker, dresser | 189 | cookers and every pan |
| 10. The great Fridge, the Finale | 150 | 6 | fridge | 239 | both kinds of cooker and every pan |

A Level downloads only what it draws. `pnpm worlds:check` shows how much all ten take at each quality.

![Plans of the five designed Levels, coloured by the Tier at which each object fits, with a red ring round what heats up](levels.jpg)

**1. Breakfast time.** Three saucepans stand on a wooden board in one corner, away from everything else, and heat up together. They are Targets, so the first heat can be watched from a safe place and then waited out. The Bot cleared it with 75%, 73%, 74%, 75%, 66% of the time left, with seeds 301 to 305.

**2. Baking day.** Six frying pans stand in a row between the hole and the stand mixers. Each heats up a moment after the one before, so there is always a gap to go through. The Bot cleared it with 51%, 42%, 53%, 52%, 46% of the time left, with seeds 311 to 315.

**5. Sunday lunch.** Hot stockpots stand round the dining table, behind a line of saucepans that keep their own, quicker time. A Magnet lies in the far corner. The Bot cleared it with 41%, 39%, 41%, 41%, 34% of the time left, with seeds 321 to 325.

**8. The busy kitchen.** The cookers are Targets and heat up one after another, and hot pans stand between them and the rest of the room. There are a Freeze and a Giant to find. The Bot cleared it with 27%, 40%, 40%, 32%, 28% of the time left, with seeds 331 to 335.

**10. The great Fridge, the Finale.** The Fridge stands on a rug between two range cookers, and there is something hot on every way to it. There are a Magnet and a Freeze. There is no Giant, because at the fifth Tier it would make the hole wide enough for the Fridge. The Bot cleared it with 30%, 32%, 23%, 27%, 20% of the time left, with seeds 341 to 345.

The Bot used no Power-ups. [`kitchen.test.ts`](../../../packages/levels/test/kitchen.test.ts) also checks that every heat is announced for at least two seconds, and that everything hot is cool for longer than it is hot.

![The closest view of Levels 1, 2, 5 and 8 on a desktop and a phone](closest.jpg)

## Generated Levels

Levels 3, 4, 6, 7 and 9 were laid out by a script from the patterns in [`kitchen.ts`](../../../packages/levels/src/generator/worlds/kitchen.ts), as the [Levels guide](../../../packages/levels/README.md#generated-levels) explains. They use only the models of the designed Levels. The last column is how much of the time the Bot had left with each of its five seeds.

| Level | Seconds | Tiers | Targets | Objects | Adds | The Bot's time left |
|---|---|---|---|---|---|---|
| 3. Cooking line | 100 | 3 | microwave, stockpot | 98 | – | 40%, 53%, 53%, 40%, 53% |
| 4. Islands | 110 | 4 | toaster, stockpot, cooker | 117 | Weight | 42%, 42%, 42%, 42%, 42% |
| 6. Big breakfast | 120 | 4 | breakfast table, dining table | 139 | – | 36%, 36%, 33%, 36%, 39% |
| 7. Pantry | 120 | 5 | saucepan, dresser, range cooker | 142 | Sorting | 34%, 40%, 22%, 39%, 39% |
| 9. Dining room | 135 | 5 | dining table, kitchen island | 164 | Weight | 27%, 38%, 23%, 35%, 8% |

![Plans of the five generated Levels, coloured by the Tier at which each object fits](generated-levels.jpg)

**3. Cooking line.** Cookers and pans stand in long lines, and each line heats up from one end to the other. The player follows the heat along instead of waiting for it.

**4. Islands.** Rings of hot pans guard small feasts on separate islands. Each ring can only be entered while its pans are cool, so the player plans which island comes next.

**6. Big breakfast.** The tables stand in a wide circle round the start, and the pans in another inside it. Every way out leads between two pans, so timing matters from the first bite.

**7. Pantry.** Food stands in close rows like a store cupboard, with a few pans among it. Growing is quick, but hurrying down a row can lead straight into something hot.

**9. Dining room.** Tables with chairs round them stand on an open floor, and hot pans wait in the aisles. The way between two tables is only safe at the right moment.

The five patterns that the first ten Levels choose from, each as the script lays it out for an early, a middle and a late Course:

![Plans of every pattern in Courses 3, 46 and 97](patterns.jpg)

### Levels 11 to 100

The first Levels of a block add nothing, and its last is a Finale with the Landmark.

| Levels | Size | Seconds | Objects | The Bot's time left |
|---|---|---|---|---|
| 11 to 20 | 42 × 39 to 71 × 62 m | 105 to 160 | 117 to 220 | 46% to 29% |
| 21 to 30 | 44 × 40 to 72 × 63 m | 110 to 160 | 122 to 226 | 47% to 25% |
| 31 to 40 | 45 × 41 to 73 × 63 m | 110 to 165 | 129 to 234 | 46% to 29% |
| 41 to 50 | 47 × 43 to 74 × 64 m | 115 to 165 | 139 to 242 | 43% to 28% |
| 51 to 60 | 50 × 44 to 76 × 64 m | 120 to 170 | 148 to 249 | 47% to 24% |
| 61 to 70 | 52 × 46 to 77 × 65 m | 125 to 170 | 159 to 256 | 43% to 24% |
| 71 to 80 | 54 × 47 to 78 × 65 m | 125 to 175 | 158 to 262 | 40% to 25% |
| 81 to 90 | 56 × 49 to 79 × 66 m | 130 to 175 | 167 to 270 | 40% to 22% |
| 91 to 100 | 59 × 51 to 80 × 66 m | 135 to 180 | 175 to 277 | 36% to 24% |

Four more patterns join the first five, one in every second block:

| Pattern | Levels | How it plays |
|---|---|---|
| Hot border | 11, 17, 23, 29, 35, 41, 47, 53, 60, 67, 89, 96 | Food covers the middle of the floor, and pans stand in a frame all round it. The first half is a calm feast, and then the hole has to leave through the heat. |
| Chequerboard | 31, 38, 45, 59, 68, 75, 81, 93, 99 | The floor is a chequerboard, with a pan on every other square and food on the rest. Any straight line meets a pan sooner or later, so the way through is always at a slant. |
| Two kitchens | 51, 57, 65, 74, 82, 88, 97 | Everything hot is in one half and the tables are in the other, with a row of dressers between them. The cool half is soon eaten up, and the rest of the time belongs to the hot one. |
| Spiral | 71, 77, 84, 92 | Pans wind outwards from the start in a spiral, and a trail of food runs beside them. Following the food leads all the way out, and every shortcut goes between two pans. |

| The others | Levels |
|---|---|
| Dining room | 12, 18, 24, 30, 36, 42, 48, 54, 63, 69, 76, 83, 90, 98 |
| Cooking line | 13, 19, 25, 32, 40, 49, 58, 64, 70, 79, 87 |
| Islands | 14, 20, 26, 34, 43, 50, 56, 66, 78, 91, 100 |
| Pantry | 15, 21, 27, 33, 39, 46, 55, 62, 72, 80, 86, 95 |
| Big breakfast | 16, 22, 28, 37, 44, 52, 61, 73, 85, 94 |

![Plans of an early, a middle and a late Level with each of the four new patterns](later-levels.jpg)

## The heat

A yellow notice and a sound give the warning, and a ring that closes round each pan shows how long is left. Then the pan is hot: spiky flames lie round it, it glows, thick steam rises and it sizzles, so nothing depends on colour alone. A hole that touches it Shrinks, a badge counts the seconds, and the hole then returns to its Tier. A cool pan is an object like any other, which can be swallowed if it fits.

![The warning, the heat and a hole that touched it, on a desktop and a phone](heat.jpg)

## The Fridge

It fits at the sixth Tier and not at the fifth. It slides upright to the middle of the hole and goes down in just over a second.

![The Fridge going down at the sixth Tier](fridge-falls.jpg)

## Objects

34 kinds and the Fridge. 7 are reused from the Farmyard and the School; the other 27 and the Fridge were made for this World by Claude Code, so all are original work and need no credit. Sizes are in metres, and mass is the volume of the shape. Each name links to pictures of it from every side, at each level of detail, at the closest view on a desktop and a phone, and with its collision shape.

"Moves" is how a kind moves while it stands, which is only drawn.

| First Tier | Kind | Width × height × depth | Shape | Material | Mass | Moves | Levels |
|---|---|---|---|---|---|---|---|
| 1 | [Pepper mill](models/pepper-mill.jpg) | 0.55 × 1.35 × 0.55 | cylinder | wood | 0.3 |  | 1, 2, 3, 4, 5, 6, 8, 9, 10 |
| 1 | [Rolling pin](models/rolling-pin.jpg) | 2.1 × 0.42 × 0.42 | box | wood | 0.4 |  | 1, 2, 4, 5, 6, 8, 9, 10 |
| 1 | [Bucket](../farmyard/models/bucket.jpg) (reused) | 0.8 × 0.75 × 0.8 | cylinder | metal | 0.4 |  | 2, 3, 5, 6, 7, 8, 10 |
| 1 | [Cupcake](models/cupcake.jpg) | 0.8 × 0.9 × 0.8 | cylinder | soft | 0.5 |  | 1, 2, 3, 4, 5, 7, 8, 9, 10 |
| 1 | [Plates](models/plates.jpg) | 1.1 × 0.5 × 1.1 | cylinder | stone | 0.5 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Lunch box](../school/models/lunch-box.jpg) (reused) | 1 × 0.8 × 0.6 | box | plastic | 0.5 |  | 3, 5, 6, 7, 8, 9, 10 |
| 1 | [Cabbage](../farmyard/models/cabbage.jpg) (reused) | 1 × 1 × 1 | sphere | soft | 0.5 |  | 1, 2, 3, 5, 6, 7, 8, 9, 10 |
| 1 | [Bread](models/bread.jpg) | 1.2 × 0.7 × 0.65 | box | soft | 0.5 |  | 1, 2, 3, 4, 5, 6, 7, 8, 10 |
| 1 | [Cheese board](models/cheese-board.jpg) | 1.1 × 0.65 × 0.8 | box | soft | 0.6 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Cutlery pot](models/cutlery-pot.jpg) | 0.75 × 1.3 × 0.75 | cylinder | metal | 0.6 |  | 1, 2, 3, 4, 5, 6, 8, 9, 10 |
| 1 | [Jelly](models/jelly.jpg) | 1 × 0.8 × 1 | cylinder | soft | 0.6 | jiggle | 1, 2, 3, 4, 5, 6, 8, 9, 10 |
| 1 | [Toaster](models/toaster.jpg) | 1.15 × 0.85 × 0.7 | box | metal | 0.7 |  | 1, 2, 4, 5, 6, 8, 9, 10 |
| 1 | [Mug](models/mug.jpg) | 1.05 × 0.85 × 0.8 | box | stone | 0.7 |  | 1, 2, 3, 4, 5, 6, 8, 9, 10 |
| 1 | [Books](../school/models/books.jpg) (reused) | 1 × 0.9 × 0.8 | box | soft | 0.7 |  | 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Apple crate](../farmyard/models/apple-crate.jpg) (reused) | 1.1 × 0.85 × 0.9 | box | wood | 0.8 |  | 1, 2, 3, 4, 5, 6, 7, 8, 10 |
| 1 | [Pumpkin](../../model-style-guide/pumpkin.jpg) (reused) | 1.2 × 1.2 × 1.2 | sphere | soft | 0.9 |  | 1, 2, 3, 4, 5, 6, 8, 10 |
| 1 | [Kettle](models/kettle.jpg) | 1.1 × 1.1 × 0.9 | box | metal | 1.1 | rumble | 1, 2, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Teapot](models/teapot.jpg) | 1.35 × 0.95 × 0.9 | box | stone | 1.2 |  | 1, 2, 3, 4, 5, 6, 8, 9, 10 |
| 1 | [Saucepan](models/saucepan.jpg) | 1.7 × 0.85 × 1 | box | metal | 1.4 |  | 1, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Pedal bin](models/pedal-bin.jpg) | 1.1 × 1.7 × 1.1 | cylinder | metal | 1.6 |  | 2, 3, 5, 6, 7, 8, 9, 10 |
| 1 | [Sweetcorn](../farmyard/models/sweetcorn.jpg) (reused) | 1 × 2.1 × 1 | cylinder | soft | 1.6 | sway | 2, 3, 4, 5, 6, 8, 9, 10 |
| 2 | [Frying pan](models/frying-pan.jpg) | 2.2 × 0.65 × 1.4 | box | metal | 2.0 |  | 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Microwave](models/microwave.jpg) | 1.9 × 1.15 × 1.3 | box | metal | 2.8 |  | 1, 2, 3, 4, 5, 6, 7, 8, 10 |
| 2 | [Stand mixer](models/stand-mixer.jpg) | 1.1 × 1.65 × 1.9 | box | metal | 3.4 | rumble | 1, 2, 3, 4, 5, 7, 8, 9, 10 |
| 2 | [Kitchen chair](models/kitchen-chair.jpg) | 1.4 × 2.3 × 1.4 | box | wood | 4.5 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Stockpot](models/stockpot.jpg) | 2.6 × 1.9 × 2.2 | box | metal | 10.9 |  | 3, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Washing machine](models/washing-machine.jpg) | 2.2 × 2.5 × 2.1 | box | metal | 11.6 | rumble | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Breakfast table](models/breakfast-table.jpg) | 3.1 × 1.8 × 3.1 | cylinder | wood | 13.6 |  | 1, 2, 3, 5, 6, 8, 9, 10 |
| 4 | [Dining table](models/dining-table.jpg) | 4.6 × 1.9 × 2.2 | box | wood | 19.2 |  | 4, 5, 6, 7, 8, 9, 10 |
| 4 | [Cooker](models/cooker.jpg) | 3.1 × 3.6 × 2.8 | box | metal | 31.2 |  | 4, 8, 10 |
| 4 | [Dresser](models/dresser.jpg) | 4 × 4.6 × 1.8 | box | wood | 33.1 |  | 5, 6, 7, 8, 9, 10 |
| 5 | [Kitchen island](models/kitchen-island.jpg) | 5.4 × 2.6 × 3 | box | wood | 42.1 |  | 7, 9, 10 |
| 5 | [Range cooker](models/range-cooker.jpg) | 4.8 × 4.4 × 3.2 | box | metal | 67.6 |  | 7, 9, 10 |
| 6 | [Larder](models/larder.jpg) | 6.2 × 5.6 × 3.2 | box | wood | 111.1 |  | 10 |
| 6 | [Fridge](models/fridge.jpg) | 5.4 × 7.6 × 4.2 | box | metal | 172.4 | rumble | 10 |

The [kitchen units](models/kitchen-units.jpg) and the [kitchen sink](models/kitchen-sink.jpg) stand beyond each Level's edge as scenery.

Together with every other model:

![Every model together](set.jpg)

The [example Level "kitchen yard"](../../../packages/levels/examples/kitchen-yard.json) has all of the Kitchen's objects in the game. Run `pnpm dev` and open http://localhost:5280/#examples/kitchen-yard.

![The Level kitchen yard on a desktop and a phone](kitchen-yard.jpg)

## Measurements

For high, medium and low detail. All are within [the limits](../../../packages/models/limits.json), which CI checks. Textures are 1024, 512 and 256 pixels for small models, 2048, 1024 and 512 for large ones, and 3072, 2048 and 1024 for the Landmark.

| Model | Category | Triangles | Kilobytes |
|---|---|---|---|
| Rolling pin | large | 1,944, 876, 384 | 1,362, 430, 141 |
| Pepper mill | large | 3,464, 1,644, 512 | 2,956, 884, 256 |
| Bread | small | 3,356, 948, 438 | 616, 179, 61 |
| Cheese board | small | 5,350, 1,272, 432 | 708, 212, 67 |
| Cupcake | small | 10,758, 3,298, 863 | 847, 248, 72 |
| Plates | small | 10,048, 3,616, 832 | 569, 165, 51 |
| Toaster | small | 3,742, 1,135, 512 | 677, 193, 55 |
| Mug | small | 6,124, 2,872, 854 | 740, 219, 65 |
| Cutlery pot | large | 5,888, 2,060, 881 | 2,091, 660, 170 |
| Jelly | small | 5,536, 2,912, 868 | 702, 208, 63 |
| Kettle | small | 5,144, 1,878, 968 | 656, 192, 67 |
| Teapot | large | 6,730, 2,653, 886 | 1,975, 650, 168 |
| Saucepan | large | 6,924, 2,554, 1,020 | 2,216, 707, 191 |
| Pedal bin | large | 4,760, 1,734, 747 | 1,750, 505, 143 |
| Frying pan | large | 9,224, 3,644, 1,600 | 2,225, 709, 204 |
| Microwave | large | 9,090, 2,449, 926 | 2,338, 601, 130 |
| Stand mixer | large | 9,062, 2,865, 1,017 | 2,260, 638, 150 |
| Kitchen chair | large | 6,812, 1,812, 760 | 2,324, 737, 215 |
| Stockpot | large | 13,958, 4,737, 2,417 | 2,350, 645, 205 |
| Washing machine | large | 13,398, 4,121, 1,363 | 2,504, 680, 177 |
| Breakfast table | large | 16,320, 7,516, 2,604 | 3,239, 976, 258 |
| Dining table | large | 18,036, 6,942, 2,859 | 2,895, 918, 252 |
| Cooker | large | 16,266, 5,085, 2,187 | 2,159, 681, 197 |
| Dresser | large | 23,622, 8,705, 2,752 | 2,993, 965, 243 |
| Kitchen island | large | 32,988, 12,216, 3,814 | 3,528, 1,114, 274 |
| Range cooker | large | 27,482, 9,059, 3,950 | 2,452, 824, 236 |
| Larder | large | 27,468, 10,336, 3,606 | 3,356, 1,049, 269 |
| Fridge | landmark | 39,810, 11,779, 4,777 | 4,615, 2,016, 641 |
| Kitchen units | large | 31,756, 10,876, 3,584 | 3,340, 1,013, 255 |
| Kitchen sink | large | 32,940, 10,804, 3,942 | 3,374, 1,005, 271 |
