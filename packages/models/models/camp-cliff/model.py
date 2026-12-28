"""A stretch of cliff behind the camp, with ledges, bushes and paintings near its foot."""

import math

from garden import undergrowth
from kit import plain
from shop import HERE, put, spot
from harbour import shift
from snow import chunk
from stoneage import rock


def build(kit):
    stone, dark = rock("#c9b190", "#a38a69", mossy=0.3), rock("#b39a7a", "#8d7659", mossy=0.4)
    tops = ((-3.5, 1.9, 4.0, 3), (-1.75, 2.2, 4.9, 8), (0.2, 2.3, 4.4, 15), (2.0, 2.1, 5.1, 21), (3.55, 1.8, 3.9, 30))
    for i, (x, w, h, seed) in enumerate(tops):
        put(kit, spot((x, 0.35 + 0.1 * (i % 2), 0), (0, 0, (seed * 7) % 12 - 6)), chunk(kit, (w + 0.5, 1.9, h), seed, 26, 0.16, 0.08), stone if i % 2 else dark, tint=0.5)
    for x, y, size, seed in ((-3.2, -0.72, (1.3, 0.8, 0.8), 4), (-1.0, -0.8, (0.8, 0.6, 0.5), 9), (1.2, -0.76, (1.1, 0.7, 0.62), 12), (3.3, -0.66, (1.2, 0.8, 1.0), 17)):
        put(kit, spot((x, y, 0)), chunk(kit, size, seed, 16, 0.3, 0.05), dark, tint=0.4)
    green = undergrowth("#4f7f38", "#7fa84c")
    for x, y, z, s in ((-1.9, 0.2, 4.86, 1.0), (2.2, 0.2, 5.04, 0.9), (-3.7, 0.2, 3.95, 0.8), (0.4, -0.1, 4.36, 0.7)):
        balls = [((0.36 * s * math.cos(k * 1.7), 0.24 * s * math.sin(k * 1.7), 0.1 * (k % 2)), (0.7 * s, 0.62 * s, 0.56 * s)) for k in range(5)]
        put(kit, spot((x, y, z)), kit.blob(balls, 0.05, 4, kit.pick(700, 260, 70)), green, tint=0.6)
    shift(kit, y=-0.14)
