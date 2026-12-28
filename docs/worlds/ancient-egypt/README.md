# Ancient Egypt

Ancient Egypt's Signature Mechanic is keys that open sealed chambers, and its Landmark is the Pyramid. It is the first World of the History Region. It uses the [walls, gates and keys](../../../packages/levels/README.md#obstacles) that earlier Worlds have, and no code of its own. What makes it different is that the chambers are nested: a key can be sealed in a chamber that needs another key. The Levels are data in [`packages/levels/worlds/ancient-egypt`](../../../packages/levels/worlds/ancient-egypt/).

![The start of the Finale on a desktop and a phone](finale.jpg)

## Levels

| Level | Seconds | Tiers | Targets | Objects | Chambers | Keys |
|---|---|---|---|---|---|---|
| 1. The sealed chamber | 90 | 2 | clay jar, papyrus plant | 62 | 1 | An ankh, on the way to it |
| 2. The bank of the Nile | 90 | 3 | date basket, reed boat, donkey | 89 | None | None |
| 5. A key behind a key | 120 | 4 | chariot, pharaoh statue | 99 | 2 | An ankh, and a scarab sealed in the first chamber |
| 8. The building yard | 120 | 5 | obelisk, sphinx, temple gate | 145 | 1 | A scarab, across the building yard |
| 10. The Pyramid, the Finale | 150 | 6 | pyramid | 231 | 2 | An ankh in the village, and a scarab sealed in the storehouse |

The names are only used here: the game numbers its Levels. A Level downloads only what it draws. `pnpm worlds:check` shows how much its Levels take at each quality.

![Plans of the five designed Levels, coloured by the Tier at which each object fits](levels.jpg)

**1. The sealed chamber.** One chamber lies straight ahead, and the ankh that opens it lies on the way. Jars and papyrus wait inside. A Magnet lies behind the start. The Bot cleared it with 65%, 63%, 65%, 66%, 64% of the time left, with seeds 531 to 535.

**2. The bank of the Nile.** Reed boats, donkeys and baskets of dates on the bank of the Nile. Nothing is locked here, because Endless plays the second Level of each World. There are a Magnet and a Freeze. The Bot cleared it with 26%, 38%, 39%, 24%, 41% of the time left, with seeds 532 to 536.

**5. A key behind a key.** The ankh opens the first chamber, and the scarab inside it opens the second, where the statues stand. There are a Magnet and a Freeze. The Bot cleared it with 32%, 31%, 33%, 29%, 30% of the time left, with seeds 533 to 537.

**8. The building yard.** A temple is being built. The blocks of stone are heavy, and the Weight rule lets the hole carry three of them. A scarab opens the court. There are a Giant, a Magnet and a Freeze. The Bot cleared it with 37%, failed, 39%, 33%, 37% of the time left, with seeds 534 to 538. In the failed run a temple gate had fallen flat in the court, and the Bot gave up on it. A hole of the last Tier can still swallow it from any side.

**10. The Pyramid, the Finale.** The Pyramid stands in a walled court. Its key is sealed in a storehouse, whose own key lies in the village. There are a Magnet, a Freeze and a Radar. There is no Giant, because at the fifth Tier it would make the hole wide enough for the Pyramid. The Bot cleared it with 47%, 26%, 49%, 49%, 51% of the time left, with seeds 535 to 539.

The Bot used no Power-ups. [`other-regions.test.ts`](../../../packages/levels/test/other-regions.test.ts) checks the plan that all of these Worlds share, and that the Bot can still clear each Level. [`ancient-egypt.test.ts`](../../../packages/levels/test/ancient-egypt.test.ts) checks the keys and chambers.

![The closest view of Levels 1, 2, 5 and 8 on a desktop and a phone](closest.jpg)

## Generated Levels

