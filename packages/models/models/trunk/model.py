"""An old brown travelling trunk with cream straps, brass locks and capped corners."""

from airport import seam, tag
from kit import metal, paint, plain
from shop import HERE, put, spot


def build(kit):
    hide, band, dark, brass = paint("#a8623c", 0.55, edges=0.7), plain("cream", 0.65, 50.0), plain("charcoal", 0.6), metal("sunshine", 0.35)
    put(kit, HERE, kit.box((1.5, 0.92, 0.79), 0.09, 4), hide, (0, 0.02, 0.425), tint=0.5)
    # The line where the lid opens, and a cap on every corner.
    seam(kit, spot((0, 0.02, 0.6)), (1.516, 0.936), 0.098, 0.03, dark)
    for x in (-1, 1):
        for y in (-0.42, 0.46):
            for z in (0.1, 0.75):
                put(kit, HERE, kit.box((0.2, 0.15, 0.16), 0.06, 3), paint("dark oak", 0.5, edges=0.6), (x * 0.675, y, z), tint=0.5)
        # Straps go all the way round, with a buckle at the front.
        put(kit, HERE, kit.box((0.12, 0.965, 0.835), 0.1, 4), band, (x * 0.4, 0.02, 0.4275), tint=0.6)
        put(kit, HERE, kit.box((0.17, 0.04, 0.13), 0.02, 2), brass, (x * 0.4, -0.465, 0.52), tint=0.6)
        put(kit, HERE, kit.box((0.08, 0.05, 0.06), 0.01, 1), band, (x * 0.4, -0.466, 0.52), tint=0.5)
    put(kit, HERE, kit.box((0.2, 0.04, 0.2), 0.03, 2), brass, (0, -0.442, 0.6), tint=0.6)
    put(kit, HERE, kit.rod(0.026, 0.05, 14, 0.008), dark, (0, -0.46, 0.575), (90, 0, 0), density=0.6)
    for x in (-1, 1):
        put(kit, HERE, kit.tube([(x * 0.75, -0.12, 0.5), (x * 0.785, -0.08, 0.45), (x * 0.785, 0.12, 0.45), (x * 0.75, 0.16, 0.5)], [0.028, 0.028], segments=10, along=12), dark, tint=0.5)
    # A picture of the sun over the sea, from somewhere warm.
    face = spot((0.02, 0.02, 0.838))
    put(kit, face, kit.rod(0.2, 0.014, 40, 0.004), paint("sky", 0.45), tint=0.6)
    put(kit, face, kit.rod(0.1, 0.024, 32, 0.004), paint("sunshine", 0.45), (0.03, 0.05, 0), tint=0.6)
    put(kit, face, kit.box((0.3, 0.07, 0.03), 0.01, 2), paint("cream", 0.45), (0, -0.085, 0), tint=0.6)
    tag(kit, spot((0.62, -0.455, 0.56), (0, 8, 0)), "sunshine")
