# Haunted house

The Haunted house's Signature Mechanic is ghosts that move furniture, and its Landmark is the Haunted mansion. It is in the Sci-fi and fantasy Region. Its Mechanic is [`haunt`](../../../packages/levels/README.md#mechanics). The Levels are data in [`packages/levels/worlds/haunted-house`](../../../packages/levels/worlds/haunted-house/).

![The start of the Finale on a desktop and a phone](finale.jpg)

## Levels

| Level | Seconds | Tiers | Targets | Objects | Ghosts | They move |
|---|---|---|---|---|---|---|
| 1. The hall | 90 | 2 | candelabra, spellbook | 51 | 1 | kitchen and rocking chairs |
| 2. The library | 90 | 3 | rocking chair, portrait, black cat | 91 | 2 | rocking chairs, kitchen chairs, armchairs |
| 5. The music room | 120 | 4 | pipe organ, armchair, four poster bed | 127 | 3 | chairs, armchairs, chests of drawers |
| 8. The garden by night | 120 | 5 | iron gate, carriage, belfry | 174 | 3 | rocking chairs, armchairs, benches, scarecrows |
| 10. The Haunted mansion, the Finale | 150 | 6 | haunted mansion | 250 | 4 | chairs, armchairs, chests of drawers, clocks |

The names are only used here: the game numbers its Levels. A Level downloads only what it draws. `pnpm worlds:check` shows how much its Levels take at each quality.

![Plans of the five designed Levels, coloured by the Tier at which each object fits](levels.jpg)

**1. The hall.** One ghost moves the chairs of the hall about, well away from the start. A Magnet lies behind the start. The Bot cleared it with 75%, 74%, 74%, 75%, 74% of the time left, with seeds 581 to 585.

**2. The library.** Two ghosts tidy the library's chairs and get it wrong. The rocking chairs that count are among them. There are a Magnet and a Freeze. The Bot cleared it with 45%, 50%, 47%, 51%, 46% of the time left, with seeds 582 to 586.

**5. The music room.** Pipe organs stand along the back and four poster beds at the corners, while three ghosts move the armchairs that count. There are a Magnet and a Radar. The Bot cleared it with 45%, 44%, 46%, 43%, 41% of the time left, with seeds 583 to 587.

**8. The garden by night.** Carriages wait on the path and belfries stand behind them. The cauldrons are heavy, and the Weight rule lets the hole carry three of them. There are a Giant, a Magnet and a Freeze. The Bot cleared it with 49%, 51%, 51%, 51%, 47% of the time left, with seeds 584 to 588.

**10. The Haunted mansion, the Finale.** The ghosts have carried the furniture out in front of the mansion, and four of them still move it about. There are a Magnet, a Freeze and a Radar. There is no Giant, because at the fifth Tier it would make the hole wide enough for the Haunted mansion. The Bot cleared it with 65%, 67%, 60%, 63%, 66% of the time left, with seeds 585 to 589.

The Bot used no Power-ups. [`other-regions.test.ts`](../../../packages/levels/test/other-regions.test.ts) checks the plan that all of these Worlds share, and that the Bot can still clear each Level.

![The closest view of Levels 1, 2, 5 and 8 on a desktop and a phone](closest.jpg)

## Generated Levels

