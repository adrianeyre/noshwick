# School

The School's Signature Mechanic is the bell, and its Landmark is the School bus. When the bell rings, pupils come out of the doors and follow marked paths, so the player clears a path before the bell or waits for the crowd to pass. The Levels are data in [`packages/levels/worlds/school`](../../../packages/levels/worlds/school/), and [`bell`](../../../packages/levels/README.md#mechanics) has its own times, paths, speed and crowds in each of them.

![The start of the Finale on a desktop and a phone, with the School bus in view](finale.jpg)

## Levels

| Level | Seconds | Tiers | Targets | Objects | Pupils at each bell |
|---|---|---|---|---|---|
| 1. A first break | 90 | 3 | football, seesaw | 69 | 8 |
| 2. Lessons outside | 90 | 3 | school desk, blackboard, table tennis table | 87 | 7 + 7 |
| 5. Sports day | 120 | 4 | vaulting box, trophy, football goal | 111 | 18 |
| 8. The big playground | 120 | 5 | swings, roundabout, climbing frame | 135 | 14 + 14 |
| 10. Home time, the Finale | 150 | 6 | school bus | 186 | 14 + 14 + 12 |

A Level downloads only what it draws. `pnpm worlds:check` shows how much all ten take at each quality.

![Plans of the five designed Levels, coloured by the Tier at which each object fits](levels.jpg)

**1. A first break.** One small crowd crosses a corner of the yard. Most of what is needed to grow is on the other side, so the first bell can be watched from a safe place. The Bot cleared it with 74%, 74%, 74%, 74%, 74% of the time left, with seeds 201 to 205.

**2. Lessons outside.** Two crowds come out of one door, side by side, and turn opposite ways. They cut off the table tennis tables, which are Targets, for a while. The Bot cleared it with 64%, 57%, 64%, 57%, 65% of the time left, with seeds 211 to 215.

**5. Sports day.** Eighteen pupils, three abreast, walk past a pitch with fences round it and gaps in the fences. A Magnet lies in a far corner of the yard. The Bot cleared it with 43%, 46%, 43%, 43%, 49% of the time left, with seeds 221 to 225.

**8. The big playground.** Two crowds cut across opposite corners, between the Targets, and stone walls make the ways round them longer. There are a Freeze and a Giant to find. The Bot cleared it with 33%, 26%, 36%, 26%, 33% of the time left, with seeds 231 to 235.

**10. Home time, the Finale.** Three crowds head home at once, over both crossings and out at the back, while the School bus waits on the road. There are fences, stone walls, a Magnet and a Freeze. There is no Giant, because at the fifth Tier it would make the hole wide enough for the bus. The Bot cleared it with 24%, 36%, 33%, 21%, 37% of the time left, with seeds 241 to 245.

The Bot used no Power-ups. [`school.test.ts`](../../../packages/levels/test/school.test.ts) also checks that every bell is announced for at least two seconds, and that everyone who comes out reaches the other door.

![The closest view of Levels 1, 2, 5 and 8 on a desktop and a phone](closest.jpg)

## Generated Levels