Levels 3, 4, 6, 7 and 9 were laid out by a script from the patterns in [`ancient-egypt.ts`](../../../packages/levels/src/generator/worlds/ancient-egypt.ts), as the [Levels guide](../../../packages/levels/README.md#generated-levels) explains. They use only the models of the designed Levels. The last column is how much of the time the Bot had left with each of its five seeds.

| Level | Seconds | Tiers | Targets | Objects | Adds | The Bot's time left |
|---|---|---|---|---|---|---|
| 3. Two storehouses | 100 | 3 | papyrus plant, obelisk | 104 | – | 49%, 50%, 50%, 49%, 50% |
| 4. Avenue of sphinxes | 110 | 4 | bricks, fishing nets, mudbrick house | 111 | – | 52%, 42%, 42%, 49%, 36% |
| 6. Village street | 120 | 4 | senet board, papyrus plant, fishing nets | 139 | Sorting | 36%, 37%, 38%, 38%, 38% |
| 7. Bank of the Nile | 120 | 5 | fishing nets, temple gate | 150 | – | 37%, 43%, 34%, 33%, 34% |
| 9. Temple court | 135 | 5 | duck, obelisk, sphinx | 165 | Weight | 33%, 28%, 32%, 27%, 30% |

![Plans of the five generated Levels, coloured by the Tier at which each object fits](generated-levels.jpg)

**3. Two storehouses.** Two sealed storehouses stand in the northern corners, and the key of one is shut in the other. The hole finds the first key in the sand, and the rest follows from it.

**4. Avenue of sphinxes.** Two lines of statues lead from one sealed chamber to the other, with the start halfway between them. Whatever the hole does first, the long walk back along the avenue comes next.

**6. Village street.** Houses line a street from west to east, and a storehouse is sealed at each end of the village. The street is the quick way between them, and the yards behind the houses hold the food.

**7. Bank of the Nile.** The river runs along the north with its boats and papyrus, and the sealed chambers stand on the dry side. The hole grows on the bank, and turns its back to the water once it has the key.

**9. Temple court.** A single great court lies straight ahead, and its gate is the first thing that the player sees. The key is somewhere on the wide sand behind, among things that are worth having too.

The five patterns that the first ten Levels choose from, each as the script lays it out for an early, a middle and a late Course:

![Plans of every pattern in Courses 3, 46 and 97](patterns.jpg)

### Levels 11 to 100

The first Levels of a block add nothing, and its last is a Finale with the Landmark.

| Levels | Size | Seconds | Objects | The Bot's time left |
|---|---|---|---|---|
| 11 to 20 | 44 × 41 to 76 × 64 m | 105 to 160 | 113 to 221 | 49% to 31% |
| 21 to 30 | 46 × 42 to 77 × 64 m | 110 to 160 | 131 to 226 | 42% to 28% |
| 31 to 40 | 48 × 43 to 77 × 65 m | 110 to 165 | 132 to 237 | 46% to 26% |
| 41 to 50 | 50 × 45 to 78 × 65 m | 115 to 165 | 139 to 249 | 45% to 23% |
| 51 to 60 | 52 × 46 to 78 × 65 m | 120 to 170 | 144 to 249 | 44% to 22% |
| 61 to 70 | 54 × 47 to 79 × 65 m | 125 to 170 | 153 to 256 | 39% to 21% |
| 71 to 80 | 56 × 49 to 79 × 66 m | 125 to 175 | 158 to 280 | 44% to 21% |
| 81 to 90 | 58 × 50 to 80 × 66 m | 130 to 175 | 173 to 271 | 37% to 24% |
| 91 to 100 | 60 × 52 to 80 × 66 m | 135 to 180 | 175 to 277 | 42% to 24% |

Four more patterns join the first five, one in every second block:

| Pattern | Levels | How it plays |
|---|---|---|
| Three seals | 11, 17, 23, 29, 38, 46, 62, 68, 75, 82, 90 | Two chambers hold one another's keys, and three where there is room, so they have to be opened in their order. The symbols above the gates say which is next, and each is on another side of the Level. |
| Palm oasis | 31, 37, 44, 54, 60, 74, 81, 91 | Palms and papyrus grow round a pool, and the chambers stand far out in opposite corners of the desert. The oasis has nearly all the food, so the hole grows there before it sets out. |
| Building yard | 51, 57, 64, 72, 78, 89, 97 | A temple is being built, and its blocks, sledges and scaffolds stand about in rows. One chamber is sealed already in the middle of the south, so every way from side to side goes round it. |
| Four corners | 71, 79, 87, 93, 100 | The chambers stand in the corners, up to one in each, and every one holds the key of the next. The hole goes round the whole Level or straight across it, and only the last chamber has what it came for. |

| The others | Levels |
|---|---|
| Two storehouses | 12, 18, 24, 30, 36, 43, 50, 61, 67, 80, 86, 92, 98 |
| Temple court | 13, 19, 25, 32, 39, 45, 52, 58, 65, 76, 83, 94 |
| Village street | 14, 20, 26, 33, 42, 49, 56, 63, 70, 77, 88, 96 |
| Bank of the Nile | 15, 21, 27, 35, 41, 48, 55, 69, 84, 95 |
| Avenue of sphinxes | 16, 22, 28, 34, 40, 47, 53, 59, 66, 73, 85, 99 |

![Plans of an early, a middle and a late Level with each of the four new patterns](later-levels.jpg)

## The keys

A key opens its gate when the hole swallows it. The same symbol floats above a key and its gate, a star for one pair and a heart for the other, so nobody needs to tell colours apart. The keys also differ in shape.

No Level can be left impossible. Both keys are small enough for the first Tier, and lie far enough from every wall that a hole of the last Tier can still reach them. Each gate is wider than the hole at every Tier of its Level.

## How Ancient Egypt is shown

This was a real place, so the models follow what is known of it. The obelisks, the sphinx with a pharaoh's striped headcloth, the seated statue with its hands on its knees, the pylon gate with its flags, the mud-brick house with stairs to its roof, the reed boat, the senet board and the sledge that carried stone are all taken from things that have survived. The Pyramid is cased in pale limestone with a gold cap, as pyramids were when they were new.

The painted walls carry pictures of the sun, water, lotus flowers, papyrus and birds. They are never set out as writing, because made-up hieroglyphs would misrepresent a real language. There are no mummies, curses, tombs or tomb raiders. The sealed chambers are courts and storehouses, which hold jars, statues and chariots. The camera, the hole and the jokes are the same as anywhere else, and none of them is about the people.

## The Pyramid

It fits at the sixth Tier and not at the fifth. Its door, its courses of stone and its small temple show at the size of play. [`pyramid.test.ts`](../../../packages/simulation/test/pyramid.test.ts) sends holes of both sizes at it from every side, and checks that it goes down slowly, upright and without sticking.

![The Pyramid going down at the sixth Tier](pyramid-falls.jpg)

## Objects

30 kinds and the Pyramid. 11 are reused from other Worlds. The rest were made for this World by Claude Code, so all are original work and need no credit. Sizes are in metres, and mass is the volume of the shape. Each name links to pictures of it from every side, at each level of detail, at the closest view on a desktop and a phone, and with its collision shape.

"Moves" is how a kind moves while it stands, which is only drawn.

| First Tier | Kind | Width × height × depth | Shape | Material | Mass | Moves | Levels |
|---|---|---|---|---|---|---|---|
| 1 | [Bread loaf](../supermarket/models/bread-loaf.jpg) (reused) | 0.85 × 0.5 × 0.48 | box | soft | 0.2 |  | 1, 2, 3, 5, 6, 7, 8, 9, 10 |
| 1 | [Watermelon](../supermarket/models/watermelon.jpg) (reused) | 0.8 × 0.8 × 0.8 | sphere | soft | 0.3 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Papyrus scroll](models/papyrus-scroll.jpg) | 1 × 0.46 × 0.72 | box | soft | 0.3 |  | 1, 2, 5, 8, 10 |
| 1 | [Duck](../farmyard/models/duck.jpg) (reused) | 0.6 × 0.85 × 1 | box | soft | 0.5 | breathe | 2, 3, 6, 7, 9, 10 |
| 1 | [Scarab](models/scarab.jpg) | 0.98 × 0.46 × 1.14 | box | stone | 0.5 |  | 3, 4, 5, 6, 7, 8, 10 |
| 1 | [Clay jar](models/clay-jar.jpg) | 0.76 × 1.2 × 0.76 | cylinder | stone | 0.5 |  | 1, 2, 3, 4, 5, 6, 7, 8, 10 |
| 1 | [Fish crate](../harbour/models/fish-crate.jpg) (reused) | 1.2 × 0.55 × 0.85 | box | plastic | 0.6 |  | 2, 3, 4, 6, 7, 9, 10 |
| 1 | [Rope coil](../harbour/models/rope-coil.jpg) (reused) | 1.2 × 0.5 × 1.2 | cylinder | soft | 0.6 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Date basket](models/date-basket.jpg) | 1.06 × 0.74 × 1.06 | cylinder | soft | 0.7 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Bricks](../building-site/models/bricks.jpg) (reused) | 1.1 × 0.75 × 0.8 | box | stone | 0.7 |  | 4, 7, 8, 9 |
| 1 | [Ankh](models/ankh.jpg) | 0.96 × 1.36 × 0.52 | box | metal | 0.7 |  | 1, 3, 4, 5, 6, 7, 9, 10 |
| 1 | [Cat statue](models/cat-statue.jpg) | 0.66 × 1.32 × 0.98 | box | metal | 0.9 |  | 1, 2, 5, 8, 10 |
| 1 | [Planks](../building-site/models/planks.jpg) (reused) | 2.8 × 0.5 × 0.9 | box | wood | 1.3 |  | 3, 4, 6, 7, 8, 9, 10 |
| 1 | [Senet board](models/senet-board.jpg) | 1.8 × 0.9 × 0.8 | box | wood | 1.3 |  | 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Stone block](models/stone-block.jpg) | 1.58 × 1.1 × 1.14 | box | stone | 2.0 |  | 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Sack stack](../harbour/models/sack-stack.jpg) (reused) | 1.95 × 1.3 × 1.55 | box | soft | 3.9 |  | 3, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Papyrus plant](models/papyrus-plant.jpg) | 1.98 × 2.3 × 1.98 | cylinder | stone | 7.1 | sway | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Fishing nets](../harbour/models/fishing-nets.jpg) (reused) | 2.1 × 1.05 × 1.6 | box | soft | 3.5 |  | 2, 4, 6, 7, 10 |
| 3 | [Cow](../farmyard/models/cow.jpg) (reused) | 1.1 × 1.9 × 2.6 | box | soft | 5.4 | breathe | 2, 6, 7, 9, 10 |
| 3 | [Donkey](models/donkey.jpg) | 1.28 × 2.2 × 2.36 | box | soft | 6.6 | breathe | 1, 2, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Chariot](models/chariot.jpg) | 1.86 × 1.5 × 3.1 | box | wood | 8.6 |  | 3, 5, 8, 10 |
| 3 | [Stone sledge](models/stone-sledge.jpg) | 1.56 × 1.78 × 3.9 | box | stone | 10.8 |  | 5, 8, 10 |
| 3 | [Reed boat](models/reed-boat.jpg) | 1.5 × 1.42 × 5.2 | box | wood | 11.1 |  | 2, 5, 7, 10 |
| 3 | [Scaffold tower](../building-site/models/scaffold-tower.jpg) (reused) | 2.4 × 4.6 × 1.8 | box | metal | 19.9 |  | 8 |
| 3 | [Obelisk](models/obelisk.jpg) | 1.9 × 7.7 × 1.9 | box | stone | 27.8 |  | 1, 3, 4, 5, 8, 9, 10 |
| 3 | [Date palm](models/date-palm.jpg) | 3 × 4.7 × 3 | cylinder | wood | 33.2 | sway | 1, 2, 3, 4, 5, 7, 8, 9, 10 |
| 4 | [Mudbrick house](models/mudbrick-house.jpg) | 3.1 × 2.85 × 3 | box | stone | 26.5 |  | 2, 4, 5, 6, 7, 8, 9, 10 |
| 4 | [Pharaoh statue](models/pharaoh-statue.jpg) | 2.5 × 5 × 3.4 | box | stone | 42.5 |  | 4, 5, 7, 8, 9, 10 |
| 5 | [Sphinx](models/sphinx.jpg) | 2.65 × 3.8 × 5.3 | box | stone | 53.4 |  | 1, 7, 8, 9, 10 |
| 5 | [Temple gate](models/temple-gate.jpg) | 5.5 × 5.2 × 2.15 | box | stone | 61.5 |  | 7, 8, 10 |
| 6 | [Pyramid](models/pyramid.jpg) | 5.8 × 5.6 × 5.8 | box | stone | 188.4 |  | 10 |

