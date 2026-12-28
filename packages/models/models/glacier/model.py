"""A stretch of a glacier's edge: a wall of blue ice with snow on its top and broken blocks at its foot."""

import math
import random

from shop import HERE, put, spot
from snow import chunk, drift, ice, settle


def build(kit):
    shuffle = random.Random(9)
    looks = [ice("#a6dcea", "#f1fbfc", "#6fbbd8"), ice("#7cc6e2", "#d5f1f7", "#4a9dc6"), ice("#8fd0e6", "#e4f6fa", "#5aa9cc")]
    count = 9
    for i in range(count):
        x = -4.45 + 8.9 * i / (count - 1)
        high = 3.0 + 0.8 * math.sin(i * 1.7) + shuffle.uniform(-0.2, 0.3)
        put(kit, spot((x, 0.3 + 0.12 * math.sin(i * 2.6), 0), (0, 0, shuffle.uniform(-14, 14))), chunk(kit, (1.8, 2.1, high), 60 + i, 14, 0.2, 0.045), looks[i % 3], tint=0.35 + 0.1 * (i % 4))
    for i in range(kit.pick(11, 11, 5)):
        x = -4.5 + 9.0 * i / kit.pick(10, 10, 4)
        size = shuffle.uniform(0.45, 0.95)
        put(kit, spot((x, -0.85 - shuffle.uniform(0, 0.25), 0), (0, 0, shuffle.uniform(0, 90))), chunk(kit, (size, size * 0.8, size * shuffle.uniform(0.6, 1.2)), 90 + i, 14, 0.35, 0.03), looks[(i + 1) % 3], tint=0.5)
    settle(kit, (5.0, 1.4), 0.28, 0.55, 0.34, 0.6, 1.2, (6000, 2200, 600), 0.055)
    drift(kit, HERE, [((-4.6 + 0.62 * i, -0.75 + 0.1 * math.sin(i * 2), 0.0), (1.0, 0.95, 0.42)) for i in range(16)], (2000, 800, 200), 0.06, smooth=9)
