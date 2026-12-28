"""A wide pink sea fan: flat branches that divide again and again, on a foot of rock."""

import math
import random

from reef import PINK, coral
from shop import HERE, put, spot
from snow import chunk
from stoneage import rock


def build(kit):
    put(kit, HERE, chunk(kit, (1.3, 0.9, 0.42), 6, 16, 0.3, 0.05), rock("#a99aa0", "#81747f", "#b98a9c", 0.4), tint=0.4)
    for y, size, turn, colour, seed in ((0.1, 1.0, 0, "#e8688a", 3), (-0.16, 0.6, 24, "#f2a0b0", 8)):
        look = coral(colour, "#ffd9dc", 0.012, 14.0)
        shuffle = random.Random(seed)
        b = spot((0.0 if size == 1 else 0.44, y, 0.24), (0, 0, turn))
        depth = kit.pick(6, 5, 4) - (size < 1)

        def grow(x, z, angle, long, r, level):
            ex, ez = x + long * math.sin(angle), z + long * math.cos(angle)
            wave = 0.035 * math.sin(3 * ex)
            put(kit, b, kit.tube([(x, 0.035 * math.sin(3 * x), z), (ex, wave, ez)], [r, r * 0.78], kit.pick(8, 6, 4), 1), look, tint=0.5, density=0.7)
            if level:
                for s in (-1, 1):
                    grow(ex, ez, angle * 0.86 + s * (0.34 + 0.07 * shuffle.random()), long * (0.76 + 0.1 * shuffle.random()), r * 0.76, level - 1)

        for start in (-0.55, 0.0, 0.55):
            grow(0.06 * start, 0.0, start, kit.pick(0.52, 0.59, 0.72) * size, 0.075 * size, depth - 2)