Beyond the edge of the Levels, as scenery, stands [temple wall](models/temple-wall.jpg).

The [example Level "ancient egypt yard"](../../../packages/levels/examples/ancient-egypt-yard.json) has all of the objects that were made for this World. Run `pnpm dev` and open http://localhost:5280/#examples/ancient-egypt-yard.

![The Level ancient egypt yard on a desktop and a phone](ancient-egypt-yard.jpg)

## Measurements

For high, medium and low detail. All are within [the limits](../../../packages/models/limits.json), which `pnpm models:check` checks.

| Model | Category | Triangles | Kilobytes |
|---|---|---|---|
| Papyrus scroll | small | 2,376, 1,072, 484 | 798, 219, 73 |
| Scarab | small | 5,688, 1,726, 508 | 710, 188, 62 |
| Clay jar | small | 3,180, 1,488, 684 | 633, 192, 66 |
| Date basket | small | 10,044, 3,748, 984 | 861, 289, 85 |
| Ankh | small | 4,016, 1,228, 350 | 658, 198, 52 |
| Cat statue | small | 9,088, 3,128, 926 | 793, 244, 75 |
| Senet board | large | 7,328, 2,590, 1,032 | 2,781, 816, 204 |
| Stone block | large | 2,308, 804, 292 | 2,510, 658, 205 |
| Papyrus plant | large | 6,946, 4,006, 1,136 | 2,280, 695, 198 |
| Donkey | large | 16,952, 6,272, 2,450 | 2,761, 883, 261 |
| Chariot | large | 8,940, 3,058, 2,000 | 2,379, 698, 198 |
| Stone sledge | large | 6,344, 2,202, 760 | 2,812, 812, 241 |
| Reed boat | large | 10,330, 3,874, 2,114 | 3,978, 1,056, 257 |
| Obelisk | large | 11,094, 3,398, 3,030 | 2,867, 651, 190 |
| Date palm | large | 12,718, 7,012, 1,860 | 3,504, 1,052, 262 |
| Mudbrick house | large | 6,744, 2,704, 1,128 | 2,917, 889, 229 |
| Pharaoh statue | large | 26,624, 8,768, 3,224 | 2,833, 830, 259 |
| Sphinx | large | 26,004, 8,412, 2,848 | 2,875, 800, 246 |
| Temple gate | large | 26,516, 9,044, 3,156 | 3,447, 836, 217 |
| Pyramid | landmark | 42,474, 11,926, 938 | 6,363, 3,056, 688 |
| Temple wall | large | 23,136, 9,858, 3,616 | 2,820, 767, 209 |
