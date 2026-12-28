"""A pallet of new bricks held by blue straps, with a sheet of card on top."""

from building_site import bricks
from kit import metal, plain, wood
from shop import card, spot


def build(kit):
    oak = wood("oak")
    for y in (-0.6, 0, 0.6):
        for x in (-0.66, 0, 0.66):
            kit.add(kit.box((0.18, 0.14, 0.1), 0.014, 1), oak, at=(x, y, 0.085), tint=0.4)
        kit.add(kit.box((1.58, 0.14, 0.035), 0.01, 1), oak, at=(0, y, 0.018), tint=0.5)
    for i in range(7):
        kit.add(kit.box((0.18, 1.38, 0.04), 0.012, 1, 0.002), oak, at=(-0.7 + i * 0.2333, 0, 0.155), tint=0.35 + 0.08 * (i * 3 % 5))
    # Five layers. Only the outside of the stack can be seen, so only that is made of bricks.
    long, deep, high = 0.49, 0.235, 0.2
    kit.add(kit.box((1.3, 1.1, 1.0), 0.01, 1), plain("#8d4634", 0.95), at=(0, 0, 0.68), density=0.2)
    places = []
    for layer in range(5):
        z = 0.18 + high / 2 + layer * (high + 0.006)
        if layer % 2 == 0:
            places += [spot((x, y, z), (0, 0, (x * 3 + layer) % 1.6 - 0.8)) for x in (-0.497, 0, 0.497) for y in (-0.525, 0.525)]
            places += [spot((side * 0.497, y, z)) for side in (-1, 1) for y in (-0.285, -0.045, 0.195)]
        else:
            places += [spot((-0.627 + i * 0.2508, y, z), (0, 0, 90)) for i in range(6) for y in (-0.398, 0.398)]
            places += [spot((side * 0.627, 0, z), (0, 0, 90)) for side in (-1, 1)]
    top = 0.18 + 5 * (high + 0.006)
    bricks(kit, places, (long, deep, high), ("#c4644a", "#b9573f", "#cf7355"), holes=False)
    kit.add(kit.box((1.46, 1.26, 0.03), 0.01, 1), card(), at=(0, 0, top + 0.014), tint=0.5)
    blue, steel = plain("sky", 0.5), metal("steel", 0.3)
    for x in (-0.36, 0.36):
        for y in (-0.652, 0.652):
            kit.add(kit.box((0.075, 0.014, 1.08), 0.004, 1), blue, at=(x, y, 0.72), density=0.7)
        kit.add(kit.box((0.075, 1.318, 0.014), 0.004, 1), blue, at=(x, 0, top + 0.036), density=0.7)
        kit.add(kit.box((0.11, 0.035, 0.09), 0.012, 2), steel, at=(x, -0.665, 0.98), tint=0.6)
    # A few loose ones on top.
    bricks(kit, [spot((-0.1, 0.12, top + 0.14), (0, 0, 24)), spot((0.12, -0.24, top + 0.14), (0, 0, -8))], (long, deep, 0.2), away=1)
