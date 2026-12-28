# Levels

Every Level is a JSON file, and adding one never needs new code. Make them in the [Level editor](#the-level-editor), or write them by hand.

| Folder | Contents |
|---|---|
| `worlds/<world>/` | The game's Levels, one folder for each World, such as `worlds/farmyard/1.json` |
| `examples/` | Small Levels to copy from, which are not part of the game |
| `generated.json` | Which Levels a script has made, and from what: see [generated Levels](#generated-levels) |
| `daily.json` | The [Daily Challenges](#daily-challenges) |
| `player-kinds.json`, `starters/` | What players can make [Levels of their own](#player-levels) from, and what they can begin with |

The file's number is that of its **Course**, which is the Levels with the same number in every World. A World can have Levels 1 to 100, and doesn't need all of them. Three things depend on the number:

- A multiple of ten is a Finale, and ends with the World's Landmark.
- Level 2 is also what [Endless](#endless) plays.
- Players' results are kept by number, so a Level that has been released never changes its number.

`pnpm test` checks every file in both folders, in CI too: it must be valid, use only what the simulation can play, and have enough mass to reach each Tier and swallow each Target.

To see whether a Level can be beaten, let the Bot play it:

```sh
pnpm bot packages/levels/examples/first-steps.json
```

It plays with five seeds, starting from the Level's own. The Level passes if at least 4 runs clear it with 10% or more of the time left. To repeat one run, add `--seed` and its number. The Bot doesn't judge whether a Level is fun.

## The Bot report

No Level is released unless the Bot can beat it. CI has it play every Level that a pull request changes, examples included, or all of them if the simulation, a Mechanic or the check itself changes. A merge to `main` is released only if every Level is proven as it is now. The report is on the run's summary page, and this prints the same one:

```sh
pnpm bot:check               # every Level
pnpm bot:check --since main  # only those affected since a commit or branch
```

- **Sudden jumps** lists the Levels that leave much less or more time than the Level before them in their World.
- **By Course** shows how difficulty climbs in the order of play: each Course's median time left over all Worlds, and the Worlds that are far from it.
- **Difficulty** has a line for each Level in the order of the Map. It gives the median time left, Stars and final Tier, how many runs cleared the Level, and a note if it seems too easy or nearly impossible. A pull request's report has only the Levels that were played, so run `pnpm bot:check` to compare one with its neighbours.
- **Every run** lists each Level, seed and result.

It does not measure fun, so a note is a reason to look at a Level, not a failure. The limits are at the top of [`report.ts`](src/report.ts), and the order of the Worlds is in [`map.ts`](src/map.ts).

The results are the same on any machine, because the simulation counts steps instead of reading a clock.

### How CI shares the work

The Bot needs about 17 seconds of a processor for a Level, so all 1,800 of them take more than eight hours of one and don't fit in one job. The first job counts what there is to play and starts up to 16 others, which each play a share, and the last one writes the report. All of them work out the same list from the same commit. The last one goes through every Level itself, and fails if any has no runs, so none can be lost between two jobs.

Runs are kept between builds, because the same Level always goes the same way. Each is stored under a name made from the Level and from everything else that matters: the simulation with its Mechanics, the check, the Node version and the lockfile. A change to any of them gives another name, so an old run can't prove a Level as it is now. `main` never uses runs from a pull request, and a Level that fails is always played again. To do the same on your own machine, name a file to keep the runs in:

```sh
pnpm bot:check --known bot-known.json
```

## Generated Levels

Levels 1, 2, 5, 8 and 10 of each World are designed by hand. All the others, up to 100, are made by a script and committed as ordinary Level files ([ADR-0018](../../docs/architectural-decision-record/0018-generated-levels-are-committed.md)):

```sh
pnpm levels:generate                              # whatever is missing or was generated, in every World
pnpm levels:generate city --courses 3,4,11-20     # some Courses of one World
pnpm levels:generate city --courses 3 --seed 7    # another Level instead of the one there is
pnpm levels:generate city --courses 40 --pattern "ring road" --out tries   # only to look at it
```

The same World, Course and seed always give the same file. [`generated.json`](generated.json) records the seed and pattern of each Level, with a hash of what was written. The script never touches a designed Level, nor a generated one that somebody has edited since, unless you add `--force`. That applies only to generated ones: Levels 1, 2, 5, 8 and 10 are always left alone.

**How it works.** A World has a recipe in [`src/generator/worlds/`](src/generator/worlds/), with at least nine patterns. A pattern places what makes it a way of playing of its own, such as roads, a belt or rows of desks. It also paints the ground beneath, such as the carpet inside a carousel, which `pnpm test` asks for in every Everyday World whose designed Levels all have some. The rest is the same for all: walls and gates, objects to fill every Tier, bombs, Power-ups, Targets and scenery. Then come the checks that every Level file has to pass, and then the Bot. By changing how much mass the Tiers need, the script brings the Bot's time left to within 4% of what the Course asks for. Then the Bot plays it five more times with other seeds, and at least 9 of all ten must count, so that no Level passes by luck. If any of that fails, it lays out another attempt.

**The curve.** [`curve.ts`](src/generator/curve.ts) says what each Course asks for: area, time limit, Tiers, objects and the Bot's time left. The first ten Courses lie between the designed Levels of the World. After that, each block of ten starts smaller than the last Finale and larger than the block before it, up to 80 × 66 m, 180 seconds and fewer than 300 objects in Course 100. No Course is smaller than the one ten before it. Only a Finale has the sixth Tier.

**Whose turn it is.** Courses 3, 4, 6, 7 and 9 each have another of a World's first five or six patterns. Four more have a `from`, which is the first Course that they are for: 11, 31, 51 and 71. A new one comes as soon as its World has it, and otherwise one of those that have been away the longest. A pattern that lists something under `without` has no room for it, and is passed over in a Course that adds that. A seed of its own changes how a Level is laid out, but not its pattern or what it adds, because those depend on the Courses before it.

**What is added when.** A recipe lists the walls, gates, bombs, Sorting and Weight of its first ten Courses. Later Courses choose from the recipe's combinations, but whatever the World hasn't had yet first comes by itself. The first two Courses of a block never add anything.

**Too much alike.** The script compares every two Levels of a World. The *layout* is how much of the same parts of both floors is taken up, on a grid of 12 × 10 cells, whichever way round the Levels are. The *kinds* are how far the same things stand about in the same numbers. Both go from 0 to 1. Two Levels are too much alike if their layouts share 0.6 or the mean of both is 0.7, which no two designed Levels of a World reach. When the script finds two, it gives the later one another seed, and does so again until none are left. It leaves them be if you asked for a `--seed`. `pnpm test` fails while there are any.

To see Levels before anyone plays them, draw their plans, which need a browser from Playwright:

```sh
pnpm plans:draw plans.jpg packages/levels/worlds/city/*.json
```

Ten Levels take about a minute on 24 processors. The record is written after each, so a run that is interrupted can go on with the Courses that are missing.

A generated Level still needs a person to play it, because the Bot doesn't judge fun.

## Daily Challenges

[`daily.json`](daily.json) lists every Daily Challenge. The player's calendar date picks one, and after the last the list starts again. Each entry names a `level`, and one with `changes` is a variation of it:

```json
{ "level": "city/5", "changes": { "targets": ["cafe table", "street tree"], "timeLimit": 80 } }
```

- `changes` may replace the Level's `targets`, `timeLimit`, `specialRules` and `seed`. Everything stays where it is.
- `pnpm test` checks each one as it does a Level, and that no World comes up two days running.
- The Bot plays every variation in CI when the list or its Level changes, by the same rules as any Level. Its name in the report, such as `daily/city-5-cafe-table-street-tree`, also works with `pnpm bot`.
- Adding, removing or moving an entry changes which challenge a date gets, for everyone who has the new version. Progress is kept by date, so nothing is lost.

## Endless

Endless plays Level 2 of every World, over and over with less time for each Wave. Keep walls, gates and Special Rules out of that Level, and leave enough open ground that the hole always has somewhere to start the next Wave. `pnpm test` has the Bot play it in every World.

## The Level editor

`pnpm editor` opens it in a browser. It needs a computer with a mouse, and it is not part of the site that players download.

![The Level editor](../../docs/level-editor/editor.jpg)

1. Open a Level from the list, open a file, or start with **New Level**.
2. Choose a World on the left, then a kind of object, and click the ground to place it. Set **Place as** to put scenery beyond the edge instead.
3. Set everything else on the right. The settings of whatever is selected come first, and mistakes are shown beside the setting that causes them. **Tiers** compares the mass needed at each Tier with what fits there.
4. **Play** tries the Level as it is, without saving it. **Run the Bot** plays it with five seeds, and **Watch** shows any of those runs again.
5. **Export** downloads the file once it passes every check that CI makes, including the Bot. Put it in the folder that the editor names. **Save as it is** downloads work that isn't finished.

| To | Do this |
|---|---|
| Select several | Drag across the ground, or hold Shift and click. Ctrl+A selects everything |
| Move | Drag, or press the arrow keys. Both follow the **Grid** |
| Turn | R, or Shift+R for the other way. Several turn together about their middle |
| Copy | Ctrl+D beside the original, or Ctrl+C and Ctrl+V, which also work from one Level to another |
| Delete | Delete or Backspace |
| Undo and redo | Ctrl+Z and Ctrl+Shift+Z |
| Look around | Drag with the right button, or hold Alt and drag. Scroll to zoom |

On a Mac, Cmd works in place of Ctrl.

## Player Levels

Players make Levels too, in the Level maker. Theirs have a format of their own, which holds much less, because it may come from a stranger ([ADR-0020](../../docs/architectural-decision-record/0020-player-levels-are-shared-as-links-without-a-server.md)). [`src/player`](src/player) reads and checks it.

| Field | What it holds |
|---|---|
| `version` | 1. A change to the format adds one, with a step in `upgradeLevel` that converts the version before, and a reader in `link.ts` that never changes again |
| `title` | Two numbers, places in the lists of words in [`titles.ts`](src/player/titles.ts). Words are only ever added at the end |
| `world` | A World in `player-kinds.json` |
| `size` | `small`, `medium` or `large`: a floor of 24, 32 or 44 metres |
| `timeLimit` | 30 to 180 seconds |
| `targets` | Up to 4 kinds |
| `objects` | Each with `kind`, `x`, `z` and `turn` |
| `walls`, `bombs`, `powerUps` | Walls have a `length` of 1 to 20 metres. Everything else about them is the same in every Level |

There are at most 150 things in all. Places are on a grid of half a metre, and turns are steps of 45 degrees. `toDraft` makes an ordinary Level of it, with the shape, size and material that the game gives each kind and with Tiers worked out from the objects. `checkPlayerLevel` then puts it through every check of an ordinary Level except the Bot, and also refuses objects that stand in each other. What it finds has one of the codes in `PLAYER_PROBLEMS`, and the Level maker has plain words for each.

[`player-kinds.json`](player-kinds.json) lists what players can use: everything in the Levels of a World except what only its Finales have. Run `pnpm kinds:collect` after adding an object to a World. A kind that players have been offered can't just go, and a test fails if one does. If its model has to be removed or renamed, name the kind that takes its place under `replaced`, such as `"old taxi": "taxi"`, and run the command again.

A link to a Player Level holds all of it after the `#`, in [`link.ts`](../../apps/web/src/my-levels/link.ts), and the longest is about 740 characters. It gives each World and kind by its place in [`player-link-order.json`](player-link-order.json). `pnpm kinds:collect` adds new ones at the end. **Never move or remove a name there**, not even one under `replaced`: links that people have sent would open another Level.

`starters/` has a small finished Level for each World, for players to change. The Bot plays them with `pnpm test`, and has to beat every one with every seed. `pnpm starters:photograph docs/level-maker` makes [their pictures](../../docs/level-maker/README.md).

## Format

The format is defined in [`level-file.ts`](../simulation/src/level-file.ts), which gives both the validation and the TypeScript type. Distances are in metres from the middle of the Level, angles in degrees, and times in seconds.

| Field | Contents |
|---|---|
| `version` | The version of this format: `1` |
| `world` | The World it belongs to, matching its folder |
| `seed` | A whole number that decides everything random |
| `timeLimit` | Seconds to clear it |
| `tierMass` | Mass needed to leave each Tier but the last, so five values make six Tiers. An object's mass is its volume in cubic metres |
| `objects` | The kinds of object it uses, each with a `shape` (`box`, `sphere` or `cylinder`), `size` (width, height, depth) and `material` (`wood`, `metal`, `stone`, `plastic` or `soft`), which decides how it sounds |
| `targets` | The kinds to swallow. Every object of these kinds is a Target |
| `layout` | The `width` and `depth` of the ground, and `placements`: each has a `kind`, `x` and `z`, and may have `turn` (degrees or `"random"`), `onItsSide` and `raised`. Optional `ground` and `scenery` set how it looks: see [Ground and scenery](#ground-and-scenery) |
| `mechanics` | Optional. The Mechanics to switch on, each with a `type` and its own settings |
| `obstacles` | Optional. [`wall`, `gate`, `bomb` or `heavy`](#obstacles) |
| `powerUps` | Optional. [`magnet`, `freeze`, `giant`, `shield` or `radar`](#power-ups) |
| `specialRules` | Optional. [`sorting` or `weight`](#special-rules) |

## Obstacles

[`walled-yard.json`](examples/walled-yard.json) uses all of these, every Power-up and Weight.

| Type | What it does | Settings |
|---|---|---|
| `wall` | Stops the hole, which slides along it, and every object | `x`, `z`, `length`, optional `turn`, and `look`: `stone` (unless given) or `fence` |
| `gate` | A wall that opens for good when an object of its `key` kind is swallowed | `x`, `z`, `length`, `key`, optional `turn` |
| `bomb` | Shrinks the hole when swallowed. It has no mass and is never a Target | `x`, `z`, `scale` (share of the hole's width that is left), `seconds`, optional `size` (metres) |
| `heavy` | Makes every object of a kind slow the hole when swallowed | `kind`, `speed` (share of its speed that is left, at least 0.25), `seconds` |

- A gap must be wider than the hole that passes through it. Leave at least 0.5 m more, because steering is never exact. Holes are 2 m wide at the first Tier.
- A hole that would be shut in by growing waits to grow until it has moved to where there is room ([ADR-0008](../../docs/architectural-decision-record/0008-growth-waits-beside-walls.md)).
- Every kind of key gets a symbol, which is shown above it and above its gate. A Level can have six. A key kind without a model is drawn as a key, so give it a box about as deep as it is tall, such as `[1, 1.1, 1.1]`.
- Bombs never add up. During a Shrink, another bomb can only make it last until its own time is over, or make the hole as narrow as its own `scale`.

`pnpm test` and the editor check that no wall stands at the start, that the hole can't be trapped at any Tier, that every key can be reached without passing its own gate, and that every Tier and Target can be reached. They judge objects by where they start, so only the Bot can tell what happens to those that move.

## Power-ups

Each has an `x`, `z` and optional `size`, and works as soon as it is swallowed. Collecting one that is already working starts its time again. The Bot plays without any, because a Level must be beatable without them.

| Type | What it does | `seconds` unless given |
|---|---|---|
| `magnet` | Pulls nearby objects to the hole. They must still fit | 8 |
| `freeze` | Stops the timer, while everything else goes on | 5 |
| `giant` | Makes the hole half as wide again. During a Shrink both apply, and each ends by itself | 8 |
| `shield` | Stops one bomb, and lasts until then. It does not stop heat | |
| `radar` | Points to the three nearest Targets, or with Sorting to the next ones in order | 12 |

## Special Rules

- `sorting`: Targets must be swallowed in the order of `targets`. One out of turn comes back to where it started, and costs `penalty` seconds (3 unless given). A penalty never ends a Level by itself: a second is always left. [`sorting-yard.json`](examples/sorting-yard.json) is an example.
- `weight`: swallowing more than `limit` heavy items close together slows the hole further for each one, down to a quarter of its speed. It needs a `heavy` obstacle.

## Models

A kind is drawn with the [model](../models/README.md) of the same name if there is one, such as `"apple tree"`. Copy the `shape` and `size` from the `collision` in its `model.json`; a test checks that they match. A kind without a model is drawn as its simple shape. [`model-yard.json`](examples/model-yard.json) has the Reference Set, and [`city-yard.json`](examples/city-yard.json), [`school-yard.json`](examples/school-yard.json), [`kitchen-yard.json`](examples/kitchen-yard.json), [`bedroom-yard.json`](examples/bedroom-yard.json), [`garden-yard.json`](examples/garden-yard.json), [`airport-yard.json`](examples/airport-yard.json), [`building-site-yard.json`](examples/building-site-yard.json) and [`harbour-yard.json`](examples/harbour-yard.json) have every object in the City, the School, the Kitchen, the Bedroom, the Garden, the Airport, the Building site and the Harbour.

## The size of a World

A player downloads only what each Level draws, a Level at a time ([ADR-0017](../../docs/architectural-decision-record/0017-each-level-is-downloaded-by-itself.md)). All of a World together has a limit too, because whoever plays it to the end downloads every model in it. `pnpm worlds:check` adds this up for each quality and fails if a World passes its limit in [`limits.json`](limits.json), in megabytes. High quality needs all three levels of detail, medium needs two and low needs one. Scenery always needs one level less than objects.

It also shows how each World has changed since this branch left `main`, or since any commit that it is given:

```sh
pnpm worlds:check 0b43811
```

CI runs it and puts the report on the run's summary page. The report has the total of all assets too. The limit for the whole site is in the [deployment guide](../../docs/deployment/README.md#the-size-of-the-site).

To make a World smaller, use models that its other Levels already have. Those in Level 1 matter most, because a new player waits for them.

## How Levels reach the player

The files here stay as they are, one for each Level, for the editor, the Bot and reviews. `pnpm build` puts each World's Levels into one compressed file, such as `city-Dc7dfFbw.levels`, and the site has only those. The examples share one too. A pack is JSON with the Levels by their number, compressed with gzip, which every browser can unpack by itself. A test compares each packed Level with its file.

A World's 100 Levels take 137 to 185 kB, and those of the 18 Worlds that are built 2.9 MB together. `pnpm site:check` shows the size of each pack after a build.

## Ground and scenery

Neither changes how a Level plays.

`layout.ground` says what the ground looks like. Its `surface` covers everything, and is `meadow` unless given, or `grass`, `paving`, `tiles`, `checks`, `boards`, `floorboards`, `carpet`, `lawn`, `terrazzo`, `apron`, `earth`, `concrete`, `quay`, `sea`, `tatami`, `snow`, `sand`, `seabed`, `plating` or `flagstones`. On top of that are drawn, in order:

- `areas`: rectangles, each with a `surface`, `x`, `z`, `width`, `depth` and optional `turn`
- `paths`: strips, each with a `surface`, `width` and `points` such as `[[-8, 0], [8, 0]]`. `closed` joins the last point to the first, and `corner` is how many metres before and after each point it bends (4 unless given)

They can use any of these surfaces: `meadow`, `grass`, `paving`, `road` (with kerbs and a dashed line), `crossing` (its points run the way people walk), `mud`, `soil` (with furrows), `straw`, `path`, `lawn` (mown in stripes), `gravel`, and for indoors `tiles` (a shop floor), `checks` (a kitchen floor), `boards` and `mat` (a red rug) for the Kitchen, `floorboards`, `carpet` and `rug` (with a border), and for the Airport `terrazzo` (a hall's floor), `apron` (the concrete on which aircraft stand) and `taxiway` (with a yellow line). `earth` (packed, with small stones) and `concrete` (in slabs of 6 m) are for a building site, and `quay` (stone blocks), `planks` (a jetty) and `sea` (for beyond the Level, because a `tide` draws its own water) for the Harbour. `tatami` (woven mats) is for the Sushi bar, `snow` and `ice` for the Arctic, `sand` for beaches and deserts, `seabed` for under water, `plating` (steel plates) for machines and `flagstones` (warm cut stone) for ancient places. `mud`, `soil`, `straw`, `path`, `gravel`, `earth`, `snow`, `ice`, `sand` and `seabed` have soft, uneven edges.

`layout.scenery` is a list of models, each with a `kind`, `x`, `z` and optional `turn`, that stand beyond the edge of the Level. Nothing can touch or swallow them. Keep the south side (positive `z`) low or empty, because the camera looks north from there.

## Mechanics

A Level lists the Mechanics that it uses, each with its own settings.

`flee` makes animals run from the hole. Its `animals` names each kind that runs, with:

| Setting | Meaning |
|---|---|
| `notice` | Metres between the animal and the hole's rim at which it starts to run, up to 20. Each animal differs by up to 15% |
| `speed` | Metres per second, up to 5.5. The hole starts with a top speed of 7, so it can catch any animal |
| `stamina` | Seconds that it can run before it tires |
| `rest` | Seconds that it is then slow |

```json
{ "type": "flee", "animals": { "chicken": { "notice": 1.4, "speed": 1.6, "stamina": 3, "rest": 4 } } }
```

Animals run around solid objects, stay in the Level and stand still when they are cornered, so fences are both cover and traps. Place them further from the start than they notice, or they run before the first drag.

`traffic` drives vehicles round a loop:

```json
{ "type": "traffic", "route": [[-10, -8], [10, -8], [10, 8], [-10, 8]], "vehicles": ["car", "bus"], "speed": 3 }
```

- Every object of the listed kinds that is placed within a metre of the route drives, so the placements decide how many there are. The same kind placed elsewhere is parked.
- Turn each one to face the way it drives: 0 faces south (positive `z`), 90 east, 180 north and -90 west.
- `corner` rounds the corners (4 m unless given) and `gap` is the room left behind the vehicle ahead (1.5 m unless given).
- A route can't cross itself or another. For a road with two directions, use two routes side by side.

`topple` makes stacks fall over:

```json
{ "type": "topple", "stability": 0.5, "scatter": 2.5 }
```

- A stack is anything placed on top of something else: give it the same `x` and `z` and set `raised` to the height of the top beneath it. So the placements decide how large each stack is. Something can stand across two or more objects, as in a pyramid.
- `stability` is how far under a base the hole gets before what stands on it falls: 0 for as soon as the rim touches it, 1 for its middle (0.5 unless given). The base may be too large to swallow; its load comes down all the same.
- `scatter` is how fast falling objects spread out, in metres per second (2.5 unless given).
- Stacks stand still until then, unless something knocks them. Whatever has fallen slides on until it lies on the ground, clear of any walls, so that the hole can always reach it.
- A Level that uses it can have at most 300 objects, because they could all be moving at once. Only a box that isn't turned at random, or a cylinder that stands upright, can hold something up.

`hide` keeps things out of sight under furniture:

```json
{ "type": "hide", "under": ["bed", "blanket"] }
```

- Whatever is placed wholly beneath one of the kinds in `under` is hidden: nothing draws it, and the hole can't touch it. Give it the same `x` and `z` as the furniture, or any others that keep all of it within the edges. It may not be taller than the furniture, and can't hide under a box that is turned at random.
- When the furniture falls into the hole, tips over or is shifted by more than `moved` metres (0.4 unless given), everything beneath it leaps out and lands on clear ground, at least `leap` metres from the hole's rim (0.8 unless given). From then on it is an ordinary object.
- Furniture that hides something always gives a clue: a badge with a pair of eyes stands above it, and it rustles from time to time.
- A hidden Target counts in the Target list from the start. The check that a Level has enough mass counts what is hidden only once its furniture can be swallowed.
- What is hidden never pushes the furniture above it.
- The editor outlines hidden objects through the furniture. Drag a frame around the furniture to select them.

[`bedroom-yard.json`](examples/bedroom-yard.json) hides something under each kind that can, and has every object in the Bedroom.

`bell` rings and then lets crowds out, who walk to another door and hold the hole back on the way:

```json
{
  "type": "bell", "first": 10, "every": 40, "people": ["pupil red", "pupil blue"],
  "crowds": [{ "path": [[-9, -20], [-9, 4], [-21, 4]], "size": 8 }]
}
```

| Setting | Meaning |
|---|---|
| `first`, `every` | Seconds of play until the bell first rings, and from each ring to the next |
| `warning` | Seconds for which it rings before anyone comes out, from 2 to 10 (3 unless given). It is heard, a notice is shown and arrows mark each path |
| `speed` | Metres per second at which people walk, from 0.5 to 4 (1.8 unless given) |
| `people` | The models of the people, which take turns |
| `crowds` | One or more, each with the `path` that it walks, its `size`, how many walk `abreast` (2 unless given) and the metres over which `corner` rounds each corner (2 unless given) |

- A Level has one bell and at most 80 people.
- Both ends of a path are at least 0.4 m beyond the edge of the Level. Put a door there, such as the scenery "school entrance", with its front about 1.2 m from the edge and its doorway around the end of the path.
- Nothing may stand in a path, and paths can't cross. An object that rolls onto one is nudged aside if it is light, and walked around if it is not.
- People stop holding the hole back when they are late, and everyone must be back inside 3 seconds before the bell rings again. So a crowd can only make the player wait, and never traps the hole.
- The timer waits for the first drag, and so does the bell.

The Bot waits for crowds as a player would. [`school-yard.json`](examples/school-yard.json) has a small crowd and every object in the School.

`heat` makes objects such as pans hot and cool by turns. A hot one Shrinks a hole that touches it, for a few seconds:

```json
{ "type": "heat", "kinds": ["saucepan", "stockpot"], "first": 6, "hot": 4, "cool": 9, "stagger": 1.5 }
```

| Setting | Meaning |
|---|---|
| `kinds` | The kinds that heat up. A kind can be in only one `heat`, but a Level can have several, each with its own pattern |
| `first` | Seconds of play until the first of them starts to heat up |
| `warning` | Seconds for which each one steams and flashes before it is hot, from 1.5 to 10 (2 unless given). It is heard, a notice is shown if it is near, and a ring closes in on the ground around it |
| `hot`, `cool` | Seconds for which it is then hot, and cool again |
| `stagger` | Seconds between one starting and the next, in the order of `placements`. All start together unless it is given |
| `scale` | Share of the hole's width that a touch leaves, from 0.3 to 0.95 (0.65 unless given) |
| `seconds` | Seconds that the Shrink lasts after the last touch (3 unless given) |

- Nothing else about a hot object changes. Physics decides what falls in, so a cool one can be swallowed if it fits. A hole that a hot one falls into has touched it, and so Shrinks.
- Touches never add up: another only starts the time again. The hole keeps its Tier and its mass.
- Leave a hole's width between something hot and what stands beside it, or give it a long `cool`, so that nothing is out of reach for good.
- The timer waits for the first drag, and so does the heat.

The Bot keeps away from what is hot or about to be. [`kitchen-yard.json`](examples/kitchen-yard.json) has three kinds that heat up, and every object in the Kitchen.

`conveyor` is a belt in the floor that carries whatever stands on it:

```json
{ "type": "conveyor", "path": [[-8, -6], [8, -6], [8, 6], [-8, 6]], "closed": true, "speed": 1.5 }
```

| Setting | Meaning |
|---|---|
| `path` | The middle of the belt, which runs from the first point to the last. List the points the other way round to turn the belt round |
| `closed` | Joins the last point to the first, so that things go round and round |
| `corner` | How far before and after each point the belt bends, in metres (3 unless given) |
| `width` | Metres across, from 1 to 8 (2.4 unless given) |
| `speed` | Metres per second, up to 5 |

- An object is on the belt while its middle is. It moves with the belt, turns with it round the corners, and is drawn to the middle.
- To join two belts, end one on the other. Only an end may overlap another belt.
- Things leave an open end by turns to the left, to the right and straight on, so that they don't pile up. Leave 1.5 times the belt's width clear beyond it.
- The hole moves beneath a belt as it does anywhere else, and swallows what fits.
- The checks refuse a belt with too sharp a bend, one that runs into a wall or an object, and one that is out of the hole's reach anywhere. Put each object's middle on the belt, or all of the object beside it.
- Don't fill a belt that another one feeds. If there is no room, things push each other off. They can still be swallowed where they stop.

[`luggage-belt.json`](examples/luggage-belt.json) is the smallest example. [`airport-yard.json`](examples/airport-yard.json) has every object in the Airport.

`crane` swings loads over the Level and lets them fall on marked places. The loads are ordinary objects in `placements`, each placed where it should land:

```json
{
  "type": "crane", "x": 11, "z": -21,
  "path": [[-8, -21.5], [-12, -8.5], [12, -8.5]],
  "drops": [{ "x": -6, "z": -8.5 }, { "x": 8, "z": -8.5 }],
  "loads": ["brick pallet"], "first": 5, "speed": 7
}
```

| Setting | Meaning |
|---|---|
| `x`, `z` | Where its tower stands, beyond the edge of the Level. Put it to the north, east or west, because the camera looks from the south |
| `path` | The points of the line that the hook swings along and back. The first is beyond the edge of the Level, and is where it picks up every load. Each is from 2.5 to 32 m from the tower |
| `corner` | How far before and after each point the path bends, in metres (4 unless given) |
| `drops` | Where it lets go, each on the path and at least 1 m from any other. A bend cuts its corner, so a drop beside one may not be on the path |
| `loads` | The kinds that it carries. Every object of these kinds that is placed at a drop is a load, and they come in the order of `placements`. One that is placed anywhere else is an ordinary object |
| `first` | Seconds of play until it picks up the first load |
| `speed` | Metres per second at which the hook swings, from 0.5 to 12 |
| `warning` | Seconds for which a load hangs over its mark before it falls, from 1.5 to 10 (2.5 unless given) |
| `pause` | Seconds between coming back and picking up the next load (1 unless given) |
| `height` | Metres between the ground and a load on its way (6 unless given). Whatever stands beneath the path must be lower |
| `release` | Metres above the ground from which a load falls (3 unless given) |

- A mark on the ground shows where the next load lands from the moment that the crane sets off. During the warning a ring closes round it, three bleeps are heard, and a notice is shown if it is near.
- A load that lands on the hole falls in if it fits. If it is too large it bounces off and rests beside the rim, and can be swallowed later.
- A load of a Target's kind counts as a Target from the start, even while nobody can see it, so the last one must land in good time.
- Nothing may stand where a load lands. One that comes down on an earlier load slides off beside it.
- The timer waits for the first drag, and so does the crane. A Level can have several cranes. Keep their towers more than 66 m apart if their jibs could meet.

Its parts are the models `crane tower`, `crane jib`, `crane trolley` and `crane hook`, which come with the Mechanic, so no Level names them. The Bot goes to the nearest mark when it has nothing else to do. [`building-site-yard.json`](examples/building-site-yard.json) has a crane, and every object in the Building site.

`sprinkler` makes objects spray water, which pushes whatever stands in it:

```json
{ "type": "sprinkler", "kinds": ["hose sprinkler"], "reach": 9, "sweep": 110, "on": 5, "off": 3 }
```

| Setting | Meaning |
|---|---|
| `kinds` | The kinds that spray. A kind can be in only one `sprinkler`, but a Level can have several, each with its own pattern |
| `reach` | Metres from its middle to the end of its water, from 2 to 25 |
| `spread` | Degrees that each jet widens by as it goes out (16 unless given) |
| `jets` | How many jets it has, evenly spaced, from 1 to 4 (1 unless given). The model "sprinkler" has three arms, so give it 3 |
| `sweep` | Degrees that it turns through before it turns back. With 0 it never turns (unless given), and with 360 it goes round and round |
| `turning` | Degrees that it turns in a second (30 unless given) |
| `on`, `off` | Seconds for which the water is on (5 unless given), and then off (0 unless given, which is always on) |
| `stagger` | Seconds between one coming on and the next, in the order of `placements`. All start together unless it is given |
| `speed` | Metres per second at which the water would move something without any mass (2.5 unless given) |
| `heaviest` | Mass from which it can't move an object (10 unless given). One of half this mass moves half as fast as the lightest |

- `turn` in a placement is the way that the first jet starts: 0 sprays south (positive `z`), 90 east. A sweep goes as far to one side of that as to the other.
- The pattern never changes, so that it can be learnt. The ground is darker wherever the water ever reaches, and a sprinkler gurgles for a moment before it comes on again.
- Water stops at walls, never pushes the hole, and never takes an object to where the hole can't reach it.
- A sprinkler is an object like any other. Swallowing it stops its water.
- The timer waits for the first drag, and so does the water.

The Bot needs no help with it, because it looks where its next object is now. [`garden-yard.json`](examples/garden-yard.json) has both kinds of sprinkler, and every object in the Garden.

`tide` makes stretches of the ground water, and carries whatever floats there one way and then back again:

```json
{ "type": "tide", "water": [{ "x": 0, "z": -12, "width": 36, "depth": 12 }], "direction": 0, "runs": 10, "speed": 1.3 }
```

| Setting | Meaning |
|---|---|
| `water` | One to eight rectangles of water, each with its middle, `width` and `depth`. Where two touch they are one. They are drawn, so the ground needs nothing |
| `direction` | Degrees from the x axis towards the z axis in which the tide runs first: 0 is east (unless given) and 90 south. After it turns, it runs the other way |
| `runs` | Seconds for which it runs one way, from 4 to 60 (10 unless given) |
| `slack` | Seconds of still water before it runs the other way, from 1 to 20 (1.5 unless given) |
| `warning` | Seconds before it stops at which a horn sounds, a notice is shown and arrows on the water show the new way, from 2 to 10 (3 unless given) |
| `speed` | Metres per second at which it would move something without any mass, from 0.3 to 4 (1.2 unless given) |
| `heaviest` | Mass from which something afloat is too heavy to be moved (30 unless given). One of half this mass moves half as fast as the lightest |

- Whatever stands in the water floats, and everything else is on the dock, which the tide never moves. The checks refuse an object that is partly in the water, one that is stacked on something afloat, and a second tide.
- What floats stays in the water: the bank stops it, and something that a boat squeezes over the bank is taken back.
- The tide never pushes the hole, which moves beneath water as it does beneath ground, and never takes an object to where the hole can't reach it.
- The timer waits for the first drag, and so does the tide. Until then its arrows show which way it will run.

The Bot needs no help with it. [`harbour-yard.json`](examples/harbour-yard.json) has a tide, and every object in the Harbour.

How water pushes is in [`water.ts`](../simulation/src/mechanics/water.ts), which the tide uses too, as any other Mechanic with water can: call `push` in each step for whatever is in the water, with the way that it runs, and then `flow` once. [ADR 0009](../../docs/architectural-decision-record/0009-water-moves-objects-at-a-speed.md) says why it works as it does.

`ice` makes the hole slide:

```json
{ "type": "ice", "ice": [{ "x": 0, "z": -10, "width": 18, "depth": 12 }], "grip": 3 }
```

- `ice` has one to twelve sheets, each with its middle, `width`, `depth` and optional `turn`. Their corners are round. They are drawn, so the ground needs nothing.
- `grip` is how soon the hole goes where it is steered while its middle is on the ice, from 1.5 to 10 (3.5 unless given). The lower it is, the further the hole glides past.
- Off the ice it steers as usual at once. The ice changes nothing for objects.

The Bot steers on ice as it does anywhere, and slides as a player would. [`arctic-yard.json`](examples/arctic-yard.json) has two sheets, and every object in the Arctic.

`current` is moving water that takes light things along with it:

```json
{ "type": "current", "streams": [{ "path": [[-14, -8], [0, -4], [14, -8]] }], "speed": 1.4 }
```

| Setting | Meaning |
|---|---|
| `streams` | One to eight, each with the `path` that it runs along, whether it is `closed`, the metres over which `corner` rounds each corner (5 unless given) and its `width` (4 unless given) |
| `speed` | Metres per second at which it would move something without any mass, from 0.3 to 4 (1.4 unless given) |
| `heaviest` | Mass from which something is too heavy to be moved (30 unless given). One of half this mass moves half as fast as the lightest |

- An object is in a stream while its middle is. It is taken to where the stream ends and spread out there, or round and round if the stream is closed.
- The stream is drawn, with arrows of bubbles that run the way it goes. It never pushes the hole.
- Unlike a belt it is not in anything's way, so objects may stand anywhere, and streams may cross.
- The timer waits for the first drag, and so does the current.

[`coral-reef-yard.json`](examples/coral-reef-yard.json) has two streams, and every object in the Coral reef.

`waves` run up a beach from the north, wash things in, and take them out again:

```json
{ "type": "waves", "shore": 9, "reach": 24, "first": 6, "every": 14 }
```

| Setting | Meaning |
|---|---|
| `shore` | Metres from the north edge to the shore. All of that is sea, and is drawn |
| `reach` | Metres from the north edge to where each wave turns back |
| `first`, `every` | Seconds of play until the first wave breaks (6 unless given), and from each to the next (12 unless given) |
| `warning` | Seconds before each wave for which it is heard, a notice is shown and its crest comes in from the horizon, from 1.5 to 10 (2.5 unless given) |
| `speed` | Metres per second at which a wave would move something without any mass, from 0.3 to 6 (2.6 unless given). It pulls three quarters as strongly on its way back |
| `heaviest` | Mass from which something is too heavy for a wave (30 unless given) |

- Whatever goes out comes to rest in the shallows, where the hole can reach it. Waves never push the hole.
- The timer waits for the first drag, and so do the waves.

[`beach-yard.json`](examples/beach-yard.json) has waves, and every object of the Beach.

Currents and waves push with [`water.ts`](../simulation/src/mechanics/water.ts) too.

A `conveyor` can have a `switch`, which is a plate in the floor:

```json
{ "type": "conveyor", "path": [[-8, -6], [8, -6]], "speed": 1.5, "switch": { "x": 0, "z": 3 } }
```

- Each time that the hole comes over the middle of the plate, the belt turns round. A hole that starts there has to leave it first. Belts can share a plate, and then all of them do.
- Things can be taken to either end, so with walls the hole must be able to get to both.
- A belt with a switch can't be joined to another. Leave room beyond both of its ends, unless it is closed.

The Bot takes no notice of switches, so a Level must be beatable whichever way its belts run. [`robot-factory-yard.json`](examples/robot-factory-yard.json) has one, and every object in the Robot factory.

`haunt` has friendly ghosts that move furniture:

```json
{ "type": "haunt", "ghosts": 2, "kinds": ["armchair", "table lamp"], "distance": 5 }
```

| Setting | Meaning |
|---|---|
| `ghosts` | How many there are, from 1 to 5 (1 unless given). Each moves one piece at a time |
| `kinds` | The kinds that they move |
| `first`, `rest` | Seconds of play until they set off (3 unless given), and for which each rests between two pieces (2 unless given) |
| `warning` | Seconds for which a piece trembles in a ring of light before it moves, from 1 to 10 (1.5 unless given). A soft hoot is heard if it is near |
| `distance`, `speed` | Metres that a piece is moved at most (5 unless given), and metres per second (1.8 unless given) |

- A ghost takes a piece only where there is room, and keeps clear of the ways of other ghosts, so it never pushes anything over, into a wall or out of reach. Between walls, it goes only where the hole still fits at its last Tier.
- A piece starts and stops gently, and a tall one more so, so that it stays upright. It stops early if something gets in the way.
- A hole that comes close startles the ghost, which sets the piece down. So nothing is ever taken from under the player's nose.
- Ghosts are not objects. Nothing touches them, and they never slow or harm the hole.

[`haunted-house-yard.json`](examples/haunted-house-yard.json) has two ghosts, and every object in the Haunted house.

Each Mechanic is one file in [`packages/simulation/src/mechanics`](../simulation/src/mechanics/), with its settings and what it does in each step. [`wind.ts`](../simulation/src/mechanics/wind.ts) is the simplest one to copy. To add another:

1. Write its file, with settings that include its `type`. The editor makes its form from them, so it needs no change: `.describe()` adds the help beside a setting, and `.meta()` can add `examples` to start it from, a `title`, or `refers: 'kind'` to choose from the Level's own objects.
2. Add it to both lists in [`index.ts`](../simulation/src/mechanics/index.ts).
3. Test it in `packages/simulation/test/mechanics.test.ts`.

Level files can then use it.
