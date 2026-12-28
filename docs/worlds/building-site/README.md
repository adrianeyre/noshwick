# Building site

The Building site's Signature Mechanic is cranes that swing loads over the Level and drop them, and its Landmark is the Crane. A mark on the ground shows where each load will land. A hole that waits there catches it if it fits, and otherwise it stays beside the rim for later. The Levels are data in [`packages/levels/worlds/building-site`](../../../packages/levels/worlds/building-site/), and [`crane`](../../../packages/levels/README.md#mechanics) has its own path, drops, loads and times in each of them.

![The start of the Finale on a desktop and a phone, with the Crane in view](finale.jpg)

## Levels

| Level | Seconds | Tiers | Targets | Objects | Loads | Bombs | What the cranes bring |
|---|---|---|---|---|---|---|---|
| 1. Special delivery | 90 | 3 | brick pallet, cable drum | 58 | 3 | 0 | brick pallet |
| 2. Catch the generators | 90 | 3 | generator, cement mixer | 77 | 4 | 0 | generator, cable drum |
| 5. Two cranes | 120 | 4 | girders, dumper | 126 | 11 | 4 | girders; pipes, brick pallet, cable drum, generator |
| 8. The busy site | 120 | 5 | portable toilet, digger | 154 | 11 | 5 | portable toilet; dumper, skip, pipes, water tank |
| 10. The great Crane, the Finale | 150 | 6 | crane | 208 | 14 | 5 | girders, dumper, water tank, pipes, skip; brick pallet, skip, portable toilet, generator, water tank, dumper, girders |

A Level downloads only what it draws. `pnpm worlds:check` shows how much all ten take at each quality.

![Plans of the five designed Levels, coloured by the Tier at which each object fits, with the way and the drops of every crane](levels.jpg)

**1. Special delivery.** One slow crane puts three brick pallets down in a row on open concrete, where nothing else stands. The first usually comes down while the hole is still too small for it, so there is time to see that nothing bad happens. The Bot cleared it with 54%, 53%, 52%, 53% and 53% of the time left, with seeds 1031 to 1035.

**2. Catch the generators.** One faster crane brings all three generators, to places on both sides of the concrete, so it pays to be at the next mark in time. The cement mixers stand in the corners. The Bot cleared it with 50%, 51%, 51%, 49% and 51% of the time left, with seeds 1042 to 1046.

**5. Two cranes.** The western crane brings the girders and the eastern one brings pipes, bricks and cable, which help the hole to grow. Four bombs lie between them, a Magnet lies beside the girders, and a Shield stands on the way to one of the bombs. The Bot cleared it with 31%, 30%, 36%, 29% and 31% of the time left, with seeds 1053 to 1057.

**8. The busy site.** Portable toilets come down in the west while dumpers, skips and a water tank come down in the east. The diggers in the north and the far corner only fit at the fourth Tier. There are five bombs, a Freeze, a Radar and a Shield near the start. The Bot cleared it with 38%, 37%, 36%, 36% and 35% of the time left, with seeds 1064 to 1068.

**10. The great Crane, the Finale.** The Crane stands ahead of the hole behind a row of barriers, in view from the start, and is the only Target. Two cranes bring fourteen heavy loads along both sides, which help the hole to grow. There are five bombs, a Magnet and a Freeze. There is no Giant, because at the fifth Tier it would make the hole wide enough for the Crane. The Bot cleared it with 32%, 33%, 29%, 32% and 33% of the time left, with seeds 1075 to 1079.

The Bot used no Power-ups. [`building-site.test.ts`](../../../packages/levels/test/building-site.test.ts) also checks that every load is marked for at least a second and a half before it falls, and that all of them land.

![The closest view of Levels 1, 2, 5 and 8 on a desktop and a phone](closest.jpg)

## Generated Levels