Levels 3, 4, 6, 7 and 9 were laid out by a script from the patterns in [`school.ts`](../../../packages/levels/src/generator/worlds/school.ts), as the [Levels guide](../../../packages/levels/README.md#generated-levels) explains. They use only the models of the designed Levels. The last column is how much of the time the Bot had left with each of its five seeds.

| Level | Seconds | Tiers | Targets | Objects | Adds | The Bot's time left |
|---|---|---|---|---|---|---|
| 3. Classrooms | 100 | 3 | blackboard, table tennis table | 112 | walls | 47%, 52%, 52%, 40%, 39% |
| 4. Two crossings | 110 | 4 | lunch box, seesaw, swings | 110 | – | 46%, 36%, 43%, 42%, 36% |
| 6. One long corridor | 120 | 4 | pencil pot, table tennis table, football goal | 131 | Sorting | 33%, 35%, 34%, 33%, 34% |
| 7. Sports day | 120 | 5 | trophy, football goal, climbing frame | 142 | walls | 33%, 19%, 37%, 37%, 28% |
| 9. Round the corners | 135 | 5 | globe, table tennis table, bike shelter | 164 | walls, Sorting | 32%, 35%, 34%, 33%, 33% |

![Plans of the five generated Levels, coloured by the Tier at which each object fits](generated-levels.jpg)

**3. Classrooms.** Desks and chairs stand in tidy rows in four rooms, and a crowd comes down the corridor between them. The rows are quick to eat if the player keeps to the right rhythm.

**4. Two crossings.** Crowds cross from one side to the other, north and south of the start. For a while the middle is an island, so it pays to be where the food is.

**6. One long corridor.** A wide crowd walks straight from north to south and cuts the playground in two. The player decides which side to be on when the bell rings.

**7. Sports day.** A crowd marches in, round the far end of a football pitch and out again. The goals and the best of the equipment are inside its horseshoe.

**9. Round the corners.** Two crowds turn through opposite corners, so those corners are shut for a time while the other two stay open.

The five patterns that the first ten Levels choose from, each as the script lays it out for an early, a middle and a late Course:

![Plans of every pattern in Courses 3, 46 and 97](patterns.jpg)

### Levels 11 to 100

The first Levels of a block add nothing, and its last is a Finale with the Landmark.

| Levels | Size | Seconds | Objects | The Bot's time left |
|---|---|---|---|---|
| 11 to 20 | 42 × 39 to 71 × 62 m | 105 to 160 | 114 to 220 | 45% to 31% |
| 21 to 30 | 44 × 40 to 72 × 63 m | 110 to 160 | 130 to 226 | 45% to 25% |
| 31 to 40 | 45 × 41 to 73 × 63 m | 110 to 165 | 129 to 246 | 49% to 28% |
| 41 to 50 | 47 × 43 to 74 × 64 m | 115 to 165 | 135 to 242 | 47% to 27% |
| 51 to 60 | 50 × 44 to 76 × 64 m | 120 to 170 | 152 to 254 | 46% to 25% |
| 61 to 70 | 52 × 46 to 77 × 65 m | 125 to 170 | 152 to 256 | 41% to 21% |
| 71 to 80 | 54 × 47 to 78 × 65 m | 125 to 175 | 158 to 262 | 41% to 21% |
| 81 to 90 | 56 × 49 to 79 × 66 m | 130 to 175 | 167 to 277 | 42% to 23% |
| 91 to 100 | 59 × 51 to 80 × 66 m | 135 to 180 | 175 to 277 | 42% to 24% |

Four more patterns join the first five, one in every second block:

| Pattern | Levels | How it plays |
|---|---|---|
| Both sides | 11, 17, 23, 29, 36, 43, 49, 57, 63, 77, 84, 91, 98 | Crowds walk down both sides at once, and the middle of the playground is left alone. What stands at the edges can only be fetched between two bells. |
| The long way round | 31, 37, 45, 54, 69, 79, 89 | One crowd comes in at the west, bends round the start and leaves at the east. It shuts off a different part of the playground at each moment, so the player follows behind its end. |
| Exam hall | 51, 60, 66, 72, 78, 86, 92, 99 | Desk after desk fills one great hall, and a crowd passes along its open end. The rows are a feast from end to end, as long as the hole isn\'t at the door when the bell rings. |
| North corners | 71, 80, 95 | Crowds cut off both corners of the north at once, and the best of the playground is inside them. There is time for one corner between two bells, and seldom for both. |

| The others | Levels |
|---|---|
| One long corridor | 12, 18, 24, 30, 39, 46, 52, 58, 64, 75, 81, 87, 100 |
| Two crossings | 13, 19, 25, 34, 41, 47, 61, 70, 88, 94 |
| Round the corners | 14, 20, 26, 32, 38, 44, 53, 59, 65, 73, 82, 93 |
| Classrooms | 15, 21, 27, 33, 40, 48, 55, 67, 76, 83, 90, 96 |
| Sports day | 16, 22, 28, 35, 42, 50, 56, 62, 68, 74, 85, 97 |

![Plans of an early, a middle and a late Level with each of the four new patterns](later-levels.jpg)

## The bell

A yellow notice and the sound of a bell give the warning, and arrows on the ground show where the crowd will walk. Then the pupils come out. They can't be swallowed or hurt: the hole stops beside them, and they walk round it if it is in their way. Everyone goes in at the other end of the path, so no Target is blocked for good.

![The bell and the crowd on a desktop and a phone](crowd.jpg)

## The School bus

It fits at the sixth Tier and not at the fifth. It slides upright to the middle of the hole and goes down in about a second.

![The School bus going down at the sixth Tier](school-bus-falls.jpg)

## Objects

32 kinds and the School bus. 7 are reused from the City and the Farmyard; the other 26 were made for this World by Claude Code, so all are original work and need no credit. Sizes are in metres, and mass is the volume of the shape. Each name links to pictures of it from every side, at each level of detail, at the closest view on a desktop and a phone, and with its collision shape.

"Moves" is how a kind moves while it stands, which is only drawn.

| First Tier | Kind | Width × height × depth | Shape | Material | Mass | Moves | Levels |
|---|---|---|---|---|---|---|---|
| 1 | [Pigeon](../city/models/pigeon.jpg) (reused) | 0.5 × 0.75 × 0.95 | box | soft | 0.4 | peck | 1, 2, 3, 4, 5, 6, 7, 8, 10 |
| 1 | [Football](models/football.jpg) | 0.9 × 0.9 × 0.9 | sphere | soft | 0.4 |  | 1, 2, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Lunch box](models/lunch-box.jpg) | 1 × 0.8 × 0.6 | box | plastic | 0.5 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Traffic cone](../city/models/traffic-cone.jpg) (reused) | 0.8 × 1 × 0.8 | cylinder | plastic | 0.5 |  | 1, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Pencil pot](models/pencil-pot.jpg) | 0.75 × 1.2 × 0.75 | cylinder | plastic | 0.5 |  | 1, 2, 3, 4, 5, 6, 8, 9, 10 |
| 1 | [Litter bin](../city/models/litter-bin.jpg) (reused) | 0.8 × 1.2 × 0.8 | cylinder | wood | 0.6 |  | 1, 2, 3, 4, 5, 7, 8, 9, 10 |
| 1 | [Books](models/books.jpg) | 1 × 0.9 × 0.8 | box | soft | 0.7 |  | 1, 2, 3, 5, 6, 7, 8, 9, 10 |
| 1 | [Globe](models/globe.jpg) | 0.9 × 1.2 × 0.9 | cylinder | plastic | 0.8 |  | 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [School chair](models/school-chair.jpg) | 0.8 × 1.2 × 0.8 | box | plastic | 0.8 |  | 1, 2, 3, 4, 5, 6, 8, 9, 10 |
| 1 | [Trophy](models/trophy.jpg) | 1 × 1.2 × 0.65 | box | metal | 0.8 |  | 2, 4, 5, 7, 8, 10 |
| 1 | [School bag](models/school-bag.jpg) | 0.95 × 1.1 × 0.75 | box | soft | 0.8 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [School desk](models/school-desk.jpg) | 1.7 × 1.1 × 1.2 | box | wood | 2.2 |  | 1, 2, 3, 4, 5, 7, 8, 10 |
| 2 | [Bicycle](models/bicycle.jpg) | 0.8 × 1.35 × 2.1 | box | metal | 2.3 |  | 1, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Bench](../city/models/bench.jpg) (reused) | 2.4 × 1.1 × 1 | box | wood | 2.6 |  | 1, 2, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Piano](models/piano.jpg) | 1.8 × 1.5 × 1.1 | box | wood | 3.0 |  | 2, 3, 5, 7, 8, 9, 10 |
| 2 | [Vaulting box](models/vaulting-box.jpg) | 1.2 × 1.4 × 2 | box | wood | 3.4 |  | 5, 6, 7, 8, 9, 10 |
| 2 | [Seesaw](models/seesaw.jpg) | 1 × 1.2 × 3.2 | box | wood | 3.8 |  | 1, 4, 5, 6, 8, 9, 10 |
| 2 | [Blackboard](models/blackboard.jpg) | 1.8 × 2.2 × 1.2 | box | wood | 4.8 |  | 2, 3, 4, 5, 6, 8, 10 |
| 2 | [Lockers](models/lockers.jpg) | 2 × 2.4 × 1.1 | box | metal | 5.3 |  | 2, 3, 4, 5, 8, 10 |
| 3 | [Table tennis table](models/table-tennis-table.jpg) | 1.7 × 1.15 × 2.9 | box | wood | 5.7 |  | 2, 3, 4, 5, 6, 8, 9, 10 |
| 3 | [Sandpit](models/sandpit.jpg) | 3.2 × 0.75 × 3.2 | cylinder | wood | 6.0 |  | 1, 3, 4, 8, 9, 10 |
| 3 | [Car](../city/models/car.jpg) (reused) | 1.8 × 1.6 × 2.9 | box | metal | 8.4 | rumble | 10 |
| 3 | [Basketball hoop](models/basketball-hoop.jpg) | 2.2 × 4.4 × 2 | box | metal | 19.4 |  | 1, 5, 6, 7, 8, 9, 10 |
| 3 | [Street tree](../city/models/street-tree.jpg) (reused) | 3 × 4.6 × 3 | cylinder | wood | 32.5 | sway | 1, 2, 5, 6, 7, 8, 9, 10 |
| 3 | [Apple tree](../../model-style-guide/apple-tree.jpg) (reused) | 3.2 × 4.2 × 3.2 | cylinder | wood | 33.8 | sway | 2, 4, 5, 6, 7, 8, 9, 10 |
| 4 | [Roundabout](models/roundabout.jpg) | 3.8 × 1.2 × 3.8 | cylinder | metal | 13.6 | spin | 5, 6, 7, 8, 9, 10 |
| 4 | [Football goal](models/football-goal.jpg) | 4.2 × 2.2 × 1.7 | box | metal | 15.7 |  | 4, 5, 6, 7, 8, 9, 10 |
| 4 | [Slide](models/slide.jpg) | 1.6 × 3 × 4 | box | plastic | 19.2 |  | 4, 5, 6, 8, 9, 10 |
| 4 | [Swings](models/swings.jpg) | 4 × 3 × 2.2 | box | metal | 26.4 | swing | 4, 5, 6, 8, 9, 10 |
| 5 | [Bike shelter](models/bike-shelter.jpg) | 5.2 × 2.8 × 2.6 | box | metal | 37.9 |  | 7, 8, 9, 10 |
| 5 | [Climbing frame](models/climbing-frame.jpg) | 4.4 × 3.8 × 4.2 | box | wood | 70.2 |  | 7, 8, 9, 10 |
| 6 | [School bus](models/school-bus.jpg) | 3.4 × 4.4 × 7.4 | box | metal | 110.7 | rumble | 10 |
| 6 | [Mobile classroom](models/mobile-classroom.jpg) | 6.4 × 3.9 × 4.6 | box | wood | 114.8 |  | 10 |

