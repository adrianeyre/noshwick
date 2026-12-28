# Harbour

The Harbour's Signature Mechanic is a tide that moves whatever floats, and turns, and its Landmark is the Cargo ship. The dock stays still while barrels, crates and boats drift past it one way and then the other, so the player learns to wait where something will come back. The Levels are data in [`packages/levels/worlds/harbour`](../../../packages/levels/worlds/harbour/), and [`tide`](../../../packages/levels/README.md#mechanics) sets the water and the rhythm in each of them.

![The start of the Finale on a desktop and a phone, with the Cargo ship in view](finale.jpg)

## Levels

| Level | Seconds | Tiers | Targets | Objects | Of which afloat | Tide, metres per second | Seconds each way |
|---|---|---|---|---|---|---|---|
| 1. Calm water | 90 | 3 | barrel, cargo crate | 57 | 12 | 0.8 | 14 |
| 2. Along the jetty | 90 | 3 | lobster pot, rowing boat | 77 | 22 | 1.1 | 12 |
| 5. Heavy anchors | 120 | 4 | cable reel, motorboat, container red | 113 | 24 | 1.3 | 10 |
| 8. A tide between the quays | 120 | 5 | sailing boat, fishing boat, tugboat | 139 | 39 | 1.6 | 10 |
| 10. The Cargo ship, the Finale | 150 | 6 | cargo ship | 200 | 53 | 1.7 | 10 |

A Level downloads only what it draws. `pnpm worlds:check` shows how much all ten take at each quality.

![Plans of the five designed Levels, coloured by the Tier at which each object fits, with the water in blue](levels.jpg)

**1. Calm water.** The water is all along the north, away from the start, and nothing in it is needed: the dock alone has enough barrels and cargo crates. The tide is slow, runs for 14 seconds each way and warns for 4, so the first thing to see is that what floats goes one way and comes back. The Bot cleared it with 69%, 69%, 69%, 68% and 70% of the time left, with seeds 3101 to 3105.

**2. Along the jetty.** A wooden jetty runs south between two basins, and the tide runs along it. The rowing boats all float, and some of the lobster pots do too. A Magnet lies at the end of the jetty. The Bot cleared it with 68%, 69%, 70%, 70% and 68% of the time left, with seeds 3202 to 3206.

**5. Heavy anchors.** Anchors are heavy items: one slows the hole for 4 seconds, and with the Weight rule a second one close behind slows it further. They lie on the ways to the Targets, so it pays to steer around them or to space them out. The red containers and the cable reels stand on the dock, and the motorboats drift. There are a Magnet and a Freeze. The Bot cleared it with 48%, 35%, 38%, 35% and 44% of the time left, with seeds 3303 to 3307.

**8. A tide between the quays.** The sea reaches in between the quays, and all the Targets float: sailing boats, fishing boats and tugboats. The heavier the boat, the less the tide moves it. There are a Freeze and a Magnet. The Bot cleared it with 28%, 19%, 20%, 28% and 18% of the time left, with seeds 3404 to 3408.

**10. The Cargo ship, the Finale.** The Cargo ship lies ahead of the hole, in view from the start, and is the only Target. It is too heavy for the tide, so it waits while everything around it drifts. There are a Magnet and a Freeze. There is no Giant, because at the fifth Tier it would make the hole wide enough for the ship. The Bot cleared it with 44%, 40%, 32%, 36% and 42% of the time left, with seeds 3505 to 3509.

The Bot collects no Power-ups in these runs. [`harbour.test.ts`](../../../packages/levels/test/harbour.test.ts) also lets the tide run out and back in each Level, to check that it takes what floats and brings it back, moves nothing on the dock, and leaves every Target where the hole can reach it.

## Generated Levels

