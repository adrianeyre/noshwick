# Models

Every 3D model in the game, with the source that builds it. What a model must look like, and how it is reviewed, is in the [model style guide](../../docs/model-style-guide/README.md).

| Path | Contents |
|---|---|
| `models/<name>/` | A model's source and its record, `model.json` |
| `built/<name>/` | The finished `high.glb`, `medium.glb` and `low.glb`. Never edit these by hand |
| `blender/kit.py` | The shapes and materials that scripts share, which keep models looking like one set |
| `blender/city.py`, `blender/city_buildings.py` | Parts that the City's models share, such as glass, brick, wheels, windows and flat roofs |
| `blender/kitchen.py` | Parts that the Kitchen's models share, such as gas rings, cupboard doors, jars and enamel |
| `blender/airport.py` | Parts that the Airport's models share, such as cases, bags, aircraft skins, engines and beacons |
| `blender/harbour.py` | Parts that the Harbour's models share, such as rope, life rings, tyres, hulls, containers, railings and planks |
| `blender/shop.py` | The goods on the Supermarket's shelves and in its trolleys, such as tins, cartons and bottles, and the wire and card that its models share |
| `blender/school.py`, `blender/pupils.py` | Parts that the School's models share, such as bars, lettering and books, and a pupil in uniform |
| `blender/bedroom.py` | Parts that the Bedroom's models share, such as printed cloth, cushions, folded sheets, drawers, knobs and stars |
| `blender/building_site.py` | Parts that the Building site's models share, such as lattices, warning stripes, poles, bricks, netting, cabs and crawler tracks |
| `blender/garden.py` | Parts that the Garden's models share, such as terracotta, soil, stones, petals and flowers, and leaves that are laid over a surface like tiles |
| `blender/sushi.py` | Parts that the Sushi bar's models share, such as rice, fish, seaweed, bamboo, lacquer, paper and tiled roofs |
| `blender/snow.py` | Parts that the Arctic's models share, such as snow, ice, fur, ears, paws and faces. Animals in other Worlds use some of them |
| `blender/egypt.py` | Parts that Ancient Egypt's models share, such as sandstone, gold, glaze, painted signs and columns |
| `blender/robots.py` | Parts that the Robot factory's models share, such as shells, joints, screens, cogs and bolts |
| `blender/stoneage.py` | Parts that the Stone Age camp's models share, such as rock, hide, long fur, bone, poles and cave paintings |
| `blender/shore.py` | Parts that the Beach's models share, such as sand, chalk, shells and starfish. The Coral reef uses some of them |
| `blender/reef.py` | Parts that the Coral reef's models share, such as corals, fish skin and fins |
| `blender/haunted.py` | Parts that the Haunted house's models share, such as slates, boards, lit windows, iron curls and friendly faces |
| `blender/awards.py` | Parts that the achievements' models share: the plinth, gold, stars, food, eyes and magnifying glasses |
| `blender/build.py` | Unwraps a model and bakes its materials into textures |
| [`avatar/`](avatar/README.md) | The Avatar's body, hair and Outfits, which are built differently |
| `limits.json`, `palette.json` | The size limits and colours from the style guide |

The folder's name is the object's kind in Level files, with hyphens for spaces: the model for `"apple tree"` is `models/apple-tree`. A folder that starts with `achievement-` holds the model of an [achievement](../../docs/progression/README.md#achievements) instead, which never stands in a Level.

## Build a model

You need [Blender 5.3](https://www.blender.org/download/) on your `PATH`, or its location in the `BLENDER` environment variable. Then run:

```sh
pnpm models:build apple-tree
```

This builds all three levels of detail, compresses them, and reports anything that breaks a limit. Leave out the name to build every model. A large model takes a few minutes.

Look at the result in the game's own lighting with `pnpm dev` and http://localhost:5280/?models. A view can be linked to, such as `/?models=apple+tree&detail=low&turn=90&zoom=3`.

Commit the source and the finished files together.

## Add a model

1. Make `models/<name>/model.json`:

   ```json
   {
     "category": "small",
     "build": "model.py",
     "collision": { "shape": "sphere", "size": [1.2, 1.2, 1.2] },
     "source": "model.py",
     "author": "Your name",
     "licence": "original"
   }
   ```

   | Field | Contents |
   |---|---|
   | `category` | Which limits apply: `small`, `large`, `landmark` or `avatar` |
   | `build` | What the build reads: `model.py` or `model.blend` |
   | `collision` | The simple shape that physics uses instead of the visible one. Copy its `shape` and `size` into Level files. The visible model must stay within 10% of it on every side |
   | `idle` | Optional. How it moves by itself while it stands, which is only drawn: `sway` for plants and cloth, `rumble` for engines, `rotor` for helicopters, of which only the part above 0.9 of the height turns, `breathe` or `peck` for creatures, `swing` and `spin` for playgrounds, `jiggle` for jelly, `rock` for runners whose curve is centred 0.9 of the height above the ground, `beckon` for the lucky cat, whose raised paw is found by where it is on that model, `swim` for fish that lie near the surface of a round pond like the koi pond's, and `walk` for people, who must stand with their arms at their sides |
   | `source` | For our own work, the file it is built from. For CC0 work, the `https` address it was downloaded from |
   | `author` | Who made it |
   | `licence` | `original` or `CC0-1.0`. Nothing else is allowed |
   | `includes` | Optional. Other people's work used inside it, each with a `name`, `source`, `author` and `licence` |

2. Make its source, in metres, with z up, the ground at z = 0 and the front facing -y. Either:
   - **A script**, `model.py`, with a function `build(kit)`. [`pumpkin`](models/pumpkin/model.py) is a short one to copy, and [`tractor`](models/tractor/model.py) shows repeated parts. The same function makes every level of detail, using `kit.steps()` and `kit.pick()`.
   - **A Blender file**, `model.blend`, with its meshes in a collection called `high`. It can also have `medium` and `low`; any that is missing is made by simplifying `high`. Materials can use any nodes that end in a Principled BSDF.
3. Build it and review it against the style guide.

## What the build does

1. Blender makes the shape and gives each part its own place in one texture. Copies of a part share its place, so they stay sharp.
2. It bakes the materials into three textures: colour, surface (shelter from light, roughness and metalness) and normals. The game therefore needs only one material for each model, and can draw many copies in one call.
3. The textures become KTX2, which stays compressed in graphics memory. Phones unpack it to ASTC, which the iPhone 12 and Galaxy A54 both support, and most desktops to BC7.
4. The shape is compressed with Meshopt.

## Checks

`pnpm models:check` runs in CI. It fails if a model has no record, source, author or licence, is missing a level of detail, breaks a size limit or doesn't match its collision shape. It also puts together every Avatar that its parts allow, and checks each whole one.

`pnpm worlds:check` then adds up what each World downloads. [The Levels guide](../levels/README.md#the-size-of-a-world) explains it.
