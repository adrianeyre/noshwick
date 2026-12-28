# Airport

The Airport's Signature Mechanic is luggage belts, and its Landmark is the Aeroplane. Belts in the floor carry suitcases round corners, onto other belts and round again, so the player waits for them to come past or goes to meet them. The Levels are data in [`packages/levels/worlds/airport`](../../../packages/levels/worlds/airport/), and [`conveyor`](../../../packages/levels/README.md#mechanics) has its own path and speed for every belt in them.

![The start of the Finale on a desktop and a phone, with the Aeroplane in view](finale.jpg)

## Levels

| Level | Seconds | Tiers | Targets | Objects | Belts | Metres per second |
|---|---|---|---|---|---|---|
| 1. Off on holiday | 90 | 2 | suitcase, luggage trolley | 69 | 1 that goes round | 1.2 |
| 2. Checking in | 90 | 3 | cabin case, check in desk | 89 | 2, joined, with an open end | 1.7 |
| 5. The baggage hall | 120 | 4 | luggage scanner, departures board | 125 | 1 that goes round, fed by 2 | 2 |
| 8. Out on the apron | 120 | 5 | jet engine, helicopter | 154 | 2 that go round, 1 that feeds, 1 with an open end | 2.4 to 2.8 |
| 10. The great Aeroplane, the Finale | 150 | 6 | aeroplane | 193 | 2 that go round, 2 that feed | 2.2 to 2.6 |

A Level downloads only what it draws. `pnpm worlds:check` shows how much all ten take at each quality.

![Plans of the five designed Levels, coloured by the Tier at which each object fits, with their belts, gates and passports](levels.jpg)

**1. Off on holiday.** One slow belt goes round in a hall with nothing in the way, and the suitcases on it are Targets. Whatever is missed comes past again. A Magnet lies in the far corner. The Bot cleared it with 79%, 78%, 78%, 77%, 75% of the time left, with seeds 411 to 415.

**2. Checking in.** A long belt turns two corners and sets the cabin cases down at its end, and a second belt joins it on the way. The player can chase the cases, or wait where they arrive. There are a Freeze and a Magnet. The Bot cleared it with 40%, 49%, 36%, 41%, 32% of the time left, with seeds 412 to 416.

**5. The baggage hall.** Two belts feed a carousel. A passport goes round on it, which opens the gate of the baggage store, where two of the luggage scanners are. There are a Magnet and a Freeze. The Bot cleared it with 37%, 38%, 40%, 38%, 40% of the time left, with seeds 413 to 417.

**8. Out on the apron.** Two fast carousels go round in opposite directions. The passport on one of them opens the yard where the helicopters stand. There are a Giant, a Magnet and a Radar. The Bot cleared it with 27%, 21%, 32%, 23%, 22% of the time left, with seeds 414 to 418.

**10. The great Aeroplane, the Finale.** The Aeroplane stands inside a belt, which two others feed from both sides. There are a Magnet, a Freeze and a Radar. There is no Giant, because at the fifth Tier it would make the hole wide enough for the Aeroplane. The Bot cleared it with 21%, 20%, 40%, 35%, 24% of the time left, with seeds 415 to 419.

The Bot used no Power-ups. [`airport.test.ts`](../../../packages/levels/test/airport.test.ts) also checks that nothing on a belt that goes round is ever held up for three seconds, and that everything stays on the ground of the Level.

![The closest view of Levels 1, 2, 5 and 8 on a desktop and a phone](closest.jpg)

## Generated Levels

