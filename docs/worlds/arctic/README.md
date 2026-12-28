# Arctic

The Arctic's Signature Mechanic is slippery ice, on which the hole keeps sliding after the player lets go, and its Landmark is the Iceberg. It is the first World of the Nature Region, and the ice was built for it as [`ice`](../../../packages/levels/README.md#mechanics). The Levels are data in [`packages/levels/worlds/arctic`](../../../packages/levels/worlds/arctic/).

![The start of the Finale on a desktop and a phone](finale.jpg)

## Levels

| Level | Seconds | Tiers | Targets | Objects | Ice | Grip |
|---|---|---|---|---|---|---|
| 1. The frozen pond | 90 | 2 | puffin, seal pup | 57 | 1 pond, straight ahead | 4.5 |
| 2. Three ponds | 90 | 3 | arctic hare, arctic fox, dog sled | 91 | 3 ponds with snow between them | 3.8 |
| 5. The frozen river | 120 | 4 | walrus, snowmobile, expedition tent | 115 | A river of 5 sheets | 3.7 |
| 8. The research station | 120 | 5 | polar bear, snowcat, research hut | 162 | 3 lakes round the station | 3.4 |
| 10. The Iceberg, the Finale | 150 | 6 | iceberg | 201 | 1 lake round the Iceberg, and 4 more sheets | 2.6 |

The names are only used here: the game numbers its Levels. A Level downloads only what it draws. `pnpm worlds:check` shows how much its Levels take at each quality.

![Plans of the five designed Levels, coloured by the Tier at which each object fits](levels.jpg)

**1. The frozen pond.** One pond lies straight ahead, with puffins in a ring on it and a seal pup at each side. Snow surrounds it, so every slide ends on firm ground. A Magnet lies behind the start. The Bot cleared it with 66%, 63%, 65%, 64%, 63% of the time left, with seeds 521 to 525.

**2. Three ponds.** Three ponds, with snow between them on which to stop. The sleds, foxes and hares that count are on the ice and beside it. There are a Freeze and a Magnet. The Bot cleared it with 54%, 52%, 53%, 53%, 54% of the time left, with seeds 522 to 526.

**5. The frozen river.** A frozen river winds from the north-west to the east. A ship lantern beside it opens a store of snowmobiles behind a wall. There are a Magnet and a Radar. The Bot cleared it with 37%, 35%, 36%, 34%, 42% of the time left, with seeds 523 to 527.

**8. The research station.** A research station stands on steel plates, with lakes in front of it. Its oil drums are heavy, and the Weight rule lets the hole carry three of them. There are a Giant, a Magnet and a Freeze. The Bot cleared it with 49%, 27%, 48%, 13%, 47% of the time left, with seeds 524 to 528.

**10. The Iceberg, the Finale.** The Iceberg is frozen into a lake, with walruses and seal pups round it, and strips of ice lead out from it. The ice is the most slippery of the World. There are a Magnet, a Freeze and a Radar. There is no Giant, because at the fifth Tier it would make the hole wide enough for the Iceberg. The Bot cleared it with 41%, 43%, 39%, 39%, 39% of the time left, with seeds 525 to 529.

The Bot used no Power-ups. [`other-regions.test.ts`](../../../packages/levels/test/other-regions.test.ts) checks the plan that all of these Worlds share, and that the Bot can still clear each Level. [`arctic.test.ts`](../../../packages/levels/test/arctic.test.ts) checks what is the Arctic's own.

![The closest view of Levels 1, 2, 5 and 8 on a desktop and a phone](closest.jpg)

## Generated Levels

