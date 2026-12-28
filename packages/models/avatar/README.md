# Avatar

An Avatar is one body with at most one hairstyle, one Outfit, one each of facial hair, glasses and hearing aids, and one thing in its hand. Each is a part with its own files, so a player downloads only what their Avatar wears. [ADR-0007](../../../docs/architectural-decision-record/0007-avatar-parts-built-for-every-body.md) says why it is made this way, and [its document](../../../docs/avatar/README.md) shows the result.

| Path | Contents |
|---|---|
| `parts/<name>/part.py` | The script that makes a part |
| `parts/<name>/model.json` | Its kind (`body`, `hair`, `beard`, `glasses`, `hearing`, `outfit` or `held`), source, author and licence |
| `built/<name>/` | The finished `high.glb`, `medium.glb` and `low.glb`. Never edit these by hand |
| `blender/person.py` | Reshapes MakeHuman's body, and lists the body shapes, faces, expressions and bones |
| `blender/avatar.py` | What every part's script is given |
| `blender/tailor.py`, `blender/head.py` | Shapes and materials for clothes, armour, hats and hair |
| `blender/wardrobe.py` | Whole garments that several Outfits share: jackets, trousers, boots, gloves, belts, and hoods that follow the skull |
| `blender/face.py` | Places on the face, and shapes for facial hair, glasses and hearing aids |
| `blender/held.py` | Where the fist is, and shapes and materials for what it holds |
| `blender/build.py` | Runs a part's script for every body, and bakes its textures |
| `makehuman/` | The CC0 data from MakeHuman, and the script that extracted it |

## Build a part

You need Blender 5.3, as for [the other models](../README.md#build-a-model). Then run:

```sh
pnpm avatar:build wizard
```

It takes 10 to 20 minutes. Leave out the name to build every part. It ends by checking every whole Avatar against the limits.

Look at the result with `pnpm dev` and http://localhost:5280/?avatar. A view can be linked to:

| In the address | Options |
|---|---|
| `outfit` | `wizard`, `knight`, `pirate`, `astronaut`, `viking`, `ninja`, `explorer`, `chef`, `superhero`, `robot`, `dinosaur`, `jester`, `firefighter`, `detective` or `none` |
| `colours` | The name of one of the Outfit's colours, or of those that all Outfits share |
| `headwear` | `off` to hide the hat or helmet |
| `shape` | `average`, `slight`, `strong`, `curvy`, `round` |
| `face` | `average`, `soft`, `angular`, `broad` |
| `hair` | `swept`, `bob`, `waves`, `ponytail`, `curls`, `afro`, `puffs`, `locs`, `cornrows`, `buzz`, `bald` |
| `beard` | `none`, `moustache`, `goatee`, `short`, `full` |
| `glasses` | `none`, `round`, `square`, `cat-eye` |
| `hearing`, `ears` | `none`, `aid`, `implant`, and `both`, `left`, `right` |
| `held` | `none`, or a name from `HELD` in [`appearance.ts`](../../../apps/web/src/avatar/appearance.ts), such as `wand` |
| `skin`, `eyes`, `hair-colour`, `glasses-colour`, `hearing-colour` | A name from [`appearance.ts`](../../../apps/web/src/avatar/appearance.ts), or a number, from 1 |
| `motion` | `idle`, `hover`, `happy`, `surprised`, `celebrate`, `disappointed` |
| `time` | Seconds into the motion, to stop it there |
| `detail`, `turn`, `tilt`, `zoom` | As for models |
| `beside` | Names of models to stand it next to, separated by commas |

The same Appearance options work while playing, such as `/?outfit=knight&colours=bronze`. They change what is drawn, and not what is saved.

## Add an Outfit

1. Copy the folder of the nearest Outfit. The Wizard is mostly loose cloth and the Knight mostly rigid plates.
2. Write `build(kit)`. It is run once for each body shape, and must add the same pieces with the same number of points every time. Measure `kit.body` with `kit.girth()`, or the rings in `tailor.py`, instead of writing in sizes.
   - `zone` names what tints a piece. Paint it in light grey, because its colour is multiplied by the tint.
   - `bones` is one bone for a rigid piece, or a table of weights. Leave it out to follow the skin beneath.
   - `part="headwear"` marks a hat or helmet, which can be hidden.
   - `kit.chain()` adds bones for loose cloth, which swing by themselves in the game.
3. Set what still shows of the body in `SETTINGS`: `shows` lists its meshes, and `covers` says whether the headwear presses the hair flat (`hair`) or hides it (`all`). `masks` is for headwear that covers the mouth, and hides facial hair.
4. Add its colours, at least three, to `OUTFITS` in [`appearance.ts`](../../../apps/web/src/avatar/appearance.ts).
   - Use other names than those in `SHARED_COLOURS`, which every Outfit also comes in.
   - Players must buy it unless you add it to `FREE_OUTFITS`. Its names, and that of its headwear, go in `text.ts`.
5. Build it, then run `pnpm avatar:photograph <folder> <outfit> <outfit>-animations` and look at every picture.

Any cloth that can be seen from inside needs a lining, because only the outside of each surface is drawn unless the script sets `kit.double_sided`, as the Knight's does.

## Add something to hold

1. Copy the folder of the nearest one, such as `held-wand`. Its name must start with `held-`.
2. Build it with `Holder` from `blender/held.py`, around the middle of the fist: z goes up along the handle, and the front faces -y. A handle has a radius of about `HANDLE`, or the fingers don't close around it. Everything follows the hand's bone.
3. Add its name to `HELD` in `appearance.ts`, and to `text.ts` if players should see another name. Saves hold the name, so it must never change.
4. Build it, make its picture with `pnpm items:photograph held-<name>`, and look at it with `pnpm avatar:photograph <folder> held`. It has [limits of its own](../../../docs/avatar/README.md#size).

Restart `pnpm dev` after building a new part, because Vite doesn't notice new folders.

## Add a hairstyle or something for the face

1. Copy the folder of the nearest one. `blender/head.py` has locks, coils and close layers for hair, and `blender/face.py` finds places on the face.
2. Hair sets `fits` to `["covered"]`. It is then built twice, and the second time `kit` presses it flat to go under headwear. Look at it with every Outfit: `pnpm avatar:photograph <folder> hair headwear`.
3. Add its name to the list in `appearance.ts`, and what players call it to `text.ts`. Saves hold the name, so it must never change.
4. In the low level, use few and large pieces, or one layer as the curls do. The pieces of many small ones are too small for the texture, and come out black.
