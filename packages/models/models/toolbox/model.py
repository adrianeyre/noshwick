"""A red metal toolbox with a yellow spirit level and a hammer strapped to its lid."""

import math

from mathutils import Matrix

from building_site import pole
from kit import metal, paint, plain, wood
from school import bolt
from shop import HERE, put, spot


def build(kit):
    red, dark, steel = paint("barn red", 0.28, edges=0.55), plain("charcoal", 0.5), metal("steel", 0.28)
    kit.add(kit.box((1.12, 0.56, 0.34), 0.035, 4), red, at=(0, 0, 0.2), tint=0.5)
    kit.add(kit.box((1.06, 0.5, 0.05), 0.012, 1), dark, at=(0, 0, 0.03), tint=0.4)
    kit.add(kit.box((1.15, 0.6, 0.045), 0.018, 2), paint("#a52d22", 0.32, edges=0.5), at=(0, 0, 0.385), tint=0.45)
    # A lid with sloping shoulders.
    lid = [(-0.29, 0.4), (0.29, 0.4), (0.29, 0.46), (0.17, 0.57), (-0.17, 0.57), (-0.29, 0.46)]
    kit.add(kit.plate(lid, 1.12, 0.03, 3), red, turn=(0, 0, 90), tint=0.58)
    for x in (-0.36, 0.36):
        kit.add(kit.box((0.12, 0.05, 0.2), 0.016, 2), steel, at=(x, -0.29, 0.4), tint=0.6)
        kit.add(kit.box((0.08, 0.05, 0.05), 0.016, 2), steel, at=(x, -0.31, 0.34), tint=0.7)
        kit.add(kit.box((0.13, 0.04, 0.1), 0.014, 2), steel, at=(x, 0.29, 0.4), tint=0.5)
    # A pressed panel with a name plate.
    kit.add(kit.box((0.44, 0.03, 0.17), 0.012, 2), paint("cream", 0.4), at=(0, -0.283, 0.21), tint=0.6)
    kit.add(kit.box((0.36, 0.03, 0.05), 0.01, 1), paint("sky", 0.4), at=(0, -0.29, 0.225), tint=0.5)
    # The handle over the top.
    for x in (-0.26, 0.26):
        kit.add(kit.box((0.06, 0.09, 0.07), 0.018, 2), steel, at=(x, 0.0, 0.59), tint=0.6)
    kit.add(kit.tube([(-0.26, 0, 0.6), (-0.255, 0, 0.7), (-0.18, 0, 0.75), (0.18, 0, 0.75), (0.255, 0, 0.7), (0.26, 0, 0.6)], [0.024, 0.024], segments=12, along=22), steel, tint=0.6)
    pole(kit, (-0.17, 0, 0.752), (0.17, 0, 0.752), 0.043, dark, (20, 12, 7))
    # A spirit level along the back edge.
    level = spot((-0.02, 0.14, 0.61), (0, 0, 2))
    put(kit, level, kit.box((0.96, 0.07, 0.13), 0.014, 2), paint("sunshine", 0.35, edges=0.5), tint=0.5)
    put(kit, level, kit.box((0.18, 0.076, 0.06), 0.02, 3), paint("cream", 0.3), (0, 0, 0.045), tint=0.7)
    put(kit, level, kit.rod(0.024, 0.13, 14, 0.008), paint("#b9d957", 0.12, edges=0), (0, 0, 0.062), (0, 90, 0), tint=0.7)
    # A hammer in front of the handle.
    hammer = spot((0.04, -0.13, 0.605), (0, 0, -3))
    put(kit, hammer, kit.tube([(-0.42, 0, 0), (-0.3, 0, 0), (-0.05, 0, 0), (0.24, 0, 0)], [0.036, 0.028, 0.022, 0.026], segments=12, along=10), wood("oak"), tint=0.6)
    put(kit, hammer, kit.rod(0.05, 0.2, 20, 0.014), steel, (0.27, -0.0, 0.02), (72, 0, 0), tint=0.5)
    for x in (-0.44, 0.2):
        strap = [(-0.24, 0.51), (-0.18, 0.62), (0.0, 0.655), (0.13, 0.69), (0.2, 0.67), (0.25, 0.5)]
        kit.add(kit.tube([(x, y, z) for y, z in strap], [0.02, 0.02], segments=6, along=16), dark, tint=0.5)
    bolt(kit, [Matrix.Translation((x, -0.282, z)) @ Matrix.Rotation(math.pi / 2, 4, "X") for x in (-0.51, 0.51) for z in (0.09, 0.31)], 0.022)
