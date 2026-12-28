# City

The City's Signature Mechanic is moving traffic, and its Landmark is the Skyscraper. Vehicles drive round their roads and queue behind each other, so the player waits for one to come, or gets in front of it. The Levels are data in [`packages/levels/worlds/city`](../../../packages/levels/worlds/city/), and [`traffic`](../../../packages/levels/README.md#mechanics) has its own routes, speed and vehicles in each of them.

![The start of the Finale on a desktop and a phone, with the Skyscraper in view](finale.jpg)

## Levels

| Level | Seconds | Tiers | Targets | Objects |
|---|---|---|---|---|
| 1. A quiet square | 90 | 3 | taxi, bench | 58 |
| 2. Two-way traffic | 90 | 3 | police car, scooter | 78 |
| 5. Market street | 120 | 4 | van, newsstand, hot dog cart | 111 |
| 8. The bus route | 120 | 5 | bus, van | 118 |
| 10. Rush hour, the Finale | 150 | 6 | skyscraper | 195 |

A Level downloads only what it draws, and the first Level of all [opens with its simplest models](../../architectural-decision-record/0017-each-level-is-downloaded-by-itself.md). `pnpm worlds:check` shows how much all ten take at each quality.

![Plans of the five designed Levels, coloured by the Tier at which each object fits](levels.jpg)

**1. A quiet square.** Four slow taxis go round a park in one direction. Only the inner lane has traffic, and everything needed to grow is in the park or on the pavement, so nothing has to be caught until the hole is wide enough. The Bot cleared it with 66%, 70%, 71%, 70%, 71% of the time left, with seeds 101 to 105.

It is also the first Level that anyone plays, and it teaches the game without words:

- **Steering:** a pigeon is straight ahead of the start, too far to fall in by itself. If the player hasn't moved after four seconds, a finger that slides and a few words show how.
- **Growth:** from the pigeon, a trail of small things leads to the second Tier.
- **Targets and fit:** two outlined benches are in view from the start, too big at first. The trail ends beside them, by when they fit. Wherever something is too big, something that fits is within a few steps.

[`first-level.test.ts`](../../../packages/levels/test/first-level.test.ts) checks these rules, and [`first-visit.spec.ts`](../../../apps/web/e2e/first-visit.spec.ts) plays from the first opening of the game to a clear: one tap on the Map, and the next touch steers.

![The first Level at the start and after four seconds without a move, on a desktop and a phone](first-level.jpg)

How long a new player waits, in Chromium as a Pixel 5 with its processor slowed to a quarter, tapping 3 seconds after opening the game (`pnpm start:measure`, 24 December 2026). It has not been measured on a real phone yet.

| Connection | Tap to the first Level | Opening to the first Level |
|---|---|---|
| Broadband, 40 Mbit/s | 1.4 to 1.8 s | 4.4 to 4.8 s |
| 4G, 9 Mbit/s | 2.7 s | 5.7 s |
| Slow 4G, 4 Mbit/s | 8.8 to 9.6 s | 11.8 to 12.6 s |

**2. Two-way traffic.** Scooters go one way and police cars the other, faster than before. The scooters can be caught first. The Bot cleared it with 59%, 59%, 61%, 63%, 64% of the time left, with seeds 202 to 206.

**5. Market street.** Fifteen vehicles of four kinds, with Targets both on the road and among the stalls. A van only fits at the last Tier. The Bot cleared it with 47%, 47%, 41%, 47%, 51% of the time left, with seeds 303 to 307.

**8. The bus route.** Long buses hold up what is behind them. Two vans are parked, so that not every Target has to be caught. The Bot cleared it with 40%, 35%, 33%, 40%, 33% of the time left, with seeds 404 to 408.

**10. Rush hour, the Finale.** Two busy blocks with a plaza between them that leads to the Skyscraper, the only Target. The Bot cleared it with 39%, 33%, 31%, 40%, 38% of the time left, with seeds 505 to 509.