Levels 3, 4, 6, 7 and 9 were laid out by a script from the patterns in [`harbour.ts`](../../../packages/levels/src/generator/worlds/harbour.ts), as the [Levels guide](../../../packages/levels/README.md#generated-levels) explains. They use only the models of the designed Levels. The last column is how much of the time the Bot had left with each of its five seeds.

| Level | Seconds | Tiers | Targets | Objects | Adds | The Bot's time left |
|---|---|---|---|---|---|---|
| 3. North basin | 100 | 3 | rowing boat, motorboat | 100 | Weight | 59%, 58%, 61%, 59%, 60% |
| 4. Fingers and piers | 110 | 4 | rowing boat, container red | 115 | – | 39%, 63%, 60%, 43%, 52% |
| 6. Harbour corner | 120 | 4 | traffic cone, rowing boat, container blue | 131 | Weight | 37%, 40%, 44%, 44%, 39% |
| 7. Two docks | 120 | 5 | crab, container red, tugboat | 146 | Sorting | 31%, 41%, 27%, 36%, 32% |
| 9. Canal | 135 | 5 | rope fence, cargo crate, sailing boat | 167 | Sorting, Weight | 28%, 32%, 24%, 24%, 32% |

![Plans of the five generated Levels, coloured by the Tier at which each object fits](generated-levels.jpg)

**3. North basin.** The whole north is water, and its boats drift from one end to the other. The player feeds on the quay and goes in when the tide has brought the boats together.

**4. Fingers and piers.** Narrow docks reach in from the sea with piers of planks between them. A boat in a dock can only go in and out, so each pier is a place to lie in wait.

**6. Harbour corner.** The water turns a corner, and what drifts along one arm is squeezed into the bend. That is where the player finds the most, for as long as the tide runs that way.

**7. Two docks.** There is a dock on either side of the start, and the tide runs from north to south in both. While the boats of one are out of reach, those of the other are close.

**9. Canal.** A canal crosses the south, and there are quays on both sides of it. The tide carries everything along it, so the player can wait at one end while the boats arrive.

The five patterns that the first ten Levels choose from, each as the script lays it out for an early, a middle and a late Course:

![Plans of every pattern in Courses 3, 46 and 97](patterns.jpg)

### Levels 11 to 100

The first Levels of a block add nothing, and its last is a Finale with the Landmark.

| Levels | Size | Seconds | Objects | The Bot's time left |
|---|---|---|---|---|
| 11 to 20 | 43 × 35 to 76 × 62 m | 105 to 160 | 116 to 224 | 50% to 29% |
| 21 to 30 | 45 × 37 to 77 × 63 m | 110 to 160 | 122 to 226 | 49% to 29% |
| 31 to 40 | 46 × 38 to 77 × 63 m | 110 to 165 | 129 to 238 | 43% to 27% |
| 41 to 50 | 48 × 40 to 78 × 64 m | 115 to 165 | 138 to 245 | 47% to 23% |
| 51 to 60 | 50 × 42 to 78 × 64 m | 120 to 170 | 151 to 249 | 46% to 25% |
| 61 to 70 | 52 × 43 to 79 × 65 m | 125 to 170 | 155 to 258 | 41% to 23% |
| 71 to 80 | 55 × 45 to 79 × 65 m | 125 to 175 | 161 to 262 | 44% to 23% |
| 81 to 90 | 57 × 47 to 80 × 66 m | 130 to 175 | 169 to 272 | 37% to 24% |
| 91 to 100 | 59 × 49 to 80 × 66 m | 135 to 180 | 175 to 278 | 41% to 20% |

Four more patterns join the first five, one in every second block:

| Pattern | Levels | How it plays |
|---|---|---|
| Sea wall | 11, 17, 23, 29, 35, 41, 47, 54, 62, 68, 77, 89, 96 | There is water to the north and to the south, and a long quay between them. The tide runs the same way in both, so the boats of either gather at one end of the quay together. |
| Inner basins | 31, 38, 45, 55, 63, 79, 85 | Two basins lie inland in opposite corners, with quay on every side. Nothing can drift away from them, and the player walks round each to meet the boats at whichever end they are. |
| Open side | 51, 58, 66, 80, 86, 95 | The whole of one side is sea, and the town crowds up to it on the other. The tide takes the boats from north to south and back, so the player waits by the pier in the middle. |
| Row of locks | 71, 84, 99 | Three small basins lie in a row with bridges of quay between them. Each holds its own boats at its own end, and the hole crosses the bridges to be at the right one in time. |

| The others | Levels |
|---|---|
| North basin | 12, 18, 24, 30, 37, 44, 52, 60, 74, 82, 92, 98 |
| Canal | 13, 19, 25, 33, 39, 48, 57, 69, 75, 87, 93 |
| Two docks | 14, 20, 26, 32, 40, 46, 53, 59, 65, 72, 78, 90, 97 |
| Harbour corner | 15, 21, 27, 36, 43, 49, 56, 64, 70, 76, 83, 91 |
| Fingers and piers | 16, 22, 28, 34, 42, 50, 61, 67, 73, 81, 88, 94, 100 |

![Plans of an early, a middle and a late Level with each of the four new patterns](later-levels.jpg)

## The tide

![The tide just before it turns, on a desktop and a phone](tide.jpg)

Whatever stands in the water floats: it sits a little lower and rocks. The tide moves it along, the lighter it is the faster, for a set time. After a moment of still water it runs the other way, and that never changes. Arrows drift over the water the way that it runs. Before each turn a ship's horn sounds, a notice is shown and arrows appear for the new way. With reduced motion the water and its arrows keep still, and the arrows still turn round.

The tide never moves the hole, or anything on the dock. The bank stops what floats, and what a boat squeezes over the bank is taken back. The pushing is the Garden's, in [`water.ts`](../../../packages/simulation/src/mechanics/water.ts), which never leaves an object where the hole can't reach it: see [ADR 0009](../../architectural-decision-record/0009-water-moves-objects-at-a-speed.md). The tide itself is one module, [`tide.ts`](../../../packages/simulation/src/mechanics/tide.ts).

The closest view, at the start of the first Level:

![The start of the first Level on a desktop and a phone](closest.jpg)

## Landmark

The Cargo ship's collision shape is 4.15 m wide, 6.7 m tall and 7 m long. It fits at the sixth Tier and not at the fifth, which [`cargo-ship.test.ts`](../../../packages/simulation/test/cargo-ship.test.ts) checks from many directions. It stays upright and goes down in between one and three seconds.

![The Cargo ship going down at the sixth Tier](cargo-ship-falls.jpg)

[Pictures of the Cargo ship from every side](models/cargo-ship.jpg).

## Objects

39 kinds and the Cargo ship. Five are reused from earlier Worlds: bucket, forklift, parcel, traffic cone, van. The other 34 were made for this World by Claude Code, so all are original work and need no credit. Sizes are in metres, and mass is the volume of the shape. Each name links to pictures of it from every side, at each level of detail, at the closest view on a desktop and a phone, and with its collision shape.

"Moves" is how a kind moves while it stands, which is only drawn. Anything that floats rocks as well.

| First Tier | Kind | Width × height × depth | Shape | Material | Mass | Moves | Levels |
|---|---|---|---|---|---|---|---|
| 1 | [Life ring](models/life-ring.jpg) | 1.2 × 0.3 × 1.2 | cylinder | plastic | 0.3 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Bucket](../farmyard/models/bucket.jpg) (reused) | 0.8 × 0.75 × 0.8 | cylinder | metal | 0.4 |  | 2, 3, 4, 6, 7, 8, 9, 10 |
| 1 | [Traffic cone](../city/models/traffic-cone.jpg) (reused) | 0.8 × 1 × 0.8 | cylinder | plastic | 0.5 |  | 3, 4, 5, 6, 7, 10 |
| 1 | [Parcel](../city/models/parcel.jpg) (reused) | 0.9 × 0.7 × 0.8 | box | soft | 0.5 |  | 3, 4, 5, 8, 10 |
| 1 | [Ship lantern](models/ship-lantern.jpg) | 0.75 × 1.15 × 0.75 | cylinder | metal | 0.5 |  | 1, 2, 5, 8, 9, 10 |
| 1 | [Fish crate](models/fish-crate.jpg) | 1.2 × 0.55 × 0.85 | box | plastic | 0.6 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Rope coil](models/rope-coil.jpg) | 1.2 × 0.5 × 1.2 | cylinder | soft | 0.6 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Gull](models/gull.jpg) | 0.56 × 0.95 × 1.1 | box | soft | 0.6 | peck | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Crab](models/crab.jpg) | 1.25 × 0.75 × 0.7 | box | soft | 0.7 | breathe | 1, 2, 6, 7, 8, 10 |
| 1 | [Oil drum](models/oil-drum.jpg) | 0.9 × 1.2 × 0.9 | cylinder | metal | 0.8 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Lobster pot](models/lobster-pot.jpg) | 1.2 × 0.8 × 0.85 | box | wood | 0.8 |  | 1, 2, 3, 4, 5, 7, 8, 10 |
| 1 | [Mooring bollard](models/mooring-bollard.jpg) | 1.25 × 0.85 × 0.8 | box | metal | 0.9 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Barrel](models/barrel.jpg) | 1 × 1.2 × 1 | cylinder | wood | 0.9 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Rope fence](models/rope-fence.jpg) | 2.4 × 1.15 × 0.4 | box | metal | 1.1 |  | 1, 3, 4, 6, 7, 9, 10 |
| 1 | [Mooring buoy](models/mooring-buoy.jpg) | 1.15 × 1.2 × 1.15 | cylinder | plastic | 1.2 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Fuel pump](models/fuel-pump.jpg) | 1.05 × 2.2 × 0.85 | box | metal | 2.0 |  | 2, 3, 4, 5, 7, 8, 9, 10 |
| 2 | [Cargo crate](models/cargo-crate.jpg) | 1.55 × 1.5 × 1.55 | box | wood | 3.6 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Sack stack](models/sack-stack.jpg) | 1.95 × 1.3 × 1.55 | box | soft | 3.9 |  | 2, 3, 4, 5, 6, 8, 9, 10 |
| 2 | [Cable reel](models/cable-reel.jpg) | 1.35 × 1.75 × 1.75 | box | wood | 4.1 |  | 1, 2, 4, 5, 7, 8, 9, 10 |
| 2 | [Anchor](models/anchor.jpg) | 2 × 2.3 × 0.95 | box | metal | 4.4 |  | 1, 2, 3, 4, 5, 6, 7, 8, 10 |
| 2 | [Rowing boat](models/rowing-boat.jpg) | 1.55 × 0.95 × 3.2 | box | wood | 4.7 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Channel buoy](models/channel-buoy.jpg) | 2 × 3.1 × 2 | cylinder | metal | 9.7 | rock | 1, 2, 3, 4, 6, 7, 8, 9, 10 |
| 3 | [Fishing nets](models/fishing-nets.jpg) | 2.1 × 1.05 × 1.6 | box | soft | 3.5 |  | 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Motorboat](models/motorboat.jpg) | 1.95 × 1.5 × 4 | box | plastic | 11.7 |  | 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Fish stall](models/fish-stall.jpg) | 2.9 × 2.7 × 1.8 | box | wood | 14.1 |  | 2, 3, 4, 6, 7, 8, 9, 10 |
| 4 | [Forklift](../supermarket/models/forklift.jpg) (reused) | 1.7 × 2.7 × 3.2 | box | metal | 14.7 | rumble | 5, 7, 8, 10 |
| 4 | [Container red](models/container-red.jpg) | 2.15 × 2.25 × 4.05 | box | metal | 19.6 |  | 4, 5, 6, 7, 8, 9, 10 |
| 4 | [Container blue](models/container-blue.jpg) | 2.15 × 2.25 × 4.05 | box | metal | 19.6 |  | 4, 5, 6, 7, 8, 9, 10 |
| 4 | [Container yellow](models/container-yellow.jpg) | 2.15 × 2.25 × 4.05 | box | metal | 19.6 |  | 4, 5, 6, 7, 8, 9, 10 |
| 4 | [Van](../city/models/van.jpg) (reused) | 2.1 × 2.4 × 4 | box | metal | 20.2 | rumble | 8, 9, 10 |
| 4 | [Lighthouse](models/lighthouse.jpg) | 4.2 × 8.6 × 4.2 | cylinder | stone | 119.1 |  | 10 |
| 5 | [Sea wall](models/sea-wall.jpg) | 8 × 2.7 × 1.3 | box | stone | 28.1 |  | 10 |
| 5 | [Sailing boat](models/sailing-boat.jpg) | 1.92 × 5.3 × 4.4 | box | wood | 44.8 |  | 5, 7, 8, 9, 10 |
| 5 | [Fishing boat](models/fishing-boat.jpg) | 2.35 × 4.1 × 5.3 | box | wood | 51.1 |  | 5, 7, 8, 9, 10 |
| 5 | [Tugboat](models/tugboat.jpg) | 2.8 × 4.2 × 5 | box | metal | 58.8 |  | 7, 8, 9, 10 |
| 5 | [Harbour office](models/harbour-office.jpg) | 3.9 × 5.1 × 3.6 | box | wood | 71.6 |  | 1, 7, 8, 9, 10 |
| 5 | [Harbour crane](models/harbour-crane.jpg) | 3.5 × 7.2 × 3.6 | box | metal | 90.7 |  | 5, 8, 10 |
| 6 | [Warehouse](models/warehouse.jpg) | 5.7 × 5 × 5.6 | box | stone | 159.6 |  | 10 |
| 6 | [Harbour houses](models/harbour-houses.jpg) | 7.4 × 6 × 3.7 | box | wood | 164.3 |  | 10 |
| 6 | [Cargo ship](models/cargo-ship.jpg) | 4.15 × 6.7 × 7 | box | metal | 194.6 |  | 10 |

