# Robot factory

The Robot factory's Signature Mechanic is conveyor belts that the player turns round, and its Landmark is the Giant robot. It is the first World of the Sci-fi and fantasy Region. It reuses the Airport's [`conveyor`](../../../packages/levels/README.md#mechanics), with a `switch` added for it: a plate on the floor that turns its belt round each time that the hole passes over it. The Levels are data in [`packages/levels/worlds/robot-factory`](../../../packages/levels/worlds/robot-factory/).

![The start of the Finale on a desktop and a phone](finale.jpg)

## Levels

| Level | Seconds | Tiers | Targets | Objects | Belts | Switches |
|---|---|---|---|---|---|---|
| 1. The first switch | 90 | 2 | robot head, cog | 64 | 1, straight ahead | 1 |
| 2. Two loops, one switch | 90 | 3 | microchip, control panel, helper robot | 112 | 2 loops | 1 plate for both |
| 5. The sorting hall | 120 | 4 | robot dog, drone, robot arm | 159 | 3, one above another | 3 |
| 8. The machine hall | 120 | 5 | robot printer, walker robot, stamping press | 170 | 3, two of them loops | 3 |
| 10. The Giant robot, the Finale | 150 | 6 | giant robot | 265 | 5, one of them round the Landmark | 2 |

The names are only used here: the game numbers its Levels. A Level downloads only what it draws. `pnpm worlds:check` shows how much its Levels take at each quality.

![Plans of the five designed Levels, coloured by the Tier at which each object fits](levels.jpg)

**1. The first switch.** One belt runs across the middle, with its plate just in front of it. The heads and cogs that count ride on it. Helper robots watch from behind. A Magnet lies behind the start. The Bot cleared it with 72%, 72%, 72%, 71%, 72% of the time left, with seeds 541 to 545.

**2. Two loops, one switch.** Two loops turn like the wheels of a clock, and one plate between them turns both round at once. There are a Magnet and a Freeze. The Bot cleared it with 40%, 41%, 43%, 42%, 32% of the time left, with seeds 542 to 546.

**5. The sorting hall.** Three belts carry parts past the robot arms, and each has a plate of its own. There are a Magnet and a Radar. The Bot cleared it with 48%, 41%, 47%, 51%, 49% of the time left, with seeds 543 to 547.

**8. The machine hall.** Robot trucks drive round the hall, and the presses stand behind the longest belt. The batteries on the floor are heavy, and the Weight rule lets the hole carry three of them. There are a Giant, a Magnet and a Freeze. The Bot cleared it with 51%, 42%, 46%, 39%, 49% of the time left, with seeds 544 to 548.

**10. The Giant robot, the Finale.** The Giant robot stands inside a loop of belt, and two more belts bring its parts from the corners. The two belts near the start have switches. There are a Magnet, a Freeze and a Radar. There is no Giant, because at the fifth Tier it would make the hole wide enough for the Giant robot. The Bot cleared it with 55%, 52%, 51%, 51%, 40% of the time left, with seeds 545 to 549.

The Bot used no Power-ups. [`other-regions.test.ts`](../../../packages/levels/test/other-regions.test.ts) checks the plan that all of these Worlds share, and that the Bot can still clear each Level. [`robot-factory.test.ts`](../../../packages/levels/test/robot-factory.test.ts) checks what is the Robot factory's own.

![The closest view of Levels 1, 2, 5 and 8 on a desktop and a phone](closest.jpg)

## Generated Levels

Levels 3, 4, 6, 7 and 9 were laid out by a script from the patterns in [`robot-factory.ts`](../../../packages/levels/src/generator/worlds/robot-factory.ts), as the [Levels guide](../../../packages/levels/README.md#generated-levels) explains. They use only the models of the designed Levels. The last column is how much of the time the Bot had left with each of its five seeds.

| Level | Seconds | Tiers | Targets | Objects | Adds | The Bot's time left |
|---|---|---|---|---|---|---|
| 3. Robot yard | 100 | 3 | cargo crate, robot dog | 102 | – | 53%, 52%, 53%, 55%, 61% |
| 4. Twin cells | 110 | 4 | oil can, robot dog, robot arm | 114 | bombs | 43%, 47%, 45%, 46%, 45% |
| 6. Assembly line | 120 | 4 | control panel, robot printer | 131 | – | 39%, 36%, 40%, 28%, 31% |
| 7. Three lanes | 120 | 5 | helper robot, drone, stamping press | 142 | Sorting | 31%, 35%, 30%, 47%, 47% |
| 9. The long bend | 135 | 5 | hard hat, charging station, stamping press | 164 | Sorting, Weight | 31%, 30%, 9%, 18%, 31% |

![Plans of the five generated Levels, coloured by the Tier at which each object fits](generated-levels.jpg)

**3. Robot yard.** Finished robots stand in rows on the concrete, and a belt in one corner still turns out parts. The rows are quiet and the corner is quick, and a plate beside it keeps it that way.

**4. Twin cells.** A belt goes round on either side of the start, and one plate in the aisle between them turns both. Crossing the aisle changes what comes next, so the hole learns to go round the plate.

**6. Assembly line.** Two long belts run from one side to the other, with a plate between them that turns both round. Whichever end the parts are piling up at, one crossing sends them back.

**7. Three lanes.** Three belts lie side by side, each with a plate of its own between the lanes. The hole can turn one and leave the others, and gather parts at the end that it chooses.

**9. The long bend.** One belt runs up one side, across and down the other, round the start. Its plate lies in the middle, and turning the belt decides which foot of it the parts pile up at.

The five patterns that the first ten Levels choose from, each as the script lays it out for an early, a middle and a late Course:

![Plans of every pattern in Courses 3, 46 and 97](patterns.jpg)

### Levels 11 to 100

The first Levels of a block add nothing, and its last is a Finale with the Landmark.

| Levels | Size | Seconds | Objects | The Bot's time left |
|---|---|---|---|---|
| 11 to 20 | 46 × 39 to 78 × 66 m | 105 to 160 | 113 to 220 | 44% to 28% |
| 21 to 30 | 48 × 41 to 78 × 66 m | 110 to 160 | 122 to 226 | 44% to 30% |
| 31 to 40 | 50 × 42 to 79 × 66 m | 110 to 165 | 130 to 234 | 49% to 26% |
| 41 to 50 | 52 × 44 to 79 × 66 m | 115 to 165 | 135 to 242 | 46% to 23% |
| 51 to 60 | 53 × 45 to 79 × 66 m | 120 to 170 | 144 to 249 | 45% to 27% |
| 61 to 70 | 55 × 46 to 79 × 66 m | 125 to 170 | 152 to 256 | 42% to 26% |
| 71 to 80 | 57 × 48 to 80 × 66 m | 125 to 175 | 160 to 262 | 41% to 23% |
| 81 to 90 | 59 × 49 to 80 × 66 m | 130 to 175 | 167 to 270 | 39% to 22% |
| 91 to 100 | 61 × 51 to 80 × 66 m | 135 to 180 | 175 to 277 | 37% to 22% |

Four more patterns join the first five, one in every second block:

| Pattern | Levels | How it plays |
|---|---|---|
| Four cells | 11, 17, 23, 29, 35, 41, 47, 56, 64, 76, 83, 97 | Four short belts go round in the quarters of the hall. One plate turns the two in the west and another the two in the east, so each crossing changes half of the factory. |
| Ring line | 31, 38, 45, 52, 60, 66, 75, 85, 93 | One great belt goes right round the start, with a plate inside it and nothing else in its way. The hole stays within the ring and lets the parts come, now from one side and now from the other. |
| Truck round | 51, 58, 65, 73, 91, 99 | Robot trucks drive a road round the outside, and two belts feed the middle. The trucks are worth waiting for, and there is enough on the belts to grow large enough meanwhile. |
| Loading bays | 71, 80, 86, 95 | Belts run north and south at both sides, and a third crosses between them. Containers and racks stand in the bays between, so there is always one belt to see and two to guess at. |

| The others | Levels |
|---|---|
| Assembly line | 12, 18, 24, 30, 36, 44, 57, 63, 70, 82, 89, 100 |
| Twin cells | 13, 19, 25, 32, 39, 46, 53, 62, 72, 79, 88, 94 |
| Three lanes | 14, 20, 26, 34, 40, 48, 54, 61, 69, 78, 92, 98 |
| The long bend | 15, 21, 27, 33, 42, 50, 59, 67, 74, 81, 87, 96 |
| Robot yard | 16, 22, 28, 37, 43, 49, 55, 68, 77, 84, 90 |

![Plans of an early, a middle and a late Level with each of the four new patterns](later-levels.jpg)

## The belts and their switches

A switch is a plate that stays in sight on the floor. It turns the belt round when the hole comes onto it, and not again until the hole has left it and come back, so standing on it, or starting there, does nothing more. The arrows on the belt turn with it, so its direction never depends on colour alone. A belt that runs into another can't have a switch, because it would then pull objects back out of the one that it feeds.

![The start of Level 2 in colour and without it: the arrows show which way each belt runs](belts-without-colour.jpg)

Belts move objects and never the hole. No Target can be carried out of reach: what leaves the end of a belt lies on the floor there, and nothing stands where it lands. Tests leave the belts of every Level running for its whole time, as they start and then turned round, and the Bot clears it both ways. Where a Level has walls, the check of its file refuses a switch that could send a Target to an end that the hole can't get to.

## The robots

They are friendly helpers with round corners and faces on screens. None carries a weapon or looks like a robot from a film, a game or a toy. The dog, the sweeper and the loose heads jiggle, the helper rocks on its wheel, the walker and the Giant robot sway, and the drone and the truck hum, which is only drawn.

## The Giant robot

It fits at the sixth Tier and not at the fifth, which [`giant-robot.test.ts`](../../../packages/simulation/test/giant-robot.test.ts) proves with physics, from many directions and inside a loop of belt like the Finale's. It goes down upright, and never sticks. Its face, its chest light and its two different hands show at the size of play.

![The Giant robot going down at the sixth Tier](giant-robot-falls.jpg)

## Objects

30 kinds and the Giant robot. 12 are reused from other Worlds. The rest were made for this World by Claude Code, so all are original work and need no credit. Sizes are in metres, and mass is the volume of the shape. Each name links to pictures of it from every side, at each level of detail, at the closest view on a desktop and a phone, and with its collision shape.

"Moves" is how a kind moves while it stands, which is only drawn.

| First Tier | Kind | Width × height × depth | Shape | Material | Mass | Moves | Levels |
|---|---|---|---|---|---|---|---|
| 1 | [Battery](models/battery.jpg) | 0.64 × 1.08 × 0.64 | cylinder | metal | 0.3 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Microchip](models/microchip.jpg) | 1.1 × 0.32 × 1.1 | box | plastic | 0.4 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Cog](models/cog.jpg) | 1.1 × 0.48 × 1.1 | cylinder | metal | 0.5 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Traffic cone](../city/models/traffic-cone.jpg) (reused) | 0.8 × 1 × 0.8 | cylinder | plastic | 0.5 |  | 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Parcel](../city/models/parcel.jpg) (reused) | 0.9 × 0.7 × 0.8 | box | soft | 0.5 |  | 2, 3, 5, 6, 7, 8, 9, 10 |
| 1 | [Coil spring](models/coil-spring.jpg) | 0.76 × 1.12 × 0.76 | cylinder | metal | 0.5 |  | 1, 2, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Robot head](models/robot-head.jpg) | 0.86 × 0.98 × 0.68 | box | plastic | 0.6 | jiggle | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Toolbox](../building-site/models/toolbox.jpg) (reused) | 1.15 × 0.8 × 0.65 | box | metal | 0.6 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Oil can](models/oil-can.jpg) | 0.98 × 1.04 × 0.6 | box | metal | 0.6 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Hard hat](../building-site/models/hard-hat.jpg) (reused) | 0.95 × 0.6 × 1.1 | box | plastic | 0.6 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Oil drum](../harbour/models/oil-drum.jpg) (reused) | 0.9 × 1.2 × 0.9 | cylinder | metal | 0.8 |  | 3, 4, 6, 7, 8, 9, 10 |
| 1 | [Sweeper robot](models/sweeper-robot.jpg) | 1.6 × 0.86 × 1.6 | cylinder | metal | 1.7 | jiggle | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 1 | [Helper robot](models/helper-robot.jpg) | 1.5 × 2.1 × 1.02 | box | metal | 3.2 | rock | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Cargo crate](../harbour/models/cargo-crate.jpg) (reused) | 1.55 × 1.5 × 1.55 | box | wood | 3.6 |  | 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Generator](../building-site/models/generator.jpg) (reused) | 1.4 × 1.5 × 2 | box | metal | 4.2 | rumble | 3, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Control panel](models/control-panel.jpg) | 2.16 × 1.86 × 1.06 | box | plastic | 4.3 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 2 | [Cable drum](../building-site/models/cable-drum.jpg) (reused) | 1.3 × 2 × 2 | box | wood | 5.2 |  | 3, 4, 5, 6, 7, 8, 10 |
| 3 | [Robot dog](models/robot-dog.jpg) | 0.98 × 1.98 × 2.44 | box | metal | 4.7 | jiggle | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Drone](models/drone.jpg) | 2.36 × 0.94 × 2.36 | box | plastic | 5.2 | rumble | 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 3 | [Pallet](../supermarket/models/pallet.jpg) (reused) | 2.2 × 1.4 × 1.9 | box | wood | 5.9 |  | 2, 3, 5, 6, 7, 8, 10 |
| 3 | [Charging station](models/charging-station.jpg) | 2.2 × 2.8 × 1.58 | box | metal | 9.7 |  | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| 4 | [Forklift](../supermarket/models/forklift.jpg) (reused) | 1.7 × 2.7 × 3.2 | box | metal | 14.7 | rumble | 5, 8, 10 |
| 4 | [Container red](../harbour/models/container-red.jpg) (reused) | 2.15 × 2.25 × 4.05 | box | metal | 19.6 |  | 10 |
| 4 | [Pallet rack](../supermarket/models/pallet-rack.jpg) (reused) | 3.8 × 3.6 × 1.6 | box | metal | 21.9 |  | 7, 9, 10 |
| 4 | [Robot arm](models/robot-arm.jpg) | 2.1 × 3.55 × 3 | box | metal | 22.4 |  | 2, 4, 5, 6, 8, 9, 10 |
| 4 | [Walker robot](models/walker-robot.jpg) | 2.8 × 4.05 × 2.4 | box | metal | 27.2 | sway | 4, 5, 8, 9, 10 |
| 4 | [Robot printer](models/robot-printer.jpg) | 3.16 × 4.1 × 2.76 | box | metal | 35.8 |  | 4, 5, 6, 8, 9, 10 |
| 5 | [Robot truck](models/robot-truck.jpg) | 2.66 × 2.8 × 5.2 | box | metal | 38.7 | rumble | 8, 10 |
| 5 | [Stamping press](models/stamping-press.jpg) | 4.2 × 4.8 × 3 | box | metal | 60.5 |  | 7, 8, 9, 10 |
| 5 | [Power core](models/power-core.jpg) | 5.4 × 5.2 × 5.4 | cylinder | metal | 119.0 |  | 7, 9, 10 |
| 6 | [Giant robot](models/giant-robot.jpg) | 6 × 9.1 × 3.5 | box | metal | 191.1 | sway | 10 |

