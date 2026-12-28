# Bedroom

The Bedroom's Signature Mechanic is things that hide under furniture, and its Landmark is the Wardrobe. What is hidden can't be seen or touched until the furniture above it is swallowed, tips over or is shifted. Then it leaps out. The Levels are data in [`packages/levels/worlds/bedroom`](../../../packages/levels/worlds/bedroom/), and [`hide`](../../../packages/levels/README.md#mechanics) lists the furniture that hides things in each of them.

![The start of the Finale on a desktop and a phone, with the Wardrobe in view](finale.jpg)

## Levels

| Level | Seconds | Tiers | Targets | Objects | Of which hidden |
|---|---|---|---|---|---|
| 1. Where are my slippers? | 90 | 3 | slippers, armchair | 57 | 6 |
| 2. Odd socks | 90 | 3 | socks, laundry basket | 84 | 13 |
| 5. Late for school | 120 | 4 | school bag, trainers, books, desk | 132 | 29 |
| 8. Under the beds | 120 | 5 | toy robot, bed | 170 | 47 |
| 10. The giant wardrobe, the Finale | 150 | 6 | wardrobe | 265 | 80 |

A Level downloads only what it draws. `pnpm worlds:check` shows how much all ten take at each quality.

![Plans of the five designed Levels, coloured by the Tier at which each object fits, with hidden objects dashed](levels.jpg)

**1. Where are my slippers?** Four blankets lie on the floor, each with a pair of slippers beneath it, and two more pairs of slippers are in plain sight. The eyes above them and a rustle give the blankets away. The armchairs only fit at the last Tier and hide a teddy bear each, so there is time to find out that furniture can hide things. The Bot cleared it with 74%, 73%, 73%, 73% and 73% of the time left, with seeds 1111 to 1115.

**2. Odd socks.** Three pairs of socks are in plain sight, and eleven are under blankets, beanbags, bedside tables, armchairs and chests of drawers. Some blankets hide something else, so a clue is not a promise. The Magnet helps with what leaps out, but isn't needed. The Bot cleared it with 42%, 40%, 42%, 37% and 41% of the time left, with seeds 1212 to 1216.

**5. Late for school.** School bags, trainers and books, most of them hidden, and then the desks, which hide some too. Long furniture hides two things at once. A Radar points to the nearest Targets, wherever they are. The Bot cleared it with 27%, 28%, 29%, 35% and 30% of the time left, with seeds 1313 to 1317.

**8. Under the beds.** Toy robots are under the beds, two play tents and other furniture, and the beds are Targets themselves. Each bed hides three things. A Giant and a Freeze are there for anyone who is short of time. The Bot cleared it with 26%, 28%, 27%, 30% and 28% of the time left, with seeds 1414 to 1418.

**10. The giant wardrobe, the Finale.** One huge room, with ten beds along its walls and play tents in the south. The Wardrobe stands ahead of the hole, in view from the start, and is the only Target. What hides under the furniture is worth finding, because it helps the hole to grow. The Bot cleared it with 32%, 39%, 38%, 41% and 27% of the time left, with seeds 1515 to 1519.

[`bedroom.test.ts`](../../../packages/levels/test/bedroom.test.ts) also plays each Level to check that hidden Targets count from the start, and that everything comes out onto clear ground inside the Level when its furniture goes.

## Generated Levels

Levels 3, 4, 6, 7 and 9 were laid out by a script from the patterns in [`bedroom.ts`](../../../packages/levels/src/generator/worlds/bedroom.ts), as the [Levels guide](../../../packages/levels/README.md#generated-levels) explains. They use only the models of the designed Levels. The last column is how much of the time the Bot had left with each of its five seeds.

| Level | Seconds | Tiers | Targets | Objects | Adds | The Bot's time left |
|---|---|---|---|---|---|---|
| 3. Dormitory | 100 | 3 | toy robot, bedside table, armchair | 105 | – | 45%, 39%, 44%, 41%, 44% |
| 4. Blanket forts | 110 | 4 | football, floor mirror, desk | 110 | Sorting | 47%, 41%, 43%, 40%, 44% |
| 6. Homework | 120 | 4 | school bag, toy chest, bookcase | 134 | – | 28%, 31%, 25%, 32%, 31% |
| 7. Playroom | 120 | 5 | toy robot, floor mirror, bunk bed | 142 | Sorting | 33%, 34%, 28%, 32%, 37% |
| 9. Four rooms | 135 | 5 | toy train, bedside table, bed | 164 | Weight | 20%, 29%, 19%, 26%, 28% |

![Plans of the five generated Levels, coloured by the Tier at which each object fits](generated-levels.jpg)

**3. Dormitory.** Beds stand in two rows with their heads to the wall, and what counts is under them. The player works along a row, and finds out which beds were worth it.

**4. Blanket forts.** Blankets lie in a chequered pattern across the floor, each with something beneath. Every one can be pulled away early on, so it is a hunt from start to finish.

**6. Homework.** Desks and drawers stand back to back in lanes. What is under them only leaps out into the lane, so the player should come from the side with room to catch it.

**7. Playroom.** Toys lie all over a round rug, with chests, beanbags and a tent about it. Tidying the open floor is easy, and the rest of the toys are inside the furniture.

**9. Four rooms.** Bookcases and mirrors part the floor into four small bedrooms. Each room has one piece of furniture that hides more than the rest, and the player looks for it by its clue.

The five patterns that the first ten Levels choose from, each as the script lays it out for an early, a middle and a late Course:

![Plans of every pattern in Courses 3, 46 and 97](patterns.jpg)

### Levels 11 to 100

The first Levels of a block add nothing, and its last is a Finale with the Landmark.

| Levels | Size | Seconds | Objects | The Bot's time left |
|---|---|---|---|---|
| 11 to 20 | 39 × 33 to 73 × 61 m | 105 to 160 | 113 to 226 | 41% to 23% |
| 21 to 30 | 41 × 34 to 74 × 61 m | 110 to 160 | 125 to 232 | 43% to 21% |
| 31 to 40 | 43 × 36 to 75 × 62 m | 110 to 165 | 129 to 234 | 43% to 22% |
| 41 to 50 | 45 × 38 to 76 × 63 m | 115 to 165 | 139 to 242 | 37% to 21% |
| 51 to 60 | 47 × 39 to 76 × 63 m | 120 to 170 | 144 to 249 | 39% to 19% |
| 61 to 70 | 50 × 41 to 77 × 64 m | 125 to 170 | 155 to 256 | 33% to 20% |
| 71 to 80 | 52 × 43 to 78 × 65 m | 125 to 175 | 158 to 262 | 38% to 21% |
| 81 to 90 | 54 × 45 to 79 × 65 m | 130 to 175 | 167 to 270 | 31% to 20% |
| 91 to 100 | 57 × 47 to 80 × 66 m | 135 to 180 | 177 to 277 | 34% to 19% |

Four more patterns join the first five, one in every second block:

| Pattern | Levels | How it plays |
|---|---|---|
| Sleepover | 11, 17, 23, 29, 39, 45, 52, 59, 66, 73, 80, 86, 98 | Blankets and beanbags are laid out like the rays of a star, with their pillows to the middle. Each ray hides more the further out it goes, so the player decides how far to follow it. |
| Reading corner | 31, 37, 43, 50, 60, 67, 77, 89, 95 | One corner is packed with bookcases, armchairs and lamps, and the rest of the room is open floor. Most of what is hidden is in the crowded corner, which only a grown hole can work through. |
| Toy town | 51, 58, 68, 75, 81, 96 | Rows of toys make the streets of a little town, and furniture with something beneath it stands at the crossings. The player follows a street from one crossing to the next. |
| Along the walls | 71, 79, 88, 94 | All the furniture has been pushed against the walls, and the middle is one open floor of clothes. The hole makes a round of the room, and whatever leaps out has the whole floor to land on. |

| The others | Levels |
|---|---|
| Dormitory | 12, 18, 24, 30, 36, 42, 48, 54, 62, 69, 76, 83, 92 |
| Playroom | 13, 19, 25, 33, 40, 49, 57, 64, 72, 78, 87 |
| Blanket forts | 14, 20, 26, 32, 38, 44, 56, 65, 84, 93, 99 |
| Homework | 15, 21, 27, 35, 46, 55, 61, 70, 85, 91, 97 |
| Four rooms | 16, 22, 28, 34, 41, 47, 53, 63, 74, 82, 90, 100 |

![Plans of an early, a middle and a late Level with each of the four new patterns](later-levels.jpg)

## Hiding

![A blanket with eyes above it, then swallowed, and the slippers that hid beneath it](hiding.jpg)

Furniture that hides something always gives two clues: a badge with a pair of eyes stands above it, and it rustles every few seconds. With reduced motion, the eyes stay and the rustle doesn't happen. In this World, blankets, beanbags, bedside tables, toy chests, armchairs, chests of drawers, desks, play tents, beds and bunk beds can hide things.

The closest view, at the start of the first Level:

![The start of the first Level on a desktop and a phone](closest.jpg)

## Landmark

The Wardrobe is 6.8 m wide and 7.4 m tall. It fits at the sixth Tier and not at the fifth, which [`wardrobe.test.ts`](../../../packages/simulation/test/wardrobe.test.ts) checks from many directions. It slides to the middle of the hole, stays upright and goes down in between one and three seconds.

![The Wardrobe going down at the sixth Tier](wardrobe-falls.jpg)

[Pictures of the Wardrobe from every side](models/wardrobe.jpg).

## Objects

36 kinds and the Wardrobe. 8 are reused from the School: books, football, globe, pencil pot, piano, school bag, school chair, trophy. The other 28, and the two kinds of wall that stand around the Levels, were made for this World by Claude Code, so all are original work and need no credit. Sizes are in metres, and mass is the volume of the shape. Each name links to pictures of it from every side, at each level of detail, at the closest view on a desktop and a phone, and with its collision shape.

"Moves" is how a kind moves while it stands, which is only drawn.

| First Tier | Kind | Width × height × depth | Shape | Material | Mass | Moves | Levels |
|---|---|---|---|---|---|---|---|
| 1 | [Socks](models/socks.jpg) | 1 × 0.2 × 1 | box | soft | 0.2 |  | 2, 3, 4, 6, 7, 8, 9, 10 |
| 1 | [Football](../school/models/football.jpg) (reused) | 0.9 × 0.9 × 0.9 | sphere | plastic | 0.4 |  | 1, 2, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Alarm clock](models/alarm-clock.jpg) | 0.86 × 1.08 × 0.46 | box | metal | 0.4 | rumble | 2, 3, 5, 6, 7, 8, 9, 10 |
| 1 | [Pillow](models/pillow.jpg) | 1.25 × 0.42 × 0.9 | box | soft | 0.5 |  | 1, 2, 4, 5, 6, 8, 9, 10 |
| 1 | [Trainers](models/trainers.jpg) | 0.95 × 0.5 × 1 | box | soft | 0.5 |  | 2, 3, 5, 6, 7, 9, 10 |
| 1 | [Pencil pot](../school/models/pencil-pot.jpg) (reused) | 0.75 × 1.2 × 0.75 | cylinder | plastic | 0.5 |  | 3, 5, 6, 7, 10 |
| 1 | [Folded clothes](models/folded-clothes.jpg) | 0.95 × 0.7 × 0.8 | box | soft | 0.5 |  | 1, 2, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Slippers](models/slippers.jpg) | 0.95 × 0.6 × 0.95 | box | soft | 0.5 |  | 1, 2, 3, 4, 6, 7, 8, 9, 10 |
| 1 | [Toy blocks](models/toy-blocks.jpg) | 1.04 × 0.94 × 0.56 | box | wood | 0.5 |  | 1, 2, 3, 4, 5, 7, 8, 9, 10 |
| 1 | [Toy robot](models/toy-robot.jpg) | 0.85 × 1.15 × 0.6 | box | metal | 0.6 |  | 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Table lamp](models/table-lamp.jpg) | 0.84 × 1.25 × 0.84 | cylinder | metal | 0.7 |  | 1, 2, 3, 5, 8, 9, 10 |
| 1 | [Books](../school/models/books.jpg) (reused) | 1 × 0.9 × 0.8 | box | soft | 0.7 |  | 3, 4, 5, 6, 7, 9, 10 |
| 1 | [Globe](../school/models/globe.jpg) (reused) | 0.9 × 1.2 × 0.9 | cylinder | plastic | 0.8 |  | 3, 4, 5, 6, 7, 10 |
| 1 | [School chair](../school/models/school-chair.jpg) (reused) | 0.8 × 1.2 × 0.8 | box | plastic | 0.8 |  | 3, 5, 6, 7, 9 |
| 1 | [Trophy](../school/models/trophy.jpg) (reused) | 1 × 1.2 × 0.65 | box | metal | 0.8 |  | 3, 4, 6, 7, 9, 10 |
| 1 | [School bag](../school/models/school-bag.jpg) (reused) | 0.95 × 1.1 × 0.75 | box | soft | 0.8 |  | 4, 5, 6, 9, 10 |
| 1 | [Spinning top](models/spinning-top.jpg) | 1 × 1 × 1 | cylinder | metal | 0.8 | spin | 1, 4, 6, 7, 8, 10 |
| 1 | [Toy train](models/toy-train.jpg) | 0.7 × 0.95 × 1.2 | box | wood | 0.8 |  | 1, 2, 4, 6, 7, 8, 9, 10 |
| 1 | [Teddy bear](models/teddy-bear.jpg) | 0.95 × 1.15 × 0.8 | box | soft | 0.9 | breathe | 1, 4, 8, 9, 10 |
| 2 | [Blanket](models/blanket.jpg) | 2 × 0.7 × 1.6 | box | soft | 2.2 |  | 1, 2, 3, 4, 5, 6, 7, 8, 10 |
| 2 | [Rolled rug](models/rolled-rug.jpg) | 3.8 × 0.85 × 0.85 | box | soft | 2.7 |  | 2, 4, 6, 7, 8, 9, 10 |
| 2 | [Piano](../school/models/piano.jpg) (reused) | 1.8 × 1.5 × 1.1 | box | wood | 3.0 |  | 1, 4, 6, 7, 9, 10 |
| 2 | [Bedside table](models/bedside-table.jpg) | 1.5 × 1.6 × 1.3 | box | wood | 3.1 |  | 1, 2, 3, 5, 6, 8, 9, 10 |
| 2 | [Laundry basket](models/laundry-basket.jpg) | 1.9 × 1.5 × 1.4 | box | wood | 4.0 |  | 1, 2, 4, 5, 7, 9, 10 |
| 2 | [Toy chest](models/toy-chest.jpg) | 2.1 × 1.6 × 1.4 | box | wood | 4.7 |  | 1, 2, 5, 6, 7, 8, 9, 10 |
| 2 | [Rocking horse](models/rocking-horse.jpg) | 1.1 × 2.1 × 2.3 | box | wood | 5.3 | rock | 1, 5, 6, 7, 8, 9, 10 |
| 2 | [Beanbag](models/beanbag.jpg) | 2.2 × 1.4 × 2.2 | cylinder | soft | 5.3 |  | 1, 2, 4, 5, 7, 8, 9, 10 |
| 3 | [Chest of drawers](models/chest-of-drawers.jpg) | 2.9 × 2.3 × 1.3 | box | wood | 8.7 |  | 2, 4, 5, 6, 7, 8, 10 |
| 3 | [Dolls' house](models/dolls-house.jpg) | 2.3 × 2.8 × 1.5 | box | wood | 9.7 |  | 2, 3, 4, 5, 7, 8, 9, 10 |
| 3 | [Armchair](models/armchair.jpg) | 2.4 × 2.2 × 2.1 | box | soft | 11.1 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Floor mirror](models/floor-mirror.jpg) | 2.4 × 3.8 × 1.3 | box | wood | 11.9 |  | 4, 5, 6, 7, 8, 9, 10 |
| 4 | [Bookcase](models/bookcase.jpg) | 3.6 × 4.2 × 1.2 | box | wood | 18.1 |  | 4, 5, 6, 7, 8, 9, 10 |
| 4 | [Desk](models/desk.jpg) | 3.9 × 2.6 × 1.8 | box | wood | 18.3 |  | 4, 5, 6, 7, 8, 10 |
| 4 | [Play tent](models/play-tent.jpg) | 3.8 × 4 × 3.8 | cylinder | soft | 45.4 |  | 7, 8, 9, 10 |
| 5 | [Bed](models/bed.jpg) | 3.4 × 2.5 × 5 | box | wood | 42.5 |  | 7, 8, 9, 10 |
| 5 | [Bunk bed](models/bunk-bed.jpg) | 3.2 × 4.7 × 5 | box | wood | 75.2 |  | 7, 9, 10 |
| 6 | [Wardrobe](models/wardrobe.jpg) | 6.8 × 7.4 × 3.4 | box | wood | 171.1 |  | 10 |

