"""A great slab of rock with bulls, deer and hands painted on it, beside two pots of ochre."""

import math

from garden import terracotta
from kit import paint, plain
from shop import HERE, put, spot
from snow import chunk, nub
from stoneage import CHALK, CHARCOAL, RED, YELLOW, on_stone, painting, rock, stone_shape


def build(kit):
    stone = rock("#cdb794", "#a68e6d", mossy=0.3)
    slab = stone_shape(kit, (3.3, 1.1, 3.3), 31, (84, 48, 22), 0.9, 0.16)
    # A broad flat face is easier to paint.
    for v in slab.vertices:
        if v.co.y < -0.3:
            v.co.y = -0.3 + (v.co.y + 0.3) * 0.35
    put(kit, HERE, slab, stone, (0, 0.2, 0), tint=0.5)
    first = len(kit.masters)
    for x, z, kind, wide, colour, flip in ((-0.52, 1.75, "bull", 1.35, RED, False), (0.66, 1.72, "deer", 0.86, CHARCOAL, True), (-0.65, 0.8, "deer", 0.8, YELLOW, False), (0.28, 0.72, "bull", 0.95, CHARCOAL, True), (1.02, 0.95, "hand", 0.38, CHALK, True), (-0.12, 2.66, "hand", 0.42, CHALK, False), (0.36, 2.62, "hand", 0.4, RED, True), (-0.12, 0.42, "hand", 0.34, YELLOW, False)):
        painting(kit, spot((x, 0, z)), kind, wide, colour, flip)
    on_stone(kit, slab, first, kit.pick(0.09, 0.14, 0.2), kit.pick(0.01, 0.014, 0.035))
    for x, y, size, seed in ((-1.2, -0.42, (0.7, 0.55, 0.4), 4), (1.28, -0.4, (0.55, 0.5, 0.48), 9), (0.95, 0.5, (0.8, 0.6, 0.5), 14)):
        put(kit, spot((x, y, 0)), chunk(kit, size, seed, 14, 0.3, 0.04), stone, tint=0.4)
    clay = terracotta("#b9693f", "#d39263")
    for x, colour, r in ((0.3, RED, 0.17), (0.68, YELLOW, 0.14)):
        b = spot((x, -0.58, 0))
        put(kit, b, kit.lathe([(0.0, 0.0), (r * 0.6, 0.0), (r, r * 0.6), (r * 0.94, r), (r * 0.82, r), (r * 0.8, r * 0.75), (0.0, r * 0.75)], 30, sharp=60), clay, tint=0.5)
        put(kit, b, kit.lathe([(0.0, r * 0.84), (r * 0.82, r * 0.82), (0.0, r * 0.7)], 24), paint(colour, 0.5, edges=0), tint=0.6)