Levels 3, 4, 6, 7 and 9 were laid out by a script from the patterns in [`haunted-house.ts`](../../../packages/levels/src/generator/worlds/haunted-house.ts), as the [Levels guide](../../../packages/levels/README.md#generated-levels) explains. They use only the models of the designed Levels. The last column is how much of the time the Bot had left with each of its five seeds.

| Level | Seconds | Tiers | Targets | Objects | Adds | The Bot's time left |
|---|---|---|---|---|---|---|
| 3. The music room | 100 | 3 | grandfather clock, armchair | 105 | – | 46%, 48%, 46%, 48%, 47% |
| 4. The library | 110 | 4 | black cat, armchair, dresser | 126 | Sorting | 48%, not cleared, 33%, 51%, 43% |
| 6. Four rooms | 120 | 4 | books, pipe organ, four poster bed | 131 | – | 36%, 36%, 38%, 44%, 42% |
| 7. The great hall | 120 | 5 | armchair, dining table | 144 | bombs | 34%, 29%, 31%, 35%, 21% |
| 9. Garden by night | 135 | 5 | spellbook, hedge, belfry | 166 | Weight | 30%, 36%, 27%, 32%, 25% |

![Plans of the five generated Levels, coloured by the Tier at which each object fits](generated-levels.jpg)

**3. The music room.** The chairs are set out in circles for a concert, with the organs outside them. As the ghosts rearrange the seats the circles come apart, and gaps open that let the hole through.

**4. The library.** Bookcases stand in rows with aisles between them, and the armchairs wander from aisle to aisle. The hole looks along each one before it goes in, because what it saw may have moved on.

**6. Four rooms.** Four rugs make four rooms, each with a large piece and seats round it. The ghosts are busy in one room at a time, so the hole goes where they aren't.

**7. The great hall.** A long carpet runs down the hall with tables on both sides, and the ghosts can't leave the chairs alone. The tables stay where they are, so the hole learns the hall by them.

**9. Garden by night.** Paths wind between hedges and crooked trees, and the ghosts have taken a liking to the benches. The hedges stay put and hide what is behind them, which is seldom the same twice.

The five patterns that the first ten Levels choose from, each as the script lays it out for an early, a middle and a late Course:

![Plans of every pattern in Courses 3, 46 and 97](patterns.jpg)

### Levels 11 to 100

The first Levels of a block add nothing, and its last is a Finale with the Landmark.

| Levels | Size | Seconds | Objects | The Bot's time left |
|---|---|---|---|---|
| 11 to 20 | 45 × 39 to 78 × 66 m | 105 to 160 | 113 to 220 | 46% to 25% |
| 21 to 30 | 46 × 41 to 78 × 66 m | 110 to 160 | 122 to 231 | 49% to 31% |
| 31 to 40 | 48 × 42 to 79 × 66 m | 110 to 165 | 130 to 243 | 44% to 28% |
| 41 to 50 | 50 × 44 to 79 × 66 m | 115 to 165 | 135 to 242 | 42% to 27% |
| 51 to 60 | 52 × 45 to 79 × 66 m | 120 to 170 | 144 to 249 | 45% to 22% |
| 61 to 70 | 54 × 46 to 79 × 66 m | 125 to 170 | 152 to 256 | 44% to 24% |
| 71 to 80 | 56 × 48 to 80 × 66 m | 125 to 175 | 158 to 262 | 44% to 23% |
| 81 to 90 | 58 × 49 to 80 × 66 m | 130 to 175 | 167 to 272 | 42% to 23% |
| 91 to 100 | 60 × 51 to 80 × 66 m | 135 to 180 | 175 to 279 | 41% to 22% |

Four more patterns join the first five, one in every second block:

| Pattern | Levels | How it plays |
|---|---|---|
| Pumpkin patch | 11, 17, 23, 29, 35, 41, 47, 54, 61, 72, 79, 89, 96 | Pumpkins grow in long rows, and the ghosts move the scarecrows that should guard them. There is plenty to eat from the start, and the large things stand round the edge of the patch. |
| The attic | 31, 38, 48, 55, 63, 69, 77, 83, 91, 97 | Everything that nobody wanted was carried up here and left in heaps. There are no rows and no rooms, and the ghosts pull the heaps apart, so the best way through is a new one each time. |
| The long gallery | 51, 60, 66, 81, 93 | A corridor goes round the whole floor, hung with portraits and lined with clocks. The middle is nearly empty, and the ghosts keep crossing it with something from one side to the other. |
| The carriage drive | 71, 78, 85, 94 | A drive leads up between iron gates and trees, with carriages waiting on it. The ghosts have carried chairs out onto the grass on both sides, so the hole leaves the drive to grow and comes back to finish. |

| The others | Levels |
|---|---|
| The great hall | 12, 18, 24, 30, 37, 43, 49, 57, 68, 76, 84, 90, 100 |
| The library | 13, 19, 25, 33, 40, 46, 52, 59, 65, 74, 82, 88 |
| Four rooms | 14, 20, 26, 32, 39, 45, 53, 64, 70, 87, 95 |
| Garden by night | 15, 21, 27, 34, 42, 50, 56, 62, 73, 80, 86, 92, 99 |
| The music room | 16, 22, 28, 36, 44, 58, 67, 75, 98 |

![Plans of an early, a middle and a late Level with each of the four new patterns](later-levels.jpg)

## The ghosts

A ghost never does anything without a warning: the piece that it has chosen trembles in a ring of light first, and only then does the ghost lift it, carry it and set it down on a free place. With reduced motion the ring still shows. The [ghost's model](models/ghost.jpg) is only drawn, and nothing touches it. A ghost never touches the hole, and a hole that comes close startles it into setting the piece down. It takes a piece only where there is room and keeps clear of what other ghosts are moving, so nothing ends up in a wall or out of reach. It starts and stops gently, so even a grandfather clock stays upright. [`ghosts.test.ts`](../../../packages/simulation/test/ghosts.test.ts) checks all of this, and [`haunted-house.test.ts`](../../../packages/levels/test/haunted-house.test.ts) checks it again in these five Levels.

![A ghost comes to a rocking chair, warns with a ring of light and moves it, with full and with reduced motion](ghosts.jpg)

## Made for young children

The ghosts are round and smile, the spiders and bats have friendly faces, and the mansion's windows glow warm. There are no coffins, graves, skeletons, blood or sudden frights, and the World is as bright as the others, so nothing hides in the dark.

## The Haunted mansion

It fits at the sixth Tier and not at the fifth. Its floors and its round tower each lean a little their own way. It has lit windows, a front door with a face, and a small ghost that waves from the porch. [`haunted-mansion.test.ts`](../../../packages/simulation/test/haunted-mansion.test.ts) checks that it goes down slowly and never sticks, whichever way the hole comes.

![The Haunted mansion going down at the sixth Tier](haunted-mansion-falls.jpg)

## Objects

35 kinds and the Haunted mansion. 17 are reused from other Worlds. The rest were made for this World by Claude Code, so all are original work and need no credit. Sizes are in metres, and mass is the volume of the shape. Each name links to pictures of it from every side, at each level of detail, at the closest view on a desktop and a phone, and with its collision shape.

"Moves" is how a kind moves while it stands, which is only drawn.

| First Tier | Kind | Width × height × depth | Shape | Material | Mass | Moves | Levels |
|---|---|---|---|---|---|---|---|
| 1 | [Spellbook](models/spellbook.jpg) | 1.2 × 0.36 × 0.96 | box | plastic | 0.4 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Candelabra](models/candelabra.jpg) | 0.86 × 1.33 × 0.54 | box | metal | 0.6 |  | 1, 2, 3, 4, 5, 6, 7, 8, 10 |
| 1 | [Bat](models/bat.jpg) | 1.2 × 1.05 × 0.5 | box | soft | 0.6 | breathe | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Owl](models/owl.jpg) | 0.84 × 1.22 × 0.84 | cylinder | soft | 0.7 | breathe | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Table lamp](../bedroom/models/table-lamp.jpg) (reused) | 0.84 × 1.25 × 0.84 | cylinder | metal | 0.7 |  | 1, 2, 3, 4, 5, 8, 10 |
| 1 | [Black cat](models/black-cat.jpg) | 0.74 × 1.12 × 0.86 | box | soft | 0.7 | breathe | 1, 2, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Books](../school/models/books.jpg) (reused) | 1 × 0.9 × 0.8 | box | soft | 0.7 |  | 1, 2, 3, 4, 5, 6, 8, 9, 10 |
| 1 | [Pumpkin lantern](models/pumpkin-lantern.jpg) | 1 × 0.95 × 1 | cylinder | soft | 0.7 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Toadstool](../garden/models/toadstool.jpg) (reused) | 1 × 0.95 × 1 | cylinder | soft | 0.7 |  | 8, 9, 10 |
| 1 | [Spider](models/spider.jpg) | 1.2 × 0.8 × 1.2 | cylinder | soft | 0.9 | breathe | 1, 2, 3, 5, 6, 7, 8, 10 |
| 1 | Pumpkin | 1.2 × 1.2 × 1.2 | sphere | soft | 0.9 |  | 8, 10 |
| 1 | [Teapot](../kitchen/models/teapot.jpg) (reused) | 1.35 × 0.95 × 0.9 | box | stone | 1.2 |  | 2, 3, 4, 5, 6, 7, 9 |
| 1 | [Scarecrow](../farmyard/models/scarecrow.jpg) (reused) | 1.6 × 2.2 × 0.72 | box | soft | 2.5 | sway | 8, 9, 10 |
| 1 | [Suit of armour](models/suit-of-armour.jpg) | 1.15 × 2.6 × 0.86 | box | metal | 2.6 |  | 1, 2, 5, 6, 7, 8, 10 |
| 1 | [Portrait](models/portrait.jpg) | 1.28 × 2.2 × 1.05 | box | wood | 3.0 |  | 2, 3, 5, 6, 7, 8, 10 |
| 1 | [Cauldron](models/cauldron.jpg) | 1.6 × 1.75 × 1.6 | cylinder | metal | 3.5 | breathe | 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Bench](../city/models/bench.jpg) (reused) | 2.4 × 1.1 × 1 | box | wood | 2.6 |  | 8, 9 |
| 2 | [Rolled rug](../bedroom/models/rolled-rug.jpg) (reused) | 3.8 × 0.85 × 0.85 | box | soft | 2.7 |  | 4, 5, 6, 10 |
| 2 | [Bedside table](../bedroom/models/bedside-table.jpg) (reused) | 1.5 × 1.6 × 1.3 | box | wood | 3.1 |  | 4, 5, 6, 10 |
| 2 | [Rocking chair](models/rocking-chair.jpg) | 1.05 × 2 × 1.7 | box | wood | 3.6 | rock | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Kitchen chair](../kitchen/models/kitchen-chair.jpg) (reused) | 1.4 × 2.3 × 1.4 | box | wood | 4.5 |  | 1, 2, 3, 5, 6, 7, 8, 9, 10 |
| 2 | [Grandfather clock](models/grandfather-clock.jpg) | 1.86 × 4.3 × 1.1 | box | wood | 8.8 | sway | 1, 2, 3, 4, 5, 6, 8, 9, 10 |
| 3 | [Hedge](../garden/models/hedge.jpg) (reused) | 3 × 2 × 1.3 | box | soft | 7.8 |  | 8, 9, 10 |
| 3 | [Chest of drawers](../bedroom/models/chest-of-drawers.jpg) (reused) | 2.9 × 2.3 × 1.3 | box | wood | 8.7 |  | 3, 5, 6, 7, 10 |
| 3 | [Armchair](../bedroom/models/armchair.jpg) (reused) | 2.4 × 2.2 × 2.1 | box | soft | 11.1 |  | 2, 3, 4, 5, 6, 7, 8, 10 |
| 3 | [Floor mirror](../bedroom/models/floor-mirror.jpg) (reused) | 2.4 × 3.8 × 1.3 | box | wood | 11.9 |  | 2, 4, 5, 7 |
| 3 | [Pipe organ](models/pipe-organ.jpg) | 2.84 × 3.55 × 1.9 | box | wood | 19.2 | breathe | 3, 5, 6, 10 |
| 3 | [Crooked tree](models/crooked-tree.jpg) | 3.1 × 4.8 × 3.1 | cylinder | wood | 36.2 | sway | 8, 9, 10 |
| 4 | [Iron gate](models/iron-gate.jpg) | 3.98 × 3 × 0.86 | box | metal | 10.3 |  | 8, 9, 10 |
| 4 | [Bookcase](../bedroom/models/bookcase.jpg) (reused) | 3.6 × 4.2 × 1.2 | box | wood | 18.1 |  | 4, 5, 6, 10 |
| 4 | [Dining table](../kitchen/models/dining-table.jpg) (reused) | 4.6 × 1.9 × 2.2 | box | wood | 19.2 |  | 6, 7, 8, 9, 10 |
| 4 | [Carriage](models/carriage.jpg) | 2.1 × 3.1 × 3.9 | box | wood | 25.4 |  | 8, 9, 10 |
| 4 | [Four poster bed](models/four-poster-bed.jpg) | 2.75 × 3 × 3.4 | box | wood | 28.1 |  | 5, 6, 10 |
| 4 | [Dresser](../kitchen/models/dresser.jpg) (reused) | 4 × 4.6 × 1.8 | box | wood | 33.1 |  | 4, 7, 10 |
| 5 | [Belfry](models/belfry.jpg) | 3.9 × 7 × 3.9 | box | wood | 106.5 |  | 8, 9, 10 |
| 6 | [Haunted mansion](models/haunted-mansion.jpg) | 6.1 × 6 × 4.4 | box | wood | 161.0 |  | 10 |

