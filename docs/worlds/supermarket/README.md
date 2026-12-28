# Supermarket

The Supermarket's Signature Mechanic is stacked shelves that topple, and its Landmark is the Delivery lorry. Stacks stand still until the hole gets far enough under one, and then everything above comes down and scatters. The Levels are data in [`packages/levels/worlds/supermarket`](../../../packages/levels/worlds/supermarket/), and [`topple`](../../../packages/levels/README.md#mechanics) has its own stability and scatter in each of them.

![The start of the Finale on a desktop and a phone, with the Delivery lorry in view](finale.jpg)

## Levels

| Level | Seconds | Tiers | Targets | Objects | Of which stand on others |
|---|---|---|---|---|---|
| 1. Fruit and veg | 90 | 3 | watermelon, fruit stand | 77 | 24 |
| 2. The tin aisle | 90 | 3 | trolley, shelf | 122 | 59 |
| 5. The shopping list | 120 | 4 | milk carton, bread loaf, cheese, checkout | 164 | 77 |
| 8. The stockroom | 120 | 5 | pallet rack, deli counter | 187 | 101 |
| 10. The big delivery, the Finale | 150 | 6 | delivery lorry | 241 | 109 |

A Level downloads only what it draws. `pnpm worlds:check` shows how much all ten take at each quality.

![Plans of the five designed Levels, coloured by the Tier at which each object fits](levels.jpg)

**1. Fruit and veg.** Shelves of goods and a pyramid of tins stand well apart, no more than two shelves high, and what falls lands close by. The fruit stands only fit at the last Tier, so there is time to find out what makes a stack topple. The Bot cleared it with 67%, 64%, 68%, 68%, 69% of the time left, with seeds 606 to 610.

**2. The tin aisle.** The shelves are Targets themselves, so every one has to come down. The Magnet by the tallest shelves pulls in what they drop, but isn't needed. The Bot cleared it with 63%, 67%, 66%, 61%, 62% of the time left, with seeds 707 to 711.

**5. The shopping list.** Sorting, as a shopping list: milk, bread and cheese, each in its own part of the shop, then pay at the checkouts. Nothing on the list stands on a stack, so no Target falls in out of turn. A Radar points to what is next. The Bot cleared it with 42%, 44%, 42%, 45%, 43% of the time left, with seeds 808 to 812.

**8. The stockroom.** Boxes on pallets and on racks 3.6 m high. The hole can bring a load down from a rack long before it can swallow the rack, which is a Target. A Giant and a Freeze are there for anyone who is short of time. The Bot cleared it with 37%, 28%, 21%, 35%, 37% of the time left, with seeds 909 to 913.

**10. The big delivery, the Finale.** The shop is in the south, with forty shelves and seven checkouts, and the loading yard in the north. The Delivery lorry stands in the yard, in view from the start, and is the only Target. The Bot cleared it with 34%, 26%, 30%, 37%, 26% of the time left, with seeds 1010 to 1014.

[`supermarket.test.ts`](../../../packages/levels/test/supermarket.test.ts) also plays each Level to check that its stacks stand still until something disturbs them, that no more than 300 objects are ever moving, and that everything that falls comes to rest on the ground, where the hole can reach it.

## Generated Levels