[`city.test.ts`](../../../packages/levels/test/city.test.ts) also checks that the traffic never jams while the hole stays away.

![The closest view of Levels 1, 2, 5 and 8 on a desktop and a phone](closest.jpg)

## Generated Levels

Levels 3, 4, 6, 7 and 9 were laid out by a script from the patterns in [`city.ts`](../../../packages/levels/src/generator/worlds/city.ts), as the [Levels guide](../../../packages/levels/README.md#generated-levels) explains. They use only the models of the designed Levels. The last column is how much of the time the Bot had left with each of its five seeds.

| Level | Seconds | Tiers | Targets | Objects | Adds | The Bot's time left |
|---|---|---|---|---|---|---|
| 3. Car park | 100 | 3 | street lamp, taxi | 104 | – | 47%, 44%, 53%, 51%, 44% |
| 4. Roundabout | 110 | 4 | traffic cone, car, van | 118 | – | 37%, 45%, 45%, 43%, 45% |
| 6. High street | 120 | 4 | hot dog cart, van | 133 | walls | 42%, 38%, 31%, 46%, 30% |
| 7. Market quarter | 120 | 5 | taxi, bus | 142 | – | 36%, 31%, 36%, 39%, 37% |
| 9. Two blocks | 135 | 5 | hot dog cart, bus | 170 | a gate and its keys, walls | 27%, 28%, 18%, 30%, 28% |

![Plans of the five generated Levels, coloured by the Tier at which each object fits](generated-levels.jpg)

**3. Car park.** Rows of parked cars stand inside a slow one-way road. The small things are in the lanes between the rows, which the hole has to thread until the cars fit.

**4. Roundabout.** Traffic circles a round green at the start, with the shops far outside it. Whatever way the player goes, something is coming round.

**6. High street.** One long street of shops crosses the north with traffic both ways. The south is an open square, so the player goes back and forth over the road.

**7. Market quarter.** All of the traffic goes round one half of the Level, and a crowded market fills the other. The hole can grow in peace, but the vehicles that count are far away.

**9. Two blocks.** A market street runs between two blocks, each with its own traffic, so there are two roads to choose from and stalls to gather between them.

The six patterns that the first ten Levels choose from, each as the script lays it out for an early, a middle and a late Course:

![Plans of every pattern in Courses 3, 46 and 97](patterns.jpg)

### Levels 11 to 100

The first Levels of a block add nothing, and its last is a Finale with the Landmark.

| Levels | Size | Seconds | Objects | The Bot's time left |
|---|---|---|---|---|
| 11 to 20 | 43 × 39 to 80 × 66 m | 105 to 160 | 114 to 229 | 48% to 25% |
| 21 to 30 | 45 × 41 to 80 × 66 m | 110 to 160 | 122 to 228 | 44% to 27% |
| 31 to 40 | 47 × 42 to 80 × 66 m | 110 to 165 | 131 to 237 | 42% to 27% |
| 41 to 50 | 49 × 44 to 80 × 66 m | 115 to 165 | 138 to 242 | 43% to 27% |
| 51 to 60 | 51 × 45 to 80 × 66 m | 120 to 170 | 145 to 250 | 39% to 28% |
| 61 to 70 | 53 × 46 to 80 × 66 m | 125 to 170 | 152 to 261 | 44% to 24% |
| 71 to 80 | 55 × 48 to 80 × 66 m | 125 to 175 | 166 to 269 | 42% to 22% |
| 81 to 90 | 57 × 49 to 80 × 66 m | 130 to 175 | 167 to 270 | 40% to 19% |
| 91 to 100 | 59 × 51 to 80 × 66 m | 135 to 180 | 181 to 279 | 39% to 24% |

Four more patterns join the first six, one in every second block:

| Pattern | Levels | How it plays |
|---|---|---|
| Opposite corners | 11, 17, 24, 30, 37, 45, 52, 61, 73, 84, 90 | Two busy blocks lie in opposite corners, with stalls in the other two. The quiet corners feed the hole, and each busy one is a trip across the open middle. |
| Three streets | 31, 41, 55, 63, 82, 88, 95 | Three narrow blocks stand side by side, each with its own one-way traffic. The lanes between them are safe but thin, so the hole works its way across from one to the next. |
| Boulevard | 51, 58, 67, 76, 100 | A long green runs down the middle of a wide boulevard, and that is where the hole starts. Shops line the north and a market the south, so every meal means crossing to one side. |
| Old town | 71, 78, 91, 99 | One ring of traffic turns inside another. The hole starts within both, and what it eats between the rings has to be enough to brave the outer one. |

| The others | Levels |
|---|---|
| Ring road | 13, 19, 26, 34, 40, 48, 60, 66, 86, 94 |
| Two blocks | 12, 18, 25, 32, 39, 47, 53, 59, 68, 74, 83, 89, 98 |
| High street | 16, 22, 29, 36, 43, 50, 56, 65, 75, 81, 92 |
| Market quarter | 14, 23, 33, 42, 49, 57, 64, 72, 80, 96 |
| Car park | 15, 21, 27, 38, 46, 62, 69, 77, 87, 93 |
| Roundabout | 20, 28, 35, 44, 54, 70, 79, 85, 97 |

![Plans of an early, a middle and a late Level with each of the four new patterns](later-levels.jpg)

## The Skyscraper

It fits at the sixth Tier and not at the fifth. It slides upright to the middle of the hole and goes down in about two seconds. From corner to corner it is 82% as wide as that hole. It was first made 6 m wide, at 95%, which left so little room that it often rested on the rim. It is never scenery, so that it is first seen in the Finale.

![The Skyscraper going down at the sixth Tier](skyscraper-falls.jpg)

## Objects

32 kinds and the Skyscraper. The apple tree is reused from the Farmyard; the other 32 were made for this World by Claude Code, so all are original work and need no credit. Sizes are in metres, and mass is the volume of the shape. Each name links to pictures of it from every side, at each level of detail, at the closest view on a desktop and a phone, and with its collision shape.

"Moves" is how a kind moves while it stands, which is only drawn. The vehicles also drive.

| First Tier | Kind | Width × height × depth | Shape | Material | Mass | Moves | Levels |
|---|---|---|---|---|---|---|---|
| 1 | [Bollard](models/bollard.jpg) | 0.45 × 1.2 × 0.45 | cylinder | metal | 0.2 |  | 1, 2, 3, 4, 5, 6, 8, 9, 10 |
| 1 | [Pigeon](models/pigeon.jpg) | 0.5 × 0.75 × 0.95 | box | soft | 0.4 | peck | 1, 2, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Traffic cone](models/traffic-cone.jpg) | 0.8 × 1 × 0.8 | cylinder | plastic | 0.5 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Parcel](models/parcel.jpg) | 0.9 × 0.7 × 0.8 | box | soft | 0.5 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Fire hydrant](models/fire-hydrant.jpg) | 0.8 × 1.1 × 0.8 | cylinder | metal | 0.6 |  | 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Litter bin](models/litter-bin.jpg) | 0.8 × 1.2 × 0.8 | cylinder | wood | 0.6 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Flower tub](models/flower-tub.jpg) | 1.2 × 1.1 × 1.2 | cylinder | stone | 1.2 | sway | 1, 2, 3, 4, 5, 6, 7, 8, 10 |
| 1 | [Post box](models/post-box.jpg) | 0.95 × 1.9 × 0.95 | cylinder | metal | 1.3 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Traffic light](models/traffic-light.jpg) | 0.8 × 3 × 0.8 | box | metal | 1.9 |  | 2, 3, 4, 5, 7, 8, 9, 10 |
| 1 | [Road sign](models/road-sign.jpg) | 1 × 2.6 × 1 | cylinder | metal | 2.0 |  | 1, 2, 3, 4, 5, 8, 9, 10 |
| 2 | [Scooter](models/scooter.jpg) | 0.95 × 1.35 × 1.9 | box | metal | 2.4 | rumble | 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Bench](models/bench.jpg) | 2.4 × 1.1 × 1 | box | wood | 2.6 |  | 1, 2, 3, 4, 5, 7, 8, 9, 10 |
| 2 | [Street lamp](models/street-lamp.jpg) | 1.9 × 4.2 × 0.6 | box | metal | 4.8 |  | 1, 2, 3, 4, 5, 6, 8, 9, 10 |
| 2 | [Phone box](models/phone-box.jpg) | 1.5 × 2.8 × 1.5 | box | metal | 6.3 |  | 1, 2, 3, 4, 5, 6, 8, 9, 10 |
| 2 | [Hot dog cart](models/hot-dog-cart.jpg) | 1.4 × 2.3 × 2 | box | metal | 6.4 |  | 2, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Cafe table](models/cafe-table.jpg) | 2.3 × 2.4 × 2.3 | cylinder | metal | 10.0 | sway | 2, 5, 6, 7, 8, 9, 10 |
| 3 | [Skip](models/skip.jpg) | 1.7 × 1.4 × 2.8 | box | metal | 6.7 |  | 5, 7, 8, 10 |
| 3 | [Car](models/car.jpg) | 1.8 × 1.6 × 2.9 | box | metal | 8.4 | rumble | 1, 3, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Police car](models/police-car.jpg) | 1.8 × 1.8 × 2.9 | box | metal | 9.4 | rumble | 2, 3, 4, 6, 7, 8, 9, 10 |
| 3 | [Taxi](models/taxi.jpg) | 1.75 × 1.85 × 2.95 | box | metal | 9.6 | rumble | 1, 3, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Bus shelter](models/bus-shelter.jpg) | 3 × 2.5 × 1.5 | box | metal | 11.2 |  | 5, 6, 7, 8, 10 |
| 3 | [Newsstand](models/newsstand.jpg) | 2.3 × 2.7 × 2.2 | box | wood | 13.7 |  | 3, 4, 5, 8, 9, 10 |
| 3 | [Street tree](models/street-tree.jpg) | 3 × 4.6 × 3 | cylinder | wood | 32.5 | sway | 1, 2, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Apple tree](../../model-style-guide/apple-tree.jpg) (reused) | 3.2 × 4.2 × 3.2 | cylinder | wood | 33.8 | sway | 8, 10 |
| 4 | [Billboard](models/billboard.jpg) | 4.2 × 3.6 × 1.2 | box | wood | 18.1 |  | 6, 8, 9, 10 |
| 4 | [Van](models/van.jpg) | 2.1 × 2.4 × 4 | box | metal | 20.2 | rumble | 4, 5, 6, 7, 8, 9, 10 |
| 4 | [Fountain](models/fountain.jpg) | 4.2 × 2.8 × 4.2 | cylinder | stone | 38.8 |  | 4, 6, 7, 8, 9, 10 |
| 5 | [Bus](models/bus.jpg) | 2.4 × 4 × 5.6 | box | metal | 53.8 | rumble | 7, 8, 9, 10 |
| 5 | [Corner shop](models/corner-shop.jpg) | 3.9 × 4.1 × 3.7 | box | stone | 59.2 |  | 7, 9, 10 |
| 5 | [Bakery](models/bakery.jpg) | 4 × 4.3 × 3.8 | box | stone | 65.4 |  | 9, 10 |
| 6 | [Cinema](models/cinema.jpg) | 5.7 × 5.9 × 5.2 | box | stone | 174.9 |  | 10 |
| 6 | [Office](models/office.jpg) | 5.2 × 8.4 × 5.2 | box | stone | 227.1 |  | 10 |
| 6 | [Skyscraper](models/skyscraper.jpg) | 5.2 × 16 × 5.2 | box | stone | 432.6 |  | 10 |

