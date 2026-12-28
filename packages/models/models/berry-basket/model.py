"""A woven basket heaped with red and blue berries, with a few leaves."""

import math

from bedroom import wicker
from garden import leaf_skin
from harbour import torus
from kit import paint
from shop import HERE, put, spot, stock
from snow import nub
from stoneage import outline


def build(kit):
    cane = wicker("#c9985a", 0.15)
    put(kit, HERE, kit.lathe([(0.0, 0.0), (0.3, 0.0), (0.36, 0.05), (0.43, 0.3), (0.42, 0.52), (0.38, 0.52), (0.38, 0.4), (0.0, 0.4)], 48, sharp=60), cane, tint=0.5)
    for z, r in ((0.52, 0.4), (0.07, 0.34)):
        torus(kit, spot((0, 0, z)), r, 0.05, cane, kit.pick(40, 28, 12), kit.pick(10, 8, 4))
    red, blue = paint("#c8384a", 0.22, edges=0), paint("#48609c", 0.3, edges=0)
    rings = ((6, 0.14, 0.655, 0), (10, 0.26, 0.6, 0.3), (14, 0.345, 0.535, 0.1))
    size = kit.pick(0.15, 0.15, 0.2)
    heap = [(0, 0, 0.7)] + [(r * math.cos(6.283 * (i + o) / n), r * math.sin(6.283 * (i + o) / n), z) for n, r, z, o in kit.pick(rings, rings, ((5, 0.17, 0.65, 0), (9, 0.32, 0.56, 0.3))) for i in range(n)]
    sides = kit.pick(16, 11, 6)
    for k, look in enumerate((red, blue)):
        stock(kit, lambda b, look=look: put(kit, b, nub(kit, (size, size, size), sides), look, tint=0.6), [spot(p, (0, 0, i * 40)) for i, p in enumerate(heap) if (i % 3 == 1) == bool(k)])
    put(kit, spot((0, 0, 0.42)), kit.ball((0.7, 0.7, 0.36), 16), blue, tint=0.2)
    leaf = [(0, 0), (0.07, 0.07), (0.08, 0.15), (0.0, 0.27), (-0.08, 0.15), (-0.07, 0.07)]
    # They lie on the heap, from near its top down to the rim.
    for t in (30, -80) if kit.detail != "low" else ():
        a = math.radians(t)
        put(kit, spot((0.15 * math.sin(a), -0.15 * math.cos(a), 0.735), (113, 0, t)), kit.plate(outline(leaf, kit.pick(4, 2, 1)), 0.016, 0.004, 1), leaf_skin("#3f7d35", "#6aa548"), tint=0.6)
