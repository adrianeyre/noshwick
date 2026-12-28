"""A yellow skip piled with planks, bricks, an old tyre and a broken chair."""

import math
import random

from mathutils import Matrix

from kit import paint, plain, rubber, wood


def build(kit):
    yellow = paint("sunshine", 0.42, edges=0.8)
    dark = paint("#d99a24", 0.45, edges=0.6)
    # Side walls as seen from the side: long at the top, short at the bottom.
    wall = [(-0.86, 0.08), (0.86, 0.08), (1.36, 0.62), (1.36, 1.06), (-1.36, 1.06), (-1.36, 0.62)]
    for x in (-1, 1):
        kit.add(kit.plate(wall, 0.05, 0.016, 2), yellow, at=(x * 0.76, 0, 0), turn=(0, 0, 90), tint=0.5)
        # Ribs and a rail round the top.
        for y in (-0.72, 0.0, 0.72):
            low = 0.1
            kit.add(kit.box((0.07, 0.09, 1.04 - low), 0.02, 2), dark, at=(x * 0.8, y, (1.04 + low) / 2), tint=0.6)
        kit.add(kit.box((0.11, 2.8, 0.1), 0.03, 3), yellow, at=(x * 0.77, 0, 1.08), tint=0.65)
        # Lugs for the lorry's chains.
        for y in (-0.36, 0.36):
            kit.add(kit.rod(0.065, 0.1, 20, 0.014), plain("charcoal", 0.5), at=(x * 0.82, y, 0.72), turn=(0, 90, 0), tint=0.6)
    for y in (-1, 1):
        slope = math.degrees(math.atan2(0.5, 0.54))
        kit.add(kit.box((1.5, 0.05, 0.75), 0.014, 2), yellow, at=(0, y * 1.11, 0.35), turn=(y * -slope, 0, 0), tint=0.45)
        kit.add(kit.box((1.5, 0.05, 0.46), 0.014, 2), yellow, at=(0, y * 1.345, 0.84), tint=0.5)
        kit.add(kit.box((1.6, 0.09, 0.094), 0.03, 3), yellow, at=(0, y * 1.35, 1.08), tint=0.65)
        # Red and white warning stripes.
        for i in range(6):
            leaning = [(-0.09, -0.07), (0.05, -0.07), (0.09, 0.07), (-0.05, 0.07)]
            kit.add(kit.plate(leaning, 0.016, 0.004, 1), paint("barn red" if i % 2 == 0 else "cream", 0.4), at=(-0.35 + i * 0.14, y * 1.375, 0.84), tint=0.6)
    kit.add(kit.box((1.5, 1.75, 0.06), 0.02, 2), dark, at=(0, 0, 0.08), tint=0.4)
    for x in (-0.5, 0.5):
        kit.add(kit.box((0.14, 1.6, 0.06), 0.02, 2), plain("charcoal", 0.6), at=(x, 0, 0.03), density=0.5)

    # The rubbish: a mound of rubble, then things that lie on it.
    shuffle = random.Random(5)
    mound = kit.blob([((x * 0.36, y * 0.42, 0.72 + 0.1 * math.cos(x) * math.cos(y * 0.8)), (0.7, 0.8, 0.62)) for x in (-1, 0, 1) for y in (-2, -1, 0, 1, 2)], 0.05, 3, kit.pick(1500, 500, 160))
    kit.add(mound, plain("#a98f72", 0.95, 9.0, 0.02), tint=0.4)
    for i in range(kit.pick(34, 26, 12)):
        x, y = shuffle.uniform(-0.58, 0.58), shuffle.uniform(-1.12, 1.12)
        colour = shuffle.choice(["#c4644a", "#b5573f", "#d8c9b0"])
        kit.add(kit.box((0.22, 0.11, 0.08), 0.014, 2), plain(colour, 0.85, 20.0, 0.004), at=(x, y, 1.03 + shuffle.uniform(-0.02, 0.05) - 0.06 * abs(y)), turn=(shuffle.uniform(-24, 24), shuffle.uniform(-24, 24), shuffle.uniform(0, 180)), density=0.8)
    for spot, turn, long, colour in (((-0.3, 0.1, 1.17), (0, 5, 78), 1.9, "oak"), ((-0.12, 0.22, 1.21), (0, -4, 96), 1.7, "dark oak"), ((0.1, -0.35, 1.2), (0, 7, 62), 1.35, "sky")):
        kit.add(kit.box((long, 0.17, 0.045), 0.012, 2), wood(colour, painted=colour == "sky"), at=spot, turn=turn, tint=0.5)
    # The tyre leans on the pile.
    ring = Matrix.Translation((0.36, 0.62, 1.2)) @ Matrix.Rotation(math.radians(24), 4, "Y") @ Matrix.Rotation(math.radians(-14), 4, "X")
    kit.add(kit.lathe([(0.17, -0.06), (0.2, -0.085), (0.28, -0.08), (0.31, -0.04), (0.31, 0.04), (0.28, 0.08), (0.2, 0.085), (0.17, 0.06), (0.17, -0.06)], 40, sharp=50), rubber(), matrix=ring, tint=0.5)
    # A chair with its legs in the air.
    chair = Matrix.Translation((0.22, -0.78, 1.18)) @ Matrix.Rotation(math.radians(24), 4, "Z") @ Matrix.Rotation(math.radians(158), 4, "X")
    red = wood("barn red", painted=True)
    kit.add(kit.box((0.36, 0.36, 0.05), 0.016, 2), red, matrix=chair, tint=0.5)
    for x, y in ((-0.14, -0.14), (0.14, -0.14), (-0.14, 0.14)):
        kit.add(kit.box((0.045, 0.045, 0.26), 0.012, 2), red, matrix=chair @ Matrix.Translation((x, y, -0.14)), tint=0.6)
