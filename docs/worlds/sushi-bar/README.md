# Sushi bar

The Sushi bar's Signature Mechanic is dishes that ride past on belts, and its Landmark is the Sushi boat. It uses the Airport's [`conveyor`](../../../packages/levels/README.md#mechanics) and no code of its own. What makes it different is that the belts come to the player: they go round the start, and carry small dishes that are worth most early on. The Levels are data in [`packages/levels/worlds/sushi-bar`](../../../packages/levels/worlds/sushi-bar/). It is in the Fun and food Region.

![The start of the Finale on a desktop and a phone](finale.jpg)

## Levels

| Level | Seconds | Tiers | Targets | Objects | Belts | Metres per second |
|---|---|---|---|---|---|---|
| 1. A table for one | 90 | 2 | salmon nigiri, bonsai | 77 | 1, round the start | 1.1 |
| 2. Round and round | 90 | 3 | miso soup, low table | 116 | 2, one inside the other | 1.4 and 1.6 |
| 5. In the order of the menu | 120 | 4 | bonsai, folding screen, noodle cart | 130 | 2 that go round, 1 with an open end | 1.7 and 1.9 |
| 8. The busy kitchen | 120 | 5 | fish tank, sushi counter | 179 | 1 round the kitchen, 1 with an open end | 2.1 and 2.4 |
| 10. The Sushi boat, the Finale | 150 | 6 | sushi boat | 240 | 2 that go round, 2 that feed one of them | 2 to 2.4 |

The names are only used here: the game numbers its Levels. A Level downloads only what it draws. `pnpm worlds:check` shows how much its Levels take at each quality.

![Plans of the five designed Levels, coloured by the Tier at which each object fits](levels.jpg)

**1. A table for one.** One slow belt goes round the start, as the counter of a small bar does. The nigiri on it are Targets, and whatever is missed comes past again. A Magnet lies between the tatami rooms. The Bot cleared it with 72%, 72%, 73%, 72%, 71% of the time left, with seeds 511 to 515.

**2. Round and round.** Two belts, one inside the other, go round opposite ways. The soup on both is a Target, and the low tables wait on the tatami. There are a Freeze and a Magnet. The Bot cleared it with 48%, 47%, 47%, 44%, 46% of the time left, with seeds 512 to 516.

**5. In the order of the menu.** The Targets have to be swallowed in order: bonsai, folding screens, then noodle carts, one Tier after another. Three belts keep the hole fed meanwhile. There are a Magnet and a Radar. The Bot cleared it with 35%, 37%, 38%, 38%, 34% of the time left, with seeds 513 to 517.

**8. The busy kitchen.** A fast belt goes round the kitchen, where the stockpots heat up and burn. The crates of fish are heavy, and the Weight rule lets the hole carry three of them. There are a Giant, a Magnet and a Freeze. The Bot cleared it with 19%, 25%, 30%, 23%, 11% of the time left, with seeds 514 to 518.

**10. The Sushi boat, the Finale.** The Sushi boat stands inside a belt, which two others feed from both sides, and a second belt goes round the tatami. There are a Magnet, a Freeze and a Radar. There is no Giant, because at the fifth Tier it would make the hole wide enough for the boat. The Bot cleared it with 35%, 35%, 37%, 36%, 34% of the time left, with seeds 515 to 519.

The Bot used no Power-ups. [`sushi-bar.test.ts`](../../../packages/levels/test/sushi-bar.test.ts) checks that every dish on a belt that goes round comes past again, that nothing ends up out of reach, and that the belts of Levels 1 to 8 get faster. [`other-regions.test.ts`](../../../packages/levels/test/other-regions.test.ts) checks the plan that all of these Worlds share, and that the Bot can still clear each Level.

![The closest view of Levels 1, 2, 5 and 8 on a desktop and a phone](closest.jpg)

## Generated Levels

Levels 3, 4, 6, 7 and 9 were laid out by a script from the patterns in [`sushi-bar.ts`](../../../packages/levels/src/generator/worlds/sushi-bar.ts), as the [Levels guide](../../../packages/levels/README.md#generated-levels) explains. They use only the models of the designed Levels. The last column is how much of the time the Bot had left with each of its five seeds.

| Level | Seconds | Tiers | Targets | Objects | Adds | The Bot's time left |
|---|---|---|---|---|---|---|
| 3. Twin belts | 100 | 3 | bonsai, low table | 103 | – | 47%, 47%, 46%, 48%, 48% |
| 4. Round the counter | 110 | 4 | low table, noodle cart | 110 | walls | 43%, 49%, 45%, 45%, 47% |
| 6. The kitchen pass | 120 | 4 | teapot, stockpot, cooker | 132 | – | 39%, 35%, 38%, 38%, 35% |
| 7. Tatami rooms | 120 | 5 | steamer basket, bonsai, cooker | 148 | Sorting | 33%, 31%, 38%, 36%, 36% |
| 9. Long lanes | 135 | 5 | steamer basket, folding screen, noodle cart | 159 | Sorting, Weight | 25%, 33%, 39%, 16%, 28% |

![Plans of the five generated Levels, coloured by the Tier at which each object fits](generated-levels.jpg)

**3. Twin belts.** Two belts go round on either side of the start, one each way. The aisle between them is the place to choose from, and both bring something new every few seconds.

**4. Round the counter.** One belt goes right round the start with stools on both sides of it. The hole begins behind the counter, and every dish in the house comes past sooner or later.

**6. The kitchen pass.** The kitchen is along the north, and belts bring what it makes down to the tables. Later its stockpots get hot, so the hole eats where the belts end until the kitchen is safe.

**7. Tatami rooms.** Mats with low tables fill the corners, and one belt in the middle serves all of them. The small food is on the belt and the large things are in the rooms, so the hole goes to and fro.

**9. Long lanes.** Straight belts run side by side, each the other way from the one before. The dishes gather at the ends, so the hole can cross the lanes for a little or follow one for a lot.

The five patterns that the first ten Levels choose from, each as the script lays it out for an early, a middle and a late Course:

![Plans of every pattern in Courses 3, 46 and 97](patterns.jpg)

### Levels 11 to 100

The first Levels of a block add nothing, and its last is a Finale with the Landmark.

| Levels | Size | Seconds | Objects | The Bot's time left |
|---|---|---|---|---|
| 11 to 20 | 44 × 39 to 75 × 62 m | 105 to 160 | 113 to 214 | 47% to 29% |
| 21 to 30 | 46 × 40 to 75 × 63 m | 110 to 160 | 130 to 233 | 45% to 27% |
| 31 to 40 | 48 × 41 to 76 × 63 m | 110 to 165 | 129 to 237 | 44% to 26% |
| 41 to 50 | 50 × 43 to 77 × 64 m | 115 to 165 | 135 to 247 | 45% to 24% |
| 51 to 60 | 51 × 44 to 77 × 64 m | 120 to 170 | 144 to 252 | 40% to 21% |
| 61 to 70 | 53 × 46 to 78 × 65 m | 125 to 170 | 152 to 259 | 43% to 23% |
| 71 to 80 | 56 × 47 to 79 × 65 m | 125 to 175 | 159 to 256 | 40% to 20% |
| 81 to 90 | 58 × 49 to 79 × 66 m | 130 to 175 | 167 to 281 | 42% to 23% |
| 91 to 100 | 60 × 51 to 80 × 66 m | 135 to 180 | 175 to 270 | 39% to 21% |

Four more patterns join the first five, one in every second block:

| Pattern | Levels | How it plays |
|---|---|---|
| Koi garden | 11, 17, 23, 29, 35, 41, 47, 56, 63, 74, 80, 86, 95 | Half the floor is a garden of gravel, ponds and bonsai, and the belt goes round the other half. The garden has the large things and nothing moves there, so the belt is for growing first. |
| Winding belt | 31, 40, 48, 54, 62, 69, 75, 82, 89, 98 | One long belt winds back and forth across the whole room. A dish that is missed on one lane can be met on the next, if the hole takes the short way across. |
| Four small belts | 51, 57, 66, 73, 81, 91, 99 | Four short belts go round in the quarters of the room, each with its own dishes. None has much, so the hole makes a tour and comes back when a belt has filled its near side again. |
| Pinwheel | 71, 85, 92, 100 | Four belts start near the middle and run outwards, each to another side. Everything is on its way out from the start, so the hole follows a belt and comes back along the next. |

| The others | Levels |
|---|---|
| Round the counter | 12, 18, 24, 30, 36, 42, 50, 61, 68, 76, 83, 90 |
| Twin belts | 13, 19, 25, 33, 39, 45, 55, 64, 70, 94 |
| Long lanes | 14, 20, 26, 32, 38, 46, 52, 58, 65, 78, 88, 96 |
| Tatami rooms | 15, 21, 27, 34, 43, 49, 59, 67, 77, 84, 97 |
| The kitchen pass | 16, 22, 28, 37, 44, 53, 60, 72, 79, 87, 93 |

![Plans of an early, a middle and a late Level with each of the four new patterns](later-levels.jpg)

## The belts

They work as [the Airport's do](../airport/README.md#the-belts). At an open end dishes are set down to the left, to the right and straight on by turns.

## What is on the menu

The food, the furniture and the buildings are those of a sushi restaurant in Japan today: nigiri, rolls and onigiri, miso soup in lacquer bowls, a beckoning cat, a split curtain called a noren, tatami rooms and a tea house. The curtains and lanterns carry pictures and not writing, so nothing on them can be wrong or need translating.

## The Sushi boat

It fits at the sixth Tier and not at the fifth. It is a serving boat as large as a real one, loaded with what the Levels before it carried on plates. [`sushi-boat.test.ts`](../../../packages/simulation/test/sushi-boat.test.ts) checks both Tiers from many sides, and that the boat sinks slowly, upright and without sticking.

![The Sushi boat going down at the sixth Tier](sushi-boat-falls.jpg)

## Objects

36 kinds and the Sushi boat. 19 are reused from other Worlds. The rest were made for this World by Claude Code, so all are original work and need no credit. Sizes are in metres, and mass is the volume of the shape. Each name links to pictures of it from every side, at each level of detail, at the closest view on a desktop and a phone, and with its collision shape.

"Moves" is how a kind moves while it stands, which is only drawn. The lucky cat dips its raised paw twice and then rests, and the koi swim in their pond. Neither moves for players who prefer less motion.

![The lucky cat's paw and the koi at three moments](moving.jpg)

| First Tier | Kind | Width × height × depth | Shape | Material | Mass | Moves | Levels |
|---|---|---|---|---|---|---|---|
| 1 | [Drinks bottle](../supermarket/models/drinks-bottle.jpg) (reused) | 0.4 × 1.1 × 0.4 | cylinder | plastic | 0.1 |  | 1, 2, 5, 6, 7, 8, 10 |
| 1 | [Soy sauce](models/soy-sauce.jpg) | 0.5 × 1 × 0.5 | cylinder | stone | 0.2 |  | 1, 2, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Kitchen roll](../supermarket/models/kitchen-roll.jpg) (reused) | 0.84 × 0.6 × 0.56 | box | soft | 0.3 |  | 1, 5, 6, 7, 10 |
| 1 | [Salmon nigiri](models/salmon-nigiri.jpg) | 1.1 × 0.43 × 1.1 | cylinder | soft | 0.4 |  | 1, 2, 3, 5, 6, 7, 8, 9, 10 |
| 1 | [Miso soup](models/miso-soup.jpg) | 0.95 × 0.6 × 0.95 | cylinder | stone | 0.4 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Sushi rolls](models/sushi-rolls.jpg) | 1.1 × 0.45 × 1.1 | cylinder | soft | 0.4 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Plates](../kitchen/models/plates.jpg) (reused) | 1.1 × 0.5 × 1.1 | cylinder | stone | 0.5 |  | 2, 3, 4, 6, 7, 9 |
| 1 | [Onigiri](models/onigiri.jpg) | 1.05 × 0.95 × 0.5 | box | soft | 0.5 |  | 1, 2, 3, 5, 6, 7, 8, 9, 10 |
| 1 | [Parcel](../city/models/parcel.jpg) (reused) | 0.9 × 0.7 × 0.8 | box | soft | 0.5 |  | 1, 2, 4, 5, 6, 8, 10 |
| 1 | [Cabbage](../farmyard/models/cabbage.jpg) (reused) | 1 × 1 × 1 | sphere | soft | 0.5 |  | 6, 7, 8, 10 |
| 1 | [Fish crate](../harbour/models/fish-crate.jpg) (reused) | 1.2 × 0.55 × 0.85 | box | plastic | 0.6 |  | 5, 6, 8, 9, 10 |
| 1 | [Cutlery pot](../kitchen/models/cutlery-pot.jpg) (reused) | 0.75 × 1.3 × 0.75 | cylinder | metal | 0.6 |  | 3, 7, 8, 10 |
| 1 | [Litter bin](../city/models/litter-bin.jpg) (reused) | 0.8 × 1.2 × 0.8 | cylinder | metal | 0.6 |  | 1, 2, 5, 8, 10 |
| 1 | [Plant pot](../garden/models/plant-pot.jpg) (reused) | 0.95 × 1.1 × 0.95 | cylinder | stone | 0.8 | sway | 1, 2, 3, 5, 6, 8, 9, 10 |
| 1 | [Watering can](../farmyard/models/watering-can.jpg) (reused) | 0.75 × 0.9 × 1.25 | box | metal | 0.8 |  | 5, 6, 10 |
| 1 | [Lucky cat](models/lucky-cat.jpg) | 0.9 × 1.2 × 0.8 | box | stone | 0.9 | beckon | 1, 2, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Steamer basket](models/steamer-basket.jpg) | 1.15 × 0.87 × 1.15 | cylinder | wood | 0.9 |  | 1, 2, 5, 6, 7, 8, 9, 10 |
| 1 | [Barrel](../harbour/models/barrel.jpg) (reused) | 1 × 1.2 × 1 | cylinder | wood | 0.9 |  | 7, 10 |
| 1 | [Bar stool](models/bar-stool.jpg) | 1 × 1.35 × 1 | cylinder | wood | 1.1 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Teapot](../kitchen/models/teapot.jpg) (reused) | 1.35 × 0.95 × 0.9 | box | stone | 1.2 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Flower tub](../city/models/flower-tub.jpg) (reused) | 1.2 × 1.1 × 1.2 | cylinder | stone | 1.2 | sway | 4, 5, 7, 10 |
| 1 | [Saucepan](../kitchen/models/saucepan.jpg) (reused) | 1.7 × 0.85 × 1 | box | metal | 1.4 |  | 3, 4, 6, 8, 9 |
| 1 | [Paper lantern](models/paper-lantern.jpg) | 1.1 × 2.1 × 1.1 | cylinder | plastic | 2.0 | sway | 3, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Frying pan](../kitchen/models/frying-pan.jpg) (reused) | 2.2 × 0.65 × 1.4 | box | metal | 2.0 |  | 3, 4, 6, 7, 8, 9 |
| 2 | [Bonsai](models/bonsai.jpg) | 1.8 × 1.6 × 1.2 | box | wood | 3.5 | sway | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Drinks fridge](../supermarket/models/drinks-fridge.jpg) (reused) | 1.5 × 2.6 × 1.2 | box | metal | 4.7 |  | 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Folding screen](models/folding-screen.jpg) | 3.05 × 2.45 × 0.4 | box | wood | 3.0 |  | 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Low table](models/low-table.jpg) | 2.6 × 1.18 × 1.6 | box | wood | 4.9 |  | 1, 2, 3, 4, 5, 6, 7, 8, 10 |
| 3 | [Fish tank](models/fish-tank.jpg) | 2.6 × 2.3 × 1.3 | box | metal | 7.8 |  | 4, 5, 6, 8, 9, 10 |
| 3 | [Stockpot](../kitchen/models/stockpot.jpg) (reused) | 2.6 × 1.9 × 2.2 | box | metal | 10.9 |  | 6, 8 |
| 4 | [Koi pond](models/koi-pond.jpg) | 3.8 × 1 × 3.8 | cylinder | stone | 11.3 | swim | 4, 5, 8, 9, 10 |
| 4 | [Dining table](../kitchen/models/dining-table.jpg) (reused) | 4.6 × 1.9 × 2.2 | box | wood | 19.2 |  | 6, 7, 10 |
| 4 | [Noodle cart](models/noodle-cart.jpg) | 3.3 × 3.4 × 2.3 | box | wood | 25.8 |  | 4, 5, 6, 7, 8, 9, 10 |
| 4 | [Cooker](../kitchen/models/cooker.jpg) (reused) | 3.1 × 3.6 × 2.8 | box | metal | 31.2 |  | 6, 7, 8 |
| 5 | [Sushi counter](models/sushi-counter.jpg) | 4.6 × 3 × 1.95 | box | wood | 26.9 |  | 8, 10 |
| 6 | [Tea house](models/tea-house.jpg) | 5.6 × 5.2 × 5 | box | wood | 145.6 |  | 10 |
| 6 | [Sushi boat](models/sushi-boat.jpg) | 4.15 × 5.6 × 7 | box | wood | 162.7 |  | 10 |

