# Beach

The Beach's Signature Mechanic is waves that wash objects up the shore, and its Landmark is the Lighthouse. It is in the Nature Region. Its [`waves`](../../../packages/levels/README.md#mechanics) share their pushing with the Coral reef's currents. The Levels are data in [`packages/levels/worlds/beach`](../../../packages/levels/worlds/beach/).

![The start of the Finale on a desktop and a phone](finale.jpg)

## Levels

| Level | Seconds | Tiers | Targets | Objects | Waves reach | A wave every | They move up to |
|---|---|---|---|---|---|---|---|
| 1. The first waves | 90 | 2 | seashell, beach ball | 51 | 14 m | 12 s | mass 12 |
| 2. Rising tide | 90 | 3 | bucket and spade, sandcastle, surfboards | 91 | 18 m | 13 s | mass 24 |
| 5. The lifeguards | 120 | 4 | deckchair, beach umbrella, lifeguard chair | 112 | 23 m | 14 s | mass 34 |
| 8. The promenade | 120 | 5 | pedalo, beach hut, ice cream van | 167 | 26 m | 14 s | mass 60 |
| 10. The Lighthouse, the Finale | 150 | 6 | headland lighthouse | 229 | 32 m | 15 s | mass 90 |

The names are only used here: the game numbers its Levels. A Level downloads only what it draws. `pnpm worlds:check` shows how much its Levels take at each quality.

![Plans of the five designed Levels, coloured by the Tier at which each object fits](levels.jpg)

**1. The first waves.** Small, slow waves bring shells and beach balls up to the start. A Magnet lies behind it. The Bot cleared it with 74%, 74%, 74%, 75%, 74% of the time left, with seeds 561 to 565.

**2. Rising tide.** The waves reach further and wash the sandcastles about. Kayaks and a rowing boat lie in the sea. There are a Magnet and a Freeze. The Bot cleared it with 54%, 55%, 54%, 56%, 45% of the time left, with seeds 562 to 566.

**5. The lifeguards.** Lifeguards' chairs stand along the line that the waves reach, with the umbrellas and deckchairs behind them. There are a Magnet and a Radar. The Bot cleared it with 56%, 54%, 54%, 58%, 53% of the time left, with seeds 563 to 567.

**8. The promenade.** Beach huts stand in front of a promenade with ice cream vans. The anchors on the sand are heavy, and the Weight rule lets the hole carry three of them. There are a Giant, a Magnet and a Freeze. The Bot cleared it with 43%, 41%, 41%, 39%, 37% of the time left, with seeds 564 to 568.

**10. The Lighthouse, the Finale.** The Lighthouse stands where the waves break, among pedalos and boats, with a promenade behind the beach. There are a Magnet, a Freeze and a Radar. There is no Giant, because at the fifth Tier it would make the hole wide enough for the Lighthouse. The Bot cleared it with 62%, 64%, 57%, 62%, 63% of the time left, with seeds 565 to 569.

The Bot used no Power-ups. [`other-regions.test.ts`](../../../packages/levels/test/other-regions.test.ts) checks the plan that all of these Worlds share, and that the Bot can still clear each Level.

![The closest view of Levels 1, 2, 5 and 8 on a desktop and a phone](closest.jpg)

## Generated Levels