Together with every other model:

![Every model together](set.jpg)

The [example Level "harbour yard"](../../../packages/levels/examples/harbour-yard.json) has all of the Harbour's new objects in the game, with the tide running. Run `pnpm dev` and open http://localhost:5280/#examples/harbour-yard.

![The Level harbour yard on a desktop and a phone](harbour-yard.jpg)

Boats, warehouses, houses, cranes, containers and a lighthouse stand around each Level as scenery. The ground is a quay of worn stone blocks, with a timber jetty and the open sea beyond.

## Measurements

For high, medium and low detail. All are within [the limits](../../../packages/models/limits.json), which CI checks. Textures are 1024, 512 and 256 pixels for small models, 2048, 1024 and 512 for large ones, and 3072, 2048 and 1024 for the Landmark.

| Model | Category | Triangles | Kilobytes |
|---|---|---|---|
| Barrel | small | 4,576, 2,200, 752 | 699, 226, 64 |
| Crab | small | 11,080, 3,276, 998 | 778, 235, 78 |
| Fish crate | small | 8,988, 2,988, 900 | 901, 224, 66 |
| Gull | small | 11,920, 3,836, 998 | 792, 254, 71 |
| Life ring | small | 2,592, 900, 210 | 652, 218, 46 |
| Lobster pot | small | 11,668, 3,378, 998 | 1,016, 329, 87 |
| Mooring bollard | small | 5,568, 2,312, 996 | 909, 263, 89 |
| Mooring buoy | small | 4,352, 1,772, 579 | 630, 180, 60 |
| Oil drum | small | 3,992, 1,870, 636 | 654, 173, 58 |
| Rope coil | small | 6,908, 2,496, 816 | 1,003, 302, 93 |
| Ship lantern | small | 7,304, 2,698, 986 | 703, 217, 77 |
| Anchor | large | 9,300, 4,348, 2,056 | 2,367, 727, 209 |
| Cable reel | large | 19,996, 7,690, 1,564 | 2,338, 875, 218 |
| Cargo crate | large | 6,016, 3,336, 560 | 2,474, 908, 212 |
| Channel buoy | large | 9,656, 4,380, 2,836 | 2,447, 750, 197 |
| Container blue | large | 8,056, 2,888, 1,224 | 2,862, 561, 142 |
| Container red | large | 5,176, 2,072, 792 | 2,659, 540, 130 |
| Container yellow | large | 5,144, 2,072, 792 | 2,598, 519, 127 |
| Fish stall | large | 25,782, 9,680, 2,488 | 3,148, 977, 225 |
| Fishing boat | large | 28,950, 9,936, 3,616 | 3,316, 989, 254 |
| Fishing nets | large | 14,814, 5,090, 1,528 | 2,824, 1,067, 305 |
| Fuel pump | large | 8,108, 2,464, 794 | 2,416, 697, 168 |
| Harbour crane | large | 16,792, 6,924, 3,068 | 2,916, 786, 191 |
| Harbour houses | large | 41,968, 13,752, 3,960 | 3,647, 1,114, 186 |
| Harbour office | large | 12,770, 3,898, 1,696 | 2,531, 742, 198 |
| Lighthouse | large | 27,700, 10,372, 3,570 | 2,538, 755, 209 |
| Motorboat | large | 8,563, 2,307, 989 | 2,150, 570, 166 |
| Rope fence | large | 7,560, 2,864, 1,168 | 2,174, 687, 212 |
| Rowing boat | large | 5,876, 1,782, 878 | 2,701, 889, 246 |
| Sack stack | large | 23,644, 10,924, 1,200 | 2,992, 986, 211 |
| Sailing boat | large | 9,036, 2,478, 1,190 | 2,682, 769, 208 |
| Sea wall | large | 13,820, 5,704, 2,836 | 2,491, 819, 239 |
| Tugboat | large | 30,962, 11,022, 3,954 | 3,087, 886, 236 |
| Warehouse | large | 21,148, 5,828, 2,322 | 3,286, 994, 218 |
| Cargo ship | landmark | 113,382, 38,490, 8,393 | 6,742, 2,653, 704 |