Beyond the edge of the Levels, as scenery, stands [sushi bar wall](models/sushi-bar-wall.jpg).

The [example Level "sushi bar yard"](../../../packages/levels/examples/sushi-bar-yard.json) has all of the objects that were made for this World. Run `pnpm dev` and open http://localhost:5280/#examples/sushi-bar-yard.

![The Level sushi bar yard on a desktop and a phone](sushi-bar-yard.jpg)

[Every model that the game had when this World was made](set.jpg), with the Reference Set among them.

## Measurements

For high, medium and low detail. All are within [the limits](../../../packages/models/limits.json), which `pnpm models:check` checks.

| Model | Category | Triangles | Kilobytes |
|---|---|---|---|
| Soy sauce | small | 2,340, 954, 455 | 544, 163, 52 |
| Salmon nigiri | small | 5,128, 1,268, 542 | 730, 202, 72 |
| Miso soup | small | 5,880, 1,854, 501 | 697, 200, 53 |
| Sushi rolls | small | 5,204, 2,552, 966 | 830, 246, 74 |
| Onigiri | small | 3,872, 1,476, 104 | 920, 285, 81 |
| Lucky cat | small | 10,196, 3,312, 988 | 802, 227, 78 |
| Steamer basket | small | 6,172, 2,784, 970 | 689, 206, 70 |
| Bar stool | large | 3,552, 1,500, 766 | 2,447, 802, 232 |
| Paper lantern | large | 4,356, 1,368, 452 | 2,183, 688, 206 |
| Bonsai | large | 24,108, 7,610, 1,974 | 2,666, 766, 204 |
| Folding screen | large | 12,408, 4,068, 790 | 2,239, 755, 193 |
| Low table | large | 7,080, 2,804, 1,266 | 2,266, 723, 213 |
| Fish tank | large | 17,448, 5,862, 3,766 | 2,880, 850, 260 |
| Koi pond | large | 18,356, 5,442, 3,626 | 2,830, 890, 280 |
| Noodle cart | large | 26,550, 9,473, 3,593 | 3,519, 1,025, 270 |
| Sushi counter | large | 43,110, 14,457, 3,986 | 3,684, 1,143, 278 |
| Tea house | large | 44,660, 14,594, 3,908 | 3,563, 1,025, 253 |
| Sushi boat | landmark | 70,522, 20,118, 6,316 | 7,106, 3,413, 978 |
| Sushi bar wall | large | 35,836, 13,600, 3,460 | 3,496, 1,035, 247 |
