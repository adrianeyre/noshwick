"""A blue enamel mug with a cream inside, a thick handle, spots, and tea with a biscuit in it."""

import math

from mathutils import Matrix

from kit import paint, plain
from kitchen import ceramic, crumb


def build(kit):
    blue, cream = ceramic("sky"), ceramic()
    x = -0.13
    outside = [(0.0, 0.02), (0.26, 0.02), (0.29, 0.0), (0.32, 0.02), (0.355, 0.1), (0.37, 0.3), (0.37, 0.7)]
    kit.add(kit.lathe(outside, 56, sharp=50), blue, at=(x, 0, 0), tint=0.5)
    kit.add(kit.lathe([(0.37, 0.7), (0.382, 0.735), (0.375, 0.765), (0.352, 0.77), (0.33, 0.745), (0.325, 0.6), (0.32, 0.55)], 56, sharp=80), cream, at=(x, 0, 0), tint=0.7)
    kit.add(kit.lathe([(0.0, 0.615), (0.326, 0.615)], 40), paint("#a8622c", 0.12, edges=0), at=(x, 0, 0), tint=0.5, density=0.8)
    curve = [(0.34, 0.62), (0.44, 0.665), (0.565, 0.6), (0.6, 0.42), (0.53, 0.25), (0.41, 0.19), (0.34, 0.21)]
    kit.add(kit.tube([(px + x + 0.03, 0, pz) for px, pz in curve], [0.05, 0.055, 0.05, 0.045], segments=18, along=30), blue, tint=0.55)
    # Cream spots, set into the side.
    for row, (z, turn) in enumerate(((0.2, 0), (0.4, 18), (0.58, 0))):
        spots = kit.pick(10, 8, 5)
        for i in range(spots):
            a = math.radians(turn + 360 / spots * i)
            if kit.detail == "low" and row == 1:
                continue
            kit.add(kit.lathe([(0.0, 0.01), (0.036, 0.01), (0.042, 0.004), (0.042, -0.01)], 16, sharp=60), cream, at=(x + 0.366 * math.cos(a), 0.366 * math.sin(a), z), turn=(0, 90, math.degrees(a)), tint=0.7, density=0.7)
    # A round biscuit leans on the rim.
    lean = Matrix.Translation((x - 0.12, 0.05, 0.72)) @ Matrix.Rotation(math.radians(18), 4, "X") @ Matrix.Rotation(math.radians(62), 4, "Y")
    kit.add(kit.rod(0.17, 0.05, 32, 0.02), crumb("#e0ad62", "#b9783a"), matrix=lean, mask=0.6, tint=0.6)
    if kit.detail != "low":
        for i in range(12):
            a, r, side = 2.4 * i, 0.045 + 0.0085 * i, 1 if i % 2 else -1
            kit.add(kit.ball((0.034, 0.034, 0.022), 8), plain("dark oak", 0.5), matrix=lean @ Matrix.Translation((r * math.cos(a), r * math.sin(a), side * 0.025)), density=0.5)