Levels 3, 4, 6, 7 and 9 were laid out by a script from the patterns in [`arctic.ts`](../../../packages/levels/src/generator/worlds/arctic.ts), as the [Levels guide](../../../packages/levels/README.md#generated-levels) explains. They use only the models of the designed Levels. The last column is how much of the time the Bot had left with each of its five seeds.

| Level | Seconds | Tiers | Targets | Objects | Adds | The Bot's time left |
|---|---|---|---|---|---|---|
| 3. Frozen lake | 100 | 3 | seal pup, walrus | 99 | – | 46%, 49%, 46%, 44%, 53% |
| 4. Patches of ice | 110 | 4 | ship lantern, water tank, igloo | 110 | walls | 44%, 45%, 44%, 45%, 46% |
| 6. Two ponds | 120 | 4 | expedition tent, igloo | 131 | a gate and its key, walls | 40%, 42%, 41%, 39%, 39% |
| 7. Frozen river | 120 | 5 | ice block, igloo, fishing boat | 142 | walls | 37%, 38%, 38%, 37%, 38% |
| 9. Research station | 135 | 5 | water tank, research hut | 167 | Weight | 31%, 23%, 31%, 33%, 28% |

![Plans of the five generated Levels, coloured by the Tier at which each object fits](generated-levels.jpg)

**3. Frozen lake.** One great lake lies before the start, with seals and walruses resting on it. The hole steers well on the snow round it and slides once it goes in, so it aims before it leaves the bank.

**4. Patches of ice.** Small sheets lie scattered like stepping stones, with snow all round each. The hole is never on the ice for long, but there is always another patch on the straight way to anything.

**6. Two ponds.** There is a pond on either side of the start and firm snow between them. What the hole wants is on both, so it slides across one, turns on the snow and slides across the other.

**7. Frozen river.** A river has frozen in a line of sheets from one side to the other, with a little snow between them. The hole can follow it by sliding from sheet to sheet, or cross it where the bank is firm.

**9. Research station.** Huts and tanks stand on steel plates in the middle of the ice. The station is firm and full, and the only ways to and from it are slippery, so the hole takes all it can before it leaves.

The five patterns that the first ten Levels choose from, each as the script lays it out for an early, a middle and a late Course:

![Plans of every pattern in Courses 3, 46 and 97](patterns.jpg)

### Levels 11 to 100

The first Levels of a block add nothing, and its last is a Finale with the Landmark.

| Levels | Size | Seconds | Objects | The Bot's time left |
|---|---|---|---|---|
| 11 to 20 | 46 × 41 to 76 × 64 m | 105 to 160 | 114 to 222 | 51% to 27% |
| 21 to 30 | 48 × 42 to 77 × 64 m | 110 to 160 | 122 to 228 | 47% to 26% |
| 31 to 40 | 49 × 43 to 77 × 65 m | 110 to 165 | 131 to 237 | 45% to 27% |
| 41 to 50 | 51 × 45 to 78 × 65 m | 115 to 165 | 136 to 245 | 43% to 27% |
| 51 to 60 | 53 × 46 to 78 × 65 m | 120 to 170 | 144 to 252 | 40% to 24% |
| 61 to 70 | 55 × 47 to 79 × 65 m | 125 to 170 | 153 to 259 | 43% to 23% |
| 71 to 80 | 57 × 49 to 79 × 66 m | 125 to 175 | 160 to 265 | 44% to 24% |
| 81 to 90 | 59 × 50 to 80 × 66 m | 130 to 175 | 167 to 273 | 38% to 25% |
| 91 to 100 | 61 × 52 to 80 × 66 m | 135 to 180 | 175 to 280 | 37% to 22% |

Four more patterns join the first five, one in every second block:

| Pattern | Levels | How it plays |
|---|---|---|
| Igloo village | 11, 17, 23, 29, 35, 41, 48, 56, 62, 68, 76, 82, 93, 99 | Igloos stand in a ring round the start with their backs to the ice. Inside the village the hole steers as it likes, and every way out of it ends in a slide. |
| Fishing coast | 31, 37, 43, 49, 58, 65, 80, 87, 100 | The sea along one whole side has frozen, with boats stuck fast in it. The hole feeds on the shore and makes runs out onto the ice, each a long slide that it has to plan. |
| Sled trail | 51, 57, 69, 85, 92, 98 | A trail goes round the whole Level, with ice on each of its corners. Sleds and snowmobiles stand along the straights, and whoever takes the corners too fast ends up in the snow outside. |
| Slanting cracks | 71, 77, 84, 90 | Long narrow sheets lie slantwise across the snow, one beside another. Along them the hole slides far and fast, and across them it hardly notices, so the way that it goes in is what counts. |

| The others | Levels |
|---|---|
| Frozen lake | 12, 18, 24, 30, 36, 46, 54, 61, 75, 83, 89 |
| Two ponds | 13, 19, 25, 34, 42, 50, 59, 67, 73, 81, 96 |
| Frozen river | 14, 20, 26, 32, 38, 44, 55, 64, 70, 78, 88, 94 |
| Research station | 15, 21, 27, 33, 39, 45, 52, 63, 72, 79, 86, 95 |
| Patches of ice | 16, 22, 28, 40, 47, 53, 60, 66, 74, 91, 97 |

![Plans of an early, a middle and a late Level with each of the four new patterns](later-levels.jpg)

## The ice

On a sheet of ice the hole speeds up and slows down only as fast as its `grip` allows, in metres per second each second, so a lower number is more slippery. When the player lets go, it slides on, slows down gradually and settles where it was steered. On snow it stops at once, as everywhere else. Objects don't slide: only the hole does. The first Level's grip is gentle.

A slide never strands the hole. At a wall or the edge of the Level it can be steered away again at once, and tests throw it wildly about every Level and then steer it home. Only Level 5 has walls, round its store, and they are off the ice.

The ice is drawn as clear blue sheets with pale cracks and a frosted rim. It differs from the snow in brightness and pattern as well as colour:

![Level 2 in colour and without it](ice-without-colour.jpg)

## What lives and stands here

The animals are all from the Arctic, so there are no penguins, which live in the south: polar bears, walruses, seal pups, Arctic foxes, Arctic hares and puffins. The fox is in its white winter coat, with the short muzzle and small round ears that keep it warm. The igloo is a snow house as Inuit hunters build for a journey, and it stands among tents, a dog sled and a kayak and not as anybody's everyday home. The research station is of today.

## The Iceberg

It fits at the sixth Tier and not at the fifth, which [`iceberg.test.ts`](../../../packages/simulation/test/iceberg.test.ts) proves with physics, from many directions and on ice as slippery as the Finale's. It goes down upright in about a second or more, and never sticks. The part of it that shows is as large as a house, with arches and ledges of snow.

![The Iceberg going down at the sixth Tier](iceberg-falls.jpg)

## Objects

33 kinds and the Iceberg. 17 are reused from other Worlds. The rest were made for this World by Claude Code, so all are original work and need no credit. Sizes are in metres, and mass is the volume of the shape. Each name links to pictures of it from every side, at each level of detail, at the closest view on a desktop and a phone, and with its collision shape.

"Moves" is how a kind moves while it stands, which is only drawn.

| First Tier | Kind | Width × height × depth | Shape | Material | Mass | Moves | Levels |
|---|---|---|---|---|---|---|---|
| 1 | [Drinks bottle](../supermarket/models/drinks-bottle.jpg) (reused) | 0.4 × 1.1 × 0.4 | cylinder | plastic | 0.1 |  | 1, 2, 3, 4, 5, 7, 8, 10 |
| 1 | [Snowball](models/snowball.jpg) | 0.84 × 0.84 × 0.84 | sphere | soft | 0.3 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Traffic cone](../city/models/traffic-cone.jpg) (reused) | 0.8 × 1 × 0.8 | cylinder | plastic | 0.5 |  | 3, 6, 7, 8, 9, 10 |
| 1 | [Parcel](../city/models/parcel.jpg) (reused) | 0.9 × 0.7 × 0.8 | box | soft | 0.5 |  | 6, 7, 8, 9, 10 |
| 1 | [Ship lantern](../harbour/models/ship-lantern.jpg) (reused) | 0.75 × 1.15 × 0.75 | cylinder | metal | 0.5 |  | 3, 4, 5, 7, 9 |
| 1 | [Fish crate](../harbour/models/fish-crate.jpg) (reused) | 1.2 × 0.55 × 0.85 | box | plastic | 0.6 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Toolbox](../building-site/models/toolbox.jpg) (reused) | 1.15 × 0.8 × 0.65 | box | metal | 0.6 |  | 3, 6, 7, 8, 9, 10 |
| 1 | [Puffin](models/puffin.jpg) | 0.7 × 1 × 0.9 | box | soft | 0.6 | peck | 1, 2, 3, 5, 6, 7, 8, 9, 10 |
| 1 | [Oil drum](../harbour/models/oil-drum.jpg) (reused) | 0.9 × 1.2 × 0.9 | cylinder | metal | 0.8 |  | 2, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Rucksack](../airport/models/rucksack.jpg) (reused) | 0.88 × 1.25 × 0.74 | box | soft | 0.8 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Arctic hare](models/arctic-hare.jpg) | 0.66 × 1.32 × 0.98 | box | soft | 0.9 | breathe | 1, 2, 3, 4, 5, 6, 8, 9, 10 |
| 1 | [Ice block](models/ice-block.jpg) | 1.08 × 1 × 1.08 | box | stone | 1.2 |  | 1, 2, 3, 4, 5, 6, 7, 8, 10 |
| 2 | [Arctic fox](models/arctic-fox.jpg) | 0.62 × 1.3 × 2.15 | box | soft | 1.7 | breathe | 2, 4, 5, 6, 8, 9, 10 |
| 2 | [Kayak](models/kayak.jpg) | 0.88 × 0.58 × 4.2 | box | wood | 2.1 |  | 2, 4, 5, 7, 9, 10 |
| 2 | [Seal pup](models/seal-pup.jpg) | 1.15 × 0.98 × 2.1 | box | soft | 2.4 | breathe | 1, 2, 3, 4, 5, 6, 8, 9, 10 |
| 2 | [Dog sled](models/dog-sled.jpg) | 0.94 × 1.22 × 2.8 | box | wood | 3.2 |  | 1, 2, 3, 5, 6, 7, 8, 9, 10 |
| 2 | [Cable reel](../harbour/models/cable-reel.jpg) (reused) | 1.35 × 1.75 × 1.75 | box | wood | 4.1 |  | 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Generator](../building-site/models/generator.jpg) (reused) | 1.4 × 1.5 × 2 | box | metal | 4.2 | rumble | 4, 5, 6, 7, 8, 10 |
| 2 | [Rowing boat](../harbour/models/rowing-boat.jpg) (reused) | 1.55 × 0.95 × 3.2 | box | wood | 4.7 |  | 5, 6, 7, 10 |
| 2 | [Snowmobile](models/snowmobile.jpg) | 1.14 × 1.42 × 2.98 | box | metal | 4.8 |  | 3, 5, 6, 7, 8, 9, 10 |
| 2 | [Snowman](models/snowman.jpg) | 1.98 × 2.65 × 1.98 | cylinder | soft | 8.2 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Walrus](models/walrus.jpg) | 1.85 × 1.68 × 3 | box | soft | 9.3 | breathe | 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Water tank](../farmyard/models/water-tank.jpg) (reused) | 2.6 × 2.4 × 2.6 | cylinder | plastic | 12.7 |  | 4, 7, 8, 9, 10 |
| 3 | [Expedition tent](models/expedition-tent.jpg) | 3.25 × 2 × 3.25 | cylinder | soft | 16.6 |  | 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 4 | [Polar bear](models/polar-bear.jpg) | 1.5 × 2.2 × 3.7 | box | soft | 12.2 | breathe | 4, 5, 8, 10 |
| 4 | [Container red](../harbour/models/container-red.jpg) (reused) | 2.15 × 2.25 × 4.05 | box | metal | 19.6 |  | 4, 8, 9 |
| 4 | [Igloo](models/igloo.jpg) | 4.3 × 1.95 × 4.3 | cylinder | stone | 28.3 |  | 1, 2, 4, 5, 6, 7, 8, 10 |
| 4 | [Radar](../airport/models/radar.jpg) (reused) | 3.8 × 4.4 × 3.8 | cylinder | metal | 49.9 | spin | 7, 8, 9, 10 |
| 5 | [Helicopter](../airport/models/helicopter.jpg) (reused) | 4.05 × 2.95 × 4.05 | box | metal | 48.4 | rotor | 7, 8, 10 |
| 5 | [Snowcat](models/snowcat.jpg) | 3.3 × 3.15 × 4.8 | box | metal | 49.9 |  | 7, 8, 9, 10 |
| 5 | [Fishing boat](../harbour/models/fishing-boat.jpg) (reused) | 2.35 × 4.1 × 5.3 | box | wood | 51.1 |  | 7, 10 |
| 5 | [Research hut](models/research-hut.jpg) | 4.5 × 3.8 × 4 | box | metal | 68.4 |  | 8, 9, 10 |
| 6 | [Light aircraft](../airport/models/light-aircraft.jpg) (reused) | 5.8 × 2.6 × 4.6 | box | metal | 69.4 |  | 10 |
| 6 | [Iceberg](models/iceberg.jpg) | 6.4 × 7 × 5.1 | box | stone | 228.5 |  | 10 |