Levels 3, 4, 6, 7 and 9 were laid out by a script from the patterns in [`beach.ts`](../../../packages/levels/src/generator/worlds/beach.ts), as the [Levels guide](../../../packages/levels/README.md#generated-levels) explains. They use only the models of the designed Levels. The last column is how much of the time the Bot had left with each of its five seeds.

| Level | Seconds | Tiers | Targets | Objects | Adds | The Bot's time left |
|---|---|---|---|---|---|---|
| 3. Sandcastle contest | 100 | 3 | hot dog cart, lifeguard chair | 110 | – | 51%, 48%, 47%, 48%, 46% |
| 4. Boats on the shore | 110 | 4 | crab, rowing boat, pedalo | 112 | Sorting | 51%, 49%, 38%, 48%, 46% |
| 6. Picnic rings | 120 | 4 | bucket and spade, beach umbrella, pedalo | 139 | – | 38%, 39%, 36%, 35%, 41% |
| 7. Promenade | 120 | 5 | bucket and spade, phone box, ice cream van | 146 | bombs | 36%, 37%, 50%, 48%, 38% |
| 9. Sunbathers | 135 | 5 | starfish, kayak, ice cream van | 191 | Weight | 31%, 29%, 45%, 41%, 30% |

![Plans of the five generated Levels, coloured by the Tier at which each object fits](generated-levels.jpg)

**3. Sandcastle contest.** Castles stand in the middle of the beach, just out of reach of the water, and buckets lie all round them. The food is down by the waves, and each one that comes in moves it nearer to the castles.

**4. Boats on the shore.** Boats of every size are drawn up along the water. The waves lift the light ones and leave the heavy ones, so the hole takes the kayaks as they move and comes back for the rest.

**6. Picnic rings.** Large picnics are laid out in rings, each round something worth having. The waves break into the nearest ring and carry it off piece by piece, so the hole starts there or loses it.

**7. Promenade.** A paved promenade runs along the south with vans, huts and benches on it, far from the water. The waves are for growing and the promenade is for finishing, and the sand between them is nearly bare.

**9. Sunbathers.** Families sit under their sunshades in rows, and the waves reach the first row only. What they wash away from it comes back a little further along, so the hole works its way down the water.

The five patterns that the first ten Levels choose from, each as the script lays it out for an early, a middle and a late Course:

![Plans of every pattern in Courses 3, 46 and 97](patterns.jpg)

### Levels 11 to 100

The first Levels of a block add nothing, and its last is a Finale with the Landmark.

| Levels | Size | Seconds | Objects | The Bot's time left |
|---|---|---|---|---|
| 11 to 20 | 45 × 39 to 78 × 66 m | 105 to 160 | 117 to 220 | 51% to 29% |
| 21 to 30 | 46 × 41 to 78 × 66 m | 110 to 160 | 124 to 233 | 50% to 29% |
| 31 to 40 | 48 × 42 to 79 × 66 m | 110 to 165 | 131 to 234 | 48% to 25% |
| 41 to 50 | 50 × 44 to 79 × 66 m | 115 to 165 | 145 to 251 | 46% to 29% |
| 51 to 60 | 52 × 45 to 79 × 66 m | 120 to 170 | 154 to 249 | 46% to 26% |
| 61 to 70 | 54 × 46 to 79 × 66 m | 125 to 170 | 163 to 256 | 40% to 22% |
| 71 to 80 | 56 × 48 to 80 × 66 m | 125 to 175 | 158 to 262 | 40% to 25% |
| 81 to 90 | 58 × 49 to 80 × 66 m | 130 to 175 | 167 to 270 | 35% to 21% |
| 91 to 100 | 60 × 51 to 80 × 66 m | 135 to 180 | 175 to 277 | 39% to 21% |

Four more patterns join the first five, one in every second block:

| Pattern | Levels | How it plays |
|---|---|---|
| Surf school | 11, 17, 23, 29, 36, 44, 54, 68, 74, 83, 100 | Boards stand in rows where the waves run furthest up the beach. Every wave shuffles the whole school, and in the quiet between two of them the hole has a clear view of what moved where. |
| Boardwalks | 31, 42, 50, 61, 67, 75, 94, 97 | Two boardwalks run from the promenade down to the sea and divide the sand in three. Each part has things of its own, and all of it drifts sideways into the next when a wave runs back. |
| Rows of huts | 51, 58, 64, 72, 85, 92 | Beach huts stand in streets above the tide, with bicycles and boards between them. The hole grows by the water and then goes up into the streets, where nothing moves any more. |
| High tide | 71, 78, 84, 90, 96 | The sea is deep and its waves run most of the way up the beach. Hardly anything stays where it was, and the large boats that the water can't lift are the only landmarks to steer by. |

| The others | Levels |
|---|---|
| Sunbathers | 12, 18, 24, 30, 37, 43, 49, 55, 62, 69, 77 |
| Sandcastle contest | 13, 19, 25, 35, 41, 47, 56, 65, 73, 79, 89, 98 |
| Boats on the shore | 14, 20, 26, 32, 38, 45, 53, 59, 76, 82, 88, 95 |
| Promenade | 15, 21, 27, 33, 39, 48, 57, 63, 70, 80, 87, 93, 99 |
| Picnic rings | 16, 22, 28, 34, 40, 46, 52, 60, 66, 81, 86, 91 |

![Plans of an early, a middle and a late Level with each of the four new patterns](later-levels.jpg)

## The waves

Each wave is seen coming in as a line of foam before it moves anything, and a notice says so. A wave carries light objects up the beach and takes some of them out again. Whatever goes out comes to rest in the shallows, where the hole can reach it, so nothing is lost at sea. Waves never move the hole. What is heavier than the Level's limit stands still, and so does the Lighthouse in every Level.

## Two lighthouses

The World's kind is called `headland lighthouse`, because the Harbour's Landmark is already called `lighthouse`. The two are different models.

## The Lighthouse

It fits at the sixth Tier and not at the fifth. It stands on its own rock, with a keeper's house beside it. [`lighthouse.test.ts`](../../../packages/simulation/test/lighthouse.test.ts) checks that, and that it goes down slowly, upright and without sticking.

![The Headland lighthouse going down at the sixth Tier](headland-lighthouse-falls.jpg)

## Objects

33 kinds and the Headland lighthouse. 18 are reused from other Worlds. The rest were made for this World by Claude Code, so all are original work and need no credit. Sizes are in metres, and mass is the volume of the shape. Each name links to pictures of it from every side, at each level of detail, at the closest view on a desktop and a phone, and with its collision shape.

"Moves" is how a kind moves while it stands, which is only drawn.

| First Tier | Kind | Width × height × depth | Shape | Material | Mass | Moves | Levels |
|---|---|---|---|---|---|---|---|
| 1 | [Ice cream tub](../supermarket/models/ice-cream-tub.jpg) (reused) | 0.6 × 0.45 × 0.6 | cylinder | plastic | 0.1 |  | 1, 2, 3, 5, 6, 7, 8, 9, 10 |
| 1 | [Life ring](../harbour/models/life-ring.jpg) (reused) | 1.2 × 0.3 × 1.2 | cylinder | plastic | 0.3 |  | 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Seashell](models/seashell.jpg) | 1.08 × 0.56 × 0.7 | box | stone | 0.4 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Trainers](../bedroom/models/trainers.jpg) (reused) | 0.95 × 0.5 × 1 | box | soft | 0.5 |  | 2, 3, 4, 6, 7, 9 |
| 1 | [Starfish](models/starfish.jpg) | 1.1 × 0.48 × 1.1 | box | stone | 0.6 |  | 1, 2, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Gull](../harbour/models/gull.jpg) (reused) | 0.56 × 0.95 × 1.1 | box | soft | 0.6 | peck | 2, 3, 4, 5, 7, 8, 9, 10 |
| 1 | [Litter bin](../city/models/litter-bin.jpg) (reused) | 0.8 × 1.2 × 0.8 | cylinder | metal | 0.6 |  | 7, 8, 9, 10 |
| 1 | [Crab](../harbour/models/crab.jpg) (reused) | 1.25 × 0.75 × 0.7 | box | soft | 0.7 | breathe | 1, 2, 3, 4, 5, 7, 8, 10 |
| 1 | [Rucksack](../airport/models/rucksack.jpg) (reused) | 0.88 × 1.25 × 0.74 | box | soft | 0.8 |  | 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Bucket and spade](models/bucket-and-spade.jpg) | 1 × 1 × 0.9 | box | plastic | 0.9 |  | 1, 2, 3, 4, 5, 6, 7, 8, 10 |
| 1 | [Beach ball](models/beach-ball.jpg) | 1.2 × 1.2 × 1.2 | sphere | plastic | 0.9 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Picnic basket](models/picnic-basket.jpg) | 1.12 × 1 × 0.84 | box | wood | 0.9 |  | 1, 2, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Mooring buoy](../harbour/models/mooring-buoy.jpg) (reused) | 1.15 × 1.2 × 1.15 | cylinder | plastic | 1.2 |  | 3, 4, 6, 7, 8, 9, 10 |
| 2 | [Kayak](../arctic/models/kayak.jpg) (reused) | 0.88 × 0.58 × 4.2 | box | wood | 2.1 |  | 2, 3, 4, 5, 6, 7, 8, 9 |
| 2 | [Bicycle](../school/models/bicycle.jpg) (reused) | 0.8 × 1.35 × 2.1 | box | metal | 2.3 |  | 7, 8, 10 |
| 2 | [Scooter](../city/models/scooter.jpg) (reused) | 0.95 × 1.35 × 1.9 | box | metal | 2.4 | rumble | 7, 8, 10 |
| 2 | [Bench](../city/models/bench.jpg) (reused) | 2.4 × 1.1 × 1 | box | wood | 2.6 |  | 3, 5, 7, 8, 10 |
| 2 | [Windbreak](models/windbreak.jpg) | 3 × 1.4 × 0.66 | box | soft | 2.8 | sway | 1, 2, 3, 5, 8, 10 |
| 2 | [Deckchair](models/deckchair.jpg) | 1.2 × 1.85 × 1.6 | box | wood | 3.6 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Anchor](../harbour/models/anchor.jpg) (reused) | 2 × 2.3 × 0.95 | box | metal | 4.4 |  | 4, 8 |
| 2 | [Surfboards](models/surfboards.jpg) | 2.2 × 2.36 × 0.9 | box | plastic | 4.7 |  | 2, 5, 8, 10 |
| 2 | [Rowing boat](../harbour/models/rowing-boat.jpg) (reused) | 1.55 × 0.95 × 3.2 | box | wood | 4.7 |  | 2, 3, 4, 6, 7, 8, 9, 10 |
| 2 | [Phone box](../city/models/phone-box.jpg) (reused) | 1.5 × 2.8 × 1.5 | box | metal | 6.3 |  | 7, 10 |
| 2 | [Sandcastle](models/sandcastle.jpg) | 2.05 × 1.95 × 2.05 | cylinder | stone | 6.4 |  | 1, 2, 3, 5, 6, 8, 10 |
| 2 | [Hot dog cart](../city/models/hot-dog-cart.jpg) (reused) | 1.4 × 2.3 × 2 | box | metal | 6.4 |  | 3, 5, 6, 7, 8, 10 |
| 3 | [Motorboat](../harbour/models/motorboat.jpg) (reused) | 1.95 × 1.5 × 4 | box | plastic | 11.7 |  | 4, 6, 7, 8, 9, 10 |
| 3 | [Lifeguard chair](models/lifeguard-chair.jpg) | 1.95 × 3.6 × 2 | box | wood | 14.0 |  | 3, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Beach umbrella](models/beach-umbrella.jpg) | 2.9 × 2.7 × 2.9 | cylinder | soft | 17.8 | sway | 1, 2, 3, 5, 6, 7, 8, 9, 10 |
| 4 | [Sand dragon](models/sand-dragon.jpg) | 3.95 × 1.95 × 3.95 | cylinder | stone | 23.9 |  | 4, 6, 7, 8, 9, 10 |
| 4 | [Pedalo](models/pedalo.jpg) | 2.1 × 2.95 × 3.9 | box | plastic | 24.2 |  | 4, 5, 6, 7, 8, 9, 10 |
| 5 | [Beach hut](models/beach-hut.jpg) | 3.1 × 3.6 × 3.8 | box | wood | 42.4 |  | 5, 7, 8, 9, 10 |
| 5 | [Sailing boat](../harbour/models/sailing-boat.jpg) (reused) | 1.92 × 5.3 × 4.4 | box | wood | 44.8 |  | 7, 9, 10 |
| 5 | [Ice cream van](models/ice-cream-van.jpg) | 2.45 × 4.3 × 4.8 | box | metal | 50.6 | rumble | 7, 8, 9, 10 |
| 6 | [Headland lighthouse](models/headland-lighthouse.jpg) | 6 × 8.8 × 5.1 | box | stone | 269.3 |  | 10 |

