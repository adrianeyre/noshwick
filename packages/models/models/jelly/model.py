"""A wobbly raspberry jelly from a fluted mould, on a plate, with cream and a strawberry on top."""

import math

from kit import paint, plain
from kitchen import ceramic


def build(kit):
    plate = [(0.28, 0.0), (0.49, 0.068), (0.32, 0.05)] if kit.detail == "low" else [(0.0, 0.02), (0.27, 0.02), (0.28, 0.0), (0.31, 0.0), (0.32, 0.02), (0.47, 0.055), (0.49, 0.068), (0.48, 0.08), (0.32, 0.05), (0.0, 0.045)]
    kit.add(kit.lathe(plate, 60, sharp=45), ceramic(), tint=0.6)
    count = kit.pick(120, 60, 20)

    def tier(rings, flutes, look, tint):
        """A ring of flutes that lean inwards. Each of rings is its radius, height and how deep its flutes are."""
        vertices, faces = [], []
        for r, z, deep in rings:
            for i in range(count):
                a = 2 * math.pi * i / count
                share = 1 - deep * (1 - abs(math.cos(a * flutes / 2)) ** 0.7)
                vertices.append((r * share * math.cos(a), r * share * math.sin(a), z))
        vertices.append((0, 0, rings[-1][1]))
        for ring in range(len(rings) - 1):
            for i in range(count):
                j = (i + 1) % count
                faces.append((ring * count + i, ring * count + j, (ring + 1) * count + j, (ring + 1) * count + i))
        last = (len(rings) - 1) * count
        faces += [(last + i, last + (i + 1) % count, len(vertices) - 1) for i in range(count)]
        kit.add(kit.triangulated(kit.mesh(vertices, faces)), look, tint=tint)

    red = paint("#d8304a", 0.07, edges=0)
    tier([(0.4, 0.045, 0.1), (0.395, 0.12, 0.12), (0.36, 0.27, 0.13), (0.335, 0.33, 0.1), (0.29, 0.36, 0.04)], kit.pick(12, 12, 8), red, 0.5)
    tier([(0.285, 0.34, 0.08), (0.275, 0.42, 0.12), (0.245, 0.51, 0.12), (0.21, 0.55, 0.06), (0.12, 0.565, 0.0)], kit.pick(12, 12, 8), red, 0.62)
    # A ring of cream, and a strawberry.
    cream = plain("cream", 0.5, 12.0, 0.002)
    dollops = kit.pick(9, 9, 5)
    for i in range(dollops):
        a = 2 * math.pi * i / dollops
        kit.add(kit.lathe([(0.0, 0.0), (0.05, 0.0), (0.056, 0.02), (0.035, 0.05), (0.0, 0.075)], 16, sharp=70), cream, at=(0.12 * math.cos(a), 0.12 * math.sin(a), 0.56), tint=0.7, density=0.6)
        if kit.detail == "low":
            continue
        kit.add(kit.lathe([(0.0, 0.0), (0.045, 0.0), (0.05, 0.018), (0.03, 0.045), (0.0, 0.065)], 16, sharp=70), cream, at=(0.41 * math.cos(a + 0.3), 0.41 * math.sin(a + 0.3), 0.066), tint=0.7, density=0.6)
    berry = [(0.0, 0.0), (0.085, 0.1), (0.0, 0.17)] if kit.detail == "low" else [(0.0, 0.0), (0.05, 0.02), (0.085, 0.09), (0.085, 0.13), (0.05, 0.165), (0.0, 0.17)]
    kit.add(kit.lathe(berry, 26, sharp=180), paint("#e02a2a", 0.2, edges=0), at=(0, 0, 0.6), tint=0.5)
    count = kit.pick(6, 6, 3)
    for i in range(count):
        a = 2 * math.pi * i / count
        kit.add(kit.ball((0.075, 0.03, 0.014), 10), plain("leaf", 0.6), at=(0.045 * math.cos(a), 0.045 * math.sin(a), 0.772), turn=(0, 10, math.degrees(a)), density=0.6)
