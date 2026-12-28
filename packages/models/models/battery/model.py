"""A fat battery with a charge gauge on its side."""

import math

from kit import metal, paint
from robots import DARK, TEAL, bolts, shell, steel
from shop import HERE, put, spot


def build(kit):
    r = 0.31
    put(kit, HERE, kit.lathe([(0.0, 0.0), (r * 0.92, 0.0), (r, 0.04), (r, 0.62), (0.0, 0.62)], 44, sharp=50), shell(DARK), tint=0.5)
    put(kit, HERE, kit.lathe([(0.0, 0.6), (r, 0.6), (r, 0.9), (r * 0.92, 0.96), (0.0, 0.96)], 44, sharp=50), metal("#e0a63e", 0.3, 0.75), tint=0.55)
    for z in (0.06, 0.6, 0.88):
        put(kit, HERE, kit.lathe([(r - 0.02, z - 0.025), (r + 0.016, z - 0.02), (r + 0.016, z + 0.02), (r - 0.02, z + 0.025)], 44, sharp=50), steel(), tint=0.6)
    put(kit, HERE, kit.lathe([(0.0, 0.94), (0.13, 0.94), (0.13, 1.05), (0.1, 1.08), (0.0, 1.08)], 28, sharp=50), steel(), tint=0.6)
    # A gauge of four bars, three of them lit.
    for i in range(4):
        z = 0.15 + 0.105 * i
        vertices = []
        n = kit.pick(8, 5, 2)
        for lift in (0.0, 0.014):
            for zz in (z, z + 0.075):
                for k in range(n + 1):
                    a = math.radians(-90 - 30 + 60 * k / n)
                    vertices.append(((r + lift) * math.cos(a), (r + lift) * math.sin(a), zz))
        m = n + 1
        faces = [(2 * m + k, 2 * m + k + 1, 3 * m + k + 1, 3 * m + k) for k in range(n)] + [(m + k, 3 * m + k, 3 * m + k + 1, m + k + 1) for k in range(n)] + [(k, k + 1, 2 * m + k + 1, 2 * m + k) for k in range(n)]
        # Its ends and its back, without which it looks hollow from the side.
        faces += [(0, 2 * m, 3 * m, m), (n, m + n, 3 * m + n, 2 * m + n)] + [(k, m + k, m + k + 1, k + 1) for k in range(n)]
        put(kit, HERE, kit.mesh(vertices, faces), paint("#8fcf6a" if i < 3 else "#6b6674", 0.25, edges=0), tint=0.6)
    # A bolt of lightning, for power, on the brass.
    zig = [(0.02, 0.1), (-0.075, -0.015), (-0.012, -0.015), (-0.03, -0.1), (0.07, 0.02), (0.008, 0.02), (0.05, 0.1)]
    put(kit, spot((0, -r - 0.002, 0.745)), kit.plate(zig, 0.03, 0.006, 1), shell("barn red"), tint=0.5)
