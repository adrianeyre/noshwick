"""A drum: a hollow log with a hide stretched over it, laced with cord, and a beater."""

import math

from harbour import rope
from kit import plain, wood
from shop import HERE, put, spot
from snow import nub
from stoneage import CHALK, RED, hide, paint_on


def build(kit):
    put(kit, HERE, kit.lathe([(0.0, 0.0), (0.36, 0.0), (0.38, 0.05), (0.34, 0.4), (0.4, 0.8), (0.0, 0.8)], 48, sharp=50), plain("#9b6440", 0.8, 14.0, 0.014), tint=0.5)
    skin = kit.lathe([(0.41, 0.68), (0.435, 0.7), (0.435, 0.8), (0.4, 0.85), (0.0, 0.862), (0.0, 0.8), (0.4, 0.78)], 48, sharp=60)
    put(kit, HERE, skin, hide("#e2c08e", "#cda270"), tint=0.6)
    n = kit.pick(12, 10, 8)
    for i in range(n):
        for k in (-0.5, 0.5):
            a, b = 2 * math.pi * i / n, 2 * math.pi * (i + k) / n
            rope(kit, [(0.435 * math.sin(a), 0.435 * math.cos(a), 0.72), (0.372 * math.sin((a + b) / 2), 0.372 * math.cos((a + b) / 2), 0.42), (0.385 * math.sin(b), 0.385 * math.cos(b), 0.12)], 0.013, "#efdcb4", kit.pick(8, 5, 2), around=5)
    put(kit, HERE, kit.lathe([(0.37, 0.07), (0.4, 0.085), (0.4, 0.135), (0.37, 0.15)], 40), hide("#b2502f", "#8f3f28"), tint=0.5)
    # A painted sun on the skin.
    paint_on(kit, skin, spot((0.04, -0.12, 0), (-90, 0, 0)), 0, "sun", 0.5, RED, 0.08, 0.004)
    put(kit, HERE, kit.tube([(0.3, -0.24, 0.89), (-0.16, -0.3, 0.9)], [0.025, 0.025], 10, 4), plain("#8d5c38", 0.7), tint=0.6)
    put(kit, HERE, nub(kit, (0.17, 0.15, 0.15), 18), hide(CHALK, "#dcc6a0"), (-0.2, -0.305, 0.92), tint=0.6)
