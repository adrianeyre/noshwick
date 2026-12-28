"""A tall open fridge, full of bottles and cartons, with a picture of a cold drink above."""

import math

from kit import metal, paint, plain
from shop import HERE, bottle, put, shelve, spot


def build(kit):
    shell, trim, inside = paint("barn red", 0.3, edges=0.4), paint("cream", 0.35, edges=0.4), plain("#dcebea", 0.45)
    steel, dark = metal("steel", 0.3, 0.8), plain("charcoal", 0.55)
    # The cabinet: its back, sides, top and a deep foot with a grille.
    kit.add(kit.box((1.46, 0.12, 2.5), 0.03, 3), shell, at=(0, 0.53, 1.25), tint=0.45)
    for x in (-0.695, 0.695):
        kit.add(kit.box((0.1, 1.1, 2.5), 0.035, 3), shell, at=(x, 0.03, 1.25), tint=0.5)
        kit.add(kit.box((0.02, 0.7, 1.5), 0.01, 2), trim, at=(math.copysign(0.745, x), 0.03, 1.35), tint=0.6)
        for i in range(3):
            kit.add(kit.ball((0.02, 0.2, 0.2), 20), paint("sky", 0.3), at=(math.copysign(0.754, x), 0.03 + 0.16 * (i - 1), 1.1 + 0.3 * i), tint=0.6)
    kit.add(kit.box((1.44, 1.08, 0.34), 0.04, 3), shell, at=(0, 0.02, 0.17), tint=0.5)
    kit.add(kit.box((1.12, 0.03, 0.18), 0.02, 2), dark, at=(0, -0.52, 0.17), tint=0.4)
    for i in range(kit.pick(5, 4, 3)):
        kit.add(kit.box((1.04, 0.03, 0.016), 0.006, 1), steel, at=(0, -0.535, 0.105 + 0.13 * i / (kit.pick(5, 4, 3) - 1)), tint=0.6, density=0.7)
    kit.add(kit.box((1.3, 0.03, 1.74), 0.006, 1), inside, at=(0, 0.46, 1.21), tint=0.6, density=0.5)
    for x in (-0.635, 0.635):
        kit.add(kit.box((0.03, 0.94, 1.74), 0.006, 1), inside, at=(x, -0.01, 1.21), tint=0.55, density=0.5)
    # The sign above the shelves, which leans forward so that it can be read from above.
    kit.add(kit.box((1.5, 1.16, 0.12), 0.04, 3), shell, at=(0, 0.01, 2.53), tint=0.55)
    kit.add(kit.box((1.46, 0.16, 0.46), 0.045, 3), shell, at=(0, -0.48, 2.3), tint=0.5)
    kit.add(kit.box((1.3, 0.03, 0.34), 0.02, 2), trim, at=(0, -0.567, 2.3), tint=0.6)
    bottle(kit, spot((-0.24, -0.565, 2.27), (0, 78, 0)), 0.075, 0.5, "pumpkin", fine=22, detailed=False)
    for x, z, size in ((-0.44, 2.22, 0.055), (0.42, 2.38, 0.07), (0.5, 2.24, 0.05), (-0.52, 2.38, 0.045)):
        kit.add(kit.ball((size, 0.03, size), 16), paint("sky", 0.25), at=(x, -0.585, z), tint=0.65)
    # Four shelves, each with a lip and prices.
    rows = []
    for level, kinds in enumerate(((2, 8, 11, 2), (5, 5, 11, 8), (8, 2, 2, 5), (11, 5, 8, 2))):
        z = 0.36 + 0.435 * level
        kit.add(kit.box((1.26, 0.94, 0.03), 0.01, 1), steel, at=(0, -0.01, z - 0.015), tint=0.6, density=0.5)
        kit.add(kit.box((1.28, 0.022, 0.06), 0.007, 1), trim, at=(0, -0.49, z + 0.002), tint=0.6)
        for i in range(kit.pick(4, 4, 0)):
            kit.add(kit.box((0.13, 0.012, 0.042), 0.004, 1), plain("sunshine" if (i + level) % 2 else "barn red", 0.5), at=(-0.45 + 0.3 * i, -0.503, z + 0.002), tint=0.6)
        rows.append((spot((0, -0.47, z)), kinds))
    shelve(kit, rows, 1.22, copies=3, step=0.2)
    # A machine for the cold air on top, at the back.
    kit.add(kit.box((0.9, 0.5, 0.05), 0.02, 2), dark, at=(0, 0.24, 2.6), tint=0.45)