Levels 3, 4, 6, 7 and 9 were laid out by a script from the patterns in [`building-site.ts`](../../../packages/levels/src/generator/worlds/building-site.ts), as the [Levels guide](../../../packages/levels/README.md#generated-levels) explains. They use only the models of the designed Levels. The last column is how much of the time the Bot had left with each of its five seeds.

| Level | Seconds | Tiers | Targets | Objects | Adds | The Bot's time left |
|---|---|---|---|---|---|---|
| 3. North yard | 100 | 3 | portable toilet, skip | 100 | bombs | 50%, 42%, 28%, 45%, 45% |
| 4. Two cranes | 110 | 4 | plate compactor, pipes, road roller | 112 | – | 49%, 39%, 31%, 39%, 34% |
| 6. Brick stacks | 120 | 4 | pipes, road roller | 131 | bombs | 32%, 30%, 35%, 35%, 28% |
| 7. Foundations | 120 | 5 | traffic cone, skip, scaffolding | 142 | Weight | 15%, 24%, 38%, 39%, 31% |
| 9. Haul road | 135 | 5 | water tank, cement lorry | 164 | bombs, Weight | 20%, 30%, 23%, 28%, 26% |

![Plans of the five generated Levels, coloured by the Tier at which each object fits](generated-levels.jpg)

**3. North yard.** One crane lays its loads out in a line along the north. The rest of the site is open, so the player keeps an eye on the marks and comes back for each load.

**4. Two cranes.** A crane on each side works down its own yard. They take turns, so something always lands on the side where the player isn't.

**6. Brick stacks.** Pallets of bricks stand in straight lanes like a small town, and a crane adds to them from above. The lanes hide what is round the corner, loads and all.

**7. Foundations.** The ground floor of a building is marked out round the start, with barriers on all sides and machines beyond them. Two cranes feed it from the north and from one side.

**9. Haul road.** A road runs across the site, lined with parked machines and cones, and a crane drops heavy loads at its far end. The player grows along the road to be ready for them.

The five patterns that the first ten Levels choose from, each as the script lays it out for an early, a middle and a late Course:

![Plans of every pattern in Courses 3, 46 and 97](patterns.jpg)

### Levels 11 to 100

The first Levels of a block add nothing, and its last is a Finale with the Landmark.

| Levels | Size | Seconds | Objects | The Bot's time left |
|---|---|---|---|---|
| 11 to 20 | 42 × 39 to 71 × 62 m | 105 to 160 | 113 to 220 | 44% to 25% |
| 21 to 30 | 44 × 40 to 72 × 63 m | 110 to 160 | 122 to 226 | 45% to 26% |
| 31 to 40 | 45 × 41 to 73 × 63 m | 110 to 165 | 129 to 234 | 42% to 24% |
| 41 to 50 | 47 × 43 to 74 × 64 m | 115 to 165 | 135 to 242 | 43% to 25% |
| 51 to 60 | 50 × 44 to 76 × 64 m | 120 to 170 | 145 to 249 | 42% to 23% |
| 61 to 70 | 52 × 46 to 77 × 65 m | 125 to 170 | 152 to 256 | 40% to 22% |
| 71 to 80 | 54 × 47 to 78 × 65 m | 125 to 175 | 161 to 262 | 38% to 24% |
| 81 to 90 | 56 × 49 to 79 × 66 m | 130 to 175 | 167 to 270 | 40% to 20% |
| 91 to 100 | 59 × 51 to 80 × 66 m | 135 to 180 | 175 to 277 | 36% to 19% |

Four more patterns join the first five, one in every second block:

| Pattern | Levels | How it plays |
|---|---|---|
| Deep reach | 11, 17, 23, 29, 35, 41, 47, 60, 67, 78, 88, 97 | A crane reaches far into the site and sets its loads down close to the start. The stores stand round the outside, so the player goes out to grow and comes back for the loads. |
| Road works | 31, 37, 43, 50, 56, 66, 73, 83, 89, 96 | A road from north to south has been dug up, with cones along both sides, while a crane works over the yard beside it. The road is quick to clear, and the yard is worth more. |
| Three cranes | 51, 59, 65, 76, 85, 94 | Cranes work on three sides at once, each with a short row of marks. Somewhere a load is always on its way down, and the only quiet place is the middle, which is soon empty. |
| Machine depot | 71, 77, 84, 92, 98 | Machines are parked nose to tail in long rows, and a crane loads the last of them from above. Every row needs a larger hole than the one before it, so the order matters. |

| The others | Levels |
|---|---|
| North yard | 12, 18, 24, 30, 38, 46, 55, 62, 69, 79, 87, 95 |
| Two cranes | 13, 19, 25, 32, 39, 45, 53, 68, 74, 91 |
| Haul road | 14, 20, 26, 33, 44, 52, 58, 64, 75, 82, 90 |
| Brick stacks | 15, 21, 27, 34, 40, 48, 54, 61, 72, 81, 93, 99 |
| Foundations | 16, 22, 28, 36, 42, 49, 57, 63, 70, 80, 86, 100 |

![Plans of an early, a middle and a late Level with each of the four new patterns](later-levels.jpg)

## The cranes

The mark is there from the moment that a crane sets off: a striped ring with four arrows and a soft shadow, which is also drawn over the opening of a hole that waits beneath it. While the load hangs over it, a solid band closes round the ring, three bleeps are heard and a notice says that a load is coming down, so nothing depends on colour or sound alone. A jib that hides the hole fades. With reduced motion, the arrows stay still.

![The mark, the warning, a load that lands and one that a hole catches, on a desktop and a phone](crane.jpg)

The working cranes are yellow and stand beyond the edge, where the hole can't reach them. The Crane that is the Landmark is red and cream.

## The Crane

It is 7.6 m wide and 15 m tall. It fits at the sixth Tier and not at the fifth, which [`crane-landmark.test.ts`](../../../packages/simulation/test/crane-landmark.test.ts) checks from many directions. It slides to the middle of the hole, stays upright and takes between one and three seconds to go down.

![The Crane going down at the sixth Tier](crane-falls.jpg)

[Pictures of the Crane from every side](models/crane.jpg).

## Objects

35 kinds and the Crane. 10 are reused from other Worlds: bucket, forklift, lunch box, mug, road sign, skip, traffic cone, van, water tank, wheelbarrow. The other 25, the Crane, the working crane and the scenery were made for this World by Claude Code, so all are original work and need no credit. Sizes are in metres, and mass is the volume of the shape. Each name links to pictures of it from every side, at each level of detail, at the closest view on a desktop and a phone, and with its collision shape.

"Moves" is how a kind moves while it stands, which is only drawn.

| First Tier | Kind | Width × height × depth | Shape | Material | Mass | Moves | Levels |
|---|---|---|---|---|---|---|---|
| 1 | [Paint tin](models/paint-tin.jpg) | 0.7 × 0.8 × 0.7 | cylinder | metal | 0.3 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Bucket](../farmyard/models/bucket.jpg) (reused) | 0.8 × 0.75 × 0.8 | cylinder | metal | 0.4 |  | 1, 2, 5, 7, 8, 9, 10 |
| 1 | [Cement bag](models/cement-bag.jpg) | 1.1 × 0.5 × 0.8 | box | soft | 0.4 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Lunch box](../school/models/lunch-box.jpg) (reused) | 1 × 0.8 × 0.6 | box | plastic | 0.5 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Traffic cone](../city/models/traffic-cone.jpg) (reused) | 0.8 × 1 × 0.8 | cylinder | plastic | 0.5 |  | 1, 2, 3, 4, 5, 7, 8, 9, 10 |
| 1 | [Toolbox](models/toolbox.jpg) | 1.15 × 0.8 × 0.65 | box | metal | 0.6 |  | 1, 2, 4, 5, 6, 8, 9, 10 |
| 1 | [Hard hat](models/hard-hat.jpg) | 0.95 × 0.6 × 1.1 | box | plastic | 0.6 |  | 1, 2, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Bricks](models/bricks.jpg) | 1.1 × 0.75 × 0.8 | box | stone | 0.7 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Mug](../kitchen/models/mug.jpg) (reused) | 1.05 × 0.85 × 0.8 | box | stone | 0.7 |  | 1, 2, 5, 6, 7, 8, 9, 10 |
| 1 | [Plate compactor](models/plate-compactor.jpg) | 0.8 × 1.2 × 1.25 | box | metal | 1.2 | rumble | 1, 2, 3, 4, 5, 6, 7, 8, 10 |
| 1 | [Barrier](models/barrier.jpg) | 2.2 × 1.1 × 0.5 | box | plastic | 1.2 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Planks](models/planks.jpg) | 2.8 × 0.5 × 0.9 | box | wood | 1.3 |  | 1, 2, 3, 4, 5, 6, 8, 9, 10 |
| 1 | [Road sign](../city/models/road-sign.jpg) (reused) | 1 × 2.6 × 1 | cylinder | metal | 2.0 |  | 1, 2, 3, 5, 6, 7, 8, 10 |
| 2 | [Wheelbarrow](../farmyard/models/wheelbarrow.jpg) (reused) | 1.1 × 1 × 2 | box | metal | 2.2 |  | 1, 2, 5, 7, 8, 10 |
| 2 | [Brick pallet](models/brick-pallet.jpg) | 1.6 × 1.4 × 1.4 | box | stone | 3.1 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Generator](models/generator.jpg) | 1.4 × 1.5 × 2 | box | metal | 4.2 | rumble | 2, 5, 6, 8, 10 |
| 2 | [Pipes](models/pipes.jpg) | 3.4 × 1.1 × 1.3 | box | plastic | 4.9 |  | 2, 4, 5, 6, 8, 10 |
| 2 | [Cable drum](models/cable-drum.jpg) | 1.3 × 2 × 2 | box | wood | 5.2 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Cement mixer](models/cement-mixer.jpg) | 1.5 × 1.9 × 2 | box | metal | 5.7 | rumble | 1, 2, 3, 4, 5, 7, 8, 9, 10 |
| 2 | [Portable toilet](models/portable-toilet.jpg) | 1.5 × 2.9 × 1.5 | box | plastic | 6.5 |  | 1, 2, 3, 4, 5, 7, 8, 9, 10 |
| 2 | [Site light](models/site-light.jpg) | 1.6 × 3 × 1.4 | box | metal | 6.7 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Girders](models/girders.jpg) | 4.6 × 1 × 1.4 | box | metal | 6.4 |  | 4, 5, 7, 9, 10 |
| 3 | [Skip](../city/models/skip.jpg) (reused) | 1.7 × 1.4 × 2.8 | box | metal | 6.7 |  | 3, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Sand heap](models/sand-heap.jpg) | 3 × 1.3 × 3 | cylinder | soft | 9.2 |  | 1, 2, 5, 6, 7, 8, 9, 10 |
| 3 | [Dumper](models/dumper.jpg) | 1.9 × 2 × 2.8 | box | metal | 10.6 | rumble | 3, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Water tank](../farmyard/models/water-tank.jpg) (reused) | 2.6 × 2.4 × 2.6 | cylinder | plastic | 12.7 |  | 3, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Scaffold tower](models/scaffold-tower.jpg) | 2.4 × 4.6 × 1.8 | box | metal | 19.9 |  | 2, 4, 5, 6, 7, 8, 10 |
| 4 | [Forklift](../supermarket/models/forklift.jpg) (reused) | 1.7 × 2.7 × 3.2 | box | metal | 14.7 | rumble | 5, 6, 7, 8, 9, 10 |
| 4 | [Van](../city/models/van.jpg) (reused) | 2.1 × 2.4 × 4 | box | metal | 20.2 | rumble | 8, 10 |
| 4 | [Road roller](models/road-roller.jpg) | 2.1 × 2.7 × 3.6 | box | metal | 20.4 | rumble | 4, 6, 7, 8, 9, 10 |
| 4 | [Digger](models/digger.jpg) | 2.2 × 3 × 4 | box | metal | 26.4 | rumble | 4, 5, 6, 7, 8, 9, 10 |
| 5 | [Site cabin](models/site-cabin.jpg) | 5.4 × 3 × 2.8 | box | metal | 45.4 |  | 8, 9, 10 |
| 5 | [Cement lorry](models/cement-lorry.jpg) | 2.5 × 3.9 × 5.6 | box | metal | 54.6 | rumble | 8, 9, 10 |
| 5 | [Scaffolding](models/scaffolding.jpg) | 5.4 × 5.2 × 2.6 | box | metal | 73.0 |  | 7, 8, 10 |
| 6 | [Half-built house](models/half-built-house.jpg) | 6.6 × 5.6 × 4.8 | box | stone | 177.4 |  | 10 |
| 6 | [Crane](models/crane.jpg) | 7 × 15 × 3.3 | box | metal | 346.5 |  | 10 |