Levels 3, 4, 6, 7 and 9 were laid out by a script from the patterns in [`airport.ts`](../../../packages/levels/src/generator/worlds/airport.ts), as the [Levels guide](../../../packages/levels/README.md#generated-levels) explains. They use only the models of the designed Levels. The last column is how much of the time the Bot had left with each of its five seeds.

| Level | Seconds | Tiers | Targets | Objects | Adds | The Bot's time left |
|---|---|---|---|---|---|---|
| 3. Baggage reclaim | 100 | 3 | airport seats, baggage tug | 98 | walls | 42%, 46%, 53%, 50%, 41% |
| 4. Carousels | 110 | 4 | suitcase, luggage scanner, departures board | 110 | a gate and its keys, walls | 40%, 37%, 39%, 49%, 37% |
| 6. Out on the apron | 120 | 4 | trunk, propeller, jet engine | 131 | – | 22%, 41%, 45%, 36%, 36% |
| 7. Sorting hall | 120 | 5 | luggage cart, helicopter | 146 | a gate and its keys, walls | 31%, 31%, 27%, 33%, 36% |
| 9. The long queue | 135 | 5 | check in kiosk, check in desk, helicopter | 174 | Sorting | 18%, 26%, 26%, 27%, 32% |

![Plans of the five generated Levels, coloured by the Tier at which each object fits](generated-levels.jpg)

**3. Baggage reclaim.** One great carousel goes right round the start, and two short belts keep it filled. The hole begins inside the ring, and everything it needs goes past.

**4. Carousels.** Two carousels turn on either side of the start. Waiting at one place lets the luggage come to the hole, and the middle of each loop is a good place to wait.

**6. Out on the apron.** Aircraft and vehicles are parked in the open, and a belt brings luggage out to them from the terminal. The food is by the belt and the prizes are far from it.

**7. Sorting hall.** Long belts run side by side, each the other way from the one beside it. Luggage piles up at both ends, and the hole can ride along or cross against the flow.

**9. The long queue.** A single belt winds back and forth between rows of posts and desks. Following it from the start gathers everything once, and stepping across a bend catches it twice.

The five patterns that the first ten Levels choose from, each as the script lays it out for an early, a middle and a late Course:

![Plans of every pattern in Courses 3, 46 and 97](patterns.jpg)

### Levels 11 to 100

The first Levels of a block add nothing, and its last is a Finale with the Landmark.

| Levels | Size | Seconds | Objects | The Bot's time left |
|---|---|---|---|---|
| 11 to 20 | 45 × 39 to 73 × 62 m | 105 to 160 | 113 to 222 | 46% to 22% |
| 21 to 30 | 47 × 40 to 74 × 63 m | 110 to 160 | 122 to 234 | 44% to 23% |
| 31 to 40 | 49 × 41 to 75 × 63 m | 110 to 165 | 129 to 237 | 46% to 23% |
| 41 to 50 | 51 × 43 to 76 × 64 m | 115 to 165 | 135 to 245 | 44% to 23% |
| 51 to 60 | 52 × 44 to 76 × 64 m | 120 to 170 | 144 to 252 | 41% to 21% |
| 61 to 70 | 54 × 46 to 77 × 65 m | 125 to 170 | 152 to 259 | 42% to 23% |
| 71 to 80 | 56 × 47 to 78 × 65 m | 125 to 175 | 159 to 265 | 38% to 21% |
| 81 to 90 | 59 × 49 to 79 × 66 m | 130 to 175 | 167 to 273 | 37% to 22% |
| 91 to 100 | 61 × 51 to 80 × 66 m | 135 to 180 | 175 to 280 | 34% to 19% |

Four more patterns join the first five, one in every second block:

| Pattern | Levels | How it plays |
|---|---|---|
| Pinwheel | 11, 16, 22, 28, 35, 42, 48, 55, 65, 75, 81, 90, 100 | Four belts run round the start like the sails of a windmill, each ending where the next begins. Luggage is thrown out at every corner, and the hole goes round to meet it. |
| The long loop | 31, 37, 46, 52, 67, 73, 79, 87, 94 | One thin loop runs almost the whole width of the hall, with seats on one side and vehicles on the other. The luggage takes a while to come round, so the far side is worth the walk. |
| Three reclaims | 51, 58, 64, 74, 80, 88, 95 | Three small carousels stand in a triangle, and no two turn the same way at the same place. The hole can clear one while the others fill the floor with things it will want next. |
| Transfers | 71, 78, 84, 92, 99 | Two belts come in from the sides, turn towards each other and run down past the start together. The middle is rich but narrow, and stepping out of it means going round a belt. |

| The others | Levels |
|---|---|
| Carousels | 12, 18, 24, 29, 36, 43, 50, 57, 63, 70, 77, 85, 93 |
| Sorting hall | 13, 19, 25, 30, 40, 47, 54, 61, 68, 86, 97 |
| Baggage reclaim | 15, 21, 27, 34, 41, 49, 56, 62, 72, 82, 91 |
| Out on the apron | 14, 20, 26, 33, 39, 45, 53, 59, 69, 76, 83, 89, 96 |
| The long queue | 17, 23, 32, 38, 44, 60, 66, 98 |

![Plans of an early, a middle and a late Level with each of the four new patterns](later-levels.jpg)

## The belts

Arrows run along each belt at its speed, and rails mark its edges. What stands on it turns with it round the corners. At a join it goes on along the other belt, and at an open end things are set down to the left, to the right and straight on by turns, so that they don't pile up. The hole moves beneath a belt as it does anywhere else.

![Level 5's carousel, a second and a half apart](belts.jpg)

## The Aeroplane

It fits at the sixth Tier and not at the fifth. It goes down upright in just over a second.

![The Aeroplane going down at the sixth Tier](aeroplane-falls.jpg)

## Objects

41 kinds and the Aeroplane. 9 are reused from the City, the School, the Supermarket and the Bedroom; the other 32 and the Aeroplane were made for this World by Claude Code, so all are original work and need no credit. Sizes are in metres, and mass is the volume of the shape. Each name links to pictures of it from every side, at each level of detail, at the closest view on a desktop and a phone, and with its collision shape.

"Moves" is how a kind moves while it stands, which is only drawn.

| First Tier | Kind | Width × height × depth | Shape | Material | Mass | Moves | Levels |
|---|---|---|---|---|---|---|---|
| 1 | [Drinks bottle](../supermarket/models/drinks-bottle.jpg) (reused) | 0.4 × 1.1 × 0.4 | cylinder | plastic | 0.1 |  | 1, 2, 3, 5, 6, 7, 8, 9, 10 |
| 1 | [Passport](models/passport.jpg) | 0.85 × 0.3 × 1.1 | box | soft | 0.3 |  | 4, 5, 7, 8 |
| 1 | [Wet floor sign](../supermarket/models/wet-floor-sign.jpg) (reused) | 0.62 × 1.05 × 0.62 | box | plastic | 0.4 |  | 1, 2, 3, 5, 6, 7 |
| 1 | [Queue post](models/queue-post.jpg) | 0.65 × 1.25 × 0.65 | cylinder | metal | 0.4 |  | 1, 2, 4, 5, 7, 9 |
| 1 | [Trainers](../bedroom/models/trainers.jpg) (reused) | 0.95 × 0.5 × 1 | box | soft | 0.5 |  | 5 |
| 1 | [Wheel chock](models/wheel-chock.jpg) | 1.2 × 0.5 × 0.8 | box | plastic | 0.5 |  | 5, 6, 8, 10 |
| 1 | [Traffic cone](../city/models/traffic-cone.jpg) (reused) | 0.8 × 1 × 0.8 | cylinder | plastic | 0.5 |  | 1, 3, 5, 6, 8, 10 |
| 1 | [Parcel](../city/models/parcel.jpg) (reused) | 0.9 × 0.7 × 0.8 | box | soft | 0.5 |  | 1, 2, 3, 4, 5, 7, 8, 9, 10 |
| 1 | [Litter bin](../city/models/litter-bin.jpg) (reused) | 0.8 × 1.2 × 0.8 | cylinder | metal | 0.6 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Hat box](models/hat-box.jpg) | 1 × 0.8 × 1 | cylinder | soft | 0.6 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Aircraft wheel](models/aircraft-wheel.jpg) | 1.25 × 0.58 × 1.25 | cylinder | plastic | 0.7 |  | 2, 3, 5, 6, 8, 10 |
| 1 | [Books](../school/models/books.jpg) (reused) | 1 × 0.9 × 0.8 | box | soft | 0.7 |  | 1, 4, 7 |
| 1 | [Rucksack](models/rucksack.jpg) | 0.88 × 1.25 × 0.74 | box | soft | 0.8 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Teddy bear](../bedroom/models/teddy-bear.jpg) (reused) | 0.95 × 1.15 × 0.8 | box | soft | 0.9 | breathe | 1, 2, 3, 4, 5, 8, 10 |
| 1 | [Cabin case](models/cabin-case.jpg) | 0.85 × 1.6 × 0.65 | box | plastic | 0.9 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Holdall](models/holdall.jpg) | 1.5 × 0.8 × 0.8 | box | soft | 1.0 |  | 1, 2, 3, 4, 5, 6, 7, 8, 10 |
| 1 | [Suitcase](models/suitcase.jpg) | 1.5 × 0.62 × 1.05 | box | plastic | 1.0 |  | 1, 2, 3, 4, 5, 6, 8, 9, 10 |
| 1 | [Cat carrier](models/cat-carrier.jpg) | 1.2 × 1.05 × 0.85 | box | plastic | 1.1 |  | 1, 2, 3, 4, 5, 6, 7, 8, 10 |
| 1 | [Trunk](models/trunk.jpg) | 1.55 × 0.85 × 1 | box | wood | 1.3 |  | 1, 2, 3, 5, 6, 7, 8, 10 |
| 1 | [Guitar case](models/guitar-case.jpg) | 2.4 × 0.55 × 1 | box | plastic | 1.3 |  | 2, 4, 5, 7, 8, 9, 10 |
| 1 | [Check in kiosk](models/check-in-kiosk.jpg) | 1 × 2.2 × 0.9 | box | plastic | 2.0 |  | 1, 2, 3, 5, 9 |
| 2 | [Airport sign](models/airport-sign.jpg) | 2 × 2.3 × 0.7 | box | metal | 3.2 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Luggage trolley](models/luggage-trolley.jpg) | 1.3 × 1.6 × 1.85 | box | metal | 3.8 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Propeller](models/propeller.jpg) | 2.2 × 2.2 × 0.8 | box | metal | 3.9 |  | 2, 3, 5, 6, 7, 8, 10 |
| 2 | [Airport seats](models/airport-seats.jpg) | 3.2 × 1.4 × 1.2 | box | metal | 5.4 |  | 1, 2, 3, 4, 5, 6, 8, 9, 10 |
| 2 | [Security arch](models/security-arch.jpg) | 2.15 × 2.8 × 0.95 | box | metal | 5.7 |  | 2, 3, 5, 6, 7, 9, 10 |
| 2 | [Windsock](models/windsock.jpg) | 2.2 × 4 × 1 | box | metal | 8.8 | sway | 6, 8, 10 |
| 3 | [Baggage tug](models/baggage-tug.jpg) | 1.7 × 1.65 × 2.7 | box | metal | 7.6 | rumble | 3, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Check in desk](models/check-in-desk.jpg) | 2.7 × 1.95 × 1.6 | box | wood | 8.4 |  | 2, 3, 4, 5, 8, 9, 10 |
| 3 | [Luggage cart](models/luggage-cart.jpg) | 1.8 × 1.75 × 3.2 | box | metal | 10.1 |  | 3, 5, 6, 7, 8, 9, 10 |
| 3 | [Luggage scanner](models/luggage-scanner.jpg) | 3.9 × 1.95 × 1.6 | box | metal | 12.2 |  | 3, 4, 5, 6, 7, 8, 9, 10 |
| 4 | [Departures board](models/departures-board.jpg) | 3.95 × 3.3 × 1.1 | box | metal | 14.3 |  | 4, 5, 7, 8, 9, 10 |
| 4 | [Van](../city/models/van.jpg) (reused) | 2.1 × 2.4 × 4 | box | metal | 20.2 | rumble | 8 |
| 4 | [Jet engine](models/jet-engine.jpg) | 2.4 × 2.6 × 3.6 | box | metal | 22.5 |  | 4, 6, 8, 10 |
| 4 | [Passenger steps](models/passenger-steps.jpg) | 2.15 × 3.65 × 3.7 | box | metal | 29.0 |  | 4, 6, 7, 8, 9, 10 |
| 4 | [Radar](models/radar.jpg) | 3.8 × 4.4 × 3.8 | cylinder | metal | 49.9 | spin | 4, 7, 8, 10 |
| 5 | [Fuel tanker](models/fuel-tanker.jpg) | 2.7 × 2.98 × 5.95 | box | metal | 47.9 | rumble | 7, 10 |
| 5 | [Helicopter](models/helicopter.jpg) | 4.05 × 2.95 × 4.05 | box | metal | 48.4 | rotor | 7, 8, 9, 10 |
| 5 | [Airport fire engine](models/airport-fire-engine.jpg) | 2.8 × 3.15 × 5.6 | box | metal | 49.4 | rumble | 9, 10 |
| 6 | [Light aircraft](models/light-aircraft.jpg) | 5.8 × 2.6 × 4.6 | box | metal | 69.4 |  | 10 |
| 6 | [Hangar](models/hangar.jpg) | 6 × 4.6 × 5.4 | box | metal | 149.0 |  | 10 |
| 6 | [Aeroplane](models/aeroplane.jpg) | 5.6 × 5.2 × 5.8 | box | metal | 168.9 |  | 10 |