Together with every other model:

![Every model together](set.jpg)

The [example Level "city yard"](../../../packages/levels/examples/city-yard.json) has all of the City's objects in the game. Run `pnpm dev` and open http://localhost:5280/#examples/city-yard.

![The Level city yard on a desktop and a phone](city-yard.jpg)

Shops, bakeries, offices, cinemas and trees stand beyond each Level's edge as scenery, with roads, crossings and paving on the ground.

## Measurements

For high, medium and low detail. All are within [the limits](../../../packages/models/limits.json), which CI checks. Textures are 1024, 512 and 256 pixels for small models, 2048, 1024 and 512 for large ones, and 3072, 2048 and 1024 for the Landmark.

| Model | Category | Triangles | Kilobytes |
|---|---|---|---|
| Bollard | small | 5,616, 1,940, 714 | 549, 166, 55 |
| Pigeon | small | 11,908, 3,992, 982 | 805, 263, 74 |
| Traffic cone | small | 2,364, 1,084, 524 | 511, 176, 63 |
| Parcel | small | 1,916, 588, 396 | 567, 166, 55 |
| Fire hydrant | small | 10,544, 3,868, 944 | 797, 233, 67 |
| Litter bin | small | 9,460, 3,080, 992 | 744, 216, 65 |
| Flower tub | small | 11,696, 3,908, 755 | 699, 222, 69 |
| Post box | large | 11,516, 3,120, 1,384 | 2,265, 604, 152 |
| Traffic light | large | 9,396, 2,884, 1,264 | 2,277, 644, 173 |
| Road sign | large | 6,748, 2,808, 1,074 | 2,376, 691, 168 |
| Scooter | large | 21,796, 5,830, 2,340 | 2,562, 760, 205 |
| Bench | large | 13,672, 4,168, 1,648 | 2,389, 760, 209 |
| Street lamp | large | 18,600, 8,828, 3,962 | 2,236, 795, 242 |
| Phone box | large | 8,452, 1,940, 976 | 2,043, 456, 123 |
| Hot dog cart | large | 17,576, 5,078, 2,044 | 2,271, 711, 195 |
| Cafe table | large | 13,152, 5,192, 2,376 | 2,059, 706, 196 |
| Skip | large | 10,860, 2,628, 1,064 | 2,709, 685, 172 |
| Car | large | 29,242, 6,952, 3,064 | 2,483, 684, 200 |
| Police car | large | 29,174, 6,928, 3,068 | 2,514, 668, 193 |
| Taxi | large | 29,814, 7,164, 3,432 | 2,598, 698, 198 |
| Bus shelter | large | 8,784, 2,726, 1,190 | 1,955, 516, 151 |
| Newsstand | large | 14,948, 4,906, 2,780 | 2,694, 742, 193 |
| Street tree | large | 38,730, 13,030, 3,432 | 2,617, 866, 265 |
| Billboard | large | 13,572, 4,020, 1,786 | 2,584, 675, 187 |
| Van | large | 28,592, 6,696, 2,660 | 2,546, 665, 185 |
| Fountain | large | 27,524, 7,650, 3,978 | 2,337, 719, 241 |
| Bus | large | 43,404, 11,188, 3,696 | 2,816, 912, 201 |
| Corner shop | large | 37,636, 11,884, 3,642 | 3,270, 1,048, 253 |
| Bakery | large | 26,124, 10,476, 3,196 | 3,001, 1,002, 237 |
| Cinema | large | 40,786, 14,826, 3,680 | 3,007, 1,012, 227 |
| Office | large | 36,630, 12,586, 3,564 | 2,191, 721, 203 |
| Skyscraper | landmark | 81,336, 36,538, 9,547 | 6,597, 3,024, 894 |
