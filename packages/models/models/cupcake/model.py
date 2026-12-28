"""A cupcake in a pleated case, with a swirl of pink icing, sprinkles and a cherry."""

import math

from kit import paint, plain
from kitchen import crumb


def build(kit):
    # The case: pleats that open out towards the top.
    count = kit.pick(96, 48, 24)
    rings = [(0.25, 0.0), (0.265, 0.02), (0.36, 0.36), (0.365, 0.375), (0.335, 0.36), (0.3, 0.3)]
    vertices, faces = [(0, 0, 0)], []
    for level, (r, z) in enumerate(rings):
        for i in range(count):
            a = 2 * math.pi * i / count
            fold = 1 + (0.035 if level in (1, 2, 3) else 0.01) * (1 if i % 4 < 2 else -1)
            vertices.append((r * fold * math.cos(a), r * fold * math.sin(a), z))
    for i in range(count):
        j = (i + 1) % count
        faces.append((0, 1 + j, 1 + i))
        for level in range(len(rings) - 1):
            a, b = 1 + level * count, 1 + (level + 1) * count
            faces.append((a + i, a + j, b + j, b + i))
    kit.add(kit.triangulated(kit.mesh(vertices, faces)), plain("sky", 0.6), tint=0.55)
    kit.add(kit.lathe([(0.33, 0.33), (0.375, 0.39), (0.36, 0.43), (0.25, 0.46), (0.0, 0.46)], 44, sharp=70), crumb("#eebf72", "#c58440"), mask=0.5, tint=0.6)
    # The icing is one thick rope that winds inwards as it climbs.
    turns, points, radii = 3.1, [], []
    steps = 40
    for i in range(steps + 1):
        t = i / steps
        a = 2 * math.pi * turns * t
        r = 0.262 * (1 - t) ** 0.85
        points.append((r * math.cos(a), r * math.sin(a), 0.455 + 0.29 * t))
        # It starts as a point, as it does when it leaves the bag.
        radii.append(0.108 * (1 - 0.5 * t) * min(1, 0.12 + 11 * t))
    pink = plain("blossom", 0.42, 10.0, 0.002)
    kit.add(kit.lathe([(0.0, 0.7), (0.1, 0.66), (0.29, 0.5), (0.31, 0.43), (0.0, 0.43)], 32, sharp=180), pink, tint=0.4, density=0.4)
    kit.add(kit.tube(points, radii, segments=kit.pick(18, 14, 16), along=kit.pick(110, 76, 80), ridges=lambda angle, share: 1 + 0.07 * math.cos(angle * 5)), pink, tint=0.55)
    kit.add(kit.ball((0.17, 0.17, 0.16), 28), paint("barn red", 0.12, edges=0), at=(0, 0, 0.8), tint=0.6)
    if kit.detail != "low":
        kit.add(kit.tube([(0, 0, 0.865), (0.03, 0, 0.9), (0.08, 0.01, 0.905)], [0.011, 0.013], segments=7, along=8), plain("deep leaf", 0.6), density=0.6)
        for i in range(kit.pick(34, 18, 0)):
            t = 0.04 + 0.78 * ((i * 0.618) % 1)
            a = i * 2.4
            r = 0.262 * (1 - t) ** 0.85 + 0.09 * (1 - 0.5 * t)
            look = paint(("sunshine", "cream", "sky", "leaf")[i % 4], 0.3)
            kit.add(kit.rod(0.012, 0.055, 8, 0.005), look, at=(r * math.cos(a), r * math.sin(a), 0.5 + 0.29 * t), turn=(50 + 40 * (i % 3), 20 * (i % 5), math.degrees(a)), density=0.6)