Levels 3, 4, 6, 7 and 9 were laid out by a script from the patterns in [`supermarket.ts`](../../../packages/levels/src/generator/worlds/supermarket.ts), as the [Levels guide](../../../packages/levels/README.md#generated-levels) explains. They use only the models of the designed Levels. The last column is how much of the time the Bot had left with each of its five seeds.

| Level | Seconds | Tiers | Targets | Objects | Adds | The Bot's time left |
|---|---|---|---|---|---|---|
| 3. Stockroom | 100 | 3 | tin, trolley, pallet | 105 | Sorting | 43%, 49%, 49%, 46%, 50% |
| 4. Cross aisles | 110 | 4 | drinks fridge, checkout | 170 | – | 38%, 41%, 47%, 52%, 45% |
| 6. Special offers | 120 | 4 | shopping basket, flower stand, checkout | 131 | walls | 33%, 29%, 37%, 30%, 38% |
| 7. Market hall | 120 | 5 | pineapple, fruit stand, deli counter | 142 | Sorting | 32%, 39%, 37%, 31%, 33% |
| 9. Long aisles | 135 | 5 | apple crate, checkout, trolley shelter | 184 | walls, Sorting | 30%, 22%, 27%, 29%, 25% |

![Plans of the five generated Levels, coloured by the Tier at which each object fits](generated-levels.jpg)

**3. Stockroom.** Pallets and racks piled with parcels fill the back of the shop. The piles are too large to swallow at first, so the player knocks the parcels down and lives off those.

**4. Cross aisles.** The shelves lie across the shop in long walls with a few ways through. The hole has to go round, or eat its own way through and bring the wall down.

**6. Special offers.** Pyramids of tins and crates stand on an open floor. Each one is a feast for a small hole, if it comes from the side where the fall leaves the goods within reach.

**7. Market hall.** Counters and stands make a ring round the start, with short shelves pointing outwards like spokes. Going round is quick, and each spoke is a stack to topple.

**9. Long aisles.** Tall shelves run from north to south on both sides of the start. Undermining the end of a row brings down one stack at a time, and the goods scatter along the aisle.

The five patterns that the first ten Levels choose from, each as the script lays it out for an early, a middle and a late Course:

![Plans of every pattern in Courses 3, 46 and 97](patterns.jpg)

### Levels 11 to 100

The first Levels of a block add nothing, and its last is a Finale with the Landmark.

| Levels | Size | Seconds | Objects | The Bot's time left |
|---|---|---|---|---|
| 11 to 20 | 37 × 33 to 75 × 62 m | 105 to 160 | 127 to 220 | 48% to 30% |
| 21 to 30 | 39 × 34 to 75 × 63 m | 110 to 160 | 125 to 259 | 45% to 25% |
| 31 to 40 | 42 × 36 to 76 × 63 m | 110 to 165 | 129 to 234 | 46% to 28% |
| 41 to 50 | 44 × 38 to 77 × 64 m | 115 to 165 | 138 to 259 | 42% to 26% |
| 51 to 60 | 46 × 40 to 77 × 64 m | 120 to 170 | 146 to 249 | 40% to 23% |
| 61 to 70 | 49 × 42 to 78 × 65 m | 125 to 170 | 152 to 256 | 43% to 23% |
| 71 to 80 | 51 × 43 to 79 × 65 m | 125 to 175 | 158 to 262 | 38% to 22% |
| 81 to 90 | 53 × 45 to 79 × 66 m | 130 to 175 | 178 to 270 | 41% to 20% |
| 91 to 100 | 56 × 47 to 80 × 66 m | 135 to 180 | 175 to 277 | 37% to 25% |

Four more patterns join the first five, one in every second block:

| Pattern | Levels | How it plays |
|---|---|---|
| Pinwheel | 11, 17, 23, 29, 32, 36, 43, 49, 59, 67, 73, 87, 94 | Short aisles turn this way and that like the sails of a windmill. No two ends point at each other, so there is always another stack to undermine just round the corner. |
| Checkout rush | 31, 39, 45, 52, 61, 68, 76, 85, 91 | A long line of checkouts crosses the shop, with trolleys queueing at each. The groceries are all behind it, so the hole eats its way along the shelves before it can clear the tills. |
| Shop within a shop | 51, 57, 65, 78, 93 | Shelves close off a square round the start, open only at its corners. The hole can live off the inside for a while, then leave by a corner or straight through the shelves. |
| Seasonal avenue | 71, 79, 86, 97 | Pyramids line an avenue from one end of the shop to the other, with shelves behind them. Each pyramid falls into the avenue, so a run down the middle meets one spill after another. |

| The others | Levels |
|---|---|
| Long aisles | 12, 18, 24, 30, 37, 48, 54, 62, 69, 84, 92, 98 |
| Cross aisles | 13, 19, 25, 38, 44, 50, 58, 66, 75, 81, 100 |
| Special offers | 14, 20, 26, 33, 40, 46, 55, 64, 74, 80, 88, 96 |
| Stockroom | 15, 21, 27, 35, 41, 47, 56, 63, 72, 82, 89, 95 |
| Market hall | 16, 22, 28, 34, 42, 53, 60, 70, 77, 83, 90, 99 |

![Plans of an early, a middle and a late Level with each of the four new patterns](later-levels.jpg)

## Stacks

![A stack of shelves before, during and after it topples](topple.jpg)

## Landmark

The Delivery lorry is 7.4 m long and 4 m tall. It fits at the sixth Tier and not at the fifth, which [`delivery-lorry.test.ts`](../../../packages/simulation/test/delivery-lorry.test.ts) checks from many directions. It slides to the middle of the hole, stays level and goes down in about a second.

![The Delivery lorry going down at the sixth Tier](delivery-lorry-falls.jpg)

## Objects

36 kinds and the Delivery lorry. 11 are reused from the Farmyard and the City: apple crate, cabbage, car, flower tub, litter bin, parcel, pumpkin, skip, sweetcorn, traffic cone and van. The other 26, and the shop wall that stands around the Levels, were made for this World by Claude Code, so all are original work and need no credit. Sizes are in metres, and mass is the volume of the shape. Each name links to pictures of it from every side, at each level of detail, at the closest view on a desktop and a phone, and with its collision shape.

"Moves" is how a kind moves while it stands, which is only drawn.

| First Tier | Kind | Width × height × depth | Shape | Material | Mass | Moves | Levels |
|---|---|---|---|---|---|---|---|
| 1 | [Tin](models/tin.jpg) | 0.5 × 0.6 × 0.5 | cylinder | metal | 0.1 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Ice cream tub](models/ice-cream-tub.jpg) | 0.6 × 0.45 × 0.6 | cylinder | plastic | 0.1 |  | 2, 5, 10 |
| 1 | [Drinks bottle](models/drinks-bottle.jpg) | 0.4 × 1.1 × 0.4 | cylinder | plastic | 0.1 |  | 1, 2, 4, 5, 6, 8, 9, 10 |
| 1 | [Milk carton](models/milk-carton.jpg) | 0.42 × 0.86 × 0.42 | box | soft | 0.2 |  | 1, 2, 3, 4, 5, 6, 10 |
| 1 | [Cereal box](models/cereal-box.jpg) | 0.6 × 0.85 × 0.3 | box | soft | 0.2 |  | 1, 2, 3, 4, 5, 8, 9, 10 |
| 1 | [Bread loaf](models/bread-loaf.jpg) | 0.85 × 0.5 × 0.48 | box | soft | 0.2 |  | 2, 3, 4, 5, 8, 10 |
| 1 | [Cheese](models/cheese.jpg) | 0.84 × 0.4 × 0.84 | cylinder | soft | 0.2 |  | 2, 4, 5, 6, 7, 8, 10 |
| 1 | [Watermelon](models/watermelon.jpg) | 0.8 × 0.8 × 0.8 | sphere | soft | 0.3 |  | 1, 5, 6, 7, 8, 9, 10 |
| 1 | [Kitchen roll](models/kitchen-roll.jpg) | 0.84 × 0.6 × 0.56 | box | soft | 0.3 |  | 2, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Pineapple](models/pineapple.jpg) | 0.6 × 1.15 × 0.6 | cylinder | soft | 0.3 |  | 1, 2, 5, 6, 7, 8, 10 |
| 1 | [Shopping basket](models/shopping-basket.jpg) | 0.95 × 0.62 × 0.66 | box | plastic | 0.4 |  | 1, 2, 4, 5, 6, 8, 10 |
| 1 | [Wet floor sign](models/wet-floor-sign.jpg) | 0.62 × 1.05 × 0.62 | box | plastic | 0.4 |  | 1, 2, 5, 8, 10 |
| 1 | [Traffic cone](../city/models/traffic-cone.jpg) (reused) | 0.8 × 1 × 0.8 | cylinder | plastic | 0.5 |  | 3, 8, 10 |
| 1 | [Parcel](../city/models/parcel.jpg) (reused) | 0.9 × 0.7 × 0.8 | box | soft | 0.5 |  | 2, 3, 5, 6, 8, 10 |
| 1 | [Cabbage](../farmyard/models/cabbage.jpg) (reused) | 1 × 1 × 1 | sphere | soft | 0.5 |  | 1, 3, 4, 5, 6, 7, 10 |
| 1 | [Litter bin](../city/models/litter-bin.jpg) (reused) | 0.8 × 1.2 × 0.8 | cylinder | wood | 0.6 |  | 3, 6, 7, 8, 9, 10 |
| 1 | [Apple crate](../farmyard/models/apple-crate.jpg) (reused) | 1.1 × 0.85 × 0.9 | box | wood | 0.8 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Pumpkin](../../model-style-guide/pumpkin.jpg) (reused) | 1.2 × 1.2 × 1.2 | sphere | soft | 0.9 |  | 1, 3, 5, 6, 7, 9, 10 |
| 1 | [Flower tub](../city/models/flower-tub.jpg) (reused) | 1.2 × 1.1 × 1.2 | cylinder | stone | 1.2 | sway | 10 |
| 1 | [Sweetcorn](../farmyard/models/sweetcorn.jpg) (reused) | 1 × 2.1 × 1 | cylinder | soft | 1.6 | sway | 1 |
| 1 | [Shelf](models/shelf.jpg) | 2.2 × 0.9 × 0.9 | box | wood | 1.8 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Trolley](models/trolley.jpg) | 1.1 × 1.5 × 1.7 | box | metal | 2.8 |  | 1, 2, 3, 5, 6, 7, 8, 10 |
| 2 | [Rocket ride](models/rocket-ride.jpg) | 1.3 × 1.7 × 1.9 | box | metal | 4.2 | rumble | 2, 3, 5, 6, 7, 9, 10 |
| 2 | [Drinks fridge](models/drinks-fridge.jpg) | 1.5 × 2.6 × 1.2 | box | metal | 4.7 |  | 2, 4, 5, 8, 9, 10 |
| 2 | [Flower stand](models/flower-stand.jpg) | 1.9 × 1.9 × 1.4 | box | wood | 5.1 | sway | 1, 2, 3, 4, 5, 6, 7, 9, 10 |
| 3 | [Pallet](models/pallet.jpg) | 2.2 × 1.4 × 1.9 | box | wood | 5.9 |  | 3, 4, 5, 7, 8, 9, 10 |
| 3 | [Chest freezer](models/chest-freezer.jpg) | 3.1 × 1.4 × 1.5 | box | metal | 6.5 |  | 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Skip](../city/models/skip.jpg) (reused) | 1.7 × 1.4 × 2.8 | box | metal | 6.7 |  | 6, 7, 10 |
| 3 | [Fruit stand](models/fruit-stand.jpg) | 2.9 × 1.9 × 1.3 | box | wood | 7.2 | sway | 1, 3, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Car](../city/models/car.jpg) (reused) | 1.8 × 1.6 × 2.9 | box | metal | 8.4 | rumble | 10 |
| 4 | [Checkout](models/checkout.jpg) | 4 × 2.1 × 1.7 | box | plastic | 14.3 |  | 4, 5, 6, 7, 8, 9, 10 |
| 4 | [Forklift](models/forklift.jpg) | 1.7 × 2.7 × 3.2 | box | metal | 14.7 | rumble | 4, 6, 7, 8, 9, 10 |
| 4 | [Van](../city/models/van.jpg) (reused) | 2.1 × 2.4 × 4 | box | metal | 20.2 | rumble | 10 |
| 4 | [Pallet rack](models/pallet-rack.jpg) | 3.8 × 3.6 × 1.6 | box | metal | 21.9 |  | 4, 7, 8, 9, 10 |
| 5 | [Deli counter](models/deli-counter.jpg) | 5.2 × 2.7 × 2.3 | box | stone | 32.3 |  | 7, 8, 9, 10 |
| 5 | [Trolley shelter](models/trolley-shelter.jpg) | 5 × 3 × 2.8 | box | metal | 42.0 |  | 7, 9, 10 |
| 6 | [Delivery lorry](models/delivery-lorry.jpg) | 3.2 × 4 × 7.4 | box | metal | 94.7 | rumble | 10 |