The crowds are four pupils, [in red](models/pupil-red.jpg), [blue](models/pupil-blue.jpg), [green](models/pupil-green.jpg) and [yellow](models/pupil-yellow.jpg) jumpers. The [school entrance](models/school-entrance.jpg) and the [classroom block](models/classroom-block.jpg) stand beyond each Level's edge as scenery, with trees.

Together with every other model:

![Every model together](set.jpg)

The [example Level "school yard"](../../../packages/levels/examples/school-yard.json) has all of the School's objects in the game. Run `pnpm dev` and open http://localhost:5280/#examples/school-yard.

![The Level school yard on a desktop and a phone](school-yard.jpg)

## Measurements

For high, medium and low detail. All are within [the limits](../../../packages/models/limits.json), which CI checks. Textures are 1024, 512 and 256 pixels for small models, 2048, 1024 and 512 for large ones, and 3072, 2048 and 1024 for the Landmark.

| Model | Category | Triangles | Kilobytes |
|---|---|---|---|
| Football | small | 11,700, 3,780, 180 | 634, 191, 46 |
| Lunch box | small | 5,160, 1,516, 502 | 705, 177, 47 |
| Pencil pot | small | 7,136, 2,810, 904 | 722, 200, 69 |
| Books | small | 5,120, 972, 592 | 605, 168, 56 |
| Globe | small | 10,300, 2,938, 962 | 672, 233, 76 |
| School chair | small | 8,440, 2,248, 812 | 732, 198, 52 |
| Trophy | small | 7,928, 2,640, 696 | 815, 243, 66 |
| School bag | small | 10,100, 3,112, 992 | 838, 229, 76 |
| School desk | large | 4,864, 1,548, 916 | 2,322, 602, 156 |
| Bicycle | large | 19,224, 6,358, 3,452 | 2,791, 913, 268 |
| Piano | large | 11,584, 2,684, 1,248 | 3,068, 864, 231 |
| Vaulting box | large | 8,968, 2,440, 584 | 3,163, 922, 216 |
| Seesaw | large | 9,472, 3,376, 1,420 | 2,425, 672, 192 |
| Blackboard | large | 19,276, 4,492, 2,884 | 2,869, 867, 229 |
| Lockers | large | 10,064, 2,222, 800 | 2,211, 502, 128 |
| Table tennis table | large | 9,028, 2,972, 1,336 | 2,231, 549, 135 |
| Sandpit | large | 16,920, 5,260, 1,814 | 3,882, 1,070, 245 |
| Basketball hoop | large | 17,404, 6,212, 2,214 | 2,434, 654, 169 |
| Roundabout | large | 19,264, 6,296, 2,160 | 2,462, 741, 195 |
| Football goal | large | 14,832, 4,636, 2,272 | 2,072, 724, 188 |
| Slide | large | 9,384, 3,872, 2,024 | 2,128, 595, 158 |
| Swings | large | 19,088, 2,232, 1,184 | 2,442, 602, 151 |
| Bike shelter | large | 35,616, 14,382, 3,600 | 2,470, 924, 219 |
| Climbing frame | large | 20,728, 7,182, 3,788 | 2,749, 894, 237 |
| School bus | landmark | 97,460, 18,945, 8,924 | 6,100, 2,312, 706 |
| Mobile classroom | large | 24,532, 7,756, 2,192 | 3,114, 940, 207 |
| Pupil red | large | 11,572, 4,624, 2,178 | 2,800, 869, 261 |
| Pupil blue | large | 12,276, 4,782, 2,494 | 2,634, 851, 257 |
| Pupil green | large | 10,112, 3,830, 1,702 | 2,667, 800, 227 |
| Pupil yellow | large | 11,392, 4,576, 2,150 | 2,407, 748, 236 |
| School entrance | large | 26,636, 9,724, 3,268 | 3,177, 1,037, 236 |
| Classroom block | large | 12,960, 3,528, 1,700 | 2,701, 814, 214 |
