"""A round stone fountain with three basins, falling water and a gold fish on its top."""

import math

from mathutils import Matrix

from city import bowl, dome, spread, stone, water
from kit import metal, paint, plain


def fall(kit, inner, outer, high, low, count, thick):
    """Streams that arc from one basin into the next."""
    parts = [kit.add(kit.tube([(inner, 0, high), (inner + (outer - inner) * 0.45, 0, high + 0.05), (inner + (outer - inner) * 0.8, 0, high - (high - low) * 0.4), (outer, 0, low)], [thick * 0.9, thick, thick * 1.25], segments=10, along=14), water("#a9ddee", "#f2fbfa"), tint=0.7)]
    parts.append(kit.add(kit.lathe([(0.0, 0.03), (thick * 1.4, 0.026), (thick * 2.6, 0.012), (thick * 3.4, 0.0)], 16), water("#d8f1f4", "#ffffff"), at=(outer, 0, low - 0.002), tint=0.8))
    spread(kit, parts, [Matrix.Rotation(2 * math.pi * (i + 0.5) / count, 4, "Z") for i in range(count)])


def build(kit):
    pale, warm = stone("#e2d6bf", 0.72), stone("#cdbfa6", 0.75)
    # A step and the wide lower basin.
    kit.add(kit.lathe([(0.0, 0.0), (2.06, 0.0), (2.09, 0.03), (2.09, 0.11), (2.06, 0.14), (0.0, 0.14)], 96, sharp=40), warm, tint=0.5)
    wall = [(0.0, 0.1), (1.84, 0.1), (1.84, 0.14), (1.86, 0.17), (1.86, 0.24), (1.8, 0.28), (1.78, 0.34), (1.78, 0.52), (1.82, 0.57), (1.9, 0.6), (1.93, 0.64), (1.93, 0.72), (1.9, 0.76), (1.62, 0.76), (1.59, 0.73), (1.57, 0.45), (0.0, 0.45)]
    kit.add(kit.lathe(wall, 96, sharp=45), pale, tint=0.6)
    if kit.detail != "low":
        panel = kit.add(kit.box((0.6, 0.05, 0.17), 0.02, 3), warm, matrix=Matrix.Translation((0, -1.775, 0.43)), tint=0.7)
        kit.repeat(panel, [Matrix.Rotation(2 * math.pi * i / 16, 4, "Z") for i in range(1, 16)])
    kit.add(kit.lathe([(0.0, 0.62), (1.62, 0.62)], 64), water(), tint=0.5, density=0.7)

    # The column and the two upper basins.
    kit.add(kit.lathe([(0.0, 0.4), (0.52, 0.4), (0.52, 0.72), (0.46, 0.78), (0.3, 0.86), (0.24, 1.0), (0.22, 1.18), (0.27, 1.28), (0.0, 1.28)], 48, sharp=50), pale, tint=0.5)
    steps = kit.pick(10, 5, 3)
    kit.add(kit.lathe([*bowl(0.24, 1.22, 1.06, 1.52, steps), (1.1, 1.54), (1.1, 1.6), (1.07, 1.62), (0.98, 1.62), (0.96, 1.6), (0.93, 1.52), (0.0, 1.5)], 72, sharp=50), pale, tint=0.6)
    kit.add(kit.lathe([(0.0, 1.57), (0.97, 1.57)], 48), water(), tint=0.6)
    kit.add(kit.lathe([(0.0, 1.5), (0.24, 1.5), (0.22, 1.66), (0.15, 1.74), (0.13, 1.92), (0.18, 2.0), (0.0, 2.0)], 40, sharp=50), warm, tint=0.5)
    kit.add(kit.lathe([*bowl(0.15, 1.96, 0.55, 2.14, steps), (0.57, 2.15), (0.57, 2.2), (0.54, 2.22), (0.49, 2.22), (0.47, 2.14), (0.0, 2.13)], 56, sharp=50), pale, tint=0.6)
    kit.add(kit.lathe([(0.0, 2.18), (0.48, 2.18)], 40), water(), tint=0.6)
    if kit.detail == "high":
        # Shells under the rim of the middle basin.
        rib = kit.add(kit.tube([(0.34, 0, 1.235), (0.75, 0, 1.31), (1.0, 0, 1.44), (1.07, 0, 1.53)], [0.03, 0.045, 0.045, 0.03], segments=10, along=10), pale, tint=0.7)
        kit.repeat(rib, [Matrix.Rotation(2 * math.pi * i / 24, 4, "Z") for i in range(1, 24)])

    fall(kit, 1.06, 1.36, 1.61, 0.63, 12, 0.035)
    fall(kit, 0.53, 0.75, 2.2, 1.58, 8, 0.026)

    # A gold fish stands on its nose in the top basin.
    gold = metal("sunshine", 0.28)
    kit.add(kit.lathe([(0.13, 2.13), (0.13, 2.24), (0.09, 2.28), (0.0, 2.28)], 28, sharp=50), warm, tint=0.6)
    body = [(0, -0.02, 2.33), (0, -0.05, 2.42), (0, 0.02, 2.56), (0, 0.07, 2.68), (0, 0.02, 2.78)]
    kit.add(kit.tube(body, [0.085, 0.13, 0.105, 0.06, 0.03], segments=24, along=24), gold, tint=0.6)
    kit.add(kit.ball((0.19, 0.17, 0.17), 24), gold, at=(0, -0.03, 2.33), tint=0.6)
    for way in (-1, 1):
        tail = [(0.0, 0.0), (way * 0.05, 0.05), (way * 0.17, 0.09), (way * 0.21, 0.16), (way * 0.1, 0.16), (0.0, 0.11)]
        kit.add(kit.plate(tail, 0.04, 0.014, 2), gold, at=(0, 0.02, 2.75), tint=0.7)
        fin = [(way * 0.08, -0.05), (way * 0.22, -0.01), (way * 0.23, 0.08), (way * 0.1, 0.06)]
        kit.add(kit.plate(fin, 0.03, 0.012, 2), gold, at=(0, -0.02, 2.44), tint=0.5)
        kit.add(kit.ball((0.035, 0.035, 0.035), 12), plain("charcoal", 0.3), at=(way * 0.075, -0.085, 2.35))