Together with every other model:

![Every model together](set.jpg)

The [example Level "supermarket yard"](../../../packages/levels/examples/supermarket-yard.json) has all of the Supermarket's objects in the game. Run `pnpm dev` and open http://localhost:5280/#examples/supermarket-yard.

![The Level supermarket yard on a desktop and a phone](supermarket-yard.jpg)

[Shop walls](models/shop-wall.jpg) with full shelves stand around each shop floor as scenery. The Finale's yard has offices, shops and trees from the City beyond it, and a road through it.

## Measurements

For high, medium and low detail. All are within [the limits](../../../packages/models/limits.json), which CI checks. Textures are 1024, 512 and 256 pixels for small models, 2048, 1024 and 512 for large ones, and 3072, 2048 and 1024 for the Landmark.

| Model | Category | Triangles | Kilobytes |
|---|---|---|---|
| Tin | small | 9,580, 2,432, 732 | 738, 232, 64 |
| Ice cream tub | small | 4,500, 1,542, 785 | 561, 203, 68 |
| Drinks bottle | small | 4,282, 1,257, 276 | 544, 168, 45 |
| Milk carton | small | 3,380, 1,356, 172 | 667, 203, 51 |
| Cereal box | small | 4,804, 1,564, 364 | 744, 213, 46 |
| Bread loaf | small | 5,692, 1,680, 692 | 659, 200, 69 |
| Cheese | small | 11,580, 2,204, 884 | 706, 198, 68 |
| Watermelon | small | 6,604, 2,306, 768 | 364, 129, 51 |
| Kitchen roll | small | 7,988, 2,760, 932 | 762, 247, 71 |
| Pineapple | small | 11,684, 3,788, 944 | 845, 234, 61 |
| Shopping basket | small | 7,348, 2,082, 976 | 915, 188, 61 |
| Wet floor sign | small | 3,260, 668, 460 | 676, 152, 46 |
| Shelf | large | 24,836, 6,001, 1,708 | 3,198, 817, 175 |
| Trolley | large | 19,084, 5,533, 1,648 | 2,512, 926, 250 |
| Rocket ride | large | 18,520, 5,588, 3,336 | 2,455, 688, 218 |
| Drinks fridge | large | 28,856, 3,972, 2,208 | 2,528, 532, 157 |
| Flower stand | large | 32,236, 9,251, 3,297 | 3,244, 883, 267 |
| Pallet | large | 18,852, 5,892, 2,244 | 3,115, 863, 190 |
| Chest freezer | large | 27,072, 8,280, 2,244 | 2,762, 738, 162 |
| Fruit stand | large | 18,864, 8,836, 3,520 | 3,244, 964, 254 |
| Checkout | large | 17,040, 4,554, 1,792 | 2,754, 709, 172 |
| Forklift | large | 29,416, 6,172, 2,444 | 2,748, 722, 186 |
| Pallet rack | large | 28,780, 10,240, 3,088 | 3,207, 857, 219 |
| Deli counter | large | 30,780, 12,214, 3,844 | 2,749, 864, 220 |
| Trolley shelter | large | 44,272, 12,688, 3,448 | 2,494, 941, 251 |
| Delivery lorry | landmark | 105,000, 27,616, 9,904 | 6,228, 2,660, 770 |
| Shop wall | large | 43,016, 13,408, 2,484 | 2,943, 868, 169 |
