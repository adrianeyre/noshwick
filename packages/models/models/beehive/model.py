"""An old-fashioned straw beehive on a wooden stand, with three bees."""

import math
import random

from mathutils import Matrix

from kit import paint, plain, wood
from plants import straw


def build(kit):
    shuffle = random.Random(2)
    # Coils of straw rope, each a little narrower than the one beneath it.
    rows = 9
    if kit.detail == "low":
        # From far away the coils are only ridges.
        ridges = [(0.0, 1.12), (0.16, 1.06), *((0.4 * math.cos(i / 11 * 1.2) ** 0.62 + (0.07 if i % 2 else 0.035), 1.0 - 0.72 * (1 - i / 11)) for i in range(11, -1, -1)), (0.0, 0.27)]
        kit.add(kit.lathe(ridges, 32, sharp=180), straw(along=(0.35, 7.0, 7.0), fine_share=0, detail=0.6, bump=0.015), tint=0.5)
    for i in range(0 if kit.detail == "low" else rows):
        share = i / (rows - 1)
        radius = 0.4 * math.cos(share * 1.33) ** 0.62
        z = 0.31 + share * 0.71
        thick = 0.064
        twist = lambda angle, s, r=radius: 1 + 0.045 * math.cos(3 * angle + s * 2 * math.pi * 9)
        # A little more than a full turn, so that the ends are hidden inside each other.
        ring = [(radius * math.cos(a), radius * math.sin(a), 0) for a in [2 * math.pi * 1.03 * k / 12 for k in range(13)]]
        kit.add(kit.tube(ring, [thick, thick], segments=10, along=36, ridges=twist), straw(along=(0.35, 7.0, 7.0), fine_share=0, detail=0.6, bump=0.015), at=(0, 0, z), turn=(0, 0, 40 * i), tint=0.35 + 0.3 * (i % 2))
    # Straw inside, so that no gap shows between the coils.
    kit.add(kit.lathe([(0.0, 0.99), (0.23, 0.95), (0.355, 0.76), (0.415, 0.5), (0.42, 0.28), (0.0, 0.28)], 36), plain("#c8993a", 0.9), density=0.2)
    if kit.detail != "low":
        kit.add(kit.ball((0.36, 0.36, 0.17), 28), straw(along=(0.35, 7.0, 7.0), fine_share=0, detail=0.6, bump=0.015), at=(0, 0, 1.035), tint=0.55)
    kit.add(kit.ring(0.045, 0.026, 24, 8), straw(along=(0.35, 7.0, 7.0), fine_share=0, detail=0.6, bump=0.015), at=(0, 0, 1.13), turn=(90, 0, 0), tint=0.4)

    arch = [(0.12 * math.cos(math.pi * i / 10), 0.31 + 0.13 * math.sin(math.pi * i / 10)) for i in range(11)]
    kit.add(kit.plate([*arch, (-0.12, 0.25), (0.12, 0.25)], 0.1, 0.02), wood("oak"), at=(0, -0.44, 0))
    door = [(0.07 * math.cos(math.pi * i / 10), 0.29 + 0.09 * math.sin(math.pi * i / 10)) for i in range(11)]
    kit.add(kit.plate([*door, (-0.07, 0.262), (0.07, 0.262)], 0.02, 0.004, 1), plain("#2c201f", 0.9), at=(0, -0.488, 0))

    # The stand.
    kit.add(kit.rod(0.485, 0.07, 48, 0.02), wood("oak"), at=(0, 0, 0.225), grain=0)
    for i in range(3):
        angle = math.radians(90 + 120 * i)
        kit.add(kit.tube([(0.28 * math.cos(angle), 0.28 * math.sin(angle), 0.21), (0.37 * math.cos(angle), 0.37 * math.sin(angle), 0.0)], [0.05, 0.058], segments=14, along=3), wood("dark oak"), grain=2)

    if kit.detail == "low":
        return
    # Bees that have landed on the outside.
    for x, y, z, turn, tilt in ((0.24, -0.36, 0.7, 30, 60), (-0.2, -0.33, 0.86, -40, 42), (0.42, 0.16, 0.6, 110, 65)):
        base = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(turn), 4, "Z") @ Matrix.Rotation(math.radians(tilt), 4, "X")
        kit.add(kit.ball((0.075, 0.11, 0.07), 16), paint("sunshine", 0.5, edges=0), matrix=base @ Matrix.Translation((0, 0, 0.03)), density=2)
        kit.add(kit.ball((0.055, 0.045, 0.052), 12), paint("charcoal", 0.5, edges=0), matrix=base @ Matrix.Translation((0, -0.058, 0.035)), density=2)
        for dy, size in ((-0.012, 0.0378), (0.026, 0.0345)):
            kit.add(kit.lathe([(size, -0.007), (size + 0.002, 0), (size, 0.007)], 16), paint("charcoal", 0.5, edges=0), matrix=base @ Matrix.Translation((0, dy, 0.03)) @ Matrix.Rotation(math.pi / 2, 4, "X"), density=2)
        for side in (-1, 1):
            kit.add(kit.ball((0.075, 0.045, 0.009), 12), paint("#eaf4f4", 0.2, edges=0), matrix=base @ Matrix.Translation((side * 0.042, 0.012, 0.072)) @ Matrix.Rotation(side * -0.35, 4, "Y") @ Matrix.Rotation(side * 0.5, 4, "Z"), density=2)
