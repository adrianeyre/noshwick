"""A stretch of coral reef: a bank of rock with corals, fans and sea grass on it."""

import math

from kit import plain
from reef import ORANGE, PINK, SUN, TEAL, VIOLET, arm, branches, coral
from shop import HERE, put, spot
from snow import nub
from stoneage import rock


def build(kit):
    stone = rock("#a08e9f", "#75687c", "#c08a9b", 0.4)
    balls = [((-3.7, 0.1, 0.8), (2.0, 1.9, 2.4)), ((-2.2, 0.2, 1.5), (2.2, 1.7, 3.4)), ((-0.4, 0.1, 1.0), (2.4, 1.8, 2.6)), ((1.3, 0.2, 1.9), (2.2, 1.7, 4.0)), ((2.9, 0.1, 1.1), (2.2, 1.8, 2.8)), ((4.0, 0.2, 0.8), (1.6, 1.6, 2.2)), ((0, 0.2, 0.4), (8.8, 1.9, 1.3))]
    shape = kit.blob(balls, 0.1, 6, kit.pick(5200, 1900, 420))
    for v in shape.vertices:
        p = v.co * 1.4
        v.co.x += 0.1 * math.sin(p.z * 2.1 + p.y)
        v.co.y += 0.1 * math.sin(p.x * 2.3 + p.z * 1.7)
        v.co.z = max(0.0, v.co.z)
    put(kit, HERE, shape, stone, tint=0.45)
    look = [coral(c, bump=0.014) for c in (ORANGE, PINK, SUN, VIOLET, TEAL)]
    for i, (x, y, z, s) in enumerate(((-4.1, -0.7, 0.5, 0.8), (-3.2, -0.72, 1.3, 0.6), (-2.6, -0.62, 2.4, 0.7), (-1.7, -0.68, 0.7, 0.9), (-0.8, -0.72, 1.6, 0.6), (0.1, -0.8, 0.5, 0.8), (0.9, -0.6, 1.6, 0.6), (1.6, -0.6, 2.9, 0.8), (2.2, -0.74, 0.8, 0.8), (3.0, -0.74, 1.8, 0.7), (3.9, -0.62, 0.7, 0.8), (-2.0, -0.4, 3.0, 0.5), (0.4, -0.7, 2.0, 0.44))):
        put(kit, HERE, nub(kit, (s, s, s * 0.95), kit.pick(22, 16, 8)), look[(i * 2) % 5], (x, y, z), tint=0.6)
    tips = coral("#fff0dc", "#ffffff", 0.005, 12.0)
    for x, z, c, s, seed in ((-3.6, 1.85, 1, 1.5, 4), (-2.2, 3.05, 3, 1.4, 6), (-0.4, 2.15, 0, 1.7, 9), (1.2, 3.7, 1, 1.3, 12), (2.8, 2.3, 4, 1.7, 15), (4.0, 1.75, 0, 1.2, 19)):
        branches(kit, spot((x, 0.1, z)), look[c], s, 0.55, seed, 0.085 * s, 4, 1, tips)
    for x in (-4.2, -2.6, -1.0, 0.8, 2.6, 4.1):
        for k in range(kit.pick(5, 4, 1)):
            a, high = k * 2.4, 0.8 + 0.2 * (k % 3)
            put(kit, HERE, arm(kit, [(x + 0.14 * math.cos(a), -0.96 + 0.08 * math.sin(a), 0), (x + 0.2 * math.cos(a), -0.98, high * 0.5), (x + 0.3 * math.cos(a + 0.6), -0.96 + 0.1 * math.sin(a), high)], [0.06, 0.05, 0.01], kit.pick(8, 6, 4), kit.pick(7, 4, 2)), plain("#4f9a5c", 0.7), tint=0.5)
