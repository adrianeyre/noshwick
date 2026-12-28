"""A wicker picnic basket with a checked cloth, sandwiches, apples and a flask."""

import math

from bedroom import checks, wicker
from harbour import rounded
from kit import metal, paint, plain
from shop import HERE, put, spot
from shore import CORAL, CREAM, SEA, SUN
from snow import nub


def build(kit):
    cane = wicker("#c9985a")
    base = kit.box((1.0, 0.68, 0.46), 0.09, 4)
    for v in base.vertices:
        v.co.x *= 1 + 0.16 * v.co.z
        v.co.y *= 1 + 0.16 * v.co.z
    put(kit, HERE, base, cane, (0, 0, 0.23), tint=0.5)
    put(kit, HERE, kit.box((1.1, 0.77, 0.075), 0.035, 3), wicker("#a9743f"), (0, 0, 0.46), tint=0.5)
    cloth = checks(CORAL, CREAM, 0.13)
    put(kit, HERE, kit.box((0.98, 0.65, 0.05), 0.02, 2), cloth, (0, 0, 0.5), tint=0.6)
    for x, turn in ((-0.36, 6), (0.3, -8)):
        put(kit, spot((x, -0.4, 0.4), (-6, turn, 0)), kit.plate(rounded([(-0.2, 0.12), (0.2, 0.12), (0.0, -0.18)], 0.03, 2), 0.022, 0.008, 1), cloth, tint=0.6)
    arc = [(0.53 * math.cos(math.pi * i / 12), 0, 0.46 + 0.5 * math.sin(math.pi * i / 12)) for i in range(13)]
    put(kit, HERE, kit.tube(arc, [0.034, 0.034], 12, 24), cane, tint=0.6)
    # Sandwiches, apples, and a flask.
    for i, x in enumerate((-0.34, -0.22, -0.1)):
        b = spot((x, -0.14, 0.53), (0, -6, 90))
        for k, (colour, t) in enumerate((("#f3d9a6", 0.035), ("#7fb04f", 0.014), (CORAL, 0.018), ("#f3d9a6", 0.035))):
            y = (-0.036, -0.01, 0.008, 0.036)[k]
            put(kit, b, kit.plate([(-0.14, 0), (0.14, 0), (0.0, 0.2)], t, 0.006, 1), plain(colour, 0.85), (0, y, 0), tint=0.6)
    for x, y in ((0.12, -0.16), (0.3, -0.12), (0.2, 0.04)):
        put(kit, HERE, nub(kit, (0.17, 0.17, 0.155), 18), paint("#d9503f", 0.25, edges=0), (x, y, 0.6), tint=0.6)
        if kit.detail != "low":
            put(kit, HERE, kit.tube([(x, y, 0.66), (x + 0.012, y, 0.71)], [0.009, 0.007], 6, 1), plain("#6d4a35", 0.8), density=0.6)
    b = spot((-0.2, 0.16, 0.5), (4, -4, 0))
    put(kit, b, kit.lathe([(0.0, 0.0), (0.09, 0.0), (0.095, 0.02), (0.095, 0.24), (0.07, 0.28), (0.0, 0.28)], 28, sharp=50), paint(SEA, 0.3), tint=0.6)
    put(kit, b, kit.lathe([(0.0, 0.27), (0.075, 0.27), (0.08, 0.29), (0.075, 0.38), (0.0, 0.385)], 26, sharp=50), metal("steel", 0.3), tint=0.6)
