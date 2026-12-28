# Model style guide

Every model must look as if it came from the same animated film: solid, friendly and well made, with real materials but simplified detail. It is not photorealistic, and not low-poly ([ADR-0004](../architectural-decision-record/0004-high-quality-stylised-models-at-no-cost.md)).

This applies to every object, creature, Landmark, piece of scenery and the Avatar. How to build one is in the [models guide](../../packages/models/README.md).

## The Reference Set

The owner approves these on the pull request that adds them. Compare every new model with these five, side by side at `/?models`. If it would look out of place among them, it isn't finished.

![The five reference models together in the game's lighting](reference-set.jpg)

| Model | Stands for | What to copy from it |
|---|---|---|
| [Pumpkin](pumpkin.jpg) | Small object | Soft organic form, with colour that changes from crease to rib |
| [Chicken coop](chicken-coop.jpg) | Large object | Painted and bare wood, with parts that are slightly uneven |
| [Sheep](sheep.jpg) | Creature | Bold shapes, large eyes and a friendly face |
| [Tractor](tractor.jpg) | Vehicle | Clean paint, metal and rubber, with real mechanical detail |
| [Apple tree](apple-tree.jpg) | Scenery | Foliage made of separate leaves over a full, rounded crown |

## Look

### Palette

Start from these colours, in [`palette.json`](../../packages/models/palette.json). Shades between and around them are fine; a new main colour needs a reason.

![Palette swatches](palette.svg)

- Give each model one main colour, one or two supporting colours and a small accent.
- Colours are warm and clear, never neon, and never pure black or white. The darkest is charcoal and the lightest is cream, apart from the glint in an eye.
- Nosh's purple is kept for Nosh. Don't use it as a main colour.
- A Target is marked by its outline and icon, so a model never needs a colour that says "swallow me".

### Materials

- Every material is physically based: colour, roughness, metalness and normals, all baked into textures.
- Show what something is made of with **broad, simplified** detail: wide wood grain, not photographed grain. It should still read as wood from the game's camera.
- Creases are a deeper, richer version of the same colour, never grey or black. Exposed edges are slightly lighter, as if worn by handling.
- Vary repeated parts, such as planks and shingles, by a few per cent in colour.
- Don't paint light or cast shadows into the colour. The game's sun does that.

`kit.py` has wood, painted wood, paint, metal, rubber and soft materials that already do all of this.

![Close views of painted wood, wool, metal and rubber, and leaves](materials.jpg)

### Proportions

- Keep the real object's silhouette, then make it about 10 to 20% shorter and wider. Wheels, heads, handles and stems are larger than in life; thin parts are thicker.
- It must be recognisable from its outline alone, from the game's high camera. Put the most telling features on the top and front.
- Creatures have large heads and eyes, short legs and a calm or cheerful expression.
- Use a few large shapes, some medium ones and small detail only where it explains something, such as a hinge or a bolt.

### Scale

- One unit is one metre, and the narrowest hole is 2 m wide.
- Models are close to life size, but small things are enlarged so that they can be seen: a pumpkin is 1.2 m and an apple about 0.2 m. Large things are reduced: a tractor is 3.4 m long.
- Things that stand together must make sense together. Check them at `/?models`.
- The visible shape stays within 10% of its collision shape on every side, or objects will seem to float or sink.

### Edge softness

- Nothing has a razor-sharp edge. Round each by about 3% of the part's thickness or more: 1 to 2 cm on a plank, 5 cm on a tractor's roof.
- Curves must look round at the closest view. No corners may show on an outline at the high level of detail.
- Only cut ends and thin leaves may look crisp.

### Lighting

Every model is judged under the same lighting, which is [`Daylight.tsx`](../../apps/web/src/models/Daylight.tsx):

| Light | Setting |
|---|---|
| Sun | Warm white, high on the left and slightly in front, with soft-edged shadows |
| Sky | Pale blue above, cream at the horizon and grass green from below, which also gives metal something to reflect |
| Tone mapping | Khronos Neutral, which keeps palette colours true |

The game and `/?models` both use it, so a model looks the same in each.

Don't add lights to a model, and don't make it glow to look brighter.

## Size limits

The build and CI enforce these, from [`limits.json`](../../packages/models/limits.json). Each cell gives the most triangles, texture pixels along a side, and file size.

| | High | Medium | Low |
|---|---|---|---|
| Small object, up to 1.25 m | 12,000 · 1024 · 1.2 MB | 4,000 · 512 · 350 kB | 1,000 · 256 · 100 kB |
| Large object, creature or vehicle | 45,000 · 2048 · 4 MB | 15,000 · 1024 · 1.2 MB | 4,000 · 512 · 350 kB |
| Landmark | 120,000 · 3072 · 12 MB | 40,000 · 2048 · 4 MB | 10,000 · 1024 · 1.2 MB |
| Avatar | 60,000 · 2048 · 6 MB | 20,000 · 1024 · 2 MB | 6,000 · 512 · 600 kB |
| What the Avatar holds | 4,000 · 512 · 300 kB | 1,500 · 256 · 110 kB | 500 · 128 · 40 kB |

- **High** is for close up on a capable device, **medium** for phones and the middle distance, and **low** for far away. The game chooses by how large an object is drawn: high from about 90 physical pixels for each metre, medium from 45, and low below that. One level dissolves into the next in 0.4 seconds, so their outlines and colours must match.
- A texture limit applies to each of the three textures.
- The Avatar's limits are for a whole one, with its body, hair and an Outfit together, but without what it holds. The texture limit applies to each of those.
- A Landmark's textures stop at 3072 because the texture encoder can't hold a 4096 one in memory.
- These are the most allowed, not targets. The Reference Set mostly stays well below them.

At the closest view on a desktop, the game shows about 300 pixels for each metre. The limits give at least that for almost everything, so textures never look blurred.

The sheet of each model in the Reference Set shows its three levels side by side.

## Using CC0 models

Landmarks, Nosh and the Avatar's Outfits are always custom made. Anything else may start from other people's work when all of these are true:

- It is **CC0**. No other licence is allowed, even if it is free. Check the page that it is downloaded from, not a site that copied it.
- It already has a good silhouette and enough geometry, or needs only its surface redone.
- It shows no brand, logo or character from somewhere else.

It then needs this rework before it counts as ours:

1. Set its scale, proportions and position.
2. Rebuild flat or low-poly areas and round the edges.
3. Replace its materials with ones from the kit. Its original textures almost never match.
4. Make its levels of detail and collision shape.
5. Record its address, author and licence in `model.json`, including anything used only in part.

If that is more work than making it from scratch, make it from scratch.

## What a model pull request must show

Copy this into the description, once for each model:

```md
- [ ] Renders from the front, back, left, right and above
- [ ] Screenshots at the game's closest view, on a phone and a desktop
- [ ] A picture beside the Reference Set
- [ ] High, medium and low side by side, each at the distance it is meant for
- [ ] No seams, stretching, blurred textures or clipping
- [ ] Triangles, texture sizes and file sizes, all within the limits
- [ ] Collision shape
- [ ] Source, author and licence of everything in it
- [ ] Checked on a real phone, or who will do so
```

`pnpm models:photograph <folder>` makes all of these pictures while `pnpm dev` is running, one sheet for each model. For the Avatar it is `pnpm avatar:photograph <folder>`, which also shows every animation on three body shapes.

The project owner approves the look on the pull request before it is merged.

### Trial: the pumpkin

The checklist was tried on the pumpkin first.

| What to show | Result |
|---|---|
| Renders from every side | [Its sheet](pumpkin.jpg) |
| Closest view, phone and desktop | On its sheet, and [in a Level](in-game.jpg) |
| Beside the Reference Set | [The set](reference-set.jpg) |
| Three levels of detail | On its sheet. The low one loses the tendril, which can't be seen from far away |
| No seams, stretching, blur or clipping | None seen in these pictures |
| Triangles | 10,820, 3,448 and 804, against limits of 12,000, 4,000 and 1,000 |
| Texture sizes | 1024, 512 and 256, which are the limits |
| File sizes | 953, 268 and 79 kB, against limits of 1,200, 350 and 100 kB |
| Collision shape | A sphere 1.2 m across, on its sheet |
| Source, author and licence | `model.py`, Claude Code for Noshwick, original |
| Real phone | Still to do, by the project owner |

## When a model can't meet the standard

**Make fewer models, not weaker ones.** In this order:

1. Change what it is. A round, solid object is easier to do well than a thin or furry one.
2. Use an approved model again. The same crate can appear in five Worlds.
3. Leave it out, and design the Level around what is good.
4. Move the World to a later release.

Never lower a limit, blur a camera or hide a model in the background to get it accepted. Raise a limit only in its own pull request, with measurements from a phone.