Together with every other model:

![Every model together](set.jpg)

The [example Level "bedroom yard"](../../../packages/levels/examples/bedroom-yard.json) has all of the Bedroom's objects in the game, with something hidden under each kind that can. Run `pnpm dev` and open http://localhost:5280/#examples/bedroom-yard.

![The Level bedroom yard on a desktop and a phone](bedroom-yard.jpg)

[Papered walls](models/bedroom-wall.jpg) and [windows](models/bedroom-window.jpg) stand around each room as scenery. The floor is boards and carpet, with patterned rugs.

## Measurements

For high, medium and low detail. All are within [the limits](../../../packages/models/limits.json), which CI checks. Textures are 1024, 512 and 256 pixels for small models, 2048, 1024 and 512 for large ones, and 3072, 2048 and 1024 for the Landmark.

| Model | Category | Triangles | Kilobytes |
|---|---|---|---|
| Socks | small | 8,192, 2,056, 712 | 627, 206, 72 |
| Alarm clock | small | 9,828, 3,316, 952 | 855, 240, 70 |
| Pillow | small | 8,768, 2,448, 740 | 491, 152, 52 |
| Trainers | small | 11,844, 3,388, 824 | 873, 224, 67 |
| Folded clothes | small | 5,896, 1,416, 456 | 723, 213, 58 |
| Slippers | small | 11,404, 3,584, 932 | 940, 284, 81 |
| Toy blocks | small | 10,716, 1,404, 768 | 1,054, 180, 47 |
| Toy robot | small | 11,340, 3,074, 912 | 940, 240, 75 |
| Table lamp | small | 7,584, 2,354, 602 | 706, 217, 72 |
| Spinning top | small | 6,884, 3,200, 848 | 566, 168, 52 |
| Toy train | small | 10,050, 3,862, 836 | 895, 272, 61 |
| Teddy bear | small | 10,976, 3,156, 954 | 1,013, 280, 85 |
| Blanket | large | 10,844, 2,916, 850 | 1,852, 557, 180 |
| Rolled rug | large | 11,188, 4,716, 932 | 2,170, 698, 161 |
| Bedside table | large | 8,296, 2,232, 1,312 | 2,574, 776, 216 |
| Laundry basket | large | 16,700, 4,908, 1,752 | 3,120, 1,070, 308 |
| Toy chest | large | 14,496, 4,194, 2,184 | 2,847, 824, 248 |
| Rocking horse | large | 21,224, 6,462, 2,756 | 2,871, 854, 249 |
| Beanbag | large | 11,020, 3,170, 1,602 | 1,609, 531, 170 |
| Chest of drawers | large | 10,180, 3,012, 1,132 | 2,806, 845, 222 |
| Dolls' house | large | 25,128, 6,444, 2,912 | 3,448, 985, 243 |
| Armchair | large | 13,672, 3,404, 1,488 | 2,193, 707, 208 |
| Floor mirror | large | 11,260, 3,468, 1,512 | 2,372, 760, 222 |
| Bookcase | large | 23,672, 7,658, 2,948 | 3,128, 906, 234 |
| Desk | large | 12,988, 4,552, 2,234 | 3,056, 921, 228 |
| Play tent | large | 22,896, 6,478, 3,228 | 2,264, 771, 203 |
| Bed | large | 39,660, 9,908, 3,008 | 3,174, 893, 236 |
| Bunk bed | large | 23,800, 5,728, 1,656 | 3,128, 938, 231 |
| Wardrobe | landmark | 56,536, 14,956, 5,460 | 7,349, 3,353, 857 |
| Bedroom wall | large | 10,504, 3,154, 1,758 | 1,913, 649, 190 |
| Bedroom window | large | 30,716, 7,612, 2,860 | 2,335, 739, 214 |
