"""A deep green table tennis table with white lines, a net, two bats and a ball."""

import math

from mathutils import Matrix

from city import stone
from kit import metal, paint, plain, rubber, wood
from school import bar


def build(kit):
    green, line, steel = paint("#2f7a55", 0.45, edges=0.15), paint("cream", 0.5, edges=0), paint("charcoal", 0.4, edges=0.6)
    top = 0.86
    for side in (-1, 1):
        kit.add(kit.box((1.62, 1.44, 0.06), 0.02, 3), green, at=(0, side * 0.725, top), tint=0.5)
        kit.add(kit.box((1.5, 1.3, 0.08), 0.02, 2), steel, at=(0, side * 0.725, top - 0.06), tint=0.4, density=0.4)
        kit.add(kit.box((1.6, 0.045, 0.006), 0.002, 1), line, at=(0, side * 1.41, top + 0.031), tint=0.7)
        kit.add(kit.box((0.03, 1.36, 0.005), 0.0015, 1), line, at=(0, side * 0.71, top + 0.031), tint=0.7)
        for x in (-0.777, 0.777):
            kit.add(kit.box((0.045, 1.4, 0.0055), 0.0015, 1), line, at=(x, side * 0.722, top + 0.031), tint=0.7)
            # Legs with a brace, on wheels.
            s = math.copysign(1, x)
            bar(kit, [(s * 0.6, side * 1.06, 0.1), (s * 0.6, side * 0.98, top - 0.05)], 0.038, steel)
            bar(kit, [(s * 0.6, side * 1.02, 0.42), (s * 0.6, side * 0.5, top - 0.08)], 0.024, steel)
            kit.add(kit.rod(0.075, 0.055, 26, 0.016), rubber(), at=(s * 0.6, side * 1.06, 0.075), turn=(0, 90, 0), tint=0.5, density=0.7)
            kit.add(kit.rod(0.035, 0.07, 16, 0.008), paint("pumpkin", 0.35), at=(s * 0.6, side * 1.06, 0.075), turn=(0, 90, 0), tint=0.6, density=0.7)
        bar(kit, [(-0.6, side * 1.03, 0.36), (0.6, side * 1.03, 0.36)], 0.026, steel)
    # The net: a tape along the top, posts at both ends and fine cords.
    kit.add(kit.box((1.68, 0.03, 0.045), 0.013, 2), line, at=(0, 0, top + 0.235), tint=0.7)
    kit.add(kit.box((1.68, 0.02, 0.02), 0.006, 1), line, at=(0, 0, top + 0.045), tint=0.6)
    for x in (-0.84, 0.84):
        kit.add(kit.rod(0.024, 0.28, 16, 0.008), metal("steel", 0.3), at=(x, 0, top + 0.12), tint=0.6)
        kit.add(kit.box((0.1, 0.09, 0.11), 0.02, 2), metal("steel", 0.3), at=(x * 0.985, 0, top - 0.02), tint=0.5)
    cords = kit.pick(34, 20, 10)
    for i in range(1, cords):
        kit.add(kit.box((kit.pick(0.008, 0.013, 0.022), 0.008, 0.19), 0.002, 1), plain("#dfe6dc", 0.8), at=(-0.82 + 1.64 * i / cords, 0, top + 0.135), tint=0.5, density=0.4)
    for i in range(1, kit.pick(5, 3, 2)):
        kit.add(kit.box((1.66, 0.007, kit.pick(0.008, 0.013, 0.022)), 0.002, 1), plain("#dfe6dc", 0.8), at=(0, 0, top + 0.05 + 0.18 * i / kit.pick(5, 3, 2)), tint=0.5, density=0.4)
    # Two bats and a ball, a little larger than life.
    for x, y, turn, colour in ((-0.36, -0.92, 35, "barn red"), (0.38, 0.8, 200, "sky")):
        base = Matrix.Translation((x, y, top + 0.052)) @ Matrix.Rotation(math.radians(turn), 4, "Z")
        for z, look in ((-0.012, plain("charcoal", 0.7)), (0.012, plain(colour, 0.7))):
            kit.add(kit.lathe([(0.0, 0.01), (0.15, 0.01), (0.158, 0.0), (0.15, -0.01), (0.0, -0.01)], 36, sharp=60), look, matrix=base @ Matrix.Translation((0, 0, z)) @ Matrix.Diagonal((1, 1.1, 1, 1)), tint=0.6)
        kit.add(kit.box((0.055, 0.22, 0.036), 0.015, 3), wood("straw"), matrix=base @ Matrix.Translation((0, -0.24, 0)), tint=0.5)
    kit.add(kit.ball((0.085,) * 3, 24), paint("cream", 0.3, edges=0), at=(0.05, -0.5, top + 0.072), tint=0.8)
