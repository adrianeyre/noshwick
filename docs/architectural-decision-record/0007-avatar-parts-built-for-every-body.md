# The Avatar is built from scripts, one version of every part for each body shape

An Avatar is a body, a hairstyle and an Outfit, and every Outfit must fit every body shape without clipping. Fitting ten Outfits by hand to five shapes is the work that would sink v1, and would have to be repeated whenever the body changed.

So each part is a script that is run once for every body shape, face and expression, and measures the body it is given: a robe's waist, say, is wherever that body's waist is, plus a gap. All the runs must make the same points, so their differences are stored as morph targets in one file. The body starts from MakeHuman's CC0 mesh, skeleton and shapes, reshaped by a script to the style guide's toy-like proportions.

We rejected:

- **Exporting characters from MakeHuman or a similar tool.** They are realistic, and each new clothing item has to be fitted in the tool by hand.
- **Moving Outfits with the body's own morph targets at run time.** Stiff parts, such as a helmet or a breastplate, would bend, and loose ones would cling.
- **Animation clips made in Blender.** The animations are functions in TypeScript that give directions for limbs, so they fit any body shape, blend from any moment to any other and need no download. The cost is that an animator can't edit them in Blender.
- **Cloth simulation.** A few chains of bones swing the robe, sleeves and hat, which costs little on a phone. The cost is that cloth keeps clear of the legs only roughly.

## Consequences

- Facial hair, glasses and hearing aids are parts too, and are measured from the face in the same way. They follow its expressions only where they lie on the part of it that moves.
- Hair is made twice, as it is and pressed flat, instead of once for each hat. A new hat has to cover the flat shape, and then works with every hairstyle.
- A new Outfit is one script, and fits every shape when it is built. It must still be looked at in every animation, because a fit at rest doesn't prove a fit in motion.
- Changing the body means building every Outfit again.
- Colours are applied at run time to named zones, so one file gives an Outfit all its colours.
- Size limits are for a whole Avatar, not for each file, so an Outfit that hides more of the body can have more detail itself. What the Avatar holds has limits of its own on top, because the largest Outfits leave no room.
- What the Avatar holds is a part too. The hand is the same in every body shape, so it is one rigid shape on the hand's bone. The arm that holds it is posed by a function of its own, which keeps it out of the face.