The working crane is made of a [tower](models/crane-tower.jpg), a [jib](models/crane-jib.jpg), a [trolley](models/crane-trolley.jpg) and a [hook](models/crane-hook.jpg). The [hoarding](models/hoarding.jpg) and the [building frame](models/building-frame.jpg) stand beyond each Level's edge as scenery.

Together with every other model:

![Every model together](set.jpg)

The [example Level "building site yard"](../../../packages/levels/examples/building-site-yard.json) has all of the Building site's objects in the game. Run `pnpm dev` and open http://localhost:5280/#examples/building-site-yard.

![The Level building site yard on a desktop and a phone](building-site-yard.jpg)

## Measurements

For high, medium and low detail. All are within [the limits](../../../packages/models/limits.json), which CI checks. Textures are 1024, 512 and 256 pixels for small models, 2048, 1024 and 512 for large ones, and 3072, 2048 and 1024 for the Landmark.

| Model | Category | Triangles | Kilobytes |
|---|---|---|---|
| Paint tin | small | 8,710, 3,312, 926 | 834, 237, 67 |
| Cement bag | small | 7,836, 630, 376 | 767, 182, 60 |
| Toolbox | small | 4,256, 1,356, 522 | 713, 185, 53 |
| Hard hat | small | 5,748, 2,154, 736 | 576, 179, 64 |
| Bricks | small | 8,550, 1,110, 180 | 859, 191, 51 |
| Plate compactor | small | 6,294, 1,936, 704 | 708, 197, 51 |
| Barrier | large | 3,880, 1,200, 280 | 1,431, 476, 115 |
| Planks | large | 4,044, 556, 492 | 2,782, 828, 218 |
| Brick pallet | large | 9,200, 3,312, 1,140 | 2,629, 791, 213 |
| Generator | large | 17,176, 4,140, 1,194 | 2,531, 637, 144 |
| Pipes | large | 12,608, 4,696, 1,112 | 2,384, 686, 152 |
| Cable drum | large | 16,912, 6,184, 1,270 | 2,100, 729, 170 |
| Cement mixer | large | 11,208, 4,056, 1,710 | 2,364, 645, 177 |
| Portable toilet | large | 8,264, 1,892, 492 | 2,028, 521, 108 |
| Site light | large | 11,000, 2,544, 758 | 2,436, 623, 128 |
| Girders | large | 19,588, 7,476, 900 | 2,432, 602, 131 |
| Sand heap | large | 9,596, 2,996, 802 | 3,333, 907, 257 |
| Dumper | large | 26,016, 5,942, 1,976 | 2,775, 723, 181 |
| Scaffold tower | large | 14,944, 4,832, 1,504 | 2,534, 764, 186 |
| Road roller | large | 20,820, 6,268, 1,820 | 2,330, 692, 170 |
| Digger | large | 22,460, 6,860, 2,494 | 2,424, 754, 183 |
| Site cabin | large | 14,532, 4,968, 1,288 | 2,121, 597, 141 |
| Cement lorry | large | 44,142, 10,858, 3,756 | 2,553, 762, 217 |
| Scaffolding | large | 14,904, 4,368, 1,864 | 3,109, 838, 211 |
| Half-built house | large | 19,728, 11,344, 1,508 | 3,561, 1,157, 220 |
| Crane | landmark | 34,884, 11,966, 3,962 | 6,041, 2,673, 705 |
| Crane tower | large | 14,984, 5,144, 1,720 | 2,589, 753, 177 |
| Crane jib | large | 12,240, 4,206, 1,956 | 1,997, 601, 164 |
| Crane trolley | large | 4,148, 1,556, 436 | 2,128, 638, 126 |
| Crane hook | small | 3,300, 1,016, 360 | 557, 180, 51 |
| Hoarding | large | 9,676, 2,752, 940 | 2,678, 806, 189 |
| Building frame | large | 10,796, 2,604, 1,708 | 2,836, 610, 159 |