Beyond the edge of the Levels, as scenery, stands [glacier](models/glacier.jpg).

The [example Level "arctic yard"](../../../packages/levels/examples/arctic-yard.json) has all of the objects that were made for this World. Run `pnpm dev` and open http://localhost:5280/#examples/arctic-yard.

![The Level arctic yard on a desktop and a phone](arctic-yard.jpg)

## Measurements

For high, medium and low detail. All are within [the limits](../../../packages/models/limits.json), which `pnpm models:check` checks.

| Model | Category | Triangles | Kilobytes |
|---|---|---|---|
| Snowball | small | 9,996, 3,420, 770 | 632, 186, 61 |
| Puffin | small | 9,992, 3,380, 992 | 825, 246, 75 |
| Arctic hare | large | 11,472, 3,790, 992 | 1,092, 282, 82 |
| Ice block | small | 3,774, 986, 216 | 637, 191, 65 |
| Arctic fox | large | 12,644, 4,070, 1,278 | 3,624, 1,024, 233 |
| Kayak | large | 3,584, 1,454, 612 | 1,749, 621, 186 |
| Seal pup | large | 11,568, 4,602, 940 | 2,484, 790, 206 |
| Dog sled | large | 8,748, 3,046, 1,278 | 2,986, 894, 239 |
| Snowmobile | large | 19,984, 7,012, 2,022 | 2,857, 852, 207 |
| Snowman | large | 15,188, 5,910, 1,648 | 2,552, 783, 225 |
| Walrus | large | 18,624, 6,312, 1,408 | 3,278, 1,023, 267 |
| Expedition tent | large | 8,922, 3,454, 1,802 | 2,100, 700, 202 |
| Polar bear | large | 15,944, 5,778, 1,412 | 3,666, 917, 203 |
| Igloo | large | 21,548, 8,480, 2,434 | 3,216, 1,076, 262 |
| Snowcat | large | 35,080, 14,806, 2,684 | 3,186, 1,050, 191 |
| Research hut | large | 14,036, 4,520, 1,938 | 2,302, 632, 175 |
| Iceberg | landmark | 33,734, 11,584, 3,744 | 5,895, 2,911, 883 |
| Glacier | large | 17,386, 5,313, 1,130 | 2,855, 889, 251 |

The Arctic hare is a large model only by its ears, which reach 1.32 m. It is built with the textures of a small one (set `category` to `small` in its `model.json` for the build, and back afterwards), because every new player downloads it for Level 1.
