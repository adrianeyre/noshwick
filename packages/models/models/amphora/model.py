"""An old clay jar from a wreck, leaning in the sand, with shells and weed on it."""

import math

from garden import terracotta
from kit import plain
from reef import PINK, coral
from shop import HERE, put, spot
from shore import sand, scallop, starfish
from snow import nub


def build(kit):
    put(kit, HERE, kit.lathe([(0.0, 0.18), (0.2, 0.14), (0.42, 0.04), (0.48, 0.0), (0.0, 0.0)], 36, sharp=70), sand(), tint=0.4)
    b = spot((0.02, 0.0, 0.05), (8, 15, 0))
    clay = terracotta("#c3764a", "#e0b38a")
    put(kit, b, kit.lathe([(0.0, 0.0), (0.09, 0.0), (0.24, 0.2), (0.32, 0.46), (0.3, 0.64), (0.13, 0.8), (0.1, 0.9), (0.11, 1.0), (0.16, 1.05), (0.16, 1.1), (0.11, 1.1), (0.08, 1.0), (0.0, 0.98)], 48, sharp=60, radius=0.01), clay, tint=0.55)
    for s in (-1, 1):
        put(kit, b, kit.tube([(s * 0.1, 0, 0.98), (s * 0.26, 0, 0.98), (s * 0.3, 0, 0.84), (s * 0.25, 0, 0.66)], [0.034, 0.03], kit.pick(12, 8, 5), kit.pick(16, 10, 6)), clay, tint=0.6)
    for z, r in ((0.5, 0.322), (0.56, 0.316))[: kit.pick(2, 2, 1)]:
        put(kit, b, kit.lathe([(r - 0.01, z - 0.016), (r + 0.004, z - 0.01), (r + 0.004, z + 0.01), (r - 0.01, z + 0.016)], 48), plain("#7d4329", 0.85), tint=0.5)
    starfish(kit, b @ spot((0.03, -0.29, 0.34), (72, 0, 10)), 0.13, "#ee7f4b", False)
    for x, y, z in ((-0.2, -0.2, 0.62), (-0.13, -0.26, 0.66), (0.22, 0.14, 0.3)):
        put(kit, b, nub(kit, (0.09, 0.09, 0.08), 12), coral(PINK, bump=0.01), (x, y, z), tint=0.6)
    scallop(kit, spot((-0.3, -0.26, 0.05), (0, 0, 30)), 0.14, "#ef9f98")