Beyond the edge of the Levels, as scenery, stands [factory wall](models/factory-wall.jpg).

The [example Level "robot factory yard"](../../../packages/levels/examples/robot-factory-yard.json) has all of the objects that were made for this World. Run `pnpm dev` and open http://localhost:5280/#examples/robot-factory-yard.

![The Level robot factory yard on a desktop and a phone](robot-factory-yard.jpg)

## Measurements

For high, medium and low detail. All are within [the limits](../../../packages/models/limits.json), which `pnpm models:check` checks.

| Model | Category | Triangles | Kilobytes |
|---|---|---|---|
| Battery | small | 1,840, 944, 482 | 608, 180, 60 |
| Microchip | small | 4,236, 2,292, 740 | 811, 216, 57 |
| Cog | small | 3,624, 1,640, 504 | 740, 232, 50 |
| Coil spring | small | 3,768, 1,408, 650 | 681, 188, 60 |
| Robot head | small | 3,400, 1,112, 502 | 664, 164, 54 |
| Oil can | small | 2,756, 1,112, 690 | 655, 175, 56 |
| Sweeper robot | large | 4,620, 2,488, 1,106 | 2,124, 701, 194 |
| Helper robot | large | 18,632, 6,750, 2,076 | 2,683, 852, 195 |
| Control panel | large | 6,528, 2,120, 1,042 | 2,309, 475, 132 |
| Robot dog | large | 14,384, 4,932, 1,760 | 2,688, 766, 181 |
| Drone | large | 7,432, 3,300, 2,252 | 2,143, 654, 181 |
| Charging station | large | 6,380, 1,468, 724 | 2,220, 505, 137 |
| Robot arm | large | 8,440, 3,296, 1,176 | 2,215, 587, 145 |
| Walker robot | large | 12,308, 4,132, 1,588 | 2,579, 681, 184 |
| Robot printer | large | 7,972, 2,406, 950 | 2,007, 559, 145 |
| Robot truck | large | 39,680, 10,892, 3,856 | 2,410, 743, 200 |
| Stamping press | large | 11,004, 3,520, 1,568 | 1,829, 547, 161 |
| Power core | large | 23,628, 9,906, 3,852 | 1,949, 740, 207 |
| Giant robot | landmark | 40,388, 13,124, 3,814 | 5,123, 2,303, 565 |
| Factory wall | large | 9,656, 3,400, 1,112 | 1,751, 530, 131 |
