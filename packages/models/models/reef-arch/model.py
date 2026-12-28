"""A great arch of rock, grown over with corals and sponges, with sea grass at its feet."""

import math

from kit import plain
from reef import ORANGE, PINK, SUN, TEAL, VIOLET, branches, coral
from shop import HERE, put, spot
from snow import along, nub
from stoneage import rock


def build(kit):
    stone = rock("#a5949f", "#7b6d7d", "#c08a9b", 0.5)
    line = [((-1.72, 0, 0.5), (1.5, 1.9, 1.5)), ((-1.8, 0.05, 1.5), (1.25, 1.5, 1.4)), ((-1.45, 0, 2.6), (1.3, 1.4, 1.3)), ((-0.6, 0, 3.4), (1.4, 1.3, 1.1)), ((0.5, 0, 3.45), (1.4, 1.35, 1.15)), ((1.4, 0, 2.7), (1.3, 1.5, 1.4)), ((1.75, 0, 1.6), (1.2, 1.4, 1.4)), ((1.7, 0, 0.5), (1.6, 1.8, 1.5))]
    shape = kit.blob(along(line, 3), 0.075, 5, kit.pick(6500, 2400, 560))
    for v in shape.vertices:
        p = v.co * 1.7
        v.co *= 1 + 0.035 * math.sin(p.x * 2.1 + p.z * 1.3) * math.cos(p.y * 2.3 + p.z)
        v.co.z = max(0.0, v.co.z)
    put(kit, HERE, shape, stone, tint=0.45)
    look = [coral(c, bump=0.02) for c in (ORANGE, PINK, SUN, VIOLET, TEAL)]
    for i, (x, y, z, s) in enumerate(((-2.05, -0.62, 0.6, 0.62), (-1.35, -0.86, 0.4, 0.46), (-1.9, -0.66, 1.5, 0.42), (-1.2, -0.62, 2.9, 0.5), (-0.4, -0.55, 3.55, 0.4), (0.75, -0.6, 3.5, 0.56), (1.65, -0.68, 2.5, 0.44), (2.1, -0.6, 1.3, 0.5), (1.4, -0.84, 0.44, 0.56), (2.2, -0.7, 0.4, 0.42), (-1.5, 0.7, 1.0, 0.6), (1.6, 0.72, 1.9, 0.6), (0.1, 0.55, 3.6, 0.5), (1.9, 0.75, 0.6, 0.5))):
        put(kit, HERE, nub(kit, (s, s, s * 0.95), kit.pick(22, 16, 9)), look[i % 5], (x, y, z), tint=0.6)
    tips = coral("#fff0dc", "#ffffff", 0.005, 12.0)
    branches(kit, spot((-0.75, 0.0, 3.75)), look[1], 1.2, 0.6, 4, 0.1, 4, 1, tips)
    branches(kit, spot((0.35, 0.1, 3.9)), look[3], 1.0, 0.7, 7, 0.09, 4, 1, tips)
    branches(kit, spot((1.25, -0.1, 3.2)), look[0], 0.9, 0.7, 11, 0.09, 3, 1, tips)
    for x, y, s in ((-2.3, -0.3, 1.0), (2.36, -0.2, 0.9), (-1.0, -0.62, 0.8), (1.0, -0.6, 0.8)):
        for k in range(kit.pick(6, 5, 3)):
            a = k * 2.4
            high = s * (0.7 + 0.16 * (k % 3))
            put(kit, HERE, kit.tube([(x + 0.12 * math.cos(a), y + 0.1 * math.sin(a), 0), (x + 0.16 * math.cos(a), y + 0.12 * math.sin(a), high * 0.5), (x + 0.24 * math.cos(a + 0.6), y + 0.2 * math.sin(a + 0.6), high)], [0.055, 0.045, 0.01], kit.pick(8, 6, 4), kit.pick(7, 4, 2)), plain("#4f9a5c", 0.7), tint=0.5)