The [terminal wall](models/terminal-wall.jpg) and the [control tower](models/control-tower.jpg) stand beyond each Level's edge as scenery.

Together with every other model:

![Every model together](set.jpg)

The [example Level "airport yard"](../../../packages/levels/examples/airport-yard.json) has all of the Airport's objects in the game. Run `pnpm dev` and open http://localhost:5280/#examples/airport-yard.

![The Level airport yard on a desktop and a phone](airport-yard.jpg)

## Measurements

For high, medium and low detail. All are within [the limits](../../../packages/models/limits.json), which CI checks. Textures are 1024, 512 and 256 pixels for small models, 2048, 1024 and 512 for large ones, and 3072, 2048 and 1024 for the Landmark.

| Model | Category | Triangles | Kilobytes |
|---|---|---|---|
| Passport | small | 2,208, 544, 328 | 541, 146, 50 |
| Queue post | small | 4,392, 1,560, 560 | 639, 184, 58 |
| Wheel chock | small | 2,500, 652, 380 | 688, 188, 52 |
| Hat box | small | 7,224, 1,768, 780 | 755, 203, 61 |
| Aircraft wheel | small | 8,600, 3,860, 734 | 633, 220, 63 |
| Rucksack | small | 7,536, 1,900, 772 | 825, 230, 78 |
| Cabin case | large | 7,324, 2,220, 700 | 2,217, 663, 140 |
| Holdall | large | 4,072, 1,244, 468 | 2,090, 646, 181 |
| Suitcase | large | 4,952, 1,132, 438 | 2,274, 596, 127 |
| Cat carrier | small | 7,452, 2,122, 982 | 743, 200, 64 |
| Trunk | large | 5,572, 1,512, 424 | 2,381, 662, 145 |
| Guitar case | large | 6,040, 1,600, 614 | 1,926, 597, 132 |
| Check in kiosk | large | 4,244, 724, 436 | 2,145, 554, 120 |
| Airport sign | large | 8,652, 2,524, 1,148 | 2,364, 638, 158 |
| Luggage trolley | large | 16,156, 4,240, 1,944 | 2,559, 728, 176 |
| Propeller | large | 4,904, 1,504, 384 | 2,430, 725, 185 |
| Airport seats | large | 9,992, 2,540, 1,110 | 2,406, 718, 177 |
| Security arch | large | 7,928, 1,792, 1,128 | 2,342, 555, 134 |
| Windsock | large | 9,160, 3,148, 898 | 2,183, 620, 165 |
| Baggage tug | large | 26,876, 6,250, 2,550 | 2,822, 739, 195 |
| Check in desk | large | 11,124, 2,824, 1,046 | 2,745, 680, 156 |
| Luggage cart | large | 36,056, 8,342, 3,176 | 3,028, 774, 217 |
| Luggage scanner | large | 12,836, 3,706, 1,588 | 2,509, 675, 162 |
| Departures board | large | 37,304, 10,352, 1,168 | 2,733, 735, 119 |
| Jet engine | large | 11,516, 4,178, 1,778 | 2,285, 644, 172 |
| Passenger steps | large | 25,964, 6,716, 3,424 | 2,799, 765, 181 |
| Radar | large | 16,672, 5,184, 2,766 | 2,049, 560, 176 |
| Fuel tanker | large | 44,617, 11,787, 3,780 | 2,792, 850, 218 |
| Helicopter | large | 18,968, 5,424, 1,867 | 2,227, 684, 170 |
| Airport fire engine | large | 44,914, 11,032, 3,436 | 2,956, 827, 196 |
| Light aircraft | large | 29,724, 6,510, 2,398 | 2,423, 648, 177 |
| Hangar | large | 16,828, 5,512, 2,264 | 1,690, 591, 165 |
| Aeroplane | landmark | 66,880, 19,088, 5,994 | 4,747, 2,151, 612 |
| Terminal wall | large | 7,544, 1,896, 712 | 1,757, 594, 126 |
| Control tower | large | 29,796, 11,556, 3,472 | 1,841, 712, 190 |
