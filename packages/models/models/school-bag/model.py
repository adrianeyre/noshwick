"""A round-topped rucksack with a flap, a front pocket, two buckles and a ruler sticking out."""

import math

from mathutils import Matrix

from kit import metal, paint, plain
from school import canvas


def spots(start, end, count):
    """Places so close together that what is melted from them has no bumps."""
    return [start + (end - start) * i / (count - 1) for i in range(count)]


def build(kit):
    red, dark, strap = canvas("barn red"), canvas("#a3281e"), plain("cream", 0.7, 50.0)
    # A full, soft body that leans back a little.
    main = [((x, y, z), (0.34, 0.36, 0.3)) for x in spots(-0.27, 0.27, 6) for y in (-0.03, 0.05) for z in spots(0.2, 0.74, 7)]
    main += [((x, 0.02, 0.84), (0.34, 0.38, 0.3)) for x in spots(-0.2, 0.2, 5)]
    kit.add(kit.blob(main, 0.022, 5, kit.pick(3600, 1100, 270)), red, tint=0.5)
    kit.add(kit.box((0.74, 0.44, 0.1), 0.045, 3), dark, at=(0, 0.01, 0.06), tint=0.4)
    # The flap over the top and its piping.
    slope = [(-0.235, 0.6), (-0.235, 0.68), (-0.225, 0.76), (-0.2, 0.84), (-0.15, 0.91), (-0.08, 0.955), (0.0, 0.97), (0.08, 0.965)]
    flap = [((x, y, z), (0.2, 0.1, 0.1)) for x in spots(-0.24, 0.24, 9) for y, z in slope]
    kit.add(kit.blob(flap, 0.016, 5, kit.pick(1800, 600, 130)), dark, tint=0.6)
    # The pocket.
    pocket = [((x, -0.23, z), (0.2, 0.2, 0.18)) for x in spots(-0.17, 0.17, 6) for z in spots(0.17, 0.36, 4)]
    kit.add(kit.blob(pocket, 0.016, 4, kit.pick(1000, 340, 110)), red, tint=0.7)
    kit.add(kit.box((0.4, 0.05, 0.05), 0.02, 3), strap, at=(0, -0.325, 0.44), tint=0.6)
    for x in (-0.2, 0.2):
        kit.add(kit.box((0.075, 0.022, 0.42), 0.009, 2), strap, at=(x, -0.297, 0.62), turn=(4, 0, 0), tint=0.5)
        kit.add(kit.box((0.12, 0.03, 0.09), 0.012, 2), metal("sunshine", 0.3), at=(x, -0.318, 0.53), turn=(4, 0, 0), tint=0.6)
        kit.add(kit.box((0.06, 0.036, 0.04), 0.008, 1), plain("charcoal", 0.6), at=(x, -0.322, 0.53), turn=(4, 0, 0), density=0.6)
        # Shoulder straps behind, and side pockets.
        kit.add(kit.tube([(x * 0.7, 0.2, 0.9), (x * 1.0, 0.34, 0.76), (x * 1.15, 0.345, 0.5), (x * 1.2, 0.25, 0.2)], [0.04, 0.035], segments=12, along=14), dark, scale=(1.0, 1.0, 1.0), tint=0.5)
        side = x / abs(x)
        kit.add(kit.blob([((side * 0.4, 0.01, z), (0.13, 0.26, 0.2)) for z in spots(0.17, 0.35, 4)], 0.016, 4, kit.pick(600, 220, 80)), dark, tint=0.6)
    kit.add(kit.tube([(-0.1, 0.08, 0.97), (-0.08, 0.08, 1.07), (0.08, 0.08, 1.07), (0.1, 0.08, 0.97)], [0.024, 0.024], segments=12, along=14), strap, tint=0.5)
    # A ruler and a pencil stand in the side pockets.
    kit.add(kit.box((0.085, 0.022, 0.66), 0.006, 1), paint("sunshine", 0.4), at=(0.41, 0.0, 0.62), turn=(0, 4, 0), tint=0.6)
    if kit.detail != "low":
        for i in range(9):
            kit.add(kit.box((0.05 if i % 2 else 0.032, 0.024, 0.008), 0.002, 1), plain("charcoal", 0.7), matrix=Matrix.Translation((0.41, 0.0, 0.62)) @ Matrix.Rotation(math.radians(4), 4, "Y") @ Matrix.Translation((-0.016, -0.001, -0.06 + i * 0.045)), density=0.5)
    kit.add(kit.tube([(-0.41, 0.0, 0.3), (-0.43, 0.0, 0.8)], [0.03, 0.03], segments=6, along=2), paint("leaf", 0.4), tint=0.6)
    kit.add(kit.lathe([(0.031, 0.0), (0.012, 0.06), (0.0, 0.085)], 12, sharp=60), plain("straw", 0.7), at=(-0.43, 0, 0.8), turn=(0, -2, 0))