Beyond the edge of the Levels, as scenery, stands [mansion fence](models/mansion-fence.jpg).

The [example Level "haunted house yard"](../../../packages/levels/examples/haunted-house-yard.json) has all of the objects that were made for this World. Run `pnpm dev` and open http://localhost:5280/#examples/haunted-house-yard.

![The Level haunted house yard on a desktop and a phone](haunted-house-yard.jpg)

## Measurements

For high, medium and low detail. All are within [the limits](../../../packages/models/limits.json), which `pnpm models:check` checks.

| Model | Category | Triangles | Kilobytes |
|---|---|---|---|
| Spellbook | small | 2,328, 1,056, 684 | 622, 192, 60 |
| Candelabra | large | 3,876, 1,944, 1,032 | 1,905, 626, 174 |
| Bat | small | 5,060, 1,520, 966 | 871, 247, 85 |
| Owl | small | 7,024, 3,054, 804 | 952, 287, 79 |
| Black cat | small | 10,100, 3,218, 996 | 946, 266, 86 |
| Pumpkin lantern | small | 5,092, 2,004, 684 | 598, 186, 60 |
| Spider | small | 8,544, 3,138, 946 | 941, 259, 88 |
| Suit of armour | large | 11,044, 2,916, 1,594 | 2,300, 722, 210 |
| Portrait | large | 5,508, 1,648, 968 | 2,504, 722, 206 |
| Cauldron | large | 11,476, 3,488, 1,648 | 2,377, 730, 204 |
| Rocking chair | large | 8,320, 2,038, 1,164 | 2,222, 829, 245 |
| Grandfather clock | large | 8,910, 3,092, 1,402 | 3,393, 938, 251 |
| Pipe organ | large | 12,876, 3,820, 1,748 | 3,207, 925, 239 |
| Crooked tree | large | 13,776, 4,534, 1,860 | 3,733, 1,100, 287 |
| Iron gate | large | 14,600, 4,300, 2,200 | 2,826, 827, 213 |
| Carriage | large | 17,040, 6,116, 3,464 | 2,451, 776, 223 |
| Four poster bed | large | 21,052, 5,592, 2,904 | 2,914, 856, 241 |
| Belfry | large | 12,874, 4,560, 1,898 | 2,339, 801, 201 |
| Haunted mansion | landmark | 27,728, 9,812, 4,318 | 5,131, 2,469, 734 |
| Mansion fence | large | 22,580, 7,684, 2,928 | 2,836, 871, 264 |
