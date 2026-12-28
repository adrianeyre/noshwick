"""A thick steel spring between two painted caps."""

import math

from harbour import loft
from robots import RED, YELLOW, shell, steel
from shop import HERE, put, spot


def build(kit):
    for z, way in ((0.0, 0), (1.12, 180)):
        put(kit, spot((0, 0, z), (way, 0, 0)), kit.lathe([(0.0, 0.0), (0.35, 0.0), (0.38, 0.03), (0.38, 0.1), (0.35, 0.13), (0.0, 0.13)], 36, sharp=50), shell(YELLOW), tint=0.5)
        put(kit, spot((0, 0, z), (way, 0, 0)), kit.lathe([(0.0, 0.12), (0.14, 0.12), (0.14, 0.2), (0.11, 0.22), (0.0, 0.22)], 24, sharp=50), shell(RED), tint=0.5)
    turns, steps = 5, kit.pick(120, 60, 40)
    points = [(0.275 * math.cos(2 * math.pi * turns * i / steps), 0.275 * math.sin(2 * math.pi * turns * i / steps), 0.16 + 0.8 * i / steps) for i in range(steps + 1)]
    put(kit, HERE, kit.tube(points, [0.055, 0.055], kit.pick(12, 16, 20), kit.pick(steps, steps * 2, steps * 4)), steel(), tint=0.55)