Beyond the edge of the Levels, as scenery, stands [pier](models/pier.jpg).

The [example Level "beach yard"](../../../packages/levels/examples/beach-yard.json) has all of the objects that were made for this World. Run `pnpm dev` and open http://localhost:5280/#examples/beach-yard.

![The Level beach yard on a desktop and a phone](beach-yard.jpg)

## Measurements

For high, medium and low detail. All are within [the limits](../../../packages/models/limits.json), which `pnpm models:check` checks.

| Model | Category | Triangles | Kilobytes |
|---|---|---|---|
| Seashell | small | 3,912, 1,728, 556 | 759, 217, 61 |
| Starfish | small | 5,244, 3,460, 300 | 777, 273, 67 |
| Bucket and spade | small | 5,290, 1,504, 736 | 800, 204, 65 |
| Beach ball | small | 2,112, 804, 240 | 441, 105, 33 |
| Picnic basket | small | 3,128, 974, 546 | 870, 258, 70 |
| Windbreak | large | 2,472, 1,168, 832 | 1,937, 625, 207 |
| Deckchair | large | 2,600, 1,272, 614 | 2,547, 846, 241 |
| Surfboards | large | 5,632, 1,804, 568 | 2,571, 684, 167 |
| Sandcastle | large | 14,922, 3,278, 1,562 | 2,733, 828, 237 |
| Lifeguard chair | large | 5,724, 2,172, 1,116 | 2,356, 605, 128 |
| Beach umbrella | large | 4,528, 1,886, 980 | 2,084, 503, 136 |
| Sand dragon | large | 39,634, 14,860, 3,964 | 3,453, 1,168, 289 |
| Pedalo | large | 16,108, 4,030, 1,570 | 2,095, 567, 177 |
| Beach hut | large | 5,148, 1,702, 1,006 | 2,283, 563, 155 |
| Ice cream van | large | 25,160, 5,760, 2,308 | 2,422, 634, 178 |
| Headland lighthouse | landmark | 31,698, 12,094, 4,371 | 4,606, 1,974, 567 |
| Pier | large | 16,436, 7,914, 3,670 | 2,294, 719, 205 |
